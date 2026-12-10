"use strict";

/*
 * SOUPIR: The Bastion
 * Shared item registry API. Category payloads are loaded by the adjacent
 * item modules and aggregated here without changing the historical item order.
 */
setup.Items = setup.Items || {};
setup.Items.definitions = setup.Items.definitions || {};
setup.Items.ORDER = Object.freeze([
    "acidSleeves",
    "ashFilterMask",
    "backpack",
    "patchedCoat",
    "protectiveGloves",
    "sturdySatchel",
    "toolRoll",
    "utilityBelt",
    "workGloves",
    "battery",
    "cable",
    "charcoal",
    "dynamo",
    "gears",
    "lockMechanism",
    "mechanicalParts",
    "metalPlates",
    "nails",
    "pipes",
    "planks",
    "regulator",
    "tank",
    "thickCloth",
    "translucentPanels",
    "wire",
    "deadTelephone",
    "glassMarbles",
    "radioShell",
    "peddlerPocketTorch",
    "peddlerIrritantSpray",
    "peddlerStaticOrb",
    "peddlerSurvivalManual",
    "peddlerCompass",
    "peddlerMultitool",
    "peddlerThermometer",
    "peddlerStormLighter",
    "peddlerThermalBlanket",
    "peddlerHandCrank",
    "dentedBowl",
    "myceliumWaterFlask",
    "salvagedMetal",
    "scrapCloth",
    "foodRation",
    "rondePortion",
    "waterFlask",
    "sealedRespirator",
    "reinforcedCoat",
    "sealedSleeves",
    "reinforcedBelt",
    "insectBar",
    "myceliumSkewer",
    "rootFlatbread",
    "mushroomBroth",
    "mushroomBeerFlask",
    "cutSpiritFlask",
    "strongSpiritFlask",
    "whiteDeathRakiaFlask",
    "magnifyingLens",
    "smithingHammer",
    "snareKit",
    "patientRootTreatise",
    "hookedKnife",
    "skinningKnife",
    "waxedPouch",
    "ropeCoil",
    "carePouch",
    "herbalismBook",
    "shortClub",
    "notebook",
    "sketchbook",
    "fireStriker",
    "debtLedger",
    "foldingKnife",
    "escortBadge",
    "speechNotes",
    "markedDice",
    "pryBar",
    "scavengerProbe",
    "learningSlate",
    "listeningCone",
    "forgedPasses",
    "smokedMushroomRoll",
    "stimulantPowderSachet",
]);

/* v0.3.27: merchant-only objects withdrawn from the active catalogue.
 * Older saves may still contain them; convert each physical copy to its
 * former resale value once, rather than orphaning it in a save. */
setup.Items.RETIRED_RESALE = Object.freeze({
    "ashScarf": 2,
    "coarseSoap": 1,
    "dentedPot": 1,
    "humCharm": 1,
    "needleThread": 1,
    "nuts": 1,
    "rondeFuelVial": 4,
    "rondeSpear": 7,
    "tallowCandle": 1,
    "wireBundle": 1,
    "wornBlanket": 1,
    "worthlessChit": 1,
    "repairKit": 3,
    "harvestingKnife": 3,
    "reinforcedBag": 3,
    "antisepticVial": 4,
    "bandageRoll": 3,
    "beams": 2,
    "bearings": 3,
    "bolts": 1,
    "filterMesh": 2,
    "gravel": 1,
    "hinges": 1,
    "rope": 1,
    "sand": 1,
    "screws": 1,
    "sealant": 1,
    "cameraShell": 24,
    "electricTorch": 25,
    "keyRing": 9,
    "metalCutlery": 10,
    "musicBox": 30,
    "oldWorldHandMirror": 13,
    "oldWorldLamp": 23,
    "perfumeBottle": 17,
    "plasticToy": 12,
    "pocketWatch": 28,
    "porcelainCup": 11,
    "printedMap": 18,
    "sealedTin": 21,
    "shavingRazor": 14,
    "spectacles": 15,
    "umbrellaFrame": 12,
    "wallClock": 19,
    "chalkSticks": 1,
    "charcoalSticks": 1,
    "clothPouch": 1,
    "handMirror": 2,
    "prayerCord": 2,
    "saltPacket": 1,
    "sewingKit": 2,
    "wornBook": 3,
    "oilFlask": 1,
    "snareWire": 2,
    "whetstone": 1,
    "writingKit": 4,
    "insectCage": 4,
    "doseVial": 4,
    "worryStone": 2,
    "cordCoil": 1,
    "merchantLedger": 4,
    "courierRouteMap": 4,
    "insectTongs": 2,
    "measuringSpoon": 4,
    "medicineVials": 4
});
setup.Items.retiredValue = function (id) { return Math.max(0, Number(setup.Items.RETIRED_RESALE[String(id)]) || 0); };
setup.Items.RETIRED_ITEM_REPLACEMENTS = Object.freeze({"reinforcedBag": "backpack", "repairKit": "toolRoll", "writingKit": "notebook", "insectCage": "notebook", "doseVial": "herbalismBook", "worryStone": "escortBadge", "cordCoil": "ropeCoil", "merchantLedger": "magnifyingLens", "courierRouteMap": "peddlerCompass", "insectTongs": "snareKit", "measuringSpoon": "patientRootTreatise", "medicineVials": "herbalismBook"});
/* These aliases apply only to construction stock; wire and mechanics remain
 * real, giftable artistic salvage in the player's physical bag. */
