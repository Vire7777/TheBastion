"use strict";

/* SOUPIR: The Bastion — clandestine venue and conversation integration. */
setup.Clandestine = setup.Clandestine || {};
setup.Drugs = setup.Drugs || {};

setup.Clandestine.tradeActions = function (person) {
    if (!setup.Utils.isAdult(person) || !setup.Clandestine.isKnownSupplier(person)) return [];
    const networkId = setup.Clandestine.primaryNetwork(person);
    const network = setup.Clandestine.network(networkId);
    if (!network || !network.discovered) return [];
    const qualityId = setup.Clandestine.qualityForSupplier(person, networkId);
    const price = setup.Clandestine.price(person, networkId, qualityId);
    const stock = setup.Clandestine.availableStock(person, networkId);
    const actions = stock > 0 ? [{ id: `buy:${networkId}`, labelKey: "drugs.trade.buy", variables: { price, stock } }] : [];
    for(const id of setup.Substances.DEALER_ONLY){
        if(!setup.Substances?.otherStock || !setup.Substances.otherStock(person,id))continue;
        actions.push({id:`buyOther:${id}`,labelKey:"substances039.trade.buy",variables:{
            item:setup.Items.name(id),price:setup.Substances.SUBSTANCES[id].price,
            stock:setup.Substances.otherStock(person,id)}});
    }
    const skills = setup.CharacterCreation?.effectiveSkillValue;
    if (typeof skills === "function" && ["pharmacology", "mycology", "appraisal"].some(id => Number(skills(id)) > 0)) {
        actions.push({ id: `inspect:${networkId}`, labelKey: "drugs.trade.inspect" });
    }
    if (setup.Clandestine.canOfferCredit(person, networkId)) actions.push({ id: `credit:${networkId}`, labelKey: "drugs.trade.credit", variables: { debt: network.debt } });
    if (network.debt > 0 && setup.Economy.tokens() > 0) actions.push({ id: `repay:${networkId}`, labelKey: "drugs.trade.repay", variables: { debt: network.debt } });
    actions.push({ id: "leave", labelKey: "drugs.trade.leave" });
    return actions;
};

setup.Clandestine.giveDoseToNPC = function (person, sell) {
    if (!setup.Utils.isAdult(person)) return { text: setup.t("drugs.addict.noLonger") };
    if (!setup.Drugs.isDesperateNPC(person) || setup.Drugs.inventoryDoseCount() < 1)
        return { text: setup.t("drugs.addict.noLonger") };
    if (Array.isArray(setup.Drugs.ensureNPCProfile(person).doseLots)
        && setup.Drugs.ensureNPCProfile(person).doseLots.length >= 8)
        return { text: setup.t("drugs.sale.buyerNoCapacity") };
    const wallet = sell ? setup.NPCEconomy.profile(person) : null;
    const available = wallet ? Math.max(0, Math.floor(Number(wallet.wallet) || 0)) : 0;
    if (sell && !available) return { text: setup.t("drugs.sale.buyerCannotPay") };
    const payment = sell ? Math.min(available,
        Math.max(1, 2 + (setup.Utils.stringHash(`${person.id}:${setup.WorldState.currentDay()}:desperate-payment`) % 5))) : 0;
    const lot = setup.Drugs.takeInventoryDose(0);
    if (!lot) return { text: setup.t("drugs.addict.noDose") };
    const profile = setup.Drugs.ensureNPCProfile(person);
    profile.lastNeedDay = setup.WorldState.currentDay();
    setup.Drugs.receiveNPCDose(person, lot, sell ? "playerSale" : "playerGift");
    if (sell) {
        wallet.wallet -= payment;
        setup.Economy.credit(payment);
        setup.Clandestine.ensure().playerSales += 1;
        if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("myceliumWater");
        if (setup.UnderworldCareer) setup.UnderworldCareer.onDrugSale(person, payment);
        if (setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 1, affinity: -1 });
        return { text: setup.t("drugs.addict.sold", { payment }) };
    }
    if (setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 4, affinity: 2 });
    return { text: setup.t("drugs.addict.given") };
};
setup.Extensions.extensible("Clandestine.giveDoseToNPC");



/* Player-side dealing. Carrying contraband creates a social opportunity, not a
 * guaranteed market. Any eligible adult may be offered a flask, but their drug
 * use, stance, occupation, personality, relationship and the player's public
 * standing decide whether they buy, refuse, blackmail or report the offer. */
setup.Clandestine.playerSaleLot = function () {
    const state = setup.Drugs.ensure();
    setup.Drugs.syncCarriedLots(state);
    return state.carriedLots[0] || {
        id: null, itemId: "myceliumWaterFlask", substanceId: "myceliumWater", quality: "street", sourceNetwork: null, sellerId: null
    };
};

