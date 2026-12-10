"use strict";

/*
 * SOUPIR: The Bastion
 * Shared fixed scene-background system.
 *
 * Add the matching image files to assets/backgrounds/. The same CSS rendering
 * is reused for every scene; only the image path changes here.
 */

setup.SceneBackgrounds = setup.SceneBackgrounds || {};


/* A global visual preference, stored by SugarCube outside campaign saves.
 * All scene images and the introduction use the same variable. No passage
 * refresh or restart is needed when changing the setting. */
setup.SceneBackgrounds.BLUR_DEFAULT = "medium";
setup.SceneBackgrounds.BLUR_LEVELS = Object.freeze({
    off: 0,
    light: 1,
    medium: 3,
    strong: 6
});
setup.SceneBackgrounds.BLUR_IDS = Object.freeze(Object.keys(setup.SceneBackgrounds.BLUR_LEVELS));
setup.SceneBackgrounds.BLUR_COPY = Object.freeze({
    en: Object.freeze({
        label: "Background blur",
        description: "Adjusts the blur of scenery images without blurring the text.",
        off: "None (sharp)",
        light: "Light (1 px)",
        medium: "Medium (3 px)",
        strong: "Strong (6 px)"
    }),
    fr: Object.freeze({
        label: "Flou des décors",
        description: "Règle le flou des images d'arrière-plan sans flouter les textes.",
        off: "Aucun (net)",
        light: "Léger (1 px)",
        medium: "Moyen (3 px)",
        strong: "Fort (6 px)"
    }),
    es: Object.freeze({
        label: "Desenfoque de fondos",
        description: "Ajusta el desenfoque de los escenarios sin afectar al texto.",
        off: "Ninguno (nítido)",
        light: "Ligero (1 px)",
        medium: "Medio (3 px)",
        strong: "Fuerte (6 px)"
    }),
    hu: Object.freeze({
        label: "Háttér elmosása",
        description: "A háttérképek elmosását állítja, a szöveg élessége nem változik.",
        off: "Nincs (éles)",
        light: "Enyhe (1 px)",
        medium: "Közepes (3 px)",
        strong: "Erős (6 px)"
    })
});

setup.SceneBackgrounds.blurId = function () {
    const stored = typeof settings !== "undefined" && settings
        ? String(settings.soupirBackgroundBlur || setup.SceneBackgrounds.BLUR_DEFAULT)
        : setup.SceneBackgrounds.BLUR_DEFAULT;
    return Object.prototype.hasOwnProperty.call(setup.SceneBackgrounds.BLUR_LEVELS, stored)
        ? stored
        : setup.SceneBackgrounds.BLUR_DEFAULT;
};

setup.SceneBackgrounds.blurPixels = function () {
    return setup.SceneBackgrounds.BLUR_LEVELS[setup.SceneBackgrounds.blurId()];
};

setup.SceneBackgrounds.applyBlur = function () {
    if (typeof document === "undefined" || !document.documentElement
        || !document.documentElement.style
        || typeof document.documentElement.style.setProperty !== "function") return;
    document.documentElement.style.setProperty(
        "--scene-background-blur",
        `${setup.SceneBackgrounds.blurPixels()}px`
    );
};

setup.SceneBackgrounds.blurCopy = function () {
    const language = typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
    return setup.SceneBackgrounds.BLUR_COPY[language] || setup.SceneBackgrounds.BLUR_COPY.en;
};

/* SugarCube lists use zero-based numeric option values, even when the stored
 * preference is a string. Change only the displayed text, never those values. */
setup.SceneBackgrounds.localizeBlurSettingsDialog = function () {
    if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
    const id = "soupirbackgroundblur";
    const select = document.querySelector(`#setting-control-${id}`);
    if (!select || !select.options || select.options.length !== setup.SceneBackgrounds.BLUR_IDS.length) return;
    const copy = setup.SceneBackgrounds.blurCopy();
    Array.from(select.options).forEach((option, index) => {
        option.textContent = copy[setup.SceneBackgrounds.BLUR_IDS[index]];
    });
    const label = document.querySelector(`#setting-label-${id}`)
        || document.querySelector(`label[for="${select.id}"]`);
    const description = document.querySelector(`#setting-desc-${id}`);
    if (label) label.textContent = copy.label;
    if (description) description.textContent = copy.description;
};

setup.SceneBackgrounds.refreshBlur = function () {
    setup.SceneBackgrounds.applyBlur();
    setup.SceneBackgrounds.localizeBlurSettingsDialog();
};

