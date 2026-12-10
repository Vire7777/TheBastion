"use strict";

/*
 * SOUPIR: The Bastion — ExpeditionYard
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.ExpeditionYard.rollRelicMarket = function (state, day) {
    const market = state.relicMarket;
    const ids = setup.Utils.shuffle(Object.keys(setup.ExpeditionYard.RELICS));
    const count = setup.Utils.randomInt(0, Math.min(5, ids.length));
    const interval = setup.Utils.randomInt(3, 7);
    const stock = {};

    ids.slice(0, count).forEach(id => {
        const base = setup.ExpeditionYard.RELICS[id].price;
        const variation = setup.Utils.randomInt(85, 135);
        stock[id] = {
            quantity: 1,
            price: Math.max(10, Math.round(base * variation / 100))
        };
    });

    market.lastRefreshDay = day;
    market.nextRefreshDay = day + interval;
    market.refreshInterval = interval;
    market.cycle = Math.max(0, Number(market.cycle) || 0) + 1;
    market.offeringCount = count;
    market.stock = stock;
};

setup.ExpeditionYard.refreshRelics = function () {
    // v108: never create objects by opening a market or advancing a calendar.
    // The historical generator is retained for QA/old saves, but only a true
    // successful salvage/reconnaissance return adds stock now (ExpeditionArt.onReport).
    return setup.Economy.section("expeditionYard")?.relicMarket || null;
};

setup.ExpeditionYard.buyRelic = function (id, lotIndex = 0) {
    if (setup.ExpeditionYard.isTemporarilyClosed()) return false;
    const state = setup.ExpeditionYard.ensure();
    const listing = state.relicMarket.stock[id];
    if (!listing || Number(listing.quantity) < 1) return false;
    const index = Math.floor(Number(lotIndex) || 0);
    const isLots = Array.isArray(listing.lots) && listing.lots.length > 0;
    if (index < 0 || (isLots && index >= listing.lots.length) || (!isLots && index !== 0)) return false;
    const lot = isLots ? listing.lots[index] : null;
    const price = Math.max(0, Number(lot ? lot.price : listing.price) || 0);
    if ((Number(setup.Economy.tokens()) || 0) < price) return false;
    const recognized = Boolean(lot?.artistic) && Boolean(setup.ExpeditionArt?.canRecognize?.());
    if (recognized && !setup.ExpeditionArt?.canKeepFind?.()) return false;
    if (!recognized && !setup.Inventory.canAdd(1)) {
        setup.ExpeditionYard.setResult("expedition.result.relic.noSpace", {}, "bad");
        setup.ExpeditionYard.openRelicMarket();
        return false;
    }
    if (recognized) {
        if (!setup.ExpeditionArt.keepFind(id, price, lot.reportId)) return false;
    } else if (!setup.Inventory.addItem(id, {silent:true})) return false;
    setup.Economy.changeTokens(-price);
    if (lot) {
        listing.lots.splice(index, 1);
        listing.quantity = listing.lots.length;
        if (listing.lots.length) listing.price = listing.lots[0].price;
    } else listing.quantity = 0;
    setup.ExpeditionYard.setResult("expedition.result.relic.bought", {item:setup.t(`item.${id}`), price}, "good");
    setup.ExpeditionYard.openRelicMarket();
    return true;
};

setup.ExpeditionYard.sellRelic = function (id) {
    if (setup.ExpeditionYard.isTemporarilyClosed()) return false;
    const state = setup.ExpeditionYard.ensure();
    const index = setup.Inventory.findRemovableIndex(id);
    if (index < 0) return false;
    const definition = setup.ExpeditionYard.RELICS[id];
    if (!definition) return false;
    const value = Math.max(1, Math.floor(definition.price * 0.35));
    setup.Inventory.removeAt(index, { silent: true });
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + value);
    setup.ExpeditionYard.setResult("expedition.result.relic.sold", { item: setup.t(`item.${id}`), price: value }, "neutral");
    setup.ExpeditionYard.openRelicMarket();
    return true;
};

/* Secret old-world relic peddler and the real utility hidden behind the sales pitch. */
setup.OldWorldRelics = setup.OldWorldRelics || {};

