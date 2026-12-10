"use strict";

/* =========================================================
   SOUPIR: THE BASTION — NPC PERSONAL PSEUDO-ECONOMY
   =========================================================
   Residents do not run a full simulated household economy. Instead, each
   adult has a plausible financial band derived from occupation, status,
   household burden and current shortages. Real player transactions remain
   authoritative; a once-per-day drift only nudges the resident slowly toward
   that band. A robbed resident therefore stays poor for days, while a large
   gift remains meaningful instead of being erased by a daily recalculation.
 */

setup.NPCEconomy = setup.NPCEconomy || {};
setup.NPCEconomy.VERSION = 2;
setup.NPCEconomy.MAX_WALLET = 250;
setup.NPCEconomy.MAX_DAILY_CASH_DRIFT = 3;
setup.NPCEconomy.MAX_FOOD_STOCK = 3;
setup.NPCEconomy.MAX_WATER_STOCK = 2;
setup.NPCEconomy.SCARCITY_COST = Object.freeze({ abundant: -2, favorable: -1, normal: 0, strained: 1, shortage: 2, crisis: 3 });
setup.NPCEconomy.HELP_REQUEST_COOLDOWN_DAYS = 4;
setup.NPCEconomy.SIGN_SKILLS = Object.freeze(["appraisal", "streetwise", "preservation", "crafting"]);

setup.NPCEconomy.playerSkill = function (skillId) {
    if (setup.NPC && typeof setup.NPC.playerSkillValue === "function") return Math.max(0, Number(setup.NPC.playerSkillValue(skillId)) || 0);
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") return Math.max(0, Number(setup.CharacterCreation.effectiveSkillValue(skillId)) || 0);
    return 0;
};

setup.NPCEconomy.occupation = function (person) {
    return setup.NPC.OCCUPATIONS[person && person.occupation] || setup.NPC.OCCUPATIONS.unemployed;
};

setup.NPCEconomy.dependentCount = function (person) {
    if (!person || !Array.isArray(person.socialLinks)) return 0;
    return person.socialLinks.reduce((count, link) => {
        if (!link || !Array.isArray(link.roles) || !link.roles.includes("parent")) return count;
        const target = setup.NPC.personById(link.targetId);
        return count + (target && target.alive !== false && Number(target.age) < 18 ? 1 : 0);
    }, 0);
};

setup.NPCEconomy.partnerCount = function (person) {
    if (!person || !Array.isArray(person.socialLinks)) return 0;
    return person.socialLinks.some(link => link && Array.isArray(link.roles) && link.roles.some(role => ["spouse", "partner"].includes(role))
        && setup.NPC.personById(link.targetId)?.alive !== false) ? 1 : 0;
};

setup.NPCEconomy.scarcityBurden = function () {
    if (!setup.EconomicPressure || typeof setup.EconomicPressure.severity !== "function") return 0;
    const sectors = ["food", "water", "materials"];
    const total = sectors.reduce((sum, sector) => sum + (setup.NPCEconomy.SCARCITY_COST[setup.EconomicPressure.severity(sector)] || 0), 0);
    return Math.round(total / sectors.length);
};

/* Only while comparing candidate actors, economic bands depend on unchanged
 * occupations, links, economic pressure and personality. Reuse the result for
 * that single synchronous scan; never cache across actions, days or saves.
 * A loan or paid shift outside the scan sees freshly computed values. */