setup.Clandestine.playerSalePrice = function (person, lot) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    const qualityId = lot && setup.Drugs.SUBSTANCES.myceliumWater.qualities[lot.quality] ? setup.Drugs.normalizeQuality(lot.quality) : "diluted";
    const quality = setup.Drugs.quality(qualityId);
    const demand = ({ dependent: 1.08, coping: 0.90, occasional: 0.78, ritual: 0.92, recovering: 0.42, none: 0.58 })[profile && profile.use] || 0.58;
    const supplierAdjustment = setup.Clandestine.isSupplier(person) ? 0.82 : 1;
    const relation = setup.Reputation && setup.Reputation.individual ? setup.Reputation.individual.score(person) : 0;
    const relationMultiplier = setup.Utils.clamp(1 + relation / 450, 0.80, 1.18);
    const locationId = Number(setup.WorldState.locationId()) || 0;
    const localMultiplier = setup.Reputation && setup.Reputation.district ? setup.Reputation.district.sellMultiplier(locationId) : 1;
    const worldMultiplier = setup.EconomicPressure && typeof setup.EconomicPressure.priceMultiplier === "function"
        ? setup.EconomicPressure.priceMultiplier("drugs", 0, { ignoreNewArrival: true })
        : 1;
    return Math.max(1, Math.round(quality.basePrice * demand * supplierAdjustment * relationMultiplier * localMultiplier * worldMultiplier));
};

setup.Clandestine.playerSaleReactionWeights = function (person) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible) return { accept: 0, refuse: 100, blackmail: 0, report: 0 };
    const traits = Array.isArray(person.traits) ? person.traits : [];
    const personality = person.personality || {};
    const relation = setup.Reputation && setup.Reputation.individual ? setup.Reputation.individual.score(person) : 0;
    const locationId = Number(setup.WorldState.locationId()) || 0;
    const exploitability = setup.Reputation && setup.Reputation.context
        ? setup.Reputation.context.exploitabilityShift(person, locationId)
        : 0;
    const authority = ["guard", "official", "adviser", "clerk"].includes(String(person.occupation || ""));
    const darkTraits = traits.filter(trait => ["greedy", "opportunistic", "manipulative", "secretive", "selfish", "cruel"].includes(trait)).length;
    const useAccept = ({ dependent: 72, coping: 50, occasional: 34, ritual: 46, recovering: 6, none: 10 })[profile.use] || 10;
    let accept = useAccept + (setup.Clandestine.isSupplier(person) ? 28 : 0) + (profile.hypocrisy ? 38 : 0);
    if (profile.stance === "medical") accept += 4;
    if (profile.stance === "ritual") accept += 18;
    if (profile.stance === "opposed" && !profile.hypocrisy) accept -= 28;
    accept += Math.round(relation * 0.12);

    let blackmail = 1 + darkTraits * 8 + Math.max(0, exploitability) * 1.2;
    blackmail += Math.max(0, (Number(personality.ambition) || 50) - 55) * 0.08;
    blackmail += Math.max(0, 45 - (Number(personality.honesty) || 50)) * 0.12;
    if (profile.hypocrisy) blackmail += 14;
    if (relation >= 45) blackmail *= 0.35;

    let report = 1;
    if (profile.stance === "opposed" && !profile.hypocrisy) report += 42;
    if (authority && !profile.hypocrisy) report += 18;
    report += Math.max(0, (Number(personality.discipline) || 50) - 55) * 0.09;
    report += Math.max(0, (Number(personality.honesty) || 50) - 60) * 0.10;
    report += Math.max(0, -relation) * 0.16;
    if (profile.hypocrisy) report *= 0.12;

    const refuse = 28 + (profile.use === "recovering" ? 34 : 0) + (profile.stance === "medical" ? 12 : 0);
    return {
        accept: Math.max(0, Math.round(accept)),
        refuse: Math.max(1, Math.round(refuse)),
        blackmail: Math.max(0, Math.round(blackmail)),
        report: Math.max(0, Math.round(report))
    };
};

setup.Clandestine.playerSaleReaction = function (person) {
    const weights = setup.Clandestine.playerSaleReactionWeights(person);
    const entries = ["report", "blackmail", "accept", "refuse"];
    const total = entries.reduce((sum, key) => sum + Math.max(0, Number(weights[key]) || 0), 0);
    if (total <= 0) return "refuse";
    let roll = setup.Utils.randomInt(1, total);
    for (const key of entries) {
        roll -= Math.max(0, Number(weights[key]) || 0);
        if (roll <= 0) return key;
    }
    return "refuse";
};

setup.Clandestine.removePlayerSaleDose = function () {
    if (setup.Drugs.inventoryDoseCount() < 1) return null;
    return setup.Drugs.takeInventoryDose(0);
};

