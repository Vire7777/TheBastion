"use strict";

/* SOUPIR: The Bastion — clandestine stock, pricing, credit and enforcement. */
setup.Clandestine = setup.Clandestine || {};
setup.Drugs = setup.Drugs || {};

/* v105: each dealer has an actual remaining lot from one irregular weekly
 * delivery. A day change never refills an exhausted dealer. These are small
 * sourced market shipments, NOT a claim that the central press production is
 * fully simulated. Press fences draw from their existing physical stock. */
setup.Clandestine.supplierShipment = function (person, networkId) {
    if (!person || !person.id || !setup.Clandestine.NETWORK_DEFINITIONS[networkId]) return null;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const currentWeek = Math.floor((day - 1) / 7);
    const dateForWeek = week => week <= 0 ? 1 : 1 + week * 7
        + (setup.Utils.stringHash(`${person.id}:${networkId}:${week}:shipment-arrival`) % 4);
    const week = day >= dateForWeek(currentWeek) ? currentWeek : Math.max(0, currentWeek - 1);
    const arrivalDay = dateForWeek(week);
    const state = setup.Clandestine.ensure();
    const personLots = state.supplierLots[person.id] || (state.supplierLots[person.id] = {});
    let shipment = personLots[networkId];
    if (!shipment || Number(shipment.arrivalDay) !== arrivalDay) {
        const pressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function"
            ? setup.EconomicPressure.score("drugs") : 0;
        const adjustment = pressure >= 3 ? -2 : pressure >= 2 ? -1 : pressure <= -1 ? 1 : 0;
        const base = 2 + (setup.Utils.stringHash(`${person.id}:${networkId}:${week}:shipment-units`) % 4);
        const quantity = Math.max(0, base + adjustment);
        // Carry unsold supply into the next shipment rather than making real
        // physical stock disappear at the week boundary. Inventory remains
        // finite and capped to prevent accumulation over long inactive runs.
        const carry = shipment ? Math.max(0, Math.min(8, Math.floor(Number(shipment.remaining) || 0))) : 0;
        const available = Math.min(12, quantity + carry);
        shipment = { week, arrivalDay, initial: available, remaining: available,
            origin: networkId === "pressDiversion" ? "press-route" : networkId === "infirmaryLeak"
                ? "medical-leak" : "network-delivery" };
        personLots[networkId] = shipment;
    }
    return shipment;
};

setup.Clandestine.pressFenceStock = function (person, networkId) {
    if (networkId !== "pressDiversion" || !setup.MyceliumWorks?.isFence?.(person)) return null;
    const fenceStock = setup.MyceliumWorks.currentFenceStock(person);
    return fenceStock?.items && typeof fenceStock.items === "object" ? fenceStock.items : null;
};

setup.Clandestine.baseAvailable = function (person, networkId) {
    if (!person?.id) return 0;
    const fenceStock = setup.Clandestine.pressFenceStock(person, networkId);
    if (fenceStock) return Math.max(0, Math.floor(Number(fenceStock.myceliumWater) || 0));
    const shipment = setup.Clandestine.supplierShipment(person, networkId);
    return shipment ? Math.max(0, Math.floor(Number(shipment.remaining) || 0)) : 0;
};

setup.Clandestine.qualityForSupplier = function (person, networkId) {
    const consigned = setup.UnderworldBusinessStreet?.consignedQuality(person, networkId);
    if (consigned) return setup.Drugs.normalizeQuality(consigned);
    const fence = networkId === "pressDiversion" && setup.MyceliumWorks?.isFence?.(person);
    const arrivalDay = fence ? setup.MyceliumWorks.activeFenceShipment(person, setup.WorldState.currentDay()).arrivalDay
        : (setup.Clandestine.supplierShipment(person, networkId)?.arrivalDay || 1);
    const roll = setup.Utils.stringHash(`${person.id}:${networkId}:${arrivalDay}:drug-quality`) % 100;
    if (networkId === "infirmaryLeak") return roll < 70 ? "clean" : "diluted";
    if (networkId === "pressDiversion") return roll < 18 ? "concentrated" : roll < 72 ? "clean" : "diluted";
    if (networkId === "ritualCircle") return roll < 35 ? "concentrated" : "clean";
    if (networkId === "officialProtection") return roll < 55 ? "clean" : "diluted";
    if (roll < 52) return "diluted";
    if (roll < 84) return "clean";
    return "concentrated";
};

