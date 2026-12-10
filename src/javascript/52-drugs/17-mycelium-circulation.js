"use strict";

/* v0.2.105 — finite underground supply, personal wallets and causal adult use.
 * Do not put private receipts in the Gazette or in the player's known events.
 * Ordinary trade leaves one bounded per-resident trace; a material turning
 * point is written to the unique EventLedger for the people concerned only. */
setup.Drugs = setup.Drugs || {};
setup.Clandestine = setup.Clandestine || {};
setup.DrugCirculation = setup.DrugCirculation || {};

setup.Clandestine.creditSupplier = function (person, networkId, amount) {
    const sum = Math.max(0, Math.floor(Number(amount) || 0));
    if (!sum) return 0;
    const state = setup.Clandestine.ensure();
    let intoWallet = 0;
    if (person && setup.Utils.isAdult(person) && setup.NPCEconomy) {
        const profile = setup.NPCEconomy.profile(person);
        intoWallet = Math.min(sum, Math.max(0, setup.NPCEconomy.MAX_WALLET - Math.floor(Number(profile.wallet) || 0)));
        profile.wallet += intoWallet;
    }
    const intoTreasury = sum - intoWallet;
    if (intoTreasury) state.networkTreasury[networkId] = Math.max(0, Number(state.networkTreasury[networkId]) || 0) + intoTreasury;
    return sum;
};

/* An acquired dose has a tangible adult owner until it is consumed or passed
 * on. Gift memories remain in the existing social system; this is only stock. */
setup.Drugs.receiveNPCDose = function (person, lot, source) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!person || person.alive === false || !profile || !profile.eligible) return false;
    profile.doseLots = Array.isArray(profile.doseLots) ? profile.doseLots : [];
    if (profile.doseLots.length >= 8) return false;
    const quality = setup.Drugs.normalizeQuality(lot?.quality);
    profile.doseLots.push({ quality, day: setup.WorldState.currentDay(),
        source: String(source || "unknown"), sourceNetwork: lot?.sourceNetwork || null,
        sellerId: lot?.sellerId || null });
    profile.lastAcquiredDay = setup.WorldState.currentDay();
    return true;
};

setup.Drugs.consumeNPCDose = function (person, day) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile?.eligible || !person.alive) return false;
    const doses = Array.isArray(profile.doseLots) ? profile.doseLots : [];
    if (!doses.length || Number(profile.lastConsumedDay) === day) return false;
    const chance = ({ dependent: 100, coping: 58, occasional: 30, ritual: 24, recovering: 6, none: 4 })[profile.use] || 4;
    const roll = setup.Utils.stringHash(`${person.id}:${day}:drug-consumption-105`) % 100;
    if (roll >= chance) return false;
    const dose = doses.shift();
    const oldDependence = Math.max(0, Number(profile.dependence) || 0);
    const increase = Math.max(1, Math.round((Number(setup.Drugs.quality(dose.quality).dependence) || 1) * 3));
    profile.dependence = setup.Utils.clamp(oldDependence + increase, 0, 100);
    profile.lastConsumedDay = day;
    profile.totalConsumed = Math.max(0, Number(profile.totalConsumed) || 0) + 1;
    if (setup.DrugSocialVoices?.noteUse) setup.DrugSocialVoices.noteUse(person, day);
    if (profile.use === "none") profile.use = "occasional";
    if (profile.dependence >= 65 && oldDependence < 65) profile.use = "dependent";
    if (dose.source === "playerGift") {
        const social = person.socialActionProfile;
        if (Array.isArray(social?.carriedItems)) {
            const index = social.carriedItems.indexOf("myceliumWaterFlask");
            if (index >= 0) social.carriedItems.splice(index, 1);
        }
    }
    if (oldDependence < 65 && profile.dependence >= 65) {
        setup.DrugCirculation.turningPoint(person, "dependence", day,
            { quality: dose.quality, sourceNetwork: dose.sourceNetwork });
    }
    return true;
};

/* Three specialised ways to inspect a real available lot. Appraisal sees
 * the asked price, mycology sees apparent origin, pharmacology sees suspected
 * quality. No arbitrary skill reroll, and no discovery of the supplier network. */
