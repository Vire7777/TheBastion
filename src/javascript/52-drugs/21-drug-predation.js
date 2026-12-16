"use strict";

/* SOUPIR: The Bastion — v0.3.94 drug predation.
 *
 * Both directions of the same hook:
 *  - dealers who know the player is hooked raise their prices and ask for
 *    favours instead of money (carrying a package, hiding a stash, roughing up
 *    a debtor, or the dealer's own bed); every accepted favour tells them the
 *    player will say yes again;
 *  - a player who deals can keep a book of hooked clients and use their need:
 *    squeeze them, sell on credit and collect with threats, cut the doses,
 *    and demand favours, a good word at work or sex instead of money.
 *    Exploited clients resent it, may collapse from cut doses, denounce the
 *    player or come back for revenge.
 * Sexual favours are never described: the scene cuts to its cost.
 */
setup.DrugPredation = setup.DrugPredation || {};

(function () {
    const DP = setup.DrugPredation;
    const clamp = (value, min, max) => setup.Utils.clamp(Number(value) || 0, min, max);
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const roll = chance => setup.Utils.randomInt(1, 100) <= chance;
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance) : chance;
    const nameOf = person => (person && setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person) : (person && person.name) || setup.t("ui.unknown"));
    const person = id => (id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null);
    const relation = (who, delta) => {
        if (!who) return;
        if (setup.Reputation && setup.Reputation.individual) setup.Reputation.individual.change(who, delta);
    };
    const DARK_TRAITS = ["greedy", "opportunistic", "manipulative", "secretive", "selfish", "cruel"];

    DP.HOOKED_DEPENDENCE = 35;
    DP.FAVOUR_KINDS = Object.freeze(["courier", "stash", "collect", "intimate"]);
    DP.CUT_OVERDOSE_CHANCE = 9;
    DP.WHOLESALE_DISCOUNT = 0.4;
    DP.RESELLER_SALES = 4;
    DP.CREDIT_PER_DOSE = 18;
    DP.USURY_EVERY_DAYS = 3;
    DP.USURY_RATE = 0.15;
    DP.SQUEEZE_CAP = 30;

    DP.isReseller = () => (Number(setup.Clandestine.ensure().playerSales) || 0) >= DP.RESELLER_SALES;

    DP.defaultState = function () {
        return { owned: 0, favoursGiven: 0, lastOfferDay: {}, stash: null, clients: {}, cruelty: 0, cutDoses: 0, lastDay: 0, notices: [] };
    };

    DP.ensure = function () {
        const state = setup.WorldState.section("drugPredationState", DP.defaultState());
        setup.Utils.ensureDefaults(state, DP.defaultState());
        state.clients = state.clients && typeof state.clients === "object" ? state.clients : {};
        state.lastOfferDay = state.lastOfferDay && typeof state.lastOfferDay === "object" ? state.lastOfferDay : {};
        state.notices = Array.isArray(state.notices) ? state.notices : [];
        return state;
    };

    /* ---------------------------------------------------------------
     * 1. The hooked player: dealers know, and use it.
     * --------------------------------------------------------------- */

    DP.playerRecord = () => setup.Drugs.substanceState();
    DP.playerDependence = () => clamp(DP.playerRecord().dependence, 0, 100);
    DP.playerInWithdrawal = () => Boolean(setup.Drugs.withdrawalActive(DP.playerRecord()));
    DP.playerHooked = () => DP.playerDependence() >= DP.HOOKED_DEPENDENCE || DP.playerInWithdrawal();

    DP.darkDealer = function (dealer) {
        const traits = Array.isArray(dealer && dealer.traits) ? dealer.traits : [];
        return traits.some(trait => DARK_TRAITS.includes(trait));
    };

    /* How much more a dealer asks of someone he knows cannot say no. */
    DP.hookMarkup = function (dealer) {
        if (!DP.playerHooked()) return 0;
        const dependence = DP.playerDependence();
        let markup = clamp((dependence - 30) / 100, 0, 0.55);
        if (DP.playerInWithdrawal()) markup += 0.2;
        if (DP.darkDealer(dealer)) markup += 0.15;
        markup += Math.min(0.3, DP.ensure().owned * 0.05);
        return clamp(markup, 0, 1.1);
    };

    const basePrice = setup.Extensions.current("Clandestine.price");
    setup.Extensions.wrap("Clandestine.price", "drugs.predation", function (dealer, networkId, qualityId) {
        const price = basePrice.call(this, dealer, networkId, qualityId);
        const markup = DP.hookMarkup(dealer);
        if (markup > 0) return Math.ceil(price * (1 + markup));
        // A sober reseller buys at the wholesale price. A hooked one never does.
        if (DP.isReseller()) return Math.max(1, Math.floor(price * (1 - DP.WHOLESALE_DISCOUNT)));
        return price;
    });

    /* A dealer offers a favour instead of money at most once a day. */
    DP.canAskDealerFavour = function (dealer) {
        if (!dealer || !setup.Utils.isAdult(dealer) || !setup.Clandestine.isKnownSupplier(dealer)) return false;
        if (!DP.playerHooked()) return false;
        const networkId = setup.Clandestine.primaryNetwork(dealer);
        if (setup.Clandestine.availableStock(dealer, networkId) <= 0) return false;
        return Number(DP.ensure().lastOfferDay[dealer.id]) !== day();
    };

    DP.favourFor = function (dealer) {
        const state = DP.ensure();
        const pool = ["courier", "stash", "collect"];
        // The more the player has already given, the more personal the demands become.
        if (setup.Utils.isAdult(dealer) && (DP.darkDealer(dealer) || state.owned >= 2)) pool.push("intimate", "intimate");
        if (state.stash) pool.splice(pool.indexOf("stash"), 1);
        const index = setup.Utils.stringHash(`${dealer.id}:${day()}:${state.favoursGiven}:dealer-favour`) % pool.length;
        return pool[index];
    };

    DP.askDealerFavour = function (dealer) {
        if (!DP.canAskDealerFavour(dealer)) return { text: setup.t("drugs.predation.dealer.none", { name: nameOf(dealer) }) };
        const kind = DP.favourFor(dealer);
        DP.ensure().lastOfferDay[dealer.id] = day();
        return { text: setup.t(`drugs.predation.dealer.${kind}.ask`, { name: nameOf(dealer) }), mode: "drugPredationFavour", favour: { kind } };
    };

    /* The dose the dealer hands over once the favour is done. */
    DP.payFavourInDose = function (dealer) {
        const networkId = setup.Clandestine.primaryNetwork(dealer);
        if (!setup.Inventory.canAdd(1) || !setup.Inventory.addItem("myceliumWaterFlask", { silent: true })) return false;
        setup.Drugs.registerCarriedDose({ newlyAcquired: true, quality: setup.Clandestine.qualityForSupplier(dealer, networkId), contaminated: false,
            sourceNetwork: networkId, sellerId: dealer.id });
        setup.Clandestine.recordSale(dealer, networkId);
        return true;
    };

    DP.favourDone = function (dealer, kind) {
        const state = DP.ensure();
        state.owned = clamp(state.owned + 1, 0, 10);
        state.favoursGiven += 1;
        const network = setup.Clandestine.network(setup.Clandestine.primaryNetwork(dealer));
        if (network) network.trust = clamp(network.trust + 2, -100, 100);
        relation(dealer, { familiarity: 3, respect: -2 });
        DP.payFavourInDose(dealer);
        return state;
    };

    DP.acceptDealerFavour = function (dealer, kind) {
        const values = { name: nameOf(dealer) };
        if (!dealer) return { text: setup.t("drugs.predation.dealer.none", values) };
        const clandestine = setup.Clandestine.ensure();
        if (kind === "courier") {
            const result = setup.InteractionResolution.resolve(dealer, {
                action: "drugCourier", context: "physical", difficulty: 22, baseModifier: 0,
                includeRelation: false, includeAppearance: false, includeReputation: false,
                skills: { stealth: 5, streetwise: 4, composure: 3 }, randomRange: 8, threshold: 0, slope: 1.4
            });
            if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(60);
            if (result.success) {
                DP.favourDone(dealer, kind);
                clandestine.playerHeat = clamp(clandestine.playerHeat + 4, 0, 100);
                return { text: setup.t("drugs.predation.dealer.courier.done", values) };
            }
            // Caught with someone else's package: the guard takes it, the dealer wants it back.
            clandestine.playerHeat = clamp(clandestine.playerHeat + 18, 0, 100);
            const network = setup.Clandestine.network(setup.Clandestine.primaryNetwork(dealer));
            if (network) network.debt += 12;
            setup.Economy.pay(Math.min(setup.Economy.tokens(), 6));
            setup.PlayerState.adjustStress(10);
            if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-2, "drugCourierCaught");
            return { text: setup.t("drugs.predation.dealer.courier.caught", values) };
        }
        if (kind === "stash") {
            DP.ensure().stash = { dealerId: dealer.id, until: day() + setup.Utils.randomInt(3, 5) };
            DP.favourDone(dealer, kind);
            return { text: setup.t("drugs.predation.dealer.stash.done", values) };
        }
        if (kind === "collect") {
            const debtor = DP.debtorFor(dealer);
            if (!debtor || !setup.FightMinigame || typeof setup.FightMinigame.start !== "function") {
                DP.favourDone(dealer, kind);
                return { text: setup.t("drugs.predation.dealer.collect.done", Object.assign({ debtor: nameOf(debtor) }, values)) };
            }
            setup.FightMinigame.start({ opponent: debtor, opponents: [debtor], context: "drugCollection", stakes: "brawl", maxExchanges: 6,
                onFinish: fight => {
                    const won = Boolean(fight && fight.outcome === "win");
                    relation(debtor, { familiarity: 3, affinity: -15, trust: -10, fear: won ? 10 : 0, resentment: 15 });
                    DP.ensure().cruelty += 2;
                    if (won) DP.favourDone(dealer, kind);
                    const key = won ? "drugs.predation.dealer.collect.done" : "drugs.predation.dealer.collect.lost";
                    DP.showResult(setup.t(key, Object.assign({ debtor: nameOf(debtor) }, values)));
                } });
            return { text: setup.t("drugs.predation.dealer.collect.started", Object.assign({ debtor: nameOf(debtor) }, values)) };
        }
        if (kind === "intimate") {
            // Never described: only the cost remains.
            setup.PlayerState.adjustStress(16);
            DP.ensure().degraded = (Number(DP.ensure().degraded) || 0) + 1;
            DP.favourDone(dealer, kind);
            if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(60);
            return { text: setup.t("drugs.predation.dealer.intimate.done", values) };
        }
        return { text: setup.t("drugs.predation.dealer.none", values) };
    };

    DP.refuseDealerFavour = function (dealer) {
        relation(dealer, { familiarity: 1, respect: 2, affinity: -2 });
        return { text: setup.t("drugs.predation.dealer.refused", { name: nameOf(dealer) }) };
    };

    /* Someone in the dealer's orbit who owes and is weak enough to be beaten. */
    DP.debtorFor = function (dealer) {
        const candidates = setup.NPC.ensurePopulation().filter(p => p && p.alive !== false && setup.Utils.isAdult(p) && p.id !== dealer.id
            && setup.Drugs.ensureNPCProfile(p).eligible && Number(setup.Drugs.ensureNPCProfile(p).dependence) >= 40);
        if (!candidates.length) return null;
        return candidates[setup.Utils.stringHash(`${dealer.id}:${day()}:debtor`) % candidates.length];
    };

    DP.showResult = function (text) {
        if (setup.GameModal && typeof setup.GameModal.open === "function") {
            setup.GameModal.open(setup.t("drugs.predation.resultTitle"), content => {
                const lead = document.createElement("p"); lead.className = "central-modal-lead"; lead.textContent = text;
                content.appendChild(lead);
            }, "drug-predation-result-modal");
        }
        return text;
    };

    /* A stash at home is searched now and then; if found, the dealer still wants it back. */
    DP.dailyStash = function () {
        const state = DP.ensure();
        if (!state.stash) return;
        if (roll(adverse(7))) {
            const dealer = person(state.stash.dealerId);
            const network = dealer ? setup.Clandestine.network(setup.Clandestine.primaryNetwork(dealer)) : null;
            if (network) network.debt += 20;
            setup.Economy.pay(Math.min(setup.Economy.tokens(), 15));
            const clandestine = setup.Clandestine.ensure();
            clandestine.playerHeat = clamp(clandestine.playerHeat + 20, 0, 100);
            if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-3, "drugStashFound");
            state.notices.push({ kind: "stashFound", day: day(), name: nameOf(dealer) });
            state.stash = null;
            return;
        }
        if (day() >= Number(state.stash.until)) state.stash = null;
    };

    /* ---------------------------------------------------------------
     * 2. The player deals: a book of hooked clients.
     * --------------------------------------------------------------- */

    DP.client = function (who, create) {
        const state = DP.ensure();
        if (!who) return null;
        if (!state.clients[who.id] && create) {
            state.clients[who.id] = { sales: 0, credit: 0, exploited: 0, resentment: 0, lastSaleDay: 0, lastExploitDay: 0, collapses: 0, intimate: 0 };
        }
        return state.clients[who.id] || null;
    };

    DP.noteSale = function (who, lot) {
        const client = DP.client(who, true);
        client.sales += 1;
        client.lastSaleDay = day();
        if (lot && lot.cut) DP.maybeCutCollapse(who, client);
    };

    // Every sale the player makes goes into the book.
    const baseCompleteSale = setup.Extensions.current("Clandestine.completePlayerSale");
    setup.Extensions.wrap("Clandestine.completePlayerSale", "drugs.predation", function (who, price) {
        const lot = DP.peekPlayerLot();
        const before = setup.Drugs.inventoryDoseCount();
        const result = baseCompleteSale.call(this, who, price);
        if (setup.Drugs.inventoryDoseCount() < before) DP.noteSale(who, lot);
        return result;
    });
    const baseGive = setup.Extensions.current("Clandestine.giveDoseToNPC");
    setup.Extensions.wrap("Clandestine.giveDoseToNPC", "drugs.predation", function (who, sell) {
        const lot = DP.peekPlayerLot();
        const before = setup.Drugs.inventoryDoseCount();
        const result = baseGive.call(this, who, sell);
        if (sell && setup.Drugs.inventoryDoseCount() < before) DP.noteSale(who, lot);
        return result;
    });

    DP.peekPlayerLot = function () {
        const state = setup.Drugs.ensure();
        setup.Drugs.syncCarriedLots(state);
        return Array.isArray(state.carriedLots) && state.carriedLots.length ? state.carriedLots[0] : null;
    };

    /* A hooked client the player can lean on: in need, and carrying is the player. */
    DP.clientNeed = function (who) {
        const profile = setup.Drugs.ensureNPCProfile(who);
        if (!profile || !profile.eligible || !setup.Utils.isAdult(who)) return 0;
        return Number(setup.Drugs.npcCraving(who)) || 0;
    };

    DP.canExploit = function (who) {
        if (!who || who.alive === false || !setup.Utils.isAdult(who) || setup.Drugs.inventoryDoseCount() < 1) return false;
        const profile = setup.Drugs.ensureNPCProfile(who);
        if (!profile || !profile.eligible || Number(profile.dependence) < 40) return false;
        const client = DP.client(who, false);
        if (client && Number(client.lastExploitDay) === day()) return false;
        return setup.Drugs.isDesperateNPC(who) || (client && client.sales >= 2 && DP.clientNeed(who) >= 60);
    };

    DP.isPlayerSupervisor = function (who) {
        const active = setup.Careers && typeof setup.Careers.active === "function" ? setup.Careers.active() : null;
        return Boolean(active && DP.findCareerBySupervisor(active, who.id, 0));
    };

    DP.findCareerBySupervisor = function (node, personId, depth) {
        if (!node || typeof node !== "object" || depth > 4) return null;
        if (node.supervisorId === personId) return node;
        for (const key of Object.keys(node)) {
            if (key === "provider") continue;
            const value = node[key];
            if (value && typeof value === "object") {
                const found = DP.findCareerBySupervisor(value, personId, depth + 1);
                if (found) return found;
            }
        }
        return null;
    };

    DP.exploitChoices = function (who) {
        const choices = ["squeeze", "credit", "favour", "intimate"];
        if (DP.isPlayerSupervisor(who)) choices.splice(2, 1, "goodWord");
        return choices;
    };

    DP.takeDose = function () {
        const lot = setup.Drugs.takeInventoryDose(0);
        return lot || null;
    };

    DP.handOver = function (who, lot, source) {
        setup.Drugs.receiveNPCDose(who, lot, source || "playerSale");
        const profile = setup.Drugs.ensureNPCProfile(who);
        profile.lastNeedDay = day();
        DP.noteSale(who, lot);
    };

    DP.exploited = function (who, client, resentment) {
        client.exploited += 1;
        client.lastExploitDay = day();
        client.resentment = clamp(client.resentment + resentment, 0, 100);
        DP.ensure().cruelty += 1;
        relation(who, { familiarity: 3, affinity: -Math.round(resentment / 2), trust: -4, fear: 4, resentment: Math.round(resentment / 2) });
        setup.Clandestine.ensure().playerSales += 1;
        if (setup.UnderworldCareer && typeof setup.UnderworldCareer.onDrugSale === "function") setup.UnderworldCareer.onDrugSale(who, 0);
    };

    DP.exploit = function (who, choice) {
        if (!DP.canExploit(who)) return { text: setup.t("drugs.predation.client.none", { name: nameOf(who) }) };
        const client = DP.client(who, true);
        const wallet = setup.NPCEconomy.profile(who);
        const values = { name: nameOf(who) };
        if (choice === "squeeze") {
            // Everything they have, and a little more than that.
            const owned = Math.max(0, Math.floor(Number(wallet.wallet) || 0));
            if (owned < 1) return { text: setup.t("drugs.predation.client.squeeze.empty", values) };
            const price = Math.min(owned, DP.SQUEEZE_CAP);
            const lot = DP.takeDose();
            if (!lot) return { text: setup.t("drugs.sale.noDose") };
            wallet.wallet -= price;
            setup.Economy.credit(price);
            DP.handOver(who, lot);
            DP.exploited(who, client, 12);
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugSqueezed", kind: "grudge", people: [who] });
            return { text: setup.t("drugs.predation.client.squeeze.done", Object.assign({ price }, values)) };
        }
        if (choice === "credit") {
            const lot = DP.takeDose();
            if (!lot) return { text: setup.t("drugs.sale.noDose") };
            client.credit += DP.CREDIT_PER_DOSE;
            client.creditSince = client.creditSince || day();
            DP.handOver(who, lot, "playerGift");
            DP.exploited(who, client, 4);
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugCredit", kind: "leverage", people: [who] });
            return { text: setup.t("drugs.predation.client.credit.done", Object.assign({ owed: client.credit }, values)) };
        }
        if (choice === "goodWord") {
            const career = DP.findCareerBySupervisor(setup.Careers.active(), who.id, 0);
            const lot = DP.takeDose();
            if (!lot) return { text: setup.t("drugs.sale.noDose") };
            DP.handOver(who, lot, "playerGift");
            if (career && typeof career.standing === "number") career.standing = clamp(career.standing + 10, -100, 100);
            relation(who, { trust: 6, fear: 6 });
            DP.exploited(who, client, 10);
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugGoodWord", kind: "leverage", people: [who] });
            return { text: setup.t("drugs.predation.client.goodWord.done", values) };
        }
        if (choice === "favour") {
            // They steal from their own work for the player.
            const lot = DP.takeDose();
            if (!lot) return { text: setup.t("drugs.sale.noDose") };
            const loot = setup.Utils.randomInt(8, 16);
            setup.Economy.credit(loot);
            DP.handOver(who, lot, "playerGift");
            DP.exploited(who, client, 10);
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugTheft", kind: "leverage", people: [who] });
            if (roll(adverse(20))) {
                who.jobLossRisk = (Number(who.jobLossRisk) || 0) + 1;
                relation(who, { resentment: 10 });
                return { text: setup.t("drugs.predation.client.favour.caught", Object.assign({ amount: loot }, values)) };
            }
            return { text: setup.t("drugs.predation.client.favour.done", Object.assign({ amount: loot }, values)) };
        }
        if (choice === "intimate") {
            const lot = DP.takeDose();
            if (!lot) return { text: setup.t("drugs.sale.noDose") };
            DP.handOver(who, lot, "playerGift");
            client.intimate += 1;
            DP.exploited(who, client, 30);
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugIntimate", kind: "grudge", people: [who] });
            DP.ensure().cruelty += 2;
            if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(45);
            return { text: setup.t("drugs.predation.client.intimate.done", values) };
        }
        return { text: setup.t("drugs.predation.client.none", values) };
    };

    /* Debts in the player's book. */
    DP.canCollect = function (who) {
        const client = DP.client(who, false);
        return Boolean(client && client.credit > 0 && who.alive !== false);
    };

    DP.collect = function (who, threaten) {
        const client = DP.client(who, false);
        if (!client || client.credit <= 0) return { text: setup.t("drugs.predation.client.collect.nothing", { name: nameOf(who) }) };
        const wallet = setup.NPCEconomy.profile(who);
        const values = { name: nameOf(who) };
        const available = Math.max(0, Math.floor(Number(wallet.wallet) || 0));
        if (!threaten) {
            const paid = Math.min(available, client.credit);
            if (paid <= 0) return { text: setup.t("drugs.predation.client.collect.empty", values) };
            wallet.wallet -= paid; client.credit -= paid; setup.Economy.credit(paid);
            return { text: setup.t("drugs.predation.client.collect.paid", Object.assign({ paid, owed: client.credit }, values)) };
        }
        const result = setup.InteractionResolution.resolve(who, {
            action: "drugCollectThreat", context: "social", difficulty: 20, baseModifier: 0,
            skills: { intimidation: 6, composure: 3 }, randomRange: 8, threshold: 0, slope: 1.4
        });
        client.resentment = clamp(client.resentment + 10, 0, 100);
        DP.ensure().cruelty += 1;
        if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugCollected", kind: "grudge", people: [who], witnesses: 1 });
        if (result.success) {
            // Fear finds money where there was none: they borrow, sell or steal it.
            const paid = Math.min(client.credit, Math.max(available, Math.ceil(client.credit * 0.6)));
            wallet.wallet = Math.max(0, available - paid);
            client.credit -= paid; setup.Economy.credit(paid);
            relation(who, { fear: 10, affinity: -8, resentment: 8 });
            return { text: setup.t("drugs.predation.client.collect.threatened", Object.assign({ paid, owed: client.credit }, values)) };
        }
        relation(who, { resentment: 12, trust: -6 });
        return { text: setup.t("drugs.predation.client.collect.defied", values) };
    };

    /* Cutting: one dose becomes two, weaker and dirtier. */
    DP.canCut = () => setup.Drugs.inventoryDoseCount() >= 1 && setup.Inventory.canAdd(1);

    DP.cutDose = function () {
        if (!DP.canCut()) return false;
        const lot = setup.Drugs.takeInventoryDose(0);
        if (!lot) return false;
        for (let i = 0; i < 2; i += 1) {
            if (!setup.Inventory.addItem("myceliumWaterFlask", { silent: true })) break;
            const added = setup.Drugs.registerCarriedDose({ newlyAcquired: true, quality: "diluted", contaminated: true,
                sourceNetwork: lot.sourceNetwork || null, sellerId: lot.sellerId || null });
            // Traced so that a client's collapse can be laid at the player's door.
            if (added) added.cut = true;
        }
        DP.ensure().cutDoses += 1;
        return true;
    };

    DP.maybeCutCollapse = function (who, client) {
        if (!roll(adverse(DP.CUT_OVERDOSE_CHANCE))) return false;
        client.collapses += 1;
        client.resentment = clamp(client.resentment + 25, 0, 100);
        const clandestine = setup.Clandestine.ensure();
        clandestine.playerHeat = clamp(clandestine.playerHeat + 12, 0, 100);
        if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(10, -3, "cutDoseCollapse");
        DP.ensure().notices.push({ kind: "collapse", day: day(), name: nameOf(who) });
        return true;
    };

    /* ---------------------------------------------------------------
     * 3. What comes back: denunciations, revenge, a name.
     * --------------------------------------------------------------- */

    DP.dailyConsequences = function () {
        const state = DP.ensure();
        Object.keys(state.clients).forEach(id => {
            const client = state.clients[id];
            const who = person(id);
            if (!who || who.alive === false) { delete state.clients[id]; return; }
            client.resentment = clamp(client.resentment - 1, 0, 100);
            // Usury: an unpaid debt swells every few days, and so does the hatred.
            if (client.credit > 0 && client.creditSince && (day() - client.creditSince) % DP.USURY_EVERY_DAYS === 0 && day() > client.creditSince) {
                client.credit = Math.ceil(client.credit * (1 + DP.USURY_RATE));
                client.resentment = clamp(client.resentment + 2, 0, 100);
            }
            if (client.credit <= 0) client.creditSince = 0;
            if (client.resentment < 40) return;
            const chance = adverse(Math.round(client.resentment / 10));
            if (!roll(chance)) return;
            const clandestine = setup.Clandestine.ensure();
            if (roll(50)) {
                clandestine.denunciations += 1;
                clandestine.playerHeat = clamp(clandestine.playerHeat + 15, 0, 100);
                if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-2, "drugClientDenounced");
                state.notices.push({ kind: "denounced", day: day(), name: nameOf(who) });
            } else {
                DP.ambush(who);
            }
            client.resentment = clamp(client.resentment - 30, 0, 100);
        });
        // A known predator's name travels.
        if (state.cruelty >= 10 && setup.Reputation && setup.Reputation.bastion && day() % 7 === 0) {
            setup.Reputation.bastion.change(-1, "drugPredatorName");
        }
        state.owned = clamp(state.owned - (DP.playerHooked() ? 0 : 0.2), 0, 10);
    };

    /* An exploited client waits for the player in an alley, with a friend if they have one. */
    DP.ambush = function (who) {
        const state = DP.ensure();
        const result = setup.InteractionResolution.resolve(who, {
            action: "drugRevengeAmbush", context: "physical", difficulty: 22, baseModifier: 0,
            includeRelation: false, includeAppearance: false, includeReputation: false,
            skills: { combat: 5, agility: 4, observation: 3 }, randomRange: 8, threshold: 0, slope: 1.4
        });
        if (result.success) {
            relation(who, { fear: 6, resentment: 6 });
            state.notices.push({ kind: "revengeWon", day: day(), name: nameOf(who) });
            return false;
        }
        setup.Economy.pay(Math.min(setup.Economy.tokens(), setup.Utils.randomInt(5, 15)));
        if (setup.Survival && typeof setup.Survival.addInjury === "function") {
            setup.Survival.addInjury("bruise", setup.Utils.randomInt(14, 26), { source: "drugRevenge", bodyPart: setup.Utils.pick(["torso", "head", "arms"]) });
        }
        setup.PlayerState.adjustStress(10);
        state.notices.push({ kind: "revengeLost", day: day(), name: nameOf(who) });
        return true;
    };

    DP.onTimeStep = function () {
        const state = DP.ensure();
        const today = day();
        if (Number(state.lastDay) === today) return;
        state.lastDay = today;
        DP.dailyStash();
        DP.dailyConsequences();
    };
    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
        setup.WorldTimeHooks.register("drugPredation", () => DP.onTimeStep(), 81);
    }

    DP.takeNotices = function () {
        const state = DP.ensure();
        const notices = state.notices.splice(0, state.notices.length);
        return notices.map(notice => setup.t(`drugs.predation.notice.${notice.kind}`, { name: notice.name || "" }));
    };

    /* ---------------------------------------------------------------
     * 4. Conversation entries.
     * --------------------------------------------------------------- */

    setup.ConversationProviders.register({
        id: "drugPredation",
        priority: 84,
        openingAddon() {
            const lines = DP.takeNotices();
            return lines.length ? lines.join(" ") : null;
        },
        actionGroups(who) {
            if (!who || !setup.Utils.isAdult(who)) return [];
            const groups = [];
            if (DP.canAskDealerFavour(who)) {
                groups.push({ headingKey: "drugs.predation.dealer.category", actions: [{ id: "drugPredation:askFavour", labelKey: "drugs.predation.dealer.ask", cssClass: "is-devious" }] });
            }
            const actions = [];
            if (DP.canExploit(who)) DP.exploitChoices(who).forEach(choice => actions.push({ id: `drugPredation:exploit:${choice}`, labelKey: `drugs.predation.client.${choice}.action`, cssClass: "is-hostile" }));
            if (DP.canCollect(who)) {
                const owed = DP.client(who, false).credit;
                actions.push({ id: "drugPredation:collect", labelKey: "drugs.predation.client.collect.action", variables: { owed }, cssClass: "is-discussion" });
                actions.push({ id: "drugPredation:collectThreat", labelKey: "drugs.predation.client.collect.threatAction", variables: { owed }, cssClass: "is-hostile" });
            }
            if (actions.length) groups.push({ headingKey: "drugs.predation.client.category", actions });
            if (setup.Drugs.inventoryDoseCount() > 0 && setup.Clandestine.ensure().playerSales >= 1 && DP.canCut()) {
                groups.push({ headingKey: "drugs.predation.cut.category", actions: [{ id: "drugPredation:cut", labelKey: "drugs.predation.cut.action", cssClass: "is-devious" }] });
            }
            return groups;
        },
        mode(who, result) {
            if (result.mode !== "drugPredationFavour") return null;
            const kind = result.favour && result.favour.kind;
            return {
                preemptActive: true,
                groups: [{
                    headingKey: "drugs.predation.dealer.category",
                    actions: [
                        { id: `drugPredation:favourAccept:${kind}`, labelKey: `drugs.predation.dealer.${kind}.accept`, cssClass: "is-devious" },
                        { id: "drugPredation:favourRefuse", labelKey: "drugs.predation.dealer.refuse", cssClass: "is-cancel" }
                    ]
                }]
            };
        },
        resolveAction(who, actionId) {
            const prefix = "drugPredation:";
            const action = String(actionId || "");
            if (!action.startsWith(prefix)) return undefined;
            const rest = action.slice(prefix.length);
            if (rest === "askFavour") return DP.askDealerFavour(who);
            if (rest.startsWith("favourAccept:")) return DP.acceptDealerFavour(who, rest.slice(13));
            if (rest === "favourRefuse") return DP.refuseDealerFavour(who);
            if (rest.startsWith("exploit:")) return DP.exploit(who, rest.slice(8));
            if (rest === "collect") return DP.collect(who, false);
            if (rest === "collectThreat") return DP.collect(who, true);
            if (rest === "cut") return { text: setup.t(DP.cutDose() ? "drugs.predation.cut.done" : "drugs.predation.cut.failed") };
            return undefined;
        }
    });
}());
