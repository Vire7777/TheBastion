"use strict";

/* =========================================================
   SOUPIR: THE BASTION — DIRTY ECONOMY LAYER
   =========================================================
   The Bastion does not run on a clean universal price list. This layer keeps
   the economy readable for the player while allowing shortages, predatory
   credit and irregular wage settlements to affect existing districts through
   one shared service. It deliberately avoids NPC-specific motives; those are
   layered on later without changing the economic contracts defined here.
 */

setup.EconomicPressure = setup.EconomicPressure || {};
setup.EconomicPressure.VERSION = 2;
setup.EconomicPressure.CREDIT_DUE_MINUTES = 72 * 60;
setup.EconomicPressure.MAX_GENERAL_DEBT = 24;
setup.EconomicPressure.SECTORS = Object.freeze(["food", "water", "medicine", "materials", "tools", "drugs", "social"]);
setup.EconomicPressure.SEVERITIES = Object.freeze(["abundant", "favorable", "normal", "strained", "shortage", "crisis"]);
setup.EconomicPressure.PRICE_MULTIPLIERS = Object.freeze({
    abundant: 0.82,
    favorable: 0.92,
    normal: 1,
    strained: 1.05,
    shortage: 1.12,
    crisis: 1.22
});
setup.EconomicPressure.WAGE_PROFILES = Object.freeze({
    4: { key: "market", withholdChance: 0, mixedChance: 0, foodWeight: 1, waterWeight: 2, regulated: true },
    5: { key: "insectWorks", withholdChance: 10, mixedChance: 18, foodWeight: 2, waterWeight: 1 },
    6: { key: "myceliumWorks", withholdChance: 14, mixedChance: 17, foodWeight: 1, waterWeight: 2 },
    7: { key: "warehouses", withholdChance: 16, mixedChance: 15, foodWeight: 2, waterWeight: 1 },
    8: { key: "workshops", withholdChance: 13, mixedChance: 11, foodWeight: 1, waterWeight: 1 },
    9: { key: "restaurant", withholdChance: 10, mixedChance: 20, foodWeight: 3, waterWeight: 1 },
    3: { key: "infirmary", withholdChance: 5, mixedChance: 7, foodWeight: 1, waterWeight: 1 },
    1: { key: "barracks", withholdChance: 7, mixedChance: 10, foodWeight: 1, waterWeight: 2 }
});
setup.EconomicPressure.WITHHOLD_REASONS = Object.freeze([
    "materials", "breakage", "quota", "ledger", "handling"
]);

setup.EconomicPressure.absoluteMinute = function () {
    return setup.WorldState && typeof setup.WorldState.absoluteMinute === "function"
        ? setup.WorldState.absoluteMinute()
        : 0;
};

setup.EconomicPressure.ensure = function () {
    const state = setup.Economy.ensureObject("economicPressure", {});
    state.version = setup.EconomicPressure.VERSION;
    state.daily = state.daily && typeof state.daily === "object" ? state.daily : { day: 0, sectors: {}, scores: {} };
    state.daily.sectors = state.daily.sectors && typeof state.daily.sectors === "object" ? state.daily.sectors : {};
    state.daily.scores = state.daily.scores && typeof state.daily.scores === "object" ? state.daily.scores : {};
    state.influences = Array.isArray(state.influences) ? state.influences.filter(entry => entry && typeof entry === "object") : [];
    state.influenceHistory = Array.isArray(state.influenceHistory) ? state.influenceHistory : [];
    state.debts = Array.isArray(state.debts) ? state.debts : [];
    state.nextDebtSerial = Math.max(1, Math.floor(Number(state.nextDebtSerial) || 1));
    state.lastOverdueDay = Math.max(0, Math.floor(Number(state.lastOverdueDay) || 0));
    setup.EconomicPressure.ensureDaily(state);
    setup.EconomicPressure.normalizeDebts(state);
    return state;
};

