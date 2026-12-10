function isIdentifierStart(char) { return /[A-Za-z_$]/.test(char || ""); }
function isIdentifierPart(char) { return /[A-Za-z0-9_$]/.test(char || ""); }

function findBalancedObject(source, openIndex) {
    let depth = 0;
    let quote = null;
    let escaped = false;
    let lineComment = false;
    let blockComment = false;
    for (let index = openIndex; index < source.length; index += 1) {
        const char = source[index];
        const next = source[index + 1];
        if (lineComment) { if (char === "\n") lineComment = false; continue; }
        if (blockComment) { if (char === "*" && next === "/") { blockComment = false; index += 1; } continue; }
        if (quote) {
            if (escaped) { escaped = false; continue; }
            if (char === "\\") { escaped = true; continue; }
            if (char === quote) quote = null;
            continue;
        }
        if (char === "/" && next === "/") { lineComment = true; index += 1; continue; }
        if (char === "/" && next === "*") { blockComment = true; index += 1; continue; }
        if (char === '"' || char === "'" || char === "`") { quote = char; continue; }
        if (char === "{") depth += 1;
        if (char === "}") {
            depth -= 1;
            if (depth === 0) return index;
        }
    }
    return -1;
}

function parseQuoted(source, index) {
    const quote = source[index];
    let value = "";
    let escaped = false;
    for (let cursor = index + 1; cursor < source.length; cursor += 1) {
        const char = source[cursor];
        if (escaped) { value += char; escaped = false; continue; }
        if (char === "\\") { escaped = true; continue; }
        if (char === quote) return { value, end: cursor + 1 };
        value += char;
    }
    return null;
}

function topLevelObjectKeys(objectSource) {
    const result = [];
    let depthBrace = 0, depthBracket = 0, depthParen = 0;
    let quote = null, escaped = false, lineComment = false, blockComment = false;
    let expectKey = false;
    for (let index = 0; index < objectSource.length; index += 1) {
        const char = objectSource[index], next = objectSource[index + 1];
        if (lineComment) { if (char === "\n") lineComment = false; continue; }
        if (blockComment) { if (char === "*" && next === "/") { blockComment = false; index += 1; } continue; }
        if (quote) {
            if (escaped) { escaped = false; continue; }
            if (char === "\\") { escaped = true; continue; }
            if (char === quote) quote = null;
            continue;
        }
        if (char === "/" && next === "/") { lineComment = true; index += 1; continue; }
        if (char === "/" && next === "*") { blockComment = true; index += 1; continue; }
        if (char === "{") { depthBrace += 1; if (depthBrace === 1) expectKey = true; continue; }
        if (char === "}") { depthBrace -= 1; continue; }
        if (char === "[") { depthBracket += 1; continue; }
        if (char === "]") { depthBracket -= 1; continue; }
        if (char === "(") { depthParen += 1; continue; }
        if (char === ")") { depthParen -= 1; continue; }
        if (depthBrace !== 1 || depthBracket || depthParen) continue;
        if (char === ",") { expectKey = true; continue; }
        if (!expectKey || /\s/.test(char)) continue;
        let key = null, end = index;
        if (char === '"' || char === "'") {
            const parsed = parseQuoted(objectSource, index);
            if (!parsed) continue;
            key = parsed.value; end = parsed.end;
        } else if (isIdentifierStart(char)) {
            let cursor = index + 1;
            while (isIdentifierPart(objectSource[cursor])) cursor += 1;
            key = objectSource.slice(index, cursor); end = cursor;
        } else { expectKey = false; continue; }
        let cursor = end;
        while (/\s/.test(objectSource[cursor] || "")) cursor += 1;
        if (objectSource[cursor] === ":") {
            result.push({ key, offset: index });
            expectKey = false;
            index = end - 1;
        } else {
            expectKey = false;
        }
    }
    return result;
}

export function collectTranslationAssignments(moduleSources) {
    const blocks = [];
    const pattern = /Object\.assign\(\s*setup\.translations\.(en|fr|es|hu)\s*,\s*\{/g;
    for (const module of moduleSources) {
        let match;
        while ((match = pattern.exec(module.source))) {
            const openIndex = module.source.indexOf("{", match.index);
            const closeIndex = findBalancedObject(module.source, openIndex);
            if (closeIndex < 0) continue;
            const objectSource = module.source.slice(openIndex, closeIndex + 1);
            const baseLine = module.source.slice(0, openIndex).split("\n").length;
            blocks.push({ language: match[1], path: module.path, openIndex, closeIndex, objectSource, baseLine });
            pattern.lastIndex = closeIndex + 1;
        }
    }
    return blocks;
}

export function findDuplicateTranslationKeys(moduleSources) {
    const seen = new Map();
    const duplicates = [];
    for (const block of collectTranslationAssignments(moduleSources)) {
        for (const entry of topLevelObjectKeys(block.objectSource)) {
            const line = block.baseLine + block.objectSource.slice(0, entry.offset).split("\n").length - 1;
            const id = `${block.language}:${entry.key}`;
            if (seen.has(id)) duplicates.push({ language: block.language, key: entry.key, first: seen.get(id), duplicate: { path: block.path, line } });
            else seen.set(id, { path: block.path, line });
        }
    }
    return duplicates;
}

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

export function collectDynamicTranslationTemplates(moduleSources) {
    const templates = [];
    const pattern = /setup\.t\(\s*`([^`]+)`/g;
    for (const module of moduleSources) {
        let match;
        while ((match = pattern.exec(module.source))) {
            const template = match[1];
            let regexSource = "^";
            let last = 0;
            const expression = /\$\{[^}]+\}/g;
            let expressionMatch;
            while ((expressionMatch = expression.exec(template))) {
                regexSource += escapeRegex(template.slice(last, expressionMatch.index)) + ".+?";
                last = expressionMatch.index + expressionMatch[0].length;
            }
            regexSource += escapeRegex(template.slice(last)) + "$";
            const line = module.source.slice(0, match.index).split("\n").length;
            templates.push({ path: module.path, line, template, regex: new RegExp(regexSource), regexSource });
        }
    }
    return templates;
}

export function validateDynamicTranslationFamilies(moduleSources, dictionaries) {
    const languages = ["en", "fr", "es", "hu"];
    const errors = [];
    const unique = new Map();
    for (const family of collectDynamicTranslationTemplates(moduleSources)) {
        if (!unique.has(family.regexSource)) unique.set(family.regexSource, family);
    }
    for (const family of unique.values()) {
        const matches = {};
        for (const language of languages) {
            matches[language] = Object.keys(dictionaries[language] || {}).filter(key => family.regex.test(key)).sort();
        }
        if (!matches.en.length) {
            errors.push(`Dynamic translation family has no English keys: ${family.path}:${family.line} setup.t(\`${family.template}\`)`);
            continue;
        }
        for (const language of languages.slice(1)) {
            if (JSON.stringify(matches[language]) !== JSON.stringify(matches.en)) {
                errors.push(`Dynamic translation family mismatch for ${language}: ${family.path}:${family.line} setup.t(\`${family.template}\`)`);
            }
        }
    }
    return { familyCount: unique.size, errors };
}
