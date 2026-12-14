"use strict";

/* SOUPIR: The Bastion v0.3.93 — text size preference (accessibility).
 * Almost every interface size is written in rem, so scaling the root font
 * size enlarges text, buttons and spacing together. Stored as a SugarCube
 * setting, like the other display preferences. */
setup.TextSize = setup.TextSize || {};
setup.TextSize.DEFAULT = "normal";
setup.TextSize.LEVELS = Object.freeze({ normal: 100, large: 112, larger: 125 });
setup.TextSize.IDS = Object.freeze(Object.keys(setup.TextSize.LEVELS));
setup.TextSize.COPY = Object.freeze({
    en: { label: "Text size", description: "Enlarges the text and buttons of the whole game.", normal: "Normal", large: "Large", larger: "Very large" },
    fr: { label: "Taille du texte", description: "Agrandit le texte et les boutons de tout le jeu.", normal: "Normale", large: "Grande", larger: "Très grande" },
    es: { label: "Tamaño del texto", description: "Agranda el texto y los botones de todo el juego.", normal: "Normal", large: "Grande", larger: "Muy grande" },
    hu: { label: "Szövegméret", description: "Az egész játék szövegét és gombjait nagyítja.", normal: "Normál", large: "Nagy", larger: "Nagyon nagy" }
});

setup.TextSize.currentId = function () {
    const stored = typeof settings !== "undefined" && settings
        ? String(settings.soupirTextSize || setup.TextSize.DEFAULT)
        : setup.TextSize.DEFAULT;
    return Object.prototype.hasOwnProperty.call(setup.TextSize.LEVELS, stored) ? stored : setup.TextSize.DEFAULT;
};

setup.TextSize.percent = function () {
    return setup.TextSize.LEVELS[setup.TextSize.currentId()];
};

setup.TextSize.apply = function () {
    if (typeof document === "undefined" || !document.documentElement || !document.documentElement.style) return;
    document.documentElement.style.fontSize = `${setup.TextSize.percent()}%`;
};

setup.TextSize.copy = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.TextSize.COPY[language] || setup.TextSize.COPY.en;
};

/* SugarCube lists use zero-based numeric option values: change only the text. */
setup.TextSize.localizeSettingsDialog = function () {
    if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
    const id = "soupirtextsize";
    const select = document.querySelector(`#setting-control-${id}`);
    if (!select || !select.options || select.options.length !== setup.TextSize.IDS.length) return;
    const copy = setup.TextSize.copy();
    Array.from(select.options).forEach((option, index) => { option.textContent = copy[setup.TextSize.IDS[index]]; });
    const label = document.querySelector(`#setting-label-${id}`) || document.querySelector(`label[for="${select.id}"]`);
    const description = document.querySelector(`#setting-desc-${id}`);
    if (label) label.textContent = copy.label;
    if (description) description.textContent = copy.description;
};

setup.TextSize.refresh = function () {
    setup.TextSize.apply();
    setup.TextSize.localizeSettingsDialog();
};

if (typeof Setting !== "undefined" && typeof Setting.addList === "function") {
    const copy = setup.TextSize.copy();
    Setting.addList("soupirTextSize", {
        label: copy.label,
        desc: copy.description,
        list: setup.TextSize.IDS,
        default: setup.TextSize.DEFAULT,
        onInit() { setup.TextSize.refresh(); },
        onChange() { setup.TextSize.refresh(); }
    });
}
