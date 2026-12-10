"use strict";

/* SOUPIR: The Bastion — substance registry, player state and carried doses. */
setup.Drugs = setup.Drugs || {};

setup.Drugs.VERSION = 4;
setup.Drugs.NPC_PROFILE_VERSION = 2;
setup.Drugs.SUBSTANCES = Object.freeze({
    myceliumWater: Object.freeze({
        id: "myceliumWater",
        itemId: "myceliumWaterFlask",
        nameKey: "drugs.myceliumWater.name",
        qualityOrder: ["diluted", "clean", "concentrated"],
        qualities: Object.freeze({
            /* All need values are reductions: higher is better.  Skill boosts are
             * temporary effective levels and never alter permanent progression. */
            diluted: Object.freeze({
                potency: 0.80, dependence: 1.00, adverse: 2, basePrice: 5,
                hungerRelief: 30, stressRelief: 24, fatigueRelief: 18,
                skillBoosts: 2, activeIntensity: 52, decayPer15: 4.2,
                toleranceGain: 1.1, comedownHours: 3, comedownFatiguePerHour: 0.7
            }),
            /* "clean" is the stable internal id kept for save compatibility; the
             * player-facing quality is "pure". */
            clean: Object.freeze({
                potency: 1.25, dependence: 3.00, adverse: 3, basePrice: 12,
                hungerRelief: 46, stressRelief: 36, fatigueRelief: 30,
                skillBoosts: 4, activeIntensity: 68, decayPer15: 4.0,
                toleranceGain: 2.0, comedownHours: 5, comedownFatiguePerHour: 1.2
            }),
            concentrated: Object.freeze({
                potency: 1.65, dependence: 4.00, adverse: 16, basePrice: 18,
                hungerRelief: 58, stressRelief: 45, fatigueRelief: 42,
                skillBoosts: 5, activeIntensity: 90, decayPer15: 6.5,
                toleranceGain: 3.0, comedownHours: 7, comedownFatiguePerHour: 2.0
            }),

        })
    })
});

/* Three displayed qualities; old saves keep their physical doses and old bad
 * batches retain their contamination hazard separately from strength. */
setup.Drugs.normalizeQuality = function (qualityId) {
    if (qualityId === "concentrated") return "concentrated";
    if (qualityId === "clean" || qualityId === "pure") return "clean";
    return "diluted";
};
setup.Drugs.legacyContaminated = function (qualityId) { return qualityId === "adulterated"; };

setup.Drugs.defaultSubstanceState = function () {
    return {
        totalDoses: 0,
        tolerance: 0,
        dependence: 0,
        craving: 0,
        activeIntensity: 0,
        activeSkillModifiers: {},
        activeQuality: null,
        activeDecayPer15: 5.5,
        lastDoseMinute: null,
        lastQuality: null,
        withdrawalLevel: 0,
        withdrawalStartedMinute: null,
        withdrawalEndMinute: null,
        withdrawalInitialDependence: 0,
        withdrawalCompletedCount: 0,
        acuteWithdrawalUntilMinute: null,
        acuteWithdrawalSkillModifiers: {},
        acuteWithdrawalProfile: null,
        acuteWithdrawalEffects: {},
        lastWithdrawalCrisisMinute: null,
        lastWithdrawalCrisisKind: null,
        withdrawalCrisisCount: 0,
        comedownUntilMinute: null,
        comedownFatiguePerHour: 0,
        overdoseCount: 0,
        lastOutcome: null,
        lastRoulette: null
    };
};

setup.Drugs.defaultState = function () {
    return {
        version: setup.Drugs.VERSION,
        substances: { myceliumWater: setup.Drugs.defaultSubstanceState() },
        carriedLots: [],
        lastResult: null
    };
};

setup.Drugs.ensure = function () {
    const state = setup.PlayerState.section("drugState", setup.Drugs.defaultState());
    setup.Utils.ensureDefaults(state, setup.Drugs.defaultState());
    state.version = setup.Drugs.VERSION;
    state.substances = state.substances && typeof state.substances === "object" ? state.substances : {};
    if (!state.substances.myceliumWater || typeof state.substances.myceliumWater !== "object") state.substances.myceliumWater = setup.Drugs.defaultSubstanceState();
    setup.Utils.ensureDefaults(state.substances.myceliumWater, setup.Drugs.defaultSubstanceState());
    const record = state.substances.myceliumWater;
    for (const field of ["activeQuality", "lastQuality"]) {
        if (record[field]) record[field] = setup.Drugs.normalizeQuality(record[field]);
    }
    record.activeSkillModifiers = record.activeSkillModifiers && typeof record.activeSkillModifiers === "object" ? record.activeSkillModifiers : {};
    record.acuteWithdrawalSkillModifiers = record.acuteWithdrawalSkillModifiers && typeof record.acuteWithdrawalSkillModifiers === "object" ? record.acuteWithdrawalSkillModifiers : {};
    record.acuteWithdrawalEffects = record.acuteWithdrawalEffects && typeof record.acuteWithdrawalEffects === "object" ? record.acuteWithdrawalEffects : {};
    state.carriedLots = Array.isArray(state.carriedLots) ? state.carriedLots.filter(lot => lot && lot.itemId) : [];
    for (const lot of state.carriedLots) {
        lot.contaminated = lot.contaminated === true || setup.Drugs.legacyContaminated(lot.quality);
        lot.quality = setup.Drugs.normalizeQuality(lot.quality);
    }
    setup.Drugs.syncCarriedLots(state);
    return state;
};