setup.OldWorldRelics.definition = function (id) {
    return setup.ExpeditionYard.PEDDLER_RELICS[String(id || "")] || null;
};
setup.OldWorldRelics.owns = function (id) {
    return Boolean(setup.Economy.inventory().includes(String(id || "")));
};
setup.OldWorldRelics.state = function (id) {
    const definition = setup.OldWorldRelics.definition(id);
    if (!definition) return null;
    const peddler = setup.ExpeditionYard.ensure().relicPeddler;
    const key = String(id);
    const existing = peddler.relicState[key] && typeof peddler.relicState[key] === "object" ? peddler.relicState[key] : {};
    if (Number.isFinite(Number(definition.maxCharges)) && !Number.isFinite(Number(existing.charges))) existing.charges = Number(definition.maxCharges);
    existing.lightUntil = Math.max(0, Number(existing.lightUntil) || 0);
    existing.aweUntil = Math.max(0, Number(existing.aweUntil) || 0);
    peddler.relicState[key] = existing;
    return existing;
};
setup.OldWorldRelics.initialize = function (id) {
    const state = setup.OldWorldRelics.state(id);
    const definition = setup.OldWorldRelics.definition(id);
    if (state && definition && Number.isFinite(Number(definition.maxCharges))) state.charges = Number(definition.maxCharges);
    if (definition && definition.bookId && setup.Learning && typeof setup.Learning.ensure === "function") {
        setup.Learning.ensure().books.owned[definition.bookId] = true;
    }
    return state;
};
setup.OldWorldRelics.charges = function (id) {
    const definition = setup.OldWorldRelics.definition(id);
    if (!definition || !Number.isFinite(Number(definition.maxCharges))) return null;
    const state = setup.OldWorldRelics.state(id);
    return Math.max(0, Math.min(Number(definition.maxCharges), Math.floor(Number(state.charges) || 0)));
};
setup.OldWorldRelics.consumeCharge = function (id, amount) {
    const state = setup.OldWorldRelics.state(id), current = setup.OldWorldRelics.charges(id);
    const cost = Math.max(1, Math.floor(Number(amount) || 1));
    if (!state || current === null || current < cost) return false;
    state.charges = current - cost;
    return true;
};
setup.OldWorldRelics.skillBonus = function (skillId) {
    const id = String(skillId || "");
    let bonus = 0;
    setup.ExpeditionYard.PEDDLER_RELIC_IDS.forEach(itemId => {
        if (!setup.OldWorldRelics.owns(itemId)) return;
        const item = setup.Items.get(itemId), effects = item && item.effects || {};
        /* v0.3.34: active relics work only in the active-tool slot;
         * never add a second passive point on top of the equipped bonus. */
        if (effects.slot === "tool") return;
        const staticBonus = Number(effects.skillBonuses && effects.skillBonuses[id]) || 0;
        bonus = Math.max(bonus, staticBonus);
    });
    const now = setup.WorldState.absoluteMinute();
    if (id === "observation" && setup.OldWorldRelics.owns("peddlerPocketTorch")) {
        const state = setup.OldWorldRelics.state("peddlerPocketTorch");
        if (state && Number(state.lightUntil) > now) bonus = Math.max(bonus, 1);
    }
    if (["persuasion", "intimidation", "deception"].includes(id) && setup.OldWorldRelics.owns("peddlerStaticOrb")) {
        const state = setup.OldWorldRelics.state("peddlerStaticOrb");
        if (state && Number(state.aweUntil) > now) bonus = Math.max(bonus, 1);
    }
    return setup.Utils.clamp(bonus, 0, 1);
};
setup.OldWorldRelics.setInventoryResult = function (key, values, tone) {
    setup.Economy.set("inventoryResult", { key, values: values || {}, tone: tone || "neutral" });
};
setup.OldWorldRelics.activateTorch = function () {
    if (!setup.OldWorldRelics.owns("peddlerPocketTorch") || !setup.OldWorldRelics.consumeCharge("peddlerPocketTorch", 1)) return false;
    const state = setup.OldWorldRelics.state("peddlerPocketTorch");
    state.lightUntil = Math.max(Number(state.lightUntil) || 0, setup.WorldState.absoluteMinute()) + 60;
    setup.OldWorldRelics.setInventoryResult("relic.utility.torch.used", { charges: setup.OldWorldRelics.charges("peddlerPocketTorch") }, "good");
    return true;
};
setup.OldWorldRelics.activateStaticOrb = function () {
    if (!setup.OldWorldRelics.owns("peddlerStaticOrb") || !setup.OldWorldRelics.consumeCharge("peddlerStaticOrb", 1)) return false;
    const state = setup.OldWorldRelics.state("peddlerStaticOrb");
    state.aweUntil = Math.max(Number(state.aweUntil) || 0, setup.WorldState.absoluteMinute()) + 60;
    if (setup.PlayerState && typeof setup.PlayerState.adjustStress === "function") setup.PlayerState.adjustStress(-2);
    setup.OldWorldRelics.setInventoryResult("relic.utility.orb.used", { charges: setup.OldWorldRelics.charges("peddlerStaticOrb") }, "good");
    return true;
};
setup.OldWorldRelics.useThermalBlanket = function () {
    if (!setup.OldWorldRelics.owns("peddlerThermalBlanket") || !setup.OldWorldRelics.consumeCharge("peddlerThermalBlanket", 1)) return false;
    const fatigueBefore = setup.PlayerState ? Number(setup.PlayerState.fatigue()) || 0 : 0;
    const stressBefore = setup.PlayerState ? Number(setup.PlayerState.stress()) || 0 : 0;
    const activity = setup.GameTime?.advance?.(30, { source: "oldWorldRelic", suppressEvents: true });
    if (activity?.interrupted || setup.GameTime.terminalState()) return false;
    if (setup.PlayerState) {
        setup.PlayerState.setFatigue(Math.max(0, fatigueBefore - 8));
        setup.PlayerState.setStress(Math.max(0, stressBefore - 4));
    }
    setup.OldWorldRelics.setInventoryResult("relic.utility.blanket.used", { charges: setup.OldWorldRelics.charges("peddlerThermalBlanket") }, "good");
    return true;
};
setup.OldWorldRelics.rechargeDevice = function () {
    if (!setup.OldWorldRelics.owns("peddlerHandCrank")) return false;
    const candidates = ["peddlerPocketTorch", "peddlerStaticOrb"].filter(id => {
        const definition = setup.OldWorldRelics.definition(id);
        const current = setup.OldWorldRelics.charges(id);
        return setup.OldWorldRelics.owns(id) && definition && current !== null && current < Number(definition.maxCharges);
    });
    if (!candidates.length) {
        setup.OldWorldRelics.setInventoryResult("relic.utility.crank.nothing", {}, "neutral");
        return false;
    }
    candidates.sort((a, b) => {
        const da = setup.OldWorldRelics.definition(a), db = setup.OldWorldRelics.definition(b);
        return (setup.OldWorldRelics.charges(a) / da.maxCharges) - (setup.OldWorldRelics.charges(b) / db.maxCharges);
    });
    const target = candidates[0], definition = setup.OldWorldRelics.definition(target), state = setup.OldWorldRelics.state(target);
    const activity = setup.GameTime?.advance?.(30, { source: "oldWorldRelic", suppressEvents: true });
    if (activity?.interrupted || setup.GameTime.terminalState()) return false;
    if (setup.PlayerState && typeof setup.PlayerState.setFatigue === "function") setup.PlayerState.setFatigue(setup.Utils.clamp(Number(setup.PlayerState.fatigue()) + 4, 0, 100));
    state.charges = Math.min(Number(definition.maxCharges), setup.OldWorldRelics.charges(target) + 3);
    setup.OldWorldRelics.setInventoryResult("relic.utility.crank.used", { item: setup.Items.name(target), charges: state.charges }, "good");
    return true;
};
setup.OldWorldRelics.inventoryDescriptionKey = function (id) {
    return setup.OldWorldRelics.definition(id) ? `relic.utility.${id}.description` : "";
};
setup.OldWorldRelics.inventoryAction = function (id) {
    if (id === "peddlerPocketTorch") return setup.OldWorldRelics.charges(id) > 0 ? "torch" : null;
    if (id === "peddlerStaticOrb") return setup.OldWorldRelics.charges(id) > 0 ? "orb" : null;
    if (id === "peddlerThermalBlanket") return setup.OldWorldRelics.charges(id) > 0 ? "blanket" : null;
    if (id === "peddlerHandCrank") return "crank";
    return null;
};
setup.OldWorldRelics.performInventoryAction = function (id) {
    if (id === "peddlerPocketTorch") return setup.OldWorldRelics.activateTorch();
    if (id === "peddlerStaticOrb") return setup.OldWorldRelics.activateStaticOrb();
    if (id === "peddlerThermalBlanket") return setup.OldWorldRelics.useThermalBlanket();
    if (id === "peddlerHandCrank") return setup.OldWorldRelics.rechargeDevice();
    return false;
};