setup.EconomicPressure.baseScoreFor = function (sector, day) {
    const roll = setup.RNG.dailyUnit(`dirty-economy:${sector}`, day);
    if (["drugs", "social"].includes(sector)) {
        if (roll >= 0.985) return 2;
        if (roll >= 0.88) return 1;
        return 0;
    }
    if (roll >= 0.96) return 3;
    if (roll >= 0.82) return 2;
    if (roll >= 0.58) return 1;
    return 0;
};

setup.EconomicPressure.severityFromScore = function (score) {
    const value = setup.Utils.clamp(Math.round(Number(score) || 0), -2, 3);
    return value <= -2 ? "abundant" : value === -1 ? "favorable" : value === 0 ? "normal" : value === 1 ? "strained" : value === 2 ? "shortage" : "crisis";
};

setup.EconomicPressure.influenceImpact = function (entry, sector, day) {
    if (!entry || !entry.impacts || !Object.prototype.hasOwnProperty.call(entry.impacts, sector)) return 0;
    const startDay = Math.max(1, Math.floor(Number(entry.startDay) || 1));
    const duration = Math.max(1, Math.floor(Number(entry.durationDays) || 1));
    const age = Math.max(0, Number(day) - startDay);
    if (age >= duration) return 0;
    const original = Number(entry.impacts[sector]) || 0;
    const remaining = Math.max(0, 1 - (age / duration));
    if (original > 0) return Math.max(1, Math.round(original * remaining));
    if (original < 0) return Math.min(-1, Math.round(original * remaining));
    return 0;
};

setup.EconomicPressure.addInfluence = function (options) {
    const settings = options || {};
    const state = setup.EconomicPressure.ensure();
    const id = String(settings.id || setup.RNG.id("economic-pressure"));
    const startDay = Math.max(1, Math.floor(Number(settings.startDay) || Number(setup.WorldState.currentDay()) || 1));
    const impacts = {};
    setup.EconomicPressure.SECTORS.forEach(sector => {
        if (settings.impacts && Number(settings.impacts[sector])) impacts[sector] = setup.Utils.clamp(Math.round(Number(settings.impacts[sector])), -3, 3);
    });
    const existing = state.influences.find(entry => entry.id === id);
    const record = {
        id,
        source: String(settings.source || "world"),
        kind: String(settings.kind || "pressure"),
        startDay,
        durationDays: Math.max(1, Math.floor(Number(settings.durationDays) || 5)),
        impacts
    };
    if (existing) Object.assign(existing, record);
    else state.influences.push(record);
    state.influenceHistory.push({ id, source: record.source, kind: record.kind, day: startDay, impacts: Object.assign({}, impacts) });
    if (state.influenceHistory.length > 40) state.influenceHistory.splice(0, state.influenceHistory.length - 40);
    state.daily.day = 0;
    return record;
};

setup.EconomicPressure.activeInfluenceScore = function (sector, day) {
    const state = setup.Economy.ensureObject("economicPressure", {});
    const list = Array.isArray(state.influences) ? state.influences : [];
    return list.reduce((sum, entry) => sum + setup.EconomicPressure.influenceImpact(entry, sector, day), 0);
};

setup.EconomicPressure.ensureDaily = function (source) {
    const state = source || setup.Economy.ensureObject("economicPressure", {});
    state.daily = state.daily && typeof state.daily === "object" ? state.daily : { day: 0, sectors: {}, scores: {} };
    state.daily.sectors = state.daily.sectors && typeof state.daily.sectors === "object" ? state.daily.sectors : {};
    state.daily.scores = state.daily.scores && typeof state.daily.scores === "object" ? state.daily.scores : {};
    state.influences = Array.isArray(state.influences) ? state.influences : [];
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.daily.day) === day && setup.EconomicPressure.SECTORS.every(id => state.daily.sectors[id] && Number.isFinite(Number(state.daily.scores[id])))) return state.daily;
    state.influences = state.influences.filter(entry => day < Math.max(1, Number(entry.startDay) || 1) + Math.max(1, Number(entry.durationDays) || 1));
    const scores = {};
    setup.EconomicPressure.SECTORS.forEach(sector => {
        scores[sector] = setup.EconomicPressure.baseScoreFor(sector, day) + setup.EconomicPressure.activeInfluenceScore(sector, day);
    });
    /* Scarcity and social stress can make clandestine drugs easier to find as
       residents look for ways to suppress hunger, exhaustion or fear. */
    if (scores.food >= 2) scores.drugs -= 1;
    if (scores.social >= 2) scores.drugs -= 1;
    if (scores.food >= 3 && scores.social >= 2) scores.drugs -= 1;
    const sectors = {};
    setup.EconomicPressure.SECTORS.forEach(sector => {
        scores[sector] = setup.Utils.clamp(Math.round(scores[sector]), -2, 3);
        sectors[sector] = setup.EconomicPressure.severityFromScore(scores[sector]);
    });
    state.daily = { day, sectors, scores };
    return state.daily;
};