setup.Clandestine.completePlayerSale = function (person, price) {
    if (!setup.Utils.isAdult(person)) return { text: setup.t("drugs.sale.noDose") };
    const payment = Math.max(1, Math.floor(Number(price) || 1));
    if ((setup.Drugs.ensureNPCProfile(person).doseLots || []).length >= 8)
        return { text: setup.t("drugs.sale.buyerNoCapacity") };
    const wallet = setup.NPCEconomy.profile(person);
    if (Math.floor(Number(wallet.wallet) || 0) < payment) return { text: setup.t("drugs.sale.buyerCannotPay") };
    const lot = setup.Clandestine.removePlayerSaleDose();
    if (!lot) return { text: setup.t("drugs.sale.noDose") };
    wallet.wallet -= payment;
    setup.Economy.credit(payment);
    setup.Drugs.receiveNPCDose(person, lot, "playerSale");
    const state = setup.Clandestine.ensure();
    state.playerSales += 1;
    state.playerHeat = setup.Utils.clamp(state.playerHeat + 2, 0, 100);
    if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("myceliumWater");
    if (setup.UnderworldCareer) setup.UnderworldCareer.onDrugSale(person, payment);
    if (setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1 });
    return { text: setup.t("drugs.sale.completed", { price: payment, quality: setup.t(`drugs.quality.${lot.quality || "street"}`) }) };
};
setup.Extensions.extensible("Clandestine.completePlayerSale");

setup.Clandestine.reportPlayerSaleAttempt = function (person) {
    const state = setup.Clandestine.ensure();
    const authority = ["guard", "official", "adviser", "clerk"].includes(String(person && person.occupation || ""));
    state.denunciations += 1;
    state.playerHeat = setup.Utils.clamp(state.playerHeat + (authority ? 24 : 17), 0, 100);
    setup.PlayerState.adjustStress(6);
    if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(Number(setup.WorldState.locationId()) || 0, -3, "drugSaleReported");
    if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-1, "drugSaleReported");
    if (setup.SocialActions) setup.SocialActions.changeRelation(person, { affinity: -5, trust: -8, respect: -2, resentment: 6 });
    if (authority) {
        const lot = setup.Clandestine.removePlayerSaleDose();
        return { text: setup.t(lot ? "drugs.sale.reportedAuthorityConfiscated" : "drugs.sale.reportedAuthority") };
    }
    return { text: setup.t("drugs.sale.reported") };
};

setup.Clandestine.openPlayerSale = function (person) {
    if (!person || !setup.Utils.isAdult(person) || setup.Drugs.inventoryDoseCount() < 1) return { text: setup.t("drugs.sale.noDose") };
    const lot = setup.Clandestine.playerSaleLot();
    const qualityId = lot && lot.quality ? setup.Drugs.normalizeQuality(lot.quality) : "diluted";
    const reaction = setup.Clandestine.playerSaleReaction(person);
    if (reaction === "report") return setup.Clandestine.reportPlayerSaleAttempt(person);
    if (reaction === "blackmail") {
        const state = setup.Clandestine.ensure();
        state.blackmailEncounters += 1;
        return {
            text: setup.t("drugs.sale.blackmail", { name: setup.World.encounterName(person) }),
            mode: "drugSaleBlackmail",
            sale: { qualityId }
        };
    }
    if (reaction === "refuse") {
        if (setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 1, trust: -1 });
        return { text: setup.t("drugs.sale.refused", { name: setup.World.encounterName(person) }) };
    }
    const price = setup.Clandestine.playerSalePrice(person, lot);
    if (setup.NPCEconomy.profile(person).wallet < price)
        return { text: setup.t("drugs.sale.buyerCannotPay") };
    return {
        text: setup.t("drugs.sale.accepted", { name: setup.World.encounterName(person), price, quality: setup.t(`drugs.quality.${qualityId}`) }),
        mode: "drugSaleOffer",
        sale: { price, qualityId }
    };
};

setup.Clandestine.bargainPlayerSale = function (person, currentPrice, qualityId) {
    const price = Math.max(1, Math.floor(Number(currentPrice) || 1));
    const result = setup.InteractionResolution.resolve(person, {
        action: "haggle", context: "social", difficulty: 6, randomRange: 3,
        skills: { persuasion: 4, appraisal: 4, commerce: 3 }, debugLabel: "drug sale bargain"
    });
    let nextPrice = price;
    let key = "drugs.sale.bargain.partial";
    if (result.outcome === "exceptional") { nextPrice = Math.max(price + 2, Math.ceil(price * 1.40)); key = "drugs.sale.bargain.exceptional"; }
    else if (result.outcome === "success") { nextPrice = Math.max(price + 1, Math.ceil(price * 1.25)); key = "drugs.sale.bargain.success"; }
    else if (result.outcome === "partial") { nextPrice = Math.max(price, Math.ceil(price * 1.10)); }
    else if (result.outcome === "failure") { nextPrice = Math.max(1, price - 1); key = "drugs.sale.bargain.failure"; }
    else {
        if (setup.SocialActions) setup.SocialActions.changeRelation(person, { trust: -2, resentment: 2 });
        return { text: setup.t("drugs.sale.bargain.disaster"), endSale: true };
    }
    if (nextPrice > setup.NPCEconomy.profile(person).wallet)
        return { text: setup.t("drugs.sale.buyerCannotPay"), endSale: true };
    return {
        text: setup.t(key, { price: nextPrice }),
        mode: "drugSaleOffer",
        sale: { price: nextPrice, qualityId: qualityId || "street", bargained: true }
    };
};