setup.NPCEconomy.withTargetSnapshot = function (callback) {
    const previous = setup.NPCEconomy._targetSnapshot;
    setup.NPCEconomy._targetSnapshot = new WeakMap();
    try { return callback(); }
    finally { setup.NPCEconomy._targetSnapshot = previous; }
};
setup.NPCEconomy.target = function (person) {
    const snapshot = setup.NPCEconomy._targetSnapshot;
    if (snapshot && person && typeof person === "object" && snapshot.has(person))
        return snapshot.get(person);
    const occupation = setup.NPCEconomy.occupation(person);
    const tier = setup.Utils.clamp(Math.floor(Number(occupation.tier) || 1), 1, 4);
    const employed = occupation.work !== null && occupation.work !== undefined && Number(person && person.age) >= 18;
    const dependents = setup.NPCEconomy.dependentCount(person);
    const partner = setup.NPCEconomy.partnerCount(person);
    const upperDistrict = Number(person && person.homeLocation) === 13;
    let center = employed ? (3 + tier * 5) : 4;

    if (upperDistrict) center += tier >= 3 ? 4 : 2;
    if (["adviser", "official"].includes(person && person.occupation)) center += 4;
    else if (["secretary", "storekeeper", "pharmacist", "medic"].includes(person && person.occupation)) center += 2;
    else if (["dealer", "smuggler", "fence", "vendor"].includes(person && person.occupation)) center += 2;
    else if (["porter", "server", "unemployed"].includes(person && person.occupation)) center -= 1;

    if (setup.NPCBehaviour) {
        if (setup.NPCBehaviour.hasMotivation(person, "money")) center += 2;
        if (setup.NPCBehaviour.hasMotivation(person, "status")) center += 1;
        if (setup.NPCBehaviour.hasMotivation(person, "security")) center += 1;
    }

    center -= dependents * 2;
    if (partner) center += 1;
    center -= setup.NPCEconomy.scarcityBurden();
    // A missing household wage is felt for weeks, not erased by the normal
    // next-day wallet drift. It is an actual disappearance recorded elsewhere.
    if (person && person.state && Number(person.state.burnerIncomeShockUntil) >= Number(setup.WorldState.currentDay()))
        center -= 4;
    center = setup.Utils.clamp(Math.round(center), employed ? 3 : 1, 36);

    const width = Math.max(3, Math.round(center * 0.30));
    const minimum = Math.max(0, center - width);
    const maximum = Math.max(minimum + 2, center + width);
    const reserve = Math.max(1, Math.min(maximum, Math.round(minimum * 0.70 + dependents * 1.5)));
    const result = { center, minimum, maximum, reserve, tier, employed, dependents, partner, upperDistrict };
    if (snapshot && person && typeof person === "object") snapshot.set(person, result);
    return result;
};

setup.NPCEconomy.statusFrom = function (wallet, target) {
    const money = Math.max(0, Number(wallet) || 0);
    if (money < target.minimum) return "broke";
    if (money > target.maximum) return "flush";
    return "stable";
};

setup.NPCEconomy.spareStockTargets = function (person, wallet) {
    const target = setup.NPCEconomy.target(person);
    const status = setup.NPCEconomy.statusFrom(wallet, target);
    const foodSeverity = setup.EconomicPressure ? setup.EconomicPressure.severity("food") : "normal";
    const waterSeverity = setup.EconomicPressure ? setup.EconomicPressure.severity("water") : "normal";
    let food = 1;
    let water = 1;
    if (status === "flush") food += 1;
    if (status === "flush" && target.tier >= 3) water += 1;
    if (["cook", "server", "vendor", "storekeeper"].includes(person && person.occupation)) food += 1;
    if (["guard", "scout", "hunter", "rondeRunner", "driver"].includes(person && person.occupation)) water += 1;
    if (["shortage", "crisis"].includes(foodSeverity)) food -= 1;
    if (foodSeverity === "crisis") food -= 1;
    if (["shortage", "crisis"].includes(waterSeverity)) water -= 1;
    return {
        food: setup.Utils.clamp(food, 0, setup.NPCEconomy.MAX_FOOD_STOCK),
        water: setup.Utils.clamp(water, 0, setup.NPCEconomy.MAX_WATER_STOCK)
    };
};