setup.Clandestine.inspectDose = function (person, networkId) {
    if (!person || !setup.Utils.isAdult(person) || !setup.Clandestine.isKnownSupplier(person)
        || setup.Clandestine.availableStock(person, networkId) < 1)
        return { text: setup.t("drugs.trade.soldOut"), mode: "drugTrade" };
    const skill = id => Math.max(0, Number(setup.CharacterCreation?.effectiveSkillValue?.(id)) || 0);
    const pharmacology = skill("pharmacology"), mycology = skill("mycology"), appraisal = skill("appraisal");
    const qualityId = setup.Clandestine.qualityForSupplier(person, networkId);
    const quality = setup.Drugs.quality(qualityId);
    const price = setup.Clandestine.price(person, networkId, qualityId);
    let key = "drugs.trade.inspect.uncertain", values = {};
    if (pharmacology >= 3) {
        key = "drugs.trade.inspect.quality";
        values = { quality: setup.t(`drugs.quality.${qualityId}`) };
    } else if (mycology >= 2) {
        key = "drugs.trade.inspect.material";
        values = { quality: setup.t(`drugs.quality.${qualityId}`) };
    } else if (appraisal >= 2) {
        key = "drugs.trade.inspect.price";
        values = { price, value: quality.basePrice };
    }
    return { text: setup.t(key, values), mode: "drugTrade" };
};

setup.DrugCirculation.state = function () {
    const value = setup.WorldState.section("drugCirculation105", {version: 1, lastDay: 0, transfers: 0, crises: 0});
    value.version = 1;
    value.lastDay = Math.max(0, Number(value.lastDay) || 0);
    value.transfers = Math.max(0, Number(value.transfers) || 0);
    value.crises = Math.max(0, Number(value.crises) || 0);
    return value;
};

setup.DrugCirculation.turningPoint = function (person, outcome, day, details) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile?.eligible) return null;
    const current = String(outcome || "unknown");
    const last = `last${current[0].toUpperCase()}${current.slice(1)}EventDay`;
    if (Number(profile[last]) > 0 && day - Number(profile[last]) < 14) return null;
    profile[last] = day;
    if (setup.NPCMemory?.record) setup.NPCMemory.record(person, {
        source: `mycelium105:${current}`, type: current === "dependence" ? "substanceDependence" : "withdrawalConcern",
        valence: -1, weight: current === "dependence" ? 7 : 5,
        tags: ["mycelium", "health", "family"]
    });
    if (setup.EventLedger?.emit) return setup.EventLedger.emit({
        id: `mycelium105:${person.id}:${current}:${day}`, source: "mycelium105", family: "drugHealth",
        type: current, outcome: current, actorIds: [person.id],
        knownTo: [`npc:${person.id}`], truth: {personId: person.id,
            quality: details?.quality || null, sourceNetwork: details?.sourceNetwork || null}
    });
    return null;
};

/* A resident whose actual purchased/gifted doses run out can become ill or
 * seek help. Existing seeded dependencies are not retroactively given fake
 * purchases or an unexplained new recovery history. */
/* A partner or adult relative can notice someone's visible withdrawal at
 * home. It is a concern, not clairvoyance about where the flask came from.
 * The family link must already exist, both people must live together, and
 * only one observation is possible in a two-week period. */
setup.DrugCirculation.observeHousehold = function (person, day) {
    const links = Array.isArray(person?.socialLinks) ? person.socialLinks : [];
    const witnessLink = links.find(link => Array.isArray(link.roles)
        && link.roles.some(role => ["spouse", "partner", "sibling", "parent", "child"].includes(role))
        && setup.Drugs.ensureNPCProfile(setup.NPC.personById(link.targetId))?.eligible
        && Number(setup.NPC.personById(link.targetId)?.homeLocation) === Number(person.homeLocation));
    if (!witnessLink) return null;
    const witness = setup.NPC.personById(witnessLink.targetId);
    const observer = setup.Drugs.ensureNPCProfile(witness);
    if (Number(observer.lastWitnessedStrainDay) && day - Number(observer.lastWitnessedStrainDay) < 14) return null;
    observer.lastWitnessedStrainDay = day;
    observer.lastWitnessedPersonId = person.id;
    if (setup.NPCMemory?.record) setup.NPCMemory.record(witness, {
        source: "mycelium105:household", type: "familyConcern", valence: -1, weight: 6,
        tags: ["family", "health", "worry"]
    });
    if (setup.EventLedger?.emit) setup.EventLedger.emit({
        id: `mycelium105:${person.id}:household:${day}`, source: "mycelium105", family: "familyHealth",
        type: "visibleDistress", actorIds: [person.id], witnessIds: [witness.id],
        knownTo: [`npc:${person.id}`, `npc:${witness.id}`],
        truth: {personId: person.id, witnessId: witness.id, observed: "distress", origin: "unknown"}
    });
    return witness;
};

