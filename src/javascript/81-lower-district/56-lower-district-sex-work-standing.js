"use strict";

/*
 * SOUPIR: The Bastion — street reputation for Lower District sex work.
 *
 * Street work stays outside the graded careers: nobody promotes the player.
 * What grows instead is a reputation among clients (standing), which opens
 * four ways of working: the street, a rented room, a chosen clientele and,
 * at the top, a house where other workers pay the player a cut.
 *
 * Every step up has a price. Wear accumulates with each meeting, regular
 * clients can turn possessive, the Underworld wants its share of a known
 * worker, and a house draws guard raids and puts other people in danger.
 * Nothing here is explicit: the module only handles reputation, money and
 * risk around the existing meeting flow in 55-lower-district-sex-work.js.
 */

(function () {
    const SW = setup.LowerDistrict.SexWork;
    if (!SW) return;

    SW.STANDING_VERSION = 1;
    SW.ROOM_FEE = 3;
    SW.HOUSE_OPENING_COST = 80;
    SW.HOUSE_UPKEEP = 4;
    SW.HOUSE_MAX_WORKERS = 3;
    SW.PROTECTION_RATE = 0.25;
    SW.PROTECTION_NEGOTIATED_RATE = 0.15;
    SW.TIERS = Object.freeze([
        Object.freeze({ id: "street", standing: 0, meetings: 0, regulars: 0, priceBonus: 0 }),
        Object.freeze({ id: "room", standing: 20, meetings: 10, regulars: 0, priceBonus: 0 }),
        Object.freeze({ id: "select", standing: 50, meetings: 40, regulars: 3, priceBonus: 2 }),
        Object.freeze({ id: "house", standing: 75, meetings: 70, regulars: 3, priceBonus: 3 })
    ]);

    const clamp = (value, min, max) => setup.Utils.clamp(Number(value) || 0, min, max);
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const tokens = () => Math.max(0, Number(setup.Economy.tokens()) || 0);
    const adverse = chance => setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(chance) : chance;
    const roll = chance => setup.Utils.randomInt(1, 100) <= chance;

    SW.defaultCareerState = function () {
        return {
            version: SW.STANDING_VERSION,
            standing: 0,
            wear: 0,
            tier: 0,
            useRoom: false,
            lastProcessedDay: 0,
            meetingsToday: 0,
            notices: [],
            protection: { status: "none", rate: 0, collectorId: null, sinceDay: 0, lastDemandDay: 0, pending: false, harassments: 0, paidTotal: 0 },
            house: { open: false, openedDay: 0, workers: [], incidents: [], lastRaidDay: 0, earnedTotal: 0 }
        };
    };

    SW.career = function () {
        const state = SW.ensure();
        if (!state.career || typeof state.career !== "object") state.career = SW.defaultCareerState();
        const career = state.career;
        const defaults = SW.defaultCareerState();
        setup.Utils.ensureDefaults(career, defaults);
        setup.Utils.ensureDefaults(career.protection, defaults.protection);
        setup.Utils.ensureDefaults(career.house, defaults.house);
        career.standing = clamp(career.standing, 0, 100);
        career.wear = clamp(career.wear, 0, 100);
        career.tier = clamp(Math.floor(career.tier), 0, SW.TIERS.length - 1);
        career.notices = Array.isArray(career.notices) ? career.notices : [];
        career.house.workers = Array.isArray(career.house.workers) ? career.house.workers : [];
        career.house.incidents = Array.isArray(career.house.incidents) ? career.house.incidents : [];
        return career;
    };

    SW.tier = () => SW.TIERS[SW.career().tier];

    SW.underworldInsider = function () {
        const s = setup.UnderworldCareer && typeof setup.UnderworldCareer.ensure === "function" ? setup.UnderworldCareer.ensure() : null;
        return Boolean(s && ["member", "leader"].includes(s.status));
    };

    /* ---------- regular clients ---------- */

    SW.isRegularProfile = function (profile) {
        if (!profile || profile.banned) return false;
        if ((Number(profile.satisfiedMeetings) || 0) < 2) return false;
        const person = setup.NPC.personById(profile.personId);
        if (!SW.isAdultPerson(person) || person.alive === false) return false;
        return (Number(person.playerRelation && person.playerRelation.affinity) || 0) >= 5;
    };

    SW.regulars = function () {
        return Object.values(SW.ensure().clientProfiles || {}).filter(SW.isRegularProfile);
    };

    /* ---------- modifiers used by the meeting flow ---------- */

    SW.wearPenalty = function () {
        const wear = SW.career().wear;
        return wear >= 80 ? 6 : wear >= 50 ? 3 : 0;
    };

    SW.standingModifier = function () {
        return Math.floor(SW.career().standing / 20) - SW.wearPenalty();
    };

    SW.priceBonus = function () {
        return SW.tier().priceBonus;
    };

    SW.sessionInRoom = function (session) {
        return Boolean(session && session.inRoom);
    };

    SW.dangerFactor = function () {
        const session = SW.ensure().current;
        let factor = SW.sessionInRoom(session) ? 0.6 : 1;
        if (SW.career().protection.status === "paying") factor *= 0.7;
        const profile = session ? SW.currentProfile() : null;
        if (profile && profile.possessive) factor *= 1.4;
        return factor;
    };

    SW.theftFactor = function () {
        return SW.sessionInRoom(SW.ensure().current) ? 0.5 : 1;
    };

    SW.searchDurationFor = function (base) {
        return SW.career().tier >= 2 ? Math.max(45, base - 30) : base;
    };

    SW.readBonus = function () {
        return SW.career().tier >= 2 ? 6 : 0;
    };

    /* Called by SW.start before the search: pays the room when the player works from it. */
    SW.prepareSession = function (session) {
        const career = SW.career();
        session.priceBonus = SW.priceBonus();
        session.inRoom = false;
        if (career.tier >= 1 && career.useRoom && tokens() >= SW.ROOM_FEE) {
            setup.Economy.setTokens(tokens() - SW.ROOM_FEE);
            SW.ensure().totalLost += SW.ROOM_FEE;
            session.inRoom = true;
        }
        return session;
    };

    /* ---------- after every meeting ---------- */

    SW.standingDelta = function (outcome, session, settings) {
        if (settings.countMeeting === false) return 0;
        const satisfaction = Number(session.satisfaction) || 0;
        if (settings.satisfied) return outcome === "bonus" || satisfaction >= 72 ? 2 : satisfaction >= 50 ? 1 : 0;
        if (String(outcome).startsWith("danger") || outcome === "assaulted") return 0;
        return -2;
    };

    SW.wearDelta = function (outcome, session, settings) {
        if (settings.countMeeting === false) return 0;
        if (outcome === "assaulted") return 12;
        if (String(outcome).startsWith("danger")) return 6;
        if (session.sexOccurred) return 4;
        if (session.conversationOnly) return 1;
        return 2;
    };

    SW.takeProtectionCut = function (session) {
        const career = SW.career();
        const protection = career.protection;
        const earned = (Number(session.paid) || 0) + (Number(session.tip) || 0);
        if (protection.status !== "paying" || earned <= 0) return 0;
        const cut = Math.min(tokens(), Math.max(1, Math.round(earned * (Number(protection.rate) || SW.PROTECTION_RATE))));
        if (cut <= 0) return 0;
        setup.Economy.setTokens(tokens() - cut);
        protection.paidTotal += cut;
        SW.ensure().totalLost += cut;
        const society = setup.UnderworldSociety && typeof setup.UnderworldSociety.state === "function" ? setup.UnderworldSociety.state() : null;
        if (society) society.treasury = (Number(society.treasury) || 0) + cut;
        return cut;
    };

    SW.harassIfRefused = function (session) {
        const protection = SW.career().protection;
        if (protection.status !== "refused") return null;
        if (!roll(adverse(20))) return null;
        protection.harassments += 1;
        const earned = (Number(session.paid) || 0) + (Number(session.tip) || 0);
        if (protection.harassments >= 3) {
            setup.PlayerState.adjustStress(14);
            if (setup.Survival && typeof setup.Survival.addInjury === "function") {
                setup.Survival.addInjury("bruise", setup.Utils.randomInt(16, 28), { source: "sexWorkProtection", bodyPart: setup.Utils.pick(["torso", "arms", "legs"]) });
            }
            const lost = SW.takeLoss(Math.ceil(earned / 2));
            protection.status = "none";
            protection.harassments = 0;
            protection.lastDemandDay = day();
            protection.pending = true;
            return { key: "beating", loss: lost };
        }
        setup.PlayerState.adjustStress(8);
        return { key: "harassed", loss: SW.takeLoss(Math.ceil(earned / 2)) };
    };

    SW.trackPossessiveness = function (profile, session) {
        if (!profile || !session.sexOccurred || !SW.isRegularProfile(profile)) return;
        const person = setup.NPC.personById(profile.personId);
        const attraction = Number(person && person.playerRelation && person.playerRelation.attraction) || 0;
        if (profile.loneliness < 60 && profile.aggression < 60) return;
        profile.possessiveness = (Number(profile.possessiveness) || 0) + (attraction >= 20 ? 2 : 1);
        if (profile.possessiveness >= 4) profile.possessive = true;
    };

    SW.checkTierUp = function () {
        const career = SW.career();
        const state = SW.ensure();
        const regulars = SW.regulars().length;
        let reached = career.tier;
        for (let index = career.tier + 1; index < SW.TIERS.length; index += 1) {
            const tier = SW.TIERS[index];
            if (career.standing >= tier.standing && state.completedMeetings >= tier.meetings && regulars >= tier.regulars) reached = index;
            else break;
        }
        if (reached === career.tier) return null;
        career.tier = reached;
        const id = SW.TIERS[reached].id;
        // People talk: a known worker loses some standing in the rest of the Bastion.
        if (reached >= 2 && setup.Reputation && setup.Reputation.bastion && typeof setup.Reputation.bastion.change === "function") {
            setup.Reputation.bastion.change(reached >= 3 ? -3 : -2, `sexWorkTier:${id}`);
        }
        career.notices.push({ kind: "tier", tier: id, day: day() });
        return id;
    };

    SW.afterSession = function (outcome, session, settings) {
        const career = SW.career();
        const profile = SW.currentProfile();
        const options = settings || {};
        if (options.countMeeting === false) return;
        career.standing = clamp(career.standing + SW.standingDelta(outcome, session, options), 0, 100);
        career.wear = clamp(career.wear + SW.wearDelta(outcome, session, options), 0, 100);
        career.meetingsToday += 1;
        const extraStress = Math.floor(career.wear / 10);
        if (extraStress > 0) setup.PlayerState.adjustStress(extraStress);
        // A worn body pays for every further meeting.
        if (career.wear >= 70) setup.PlayerState.setHealth(clamp(Number(setup.PlayerState.health()) - Math.ceil((career.wear - 60) / 10), 0, 100));
        const cut = SW.takeProtectionCut(session);
        const harassment = SW.harassIfRefused(session);
        SW.trackPossessiveness(profile, session);
        if (cut > 0) career.notices.push({ kind: "cut", amount: cut, day: day() });
        if (harassment) career.notices.push({ kind: harassment.key, amount: harassment.loss, day: day() });
        const protection = career.protection;
        if (protection.status === "none" && !protection.pending && !SW.underworldInsider()
            && career.standing >= 20 && day() >= protection.lastDemandDay + 5 && roll(35)) {
            protection.pending = true;
        }
        SW.checkTierUp();
        if (typeof SW.afterSessionRisks === "function") SW.afterSessionRisks(outcome, session, options);
    };

    /* ---------- daily rhythm ---------- */

    SW.dailyStanding = function () {
        const career = SW.career();
        const today = day();
        if (!career.lastProcessedDay) { career.lastProcessedDay = today; return; }
        if (today <= career.lastProcessedDay) return;
        const days = Math.min(7, today - career.lastProcessedDay);
        for (let index = 0; index < days; index += 1) {
            career.wear = clamp(career.wear - (career.meetingsToday === 0 ? 8 : 2), 0, 100);
            if (career.meetingsToday === 0) career.standing = clamp(career.standing - 1, 0, 100);
            career.meetingsToday = 0;
            SW.houseDay();
        }
        career.lastProcessedDay = today;
        if (typeof SW.dailyRisks === "function") SW.dailyRisks();
    };

    SW.houseDay = function () {
        const career = SW.career();
        const house = career.house;
        if (!house.open) return;
        if (tokens() < SW.HOUSE_UPKEEP) {
            house.open = false;
            house.workers = [];
            career.notices.push({ kind: "houseClosed", day: day() });
            return;
        }
        setup.Economy.setTokens(tokens() - SW.HOUSE_UPKEEP);
        SW.ensure().totalLost += SW.HOUSE_UPKEEP;
        let income = 0;
        house.workers = house.workers.filter(worker => {
            const person = setup.NPC.personById(worker.personId);
            if (!SW.isAdultPerson(person) || person.alive === false) return false;
            if (Number(worker.restUntil) > day()) return true;
            if ((Number(person.playerRelation && person.playerRelation.trust) || 0) < -10) {
                career.notices.push({ kind: "workerLeft", personId: worker.personId, day: day() });
                return false;
            }
            income += setup.Utils.randomInt(2, 5);
            if (roll(adverse(6))) house.incidents.push({ kind: "assault", personId: worker.personId, day: day() });
            return true;
        });
        if (income > 0) {
            SW.addEarnings(income);
            house.earnedTotal += income;
            if (typeof SW.mafiaHouseCut === "function") SW.mafiaHouseCut(income);
        }
        const raidChance = adverse(career.protection.status === "paying" ? 2 : 4);
        if (house.workers.length && day() > house.lastRaidDay + 3 && roll(raidChance)) {
            house.lastRaidDay = day();
            const fine = SW.takeLoss(20);
            career.standing = clamp(career.standing - 5, 0, 100);
            const before = house.workers.length;
            house.workers = house.workers.filter(() => !roll(30));
            career.notices.push({ kind: "raid", amount: fine, lost: before - house.workers.length, day: day() });
        }
    };

    /* ---------- regular appointments ---------- */

    SW.canReceive = function (profile) {
        return Boolean(profile && SW.career().tier >= 1 && !SW.ensure().current
            && Number(profile.lastAppointmentDay) !== day() && SW.isRegularProfile(profile));
    };

    SW.receiveRegular = function (personId, confirmed) {
        const state = SW.ensure();
        const career = SW.career();
        const profile = state.clientProfiles[personId];
        const person = setup.NPC.personById(personId);
        if (!SW.canReceive(profile) || !person) return false;
        if (!confirmed && SW.confirmRiskyStep(30, "sexWorkSearch", () => SW.receiveRegular(personId, true), null)) return false;
        if (tokens() < SW.ROOM_FEE) {
            setup.LowerDistrict.setResult("lower.sexwork.standing.result.noRoomFee", { fee: SW.ROOM_FEE }, "neutral");
            setup.LowerDistrict.refresh();
            return false;
        }
        setup.Economy.setTokens(tokens() - SW.ROOM_FEE);
        state.totalLost += SW.ROOM_FEE;
        const activity = SW.advance(30, "sexWorkSearch");
        if (activity.interrupted) return false;
        profile.lastAppointmentDay = day();
        state.attempts += 1;
        state.clientsFound += 1;
        const bonus = SW.priceBonus();
        state.current = {
            clientId: person.id,
            startedDay: day(),
            price: Math.min(profile.budget + bonus, profile.openingOffer + 2 + bonus),
            originalOffer: profile.openingOffer,
            paymentTerm: profile.paymentStyle === "after" ? "split" : profile.paymentStyle,
            paid: 0, tip: 0, satisfaction: 0,
            readLevel: Math.max(2, Number(profile.knownReadLevel) || 0),
            negotiated: true, readAsked: true, upstairs: true,
            sexOccurred: false, conversationOnly: false, talkTried: false, dismissTried: false,
            outcome: null, regular: true, inRoom: true, priceBonus: bonus
        };
        if (profile.possessive) return SW.openJealousy();
        return SW.openPaymentTerms();
    };

    SW.openJealousy = function () {
        const person = SW.currentPerson();
        if (!person) return false;
        const name = SW.clientName(person);
        setup.GameModal.open(setup.t("lower.sexwork.standing.jealousy.title"), content => {
            const lead = document.createElement("p"); lead.className = "central-modal-lead";
            lead.textContent = setup.t("lower.sexwork.standing.jealousy.lead", { name });
            content.appendChild(lead);
            const actions = document.createElement("div"); actions.className = "central-action-list";
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.jealousy.calm", { name }), SW.calmJealousy, { className: "is-highlighted" });
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.jealousy.cutOff", { name }), SW.cutOffRegular, { className: "is-danger" });
            content.appendChild(actions);
        }, "lower-sexwork-modal");
        return true;
    };

    SW.calmJealousy = function () {
        const person = SW.currentPerson();
        const profile = SW.currentProfile();
        if (!person || !profile) return false;
        const result = setup.InteractionResolution.resolve(person, {
            action: "sexWorkCalmJealousy", context: "social", locationId: 10,
            difficulty: 24 + Math.round(profile.aggression / 10), baseModifier: SW.formerSexWorker() ? 5 : 0,
            includeRelation: true, includeAppearance: false,
            skills: { empathy: 5, persuasion: 4, composure: 3 }, randomRange: 8, threshold: 0, slope: 1.4
        });
        if (result.success) {
            profile.possessive = false;
            profile.possessiveness = 1;
            setup.LowerDistrict.setResult("lower.sexwork.standing.jealousy.calmed", { name: SW.clientName(person) }, "neutral");
            return SW.openPaymentTerms();
        }
        if (SW.rollDanger(profile, 1.4)) return SW.openDanger("jealousy");
        return SW.closeSession("jealousyLeft", {
            countMeeting: false, resultKey: "lower.sexwork.standing.jealousy.left", values: { name: SW.clientName(person) }, tone: "bad",
            relationship: { familiarity: 2, affinity: -6, trust: -4, resentment: 6 }
        });
    };

    SW.cutOffRegular = function () {
        const person = SW.currentPerson();
        const profile = SW.currentProfile();
        if (!person || !profile) return false;
        profile.banned = true;
        profile.possessive = false;
        if (SW.rollDanger(profile, 1.6)) return SW.openDanger("jealousy");
        return SW.closeSession("cutOff", {
            countMeeting: false, resultKey: "lower.sexwork.standing.jealousy.cutOffDone", values: { name: SW.clientName(person) }, tone: "neutral",
            relationship: { familiarity: 2, affinity: -12, trust: -10, resentment: 12 }
        });
    };

    /* ---------- protection demand ---------- */

    SW.protectionCollector = function () {
        const protection = SW.career().protection;
        const known = protection.collectorId ? setup.NPC.personById(protection.collectorId) : null;
        if (known && SW.isAdultPerson(known) && known.alive !== false) return known;
        const criminals = (setup.UnderworldCareer && setup.UnderworldCareer.CRIMINAL) || ["smuggler", "fence", "dealer"];
        const pool = setup.NPC.ensurePopulation().filter(person => SW.isAdultPerson(person) && person.alive !== false && criminals.includes(person.occupation));
        const pick = pool.length ? setup.Utils.pick(pool) : null;
        protection.collectorId = pick ? pick.id : null;
        return pick;
    };

    SW.openProtectionDemand = function () {
        const protection = SW.career().protection;
        if (!protection.pending) return false;
        const collector = SW.protectionCollector();
        const name = collector ? SW.clientName(collector) : setup.t("ui.unknown");
        setup.GameModal.open(setup.t("lower.sexwork.standing.protection.title"), content => {
            const lead = document.createElement("p"); lead.className = "central-modal-lead";
            lead.textContent = setup.t("lower.sexwork.standing.protection.lead", { name, rate: Math.round(SW.PROTECTION_RATE * 100) });
            content.appendChild(lead);
            const actions = document.createElement("div"); actions.className = "central-action-list";
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.protection.pay", { rate: Math.round(SW.PROTECTION_RATE * 100) }), () => SW.answerProtection("pay"));
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.protection.negotiate"), () => SW.answerProtection("negotiate"));
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.protection.refuse"), () => SW.answerProtection("refuse"), { className: "is-danger" });
            content.appendChild(actions);
        }, "lower-sexwork-modal");
        return true;
    };

    SW.answerProtection = function (mode) {
        const protection = SW.career().protection;
        if (!protection.pending) return false;
        const collector = SW.protectionCollector();
        const name = collector ? SW.clientName(collector) : setup.t("ui.unknown");
        protection.pending = false;
        protection.lastDemandDay = day();
        let key = "refused";
        if (mode === "pay") {
            Object.assign(protection, { status: "paying", rate: SW.PROTECTION_RATE, sinceDay: day(), harassments: 0 });
            key = "paying";
        } else if (mode === "negotiate") {
            const result = collector ? setup.InteractionResolution.resolve(collector, {
                action: "sexWorkNegotiateProtection", context: "social", locationId: 10,
                difficulty: 26, baseModifier: Math.floor(SW.career().standing / 25),
                includeRelation: true, includeAppearance: false,
                skills: { commerce: 5, persuasion: 4, streetwise: 3 }, randomRange: 8, threshold: 0, slope: 1.4
            }) : { success: false, outcome: "failure" };
            if (result.success) {
                Object.assign(protection, { status: "paying", rate: SW.PROTECTION_NEGOTIATED_RATE, sinceDay: day(), harassments: 0 });
                key = "negotiated";
            } else {
                Object.assign(protection, { status: "paying", rate: SW.PROTECTION_RATE, sinceDay: day(), harassments: 0 });
                key = "negotiationFailed";
                if (collector) setup.Reputation.individual.change(collector, { familiarity: 2, affinity: -3, respect: -2 });
            }
        } else {
            Object.assign(protection, { status: "refused", rate: 0, sinceDay: day(), harassments: 0 });
            if (collector) setup.Reputation.individual.change(collector, { familiarity: 2, affinity: -6, resentment: 6 });
        }
        if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
        setup.LowerDistrict.setResult(`lower.sexwork.standing.protection.result.${key}`, {
            name, rate: Math.round((Number(protection.rate) || 0) * 100)
        }, key === "refused" ? "bad" : "neutral");
        setup.LowerDistrict.refresh();
        return true;
    };

    SW.stopPayingProtection = function () {
        const protection = SW.career().protection;
        if (protection.status !== "paying") return false;
        Object.assign(protection, { status: "refused", rate: 0, sinceDay: day(), harassments: 0 });
        setup.LowerDistrict.setResult("lower.sexwork.standing.protection.result.stopped", {}, "bad");
        if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
        setup.LowerDistrict.refresh();
        return true;
    };

    /* ---------- the house ---------- */

    SW.canOpenHouse = function () {
        const career = SW.career();
        return career.tier >= 3 && !career.house.open && tokens() >= SW.HOUSE_OPENING_COST;
    };

    SW.openHouse = function () {
        if (!SW.canOpenHouse()) return false;
        const house = SW.career().house;
        setup.Economy.setTokens(tokens() - SW.HOUSE_OPENING_COST);
        SW.ensure().totalLost += SW.HOUSE_OPENING_COST;
        Object.assign(house, { open: true, openedDay: day(), workers: [], incidents: [] });
        setup.LowerDistrict.setResult("lower.sexwork.standing.house.opened", { cost: SW.HOUSE_OPENING_COST }, "good");
        return SW.openStatus();
    };

    SW.houseCandidates = function () {
        const house = SW.career().house;
        if (!house.open || house.workers.length >= SW.HOUSE_MAX_WORKERS) return [];
        const taken = new Set(house.workers.map(worker => worker.personId));
        return setup.NPC.ensurePopulation().filter(person => SW.isAdultPerson(person) && person.alive !== false
            && person.occupation === "escort" && !taken.has(person.id)
            && (Number(person.playerRelation && person.playerRelation.affinity) || 0) >= 10).slice(0, 4);
    };

    SW.recruitWorker = function (personId) {
        const house = SW.career().house;
        const person = setup.NPC.personById(personId);
        if (!person || !SW.houseCandidates().some(candidate => candidate.id === personId)) return false;
        const result = setup.InteractionResolution.resolve(person, {
            action: "sexWorkRecruit", context: "social", locationId: 10,
            difficulty: 22, baseModifier: Math.floor(SW.career().standing / 20),
            includeRelation: true, includeAppearance: false,
            skills: { persuasion: 5, commerce: 4, empathy: 2 }, randomRange: 8, threshold: 0, slope: 1.4
        });
        const name = SW.clientName(person);
        if (result.success) {
            house.workers.push({ personId, joinedDay: day(), restUntil: 0 });
            setup.Reputation.individual.change(person, { familiarity: 4, trust: 2 });
            setup.LowerDistrict.setResult("lower.sexwork.standing.house.recruited", { name }, "good");
        } else {
            setup.Reputation.individual.change(person, { familiarity: 2, affinity: -2 });
            setup.LowerDistrict.setResult("lower.sexwork.standing.house.declined", { name }, "neutral");
        }
        return SW.openStatus();
    };

    SW.answerIncident = function (index, pay) {
        const house = SW.career().house;
        const incident = house.incidents[index];
        if (!incident) return false;
        house.incidents.splice(index, 1);
        const person = setup.NPC.personById(incident.personId);
        const worker = house.workers.find(entry => entry.personId === incident.personId);
        if (worker) worker.restUntil = day() + 3;
        if (person) {
            if (pay && tokens() >= 6) {
                setup.Economy.setTokens(tokens() - 6);
                SW.ensure().totalLost += 6;
                setup.Reputation.individual.change(person, { familiarity: 3, affinity: 4, trust: 6 });
            } else {
                setup.Reputation.individual.change(person, { familiarity: 2, affinity: -8, trust: -15, resentment: 8 });
            }
        }
        return SW.openStatus();
    };

    /* ---------- status panel ---------- */

    SW.wearLabel = function () {
        const wear = SW.career().wear;
        return setup.t(wear >= 80 ? "lower.sexwork.standing.wear.broken" : wear >= 50 ? "lower.sexwork.standing.wear.worn" : wear >= 20 ? "lower.sexwork.standing.wear.tired" : "lower.sexwork.standing.wear.fresh");
    };

    SW.noticeText = function (notice) {
        const person = notice.personId ? setup.NPC.personById(notice.personId) : null;
        return setup.t(`lower.sexwork.standing.notice.${notice.kind}`, {
            tier: notice.tier ? setup.t(`lower.sexwork.standing.tier.${notice.tier}`) : "",
            amount: notice.amount || 0, lost: notice.lost || 0,
            name: person ? SW.clientName(person) : ""
        });
    };

    SW.openStatus = function () {
        const state = SW.ensure();
        const career = SW.career();
        const notices = career.notices.splice(0, career.notices.length);
        setup.GameModal.open(setup.t("lower.sexwork.standing.title"), content => {
            const paragraph = (text, className) => {
                const p = document.createElement("p"); p.className = className || "infirmary-treatment-terms"; p.textContent = text; content.appendChild(p); return p;
            };
            paragraph(setup.t("lower.sexwork.standing.summary", {
                tier: setup.t(`lower.sexwork.standing.tier.${SW.tier().id}`),
                standing: career.standing, meetings: state.completedMeetings, earned: state.totalEarned
            }), "central-modal-lead");
            paragraph(setup.t("lower.sexwork.standing.wearLine", { wear: SW.wearLabel() }));
            const next = SW.TIERS[career.tier + 1];
            if (next) paragraph(setup.t("lower.sexwork.standing.next", {
                tier: setup.t(`lower.sexwork.standing.tier.${next.id}`),
                standing: next.standing, meetings: next.meetings, regulars: next.regulars, haveRegulars: SW.regulars().length
            }));
            notices.forEach(notice => paragraph(SW.noticeText(notice)));
            const protectionKey = SW.underworldInsider() ? "insider" : career.protection.status;
            paragraph(setup.t(`lower.sexwork.standing.protection.status.${protectionKey}`, { rate: Math.round((Number(career.protection.rate) || 0) * 100) }));
            const actions = document.createElement("div"); actions.className = "central-action-list";
            if (career.tier >= 1) {
                setup.DistrictUI.addButton(actions, setup.t(career.useRoom ? "lower.sexwork.standing.room.off" : "lower.sexwork.standing.room.on", { fee: SW.ROOM_FEE }), () => {
                    career.useRoom = !career.useRoom; SW.openStatus();
                });
                SW.regulars().forEach(profile => {
                    const person = setup.NPC.personById(profile.personId);
                    setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.regular.receive", { name: SW.clientName(person), fee: SW.ROOM_FEE }),
                        () => SW.receiveRegular(profile.personId), { disabled: !SW.canReceive(profile) });
                });
            }
            if (career.protection.status === "paying") setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.protection.stop"), SW.stopPayingProtection, { className: "is-danger" });
            if (career.tier >= 3 && !career.house.open) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.house.open", { cost: SW.HOUSE_OPENING_COST }), SW.openHouse, { disabled: !SW.canOpenHouse() });
            content.appendChild(actions);
            if (career.house.open) {
                paragraph(setup.t("lower.sexwork.standing.house.summary", { workers: career.house.workers.length, max: SW.HOUSE_MAX_WORKERS, upkeep: SW.HOUSE_UPKEEP, earned: career.house.earnedTotal }));
                const houseActions = document.createElement("div"); houseActions.className = "central-action-list";
                career.house.incidents.forEach((incident, index) => {
                    const person = setup.NPC.personById(incident.personId);
                    const name = person ? SW.clientName(person) : "";
                    paragraph(setup.t("lower.sexwork.standing.house.incident", { name }));
                    setup.DistrictUI.addButton(houseActions, setup.t("lower.sexwork.standing.house.care", { name }), () => SW.answerIncident(index, true), { disabled: tokens() < 6 });
                    setup.DistrictUI.addButton(houseActions, setup.t("lower.sexwork.standing.house.ignore", { name }), () => SW.answerIncident(index, false));
                });
                SW.houseCandidates().forEach(person => setup.DistrictUI.addButton(houseActions,
                    setup.t("lower.sexwork.standing.house.recruit", { name: SW.clientName(person) }), () => SW.recruitWorker(person.id)));
                content.appendChild(houseActions);
            }
            const close = document.createElement("div"); close.className = "central-action-list";
            setup.DistrictUI.addButton(close, setup.t("context.event.continue"), () => { setup.GameModal.close(); setup.LowerDistrict.refresh(); });
            content.appendChild(close);
        }, "lower-sexwork-modal");
        return true;
    };

    SW.needsAttention = function () {
        const career = SW.career();
        return career.notices.length > 0 || career.house.incidents.length > 0;
    };

    SW.renderStanding = function (actions) {
        const state = SW.ensure();
        const career = SW.career();
        if (career.protection.pending) {
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.protection.action"), SW.openProtectionDemand, { className: "is-highlighted" });
        }
        if (state.completedMeetings > 0 || career.tier > 0) {
            setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.standing.action"), SW.openStatus, {
                className: SW.needsAttention() ? "is-highlighted" : "", disabled: Boolean(state.current)
            });
        }
    };
})();
