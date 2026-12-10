"use strict";

/*
 * SOUPIR: The Bastion — Housing expansion data.
 * Shared housing definitions formerly embedded in Lower District data.
 */

setup.Housing = setup.Housing || {};

setup.Housing.EXPANSION_VERSION = 4;

setup.Housing.WORK_SESSIONS = [2, 5, 8];

setup.Housing.STORABLE_SUPPLIES = {
    foodRations: { labelKey: "inventory.food" },
    rondePortions: { labelKey: "inventory.ronde" },
    waterFlasks: { labelKey: "inventory.water" }
};

setup.Housing.MATERIALS = setup.Items.materialCatalog();

setup.Housing.TRACKS = {
    roof:       { max: 3, group: "structure", skills: ["crafting", "survival"] },
    windows:    { max: 3, group: "structure", skills: ["crafting", "metalworking"] },
    door:       { max: 3, group: "security", skills: ["crafting", "metalworking"] },
    walls:      { max: 2, group: "structure", skills: ["crafting", "strength"] },
    bedding:    { max: 3, group: "comfort", skills: ["crafting", "scavenging"] },
    kitchen:    { max: 3, group: "comfort", skills: ["crafting", "cooking", "fireHandling"] },
    living:     { max: 3, group: "comfort", skills: ["crafting", "reasoning"] },
    storage:    { max: 2, group: "security", skills: ["crafting", "appraisal"] },
    hideout:    { max: 3, group: "security", skills: ["crafting", "stealth"] },
    heating:    { max: 3, group: "autonomy", skills: ["fireHandling", "mechanics"] },
    rainwater:  { max: 3, group: "autonomy", skills: ["mechanics", "survival"] },
    filtration: { max: 3, group: "autonomy", skills: ["mechanics", "survival", "pharmacology"] },
    windPower:  { max: 4, group: "autonomy", skills: ["mechanics", "metalworking", "learning"] }
};

setup.Housing.PROJECTS = {
    "roof:1":       { hours: 12, difficulty: 5, materials: { planks: 4, nails: 5, pipes: 1 } },
    "roof:2":       { hours: 30, difficulty: 9, materials: { planks: 12, metalPlates: 2, nails: 6, pipes: 2 } },
    "roof:3":       { hours: 55, difficulty: 14, materials: { planks: 8, metalPlates: 6, nails: 6, pipes: 3 } },
    "windows:1":    { hours: 10, difficulty: 4, materials: { planks: 3, thickCloth: 2, nails: 3 } },
    "windows:2":    { hours: 24, difficulty: 8, materials: { translucentPanels: 2, nails: 7, pipes: 2 } },
    "windows:3":    { hours: 40, difficulty: 12, materials: { translucentPanels: 4, metalPlates: 2, nails: 4, pipes: 3 } },
    "door:1":       { hours: 8, difficulty: 4, materials: { planks: 4, nails: 6 } },
    "door:2":       { hours: 22, difficulty: 8, materials: { metalPlates: 2, nails: 7, lockMechanism: 1 } },
    "door:3":       { hours: 45, difficulty: 13, materials: { metalPlates: 5, nails: 8, lockMechanism: 2, cable: 2 } },
    "walls:1":      { hours: 16, difficulty: 6, materials: { planks: 6, nails: 6, pipes: 1 } },
    "walls:2":      { hours: 42, difficulty: 12, materials: { planks: 12, metalPlates: 3, nails: 6 } },
    "bedding:1":    { hours: 6, difficulty: 3, materials: { thickCloth: 6 } },
    "bedding:2":    { hours: 18, difficulty: 6, materials: { planks: 4, thickCloth: 8, nails: 4 } },
    "bedding:3":    { hours: 32, difficulty: 10, materials: { planks: 6, thickCloth: 12, nails: 4 } },
    "kitchen:1":    { hours: 8, difficulty: 4, materials: { planks: 3, metalPlates: 1, nails: 3 } },
    "kitchen:2":    { hours: 24, difficulty: 8, materials: { pipes: 2, metalPlates: 3, nails: 4, charcoal: 2 } },
    "kitchen:3":    { hours: 45, difficulty: 13, materials: { metalPlates: 6, pipes: 4, charcoal: 1, gears: 2 } },
    "living:1":     { hours: 6, difficulty: 3, materials: { planks: 2, nails: 2 } },
    "living:2":     { hours: 18, difficulty: 6, materials: { planks: 5, thickCloth: 4, nails: 3 } },
    "living:3":     { hours: 36, difficulty: 10, materials: { planks: 8, metalPlates: 2, cable: 2 } },
    "storage:1":    { hours: 8, difficulty: 4, materials: { planks: 4, nails: 4 } },
    "storage:2":    { hours: 20, difficulty: 8, materials: { planks: 8, metalPlates: 2, lockMechanism: 1, nails: 4 } },
    "hideout:1":    { hours: 10, difficulty: 6, materials: { planks: 3, nails: 2 } },
    "hideout:2":    { hours: 28, difficulty: 10, materials: { metalPlates: 2, nails: 6, lockMechanism: 1 } },
    "hideout:3":    { hours: 50, difficulty: 15, materials: { metalPlates: 5, nails: 6, lockMechanism: 2 } },
    "heating:1":    { hours: 12, difficulty: 6, materials: { metalPlates: 2, pipes: 2, nails: 3, charcoal: 2 } },
    "heating:2":    { hours: 30, difficulty: 10, materials: { metalPlates: 5, pipes: 6, nails: 6 } },
    "heating:3":    { hours: 54, difficulty: 15, materials: { metalPlates: 8, pipes: 8, gears: 2, nails: 9 } },
    "rainwater:1":  { hours: 14, difficulty: 6, requires: { roof: 1 }, materials: { planks: 2, pipes: 4, tank: 1 } },
    "rainwater:2":  { hours: 32, difficulty: 10, requires: { roof: 2, rainwater: 1 }, materials: { pipes: 6, tank: 2, charcoal: 1, nails: 5 } },
    "rainwater:3":  { hours: 60, difficulty: 15, requires: { roof: 3, rainwater: 2 }, materials: { pipes: 10, tank: 3, metalPlates: 3, nails: 8 } },
    "filtration:1": { hours: 10, difficulty: 5, requires: { rainwater: 1 }, materials: { thickCloth: 2, charcoal: 7 } },
    "filtration:2": { hours: 28, difficulty: 9, requires: { filtration: 1 }, materials: { pipes: 3, charcoal: 12 } },
    "filtration:3": { hours: 52, difficulty: 14, requires: { filtration: 2, rainwater: 2 }, materials: { pipes: 6, charcoal: 12, tank: 1 } },
    "windPower:1":  { hours: 16, difficulty: 8, requires: { roof: 2 }, materials: { planks: 4, metalPlates: 2, nails: 6 } },
    "windPower:2":  { hours: 24, difficulty: 11, requires: { windPower: 1 }, materials: { metalPlates: 4, gears: 6 } },
    "windPower:3":  { hours: 36, difficulty: 14, requires: { windPower: 2 }, materials: { dynamo: 1, cable: 10 } },
    "windPower:4":  { hours: 42, difficulty: 16, requires: { windPower: 3 }, materials: { battery: 1, regulator: 1, cable: 8 } }
};

setup.Housing.SOURCE_MULTIPLIERS = Object.freeze({ market: 1, workshops: 1.05, expedition: 0.9, black: 1.75 });
setup.Housing.SOURCE_LOCATION_IDS = Object.freeze({ market: 4, workshops: 8, expedition: 2, black: 10 });