setup.Drugs.substanceState = function (id = "myceliumWater") {
    return setup.Drugs.ensure().substances[id] || null;
};

setup.Drugs.quality = function (qualityId) {
    const substance = setup.Drugs.SUBSTANCES.myceliumWater;
    return substance.qualities[setup.Drugs.normalizeQuality(qualityId)];
};

setup.Drugs.isDrugItem = function (itemId) {
    return Object.values(setup.Drugs.SUBSTANCES).some(substance => substance.itemId === itemId);
};

setup.Drugs.inventoryDoseCount = function () {
    return setup.Economy.inventory().filter(id => id === setup.Drugs.SUBSTANCES.myceliumWater.itemId).length;
};

setup.Drugs.defaultCarriedLot = function () {
    return { id: null, itemId: "myceliumWaterFlask", substanceId: "myceliumWater", quality: "diluted", contaminated: false, sourceNetwork: null, sellerId: null };
};

setup.Drugs.syncCarriedLots = function (state) {
    const record = state || setup.PlayerState.section("drugState", null);
    if (!record || !Array.isArray(record.carriedLots)) return;
    const count = setup.Economy.inventory().filter(id => id === "myceliumWaterFlask").length;
    // Drop only surplus trailing lots. Removing an arbitrary inventory copy
    // is handled at that ordinal in Inventory.removeAt; never shift other lots.
    if (record.carriedLots.length > count) record.carriedLots.splice(count);
    while (record.carriedLots.length < count) record.carriedLots.push(setup.Drugs.defaultCarriedLot());
};

setup.Drugs.registerCarriedDose = function (options) {
    const settings = options || {};
    const state = setup.Drugs.ensure();
    const count = setup.Drugs.inventoryDoseCount();
    // Actual acquisitions always designate the newly appended physical flask.
    // The default preserves bulk registration of existing unregistered flasks.
    const ordinal = settings.newlyAcquired === true ? count - 1 : state.carriedLots.findIndex(lot => !lot.id && !lot.sourceNetwork && !lot.sellerId && lot.quality === "diluted" && !lot.contaminated);
    if (ordinal < 0 || ordinal >= count) return null;
    state.carriedLots[ordinal] = {
        id: setup.RNG.id("drug-lot"),
        itemId: "myceliumWaterFlask",
        substanceId: "myceliumWater",
        quality: setup.Drugs.normalizeQuality(settings.quality),
        contaminated: settings.contaminated === true || setup.Drugs.legacyContaminated(settings.quality),
        sourceNetwork: settings.sourceNetwork || null,
        sellerId: settings.sellerId || null,
        acquiredMinute: setup.WorldState.absoluteMinute()
    };
    setup.Drugs.syncCarriedLots(state);
    return state.carriedLots[ordinal] || null;
};

setup.Drugs.drugOrdinalForInventoryIndex = function (inventoryIndex) {
    const target = Math.max(0, Number(inventoryIndex) || 0);
    const inventory = setup.Economy.inventory();
    let ordinal = -1;
    for (let index = 0; index <= target && index < inventory.length; index += 1) {
        if (inventory[index] === "myceliumWaterFlask") ordinal += 1;
    }
    return inventory[target] === "myceliumWaterFlask" ? ordinal : -1;
};

setup.Drugs.inventoryLot = function (inventoryIndex) {
    const state = setup.Drugs.ensure();
    const ordinal = setup.Drugs.drugOrdinalForInventoryIndex(inventoryIndex);
    if (ordinal < 0) return null;
    return state.carriedLots[ordinal] || {
        id: null, itemId: "myceliumWaterFlask", substanceId: "myceliumWater", quality: "diluted", contaminated: false, sourceNetwork: null, sellerId: null
    };
};

setup.Drugs.removeDoseFromInventory = function (lotIndex) {
    const itemId = "myceliumWaterFlask";
    const desired = Number.isInteger(Number(lotIndex)) ? Math.max(0, Number(lotIndex)) : 0;
    const inventory = setup.Economy.inventory();
    let seen = -1;
    let index = -1;
    for (let cursor = 0; cursor < inventory.length; cursor += 1) {
        if (inventory[cursor] !== itemId) continue;
        seen += 1;
        if (seen === desired) { index = cursor; break; }
    }
    if (index < 0) return false;
    if (setup.Inventory) return setup.Inventory.removeAt(index, { silent: true }) === itemId;
    return inventory.splice(index, 1)[0] === itemId;
};