setup.EconomicPressure.normalizeDebts = function (source) {
    const state = source || setup.EconomicPressure.ensure();
    state.debts = (Array.isArray(state.debts) ? state.debts : []).filter(entry => entry && typeof entry === "object").map(entry => ({
        id: String(entry.id || "debt"),
        creditorId: String(entry.creditorId || "unknown"),
        creditorKey: String(entry.creditorKey || "economy.creditor.unknown"),
        creditorPersonId: entry.creditorPersonId ? String(entry.creditorPersonId) : null,
        creditorName: entry.creditorName ? String(entry.creditorName) : null,
        locationId: Math.max(0, Math.floor(Number(entry.locationId) || 0)),
        amount: Math.max(0, Math.floor(Number(entry.amount) || 0)),
        principal: Math.max(0, Math.floor(Number(entry.principal) || Number(entry.amount) || 0)),
        fee: Math.max(0, Math.floor(Number(entry.fee) || 0)),
        createdMinute: Math.max(0, Math.floor(Number(entry.createdMinute) || 0)),
        dueMinute: Math.max(0, Math.floor(Number(entry.dueMinute) || 0)),
        status: ["open", "overdue", "paid"].includes(entry.status) ? entry.status : "open",
        lastPenaltyDay: Math.max(0, Math.floor(Number(entry.lastPenaltyDay) || 0)),
        reasonKey: String(entry.reasonKey || "economy.debt.reason.credit")
    })).filter(entry => entry.amount > 0 && entry.status !== "paid");
    return state.debts;
};

setup.EconomicPressure.daily = function () {
    return setup.EconomicPressure.ensure().daily;
};

setup.EconomicPressure.severity = function (sector) {
    const id = setup.EconomicPressure.SECTORS.includes(sector) ? sector : "materials";
    return setup.EconomicPressure.daily().sectors[id] || "normal";
};
setup.EconomicPressure.score = function (sector) {
    const id = setup.EconomicPressure.SECTORS.includes(sector) ? sector : "materials";
    return Number(setup.EconomicPressure.daily().scores[id]) || 0;
};


setup.EconomicPressure.categoryForMarketItem = function (item) {
    if (!item) return "materials";
    if (item.id === "foodRation" || item.id === "rondePortion" || item.resource === "foodRations" || item.resource === "rondePortions") return "food";
    if (item.id === "waterFlask" || item.resource === "waterFlasks") return "water";
    const definition = setup.Items && typeof setup.Items.get === "function" ? setup.Items.get(item.id) : null;
    const tags = definition && Array.isArray(definition.tags) ? definition.tags : [];
    const category = definition && definition.category;
    if (tags.includes("medical") || category === "medical") return "medicine";
    if (tags.includes("tool") || category === "tool" || category === "equipment") return "tools";
    return "materials";
};

setup.EconomicPressure.hasOverdueDebtAt = function (locationId) {
    const id = Number(locationId) || 0;
    return setup.EconomicPressure.debts().some(debt => debt.locationId === id && debt.status === "overdue");
};