setup.NPCEconomy.ensure = function (person) {
    if (!person || typeof person !== "object") return null;
    person.socialActionProfile = person.socialActionProfile && typeof person.socialActionProfile === "object" ? person.socialActionProfile : {};
    const profile = person.socialActionProfile;
    const occupation = setup.NPCEconomy.occupation(person);
    const hash = setup.NPC.stringHash(person.id || "resident");
    if (!Number.isFinite(Number(profile.wallet))) profile.wallet = 2 + (Number(occupation.tier) || 1) * 3 + (hash % 9);
    profile.personalEconomy = profile.personalEconomy && typeof profile.personalEconomy === "object" ? profile.personalEconomy : {};
    const economy = profile.personalEconomy;
    economy.version = setup.NPCEconomy.VERSION;
    if (!Number.isFinite(Number(economy.lastProcessedDay))) economy.lastProcessedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const stocks = setup.NPCEconomy.spareStockTargets(person, profile.wallet);
    if (!Number.isFinite(Number(economy.foodStock))) economy.foodStock = Math.min(stocks.food, hash % (stocks.food + 1 || 1));
    if (!Number.isFinite(Number(economy.waterStock))) economy.waterStock = Math.min(stocks.water, (hash >>> 3) % (stocks.water + 1 || 1));
    economy.foodStock = setup.Utils.clamp(Math.floor(Number(economy.foodStock) || 0), 0, setup.NPCEconomy.MAX_FOOD_STOCK);
    economy.waterStock = setup.Utils.clamp(Math.floor(Number(economy.waterStock) || 0), 0, setup.NPCEconomy.MAX_WATER_STOCK);
    profile.wallet = setup.Utils.clamp(Math.floor(Number(profile.wallet) || 0), 0, setup.NPCEconomy.MAX_WALLET);
    economy.status = setup.NPCEconomy.statusFrom(profile.wallet, setup.NPCEconomy.target(person));
    return economy;
};

setup.NPCEconomy.profile = function (person) {
    setup.NPCEconomy.ensure(person);
    return person.socialActionProfile;
};

setup.NPCEconomy.cashStatus = function (person) {
    const profile = setup.NPCEconomy.profile(person);
    const status = setup.NPCEconomy.statusFrom(profile.wallet, setup.NPCEconomy.target(person));
    setup.NPCEconomy.ensure(person).status = status;
    return status;
};