setup.ExpeditionYard.peddlerState = function () { return setup.ExpeditionYard.ensure().relicPeddler; };
setup.ExpeditionYard.peddlerAvailableIds = function () {
    const state = setup.ExpeditionYard.peddlerState();
    return setup.ExpeditionYard.PEDDLER_RELIC_IDS.filter(id => !state.boughtIds.includes(id));
};
setup.ExpeditionYard.peddlerEligible = function () {
    const state = setup.ExpeditionYard.peddlerState();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    return setup.ExpeditionYard.peddlerAvailableIds().length > 0 && Number(state.lastEncounterDay) !== day;
};
setup.ExpeditionYard.selectPeddlerRelic = function () {
    const state = setup.ExpeditionYard.peddlerState(), available = setup.ExpeditionYard.peddlerAvailableIds();
    if (!available.length) return null;
    let pool = available.filter(id => !state.offeredIds.includes(id));
    if (!pool.length) { state.offeredIds = []; pool = available.slice(); }
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const index = setup.ExpeditionYard.seed(day, 4700 + Number(state.encounters || 0) * 37) % pool.length;
    return pool[index];
};
setup.ExpeditionYard.peddlerCandidates = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const preferred = /merchant|trader|scavenger|courier/i;
    const adults = setup.NPC.ensurePopulation().filter(person => person && person.alive && !person.isMinor && Number(person.age) >= 18 && (!person.state || !person.state.illness));
    const present = adults.filter(person => person.state && Number(person.state.currentLocation) === setup.ExpeditionYard.LOCATION_ID);
    return present.filter(person => preferred.test(String(person.occupation || ""))).concat(present.filter(person => !preferred.test(String(person.occupation || ""))));
};
setup.ExpeditionYard.castPeddler = function () { return setup.ExpeditionYard.peddlerCandidates()[0] || null; };
setup.ExpeditionYard.peddlerOfferPrice = function (relicId) {
    const definition = setup.ExpeditionYard.PEDDLER_RELICS[relicId];
    if (!definition) return 0;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const variation = 95 + (setup.ExpeditionYard.seedText(`${relicId}:${day}`, 4721) % 16);
    return Math.round(Number(definition.askingPrice) * variation / 100);
};
setup.ExpeditionYard.createPeddlerOffer = function () {
    if (!setup.ExpeditionYard.peddlerEligible()) return null;
    const relicId = setup.ExpeditionYard.selectPeddlerRelic(), person = setup.ExpeditionYard.castPeddler();
    if (!relicId) return null;
    const state = setup.ExpeditionYard.peddlerState();
    state.lastEncounterDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    state.encounters = Math.max(0, Number(state.encounters) || 0) + 1;
    if (!state.offeredIds.includes(relicId)) state.offeredIds.push(relicId);
    const price = setup.ExpeditionYard.peddlerOfferPrice(relicId);
    state.lastOffer = { relicId, price, day: state.lastEncounterDay };
    return { relicId, actorIds: person ? [person.id] : [], currentPrice: price, initialPrice: price, haggleRounds: 0, appraisalLevel: 0, askedWhy: false };
};
setup.ExpeditionYard.peddlerActor = function (instance) {
    const id = instance && Array.isArray(instance.actorIds) ? instance.actorIds[0] : null;
    return id ? setup.ExpeditionYard.entryPerson(id) : null;
};
setup.ExpeditionYard.peddlerAppraise = function (instance) {
    if (!instance) return null;
    const relic = setup.ExpeditionYard.PEDDLER_RELICS[instance.relicId]; if (!relic) return null;
    const level = setup.Utils.clamp(Math.floor(setup.ExpeditionYard.skill("appraisal")), 0, 5);
    instance.appraisalLevel = Math.max(Number(instance.appraisalLevel) || 0, level);
    const value = Number(relic.trueValue) || 1;
    if (level <= 0) return { level, key: "expedition.peddler.appraisal.0", values: {} };
    if (level === 1) return { level, key: "expedition.peddler.appraisal.1", values: {} };
    const spreads = { 2: [70, 145], 3: [82, 125], 4: [92, 110] };
    if (level < 5) {
        const spread = spreads[level];
        return { level, key: `expedition.peddler.appraisal.${level}`, values: { item: setup.Items.name(instance.relicId), low: Math.max(1, Math.floor(value * spread[0] / 100)), high: Math.ceil(value * spread[1] / 100) } };
    }
    return { level, key: "expedition.peddler.appraisal.5", values: { item: setup.Items.name(instance.relicId), value } };
};
setup.ExpeditionYard.peddlerMinimumPrice = function (instance) {
    const relic = setup.ExpeditionYard.PEDDLER_RELICS[instance && instance.relicId]; if (!relic) return 0;
    const appraisal = setup.Utils.clamp(Math.floor(Number(instance.appraisalLevel) || 0), 0, 5);
    const floorMultiplier = [1.40, 1.30, 1.18, 1.10, 1.04, 1.00][appraisal];
    return Math.ceil(Number(relic.trueValue) * floorMultiplier);
};
setup.ExpeditionYard.peddlerHaggle = function (instance) {
    if (!instance || Number(instance.haggleRounds) >= setup.ExpeditionYard.PEDDLER_MAX_HAGGLE_ROUNDS) return null;
    const actor = setup.ExpeditionYard.peddlerActor(instance);
    const appraisal = setup.Utils.clamp(Math.floor(Number(instance.appraisalLevel) || 0), 0, 5);
    const round = Math.max(0, Number(instance.haggleRounds) || 0) + 1;
    const resolution = setup.InteractionResolution.resolve(actor, {
        action: "bargain", context: "social", locationId: setup.ExpeditionYard.LOCATION_ID,
        difficulty: 16 + round * 2, baseModifier: appraisal > 0 ? appraisal * 2 : 0,
        includeRelation: Boolean(actor), includeAppearance: true, includeReputation: true, includeLocalReputation: true,
        includeCondition: true, includePersonality: Boolean(actor), includeTraits: true, randomRange: 2,
        skills: { commerce: 9 }, debugLabel: "relic peddler haggle"
    });
    const baseDiscount = { exceptional: 0.23, success: 0.16, partial: 0.09, failure: 0, disaster: -0.05 }[resolution.outcome] || 0;
    const leverage = appraisal > 0 && baseDiscount > 0 ? appraisal * 0.03 : 0;
    const floor = setup.ExpeditionYard.peddlerMinimumPrice(instance);
    const previous = Math.max(1, Math.floor(Number(instance.currentPrice) || 1));
    const proposed = baseDiscount < 0 ? Math.ceil(previous * (1 - baseDiscount)) : Math.floor(previous * (1 - baseDiscount - leverage));
    instance.currentPrice = Math.max(floor, proposed);
    instance.haggleRounds = round;
    return { resolution, previous, price: instance.currentPrice, floor, round };
};
setup.ExpeditionYard.buyPeddlerRelic = function (instance) {
    if (!instance) return { ok: false, reason: "missing" };
    const id = String(instance.relicId || ""), relic = setup.ExpeditionYard.PEDDLER_RELICS[id], price = Math.max(1, Math.floor(Number(instance.currentPrice) || 0));
    if (!relic) return { ok: false, reason: "missing" };
    if (!setup.Inventory.canAdd(1)) return { ok: false, reason: "space" };
    if (!setup.Economy.canAfford(price)) return { ok: false, reason: "money" };
    if (!setup.Economy.pay(price)) return { ok: false, reason: "money" };
    if (!setup.Inventory.addItem(id, { silent: true })) { setup.Economy.credit(price); return { ok: false, reason: "space" }; }
    const state = setup.ExpeditionYard.peddlerState();
    if (!state.boughtIds.includes(id)) state.boughtIds.push(id);
    setup.OldWorldRelics.initialize(id);
    return { ok: true, id, price, trueValue: relic.trueValue };
};