setup.DrugCirculation.processAdultDay = function (person, day) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile?.eligible || person.alive === false) return;
    if (Number(profile.lastCirculationDay) >= day) return;
    profile.lastCirculationDay = day;
    const wasConsumed = setup.Drugs.consumeNPCDose(person, day);
    const last = Number(profile.lastConsumedDay) || 0;
    if (wasConsumed || !last || day - last < 2 || profile.doseLots?.length) return;
    if (Number(profile.dependence) < 15) return;
    const previous = Number(profile.dependence) || 0;
    profile.dependence = Math.max(0, previous - (profile.use === "recovering" ? 3 : 1));
    if (previous >= 55 && day - last <= 7) {
        profile.lastWithdrawalDay = day;
        if (day - last === 2) {
            setup.DrugCirculation.turningPoint(person, "withdrawal", day, {});
            setup.DrugCirculation.observeHousehold(person, day);
            if (setup.DrugSocialVoices?.observeProfession) setup.DrugSocialVoices.observeProfession(person, day);
            setup.DrugCirculation.state().crises += 1;
        }
    }
    if (profile.dependence < 15 && profile.use === "dependent") profile.use = "recovering";
};

setup.DrugCirculation.sharedPublicPlace = function (person, other) {
    if (!person?.state || !other?.state) return false;
    const location = Number(person.state.currentLocation);
    return location > 0 && location === Number(other.state.currentLocation)
        && person.state.currentVenue == null && other.state.currentVenue == null;
};

/* At most two transactions per day, with real adult customers physically in
 * the same public district. The player does not know they happened merely
 * because the autonomous economy recorded them. */
setup.DrugCirculation.simulateTrades = function (adults, day) {
    const state = setup.DrugCirculation.state();
    const suppliers = adults.filter(person => setup.Clandestine.supplierNetworks(person).length)
        .sort((a, b) => setup.Utils.stringHash(`${day}:${a.id}:supplier105`) - setup.Utils.stringHash(`${day}:${b.id}:supplier105`));
    let count = 0;
    const used = new Set();
    for (const seller of suppliers) {
        if (count >= 2) break;
        const networks = setup.Clandestine.supplierNetworks(seller);
        const networkId = networks.find(id => setup.Clandestine.availableStock(seller, id) > 0);
        if (!networkId) continue;
        const buyers = adults.filter(buyer => buyer.id !== seller.id && !used.has(buyer.id)
            && setup.DrugCirculation.sharedPublicPlace(seller, buyer)
            && ["dependent", "coping", "occasional", "ritual"].includes(setup.Drugs.ensureNPCProfile(buyer).use)
            && (!buyer.drugProfile.doseLots || buyer.drugProfile.doseLots.length < 2))
            .sort((a, b) => (Number(b.drugProfile.dependence) || 0) - (Number(a.drugProfile.dependence) || 0)
                || setup.Utils.stringHash(`${day}:${a.id}:buyer105`) - setup.Utils.stringHash(`${day}:${b.id}:buyer105`));
        const buyer = buyers[0];
        if (!buyer) continue;
        const quality = setup.Clandestine.qualityForSupplier(seller, networkId);
        const price = Math.max(2, setup.Drugs.quality(quality).basePrice);
        const buyerWallet = setup.NPCEconomy.profile(buyer);
        if (Math.floor(Number(buyerWallet.wallet) || 0) < price) continue;
        if (!setup.Drugs.receiveNPCDose(buyer, {quality, sourceNetwork: networkId, sellerId: seller.id}, "npcMarket")) continue;
        buyerWallet.wallet -= price;
        setup.Clandestine.creditSupplier(seller, networkId, price);
        setup.Clandestine.recordSale(seller, networkId);
        buyer.drugProfile.lastTradeDay = day;
        seller.drugProfile.lastTradeDay = day;
        buyer.drugProfile.lastSupplierId = seller.id;
        buyer.drugProfile.lastTradePrice = price;
        state.transfers += 1;
        used.add(buyer.id);
        count += 1;
    }
    return count;
};

setup.DrugCirculation.onTimeStep = function () {
    if (setup.WorldState.minuteOfDay() < 12 * 60) return;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const state = setup.DrugCirculation.state();
    if (day <= state.lastDay) return;
    state.lastDay = day;
    const population = setup.Drugs.ensureNPCProfiles();
    const adults = population.filter(person => person && person.alive !== false
        && setup.Utils.isAdult(person) && setup.Drugs.ensureNPCProfile(person).eligible
        && person.state?.departedFromBastion !== true && person.state?.expeditionAwayId == null);
    setup.DrugCirculation.simulateTrades(adults, day);
    for (const person of adults) setup.DrugCirculation.processAdultDay(person, day);
};

setup.WorldTimeHooks.register("drugCirculation105", () => setup.DrugCirculation.onTimeStep(), 83);