setup.Clandestine.resolveBlackmailRefusal = function (person) {
    const personality = person && person.personality ? person.personality : {};
    const relation = setup.Reputation && setup.Reputation.individual ? setup.Reputation.individual.score(person) : 0;
    const traits = Array.isArray(person && person.traits) ? person.traits : [];
    let chance = 38 + Math.max(0, (Number(personality.honesty) || 50) - 50) * 0.20 + Math.max(0, (Number(personality.courage) || 50) - 55) * 0.12;
    if (traits.includes("manipulative")) chance -= 8;
    if (traits.includes("cowardly")) chance -= 15;
    chance -= Math.max(0, relation) * 0.15;
    chance = setup.Utils.clamp(Math.round(chance), 10, 75);
    if (setup.Utils.randomInt(1, 100) <= chance) return setup.Clandestine.reportPlayerSaleAttempt(person);
    if (setup.SocialActions) setup.SocialActions.changeRelation(person, { respect: 2, resentment: 3, trust: -2 });
    return { text: setup.t("drugs.sale.blackmailBluff") };
};


setup.Clandestine.playerDrugGiftLotIndex = function (qualityId) {
    const state = setup.Drugs.ensure();
    setup.Drugs.syncCarriedLots(state);
    const quality = setup.Drugs.SUBSTANCES.myceliumWater.qualities[qualityId] ? qualityId : "diluted";
    return state.carriedLots.findIndex(lot => (lot && lot.quality ? setup.Drugs.normalizeQuality(lot.quality) : "diluted") === quality);
};

setup.Clandestine.removePlayerDrugGiftDose = function (qualityId) {
    const index = setup.Clandestine.playerDrugGiftLotIndex(qualityId);
    return index < 0 ? null : setup.Drugs.takeInventoryDose(index);
};

setup.Clandestine.playerDrugGiftReaction = function (person) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible) return "refuse";
    const relation = setup.Reputation.individual.score(person);
    const authority = ["guard", "official", "adviser", "clerk"].includes(String(person.occupation || ""));
    const supplier = setup.Clandestine.isSupplier(person);
    const useWeights = {
        dependent: { accept: 90, warning: 8, report: 2 },
        coping: { accept: 72, warning: 24, report: 4 },
        occasional: { accept: 54, warning: 40, report: 6 },
        ritual: { accept: 68, warning: 27, report: 5 },
        recovering: { accept: 4, warning: 78, report: 18 },
        none: { accept: 8, warning: 72, report: 20 }
    };
    const weights = Object.assign({}, useWeights[profile.use] || useWeights.none);
    if (supplier || profile.hypocrisy) {
        weights.accept += 40;
        weights.report = Math.max(0, weights.report - 18);
    }
    if (profile.stance === "ritual") weights.accept += 18;
    if (profile.stance === "opposed" && !profile.hypocrisy) {
        weights.accept = Math.max(0, weights.accept - 45);
        weights.warning += 35;
        weights.report += authority ? 45 : 25;
    }
    if (profile.stance === "medical" && profile.use === "none") weights.warning += 18;
    if (relation >= 35) {
        weights.report = Math.floor(weights.report * 0.12);
        if (["dependent", "coping", "occasional", "ritual"].includes(profile.use)) weights.accept += 18;
        else weights.warning += 20;
    } else if (relation >= 15) {
        weights.report = Math.floor(weights.report * 0.45);
        weights.warning += 8;
    } else if (relation <= -20) {
        weights.report += 24;
        weights.accept = Math.max(0, weights.accept - 12);
    }
    if (authority && !profile.hypocrisy) weights.report += 12;
    const total = Math.max(1, weights.accept + weights.warning + weights.report);
    const roll = setup.Utils.randomInt(1, total);
    if (roll <= weights.accept) return "accept";
    if (roll <= weights.accept + weights.warning) return "warning";
    return "report";
};

