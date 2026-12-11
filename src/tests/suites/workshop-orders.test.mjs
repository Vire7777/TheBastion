/* Every item the workshops can make is shown with a real description in all
 * four languages, never with a raw translation key. */
export function registerWorkshopOrdersTests(h) {
    const { testAt, assert, setup } = h;

    testAt(3001.01, "workshop orders: every order has a description in en, fr, es and hu", () => {
        const ids = Object.keys(setup.Workshops.ORDERS);
        assert(ids.length >= 11, "the workshop catalogue is unexpectedly small");
        const missing = [];
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const id of ids) {
                const text = setup.translations[language]?.[`workshops.order.${id}.description`];
                if (typeof text !== "string" || !text.trim()) missing.push(`${language}:${id}`);
            }
        }
        assert.equal(missing.join(", "), "");
    });

    testAt(3001.02, "workshop orders: each order names an item that has a name in every language", () => {
        const missing = [];
        for (const order of Object.values(setup.Workshops.ORDERS)) {
            for (const language of ["en", "fr", "es", "hu"]) {
                const text = setup.translations[language]?.[`item.${order.itemId}`];
                if (typeof text !== "string" || !text.trim()) missing.push(`${language}:${order.itemId}`);
            }
        }
        assert.equal(missing.join(", "), "");
    });
}

/* Text keys built from the entries of a game list, e.g.
 *     Object.entries(setup.Workshops.ORDERS).forEach(([id, order]) => ...
 *         setup.t(`workshops.order.${id}.description`)
 * must exist for every entry. Adding an entry to such a list without its
 * text would otherwise show "[workshops.order.x.description]" to players. */
export function registerListTextKeysTests(h) {
    const { testAt, assert, fs, path, SRC, setup } = h;

    testAt(3001.03, "list-driven text keys: every entry of a looped game list has its text", () => {
        const english = setup.translations.en;
        const files = [];
        const walk = directory => {
            for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
                const full = path.join(directory, entry.name);
                if (entry.isDirectory()) walk(full);
                else if (entry.name.endsWith(".js")) files.push(full);
            }
        };
        walk(path.join(SRC, "javascript"));
        const call = /setup\.t(?:Wiki)?\(\s*`([a-z][A-Za-z0-9]*\.[^`$]*)\$\{\s*([A-Za-z_$][\w$]*)(\.[\w$]+)?\s*\}([^`$]*)`\s*(,[^)]*?,\s*([^)]+))?\)/g;
        const missing = [];
        let checked = 0;
        for (const file of files) {
            const lines = fs.readFileSync(file, "utf8").split("\n");
            lines.forEach((line, index) => {
                for (const match of line.matchAll(call)) {
                    const [, prefix, variable, property, suffix, , fallback] = match;
                    if (fallback) continue;
                    for (let back = index; back >= Math.max(0, index - 40); back -= 1) {
                        const source = lines[back];
                        const patterns = [
                            new RegExp(`Object\\.(entries|keys)\\(\\s*(setup\\.[\\w.$]+)\\s*\\)[^;]*?\\(\\s*\\[?\\s*${variable}\\b`),
                            new RegExp(`()(setup\\.[\\w.$]+)\\s*\\.(?:forEach|map|filter)\\(\\s*\\(?\\s*${variable}\\b`),
                            new RegExp(`()for\\s*\\(\\s*const\\s+${variable}\\s+of\\s+(setup\\.[\\w.$]+)\\s*\\)`)
                        ];
                        const found = patterns.map(pattern => source.match(pattern)).find(Boolean);
                        if (!found) continue;
                        let collection;
                        try { collection = Function("setup", `return ${found[2]};`)(setup); } catch (error) { break; }
                        if (!collection || typeof collection !== "object") break;
                        const field = property ? property.slice(1) : null;
                        const values = found[1] === "entries" || found[1] === "keys"
                            ? (field ? Object.values(collection).map(value => value?.[field]) : Object.keys(collection))
                            : (Array.isArray(collection) ? collection : Object.values(collection)).map(value => field ? value?.[field] : value);
                        for (const value of values) {
                            if (typeof value !== "string" && typeof value !== "number") continue;
                            checked += 1;
                            const key = `${prefix}${value}${suffix}`;
                            if (english[key] === undefined) missing.push(`${path.relative(SRC, file)}:${index + 1} ${key}`);
                        }
                        break;
                    }
                }
            });
        }
        assert(checked >= 80, `only ${checked} list-driven keys were found: the scan no longer matches the code`);
        assert.equal(missing.join("\n"), "");
    });
}
