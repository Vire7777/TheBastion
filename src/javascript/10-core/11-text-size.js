"use strict";

/* SOUPIR: The Bastion v0.3.93 — text size preference (accessibility).
 * Almost every interface size is written in rem, so scaling the root font
 * size enlarges text, buttons and spacing together. Stored as a SugarCube
 * setting, like the other display preferences. */
setup.TextSize = setup.TextSize || {};
setup.TextSize.DEFAULT = "normal";
setup.TextSize.LEVELS = Object.freeze({ smaller: 80, small: 90, normal: 100, large: 112, larger: 125 });
setup.TextSize.IDS = Object.freeze(Object.keys(setup.TextSize.LEVELS));
setup.TextSize.COPY = Object.freeze({
    en: { label: "Text size", description: "Shrinks or enlarges the text and buttons of the whole game.", smaller: "Very small", small: "Small", normal: "Normal", large: "Large", larger: "Very large" },
    fr: { label: "Taille du texte", description: "Réduit ou agrandit le texte et les boutons de tout le jeu.", smaller: "Très petite", small: "Petite", normal: "Normale", large: "Grande", larger: "Très grande" },
    es: { label: "Tamaño del texto", description: "Reduce o agranda el texto y los botones de todo el juego.", smaller: "Muy pequeño", small: "Pequeño", normal: "Normal", large: "Grande", larger: "Muy grande" },
    hu: { label: "Szövegméret", description: "Az egész játék szövegét és gombjait kicsinyíti vagy nagyítja.", smaller: "Nagyon kicsi", small: "Kicsi", normal: "Normál", large: "Nagy", larger: "Nagyon nagy" }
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

/* v0.4.0 — optional compact layout, off by default: tighter spacing between
 * paragraphs and blocks and narrower margins, so a long scene fits on a laptop
 * screen. The usual layout stays the default. */
setup.CompactLayout = setup.CompactLayout || {};
setup.CompactLayout.CLASS = "soupir-compact";
setup.CompactLayout.COPY = Object.freeze({
    en: { label: "Compact layout", description: "Tightens the spacing between paragraphs so more text fits on screen." },
    fr: { label: "Mise en page compacte", description: "Resserre l'espace entre les paragraphes pour afficher plus de texte à l'écran." },
    es: { label: "Diseño compacto", description: "Reduce el espacio entre párrafos para que quepa más texto en pantalla." },
    hu: { label: "Tömör elrendezés", description: "Csökkenti a bekezdések közötti térközt, hogy több szöveg férjen a képernyőre." }
});
setup.CompactLayout.enabled = function () {
    return Boolean(typeof settings !== "undefined" && settings && settings.soupirCompactLayout === true);
};
setup.CompactLayout.apply = function () {
    if (typeof document === "undefined" || !document.documentElement || !document.documentElement.classList) return;
    document.documentElement.classList.toggle(setup.CompactLayout.CLASS, setup.CompactLayout.enabled());
};
setup.CompactLayout.localizeSettingsDialog = function () {
    if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
    const copy = setup.CompactLayout.COPY[typeof setup.getLanguage === "function" ? setup.getLanguage() : "en"] || setup.CompactLayout.COPY.en;
    const label = document.querySelector("#setting-label-soupircompactlayout");
    const description = document.querySelector("#setting-desc-soupircompactlayout");
    if (label) label.textContent = copy.label;
    if (description) description.textContent = copy.description;
};
setup.CompactLayout.refresh = function () {
    setup.CompactLayout.apply();
    setup.CompactLayout.localizeSettingsDialog();
};
{
    const previous = setup.TextSize.localizeSettingsDialog;
    setup.TextSize.localizeSettingsDialog = function () {
        previous.apply(this, arguments);
        setup.CompactLayout.localizeSettingsDialog();
    };
}

if (typeof Setting !== "undefined" && typeof Setting.addToggle === "function") {
    const copy = setup.CompactLayout.COPY[typeof setup.getLanguage === "function" ? setup.getLanguage() : "en"] || setup.CompactLayout.COPY.en;
    Setting.addToggle("soupirCompactLayout", {
        label: copy.label,
        desc: copy.description,
        default: false,
        onInit() { setup.CompactLayout.refresh(); },
        onChange() { setup.CompactLayout.refresh(); }
    });
}

/* The settings dialog is rebuilt each time it opens: translate both entries then. */
if (typeof $ === "function" && typeof document !== "undefined") {
    $(document).on(":dialogopened", () => setup.TextSize.localizeSettingsDialog());
}