setup.Clandestine.recordAcceptedDrugGift = function (person, lot) {
    const profile = setup.Drugs.ensureNPCProfile(person);
    const social = setup.SocialActions.ensureProfile(person);
    const relation = setup.Reputation.individual.score(person);
    const quality = lot && lot.quality ? setup.Drugs.normalizeQuality(lot.quality) : "diluted";
    profile.receivedGiftLots = Array.isArray(profile.receivedGiftLots) ? profile.receivedGiftLots : [];
    setup.Journal.push(profile.receivedGiftLots, {
        quality,
        day: setup.WorldState.currentDay(),
        fromPlayer: true
    }, 16);
    social.carriedItems = Array.isArray(social.carriedItems) ? social.carriedItems : [];
    social.carriedItems.push("myceliumWaterFlask");
    setup.Drugs.receiveNPCDose(person, lot, "playerGift");
    setup.Journal.push(social.memory.giftsFromPlayer, {
        day: setup.SocialActions.day(), id: "myceliumWaterFlask", quality, value: setup.Drugs.quality(quality).basePrice
    }, setup.Journal.LIMITS.npcGiftMemory);
    if (setup.NPCMemory && typeof setup.NPCMemory.record === "function") {
        setup.NPCMemory.record(person, { source: `playerGift:myceliumWater:${quality}`, type: "gift", valence: 1, weight: 5, tags: ["gift", "drug", "contraband"] });
    }
    if (relation >= 25) setup.SocialActions.changeRelation(person, { familiarity: 3, affinity: 5, trust: 3, respect: 1 });
    else setup.SocialActions.changeRelation(person, { familiarity: 2, affinity: 3, trust: 1 });
};

setup.Clandestine.offerPlayerDrugGift = function (person, qualityId) {
    if (!person || !setup.Utils.isAdult(person)) return { text: setup.t("social.gift.none") };
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible) return { text: setup.t("social.gift.none") };
    if ((profile.doseLots || []).length >= 8) return { text: setup.t("drugs.sale.buyerNoCapacity") };
    if (setup.SocialActions.actionCooldownRemaining(person, "gift") > 0) return { text: setup.t("social.action.cooldown") };
    const quality = setup.Drugs.SUBSTANCES.myceliumWater.qualities[qualityId] ? qualityId : "diluted";
    if (setup.Clandestine.playerDrugGiftLotIndex(quality) < 0) return { text: setup.t("drugs.gift.noDose") };
    setup.SocialActions.markUsed(person, "gift");
    setup.SocialActions.startActionCooldown(person, "gift");
    const reaction = setup.Clandestine.playerDrugGiftReaction(person);
    const relation = setup.Reputation.individual.score(person);
    if (reaction === "accept") {
        const lot = setup.Clandestine.removePlayerDrugGiftDose(quality);
        if (!lot) return { text: setup.t("drugs.gift.noDose") };
        setup.Clandestine.recordAcceptedDrugGift(person, lot);
        const key = relation >= 25 ? "drugs.gift.acceptClose" : (profile.use === "dependent" ? "drugs.gift.acceptDependent" : "drugs.gift.accept");
        return { text: setup.t(key, { name: setup.World.encounterName(person), quality: setup.t(`drugs.quality.${quality}`) }) };
    }
    if (reaction === "warning") {
        if (profile.use === "recovering") {
            setup.SocialActions.changeRelation(person, { familiarity: 2, affinity: -2, trust: -4, resentment: 2 });
            return { text: setup.t("drugs.gift.recoveringRefuse", { name: setup.World.encounterName(person) }) };
        }
        setup.SocialActions.changeRelation(person, { familiarity: 1, affinity: relation >= 20 ? -1 : -2, trust: -2 });
        return { text: setup.t(relation >= 20 ? "drugs.gift.warningClose" : "drugs.gift.warning", { name: setup.World.encounterName(person) }) };
    }
    setup.SocialActions.changeRelation(person, { familiarity: 2, affinity: -3, trust: -5, respect: -1, resentment: 4 });
    return {
        text: setup.t("drugs.gift.reportThreat", { name: setup.World.encounterName(person) }),
        mode: "drugGiftReportThreat",
        gift: { qualityId: quality }
    };
};

setup.Clandestine.reportPlayerDrugGiftAttempt = function (person, qualityId) {
    const state = setup.Clandestine.ensure();
    const authority = ["guard", "official", "adviser", "clerk"].includes(String(person && person.occupation || ""));
    state.denunciations += 1;
    state.playerHeat = setup.Utils.clamp(state.playerHeat + (authority ? 22 : 16), 0, 100);
    setup.PlayerState.adjustStress(7);
    const locationId = Number(setup.WorldState.locationId()) || 0;
    if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(locationId, -3, "drugGiftReported");
    if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-1, "drugGiftReported");
    if (setup.SocialActions) setup.SocialActions.changeRelation(person, { affinity: -7, trust: -10, respect: -3, resentment: 8 });
    if (authority) {
        const lot = setup.Clandestine.removePlayerDrugGiftDose(qualityId);
        return { text: setup.t(lot ? "drugs.gift.reportedAuthorityConfiscated" : "drugs.gift.reportedAuthority", { name: setup.World.encounterName(person) }) };
    }
    return { text: setup.t("drugs.gift.reported", { name: setup.World.encounterName(person) }) };
};

