"use strict";

/* SOUPIR: The Bastion — v0.3.94 drug reckoning.
 *
 * What the player's dealing brings to the door, and what dealers do to the player:
 *  - the partner or family of a client who collapsed or was bled dry comes to
 *    complain, demand a promise, or threaten to go to the guard;
 *  - someone who knows starts blackmailing the player, and comes back for more;
 *  - a denunciation brings the guard: heat, a search, confiscated flasks, a fine;
 *  - a dealer can sell a fake: the flask is sold as pure and only looks wrong
 *    hours later, when the player opens the inventory. The player can then go
 *    back and confront the dealer.
 * Reckonings are queued and open as forced contextual events once due, so they
 * never ambush the player in the middle of another scene.
 */
setup.DrugReckoning = setup.DrugReckoning || {};

(function () {
    const DR = setup.DrugReckoning;
    const DP = setup.DrugPredation;
    const clamp = (value, min, max) => setup.Utils.clamp(Number(value) || 0, min, max);
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const roll = chance => setup.Utils.randomInt(1, 100) <= chance;
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance) : chance;
    const person = id => (id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null);
    const nameOf = who => (who && setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(who) : (who && who.name) || setup.t("ui.unknown"));
    const tokens = () => setup.Economy.tokens();
    const skill = id => (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function"
        ? Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0 : 0);
    const alive = who => Boolean(who && who.alive !== false && setup.Utils.isAdult(who));

    DR.EVENT_ID = "drug_reckoning";
    DR.COOLDOWN_DAYS = 3;
    DR.APOLOGY_COST = 10;
    DR.PROMISE_DAYS = 14;
    DR.SCAM_REVEAL_MINUTES = 120;

    DR.state = function () {
        const state = DP.ensure();
        state.reckoning = state.reckoning && typeof state.reckoning === "object" ? state.reckoning : {};
        const r = state.reckoning;
        r.troubles = Array.isArray(r.troubles) ? r.troubles : [];
        r.lastTroubleDay = Number(r.lastTroubleDay) || 0;
        r.blackmailStage = Number(r.blackmailStage) || 0;
        r.searches = Number(r.searches) || 0;
        r.scams = r.scams && typeof r.scams === "object" ? r.scams : {};
        return r;
    };

    /* ---------- who comes knocking ---------- */

    DR.relativeOf = function (client) {
        if (!client) return null;
        const partner = person(client.partnerId);
        if (alive(partner)) return partner;
        const people = setup.NPC.ensurePopulation().filter(p => alive(p) && p.id !== client.id);
        const family = people.find(p => client.familyId && p.familyId === client.familyId);
        if (family) return family;
        return people.find(p => client.householdId && p.householdId === client.householdId) || null;
    };

    DR.witness = function () {
        const people = setup.NPC.ensurePopulation().filter(p => alive(p) && !DP.ensure().clients[p.id]);
        if (!people.length) return null;
        return people[setup.Utils.stringHash(`${day()}:drug-witness`) % people.length];
    };

    DR.addTrouble = function (kind, personId, extra) {
        const r = DR.state();
        if (!personId || r.troubles.some(t => t.personId === personId && t.kind === kind)) return null;
        const trouble = Object.assign({ kind, personId, dueDay: day() + setup.Utils.randomInt(0, 1), createdDay: day() }, extra || {});
        r.troubles.push(trouble);
        return trouble;
    };

    DR.dueIndex = function () {
        return DR.state().troubles.findIndex(t => Number(t.dueDay) <= day() && alive(person(t.personId)));
    };

    /* ---------- daily generation ---------- */

    DR.daily = function () {
        const r = DR.state();
        r.troubles = r.troubles.filter(t => alive(person(t.personId)) && day() - Number(t.dueDay) < 8);
        const state = DP.ensure();
        // Broken promises go straight to the guard.
        Object.keys(state.clients).forEach(id => {
            const client = state.clients[id];
            if (client.promisedUntil && client.lastSaleDay > client.promisedOn && client.lastSaleDay <= client.promisedUntil && !client.promiseBroken) {
                client.promiseBroken = true;
                DR.denounce(person(client.promiseBy), "brokenPromise");
            }
        });
        if (r.troubles.length || (r.lastTroubleDay && day() - r.lastTroubleDay < DR.COOLDOWN_DAYS)) return;
        // A client who collapsed: the family comes the next day.
        for (const id of Object.keys(state.clients)) {
            const client = state.clients[id];
            const who = person(id);
            if (!alive(who)) continue;
            const collapses = Number(client.collapses) || 0;
            if (collapses > (Number(client.collapsesSeen) || 0)) {
                client.collapsesSeen = collapses;
                const relative = DR.relativeOf(who);
                if (relative && DR.addTrouble("relative", relative.id, { clientId: id, cause: "collapse" })) return;
            }
        }
        // A client bled dry: someone close notices.
        for (const id of Object.keys(state.clients)) {
            const client = state.clients[id];
            const who = person(id);
            if (!alive(who) || client.exploited < 3 || client.resentment < 30 || client.relativeCame) continue;
            if (!roll(adverse(10))) continue;
            const relative = DR.relativeOf(who);
            if (relative && DR.addTrouble("relative", relative.id, { clientId: id, cause: "ruined" })) {
                client.relativeCame = true;
                return;
            }
        }
        // Blackmail: someone knows what the player does to people.
        const cruelty = Number(state.cruelty) || 0;
        if (cruelty >= 4 && roll(adverse(Math.min(12, 2 + Math.floor(cruelty / 4))))) {
            const victimId = Object.keys(state.clients).find(id => state.clients[id].intimate > 0 || state.clients[id].exploited >= 2);
            const blackmailer = (victimId && DR.relativeOf(person(victimId))) || DR.witness();
            if (blackmailer) DR.addTrouble("blackmail", blackmailer.id, { clientId: victimId || null, demand: DR.blackmailDemand() });
        }
    };

    DR.blackmailDemand = () => 12 + DR.state().blackmailStage * 8;

    /* ---------- consequences ---------- */

    /* The guard comes: a search, flasks taken, a fine, a name on a list. */
    DR.denounce = function (who, reason) {
        const r = DR.state();
        const clandestine = setup.Clandestine.ensure();
        clandestine.denunciations += 1;
        clandestine.playerHeat = clamp(clandestine.playerHeat + 15, 0, 100);
        if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-2, "drugDenounced");
        r.searches += 1;
        let seized = 0;
        while (seized < 2 && setup.Drugs.inventoryDoseCount() > 0) {
            if (!setup.Drugs.takeInventoryDose(setup.Drugs.inventoryDoseCount() - 1)) break;
            seized += 1;
        }
        const fine = Math.min(tokens(), 10);
        if (fine > 0) setup.Economy.pay(fine);
        if (who) setup.Reputation.individual.change(who, { familiarity: 2, trust: -8, resentment: 4 });
        DP.ensure().notices.push({ kind: "searched", day: day(), name: nameOf(who) });
        return { seized, fine, reason: reason || "denounced" };
    };

    DR.resolve = function (who, action, difficulty, skills) {
        return setup.InteractionResolution.resolve(who, {
            action, context: "social", difficulty, baseModifier: 0, includeRelation: true, includeAppearance: false,
            skills, randomRange: 8, threshold: 0, slope: 1.4
        });
    };

    DR.choices = function (trouble) {
        if (trouble.kind === "relative") return ["apologize", "promise", "deny", "threaten", "fight"];
        return ["pay", "refuse", "threaten", "fight"];
    };

    DR.disabled = function (trouble, choice) {
        if (choice === "apologize") return tokens() < DR.APOLOGY_COST;
        if (choice === "pay") return tokens() < Number(trouble.demand);
        return false;
    };

    /* Returns { key, tone, values }. Fights are handled apart. */
    DR.answer = function (trouble, choice) {
        const r = DR.state();
        const who = person(trouble.personId);
        const client = trouble.clientId ? DP.client(person(trouble.clientId), false) : null;
        const values = { name: nameOf(who), client: nameOf(person(trouble.clientId)), demand: Number(trouble.demand) || 0, cost: DR.APOLOGY_COST };
        r.troubles = r.troubles.filter(t => t !== trouble);
        r.lastTroubleDay = day();
        const base = `drugs.reckoning.${trouble.kind}`;
        if (choice === "apologize") {
            setup.Economy.pay(DR.APOLOGY_COST);
            if (client) client.resentment = clamp(client.resentment - 15, 0, 100);
            setup.Reputation.individual.change(who, { familiarity: 2, trust: 2, resentment: -4 });
            return { key: `${base}.apologized`, tone: "neutral", values };
        }
        if (choice === "promise") {
            if (client) Object.assign(client, { promisedOn: day(), promisedUntil: day() + DR.PROMISE_DAYS, promiseBy: who.id, promiseBroken: false });
            return { key: `${base}.promised`, tone: "neutral", values: Object.assign({ days: DR.PROMISE_DAYS }, values) };
        }
        if (choice === "deny") {
            const result = DR.resolve(who, "drugDenyHarm", 20, { deception: 6, composure: 4 });
            if (result.success) return { key: `${base}.denied`, tone: "neutral", values };
            DR.denounce(who, "denied");
            return { key: `${base}.deniedFailed`, tone: "bad", values };
        }
        if (choice === "pay") {
            setup.Economy.pay(Number(trouble.demand) || 0);
            r.blackmailStage += 1;
            // Paying proves there is more to take.
            if (roll(adverse(65))) r.troubles.push({ kind: "blackmail", personId: who.id, clientId: trouble.clientId || null,
                demand: DR.blackmailDemand(), dueDay: day() + setup.Utils.randomInt(4, 7), createdDay: day() });
            return { key: `${base}.paid`, tone: "bad", values };
        }
        if (choice === "refuse") {
            if (roll(adverse(60))) {
                DR.denounce(who, "blackmailRefused");
                return { key: `${base}.refusedDenounced`, tone: "bad", values };
            }
            return { key: `${base}.refusedBluff`, tone: "neutral", values };
        }
        if (choice === "threaten") {
            DP.ensure().cruelty += 1;
            const result = DR.resolve(who, "drugThreatenWitness", trouble.kind === "blackmail" ? 24 : 22, { intimidation: 6, composure: 3 });
            if (result.success) {
                setup.Reputation.individual.change(who, { fear: 12, affinity: -10, resentment: 10 });
                if (trouble.kind === "blackmail") r.blackmailStage = 0;
                return { key: `${base}.threatened`, tone: "neutral", values };
            }
            DR.denounce(who, "threatFailed");
            return { key: `${base}.threatFailed`, tone: "bad", values };
        }
        return { key: `${base}.denied`, tone: "neutral", values };
    };

    DR.fightOutcome = function (trouble, won) {
        const who = person(trouble.personId);
        const values = { name: nameOf(who), client: nameOf(person(trouble.clientId)) };
        const state = DP.ensure();
        state.cruelty += 2;
        setup.Reputation.individual.change(who, { familiarity: 3, affinity: -15, trust: -10, fear: won ? 12 : 0, resentment: 15 });
        if (won) {
            if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-1, "drugWitnessBeaten");
            if (trouble.kind === "blackmail") DR.state().blackmailStage = 0;
            return { key: "drugs.reckoning.fight.won", tone: "neutral", values };
        }
        if (setup.Survival && typeof setup.Survival.addInjury === "function") {
            setup.Survival.addInjury("bruise", setup.Utils.randomInt(12, 24), { source: "drugReckoning", bodyPart: setup.Utils.pick(["torso", "head", "arms"]) });
        }
        DR.denounce(who, "fightLost");
        return { key: "drugs.reckoning.fight.lost", tone: "bad", values };
    };

    /* ---------- the forced contextual event ---------- */

    DR.showResult = function (instance, outcome) {
        setup.ContextEvents.showResult(instance, {
            title: setup.t("drugs.reckoning.resultTitle"),
            text: setup.t(outcome.key, outcome.values),
            outcome: outcome.key.split(".").pop(),
            tone: outcome.tone
        });
    };

    setup.ContextEvents.register({
        id: DR.EVENT_ID,
        family: "drug_reckoning",
        difficultyTone: "bad",
        repeatPolicy: "repeatable",
        weight: 1,
        ignoreRecencyPenalties: true,
        isEligible() { return DR.dueIndex() >= 0; },
        forceTrigger() { return DR.dueIndex() >= 0; },
        createInstance() {
            const index = DR.dueIndex();
            const trouble = DR.state().troubles[index];
            return trouble ? { actorIds: [trouble.personId], troubleCreatedDay: trouble.createdDay, troubleKind: trouble.kind } : null;
        },
        open(instance) {
            const trouble = DR.state().troubles.find(t => t.personId === instance.actorIds[0] && t.kind === instance.troubleKind);
            const who = trouble ? person(trouble.personId) : null;
            if (!trouble || !alive(who)) {
                setup.ContextEvents.finish(instance, "gone", {});
                return false;
            }
            const values = { name: nameOf(who), client: nameOf(person(trouble.clientId)), demand: Number(trouble.demand) || 0, cost: DR.APOLOGY_COST };
            const lead = trouble.kind === "relative" ? `drugs.reckoning.relative.lead.${trouble.cause || "ruined"}` : `drugs.reckoning.blackmail.lead${DR.state().blackmailStage > 0 ? "Again" : ""}`;
            setup.ContextEvents.openScene(setup.t(`drugs.reckoning.${trouble.kind}.title`), content => {
                setup.ContextEvents.paragraph(content, setup.t(lead, values), "context-event-lead");
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                DR.choices(trouble).forEach(choice => setup.ContextEvents.addButton(actions,
                    setup.t(`drugs.reckoning.${trouble.kind}.${choice}`, values),
                    () => {
                        if (choice !== "fight") return DR.showResult(instance, DR.answer(trouble, choice));
                        const r = DR.state();
                        r.troubles = r.troubles.filter(t => t !== trouble);
                        r.lastTroubleDay = day();
                        if (!setup.FightMinigame || typeof setup.FightMinigame.start !== "function") return DR.showResult(instance, DR.fightOutcome(trouble, false));
                        setup.ContextEvents.setResolving(true);
                        setup.FightMinigame.start({ opponent: who, opponents: [who], context: "drugReckoning", stakes: "escape", maxExchanges: 6,
                            onFinish: result => {
                                setup.ContextEvents.setResolving(false);
                                DR.showResult(instance, DR.fightOutcome(trouble, Boolean(result && result.outcome === "win")));
                            } });
                        return true;
                    },
                    { className: ["fight", "threaten", "refuse"].includes(choice) ? "is-danger" : "", disabled: DR.disabled(trouble, choice) }));
                content.appendChild(actions);
            }, "drug-reckoning-event");
            return true;
        }
    });

    /* ---------- fake drugs ---------- */

    DR.scamChance = function (dealer) {
        let chance = 5;
        if (DP.darkDealer(dealer)) chance += 8;
        if (DP.playerHooked()) chance += 6;
        const network = setup.Clandestine.network(setup.Clandestine.primaryNetwork(dealer));
        if (network && network.trust < 10) chance += 4;
        chance -= skill("appraisal") * 2 + skill("pharmacology") * 2;
        return clamp(adverse(chance), 1, 40);
    };

    DR.markScam = function (lot, dealer) {
        if (!lot) return false;
        const claimed = setup.Drugs.normalizeQuality(lot.quality);
        lot.scam = { claimed, dealerId: dealer.id, minute: setup.WorldState.absoluteMinute(), revealed: false, confronted: false };
        lot.quality = "diluted";
        lot.contaminated = true;
        return true;
    };

    const basePurchase = setup.Extensions.current("Clandestine.purchaseDose");
    setup.Extensions.wrap("Clandestine.purchaseDose", "drugs.reckoning", function (dealer, options) {
        const before = setup.Drugs.inventoryDoseCount();
        const result = basePurchase.call(this, dealer, options);
        const after = setup.Drugs.inventoryDoseCount();
        if (after > before && dealer && roll(DR.scamChance(dealer))) {
            const state = setup.Drugs.ensure();
            setup.Drugs.syncCarriedLots(state);
            DR.markScam(state.carriedLots[after - 1], dealer);
        }
        return result;
    });

    /* The inventory shows what the dealer claimed, until it looks wrong. */
    DR.lotRevealed = function (lot) {
        if (!lot || !lot.scam) return true;
        if (!lot.scam.revealed && setup.WorldState.absoluteMinute() - Number(lot.scam.minute) >= DR.SCAM_REVEAL_MINUTES) {
            lot.scam.revealed = true;
            const r = DR.state();
            r.scams[lot.scam.dealerId] = (Number(r.scams[lot.scam.dealerId]) || 0) + 1;
        }
        return lot.scam.revealed;
    };

    setup.Drugs.displayedQuality = function (lot) {
        if (lot && lot.scam && !DR.lotRevealed(lot)) return lot.scam.claimed;
        return lot ? lot.quality : "diluted";
    };

    setup.Drugs.inventoryLotNote = function (lot) {
        if (!lot || !lot.scam || !DR.lotRevealed(lot)) return null;
        return setup.t("drugs.reckoning.scam.note", { claimed: setup.t(`drugs.quality.${lot.scam.claimed}`),
            dealer: nameOf(person(lot.scam.dealerId)) });
    };

    /* Going back to the dealer who sold the fake. */
    DR.unconfrontedScam = function (dealer) {
        if (!dealer) return null;
        return (setup.Drugs.ensure().carriedLots || []).find(lot => lot && lot.scam && lot.scam.dealerId === dealer.id
            && DR.lotRevealed(lot) && !lot.scam.confronted) || null;
    };

    DR.confront = function (dealer, intimidate) {
        const lot = DR.unconfrontedScam(dealer);
        const values = { name: nameOf(dealer) };
        if (!lot) return { text: setup.t("drugs.reckoning.scam.nothing", values) };
        lot.scam.confronted = true;
        const network = setup.Clandestine.network(setup.Clandestine.primaryNetwork(dealer));
        const refund = Math.max(4, setup.Drugs.quality(lot.scam.claimed).basePrice);
        const result = intimidate
            ? DR.resolve(dealer, "drugScamThreat", 24, { intimidation: 6, composure: 3 })
            : DR.resolve(dealer, "drugScamComplaint", 20, { persuasion: 5, appraisal: 4 });
        if (result.outcome === "exceptional" || result.success) {
            setup.Economy.credit(refund);
            if (intimidate) setup.Reputation.individual.change(dealer, { fear: 8, resentment: 8, affinity: -6 });
            return { text: setup.t(intimidate ? "drugs.reckoning.scam.threatRefund" : "drugs.reckoning.scam.refund", Object.assign({ refund }, values)) };
        }
        if (result.outcome === "catastrophe" || intimidate) {
            if (network) network.trust = clamp(network.trust - 10, -100, 100);
            setup.Reputation.individual.change(dealer, { resentment: 10, affinity: -8 });
            return { text: setup.t("drugs.reckoning.scam.laughed", values) };
        }
        return { text: setup.t("drugs.reckoning.scam.shrug", values) };
    };

    setup.ConversationProviders.register({
        id: "drugReckoning",
        priority: 83,
        actionGroups(who) {
            if (!DR.unconfrontedScam(who)) return [];
            return [{ headingKey: "drugs.reckoning.scam.category", actions: [
                { id: "drugReckoning:complain", labelKey: "drugs.reckoning.scam.complain", cssClass: "is-discussion" },
                { id: "drugReckoning:threaten", labelKey: "drugs.reckoning.scam.threaten", cssClass: "is-hostile" }
            ] }];
        },
        resolveAction(who, actionId) {
            const action = String(actionId || "");
            if (action === "drugReckoning:complain") return DR.confront(who, false);
            if (action === "drugReckoning:threaten") return DR.confront(who, true);
            return undefined;
        }
    });

    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
        setup.WorldTimeHooks.register("drugReckoning", () => {
            const r = DR.state();
            if (Number(r.lastDailyDay) === day()) return;
            r.lastDailyDay = day();
            DR.daily();
        }, 82);
    }

    /* v0.4.0: the people who came to settle accounts remember how it went. */
    DR.MEMORY = Object.freeze({ apologized: "respect", denied: "grudge", deniedFailed: "grudge",
        paid: "leverage", threatened: "grudge", threatFailed: "grudge" });
    const answerBeforeMemory = DR.answer;
    DR.answer = function (trouble, choice) {
        const who = trouble && person(trouble.personId);
        const outcome = answerBeforeMemory.apply(this, arguments);
        const kind = outcome && DR.MEMORY[String(outcome.key || "").split(".").pop()];
        if (kind && who && setup.WorldMemory) setup.WorldMemory.deed({
            scene: trouble.kind === "blackmail" ? "drugBlackmail" : "drugHarm", kind, people: [who] });
        return outcome;
    };
    const fightBeforeMemory = DR.fightOutcome;
    DR.fightOutcome = function (trouble, won) {
        const who = trouble && person(trouble.personId);
        const outcome = fightBeforeMemory.apply(this, arguments);
        if (who && setup.WorldMemory) setup.WorldMemory.deed({
            scene: trouble.kind === "blackmail" ? "drugBlackmail" : "drugHarm", kind: "grudge", people: [who], witnesses: 1 });
        return outcome;
    };
    const confrontBeforeMemory = DR.confront;
    DR.confront = function (dealer, intimidate) {
        const before = DR.unconfrontedScam(dealer);
        const outcome = confrontBeforeMemory.apply(this, arguments);
        if (intimidate && before && dealer && setup.WorldMemory) setup.WorldMemory.deed({ scene: "drugScam", kind: "grudge", people: [dealer] });
        return outcome;
    };
}());