setup.ExpeditionYard.giveWater = function () {
    const state = setup.ExpeditionYard.ensure();
    if ((Number(setup.Economy.supply("waterFlasks")) || 0) < 1) return;
    const activity = setup.GameTime.advance(15);
    if (activity?.interrupted || setup.GameTime.terminalState()) return false;
    setup.Economy.setSupply("waterFlasks", Math.max(0, Number(setup.Economy.supply("waterFlasks")) - 1));
    state.levy.waterGivenDay = Number(setup.WorldState.currentDay()) || 1;
    state.levy.suspicion = Math.max(0, Number(state.levy.suspicion) + 1);
    setup.ExpeditionYard.setResult("expedition.result.levy.water", {}, "neutral");
    setup.Navigation.refresh("BastionExpeditionYard");
};

setup.ExpeditionYard.doJob = function (id) {
    const state = setup.ExpeditionYard.ensure();
    const job = setup.ExpeditionYard.JOBS[id];
    if (!job) return;
    if (!setup.ExpeditionYard.canStartJob(job)) {
        setup.ExpeditionYard.setResult("expedition.result.job.tooLate", {}, "neutral");
        setup.Navigation.refresh("BastionExpeditionYard");
        return false;
    }
    const perform = () => {
        const casualIds = Object.keys(setup.ExpeditionYard.JOBS);
        if (!setup.CasualWork.claim(2, id, casualIds)) return false;
        const activity = setup.Survival && typeof setup.Survival.performActivity === "function"
            ? setup.Survival.performActivity(job.minutes, {
                intensity: job.intensity,
                heat: job.heat,
                skills: job.skills
            })
            : (setup.GameTime.advance(job.minutes), { completedMinutes: job.minutes, plannedMinutes: job.minutes, interrupted: false });
        if (setup.GameTime.terminalState()) return false;
        const ratio = setup.Survival && typeof setup.Survival.activityCompletionRatio === "function"
            ? setup.Survival.activityCompletionRatio(activity)
            : 1;
        if (ratio < 0.5) {
            const pay = setup.Survival && typeof setup.Survival.interruptedPay === "function"
                ? setup.Survival.interruptedPay(job.pay, activity)
                : 0;
            setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
            state.workFailed += 1;
            setup.ExpeditionYard.setResult("expedition.result.job.interrupted", { pay }, "bad");
            if (setup.Survival && typeof setup.Survival.finalizeInterruptedActivity === "function") {
                return setup.Survival.finalizeInterruptedActivity(activity, {
                    label: setup.t(`expedition.job.${id}`, { minutes: job.minutes, pay: job.pay }),
                    pay
                });
            }
            setup.Navigation.refresh("BastionExpeditionYard");
            return;
        }
        const outcome = setup.ExpeditionYard.rollJob(job);
        let pay = job.pay;
        if (outcome === "exceptional") pay += 2;
        if (outcome === "partial") pay = Math.max(1, pay - 1);
        if (outcome === "failure") pay = Math.max(0, pay - 2);
        if (outcome === "disaster") pay = 0;
        setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + pay);
        setup.Reputation.district.change(2, ({ exceptional: 3, success: 2, partial: 0, failure: -1, disaster: -3 })[outcome] || 0, `expeditionJob:${id}:${outcome}`);
        if (["exceptional", "success"].includes(outcome)) state.workCompleted += 1;
        else state.workFailed += 1;
        if (id === "sortSalvage" && outcome === "exceptional") {
            const finds = ["glassMarbles", "dentedBowl", "scrapCloth"];
            setup.Inventory.grantReward(setup.Utils.pick(finds), { source: "expeditionJob", locationKey: "expedition", silent: true });
        }
        setup.ExpeditionYard.setResult(`expedition.result.job.${id}.${outcome}`, { pay }, ["failure", "disaster"].includes(outcome) ? "bad" : outcome === "exceptional" ? "good" : "neutral");
        setup.Navigation.refresh("BastionExpeditionYard");
    };
    if (setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(job.minutes, { intensity: job.intensity, heat: job.heat }, perform)) return;
    perform();
};

setup.ExpeditionYard.rollJob = function (job) {
    const values = job.skills.map(id => setup.ExpeditionYard.skill(id));
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const roll = setup.Utils.randomInt(1, 20);
    const score = roll + average * 2 + setup.Difficulty.rollModifier();
    if (score >= job.difficulty + 8) return "exceptional";
    if (score >= job.difficulty + 3) return "success";
    if (score >= job.difficulty) return "partial";
    if (score >= job.difficulty - 4) return "failure";
    return "disaster";
};