setup.Clandestine.resolveDrugGiftIntimidation = function (person, qualityId) {
    const result = setup.InteractionResolution.resolve(person, {
        action: "intimidate", context: "social", difficulty: 8, randomRange: 3,
        skills: { intimidation: 6, strength: 2 }, debugLabel: "silence drug gift report"
    });
    if (["exceptional", "success"].includes(result.outcome)) {
        setup.SocialActions.changeRelation(person, { fear: 12, affinity: -8, trust: -10, respect: result.outcome === "exceptional" ? 2 : 0, resentment: 8 });
        return { text: setup.t("drugs.gift.intimidateSuccess", { name: setup.World.encounterName(person) }) };
    }
    if (result.outcome === "partial") {
        setup.SocialActions.changeRelation(person, { fear: 5, affinity: -5, trust: -6, resentment: 5 });
        const personality = person.personality || {};
        if ((Number(personality.courage) || 50) < 45) return { text: setup.t("drugs.gift.intimidatePartial", { name: setup.World.encounterName(person) }) };
    }
    return setup.Clandestine.reportPlayerDrugGiftAttempt(person, qualityId);
};

setup.Clandestine.resolveDrugGiftApology = function (person, qualityId) {
    const relation = setup.Reputation.individual.ensure(person);
    const social = setup.Reputation.individual.score(person);
    const forgiveness = social
        + (Number(relation.affinity) || 0) * 0.18
        + (Number(relation.trust) || 0) * 0.20
        - (Number(relation.resentment) || 0) * 0.12
        + setup.Utils.randomInt(-8, 8);
    const authority = ["guard", "official", "adviser", "clerk"].includes(String(person.occupation || ""));
    const threshold = authority ? 24 : 10;
    if (forgiveness >= threshold) {
        setup.SocialActions.changeRelation(person, { familiarity: 1, affinity: -2, trust: -3, respect: -1, resentment: 1 });
        return { text: setup.t("drugs.gift.apologySuccess", { name: setup.World.encounterName(person) }) };
    }
    return setup.Clandestine.reportPlayerDrugGiftAttempt(person, qualityId);
};

setup.Clandestine.resolveDrugGiftPlayDumb = function (person, qualityId) {
    const result = setup.InteractionResolution.resolve(person, {
        action: "persuade", context: "social", difficulty: 7, randomRange: 3,
        skills: { persuasion: 6 }, debugLabel: "play dumb about drug gift"
    });
    if (["exceptional", "success"].includes(result.outcome)) {
        setup.SocialActions.changeRelation(person, { familiarity: 2, trust: -2, respect: result.outcome === "exceptional" ? 1 : -1 });
        return { text: setup.t("drugs.gift.playDumbSuccess", { name: setup.World.encounterName(person) }) };
    }
    if (result.outcome === "partial") {
        setup.SocialActions.changeRelation(person, { familiarity: 1, trust: -3, respect: -1 });
        return { text: setup.t("drugs.gift.playDumbPartial", { name: setup.World.encounterName(person) }) };
    }
    return setup.Clandestine.reportPlayerDrugGiftAttempt(person, qualityId);
};

setup.Clandestine.resolveDrugGiftSilencingFight = function (person, qualityId, result) {
    const outcome = String(result && result.outcome || "draw");
    const victory = ["win", "mercy", "overkill"].includes(outcome);
    if (victory) {
        setup.SocialActions.changeRelation(person, {
            familiarity: 4, affinity: -24, trust: -30, fear: outcome === "overkill" ? 28 : 20,
            respect: outcome === "overkill" ? -8 : -3, resentment: outcome === "overkill" ? 28 : 20
        });
        return { text: setup.t(`drugs.gift.fight_${outcome}`, { name: setup.World.encounterName(person) }) };
    }
    const report = setup.Clandestine.reportPlayerDrugGiftAttempt(person, qualityId);
    return { text: `${setup.t(`drugs.gift.fight_${outcome}`, { name: setup.World.encounterName(person) })}

${report.text}` };
};

setup.Clandestine.launchDrugGiftSilencingFight = function (person, qualityId) {
    return {
        launchFight: true,
        fight: {
            opponent: person,
            context: "drugGiftSilencing",
            stakes: "silenceWitness",
            maxExchanges: 6,
            introText: setup.t("drugs.gift.fightIntro", { name: setup.FightMinigame.personName(person) }),
            onFinish: result => {
                const resolved = setup.Clandestine.resolveDrugGiftSilencingFight(person, qualityId, result);
                setup.GameModal.open(setup.t("drugs.gift.fightResultTitle"), content => {
                    const text = document.createElement("p");
                    text.textContent = resolved.text;
                    content.appendChild(text);
                }, "drug-gift-fight-result-modal");
            }
        }
    };
};