setup.EconomicPressure.priceMultiplier = function (sector, locationId, options) {
    const settings = options || {};
    const severity = setup.EconomicPressure.severity(sector);
    let multiplier = Number(setup.EconomicPressure.PRICE_MULTIPLIERS[severity]) || 1;
    if (settings.ignoreNewArrival !== true && setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.newcomerTargeting === "function") {
        const targeting = setup.Reputation.context.newcomerTargeting(locationId);
        multiplier *= 1 + (0.15 * targeting);
    }
    if (locationId && setup.EconomicPressure.hasOverdueDebtAt(locationId)) multiplier *= 1.08;
    // Only the affected district pays the immediate cost of unsafe local supply.
    // Ordinary prices elsewhere do not mysteriously know about the fault.
    if (["water","food"].includes(sector) && locationId && setup.SocialFabric?.localMaterialStress) {
        const problem=setup.SocialFabric.localMaterialStress(locationId,sector);
        if (problem) multiplier *= sector==="water" ? (problem.isolatedDay?1.20:1.10) : 1.08;
    }
    return multiplier;
};

setup.EconomicPressure.price = function (basePrice, sector, locationId, options) {
    const base = Math.max(0, Number(basePrice) || 0);
    if (base <= 0) return 0;
    const multiplier=setup.EconomicPressure.priceMultiplier(sector,locationId,options);
    let price=Math.max(1,Math.round(base*multiplier));
    // Do not force a one-token staple to double: with integer tokens a
    // small local surcharge may round to zero. Availability and larger
    // prices still reflect the actual shortage without 100% price jumps.
    return price;
};

setup.EconomicPressure.availabilityMultiplier = function (sector) {
    const score = setup.EconomicPressure.score(sector);
    if (score <= -2) return 1.50;
    if (score === -1) return 1.25;
    if (score === 1) return 0.85;
    if (score === 2) return 0.65;
    if (score >= 3) return 0.45;
    return 1;
};

setup.EconomicPressure.adjustAvailability = function (baseAmount, sector, options) {
    const settings = options || {};
    const base = Math.max(0, Math.floor(Number(baseAmount) || 0));
    if (base <= 0) return 0;
    const multiplier = setup.EconomicPressure.availabilityMultiplier(sector);
    let amount = Math.round(base * multiplier);
    if (Number(settings.minimum) >= 0) amount = Math.max(Math.floor(Number(settings.minimum)), amount);
    if (Number(settings.maximum) >= 0) amount = Math.min(Math.floor(Number(settings.maximum)), amount);
    return Math.max(0, amount);
};

setup.EconomicPressure.debts = function () {
    return setup.EconomicPressure.normalizeDebts(setup.EconomicPressure.ensure()).slice();
};

setup.EconomicPressure.totalDebt = function () {
    return setup.EconomicPressure.debts().reduce((sum, debt) => sum + debt.amount, 0);
};

setup.EconomicPressure.debtForCreditor = function (creditorId) {
    const id = String(creditorId || "");
    return setup.EconomicPressure.debts().filter(debt => debt.creditorId === id).reduce((sum, debt) => sum + debt.amount, 0);
};

setup.EconomicPressure.debtById = function (debtId) {
    const id = String(debtId || "");
    return setup.EconomicPressure.ensure().debts.find(debt => debt.id === id && debt.amount > 0 && debt.status !== "paid") || null;
};

setup.EconomicPressure.creditorLabel = function (debt) {
    if (!debt) return setup.t("economy.creditor.unknown");
    if (debt.creditorName) return debt.creditorName;
    if (debt.creditorPersonId && setup.NPC && typeof setup.NPC.personById === "function") {
        const person = setup.NPC.personById(debt.creditorPersonId);
        if (person) return setup.NPC.displayName ? setup.NPC.displayName(person) : `${person.firstName} ${person.lastName}`.trim();
    }
    return setup.t(debt.creditorKey, {}, debt.creditorId);
};

setup.EconomicPressure.creditFee = function (principal, locationId) {
    const base = Math.max(1, Math.ceil((Math.max(1, Number(principal) || 1)) * 0.25));
    const band = setup.Reputation && setup.Reputation.district && typeof setup.Reputation.district.band === "function"
        ? setup.Reputation.district.band(setup.Reputation.district.get(locationId))
        : "unknown";
    return base + (["unwelcome", "despised"].includes(band) ? 1 : 0);
};

