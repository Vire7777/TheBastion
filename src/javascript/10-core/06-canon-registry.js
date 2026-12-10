"use strict";

/*
 * Machine-readable lore/canon registry.
 *
 * It separates facts taken directly from the SOUPIR novels from compatible
 * inferences, game-original material, in-world beliefs and statements known to
 * be false.  Writers and tests can therefore distinguish dialogue from canon.
 */
setup.Canon = setup.Canon || {};

setup.Canon.STATUSES = Object.freeze([
    "novelCanon",
    "compatibleInference",
    "gameOriginal",
    "inWorldBelief",
    "falseStatement",
    "unknown"
]);

setup.Canon._terms = Object.create(null);
setup.Canon._entries = Object.create(null);

setup.Canon.registerTerm = function (definition) {
    const entry = definition || {};
    const id = String(entry.id || "").trim();
    if (!/^[a-z][A-Za-z0-9]*$/.test(id)) throw new Error(`Invalid canon term id: ${id || "missing"}`);
    if (setup.Canon._terms[id]) throw new Error(`Duplicate canon term id: ${id}`);
    const labels = entry.labels || {};
    for (const language of ["en", "fr", "es", "hu"]) {
        if (!String(labels[language] || "").trim()) throw new Error(`Canon term ${id} is missing ${language}.`);
    }
    setup.Canon._terms[id] = Object.freeze({
        id,
        labels: Object.freeze({ ...labels }),
        forbiddenAliases: Object.freeze(Object.fromEntries(Object.entries(entry.forbiddenAliases || {}).map(([language, aliases]) => [language, Object.freeze([...(aliases || [])])]))),
        note: String(entry.note || "")
    });
    return setup.Canon._terms[id];
};

setup.Canon.register = function (definition) {
    const entry = definition || {};
    const id = String(entry.id || "").trim();
    const status = String(entry.status || "").trim();
    if (!/^[a-z][A-Za-z0-9.]*$/.test(id)) throw new Error(`Invalid canon entry id: ${id || "missing"}`);
    if (setup.Canon._entries[id]) throw new Error(`Duplicate canon entry id: ${id}`);
    if (!setup.Canon.STATUSES.includes(status)) throw new Error(`Invalid canon status for ${id}: ${status || "missing"}`);
    setup.Canon._entries[id] = Object.freeze({
        id,
        status,
        termIds: Object.freeze([...(entry.termIds || [])]),
        summary: String(entry.summary || ""),
        translationKeys: Object.freeze([...(entry.translationKeys || [])]),
        falseTranslationKeys: Object.freeze([...(entry.falseTranslationKeys || [])])
    });
    return setup.Canon._entries[id];
};

setup.Canon.term = function (id, language) {
    const entry = setup.Canon._terms[id];
    if (!entry) return null;
    const code = language || (typeof setup.getLanguage === "function" ? setup.getLanguage() : "en");
    return entry.labels[code] || entry.labels.en;
};

setup.Canon.entry = function (id) { return setup.Canon._entries[id] || null; };
setup.Canon.terms = function () { return Object.values(setup.Canon._terms); };
setup.Canon.entries = function () { return Object.values(setup.Canon._entries); };