setup.NPCEconomy.sabotagePressure = function (person, day) {
    if (!person || !setup.Sabotage || typeof setup.Sabotage.activeEffects !== "function") return null;
    const workLocation = Number(person.workLocation) || 0;
    const homeLocation = Number(person.homeLocation) || 0;
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    const matches = setup.Sabotage.activeEffects().filter(effect => {
        if (!effect || currentDay < Number(effect.startedDay) || currentDay >= Number(effect.untilDay)) return false;
        const definition = setup.Sabotage.definition(effect.id) || {};
        const warnings = Array.isArray(definition.warningLocations) ? definition.warningLocations.map(Number) : [Number(definition.locationId) || 0];
        return Number(definition.locationId) === workLocation || warnings.includes(workLocation) || warnings.includes(homeLocation);
    });
    if (!matches.length) return null;

    let cashDelta = 0;
    let foodLoss = 0;
    let waterLoss = 0;
    let severity = 0;
    let primary = matches[0];
    matches.forEach(effect => {
        const definition = setup.Sabotage.definition(effect.id) || {};
        const directWorkplace = Number(definition.locationId) === workLocation;
        const effectSeverity = Math.max(1, Number(effect.severity) || 1);
        severity += directWorkplace ? 2 * effectSeverity : effectSeverity;
        if (directWorkplace && setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:sabotage:${effect.id}:cash`) < 0.72) cashDelta -= 1;
        if (["insectMash", "warehouseSpores", "kitchenGrinder"].includes(effect.id)
            && setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:sabotage:${effect.id}:food`) < (directWorkplace ? 0.62 : 0.34)) foodLoss = 1;
        if (["warehouseSpores", "cutterBrake", "myceliumProcessor"].includes(effect.id)
            && setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:sabotage:${effect.id}:water`) < (directWorkplace ? 0.30 : 0.16)) waterLoss = 1;
        const primaryDefinition = setup.Sabotage.definition(primary.id) || {};
        if (directWorkplace && Number(primaryDefinition.locationId) !== workLocation) primary = effect;
    });
    return {
        kind: "sabotage",
        effectId: primary.id,
        source: primary.source || "unknown",
        day: currentDay,
        severity: Math.max(1, severity),
        cashDelta: Math.max(-2, cashDelta),
        foodLoss, waterLoss
    };
};

setup.NPCEconomy.burnerTributePressure = function (person, day) {
    if (!person || !setup.ExpeditionYard || typeof setup.ExpeditionYard.burnerEconomicEventForDay !== "function") return null;
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    const event = setup.ExpeditionYard.burnerEconomicEventForDay(currentDay, "tribute");
    if (!event) return null;
    const severity = Math.max(1, Number(event.severity) || 1);
    const chance = Math.min(0.82, 0.24 + severity * 0.13);
    if (setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-tribute:${event.id}`) >= chance) return null;
    const stockRoll = setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-tribute:${event.id}:stock`);
    return {
        kind: "burnerTribute",
        effectId: event.id,
        source: "burners",
        day: currentDay,
        severity,
        cashDelta: severity >= 3 ? -2 : -1,
        foodLoss: stockRoll < Math.min(0.56, 0.16 + severity * 0.10) ? 1 : 0,
        waterLoss: stockRoll >= 0.56 && stockRoll < Math.min(0.72, 0.58 + severity * 0.04) ? 1 : 0,
        foodGain: 0,
        waterGain: 0
    };
};

setup.NPCEconomy.burnerGiftPressure = function (person, day) {
    if (!person || !setup.ExpeditionYard || typeof setup.ExpeditionYard.burnerEconomicEventsForDay !== "function") return null;
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    const gifts = setup.ExpeditionYard.burnerEconomicEventsForDay(currentDay).filter(event => ["tributeGift", "distribution"].includes(event.kind));
    if (!gifts.length) return null;
    const event = gifts[0];
    const severity = Math.max(1, Number(event.severity) || 1);
    const chance = Math.min(0.66, 0.20 + severity * 0.12);
    if (setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-gift:${event.id}`) >= chance) return null;
    const foodGain = event.gift && (Number(event.gift.food) > 0 || Number(event.gift.rondes) > 0)
        && setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-gift:${event.id}:food`) < 0.52 ? 1 : 0;
    const waterGain = event.gift && Number(event.gift.water) > 0
        && setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-gift:${event.id}:water`) < 0.34 ? 1 : 0;
    return {
        kind: "burnerGift",
        effectId: event.id,
        source: "burners",
        day: currentDay,
        severity,
        cashDelta: setup.RNG.unitFrom(`npc-economy:${person.id}:${currentDay}:burner-gift:${event.id}:cash`) < 0.24 ? 1 : 0,
        foodLoss: 0,
        waterLoss: 0,
        foodGain,
        waterGain
    };
};

setup.NPCEconomy.externalPressureForDay = function (person, day) {
    const pressures = [setup.NPCEconomy.sabotagePressure(person, day), setup.NPCEconomy.burnerTributePressure(person, day), setup.NPCEconomy.burnerGiftPressure(person, day),
        setup.SocialFabric?.localMaterialPressure?.(person, day)].filter(Boolean);
    if (!pressures.length) return null;
    pressures.sort((left, right) => Number(right.severity) - Number(left.severity) || Number(left.cashDelta) - Number(right.cashDelta));
    const primary = pressures[0];
    return {
        kind: primary.kind,
        effectId: primary.effectId,
        source: primary.source,
        day: Math.max(1, Number(day) || 1),
        severity: Math.min(3, pressures.reduce((sum, entry) => sum + Math.max(1, Number(entry.severity) || 1), 0)),
        cashDelta: Math.max(-2, pressures.reduce((sum, entry) => sum + (Number(entry.cashDelta) || 0), 0)),
        foodLoss: Math.min(1, pressures.reduce((sum, entry) => sum + (Number(entry.foodLoss) || 0), 0)),
        waterLoss: Math.min(1, pressures.reduce((sum, entry) => sum + (Number(entry.waterLoss) || 0), 0)),
        foodGain: Math.min(1, pressures.reduce((sum, entry) => sum + (Number(entry.foodGain) || 0), 0)),
        waterGain: Math.min(1, pressures.reduce((sum, entry) => sum + (Number(entry.waterGain) || 0), 0))
    };
};