setup.EconomicPressure.canTakeCredit = function (creditorId, locationId, principal) {
    const amount = Math.max(0, Math.floor(Number(principal) || 0));
    if (amount <= 0) return false;
    if (setup.EconomicPressure.hasOverdueDebtAt(locationId)) return false;
    if (setup.EconomicPressure.totalDebt() + amount > setup.EconomicPressure.MAX_GENERAL_DEBT) return false;
    return setup.EconomicPressure.debtForCreditor(creditorId) < 12;
};

setup.EconomicPressure.addDebt = function (options) {
    const settings = options || {};
    const principal = Math.max(1, Math.floor(Number(settings.principal) || Number(settings.amount) || 0));
    if (!principal) return null;
    const state = setup.EconomicPressure.ensure();
    const fee = settings.fee == null ? setup.EconomicPressure.creditFee(principal, Number(settings.locationId) || 0) : Math.max(0, Math.floor(Number(settings.fee) || 0));
    const now = setup.EconomicPressure.absoluteMinute();
    const dueMinute = Math.max(now + 60, Math.floor(Number(settings.dueMinute) || (now + setup.EconomicPressure.CREDIT_DUE_MINUTES)));
    const debt = {
        id: `debt-${state.nextDebtSerial++}`,
        creditorId: String(settings.creditorId || "unknown"),
        creditorKey: String(settings.creditorKey || "economy.creditor.unknown"),
        creditorPersonId: settings.creditorPersonId ? String(settings.creditorPersonId) : null,
        creditorName: settings.creditorName ? String(settings.creditorName) : null,
        locationId: Math.max(0, Math.floor(Number(settings.locationId) || 0)),
        amount: principal + fee,
        principal,
        fee,
        createdMinute: now,
        dueMinute,
        status: "open",
        lastPenaltyDay: 0,
        reasonKey: String(settings.reasonKey || "economy.debt.reason.credit")
    };
    state.debts.push(debt);
    return debt;
};

setup.EconomicPressure.payDebt = function (debtId, requestedAmount) {
    const state = setup.EconomicPressure.ensure();
    const debt = state.debts.find(entry => entry.id === debtId && entry.amount > 0);
    if (!debt) return 0;
    const requested = requestedAmount == null ? debt.amount : Math.max(0, Math.floor(Number(requestedAmount) || 0));
    const paid = Math.min(requested, debt.amount, setup.Economy.tokens());
    if (paid <= 0) return 0;
    setup.Economy.changeTokens(-paid);
    debt.amount -= paid;
    const fullyPaid = debt.amount <= 0;
    if (debt.creditorPersonId && setup.NPC && typeof setup.NPC.personById === "function") {
        const person = setup.NPC.personById(debt.creditorPersonId);
        if (person && setup.SocialActions && typeof setup.SocialActions.ensureProfile === "function") {
            setup.SocialActions.ensureProfile(person).wallet += paid;
        }
        if (person && fullyPaid) {
            if (setup.Reputation && setup.Reputation.individual) setup.Reputation.individual.change(person, { trust: 3, respect: 2, resentment: -2 });
            if (setup.NPCMemory) setup.NPCMemory.record(person, { source: "npcDebt", type: "debtRepaid", valence: 1, weight: 7, tags: ["money", "loyalty"] });
        }
    }
    if (fullyPaid) {
        debt.amount = 0;
        debt.status = "paid";
    }
    setup.EconomicPressure.normalizeDebts(state);
    if (typeof UIBar !== "undefined" && UIBar && typeof UIBar.update === "function") {
        setTimeout(() => UIBar.update(), 0);
    }
    return paid;
};

setup.EconomicPressure.extendDebt = function (debtId, extraMinutes, fee) {
    const debt = setup.EconomicPressure.debtById(debtId);
    if (!debt) return null;
    const now = setup.EconomicPressure.absoluteMinute();
    const extension = Math.max(60, Math.floor(Number(extraMinutes) || (24 * 60)));
    debt.dueMinute = Math.max(Number(debt.dueMinute) || now, now) + extension;
    debt.status = "open";
    debt.amount += Math.max(0, Math.floor(Number(fee) || 0));
    debt.fee += Math.max(0, Math.floor(Number(fee) || 0));
    debt.lastPenaltyDay = 0;
    return debt;
};

