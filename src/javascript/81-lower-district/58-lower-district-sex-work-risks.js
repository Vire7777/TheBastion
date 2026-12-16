"use strict";

/*
 * SOUPIR: The Bastion — the price of street sex work (v0.3.94).
 *
 * Clients pay much more than before, and the work is much more dangerous:
 *  - more violent clients;
 *  - venereal diseases that can stop the work, be passed on, and bring
 *    clients back to complain (rightly or not);
 *  - partners of married clients who come to settle scores, sometimes about
 *    someone the worker never met;
 *  - guards who demand a free service, come back more numerous each time it is
 *    given, and end in a group assault;
 *  - a difficulty-dependent hardship that makes Hard markedly harsher;
 *  - clients who accuse the worker of theft, and the possibility to really
 *    steal from them in the room;
 *  - guard raids that ban the worker for days, unless a free service buys
 *    them off;
 *  - injuries that stop the work for days.
 * In return the work makes the worker well known in the Lower District, and
 * the Underworld offers a cheap house early, to keep the worker in sight.
 * Nothing here is explicit: only money, risk, reputation and consequences.
 */

(function () {
    const SW = setup.LowerDistrict.SexWork;
    if (!SW || typeof SW.career !== "function") return;

    SW.PRICE_SCALE = 1.7;
    SW.VIOLENCE_BONUS = 5;
    SW.STI_TYPES = Object.freeze(["chlamydia", "gonorrhea", "syphilis"]);
    SW.STI_TREATMENT_DAYS = 3;
    SW.MAFIA_HOUSE_COST = 25;
    SW.MAFIA_HOUSE_SHARE = 0.2;
    SW.LOWER_DISTRICT_ID = 10;

    const clamp = (value, min, max) => setup.Utils.clamp(Number(value) || 0, min, max);
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const tokens = () => Math.max(0, Number(setup.Economy.tokens()) || 0);
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance) : chance;
    const roll = chance => setup.Utils.randomInt(1, 100) <= chance;

    /* How much harsher the street is at each difficulty, on top of the game-wide
     * adverse multiplier: Hard is meant to hurt clearly more than Medium here. */
    SW.HARDSHIP = Object.freeze({ easy: 0.7, medium: 1, hard: 1.5, impossible: 1.15 });
    SW.PRICE_DIFFICULTY_BONUS = Object.freeze({ easy: 1, medium: 0, hard: -3, impossible: 0 });
    SW.EXTRA_STI_CARRIER_PERCENT = 11;
    const difficultyId = () => (setup.Difficulty && typeof setup.Difficulty.currentId === "function" ? setup.Difficulty.currentId() : "medium");
    SW.hardship = () => SW.HARDSHIP[difficultyId()] || 1;
    const risk = chance => clamp(Math.round(adverse(chance) * SW.hardship()), 0, 95);
    const person = id => (id && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null);
    const nameOf = p => (p ? SW.clientName(p) : setup.t("ui.unknown"));
    const closeModal = () => { if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true }); };

    SW.riskState = function () {
        const career = SW.career();
        const defaults = { troubles: [], bannedUntil: 0, restUntil: 0, workSickDay: 0, lastRaidCheck: -1, houseOffer: { pending: false, lastOfferDay: 0, refused: 0 },
            guardEscalation: 0, guardNextDay: 0, lastRaidDay: -99, lastWorkDay: 0, guardLastVisit: 0, guardAssaults: 0, lastFalsePartnerDay: 0 };
        if (!career.risks || typeof career.risks !== "object") career.risks = defaults;
        setup.Utils.ensureDefaults(career.risks, defaults);
        setup.Utils.ensureDefaults(career.risks.houseOffer, defaults.houseOffer);
        career.risks.troubles = Array.isArray(career.risks.troubles) ? career.risks.troubles : [];
        return career.risks;
    };

    /* ---------- higher prices, more violent clients ---------- */

    /* Impossible's general malus falls hardest on finding clients at all; part of it is given back
     * so that a careful worker can still scrape a living there. */
    SW.ATTRACTION_DIFFICULTY_BONUS = Object.freeze({ impossible: 6 });
    const baseStandingModifier = SW.standingModifier;
    SW.standingModifier = function () {
        return Number(baseStandingModifier.call(this)) + (SW.ATTRACTION_DIFFICULTY_BONUS[difficultyId()] || 0);
    };

    const basePriceBonus = SW.priceBonus;
    SW.priceBonus = function () {
        return Number(basePriceBonus.call(this)) + (SW.PRICE_DIFFICULTY_BONUS[difficultyId()] || 0);
    };

    /* Disease passes more easily than before: a carrier gets a second chance to infect. */
    const baseHealthRisk = SW.applySexualHealthRisk;
    SW.applySexualHealthRisk = function (who, intimacyState) {
        const health = SW.ensure().health;
        const wasClear = !health.sti || health.sti.status === "cleared";
        baseHealthRisk.call(this, who, intimacyState);
        const profile = who ? SW.profileFor(who) : null;
        const stillClear = !health.sti || health.sti.status === "cleared";
        if (wasClear && stillClear && profile && profile.stiCarrier && roll(risk(14))) {
            health.sti = { status: "incubating", sourceId: who.id, exposureDay: day(), symptomDay: day() + setup.Utils.randomInt(3, 8), severity: setup.Utils.randomInt(1, 3) };
        }
    };

    const baseProfileFor = SW.profileFor;
    SW.profileFor = function (who) {
        const profile = baseProfileFor.call(this, who);
        if (profile && !profile.carriers394) {
            profile.carriers394 = true;
            if (!profile.stiCarrier && setup.Utils.randomInt(1, 100) <= SW.EXTRA_STI_CARRIER_PERCENT) profile.stiCarrier = true;
        }
        if (profile && !profile.priced394) {
            profile.budget = Math.round(profile.budget * SW.PRICE_SCALE);
            profile.openingOffer = Math.min(profile.budget, Math.round(profile.openingOffer * SW.PRICE_SCALE));
            profile.violenceRisk = clamp(profile.violenceRisk + SW.VIOLENCE_BONUS, 1, 45);
            profile.priced394 = true;
        }
        return profile;
    };

    /* ---------- disease ---------- */

    SW.sti = () => SW.ensure().health.sti;

    SW.contagious = function () {
        const sti = SW.sti();
        if (!sti) return false;
        if (sti.status === "incubating" || sti.status === "symptomatic") return true;
        return sti.status === "treated" && day() < Number(sti.clearDay);
    };

    SW.stiNeedsCare = function () {
        const sti = SW.sti();
        return Boolean(sti && sti.status === "symptomatic");
    };

    SW.stiName = function () {
        const sti = SW.sti();
        return setup.t(`lower.sexwork.trouble.sti.type.${sti && sti.type ? sti.type : "chlamydia"}`);
    };

    SW.dailySti = function () {
        const sti = SW.sti();
        if (!sti) return;
        if (!sti.type) sti.type = setup.Utils.pick(SW.STI_TYPES);
        if (sti.status === "symptomatic") {
            setup.PlayerState.adjustStress(2);
            // Syphilis left alone does real damage; the others mostly hurt and spread.
            setup.PlayerState.setHealth(clamp(Number(setup.PlayerState.health()) - (sti.type === "syphilis" ? 2 : 1), 0, 100));
        }
        if (sti.status === "treated" && day() >= Number(sti.clearDay)) sti.status = "cleared";
    };

    /* The infirmary's deep care also treats a venereal disease. */
    const ID = setup.InfirmaryDistrict;
    if (ID && typeof ID.canReceiveTreatment === "function" && !ID._sexWorkWrapped) {
        ID._sexWorkWrapped = true;
        const baseCan = ID.canReceiveTreatment;
        const baseReceive = ID.receiveTreatment;
        ID.canReceiveTreatment = function (kind) {
            if (baseCan.call(this, kind)) return true;
            if (kind !== "deep" || !SW.stiNeedsCare() || setup.GameTime.terminalState()) return false;
            const state = ID.ensure();
            if (Number(state.treatmentDay) === day() || !ID.isOpen()) return false;
            return setup.Economy.canAfford(ID.treatmentPrice("deep"));
        };
        ID.receiveTreatment = function (kind, confirmed) {
            const treatsSti = kind === "deep" && SW.stiNeedsCare() && ID.canReceiveTreatment(kind);
            const result = baseReceive.call(this, kind, confirmed);
            if (treatsSti && Number(ID.ensure().treatmentDay) === day() && SW.stiNeedsCare()) {
                Object.assign(SW.sti(), { status: "treated", treatedDay: day(), clearDay: day() + SW.STI_TREATMENT_DAYS });
                setup.LowerDistrict.setResult?.("lower.sexwork.trouble.sti.treated", { illness: SW.stiName(), days: SW.STI_TREATMENT_DAYS }, "good");
            }
            return result;
        };
    }

    /* ---------- troubles that come back to the worker ---------- */

    SW.addTrouble = function (kind, personId, dueDay, extra) {
        const risks = SW.riskState();
        if (risks.troubles.some(t => t.kind === kind && t.personId === personId)) return null;
        const trouble = Object.assign({ kind, personId, dueDay: Number(dueDay) || day(), createdDay: day() }, extra || {});
        risks.troubles.push(trouble);
        return trouble;
    };

    SW.dueTroubleIndex = function () {
        return SW.riskState().troubles.findIndex(t => Number(t.dueDay) <= day() && person(t.personId));
    };

    SW.dropDeadTroubles = function () {
        const risks = SW.riskState();
        risks.troubles = risks.troubles.filter(t => {
            const p = person(t.personId);
            return p && p.alive !== false && day() - Number(t.dueDay) < 10;
        });
    };

    SW.afterSessionRisks = function (outcome, session, settings) {
        if (!settings || settings.countMeeting === false) return;
        const career = SW.career();
        const risks = SW.riskState();
        const client = person(session.clientId);
        const profile = client ? SW.profileFor(client) : null;
        // A known worker becomes a figure of the Lower District.
        if (settings.satisfied && setup.Reputation.district.get(SW.LOWER_DISTRICT_ID) < 40) {
            setup.Reputation.district.change(SW.LOWER_DISTRICT_ID, 1, "sexWork");
        }
        // Injured workers cannot take clients for a while.
        if (outcome === "assaulted" || outcome === "paymentFightLost") risks.restUntil = Math.max(risks.restUntil, day() + 3);
        // On harder difficulties every meeting wears the body a little more.
        if (session.sexOccurred && SW.hardship() > 1) career.wear = clamp(career.wear + Math.round((SW.hardship() - 1) * 4), 0, 100);
        risks.lastWorkDay = day();
        if (!client || !profile) return;
        if (session.sexOccurred) {
            // Disease passes both ways; a client may also blame the worker for nothing.
            if (SW.contagious()) {
                if (roll(35)) SW.addTrouble("stiBlame", client.id, day() + setup.Utils.randomInt(4, 8), { real: true });
            } else if (roll(risk(3))) {
                SW.addTrouble("stiBlame", client.id, day() + setup.Utils.randomInt(3, 7), { real: false });
            }
            // Married or partnered clients have someone at home who may find out.
            const partner = person(client.partnerId);
            if (partner && SW.isAdultPerson(partner) && partner.alive !== false
                && ["married", "partnered"].includes(client.relationshipStatus) && roll(risk(10))) {
                SW.addTrouble("partner", partner.id, day() + setup.Utils.randomInt(1, 3), { clientId: client.id, real: true });
            }
        }
        // Some clients claim to have been robbed; after a real theft, many do.
        const paid = (Number(session.paid) || 0) + (Number(session.tip) || 0);
        if (paid > 0 && !SW.riskState().troubles.some(t => t.kind === "theftAccusation" && t.personId === client.id)) {
            const robbed = Boolean(session.playerStole);
            if (roll(robbed ? 45 : risk(5))) SW.addTrouble("theftAccusation", client.id, day(), { real: robbed, paid });
        }
        if (career.risks !== risks) career.risks = risks;
    };

    /* ---------- the room: stealing from a client ---------- */

    SW.canSteal = function (session) {
        if (!session || session.stealTried || !session.upstairs) return false;
        const skill = SW.playerSkill("agility") + SW.playerSkill("deception");
        return skill >= 6;
    };

    SW.tryStealFromClient = function () {
        const session = SW.ensure().current;
        const client = SW.currentPerson();
        const profile = SW.currentProfile();
        if (!client || !profile || !SW.canSteal(session)) return false;
        session.stealTried = true;
        const result = setup.InteractionResolution.resolve(client, {
            action: "sexWorkSteal", context: "physical", locationId: SW.LOWER_DISTRICT_ID,
            difficulty: 24, baseModifier: 0,
            includeRelation: false, includeAppearance: false, includeReputation: false,
            skills: { agility: 5, deception: 5, stealth: 3 }, randomRange: 8, threshold: 0, slope: 1.4
        });
        if (result.success) {
            const taken = SW.addEarnings(setup.Utils.randomInt(4, Math.max(5, Math.round(profile.budget * 0.8))));
            session.playerStole = true;
            session.stolen = taken;
            setup.LowerDistrict.setResult("lower.sexwork.trouble.steal.success", { name: nameOf(client), amount: taken }, "good");
            return SW.openPrivateRoom();
        }
        SW.career().standing = clamp(SW.career().standing - 5, 0, 100);
        setup.Reputation.individual.change(client, { familiarity: 2, affinity: -15, trust: -25, resentment: 15 });
        if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "sexWorkTheft", kind: "grudge", people: [client] });
        if (SW.rollDanger(profile, 2)) return SW.openDanger("caughtStealing");
        return SW.closeSession("caughtStealing", {
            countMeeting: false, resultKey: "lower.sexwork.trouble.steal.caught", values: { name: nameOf(client) }, tone: "bad"
        });
    };

    SW.renderRoomExtras = function (actions, session) {
        if (SW.canSteal(session)) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.steal.action"), SW.tryStealFromClient, { className: "is-danger" });
    };

    /* ---------- the trouble modal ---------- */

    SW.troubleChoices = function (trouble) {
        if (trouble.kind === "stiBlame") return ["apologize", "deny", "fight"];
        if (trouble.kind === "partner") return ["calm", "pay", "fight"];
        if (trouble.kind === "theftAccusation") return ["search", "refund", "fight"];
        if (trouble.kind === "raid") return ["accept", "favour", "flee"];
        if (trouble.kind === "guardDemand") return ["comply", "bribe", "refuse"];
        if (trouble.kind === "guardAssault") return ["resist", "endure"];
        return [];
    };

    SW.openTrouble = function (index) {
        const risks = SW.riskState();
        const position = Number.isInteger(index) ? index : SW.dueTroubleIndex();
        const trouble = risks.troubles[position];
        if (!trouble) return false;
        const who = person(trouble.personId);
        const values = { name: nameOf(who), client: nameOf(person(trouble.clientId)), illness: SW.stiName(), fine: 5,
            count: (trouble.guardIds || []).length || 2, bribe: SW.guardBribe(trouble) };
        setup.GameModal.open(setup.t(`lower.sexwork.trouble.${trouble.kind}.title`), content => {
            const lead = document.createElement("p"); lead.className = "central-modal-lead";
            lead.textContent = setup.t(`lower.sexwork.trouble.${trouble.kind}.${trouble.kind === "partner" && trouble.real === false ? "leadFalse" : "lead"}`, values);
            content.appendChild(lead);
            const actions = document.createElement("div"); actions.className = "central-action-list";
            SW.troubleChoices(trouble).forEach(choice => setup.DistrictUI.addButton(actions,
                setup.t(`lower.sexwork.trouble.${trouble.kind}.${choice}`, values),
                () => SW.answerTrouble(position, choice),
                { className: ["fight", "flee", "refuse", "resist"].includes(choice) ? "is-danger" : "", disabled: (choice === "pay" && tokens() < 6) || (choice === "refund" && tokens() < 5) || (choice === "apologize" && tokens() < 8) || (choice === "bribe" && tokens() < SW.guardBribe(trouble)) }));
            content.appendChild(actions);
        }, "lower-sexwork-trouble-modal");
        return true;
    };

    SW.troubleResolve = function (who, action, difficulty, skills) {
        return setup.InteractionResolution.resolve(who, {
            action, context: "social", locationId: SW.LOWER_DISTRICT_ID, difficulty,
            baseModifier: SW.formerSexWorker() ? 4 : 0, includeRelation: true, includeAppearance: false,
            skills, randomRange: 8, threshold: 0, slope: 1.4
        });
    };

    SW.finishTrouble = function (resultKey, values, tone) {
        closeModal();
        setup.LowerDistrict.setResult(resultKey, values || {}, tone || "neutral");
        setup.LowerDistrict.refresh();
        return true;
    };

    SW.troubleFight = function (who, trouble, values) {
        const career = SW.career();
        const done = result => {
            const lost = !result || result.outcome === "loss";
            career.standing = clamp(career.standing - (lost ? 3 : 1), 0, 100);
            if (lost) SW.riskState().restUntil = Math.max(SW.riskState().restUntil, day() + 2);
            if (trouble.kind === "raid" && lost) {
                SW.takeLoss(10);
                SW.riskState().bannedUntil = Math.max(SW.riskState().bannedUntil, day() + 5);
            }
            setup.Reputation.individual.change(who, { familiarity: 3, affinity: -10, trust: -10, fear: lost ? 0 : 6, resentment: 10 });
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: { partner: "sexWorkPartner", stiBlame: "sexWorkIllness", theftAccusation: "sexWorkTheft" }[trouble.kind] || "sexWorkFight", kind: "grudge", people: [who], witnesses: 1 });
            SW.finishTrouble(`lower.sexwork.trouble.fight.${lost ? "lost" : "won"}`, values, "bad");
        };
        if (!setup.FightMinigame || typeof setup.FightMinigame.start !== "function") return done(null);
        closeModal();
        setup.FightMinigame.start({ opponent: who, opponents: [who], context: "sexWorkTrouble", stakes: "escape", maxExchanges: 6, onFinish: done });
        return true;
    };

    SW.answerTrouble = function (index, choice) {
        const risks = SW.riskState();
        const trouble = risks.troubles[index];
        if (!trouble) return false;
        const who = person(trouble.personId);
        risks.troubles.splice(index, 1);
        if (!who) return SW.finishTrouble("lower.sexwork.trouble.gone", {}, "neutral");
        const career = SW.career();
        const values = { name: nameOf(who), client: nameOf(person(trouble.clientId)), illness: SW.stiName() };
        if (choice === "fight") return SW.troubleFight(who, trouble, values);
        if (trouble.kind === "stiBlame") {
            if (choice === "apologize") {
                SW.takeLoss(8);
                career.standing = clamp(career.standing - 3, 0, 100);
                setup.Reputation.individual.change(who, { familiarity: 2, affinity: trouble.real ? -3 : -1, trust: -2 });
                return SW.finishTrouble("lower.sexwork.trouble.stiBlame.apologized", values, "neutral");
            }
            const result = SW.troubleResolve(who, "sexWorkDenyBlame", trouble.real ? 30 : 20, { persuasion: 5, deception: 4, composure: 3 });
            if (result.success) {
                career.standing = clamp(career.standing - 1, 0, 100);
                return SW.finishTrouble("lower.sexwork.trouble.stiBlame.denied", values, "neutral");
            }
            career.standing = clamp(career.standing - 5, 0, 100);
            setup.Reputation.individual.change(who, { familiarity: 2, affinity: -8, trust: -8, resentment: 8 });
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "sexWorkIllness", kind: "grudge", people: [who], witnesses: 1 });
            if (SW.rollDanger(SW.profileFor(who), 1.2)) return SW.troubleFight(who, trouble, values);
            return SW.finishTrouble("lower.sexwork.trouble.stiBlame.scandal", values, "bad");
        }
        if (trouble.kind === "partner") {
            if (choice === "pay") {
                SW.takeLoss(6);
                if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "sexWorkPartner", kind: "leverage", people: [who] });
                return SW.finishTrouble("lower.sexwork.trouble.partner.paid", values, "neutral");
            }
            const result = SW.troubleResolve(who, "sexWorkCalmPartner", trouble.real === false ? 20 : 26, { empathy: 5, persuasion: 4, composure: 3 });
            if (result.success) return SW.finishTrouble("lower.sexwork.trouble.partner.calmed", values, "neutral");
            return SW.troubleFight(who, trouble, values);
        }
        if (trouble.kind === "theftAccusation") {
            if (choice === "refund") {
                SW.takeLoss(5);
                career.standing = clamp(career.standing - 1, 0, 100);
                return SW.finishTrouble("lower.sexwork.trouble.theftAccusation.refunded", values, "neutral");
            }
            const result = SW.troubleResolve(who, "sexWorkSearched", trouble.real ? 32 : 22, { composure: 5, persuasion: 4, deception: 3 });
            if (result.success) return SW.finishTrouble("lower.sexwork.trouble.theftAccusation.cleared", values, "good");
            SW.takeLoss(Math.ceil((Number(trouble.paid) || 6) / 2));
            career.standing = clamp(career.standing - 2, 0, 100);
            return SW.finishTrouble("lower.sexwork.trouble.theftAccusation.lost", values, "bad");
        }
        if (trouble.kind === "raid") {
            if (choice === "accept") {
                SW.takeLoss(5);
                risks.bannedUntil = Math.max(risks.bannedUntil, day() + setup.Utils.randomInt(2, 4));
                return SW.finishTrouble("lower.sexwork.trouble.raid.banned", values, "bad");
            }
            if (choice === "favour") {
                career.wear = clamp(career.wear + 8, 0, 100);
                setup.PlayerState.adjustStress(12);
                setup.Reputation.individual.change(who, { familiarity: 4 });
                return SW.finishTrouble("lower.sexwork.trouble.raid.favoured", values, "neutral");
            }
            const result = setup.InteractionResolution.resolve(who, {
                action: "sexWorkFleeRaid", context: "physical", locationId: SW.LOWER_DISTRICT_ID, difficulty: 26,
                baseModifier: 0, includeRelation: false, includeAppearance: false, includeReputation: false,
                skills: { agility: 5, stealth: 4, streetwise: 3 }, randomRange: 8, threshold: 0, slope: 1.4
            });
            if (result.success) return SW.finishTrouble("lower.sexwork.trouble.raid.escaped", values, "neutral");
            SW.takeLoss(10);
            risks.bannedUntil = Math.max(risks.bannedUntil, day() + 5);
            if (setup.Survival && typeof setup.Survival.addInjury === "function") {
                setup.Survival.addInjury("bruise", setup.Utils.randomInt(14, 24), { source: "sexWorkRaid", bodyPart: setup.Utils.pick(["arms", "legs", "torso"]) });
            }
            return SW.finishTrouble("lower.sexwork.trouble.raid.caught", values, "bad");
        }
        if (trouble.kind === "guardDemand" || trouble.kind === "guardAssault") return SW.answerGuards(trouble, choice, who, values);
        return SW.finishTrouble("lower.sexwork.trouble.gone", {}, "neutral");
    };

    /* ---------- guards who want their share ---------- */

    SW.GUARD_DEMAND_MIN_MEETINGS = 8;
    SW.RAID_COOLDOWN_DAYS = 4;
    /* Guards are a constant of the street, not of the difficulty: their frequency grows only a little. */
    SW.guardRisk = chance => clamp(Math.round(adverse(chance) * Math.min(SW.hardship(), 1.2)), 0, 95);
    SW.guardBribe = trouble => 8 * Math.max(2, (trouble && trouble.guardIds ? trouble.guardIds.length : 2));

    SW.pickGuards = function (count) {
        const guards = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p) && p.alive !== false && p.occupation === "guard");
        const picked = [];
        while (guards.length && picked.length < count) picked.push(guards.splice(setup.Utils.randomInt(0, guards.length - 1), 1)[0]);
        return picked;
    };

    /* The visit itself: two guards the first time, one more each time the worker gave in. */
    SW.guardVisit = function () {
        const risks = SW.riskState();
        const escalation = clamp(risks.guardEscalation, 0, 2);
        const guards = SW.pickGuards(2 + escalation);
        if (guards.length < 2) return null;
        risks.guardLastVisit = day();
        risks.guardNextDay = 0;
        const kind = escalation >= 2 ? "guardAssault" : "guardDemand";
        SW.addTrouble(kind, guards[0].id, day(), { guardIds: guards.map(p => p.id) });
        return risks.troubles.length - 1;
    };

    SW.guardsBeat = function (trouble, values) {
        const risks = SW.riskState();
        SW.takeLoss(8);
        risks.bannedUntil = Math.max(risks.bannedUntil, day() + 2);
        risks.restUntil = Math.max(risks.restUntil, day() + 2);
        if (setup.Survival && typeof setup.Survival.addInjury === "function") {
            setup.Survival.addInjury("bruise", setup.Utils.randomInt(16, 28), { source: "sexWorkGuards", bodyPart: setup.Utils.pick(["torso", "arms", "head"]) });
        }
        setup.PlayerState.adjustStress(10);
        return SW.finishTrouble("lower.sexwork.trouble.guardDemand.beaten", values, "bad");
    };

    SW.guardAssaultAftermath = function (values, resisted) {
        const risks = SW.riskState();
        const career = SW.career();
        risks.guardEscalation = 0;
        risks.guardAssaults += 1;
        risks.restUntil = Math.max(risks.restUntil, day() + (resisted ? 7 : 6));
        career.wear = clamp(career.wear + 25, 0, 100);
        setup.PlayerState.adjustStress(30);
        setup.PlayerState.setHealth(clamp(Number(setup.PlayerState.health()) - (resisted ? 14 : 10), 1, 100));
        if (setup.Survival && typeof setup.Survival.addInjury === "function") {
            setup.Survival.addInjury("bruise", setup.Utils.randomInt(resisted ? 30 : 22, resisted ? 42 : 34), { source: "sexWorkGuardAssault", bodyPart: "torso" });
        }
        career.notices.push({ kind: "guardAssault", amount: 0, day: day() });
        return SW.finishTrouble("lower.sexwork.trouble.guardAssault.after", values, "bad");
    };

    SW.answerGuards = function (trouble, choice, who, values) {
        const risks = SW.riskState();
        const career = SW.career();
        const guards = (trouble.guardIds || []).map(person).filter(Boolean);
        values.count = guards.length || 2;
        if (trouble.kind === "guardAssault") {
            if (choice === "resist" && setup.FightMinigame && typeof setup.FightMinigame.start === "function" && guards.length) {
                closeModal();
                setup.FightMinigame.start({ opponent: guards[0], opponents: guards, context: "sexWorkTrouble", stakes: "escape", maxExchanges: 6,
                    onFinish: result => {
                        if (result && result.outcome === "win") {
                            risks.guardEscalation = 0;
                            risks.bannedUntil = Math.max(risks.bannedUntil, day() + 7);
                            setup.Reputation.bastion.change(-4, "sexWorkGuardFight");
                            guards.forEach(g => setup.Reputation.individual.change(g, { familiarity: 3, affinity: -15, trust: -10, fear: 8, resentment: 15 }));
                            return SW.finishTrouble("lower.sexwork.trouble.guardAssault.escaped", values, "bad");
                        }
                        return SW.guardAssaultAftermath(values, true);
                    } });
                return true;
            }
            return SW.guardAssaultAftermath(values, false);
        }
        if (choice === "comply") {
            // Giving in buys today, and teaches them that next time they can bring more.
            risks.guardEscalation = clamp(risks.guardEscalation + 1, 0, 2);
            risks.guardNextDay = day() + setup.Utils.randomInt(2, 5);
            career.wear = clamp(career.wear + 10, 0, 100);
            setup.PlayerState.adjustStress(16);
            setup.PlayerState.setHealth(clamp(Number(setup.PlayerState.health()) - 3, 1, 100));
            guards.forEach(g => setup.Reputation.individual.change(g, { familiarity: 4 }));
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "sexWorkGuards", kind: "leverage", people: guards });
            return SW.finishTrouble("lower.sexwork.trouble.guardDemand.complied", values, "bad");
        }
        if (choice === "bribe") {
            SW.takeLoss(SW.guardBribe(trouble));
            return SW.finishTrouble("lower.sexwork.trouble.guardDemand.bribed", values, "neutral");
        }
        const result = SW.troubleResolve(who, "sexWorkRefuseGuards", 26 + 4 * Math.max(0, guards.length - 2), { composure: 5, persuasion: 4, streetwise: 4 });
        if (result.success) {
            risks.guardEscalation = Math.max(0, risks.guardEscalation - 1);
            guards.forEach(g => setup.Reputation.individual.change(g, { familiarity: 2, affinity: -4, resentment: 6 }));
            if (setup.WorldMemory) setup.WorldMemory.deed({ scene: "sexWorkGuards", kind: "grudge", people: guards });
            return SW.finishTrouble("lower.sexwork.trouble.guardDemand.refused", values, "neutral");
        }
        return SW.guardsBeat(trouble, values);
    };

    /* Guards find a known worker wherever the work happens, regulars included:
     * a promised return comes on its day, otherwise a patrol may come asking. */
    SW.dailyGuards = function () {
        const risks = SW.riskState();
        if (risks.troubles.some(t => t.kind === "guardDemand" || t.kind === "guardAssault")) return;
        if (risks.guardNextDay && day() >= risks.guardNextDay) { SW.guardVisit(); return; }
        const known = SW.ensure().completedMeetings >= SW.GUARD_DEMAND_MIN_MEETINGS;
        const recent = Number(risks.lastWorkDay) && day() - Number(risks.lastWorkDay) <= 2;
        if (!known || !recent || risks.bannedUntil > day()) return;
        if (day() - Number(risks.lastRaidDay || -99) < SW.RAID_COOLDOWN_DAYS) return;
        const protectedWorker = SW.career().protection.status === "paying" || SW.underworldInsider();
        if (roll(SW.guardRisk(protectedWorker ? 3 : 6))) {
            risks.lastRaidDay = day();
            SW.guardVisit();
        }
    };

    /* Partners of married people sometimes accuse a known worker of affairs that never happened. */
    SW.maybeFalsePartnerAccusation = function () {
        const risks = SW.riskState();
        if (SW.career().standing < 20 || (Number(risks.lastFalsePartnerDay) && day() - Number(risks.lastFalsePartnerDay) < 4)) return;
        if (!roll(risk(6))) return;
        const state = SW.ensure();
        const couples = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p) && p.alive !== false
            && ["married", "partnered"].includes(p.relationshipStatus) && p.partnerId
            && !(state.clientProfiles[p.id] && state.clientProfiles[p.id].satisfiedMeetings > 0));
        const accused = couples.length ? setup.Utils.pick(couples) : null;
        const partner = accused ? person(accused.partnerId) : null;
        if (!partner || !SW.isAdultPerson(partner) || partner.alive === false) return;
        risks.lastFalsePartnerDay = day();
        SW.addTrouble("partner", partner.id, day() + setup.Utils.randomInt(0, 2), { clientId: accused.id, real: false });
    };

    /* ---------- guard raids ---------- */

    SW.raidGuard = function () {
        const guards = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p) && p.alive !== false && p.occupation === "guard");
        return guards.length ? setup.Utils.pick(guards) : null;
    };

    SW.raidChance = function () {
        const status = SW.career().protection.status;
        return SW.guardRisk(5 + (status === "refused" ? 3 : 0) - (status === "paying" ? 2 : 0));
    };

    /* ---------- gates before working ---------- */

    SW.workBlock = function () {
        const risks = SW.riskState();
        if (risks.bannedUntil > day()) return { key: "banned", days: risks.bannedUntil - day() };
        if (risks.restUntil > day()) return { key: "resting", days: risks.restUntil - day() };
        const serious = setup.Survival && typeof setup.Survival.activeInjuries === "function"
            ? setup.Survival.activeInjuries().reduce((sum, injury) => sum + Number(injury.severity || 0), 0) : 0;
        if (serious >= 45) return { key: "injured", days: 0 };
        return null;
    };

    SW.openSickChoice = function () {
        setup.GameModal.open(setup.t("lower.sexwork.trouble.sti.title"), content => {
            const lead = document.createElement("p"); lead.className = "central-modal-lead";
            lead.textContent = setup.t("lower.sexwork.trouble.sti.lead", { illness: SW.stiName() });
            content.appendChild(lead);
            const actions = document.createElement("div"); actions.className = "central-action-list";
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.sti.stop"), () => { closeModal(); setup.LowerDistrict.refresh(); }, { className: "is-highlighted" });
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.sti.workAnyway"), () => {
                SW.riskState().workSickDay = day(); closeModal(); SW.start(true);
            }, { className: "is-danger" });
            content.appendChild(actions);
        }, "lower-sexwork-trouble-modal");
        return true;
    };

    const baseStart = SW.start;
    SW.start = function (confirmed, plannedDuration) {
        const state = SW.ensure();
        if (state.current) return false;
        const risks = SW.riskState();
        SW.dropDeadTroubles();
        const due = SW.dueTroubleIndex();
        if (due >= 0) return SW.openTrouble(due);
        const block = SW.workBlock();
        if (block) {
            setup.LowerDistrict.setResult(`lower.sexwork.trouble.block.${block.key}`, { days: block.days }, "neutral");
            setup.LowerDistrict.refresh();
            return false;
        }
        if (SW.stiNeedsCare() && risks.workSickDay !== day()) return SW.openSickChoice();
        const minute = typeof setup.WorldState.minuteOfDay === "function" ? day() * 1440 + setup.WorldState.minuteOfDay() : -1;
        if (risks.lastRaidCheck !== minute && !SW.career().protection.pending) {
            risks.lastRaidCheck = minute;
            // Guards who were given what they wanted come back, more of them.
            if (risks.guardNextDay && day() >= risks.guardNextDay) {
                const index = SW.guardVisit();
                if (index !== null) return SW.openTrouble(index);
            }
            // A patrol does not sweep the same street every day.
            if (day() - Number(risks.lastRaidDay || -99) >= SW.RAID_COOLDOWN_DAYS && roll(SW.raidChance())) {
                risks.lastRaidDay = day();
                // Paying the network keeps most predatory patrols away.
                // Predatory guards only bother with a worker the street already knows.
                const known = SW.ensure().completedMeetings >= SW.GUARD_DEMAND_MIN_MEETINGS;
                const demandShare = SW.career().protection.status === "paying" || SW.underworldInsider() ? 50 : 70;
                if (known && roll(demandShare)) {
                    const index = SW.guardVisit();
                    if (index !== null) return SW.openTrouble(index);
                }
                const guard = SW.raidGuard();
                if (guard) {
                    SW.addTrouble("raid", guard.id, day());
                    return SW.openTrouble(SW.riskState().troubles.length - 1);
                }
            }
        }
        return baseStart.call(this, confirmed, plannedDuration);
    };

    /* ---------- the Underworld's house ---------- */

    SW.houseOfferEligible = function () {
        const career = SW.career();
        const offer = SW.riskState().houseOffer;
        return !career.house.open && !offer.pending && career.standing >= 50
            && SW.ensure().completedMeetings >= 35 && SW.regulars().length >= 2
            && (!Number(offer.lastOfferDay) || day() >= Number(offer.lastOfferDay) + 7);
    };

    SW.openHouseOffer = function () {
        const offer = SW.riskState().houseOffer;
        if (!offer.pending) return false;
        const collector = SW.protectionCollector();
        const values = { name: nameOf(collector), cost: SW.MAFIA_HOUSE_COST, share: Math.round(SW.MAFIA_HOUSE_SHARE * 100) };
        setup.GameModal.open(setup.t("lower.sexwork.trouble.houseOffer.title"), content => {
            const lead = document.createElement("p"); lead.className = "central-modal-lead";
            lead.textContent = setup.t("lower.sexwork.trouble.houseOffer.lead", values);
            content.appendChild(lead);
            const actions = document.createElement("div"); actions.className = "central-action-list";
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.houseOffer.accept", values), () => SW.answerHouseOffer(true), { className: "is-highlighted", disabled: tokens() < SW.MAFIA_HOUSE_COST });
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.houseOffer.refuse"), () => SW.answerHouseOffer(false));
            content.appendChild(actions);
        }, "lower-sexwork-modal");
        return true;
    };

    SW.answerHouseOffer = function (accept) {
        const career = SW.career();
        const offer = SW.riskState().houseOffer;
        if (!offer.pending) return false;
        offer.pending = false;
        offer.lastOfferDay = day();
        if (!accept || tokens() < SW.MAFIA_HOUSE_COST) {
            offer.refused += 1;
            return SW.finishTrouble("lower.sexwork.trouble.houseOffer.refused", {}, "neutral");
        }
        setup.Economy.setTokens(tokens() - SW.MAFIA_HOUSE_COST);
        SW.ensure().totalLost += SW.MAFIA_HOUSE_COST;
        Object.assign(career.house, { open: true, mafia: true, openedDay: day(), workers: [], incidents: [] });
        if (!SW.underworldInsider()) {
            Object.assign(career.protection, { status: "paying", rate: Math.max(Number(career.protection.rate) || 0, SW.MAFIA_HOUSE_SHARE), pending: false, sinceDay: day(), harassments: 0 });
        }
        return SW.finishTrouble("lower.sexwork.trouble.houseOffer.accepted", { cost: SW.MAFIA_HOUSE_COST, share: Math.round(SW.MAFIA_HOUSE_SHARE * 100) }, "good");
    };

    /* The network's share of a house it provided. */
    SW.mafiaHouseCut = function (income) {
        const house = SW.career().house;
        if (!house.mafia || income <= 0) return 0;
        const cut = Math.min(tokens(), Math.round(income * SW.MAFIA_HOUSE_SHARE));
        if (cut <= 0) return 0;
        setup.Economy.setTokens(tokens() - cut);
        SW.ensure().totalLost += cut;
        const society = setup.UnderworldSociety && typeof setup.UnderworldSociety.state === "function" ? setup.UnderworldSociety.state() : null;
        if (society) society.treasury = (Number(society.treasury) || 0) + cut;
        return cut;
    };

    /* Leaving the network's protection means losing the house it provided. */
    const baseStop = SW.stopPayingProtection;
    SW.stopPayingProtection = function () {
        const house = SW.career().house;
        if (house.open && house.mafia) {
            Object.assign(house, { open: false, mafia: false, workers: [], incidents: [] });
            SW.career().notices.push({ kind: "houseTaken", day: day() });
        }
        return baseStop.call(this);
    };

    /* ---------- daily rhythm and hooks ---------- */

    SW.dailyRisks = function () {
        SW.dailySti();
        const risks = SW.riskState();
        // Guards lose interest when they have not been fed for a while.
        if (risks.guardEscalation > 0 && day() - Number(risks.guardLastVisit || 0) >= 12) {
            risks.guardEscalation -= 1;
            risks.guardLastVisit = day();
        }
        if (SW.career().meetingsToday > 0 || SW.ensure().completedMeetings > 0) SW.maybeFalsePartnerAccusation();
        SW.dailyGuards();
        const offer = SW.riskState().houseOffer;
        if (SW.houseOfferEligible()) offer.pending = true;
    };

    const baseRender = SW.renderStanding;
    SW.renderStanding = function (actions) {
        if (SW.riskState().houseOffer.pending) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.houseOffer.action"), SW.openHouseOffer, { className: "is-highlighted" });
        if (SW.dueTroubleIndex() >= 0) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.trouble.action"), () => SW.openTrouble(), { className: "is-highlighted" });
        return baseRender.call(this, actions);
    };
})();