setup.Items.MATERIAL_ALIASES = Object.freeze({
    beams:{id:"planks",ratio:2}, bearings:{id:"gears",ratio:1},
    bolts:{id:"nails",ratio:1}, filterMesh:{id:"charcoal",ratio:1},
    gravel:{id:"charcoal",ratio:1}, hinges:{id:"nails",ratio:1},
    rope:{id:"thickCloth",ratio:1}, sand:{id:"charcoal",ratio:1},
    screws:{id:"nails",ratio:1}, sealant:{id:"pipes",ratio:1},
    wire:{id:"cable",ratio:1}, mechanicalParts:{id:"gears",ratio:1}
});
/* Convert obsolete construction identifiers only inside venue/housing stocks.
 * Do not touch carried art salvage: wire is still a genuine artistic object. */
setup.Items.normalizeConstructionStock = function (bag) {
    if (!bag || typeof bag !== "object" || Array.isArray(bag)) return bag;
    for (const [old, alias] of Object.entries(setup.Items.MATERIAL_ALIASES)) {
        const units = Math.max(0, Math.floor(Number(bag[old]) || 0));
        if (!Object.prototype.hasOwnProperty.call(bag, old)) continue;
        const replacement = setup.Items.get(alias.id);
        if (replacement?.category === "material" && units) {
            bag[alias.id] = (Number(bag[alias.id]) || 0) + units * alias.ratio;
        }
        delete bag[old];
    }
    return bag;
};
setup.Items.isRetired = function (id) { return Object.prototype.hasOwnProperty.call(setup.Items.RETIRED_RESALE, String(id)); };

setup.Items.registerDefinitions = function (definitions) {
    Object.entries(definitions || {}).forEach(([id, definition]) => {
        setup.Items.definitions[id] = definition;
    });
    return setup.Items.definitions;
};

setup.Items.ids = function () {
    const known = setup.Items.ORDER.filter(id => Object.prototype.hasOwnProperty.call(setup.Items.definitions, id));
    const knownSet = new Set(known);
    return known.concat(Object.keys(setup.Items.definitions).filter(id => !knownSet.has(id)));
};
setup.Items.all = function () { return setup.Items.ids().map(id => setup.Items.definitions[id]); };
setup.Items.get = function (id) { const key = String(id || ""); return setup.Items.definitions[key]
    || (setup.ArtCareer && setup.ArtCareer.definition?.(key))
    || (setup.StoryObjects && setup.StoryObjects.definition(key)) || null; };
setup.Items.has = function (id) { return Boolean(setup.Items.get(id)); };
setup.Items.name = function (id) { if (setup.ArtCareer?.isToken?.(id)) return setup.ArtCareer.name(setup.ArtCareer.fromToken(id));
    const item = setup.Items.get(id); return item ? setup.t(item.nameKey, {}, item.id) : setup.t(`item.${id}`, {}, id); };
/* Tooltip descriptions are flavour based on existing uses, never numeric bonuses.
 * Story-only belongings and works of art are dynamic inventory tokens. */