setup.EconomicPressure.useCredit = function (options) {
    const settings = options || {};
    const price = Math.max(0, Math.floor(Number(settings.price) || 0));
    const available = Math.min(price, setup.Economy.tokens());
    const principal = price - available;
    if (!setup.EconomicPressure.canTakeCredit(settings.creditorId, settings.locationId, principal)) return null;
    if (available > 0) setup.Economy.changeTokens(-available);
    const debt = setup.EconomicPressure.addDebt({
        creditorId: settings.creditorId,
        creditorKey: settings.creditorKey,
        locationId: settings.locationId,
        principal,
        reasonKey: settings.reasonKey || "economy.debt.reason.credit"
    });
    return { paidNow: available, principal, debt, totalOwed: debt ? debt.amount : 0 };
};

setup.EconomicPressure.processOverdueDebts = function () {
    const state = setup.EconomicPressure.ensure();
    const now = setup.EconomicPressure.absoluteMinute();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    /* Small credit purchases each open their own debt line. Lateness is one
     * fault per creditor and per day, not one per line: otherwise four unpaid
     * flasks cost four late fees and four reputation losses every day, which
     * no salary can stop once a newcomer falls behind. */
    const penalisedCreditors = new Set(state.debts
        .filter(debt => debt && debt.lastPenaltyDay === day)
        .map(debt => debt.creditorId));
    state.debts.forEach(debt => {
        if (!debt || debt.amount <= 0 || !debt.dueMinute || now < debt.dueMinute) return;
        debt.status = "overdue";
        if (debt.lastPenaltyDay === day) return;
        debt.lastPenaltyDay = day;
        if (penalisedCreditors.has(debt.creditorId)) return;
        penalisedCreditors.add(debt.creditorId);
        debt.amount += 1;
        if (debt.locationId && setup.Reputation && setup.Reputation.district && typeof setup.Reputation.district.change === "function") {
            setup.Reputation.district.change(debt.locationId, -2, `overdueDebt:${debt.creditorId}`);
        }
        if (setup.Reputation && setup.Reputation.bastion && typeof setup.Reputation.bastion.change === "function") {
            setup.Reputation.bastion.change(-1, `overdueDebt:${debt.creditorId}`);
        }
    });
    return state.debts;
};

setup.EconomicPressure.workProfile = function (locationId) {
    return setup.EconomicPressure.WAGE_PROFILES[Number(locationId)] || { key: "work", withholdChance: 8, mixedChance: 10, foodWeight: 1, waterWeight: 1 };
};

setup.EconomicPressure.workAbuseChance = function (locationId, standing, grade) {
    const profile = setup.EconomicPressure.workProfile(locationId);
    let chance = Number(profile.withholdChance) || 0;
    const newcomerTargeting = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.newcomerTargeting === "function"
        ? setup.Reputation.context.newcomerTargeting(locationId)
        : 0;
    chance += Math.round(12 * newcomerTargeting);
    const localScore = setup.Reputation && setup.Reputation.district ? Number(setup.Reputation.district.get(locationId)) || 0 : 0;
    if (profile.regulated && localScore > -10) return 0;
    if (localScore <= -10) chance += 5;
    else if (localScore >= 20) chance -= 5;
    chance -= Math.max(0, Number(standing) || 0) * 0.12;
    chance -= Math.max(0, Number(grade) || 0) * 2;
    return setup.Utils.clamp(Math.round(chance), 0, 32);
};

setup.EconomicPressure.workMixedChance = function (locationId, grade) {
    const profile = setup.EconomicPressure.workProfile(locationId);
    if (profile.regulated) return 0;
    const sector = [5, 9].includes(Number(locationId)) ? "food" : ([1, 6].includes(Number(locationId)) ? "water" : "materials");
    let chance = Number(profile.mixedChance) || 0;
    if (["shortage", "crisis"].includes(setup.EconomicPressure.severity(sector))) chance += 5;
    chance -= Math.max(0, Number(grade) || 0) * 2;
    return setup.Utils.clamp(Math.round(chance), 0, 24);
};