// A flask and its record leave custody together. Do not splice the
// metadata before calling Inventory.removeAt: ensure() may run in between.
setup.Drugs.takeInventoryDose = function (lotIndex) {
    const state = setup.Drugs.ensure();
    const desired = Number.isInteger(Number(lotIndex)) ? Math.max(0, Number(lotIndex)) : 0;
    if (desired >= setup.Drugs.inventoryDoseCount()) return null;
    const lot = { ...(state.carriedLots[desired] || setup.Drugs.defaultCarriedLot()) };
    if (!setup.Drugs.removeDoseFromInventory(desired)) return null;
    return lot;
};

setup.Drugs.withdrawalDurationDays = function (dependence) {
    const value = setup.Utils.clamp(Number(dependence) || 0, 0, 100);
    if (value < 15) return 0;
    if (value < 30) return 3;
    if (value < 50) return 5;
    if (value < 70) return 7;
    if (value < 85) return 8;
    return 10;
};

setup.Drugs.withdrawalActive = function (record, now) {
    const value = record || setup.Drugs.substanceState();
    const minute = now == null ? setup.WorldState.absoluteMinute() : Number(now);
    return Boolean(value && value.withdrawalStartedMinute != null && value.withdrawalEndMinute != null
        && minute < Number(value.withdrawalEndMinute));
};

setup.Drugs.withdrawalProgress = function (record, now) {
    const value = record || setup.Drugs.substanceState();
    if (!value || value.withdrawalStartedMinute == null || value.withdrawalEndMinute == null) return 0;
    const start = Number(value.withdrawalStartedMinute);
    const end = Number(value.withdrawalEndMinute);
    if (!(end > start)) return 0;
    const minute = now == null ? setup.WorldState.absoluteMinute() : Number(now);
    return setup.Utils.clamp((minute - start) / (end - start), 0, 1);
};

setup.Drugs.withdrawalBand = function (record) {
    const value = record || setup.Drugs.substanceState();
    if (!value || !setup.Drugs.withdrawalActive(value)) return 0;
    const initial = Math.max(Number(value.withdrawalInitialDependence) || Number(value.dependence) || 0, 0);
    const peak = initial >= 60 ? 3 : initial >= 35 ? 2 : 1;
    const progress = setup.Drugs.withdrawalProgress(value);
    if (progress >= 0.78) return 1;
    if (progress >= 0.45) return Math.max(1, peak - 1);
    return peak;
};

setup.Drugs.skillModifier = function (skillId) {
    const record = setup.Drugs.substanceState();
    if (!record) return 0;
    let modifier = 0;
    const id = String(skillId || "");
    if ((Number(record.activeIntensity) || 0) > 5 && record.activeSkillModifiers && typeof record.activeSkillModifiers === "object") {
        modifier += Number(record.activeSkillModifiers[id]) || 0;
    }
    /* Physical withdrawal suppresses every effective skill by one. Acute
     * crises may temporarily push selected skills down by one additional level. */
    if ((Number(record.withdrawalLevel) || 0) > 0) modifier -= 1;
    const now = setup.WorldState.absoluteMinute();
    if (record.acuteWithdrawalUntilMinute != null && now < Number(record.acuteWithdrawalUntilMinute)) {
        modifier += Number((record.acuteWithdrawalSkillModifiers || {})[id]) || 0;
    }
    return setup.Utils.clamp(modifier, -2, 1);
};

setup.Drugs.activeSkillIds = function () {
    const record = setup.Drugs.substanceState();
    if (!record || (Number(record.activeIntensity) || 0) <= 5) return [];
    return Object.entries(record.activeSkillModifiers || {})
        .filter(([, value]) => Number(value) !== 0)
        .map(([id]) => id);
};

setup.Drugs.statusKey = function () {
    const record = setup.Drugs.substanceState();
    if (!record || record.totalDoses < 1) return "drugs.status.unexposed";
    if (record.withdrawalLevel >= 3) return "drugs.status.withdrawalSevere";
    if (record.withdrawalLevel === 2) return "drugs.status.withdrawalModerate";
    if (record.withdrawalLevel === 1) return "drugs.status.withdrawalMild";
    if (record.activeIntensity >= 70) return "drugs.status.high";
    if (record.activeIntensity > 5) return "drugs.status.active";
    if (Number(record.comedownUntilMinute) > setup.WorldState.absoluteMinute()) return "drugs.status.comedown";
    if (record.dependence >= 60) return "drugs.status.dependent";
    if (record.dependence >= 30) return "drugs.status.habit";
    return "drugs.status.exposed";
};

setup.Drugs.dependenceLabelKey = function () {
    const record = setup.Drugs.substanceState();
    const dependence = Number(record && record.dependence) || 0;
    if (dependence >= 75) return "drugs.dependence.severe";
    if (dependence >= 50) return "drugs.dependence.strong";
    if (dependence >= 25) return "drugs.dependence.developing";
    if (dependence > 0) return "drugs.dependence.low";
    return "drugs.dependence.none";
};