setup.Clandestine.dailyStock = function (person, networkId) {
    const fenceStock = setup.Clandestine.pressFenceStock(person, networkId);
    if (fenceStock) return setup.Clandestine.baseAvailable(person, networkId);
    return setup.Clandestine.supplierShipment(person, networkId)?.initial || 0;
};

setup.Clandestine.supplierSalesRecord = function (person) {
    if (!person || !person.id) return null;
    const state = setup.Clandestine.ensure();
    const day = setup.WorldState.currentDay();
    const existing = state.supplierSales[person.id];
    if (!existing || Number(existing.day) !== day) {
        state.supplierSales[person.id] = { day, counts: {} };
    }
    const record = state.supplierSales[person.id];
    record.counts = record.counts && typeof record.counts === "object" ? record.counts : {};
    return record;
};

setup.Clandestine.soldToday = function (person, networkId) {
    const record = setup.Clandestine.supplierSalesRecord(person);
    return record ? Math.max(0, Math.floor(Number(record.counts[networkId]) || 0)) : 0;
};

setup.Clandestine.availableStock = function (person, networkId) {
    if(setup.UnderworldBusinessStreet?.dealerBlocked(person,networkId))return 0;
    return setup.Clandestine.baseAvailable(person, networkId)
        + (setup.UnderworldBusinessStreet?.consignedCount(person, networkId) || 0);
};

setup.Clandestine.recordSale = function (person, networkId) {
    const record = setup.Clandestine.supplierSalesRecord(person);
    if (!record) return 0;
    const fenceStock = setup.Clandestine.pressFenceStock(person, networkId);
    if (fenceStock && Number(fenceStock.myceliumWater) > 0) {
        fenceStock.myceliumWater = Math.max(0, Number(fenceStock.myceliumWater) - 1);
    } else if (setup.Clandestine.baseAvailable(person, networkId) > 0) {
        setup.Clandestine.supplierShipment(person, networkId).remaining -= 1;
    } else if (setup.UnderworldBusinessStreet?.consignedCount(person, networkId) > 0) {
        setup.UnderworldBusinessStreet.consumeConsigned(person, networkId);
    } else return 0;
    record.counts[networkId] = setup.Clandestine.soldToday(person, networkId) + 1;
    // A depleted physical lot is a private fact the dealer may later recount.
    // Neither the player nor the Gazette learns it from this stock operation.
    if (setup.DrugSocialVoices?.noteStockDepleted)
        setup.DrugSocialVoices.noteStockDepleted(person, networkId);
    return record.counts[networkId];
};

setup.Clandestine.relationMultiplier = function (person) {
    const key = setup.NPC && typeof setup.NPC.playerRelationKey === "function" ? setup.NPC.playerRelationKey(person) : "stranger";
    return ({ closeFriend: 0.78, friend: 0.86, friendly: 0.94, neutral: 1.08, acquaintance: 1.12, wary: 1.25, hostile: 1.42, enemy: 1.65, stranger: 1.22 })[key] || 1.12;
};