setup.EconomicPressure.settleWage = function (nominalPay, options) {
    const settings = options || {};
    const locationId = Math.max(0, Math.floor(Number(settings.locationId) || 0));
    const grade = Math.max(0, Math.floor(Number(settings.grade) || 0));
    const standing = Number(settings.standing) || 0;
    const nominal = Math.max(0, Math.floor(Number(nominalPay) || 0));
    let tokens = nominal;
    let foodRations = Math.max(0, Math.floor(Number(settings.rations) || 0));
    let waterFlasks = Math.max(0, Math.floor(Number(settings.water) || 0));
    let withheld = 0;
    let substituted = 0;
    let reason = null;

    if (nominal >= 3 && setup.RNG.chance(setup.EconomicPressure.workAbuseChance(locationId, standing, grade), `dirty-wage-withhold:${locationId}`)) {
        const newcomerTargeting = setup.Reputation && setup.Reputation.context && typeof setup.Reputation.context.newcomerTargeting === "function"
            ? setup.Reputation.context.newcomerTargeting(locationId)
            : 0;
        const extraTargeting = newcomerTargeting > 0 && nominal >= 5
            && setup.RNG.chance(Math.round(55 * Math.min(1, newcomerTargeting)), `dirty-wage-new-arrival-extra:${locationId}`);
        withheld = Math.min(tokens, extraTargeting ? 2 : 1);
        tokens -= withheld;
        reason = setup.RNG.pick(setup.EconomicPressure.WITHHOLD_REASONS, `dirty-wage-withhold-reason:${locationId}`) || "ledger";
    }

    else if (tokens >= 3 && setup.RNG.chance(setup.EconomicPressure.workMixedChance(locationId, grade), `dirty-wage-mixed:${locationId}`)) {
        substituted = 1;
        tokens -= 1;
        const profile = setup.EconomicPressure.workProfile(locationId);
        const totalWeight = Math.max(1, Number(profile.foodWeight) + Number(profile.waterWeight));
        const roll = setup.RNG.int(1, totalWeight, `dirty-wage-mixed-kind:${locationId}`);
        if (roll <= Number(profile.foodWeight)) foodRations += 1;
        else waterFlasks += 1;
    }

    if (tokens > 0) setup.Economy.credit(tokens);
    const receivedRations = foodRations > 0 && setup.Careers && typeof setup.Careers.grantRations === "function"
        ? setup.Careers.grantRations(foodRations)
        : 0;
    const receivedWater = waterFlasks > 0 && setup.Careers && typeof setup.Careers.grantWater === "function"
        ? setup.Careers.grantWater(waterFlasks)
        : 0;

    return {
        nominal,
        pay: tokens,
        withheld,
        substituted,
        reason,
        ration: receivedRations,
        water: receivedWater,
        dirty: withheld > 0 || substituted > 0
    };
};

setup.EconomicPressure.settlementText = function (settlement) {
    if (!settlement || !settlement.dirty) return "";
    if (settlement.withheld > 0 && settlement.substituted > 0) {
        return setup.t("economy.work.settlement.both", {
            nominal: settlement.nominal,
            pay: settlement.pay,
            withheld: settlement.withheld,
            reason: setup.t(`economy.work.withholdReason.${settlement.reason}`),
            ration: settlement.ration,
            water: settlement.water
        });
    }
    if (settlement.withheld > 0) {
        return setup.t("economy.work.settlement.withheld", {
            nominal: settlement.nominal,
            pay: settlement.pay,
            withheld: settlement.withheld,
            reason: setup.t(`economy.work.withholdReason.${settlement.reason}`)
        });
    }
    return setup.t("economy.work.settlement.mixed", {
        nominal: settlement.nominal,
        pay: settlement.pay,
        ration: settlement.ration,
        water: settlement.water
    });
};