setup.NPCEconomy.recentExternalPressure = function (person, maxAge) {
    const economy = setup.NPCEconomy.ensure(person);
    const pressure = economy && economy.lastExternalPressure;
    if (!pressure || !Number.isFinite(Number(pressure.day))) return null;
    const age = Math.max(0, (Number(setup.WorldState.currentDay()) || 1) - Number(pressure.day));
    return age <= Math.max(0, Number(maxAge) || 3) ? pressure : null;
};

setup.NPCEconomy.financialSign = function (person) {
    if (!person || Number(person.age) < 18) return null;
    const profile = setup.NPCEconomy.profile(person);
    const target = setup.NPCEconomy.target(person);
    const status = setup.NPCEconomy.statusFrom(profile.wallet, target);
    if (status === "stable") return null;
    const ranked = setup.NPCEconomy.SIGN_SKILLS.map((id, index) => ({ id, level: setup.NPCEconomy.playerSkill(id), index }))
        .sort((left, right) => right.level - left.level || left.index - right.index);
    const best = ranked[0];
    const skill = best && best.level > 0 ? best.id : "plain";
    return { status, skill, level: best ? best.level : 0, key: `npc.economy.sign.${status}.${skill}` };
};

setup.NPCEconomy.requestNeed = function (person) {
    if (!person) return null;
    const economy = setup.NPCEconomy.ensure(person);
    const target = setup.NPCEconomy.target(person);
    const wallet = Number(setup.NPCEconomy.profile(person).wallet) || 0;
    const foodSeverity = setup.EconomicPressure ? setup.EconomicPressure.severity("food") : "normal";
    const waterSeverity = setup.EconomicPressure ? setup.EconomicPressure.severity("water") : "normal";
    if (economy.waterStock <= 0 && ["shortage", "crisis"].includes(waterSeverity)) return "water";
    if (economy.foodStock <= 0 && ["shortage", "crisis"].includes(foodSeverity)) return "food";
    if (wallet < target.minimum) return "tokens";
    if (economy.foodStock <= 0) return "food";
    if (economy.waterStock <= 0) return "water";
    return null;
};

setup.NPCEconomy.canRequestHelp = function (person) {
    if (!person || Number(person.age) < 18) return false;
    const economy = setup.NPCEconomy.ensure(person);
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number.isFinite(Number(economy.lastHelpRequestDay)) && day - Number(economy.lastHelpRequestDay) < setup.NPCEconomy.HELP_REQUEST_COOLDOWN_DAYS) return false;
    if (setup.NPCMemory && typeof setup.NPCMemory.favorsFromNpc === "function" && setup.NPCMemory.favorsFromNpc(person) >= 2) return false;
    const status = setup.NPCEconomy.cashStatus(person);
    const external = setup.NPCEconomy.recentExternalPressure(person, 2);
    return Boolean(setup.NPCEconomy.requestNeed(person) && (status === "broke" || external));
};

setup.NPCEconomy.markHelpRequest = function (person) {
    const economy = setup.NPCEconomy.ensure(person);
    if (economy) economy.lastHelpRequestDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return economy;
};

setup.NPCEconomy.dailyPulse = function (person, day) {
    const roll = setup.RNG.unitFrom(`npc-personal-economy:${person.id}:${day}:cash`);
    if (roll < 0.18) return -1;
    if (roll > 0.82) return 1;
    return 0;
};