setup.Clandestine.price = function (person, networkId, qualityId) {
    const network = setup.Clandestine.network(networkId);
    const quality = setup.Drugs.quality(qualityId);
    const scarcity = 0.90 + ((setup.Utils.stringHash(`${person.id}:${networkId}:${setup.WorldState.currentDay()}:drug-price`) % 31) / 100);
    const debtMarkup = network && network.debt > 0 ? 1 + Math.min(0.35, network.debt / 80) : 1;
    const trustDiscount = network ? 1 - Math.max(0, network.trust) / 500 : 1;
    const policyMultiplier = setup.CouncilHouse && typeof setup.CouncilHouse.policyContrabandPriceMultiplier === "function"
        ? setup.CouncilHouse.policyContrabandPriceMultiplier()
        : 1;
    const worldMultiplier = setup.EconomicPressure && typeof setup.EconomicPressure.priceMultiplier === "function"
        ? setup.EconomicPressure.priceMultiplier("drugs", 0, { ignoreNewArrival: true })
        : 1;
    return Math.max(2, Math.ceil(quality.basePrice * scarcity * setup.Clandestine.relationMultiplier(person) * debtMarkup * trustDiscount * policyMultiplier * worldMultiplier * (1 - (setup.UnderworldCareer?.discount(networkId) || 0))));
};
setup.Extensions.extensible("Clandestine.price");

setup.Clandestine.canOfferCredit = function (person, networkId) {
    const network = setup.Clandestine.network(networkId);
    if (!network || network.debt >= 24) return false;
    const relation = setup.NPC.playerRelationKey(person);
    const profile = setup.Drugs.ensureNPCProfile(person);
    return ["friendly", "friend", "closeFriend"].includes(relation)
        || network.trust >= 12
        || Boolean(profile && (profile.hypocrisy || (profile.supplyNetworks || []).includes("officialProtection")));
};

setup.Clandestine.purchaseDose = function (person, options) {
    const settings = options || {};
    if (!person || !setup.Utils.isAdult(person) || !setup.Clandestine.isKnownSupplier(person)) return { text: setup.t("drugs.trade.denied") };
    const networkId = settings.networkId || setup.Clandestine.primaryNetwork(person);
    const network = setup.Clandestine.network(networkId);
    if (!network || !network.discovered) return { text: setup.t("drugs.trade.denied") };
    if (setup.Clandestine.availableStock(person, networkId) <= 0) return { text: setup.t("drugs.trade.soldOut"), mode: "drugTrade" };
    const qualityId = setup.Clandestine.qualityForSupplier(person, networkId);
    const price = setup.Clandestine.price(person, networkId, qualityId);
    const onCredit = Boolean(settings.credit);
    if (onCredit && !setup.Clandestine.canOfferCredit(person, networkId)) return { text: setup.t("drugs.trade.noCredit"), mode: "drugTrade" };
    if (!onCredit && !setup.Economy.canAfford(price)) return { text: setup.t("drugs.trade.noMoney", { price }), mode: "drugTrade" };
    if (!setup.Inventory || !setup.Inventory.canAdd(1)) return { text: setup.t("drugs.trade.noCapacity"), mode: "drugTrade" };
    if (!setup.Inventory.addItem("myceliumWaterFlask", { silent: true })) return { text: setup.t("drugs.trade.noCapacity"), mode: "drugTrade" };
    if (onCredit) network.debt += Math.ceil(price * 1.30);
    else {
        setup.Economy.pay(price);
        setup.Clandestine.creditSupplier(person, networkId, price);
    }
    const shipmentDay = setup.Clandestine.supplierShipment(person, networkId)?.arrivalDay || 1;
    const suspect = networkId === "streetDealers"
        && (setup.Utils.stringHash(`${person.id}:${networkId}:${shipmentDay}:drug-quality`) % 100) < 12;
    setup.Drugs.registerCarriedDose({ newlyAcquired: true, quality: qualityId, contaminated: suspect,
        sourceNetwork: networkId, sellerId: person.id });
    setup.Clandestine.recordSale(person, networkId);
    network.trust = setup.Utils.clamp(network.trust + 1, -100, 100);
    network.heat = setup.Utils.clamp(network.heat + (networkId === "lowerBar" ? 2 : 3), 0, 100);
    setup.Clandestine.ensure().purchases += 1;
    if (setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1 });
    const enforcement = setup.Clandestine.maybeEnforcement(networkId, person);
    if (enforcement.caught) return { text: setup.t("drugs.trade.caught", { price }), mode: "drugTrade" };
    return {
        text: setup.t(onCredit ? "drugs.trade.creditSuccess" : "drugs.trade.success", {
            price, quality: setup.t(`drugs.quality.${qualityId}`), debt: network.debt
        }),
        mode: "drugTrade"
    };
};