setup.Clandestine.conversationActionGroups = function (person) {
    if (!person || !setup.Utils.isAdult(person)) return [];
    const profile = setup.Drugs.ensureNPCProfile(person);
    if (!profile || !profile.eligible) return [];
    const groups = [];
    const myceliumFence = setup.MyceliumWorks && typeof setup.MyceliumWorks.isFence === "function" && setup.MyceliumWorks.isFence(person);
    if (setup.Clandestine.isKnownSupplier(person) && !myceliumFence) {
        groups.push({ headingKey: "drugs.conversation.category", actions: [{ id: "drugTrade:open", labelKey: "drugs.trade.ask", cssClass: "is-discussion" }] });
    }
    if (setup.Drugs.isDesperateNPC(person) && setup.Drugs.inventoryDoseCount() > 0) {
        groups.push({
            headingKey: "drugs.addict.category",
            actions: [
                { id: "drugTrade:give", labelKey: "drugs.addict.give", cssClass: "is-discussion" }
            ]
        });
    }
    if (setup.Drugs.inventoryDoseCount() > 0) {
        groups.push({
            headingKey: "drugs.sale.category",
            actions: [{ id: "drugTrade:sellOffer", labelKey: "drugs.sale.offer", cssClass: "is-gift" }]
        });
    }
    return groups;
};

setup.Clandestine.resolveConversationAction = function (person, actionId, context) {
    if (!setup.Utils.isAdult(person)) return { text: setup.t("social.gift.none") };
    const action = String(actionId || "");
    const previous = context && context.conversationResult ? context.conversationResult : {};
    if (action === "open") return { text: setup.t("drugs.trade.intro"), mode: "drugTrade" };
    if (action === "give") return setup.Clandestine.giveDoseToNPC(person, false);
    if (action === "sell") return setup.Clandestine.giveDoseToNPC(person, true);
    if (action === "sellOffer") return setup.Clandestine.openPlayerSale(person);
    if (action === "sellAccept") return setup.Clandestine.completePlayerSale(person, previous.sale && previous.sale.price);
    if (action === "sellBargain") return setup.Clandestine.bargainPlayerSale(person, previous.sale && previous.sale.price, previous.sale && previous.sale.qualityId);
    if (action === "sellCancel") return { text: setup.t("drugs.sale.cancelled") };
    if (action === "blackmailGive") {
        const lot = setup.Clandestine.removePlayerSaleDose();
        if (!lot) return { text: setup.t("drugs.sale.noDose") };
        if (setup.SocialActions) setup.SocialActions.changeRelation(person, { familiarity: 2, trust: -1, respect: -2 });
        return { text: setup.t("drugs.sale.blackmailGiven") };
    }
    if (action === "blackmailRefuse") return setup.Clandestine.resolveBlackmailRefusal(person);
    if (action === "giftThreatIntimidate") return setup.Clandestine.resolveDrugGiftIntimidation(person, previous.gift && previous.gift.qualityId);
    if (action === "giftThreatApologize") return setup.Clandestine.resolveDrugGiftApology(person, previous.gift && previous.gift.qualityId);
    if (action === "giftThreatPlayDumb") return setup.Clandestine.resolveDrugGiftPlayDumb(person, previous.gift && previous.gift.qualityId);
    if (action === "giftThreatFight") return setup.Clandestine.launchDrugGiftSilencingFight(person, previous.gift && previous.gift.qualityId);
    if (action === "leave") return { text: setup.t("drugs.trade.leaveResult") };
    if (action.startsWith("buyOther:")) return setup.Substances?.purchaseOther?.(person,action.slice(9));
    if (action.startsWith("inspect:")) return setup.Clandestine.inspectDose(person, action.slice(8));
    if (action.startsWith("buy:")) return setup.Clandestine.purchaseDose(person, { networkId: action.slice(4), credit: false });
    if (action.startsWith("credit:")) return setup.Clandestine.purchaseDose(person, { networkId: action.slice(7), credit: true });
    if (action.startsWith("repay:")) {
        const networkId = action.slice(6);
        const paid = setup.Clandestine.repayDebt(networkId, setup.Clandestine.network(networkId).debt);
        return { text: paid > 0 ? setup.t("drugs.trade.repaid", { paid, debt: setup.Clandestine.network(networkId).debt }) : setup.t("drugs.trade.noMoney"), mode: "drugTrade" };
    }
    return undefined;
};