setup.EconomicPressure.decorateSettlementResult = function (state, settlement) {
    if (!state || !state.lastResult || !settlement || !settlement.dirty) return false;
    const previous = state.lastResult;
    const original = setup.t(previous.key, previous.values || {});
    state.lastResult = {
        key: "economy.work.result.decorated",
        values: { result: original, settlement: setup.EconomicPressure.settlementText(settlement) },
        tone: settlement.withheld > 0 && previous.tone === "good" ? "neutral" : (previous.tone || "neutral")
    };
    setup.ActionResults?.replacePrepared?.(previous, state.lastResult);
    return true;
};

setup.EconomicPressure.decorateCreditResult = function (state, key, values) {
    if (!state || !state.lastResult) return false;
    const previous = state.lastResult;
    const original = setup.t(previous.key, previous.values || {});
    state.lastResult = {
        key: "economy.credit.result.decorated",
        values: { result: original, credit: setup.t(key, values || {}) },
        tone: previous.tone || "neutral"
    };
    setup.ActionResults?.replacePrepared?.(previous, state.lastResult);
    return true;
};

setup.EconomicPressure.formatDeadline = function (debt) {
    if (!debt || !debt.dueMinute) return setup.t("economy.debt.noDeadline");
    const absolute = debt.dueMinute;
    const day = Math.floor(absolute / 1440) + 1;
    const hour = Math.floor((absolute % 1440) / 60);
    const minute = absolute % 60;
    return setup.t("economy.debt.deadline", {
        day,
        time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
    });
};

setup.EconomicPressure.openLedger = function () {
    setup.GameModal.open(setup.t("economy.ledger.title"), content => {
        const debts = setup.EconomicPressure.debts();
        const intro = document.createElement("p");
        intro.className = "central-modal-lead";
        intro.textContent = debts.length ? setup.t("economy.ledger.lead", { total: setup.EconomicPressure.totalDebt() }) : setup.t("economy.ledger.empty");
        content.appendChild(intro);
        debts.forEach(debt => {
            const card = document.createElement("article");
            card.className = `central-market-card economy-debt-card is-${debt.status}`;
            const title = document.createElement("h3");
            title.textContent = setup.EconomicPressure.creditorLabel(debt);
            const details = document.createElement("p");
            details.textContent = setup.t(debt.status === "overdue" ? "economy.debt.details.overdue" : "economy.debt.details", {
                amount: debt.amount,
                deadline: setup.EconomicPressure.formatDeadline(debt)
            });
            const reason = document.createElement("p");
            reason.textContent = setup.t(debt.reasonKey);
            const actions = document.createElement("div");
            actions.className = "central-inline-actions";
            setup.DistrictUI.addButton(actions, setup.t("economy.debt.pay", { amount: Math.min(debt.amount, setup.Economy.tokens()) }), () => {
                setup.EconomicPressure.payDebt(debt.id);
                setup.GameModal.close({ silent: true });
                setup.EconomicPressure.openLedger();
            }, { disabled: setup.Economy.tokens() <= 0 });
            card.append(title, details, reason, actions);
            content.appendChild(card);
        });
    }, "economy-ledger-modal");
};

setup.EconomicPressure.renderSidebar = function (container) {
    const total = setup.EconomicPressure.totalDebt();
    if (!container || total <= 0) return null;
    const row = document.createElement("div");
    row.className = `sidebar-injury-status ${setup.EconomicPressure.debts().some(debt => debt.status === "overdue") ? "injury-serious" : "injury-moderate"} economy-debt-sidebar`;
    const label = document.createElement("strong");
    label.textContent = setup.t("economy.sidebar.debt");
    const value = document.createElement("span");
    value.textContent = setup.t("economy.sidebar.debtValue", { amount: total });
    row.append(label, value);
    row.addEventListener("click", () => setup.EconomicPressure.openLedger());
    container.appendChild(row);
    return row;
};

setup.WorldTimeHooks.register("dirtyEconomy", () => {
    setup.EconomicPressure.ensure();
    setup.EconomicPressure.processOverdueDebts();
}, 30);