setup.Extensions.extensible("Clandestine.purchaseDose");

setup.Clandestine.repayDebt = function (networkId, amount) {
    const network = setup.Clandestine.network(networkId);
    if (!network || network.debt <= 0) return 0;
    const requested = Math.max(1, Math.floor(Number(amount) || network.debt));
    const paid = Math.min(requested, network.debt, setup.Economy.tokens());
    if (paid <= 0) return 0;
    setup.Economy.pay(paid);
    setup.Clandestine.creditSupplier(null, networkId, paid);
    network.debt -= paid;
    network.trust = setup.Utils.clamp(network.trust + Math.max(1, Math.floor(paid / 5)), -100, 100);
    return paid;
};

setup.Clandestine.maybeEnforcement = function (networkId, person) {
    const network = setup.Clandestine.network(networkId);
    if (!network) return { caught: false };
    const definition = setup.Clandestine.NETWORK_DEFINITIONS[networkId] || { tolerance: 30 };
    const state = setup.Clandestine.ensure();
    const protectedTrade = networkId === "officialProtection" || (person && setup.Drugs.ensureNPCProfile(person).hypocrisy);
    const enforcementDelta = setup.CouncilHouse && typeof setup.CouncilHouse.policyContrabandEnforcementDelta === "function"
        ? setup.CouncilHouse.policyContrabandEnforcementDelta()
        : 0;
    const playerHeat = Math.max(0, Number(state.playerHeat) || 0);
    const baseRisk = protectedTrade
        ? Math.max(0.5, 0.5 + playerHeat * 0.018)
        : Math.max(0.25, 2.8 + network.heat * 0.055 + playerHeat * 0.045 - definition.tolerance * 0.025 + enforcementDelta);
    const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function" ? setup.Difficulty.adverseChance(baseRisk, { minimum: 0, maximum: 20 }) : baseRisk;
    if (setup.Utils.randomInt(1, 100) > chance) return { caught: false };
    state.enforcementEncounters += 1;
    network.heat = setup.Utils.clamp(network.heat + 8, 0, 100);
    setup.Reputation.district.change(setup.WorldState.locationId(), -2, "drugEnforcement");
    setup.PlayerState.adjustStress(5);
    /* Selective enforcement generally confiscates the most recent dose rather than
       producing an instant prison state.  The Council needs the same supply and
       therefore keeps enforcement inconsistent rather than absolute. */
    // Confiscate the last removable flask, not the first one in the bag.
    // Inventory.removeAt is the single authority for removing both the
    // physical item and its matching carriedLots record. Never pop a second
    // lot here: other flasks may have different qualities or contamination.
    const inventory = setup.Inventory.ensureState().inventory;
    for (let index = inventory.length - 1; index >= 0; index -= 1) {
        if (inventory[index] !== "myceliumWaterFlask"
            || !setup.Inventory.canRemoveAt(index, { silent: true })) continue;
        setup.Inventory.removeAt(index, { silent: true });
        break;
    }
    return { caught: true };
};

setup.Clandestine.coolHeat = function (minutes) {
    const state = setup.WorldState.section("clandestineState", null);
    if (!state || !state.networks) return;
    const days = Math.max(0, Number(minutes) || 0) / 1440;
    Object.values(state.networks).forEach(network => {
        network.heat = Math.max(0, (Number(network.heat) || 0) - days * 4);
    });
    state.playerHeat = Math.max(0, (Number(state.playerHeat) || 0) - days * 5);
};