setup.NPCEconomy.cashDeltaForDay = function (person, day) {
    const profile = setup.NPCEconomy.profile(person);
    const target = setup.NPCEconomy.target(person);
    const wallet = Math.max(0, Number(profile.wallet) || 0);
    let delta = 0;
    if (wallet < target.minimum) {
        const gap = target.minimum - wallet;
        if (target.employed) delta = Math.max(1, Math.ceil(gap * 0.28));
        else if (setup.RNG.unitFrom(`npc-personal-economy:${person.id}:${day}:survival`) > 0.44) delta = 1;
    } else if (wallet > target.maximum) {
        delta = -Math.max(1, Math.ceil((wallet - target.maximum) * 0.16));
    } else {
        delta = setup.NPCEconomy.dailyPulse(person, day);
        if (target.dependents > 0 && delta > 0 && setup.RNG.unitFrom(`npc-personal-economy:${person.id}:${day}:family`) < 0.45) delta = 0;
    }
    const pressure = setup.NPCEconomy.externalPressureForDay(person, day);
    if (pressure) delta += Number(pressure.cashDelta) || 0;
    // A senior worker's documented wage hold can block an earned positive
    // daily drift for a limited time. It never fabricates confiscated money.
    if (person.state && Number(person.state.socialWageDockUntil) >= day && target.employed)
        delta = Math.min(0, delta);
    /* A witnessed withdrawal from a physically consumed dose can disrupt the
     * next day's small wage drift. Seeded dependency alone is not a wage cut. */
    if (target.employed && Number(person.drugProfile?.lastWithdrawalDay) >= day - 1
        && Number(person.drugProfile?.lastConsumedDay) > 0 && Number(person.drugProfile?.dependence) >= 55)
        delta = Math.min(0, delta) - 1;
    return setup.Utils.clamp(delta, -setup.NPCEconomy.MAX_DAILY_CASH_DRIFT, setup.NPCEconomy.MAX_DAILY_CASH_DRIFT);
};

setup.NPCEconomy.driftStock = function (current, target, person, day, label) {
    let value = Math.max(0, Math.floor(Number(current) || 0));
    if (value < target) {
        const chance = target <= 0 ? 0 : (0.62 + Math.min(0.20, (target - value) * 0.08));
        if (setup.RNG.unitFrom(`npc-personal-economy:${person.id}:${day}:${label}:restock`) < chance) value += 1;
    } else if (value > target) {
        value -= 1;
    } else if (value > 0 && setup.RNG.unitFrom(`npc-personal-economy:${person.id}:${day}:${label}:use`) < 0.12) {
        value -= 1;
    }
    return value;
};

setup.NPCEconomy.processPersonDay = function (person, day) {
    if (!person || person.alive === false || Number(person.age) < 18) return null;
    const profile = setup.NPCEconomy.profile(person);
    const economy = setup.NPCEconomy.ensure(person);
    const targetDay = Math.max(1, Math.floor(Number(day) || Number(setup.WorldState.currentDay()) || 1));
    if (Number(economy.lastProcessedDay) >= targetDay) return economy;

    const delta = setup.NPCEconomy.cashDeltaForDay(person, targetDay);
    profile.wallet = setup.Utils.clamp((Number(profile.wallet) || 0) + delta, 0, setup.NPCEconomy.MAX_WALLET);
    const stockTargets = setup.NPCEconomy.spareStockTargets(person, profile.wallet);
    economy.foodStock = setup.NPCEconomy.driftStock(economy.foodStock, stockTargets.food, person, targetDay, "food");
    economy.waterStock = setup.NPCEconomy.driftStock(economy.waterStock, stockTargets.water, person, targetDay, "water");
    const pressure = setup.NPCEconomy.externalPressureForDay(person, targetDay);
    if (pressure) {
        economy.foodStock = setup.Utils.clamp(economy.foodStock - (Number(pressure.foodLoss) || 0) + (Number(pressure.foodGain) || 0), 0, setup.NPCEconomy.MAX_FOOD_STOCK);
        economy.waterStock = setup.Utils.clamp(economy.waterStock - (Number(pressure.waterLoss) || 0) + (Number(pressure.waterGain) || 0), 0, setup.NPCEconomy.MAX_WATER_STOCK);
        economy.lastExternalPressure = {
            kind: pressure.kind, effectId: pressure.effectId, source: pressure.source, day: targetDay, severity: pressure.severity
        };
    }
    economy.lastProcessedDay = targetDay;
    economy.lastCashDelta = delta;
    economy.status = setup.NPCEconomy.statusFrom(profile.wallet, setup.NPCEconomy.target(person));
    return economy;
};

setup.NPCEconomy.processToDay = function (person, day) {
    const economy = setup.NPCEconomy.ensure(person);
    if (!economy) return null;
    const targetDay = Math.max(1, Math.floor(Number(day) || Number(setup.WorldState.currentDay()) || 1));
    let next = Math.max(1, Number(economy.lastProcessedDay) + 1);
    while (next <= targetDay) {
        setup.NPCEconomy.processPersonDay(person, next);
        next += 1;
    }
    return economy;
};