setup.Clandestine.onEnterVenue = function (venueId) {
    if (venueId !== "bar") return false;
    const state = setup.Clandestine.ensure();
    const lower = setup.LowerDistrict && typeof setup.LowerDistrict.ensure === "function" ? setup.LowerDistrict.ensure() : null;
    const visits = lower ? Math.max(0, Number(lower.barVisits) || 0) : 0;
    const streetwise = setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function" ? setup.CharacterCreation.effectiveSkillValue("streetwise") : 0;
    const baseChance = Math.min(75, 12 + visits * 7 + streetwise * 8);
    if (!state.networks.lowerBar.discovered && setup.Utils.randomInt(1, 100) <= setup.Difficulty.playerChance(baseChance)) {
        setup.Clandestine.discoverNetwork("lowerBar", "lowerBar", null);
        return true;
    }
    return false;
};

setup.Clandestine.barSpecialPatrons = function (count = 2) {
    const population = setup.Drugs.ensureNPCProfiles().filter(person => person && person.alive && setup.Utils.isAdult(person));
    const candidates = population.filter(person => {
        const profile = setup.Drugs.ensureNPCProfile(person);
        return (profile.supplyNetworks || []).some(id => ["lowerBar", "streetDealers"].includes(id)) || profile.use === "dependent";
    });
    candidates.sort((a, b) => setup.Utils.stringHash(`${setup.WorldState.currentDay()}:bar-drug:${a.id}`) - setup.Utils.stringHash(`${setup.WorldState.currentDay()}:bar-drug:${b.id}`));
    return candidates.slice(0, Math.max(0, Number(count) || 0));
};

setup.Clandestine.recordMyceliumFence = function (person) {
    if (!person) return;
    setup.Clandestine.discoverNetwork("pressDiversion", "myceliumFence", person);
};

setup.Clandestine.recordMyceliumClue = function (clueId) {
    if (["waterDiversion", "sealedAllocation"].includes(String(clueId))) setup.Clandestine.discoverNetwork("pressDiversion", `myceliumClue:${clueId}`, null);
};

setup.Clandestine.recordInfirmaryLeak = function (person) {
    setup.Clandestine.discoverNetwork("infirmaryLeak", "missingDose", person || null);
};

/* Providers keep the generic conversation dispatcher unaware of drugs. */
setup.ConversationProviders.register({
    id: "drugTrade",
    priority: 85,
    openingAddon(person) {
        return setup.Clandestine.conversationDisclosure(person);
    },
    actionGroups(person) {
        return setup.Clandestine.conversationActionGroups(person);
    },
    mode(person, result) {
        if (result.mode === "drugTrade") {
            const tradeActions = setup.Clandestine.tradeActions(person);
            return {
                groups: [{
                    headingKey: "drugs.conversation.category",
                    actions: tradeActions.map(action => ({
                        id: `drugTrade:${action.id}`,
                        labelKey: action.labelKey,
                        variables: action.variables,
                        cssClass: action.id === "leave" ? "is-cancel" : "is-gift"
                    })),
                    emptyKey: tradeActions.length ? null : "drugs.trade.soldOut"
                }]
            };
        }
        if (result.mode === "drugSaleOffer") {
            return {
                preemptActive: true,
                groups: [{
                    headingKey: "drugs.sale.category",
                    actions: [
                        { id: "drugTrade:sellAccept", labelKey: "drugs.sale.accept", variables: { price: result.sale && result.sale.price }, cssClass: "is-gift" },
                        { id: "drugTrade:sellBargain", labelKey: "drugs.sale.bargain", cssClass: "is-discussion" },
                        { id: "drugTrade:sellCancel", labelKey: "drugs.sale.cancel", cssClass: "is-cancel" }
                    ]
                }]
            };
        }
        if (result.mode === "drugSaleBlackmail") {
            return {
                preemptActive: true,
                groups: [{
                    headingKey: "drugs.sale.blackmailCategory",
                    actions: [
                        { id: "drugTrade:blackmailGive", labelKey: "drugs.sale.blackmailGive", cssClass: "is-hostile" },
                        { id: "drugTrade:blackmailRefuse", labelKey: "drugs.sale.blackmailRefuse", cssClass: "is-hostile" }
                    ]
                }]
            };
        }
        if (result.mode === "drugGiftReportThreat") {
            return {
                preemptActive: true,
                groups: [{
                    headingKey: "drugs.gift.confrontCategory",
                    actions: [
                        { id: "drugTrade:giftThreatIntimidate", labelKey: "drugs.gift.intimidate", cssClass: "is-hostile" },
                        { id: "drugTrade:giftThreatApologize", labelKey: "drugs.gift.apologize", cssClass: "is-discussion" },
                        { id: "drugTrade:giftThreatPlayDumb", labelKey: "drugs.gift.playDumb", cssClass: "is-devious" },
                        { id: "drugTrade:giftThreatFight", labelKey: "drugs.gift.fight", cssClass: "is-hostile" }
                    ]
                }]
            };
        }
        return null;
    },
    resolveAction(person, actionId, context) {
        const prefix = "drugTrade:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.Clandestine.resolveConversationAction(person, String(actionId).slice(prefix.length), context);
    }
});