if (typeof Setting !== "undefined" && typeof Setting.addList === "function") {
    const copy = setup.SceneBackgrounds.blurCopy();
    Setting.addList("soupirBackgroundBlur", {
        label: copy.label,
        desc: copy.description,
        list: setup.SceneBackgrounds.BLUR_IDS,
        default: setup.SceneBackgrounds.BLUR_DEFAULT,
        onInit() {
            setup.SceneBackgrounds.refreshBlur();
        },
        onChange() {
            setup.SceneBackgrounds.refreshBlur();
        }
    });
}

setup.SceneBackgrounds.quarantine = "assets/backgrounds/quarantine.webp";
setup.SceneBackgrounds.home = "assets/backgrounds/lower-district-home.webp";

setup.SceneBackgrounds.venues = {
    BastionInsectFightPit: "assets/backgrounds/insect-works-arena.webp",
    BastionLowerBar: "assets/backgrounds/lower_district_bar.webp",
    BastionLowerRestaurant: "assets/backgrounds/lower_district_illegal_restaurant.webp",
    BastionLowerLender: "assets/backgrounds/lower_district_fence_lender.webp",
    BastionLowerHealer: "assets/backgrounds/lower_district_clandestine_healer.webp",
    BastionLowerJunkRoom: "assets/backgrounds/lower_district_flea_market.webp",
    BastionLowerMaterialDealer: "assets/backgrounds/lower_district_material_vendor.webp",
    BastionLowerArtStudio: "assets/backgrounds/lower-district-artist-studio.webp",
    BarracksTrainingRoom: "assets/backgrounds/barracks-training-room.webp",
    CouncilInvestigationsOffice: "assets/backgrounds/council-investigations-office.webp",
    CouncilLibrary: "assets/backgrounds/council-library.webp",
    BastionBossResidence: "assets/backgrounds/boss-residence.webp",
    BastionUpperGamingHouse: "assets/backgrounds/copper-ledger-gambling-hall.webp",
    AssemblyRootCell: "assets/backgrounds/assembly-root-cell.webp"
};

setup.SceneBackgrounds.locations = {
    1: "assets/backgrounds/entrance-barracks.webp",
    2: "assets/backgrounds/expedition-yard.webp",
    3: "assets/backgrounds/infirmary.webp",
    4: "assets/backgrounds/central-square.webp",
    5: "assets/backgrounds/insect-works.webp",
    6: "assets/backgrounds/mycelium-works.webp",
    7: "assets/backgrounds/warehouses.webp",
    8: "assets/backgrounds/workshops-forge.webp",
    9: "assets/backgrounds/communal-restaurant.webp",
    10: "assets/backgrounds/lower-district.webp",
    11: "assets/backgrounds/council-house.webp",
    12: "assets/backgrounds/assembly-house.webp",
    13: "assets/backgrounds/upper-district.webp"
};

setup.SceneBackgrounds.clear = function () {
    const body = document.body;

    body.classList.remove(
        "scene-background",
        "quarantine-background",
        "infirmary-background"
    );

    body.style.removeProperty("--scene-background-image");
};

setup.SceneBackgrounds.apply = function (imagePath) {
    setup.SceneBackgrounds.clear();

    if (!imagePath) {
        return;
    }

    document.body.style.setProperty(
        "--scene-background-image",
        `url("${imagePath}")`
    );
    document.body.classList.add("scene-background");
};

setup.SceneBackgrounds.forCurrentPassage = function () {
    const passageName = State.passage;
    const isIntro = passageName === "Intro";
    const isStart = passageName === "Start";
    const isBastionMap = passageName === "BastionFirstEntry";

    document.body.classList.toggle("intro-page", isIntro);
    document.body.classList.toggle("bastion-map-page", isBastionMap);

    /*
     * The opening screen stays plain. The quarantine image begins after the
     * player clicks "Open your eyes" and remains through the whole prologue.
     */
    if (isIntro || isStart || isBastionMap) {
        setup.SceneBackgrounds.clear();
        return;
    }

    if (!setup.WorldState.hasSeenMap()) {
        setup.SceneBackgrounds.apply(setup.SceneBackgrounds.quarantine);
        return;
    }

    if (passageName === "BastionHome") {
        setup.SceneBackgrounds.apply(setup.SceneBackgrounds.home);
        return;
    }

    if (Object.prototype.hasOwnProperty.call(setup.SceneBackgrounds.venues, passageName)) {
        setup.SceneBackgrounds.apply(setup.SceneBackgrounds.venues[passageName]);
        return;
    }

    const locationId = Math.max(
        1,
        Math.min(13, Number(setup.WorldState.locationId()) || 1)
    );

    setup.SceneBackgrounds.apply(
        setup.SceneBackgrounds.locations[locationId]
    );
};

$(document).on(":dialogopened", function () {
    setup.SceneBackgrounds.localizeBlurSettingsDialog();
});

$(document).on(":passagedisplay", function () {
    setup.SceneBackgrounds.forCurrentPassage();
});
