/* v0.4.0 - Speech tics.
 * Each resident may carry one verbal habit drawn from who they are: a swearer,
 * an elder who lectures, a child who asks you to keep a secret, a cynic with a
 * graveyard joke, someone who answers a question with a question. The habit
 * shows up in about a third of their ordinary lines, so people sound like
 * themselves without turning into a catchphrase. Selection is a pure hash of
 * the resident and the moment: no world RNG, nothing stored on the person.
 * Texts live in setup.NPC.SPEECH_TICS.<lang> (the dialogue files).
 */
(function () {
    const N = setup.NPC;
    const num = (value, fallback = 50) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const DISTRESSED = ["grieving", "suffering", "sick", "exhausted"];
    const upper = person => {
        try { return Boolean(setup.UpperDistrict && setup.UpperDistrict.isUpperResident && setup.UpperDistrict.isUpperResident(person)); }
        catch (error) { return false; }
    };
    /* kind: prefix / suffix go inside the spoken words; before / after are a
     * short narrated gesture around the whole line. Order matters only for
     * readability: a resident may match several and one is picked by hash. */
    N.SPEECH_TIC_DEFS = Object.freeze([
        { id: "swearer", kind: "prefix", when: p => num(p.age, 30) >= 16 && !upper(p)
            && (num(p.personality && p.personality.aggression) >= 65 || (p.traits || []).includes("hotTempered")) },
        { id: "elder", kind: "prefix", when: p => num(p.age, 30) >= 62 },
        { id: "child", kind: "after", when: p => num(p.age, 30) < 16 },
        { id: "cynic", kind: "suffix", calm: true, when: p => num(p.age, 30) >= 16
            && num(p.personality && p.personality.empathy) <= 35 && num(p.personality && p.personality.sociability) >= 40 },
        { id: "seeker", kind: "suffix", calm: true, when: p => num(p.personality && p.personality.sociability) >= 65 },
        { id: "suspicious", kind: "suffix", asked: true, when: p => num(p.personality && p.personality.suspicion) >= 65 },
        { id: "counter", kind: "before", when: p => num(p.personality && p.personality.discipline) >= 72 },
        { id: "nervous", kind: "after", when: p => num(p.personality && p.personality.courage) <= 30 || (p.traits || []).includes("cowardly") },
        { id: "sigher", kind: "before", when: p => num(p.personality && p.personality.empathy) >= 65
            && num(p.personality && p.personality.sociability) <= 40 }
    ]);
    N.SPEECH_TIC_RATE = 34;

    const hash = text => {
        let h = N.stringHash(String(text)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return (h ^ (h >>> 16)) >>> 0;
    };
    N.speechTic = function (person) {
        if (!person || !person.id) return null;
        const matches = N.SPEECH_TIC_DEFS.filter(def => { try { return def.when(person); } catch (error) { return false; } });
        if (!matches.length) return null;
        return matches[hash(`${person.id}:tic040`) % matches.length];
    };
    const OPEN = /[«"„“]/;
    const CLOSE = /[»"”]/g;
    N.insertTic = function (line, kind, piece) {
        const text = String(line || "");
        if (!piece) return text;
        if (kind === "before") return piece + text;
        if (kind === "after") return text + piece;
        const open = text.search(OPEN);
        if (open < 0) return null;
        if (kind === "prefix") {
            let at = open + 1;
            while (at < text.length && /[\s\u00a0\u202f]/.test(text[at])) at++;
            return text.slice(0, at) + piece + text.slice(at);
        }
        let close = -1, match;
        CLOSE.lastIndex = 0;
        while ((match = CLOSE.exec(text))) if (match.index > open) close = match.index;
        if (close < 0) return null;
        let at = close;
        while (at > open && /[\s\u00a0\u202f]/.test(text[at - 1])) at--;
        /* A habit tacked onto a question reads as two questions at once. */
        if (/[?¿]/.test(text[at - 1])) return null;
        return text.slice(0, at) + piece + text.slice(at);
    };
    /* options.asked: the player has just asked them something (how they are,
     * what they do, to talk); only then does "why d'you ask?" make sense. */
    N.withTic = function (person, line, salt, options) {
        if (!line) return line;
        const def = N.speechTic(person);
        if (!def) return line;
        if (def.asked && !(options && options.asked)) return line;
        if (def.calm && DISTRESSED.includes(String(person.state && person.state.mood || ""))) return line;
        const memory = N.ensureConversationMemory ? N.ensureConversationMemory(person) : {};
        const serial = memory && memory.session && memory.session.serial || 0;
        const roll = hash(`${person.id}:tic040:${salt}:${serial}`);
        if (roll % 100 >= N.SPEECH_TIC_RATE) return line;
        const language = N.currentLanguage();
        const bank = (N.SPEECH_TICS && (N.SPEECH_TICS[language] || N.SPEECH_TICS.en) || {})[def.id];
        if (!Array.isArray(bank) || !bank.length) return line;
        const piece = bank[(roll >>> 8) % bank.length];
        const result = N.insertTic(line, def.kind, piece);
        return result || line;
    };
})();
