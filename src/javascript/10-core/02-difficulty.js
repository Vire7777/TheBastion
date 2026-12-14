"use strict";

/*
 * SOUPIR: The Bastion
 * Global gameplay difficulty.
 *
 * Difficulty affects player-facing resolutions only: social cooperation,
 * work and combat checks, discoveries, adverse survival risks and the tone
 * of contextual events.  It deliberately does not distort neutral world
 * generation such as names, schedules, stock identities or cosmetic text.
 *
 * SugarCube Settings keeps the selected level outside individual saves, so a
 * player may change it from Options at any time.  "hard" preserves the
 * balancing used before this system was introduced.
 */
setup.Difficulty = setup.Difficulty || {};

setup.Difficulty.DEFAULT = "medium";
setup.Difficulty.LEVELS = Object.freeze({
    easy: Object.freeze({
        id: "easy",
        scoreModifier: 7,
        workScoreModifier: 8,
        chanceModifier: 8,
        availabilityModifier: 18,
        rollModifier: 3,
        targetModifier: -3,
        adverseMultiplier: 0.70,
        eventWeights: Object.freeze({ good: 1.45, neutral: 1.05, bad: 0.65 })
    }),
    medium: Object.freeze({
        id: "medium",
        scoreModifier: 3,
        workScoreModifier: 5,
        chanceModifier: 4,
        availabilityModifier: 9,
        rollModifier: 1,
        targetModifier: -1,
        adverseMultiplier: 0.86,
        eventWeights: Object.freeze({ good: 1.20, neutral: 1.00, bad: 0.84 })
    }),
    hard: Object.freeze({
        id: "hard",
        scoreModifier: 0,
        workScoreModifier: 0,
        chanceModifier: 0,
        availabilityModifier: 0,
        rollModifier: 0,
        targetModifier: 0,
        adverseMultiplier: 1.00,
        eventWeights: Object.freeze({ good: 1.00, neutral: 1.00, bad: 1.00 })
    }),
    impossible: Object.freeze({
        id: "impossible",
        scoreModifier: -8,
        workScoreModifier: -3,
        chanceModifier: -10,
        availabilityModifier: -18,
        rollModifier: -4,
        targetModifier: 4,
        adverseMultiplier: 1.35,
        eventWeights: Object.freeze({ good: 0.62, neutral: 0.95, bad: 1.50 })
    })
});

setup.Difficulty.COPY = Object.freeze({
    en: Object.freeze({
        label: "Difficulty",
        description: "Changes social checks, work, risks and contextual events.",
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
        impossible: "Impossible"
    }),
    fr: Object.freeze({
        label: "Difficulté",
        description: "Modifie les interactions, le travail, les risques et les événements contextuels.",
        easy: "Facile",
        medium: "Moyen",
        hard: "Difficile",
        impossible: "Impossible"
    }),
    es: Object.freeze({
        label: "Dificultad",
        description: "Modifica las interacciones, el trabajo, los riesgos y los eventos contextuales.",
        easy: "Fácil",
        medium: "Medio",
        hard: "Difícil",
        impossible: "Imposible"
    }),
    hu: Object.freeze({
        label: "Nehézség",
        description: "Módosítja a társas próbákat, a munkát, a veszélyeket és a helyzeti eseményeket.",
        easy: "Könnyű",
        medium: "Közepes",
        hard: "Nehéz",
        impossible: "Lehetetlen"
    })
});

setup.Difficulty.clampChance = function (value, minimum = 1, maximum = 99) {
    const numeric = Number(value) || 0;
    if (numeric <= 0) return 0;
    return Math.max(Number(minimum), Math.min(Number(maximum), Math.round(numeric)));
};

setup.Difficulty.currentId = function () {
    const selected = typeof settings !== "undefined" && settings
        ? String(settings.soupirDifficulty || setup.Difficulty.DEFAULT)
        : setup.Difficulty.DEFAULT;
    return Object.prototype.hasOwnProperty.call(setup.Difficulty.LEVELS, selected)
        ? selected
        : setup.Difficulty.DEFAULT;
};

setup.Difficulty.current = function () {
    return setup.Difficulty.LEVELS[setup.Difficulty.currentId()];
};

setup.Difficulty.scoreModifier = function () {
    return Number(setup.Difficulty.current().scoreModifier) || 0;
};