setup.Items.description = function (itemId) {
    const id = String(itemId || "");
    if (setup.ArtCareer?.isToken?.(id)) return setup.t("item.hint.artwork");
    if (setup.StoryObjects?.isToken?.(id)) {
        const instance = setup.StoryObjects.get(id.slice(6));
        return setup.t(instance?.kind === "debtNotebook" ? "item.hint.storyNotebook" : "item.hint.storyPlush");
    }
    const item = setup.Items.get(id);
    return item ? setup.t(`item.hint.${item.id}`, {}, "") : "";
};
setup.Items.marketCatalog = function (marketId) { return setup.Items.all().filter(item => item.markets && item.markets[marketId]).map(item => ({ id: item.id, ...setup.Utils.deepClone(item.markets[marketId]) })); };
setup.Items.marketObject = function (marketId) { return Object.fromEntries(setup.Items.marketCatalog(marketId).map(entry => { const copy = { ...entry }; delete copy.id; return [entry.id, copy]; })); };
/* Equipable active tools temporarily improve one or two learned skills.
 * Read live equipment state directly: no mutation, no save migration and no
 * unintended bonus from owning, gifting or storing the tool. */
setup.Items.activeToolSkillBonus = function (skillId) {
    if (!setup.Economy || typeof setup.Economy.get !== "function") return 0;
    const equipment = setup.Economy.get("equipment", null);
    const id = equipment && typeof equipment.tool === "string" ? equipment.tool : "";
    if (!id || !Array.isArray(setup.Economy.inventory?.()) || !setup.Economy.inventory().includes(id)) return 0;
    const item = setup.Items.get(id);
    if (!item?.equippable || item.effects?.slot !== "tool") return 0;
    return Math.max(0, Number(item.effects.skillBonuses?.[String(skillId || "")]) || 0);
};
setup.Items.CAREER_ACTIVE_TOOLS = Object.freeze({"marchand": "magnifyingLens", "coursier": "peddlerCompass", "forgeron": "smithingHammer", "reparateur": "toolRoll", "eleveur-insectes": "notebook", "presse-myc": "patientRootTreatise", "coupe-ronde": "hookedKnife", "cuisinier": "skinningKnife", "reserve-restaurant": "waxedPouch", "manutentionnaire": "ropeCoil", "magasinier": "notebook", "soignant": "carePouch", "pharmacien": "herbalismBook", "garde": "shortClub", "inspecteur": "notebook", "artiste": "sketchbook", "marchand-independant": "magnifyingLens", "expeditionnaire": "snareKit", "mafieux-livraison": "ropeCoil", "mafieux-recouvrement": "debtLedger", "mafieux-protection": "foldingKnife", "mafieux-escort": "escortBadge", "mafieux-eau": "herbalismBook", "conseiller": "speechNotes", "jeux-pegre": "markedDice", "fosse-insectes": "markedDice"});
setup.Items.BURGLARY_ACTIVE_TOOL = "pryBar";
setup.Items.equipmentRules = function () { return Object.fromEntries(setup.Items.all().filter(item => item.equippable).map(item => [item.id, { ...item.effects }])); };
setup.Items.giftCatalog = function () { return Object.fromEntries(setup.Items.all().filter(item => item.giftable).map(item => [item.id, { value: item.baseValue, tags: item.giftTags.slice() }])); };
setup.Items.carryGiftIds = function () { return setup.Items.all().filter(item => item.tags.includes("npc-carry")).map(item => item.id); };
setup.Items.materialCatalog = function () { return setup.Items.marketObject("housingMaterials"); };
setup.Items.validate = function () { const errors = []; const seen = new Set(); setup.Items.all().forEach(item => { if (!item.id || seen.has(item.id)) errors.push(`Duplicate or missing item id: ${item.id}`); seen.add(item.id); ["nameKey", "category", "origin"].forEach(key => { if (!item[key]) errors.push(`${item.id} lacks ${key}`); }); ["encumbrance", "baseValue", "resaleValue", "rarity"].forEach(key => { if (!Number.isFinite(Number(item[key]))) errors.push(`${item.id} lacks numeric ${key}`); }); if (!Array.isArray(item.giftTags)) errors.push(`${item.id} lacks giftTags`); if (!item.effects || typeof item.effects !== "object") errors.push(`${item.id} lacks effects`); }); return errors; };