setup.NPCEconomy.processPopulationDay = function (day) {
    const population = setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : [];
    // Income targets are constant through this once-per-day population pass.
    // Reuse them for stock, wage and status calculations of the same resident;
    // player transfers and other actions outside this scope remain live.
    return setup.NPCEconomy.withTargetSnapshot(() => {
        population.forEach(person => setup.NPCEconomy.processToDay(person, day));
        return population.length;
    });
};

setup.NPCEconomy.disposableTokens = function (person) {
    const profile = setup.NPCEconomy.profile(person);
    const target = setup.NPCEconomy.target(person);
    return Math.max(0, Math.floor((Number(profile.wallet) || 0) - target.reserve));
};

setup.NPCEconomy.loanCapacity = function (person) {
    const disposable = setup.NPCEconomy.disposableTokens(person);
    const status = setup.NPCEconomy.cashStatus(person);
    if (status === "broke") return 0;
    return Math.max(0, Math.min(disposable, status === "flush" ? 10 : 6));
};

setup.NPCEconomy.stock = function (person, kind) {
    const economy = setup.NPCEconomy.ensure(person);
    if (!economy) return 0;
    if (kind === "food") return economy.foodStock;
    if (kind === "water") return economy.waterStock;
    return 0;
};

setup.NPCEconomy.changeStock = function (person, kind, amount) {
    const economy = setup.NPCEconomy.ensure(person);
    if (!economy) return 0;
    if (kind === "food") {
        economy.foodStock = setup.Utils.clamp(economy.foodStock + (Number(amount) || 0), 0, setup.NPCEconomy.MAX_FOOD_STOCK);
        return economy.foodStock;
    }
    if (kind === "water") {
        economy.waterStock = setup.Utils.clamp(economy.waterStock + (Number(amount) || 0), 0, setup.NPCEconomy.MAX_WATER_STOCK);
        return economy.waterStock;
    }
    return 0;
};

setup.NPCEconomy.canGiveNeed = function (person, kind) {
    if (kind === "food" || kind === "water") return setup.NPCEconomy.stock(person, kind) > 0;
    if (kind === "tokens") return setup.NPCEconomy.disposableTokens(person) > 0;
    return false;
};

setup.NPCEconomy.bestAidKind = function (person) {
    const hunger = Number(setup.PlayerState.hunger()) || 0;
    const thirst = Number(setup.PlayerState.thirst()) || 0;
    const ordered = thirst >= hunger ? ["water", "food", "tokens"] : ["food", "water", "tokens"];
    return ordered.find(kind => setup.NPCEconomy.canGiveNeed(person, kind)) || null;
};

setup.NPCEconomy.worldState = function () {
    const state = setup.NPCState.ensureObject("personalEconomyWorldState", {});
    state.version = setup.NPCEconomy.VERSION;
    if (!Number.isFinite(Number(state.lastProcessedDay))) state.lastProcessedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    state.initialized = Boolean(state.initialized);
    return state;
};

setup.NPCEconomy.onTimeStep = function () {
    if (!setup.WorldState.hasSeenMap()) return;
    const state = setup.NPCEconomy.worldState();
    const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (!state.initialized) {
        (setup.NPC.ensurePopulation ? setup.NPC.ensurePopulation() : []).forEach(person => {
            if (person && person.alive !== false && Number(person.age) >= 18) setup.NPCEconomy.ensure(person);
        });
        state.initialized = true;
        state.lastProcessedDay = currentDay;
        return;
    }
    if (currentDay <= Number(state.lastProcessedDay)) return;
    for (let day = Number(state.lastProcessedDay) + 1; day <= currentDay; day += 1) setup.NPCEconomy.processPopulationDay(day);
    state.lastProcessedDay = currentDay;
};

setup.WorldTimeHooks.register("npcPersonalEconomy", () => setup.NPCEconomy.onTimeStep(), 25);