/* Extra score on paid work only. Balance v0.3.93: on Easy and Medium a
 * steady worker should reach the top of a trade in about 50 days; Hard keeps
 * the original work balance. */
setup.Difficulty.workScoreModifier = function () {
    return Number(setup.Difficulty.current().workScoreModifier) || 0;
};

setup.Difficulty.rollModifier = function () {
    return Number(setup.Difficulty.current().rollModifier) || 0;
};

/* Probability that a deliberate player action succeeds or yields a useful
 * discovery. Guaranteed 0% and 100% outcomes remain guaranteed. */
setup.Difficulty.playerChance = function (chance, options) {
    const base = Number(chance) || 0;
    if (base <= 0) return 0;
    if (base >= 100) return 100;
    const settings = options && typeof options === "object" ? options : {};
    const scale = Number.isFinite(Number(settings.scale)) ? Number(settings.scale) : 1;
    const offset = (Number(setup.Difficulty.current().chanceModifier) || 0) * scale;
    return setup.Difficulty.clampChance(
        base + offset,
        Number.isFinite(Number(settings.minimum)) ? Number(settings.minimum) : 1,
        Number.isFinite(Number(settings.maximum)) ? Number(settings.maximum) : 99
    );
};

/* Probability that a person can spare enough attention to talk.  This has a
 * wider spread than ordinary checks because availability was the main source
 * of repeated refusals reported by players. */
setup.Difficulty.availabilityChance = function (chance) {
    const base = Number(chance) || 0;
    if (base <= 0) return 0;
    if (base >= 100) return 100;
    return setup.Difficulty.clampChance(
        base + (Number(setup.Difficulty.current().availabilityModifier) || 0),
        1,
        99
    );
};

/* Probability of an adverse consequence: illness, injury, blame, collapse,
 * theft or another harmful secondary effect. */
setup.Difficulty.adverseChance = function (chance) {
    const base = Number(chance) || 0;
    if (base <= 0) return 0;
    if (base >= 100) return 100;
    return setup.Difficulty.clampChance(base * setup.Difficulty.current().adverseMultiplier, 1, 99);
};

setup.Difficulty.eventWeightMultiplier = function (tone) {
    const key = ["good", "neutral", "bad"].includes(String(tone)) ? String(tone) : "neutral";
    return Number(setup.Difficulty.current().eventWeights[key]) || 1;
};

setup.Difficulty.language = function () {
    return typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
};

setup.Difficulty.copy = function () {
    return setup.Difficulty.COPY[setup.Difficulty.language()] || setup.Difficulty.COPY.en;
};

/* SugarCube displays list values literally. Replace the four stable internal
 * identifiers with localized labels whenever the Options dialog is open. */
setup.Difficulty.localizeSettingsDialog = function () {
    if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
    const copy = setup.Difficulty.copy();
    /* SugarCube 2.30 uses numeric 0..3 as <option> values, even though the
     * saved Setting is the corresponding string (easy / medium / ...).
     * Identify our own select by ID, not by the rendered option values. */
    const select = document.querySelector("#setting-control-soupirdifficulty");
    if (!select) return;
    const options = Array.from(select.options || []);
    const ids = ["easy", "medium", "hard", "impossible"];
    if (options.length !== ids.length) return;
    options.forEach((option, index) => {
        option.textContent = copy[ids[index]];
    });
    const label = document.querySelector('label[for="setting-control-soupirdifficulty"]');
    if (label) label.textContent = copy.label;
    const description = document.querySelector("#setting-desc-soupirdifficulty");
    if (description) description.textContent = copy.description;
};

setup.Difficulty.refresh = function () {
    setup.Difficulty.localizeSettingsDialog();
};

if (typeof Setting !== "undefined" && typeof Setting.addList === "function") {
    const initialCopy = setup.Difficulty.copy();
    Setting.addList("soupirDifficulty", {
        label: initialCopy.label,
        desc: initialCopy.description,
        list: ["easy", "medium", "hard", "impossible"],
        default: setup.Difficulty.DEFAULT,
        onInit() {
            setup.Difficulty.localizeSettingsDialog();
        },
        onChange() {
            setup.Difficulty.refresh();
        }
    });
}

if (typeof $ === "function") {
    $(document).on(":dialogopened :passagedisplay", function () {
        setup.Difficulty.localizeSettingsDialog();
        if (typeof setTimeout === "function") setTimeout(setup.Difficulty.localizeSettingsDialog, 0);
    });
}