[
    {
        id: "bourdon",
        labels: { en: "Hum", fr: "Bourdon", es: "Zumbido", hu: "Zúgás" },
        forbiddenAliases: { en: ["Bourdon", "Drone"], hu: ["Zümmögés"] },
        note: "Persistent vibration carried by the living network and surrounding matter."
    },
    {
        id: "whiteDeath",
        labels: { en: "White Death", fr: "Mort Blanche", es: "Muerte Blanca", hu: "Fehér Halál" },
        forbiddenAliases: { en: ["Mort Blanche"] },
        note: "Visible surface manifestation of the mycelial network; not a separate fungus."
    },
    { id: "ronde", labels: { en: "Ronde", fr: "Ronde", es: "Ronde", hu: "Ronde" }, note: "Living growth pod linked to the network." },
    { id: "voilard", labels: { en: "Voilard", fr: "Voilard", es: "Voilard", hu: "Voilard" }, note: "Game-original small ash-grey arboreal mammal with a gliding membrane; trapped for meat and skin." },
    { id: "crocheuse", labels: { en: "Crocheuse", fr: "Crocheuse", es: "Crocheuse", hu: "Crocheuse" }, forbiddenAliases: { en: ["Hooker", "Hookers"], es: ["Enganchadora", "Enganchadoras"], hu: ["Horgoló", "Horgolók"] }, note: "Predatory filament organism associated with the network." },
    { id: "burner", labels: { en: "Burner", fr: "Brûleur", es: "Quemador", hu: "Égető" }, forbiddenAliases: { en: ["Brûleur", "Brûleurs"], es: ["Brûleur", "Brûleurs"], hu: ["Brûleur", "Gyújtogató", "Perzselő"] }, note: "Human armed group using fire, coercion and tribute." },
    {
        id: "verrier",
        labels: { en: "Verrier", fr: "Verrier", es: "Verrier", hu: "Verrier" },
        forbiddenAliases: { en: ["Glasser", "Glassers"], es: ["Vidriero", "Vidrieros"], hu: ["Üveges"] },
        note: "Hybrid plant/animal/fungus organism: translucent, gelatinous, luminous and able to absorb insects."
    },
    {
        id: "ignifere",
        labels: { en: "Ignifère", fr: "Ignifère", es: "Ignífero", hu: "Ignifère" },
        forbiddenAliases: { en: ["Ignifer", "Ignifers"], es: ["Ignifère", "Ignifères"], hu: ["Ignifere"] },
        note: "Small thermal lizard/salamander-like animal; never a fungus."
    },
    { id: "mycelium", labels: { en: "mycelium", fr: "mycélium", es: "micelio", hu: "micélium" }, note: "The pervasive living network." },
    { id: "myceliumWater", labels: { en: "Mycelium water", fr: "Eau de mycélium", es: "Agua de micelio", hu: "Micéliumvíz" }, note: "Pressed mycelial liquid used as a drug, medicine and controlled substance; never potable water." },
    {
        id: "mangeDouce",
        labels: { en: "Mange-Douce", fr: "Mange-Douce", es: "Mange-Douce", hu: "Mange-Douce" },
        forbiddenAliases: { en: ["Soft-Eater", "Soft Eater", "Sweet-Eater", "Sweet Eater"], fr: ["Mange-douce"], es: ["Mange-Doux"], hu: ["Édesfaló"] },
        note: "Predatory yellow living mass whose sweet smell induces calm, heaviness and progressive paralysis before it slowly digests immobilized prey; never a drug."
    }
].forEach(setup.Canon.registerTerm);

[
    { id: "world.bourdon", status: "novelCanon", termIds: ["bourdon"], summary: "The Bourdon/Hum is a persistent vibration associated with the living network." },
    { id: "world.whiteDeath", status: "novelCanon", termIds: ["whiteDeath", "mycelium"], summary: "The White Death is a visible surface manifestation of the mycelial network.", translationKeys: ["mycelium.recruitment.answer.mortBlanche.correct"], falseTranslationKeys: ["mycelium.recruitment.answer.mortBlanche.wrong", "mycelium.recruitment.answer.mortBlanche.incomplete"] },
    { id: "world.ronde", status: "novelCanon", termIds: ["ronde"], summary: "Rondes are living network growths harvested for several resources." },
    { id: "world.voilard", status: "gameOriginal", termIds: ["voilard"], summary: "Voilards are original to The Bastion: small arboreal mammals with a gliding membrane, used as minor game." },
    { id: "world.crocheuse", status: "novelCanon", termIds: ["crocheuse"], summary: "Crocheuses are predatory filaments and an exterior survival threat." },
    { id: "world.verrier", status: "novelCanon", termIds: ["verrier"], summary: "Verriers are hybrid plant/animal/fungus organisms, not ordinary fungi." },
    { id: "world.ignifere", status: "novelCanon", termIds: ["ignifere"], summary: "Ignifères are small thermal lizard/salamander-like creatures, not fungi." },
    { id: "world.burners", status: "novelCanon", termIds: ["burner"], summary: "The Burners are a coercive human faction, not a supernatural species or cult." },
    { id: "world.myceliumWater", status: "novelCanon", termIds: ["myceliumWater"], summary: "Mycelium water is a controlled drug and medical substance. It can sedate or intoxicate and becomes dangerous at excessive doses; it is not potable water." },
    { id: "world.mangeDouce", status: "novelCanon", termIds: ["mangeDouce"], summary: "The Mange-Douce is a predatory living mass that sedates, progressively paralyses and then digests prey; it is not a drug." },
    { id: "religion.circle", status: "novelCanon", termIds: [], summary: "The Circle derives from the Saiman's Circle in SOUPIR II." },
    { id: "religion.ashWitnesses", status: "gameOriginal", termIds: [], summary: "The Ash Witnesses are original to The Bastion." },
    { id: "religion.humListeners", status: "gameOriginal", termIds: ["bourdon"], summary: "The Hum Listeners are original to The Bastion." },
    { id: "religion.lastFlame", status: "gameOriginal", termIds: [], summary: "The Brotherhood of the Last Flame is original to The Bastion." },
    { id: "religion.patientRoot", status: "gameOriginal", termIds: ["mycelium"], summary: "The Patient Root clandestine cell is original to The Bastion." },
    { id: "institution.assemblyHouse", status: "gameOriginal", termIds: [], summary: "The shared House of Assemblies is original to The Bastion." }
].forEach(setup.Canon.register);
