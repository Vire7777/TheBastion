"use strict";

/*
 * SOUPIR: The Bastion — AssemblyHouse
 * District module: events.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.AssemblyHouse.currentServiceAttendees = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    return setup.NPC.ensurePopulation().filter(person => person && person.alive && person.state
        && Number(person.state.currentLocation) === setup.AssemblyHouse.LOCATION_ID
        && ["attendingAssembly", "leadingAssembly"].includes(person.state.activity));
};

/* The existing resident's voice weights affect persuasion, never membership rules. */
setup.AssemblyHouse.recruitmentVariant = function (person, category) {
    const tones = {
        offer: ["plain", "reserved", "direct", "anxious"],
        persuasion: ["direct", "dry", "reserved", "warm"],
        accepted: ["direct", "warm", "reserved", "warm"],
        declined: ["reserved", "plain", "anxious", "direct"]
    };
    const group = Object.prototype.hasOwnProperty.call(tones, category) ? category : "offer";
    const keys = [1, 2, 3, 4].map(i => `assembly.recruitment.${group}.${i}`);
    const day = Number(setup.WorldState.currentDay()) || 1;
    const index = setup.NPC && setup.NPC.voiceLineIndex
        ? setup.NPC.voiceLineIndex(person, keys, tones[group], "assemblyRecruitment045", group, day) : -1;
    return index >= 0 ? index + 1 : 1;
};

setup.AssemblyHouse.recruitmentOffer = function (person) {
    const state = setup.AssemblyHouse.ensure();
    if (state.secret.initiated || setup.AssemblyHouse.hasBackground("fungalFanatic")) return null;
    if (!setup.AssemblyHouse.isFanaticMember(person) || !setup.AssemblyHouse.isFriend(person)) return null;
    const record = setup.AssemblyHouse.recruitmentRecord(state, person);
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (record.accepted || Number(record.declinedUntilDay) >= day || Number(record.lastOfferDay) === day) return null;
    record.lastOfferDay = day;
    record.persuasionAsked = false;
    const variant = setup.AssemblyHouse.recruitmentVariant(person, "offer");
    return { text: setup.t(`assembly.recruitment.offer.${variant}`), mode: "assemblyRecruitment" };
};

setup.AssemblyHouse.recruitmentActions = function () {
    return [
        { id: "accept", labelKey: "assembly.recruitment.accept", cssClass: "is-dangerous" },
        { id: "askWhy", labelKey: "assembly.recruitment.askWhy" },
        { id: "decline", labelKey: "assembly.recruitment.decline" }
    ];
};

setup.AssemblyHouse.resolveRecruitment = function (person, actionId) {
    const state = setup.AssemblyHouse.ensure();
    if (!setup.AssemblyHouse.isFanaticMember(person) || !setup.AssemblyHouse.isFriend(person) || state.secret.initiated) {
        return { text: setup.t("assembly.recruitment.unavailable") };
    }
    const record = setup.AssemblyHouse.recruitmentRecord(state, person);
    const variant = setup.AssemblyHouse.recruitmentVariant(person, actionId === "askWhy" ? "persuasion" : actionId === "accept" ? "accepted" : "declined");

    if (actionId === "askWhy") {
        record.persuasionAsked = true;
        return {
            text: setup.t(`assembly.recruitment.persuasion.${variant}`),
            mode: "assemblyRecruitment"
        };
    }

    if (actionId === "accept") {
        record.accepted = true;
        state.secret.discovered = true;
        state.secret.entranceInspected = true;
        state.secret.discoverySource = "friendRecruitment";
        state.secret.joinedByNpcId = person.id;
        state.secret.initiated = true;
        state.secret.cellTrust = Math.max(20, Number(state.secret.cellTrust) || 0);
        if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("patientRoot");
        state.secret.suspicion = Math.max(0, Number(state.secret.suspicion) - 8);
        setup.AssemblyHouse.CLUE_ORDER.forEach(id => {
            state.secret.clues[id] = true;
            if (!state.secret.clueSources[id]) state.secret.clueSources[id] = `recruited:${person.id}`;
        });
        state.secret.clueProgress = setup.AssemblyHouse.REQUIRED_CLUES;
        if (setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") {
            setup.SocialActions.modifyRelation(person, { affinity: 4, trust: 6, familiarity: 2 });
        }
        return { text: setup.t(`assembly.recruitment.accepted.${variant}`) };
    }

    record.declinedUntilDay = (Number(setup.WorldState.currentDay()) || 1) + 13;
    if (setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") {
        setup.SocialActions.modifyRelation(person, { trust: -1, familiarity: 1 });
    }
    return { text: setup.t(`assembly.recruitment.declined.${variant}`) };
};

setup.AssemblyHouse.discoverClue = function (id, source, silent) {
    const state = setup.AssemblyHouse.ensure();
    if (!setup.AssemblyHouse.CLUE_ORDER.includes(id) || state.secret.clues[id]) return false;
    state.secret.clues[id] = true;
    state.secret.clueSources[id] = source || "unknown";
    state.secret.clueProgress = setup.AssemblyHouse.CLUE_ORDER.filter(clueId => state.secret.clues[clueId]).length;
    if (!silent) setup.AssemblyHouse.setResult(`assembly.result.clue.${id}`, {}, "good");
    return true;
};

setup.AssemblyHouse.maybeAssemblyClue = function (id) {
    const state = setup.AssemblyHouse.ensure();
    if (state.secret.entranceInspected || setup.AssemblyHouse.hasBackground("fungalFanatic")) return false;
    const familiarity = Number(state.public.familiarity[id]) || 0;
    const clueByAssembly = {
        circle: ["borrowedNames", 8],
        ashWitnesses: ["whiteThread", 10],
        humListeners: ["underfloorHum", 8],
        lastFlame: ["sweetRot", 10]
    };
    const definition = clueByAssembly[id];
    if (!definition || familiarity < definition[1]) return false;
    return setup.AssemblyHouse.discoverClue(definition[0], `assembly:${id}`);
};

setup.AssemblyHouse.attend = function (id, confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.serviceOpen() || id !== setup.AssemblyHouse.currentAssembly() || Number(state.public.lastAttendDay[id]) === day) return false;
    const sermonIndex = setup.AssemblyHouse.sermonIndex(id, day);
    const activityOptions = { intensity: "sedentary", heat: "warm", skills: ["willpower", "oratory", "learning"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(60, activityOptions, () => setup.AssemblyHouse.attend(id, true))) return true;
    const activity = setup.AssemblyHouse.perform(60, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`assembly.${id}.name`), showPay: false });
    state.public.lastAttendDay[id] = day;
    state.public.lastSermon = { id, index: sermonIndex, day };
    setup.AssemblyHouse.changeFamiliarity(id, 4 + (id === "circle" && setup.AssemblyHouse.hasBackground("circleMember") ? 2 : 0));
    setup.Reputation.district.change(12, 1);
    setup.AssemblyHouse.setResult(
        setup.AssemblyHouse.sermonKey(id, sermonIndex),
        {},
        "good",
        "assembly.sermon.resultTitle",
        { assembly: setup.t(`assembly.${id}.name`), number: sermonIndex + 1 }
    );
    setup.AssemblyHouse.maybeAssemblyClue(id);
    setup.AssemblyHouse.refresh();
    return true;
};

setup.AssemblyHouse.discuss = function (id) {
    const state = setup.AssemblyHouse.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.clergyPresent() || Number(state.public.lastTalkDay[id]) === day) return false;
    state.public.lastTalkDay[id] = day;
    const activity = setup.AssemblyHouse.perform(30, { intensity: "sedentary", heat: "warm", skills: ["oratory", "persuasion", "learning"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`assembly.${id}.name`), showPay: false });
    const score = setup.AssemblyHouse.skill("oratory") * 3
        + setup.AssemblyHouse.skill("persuasion") * 2
        + setup.AssemblyHouse.skill("learning")
        + setup.Utils.randomInt(1, 12)
        + setup.Difficulty.rollModifier();
    if (score >= 12) {
        setup.AssemblyHouse.changeFamiliarity(id, 4);
        setup.Reputation.district.change(12, 1);
        setup.AssemblyHouse.setResult(`assembly.result.discuss.${id}.success`, {}, "good");
        setup.AssemblyHouse.maybeAssemblyClue(id);
    } else {
        setup.AssemblyHouse.changeFamiliarity(id, 1);
        setup.AssemblyHouse.setResult(`assembly.result.discuss.${id}.failure`, {}, "neutral");
    }
    setup.AssemblyHouse.refresh();
    return true;
};

setup.AssemblyHouse.volunteer = function (id, confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.serviceOpen() || id !== setup.AssemblyHouse.currentAssembly() || Number(state.public.lastVolunteerDay[id]) === day) return false;
    const activityOptions = { intensity: "light", heat: "warm", skills: ["endurance", "crafting", "agility"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(90, activityOptions, () => setup.AssemblyHouse.volunteer(id, true))) return true;
    state.public.lastVolunteerDay[id] = day;
    const activity = setup.AssemblyHouse.perform(90, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.action.volunteer"), showPay: false });
    setup.AssemblyHouse.changeFamiliarity(id, 6);
    setup.Reputation.district.change(12, 3);
    setup.AssemblyHouse.setResult(`assembly.result.volunteer.${id}`, {}, "good");
    setup.AssemblyHouse.maybeAssemblyClue(id);
    setup.AssemblyHouse.refresh();
    return true;
};

setup.AssemblyHouse.searchLocked = function () {
    return Number(setup.AssemblyHouse.ensure().secret.lockedUntilDay) >= (Number(setup.WorldState.currentDay()) || 1);
};

setup.AssemblyHouse.searchForWhispers = function () {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.publicOpen() || secret.entranceInspected || Number(secret.clueProgress) >= setup.AssemblyHouse.REQUIRED_CLUES || setup.AssemblyHouse.searchLocked() || Number(secret.lastSearchDay) === day) return false;
    secret.lastSearchDay = day;
    const activity = setup.AssemblyHouse.perform(45, { intensity: "light", heat: "warm", skills: ["observation", "mycology", "deception", "learning"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.secret.search"), showPay: false });
    const progress = Number(secret.clueProgress) || 0;
    const score = setup.AssemblyHouse.skill("observation") * 3
        + setup.AssemblyHouse.skill("learning") * 2
        + setup.AssemblyHouse.skill("mycology") * 2
        + setup.AssemblyHouse.skill("deception")
        + Math.floor((Number(state.public.familiarity.circle) || 0) / 6)
        + setup.Utils.randomInt(1, 12)
        + setup.Difficulty.rollModifier();
    const difficulty = 10 + (progress * 3);
    if (score >= difficulty) {
        const missing = setup.AssemblyHouse.CLUE_ORDER.filter(id => !secret.clues[id]);
        const clue = missing[Math.abs(setup.Utils.stringHash(`assembly-clue:${day}:${progress}`)) % missing.length];
        setup.AssemblyHouse.discoverClue(clue, "search");
        secret.suspicion = Math.max(0, Number(secret.suspicion) - 2);
    } else {
        secret.suspicion = setup.Utils.clamp(Number(secret.suspicion) + 6 + progress * 2, 0, 100);
        setup.Reputation.district.change(12, -1);
        if (secret.suspicion >= 25) secret.lockedUntilDay = day + 2;
        setup.AssemblyHouse.setResult(secret.suspicion >= 25 ? "assembly.result.search.locked" : "assembly.result.search.failure", {}, "bad");
    }
    setup.AssemblyHouse.refresh("BastionAssemblyHouse");
    return true;
};

setup.AssemblyHouse.inspectServiceNiche = function () {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (secret.entranceInspected || Number(secret.clueProgress) < setup.AssemblyHouse.REQUIRED_CLUES || setup.AssemblyHouse.searchLocked() || Number(secret.lastInspectionDay) === day) return false;
    secret.lastInspectionDay = day;
    const activity = setup.AssemblyHouse.perform(30, { intensity: "light", heat: "warm", skills: ["observation", "mycology", "stealth", "deception"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.secret.inspect"), showPay: false });
    const score = setup.AssemblyHouse.skill("observation") * 3
        + setup.AssemblyHouse.skill("mycology") * 3
        + setup.AssemblyHouse.skill("stealth") * 2
        + setup.AssemblyHouse.skill("deception")
        + setup.Utils.randomInt(1, 10) + setup.Difficulty.rollModifier();
    if (score >= 17) {
        secret.discovered = true;
        secret.entranceInspected = true;
        secret.discoverySource = "investigation";
        secret.suspicion = Math.max(0, Number(secret.suspicion) - 5);
        setup.AssemblyHouse.setResult("assembly.result.inspect.success", {}, "good");
    } else {
        secret.suspicion = setup.Utils.clamp(Number(secret.suspicion) + 15, 0, 100);
        secret.lockedUntilDay = day + 2;
        setup.Reputation.district.change(12, -3);
        if (setup.WorldState.section("councilHouse") && typeof setup.WorldState.section("councilHouse") === "object") {
            setup.WorldState.section("councilHouse").suspicion = setup.Utils.clamp(Number(setup.WorldState.section("councilHouse").suspicion) + 4, 0, 100);
        }
        setup.AssemblyHouse.setResult("assembly.result.inspect.failure", {}, "bad");
    }
    setup.AssemblyHouse.refresh("BastionAssemblyHouse");
    return true;
};

setup.AssemblyHouse.enterCell = function () {
    const state = setup.AssemblyHouse.ensure();
    if (!setup.AssemblyHouse.canEnterCell()) return false;
    const activity = setup.AssemblyHouse.perform(15, { intensity: "light", heat: "cool" });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.secret.enter"), showPay: false });
    state.secret.visits += 1;
    Engine.play("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.attendRootLitany = function (confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.cellMeetingOpen() || Number(secret.lastLitanyDay) === day) return false;
    const activityOptions = { intensity: "sedentary", heat: "cool", skills: ["composure", "mycology", "deception"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(60, activityOptions, () => setup.AssemblyHouse.attendRootLitany(true))) return true;
    secret.lastLitanyDay = day;
    const activity = setup.AssemblyHouse.perform(60, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.cell.action.litany"), showPay: false });
    secret.cellTrust = setup.Utils.clamp(Number(secret.cellTrust) + (secret.initiated ? 4 : 2), -100, 100);
    setup.AssemblyHouse.setResult(secret.initiated ? "assembly.cell.result.litany.initiated" : "assembly.cell.result.litany.outsider", {}, "good");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.serveCell = function (confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.cellMeetingOpen() || Number(secret.lastServiceDay) === day) return false;
    const activityOptions = { intensity: "light", heat: "cool", skills: ["stealth", "mycology", "deception", "crafting"] };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(90, activityOptions, () => setup.AssemblyHouse.serveCell(true))) return true;
    secret.lastServiceDay = day;
    const activity = setup.AssemblyHouse.perform(90, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("assembly.cell.action.serve"), showPay: false });
    const score = setup.AssemblyHouse.skill("stealth") * 2 + setup.AssemblyHouse.skill("mycology") * 2 + setup.AssemblyHouse.skill("deception") * 2 + setup.AssemblyHouse.skill("crafting") + setup.Utils.randomInt(1, 10) + setup.Difficulty.rollModifier();
    if (score >= 11) {
        secret.cellTrust = setup.Utils.clamp(Number(secret.cellTrust) + 5, -100, 100);
        setup.AssemblyHouse.setResult("assembly.cell.result.serve.success", {}, "good");
    } else {
        secret.cellTrust = setup.Utils.clamp(Number(secret.cellTrust) - 1, -100, 100);
        setup.AssemblyHouse.setResult("assembly.cell.result.serve.failure", {}, "neutral");
    }
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.studyCell = function () {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(secret.lastStudyDay) === day) return false;
    secret.lastStudyDay = day;
    setup.AssemblyHouse.perform(30, { intensity: "sedentary", heat: "cool", skills: ["learning", "mycology"] });
    secret.cellTrust = setup.Utils.clamp(Number(secret.cellTrust) + 1, -100, 100);
    setup.AssemblyHouse.setResult("assembly.cell.result.study", {}, "good");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.requestInitiation = function () {
    const state = setup.AssemblyHouse.ensure();
    const secret = state.secret;
    if (secret.initiated || Number(secret.cellTrust) < 10) return false;
    const score = setup.AssemblyHouse.skill("deception") * 2
        + setup.AssemblyHouse.skill("mycology") * 3
        + setup.AssemblyHouse.skill("willpower") * 2
        + setup.Utils.randomInt(1, 10) + setup.Difficulty.rollModifier();
    setup.AssemblyHouse.perform(45, { intensity: "sedentary", heat: "cool", skills: ["deception", "mycology", "composure"] });
    if (score >= 15) {
        secret.initiated = true;
        secret.cellTrust = Math.max(15, Number(secret.cellTrust) || 0);
        if (setup.Achievements?.noteFlag) setup.Achievements.noteFlag("patientRoot");
        setup.AssemblyHouse.setResult("assembly.cell.result.initiation.success", {}, "good");
    } else {
        secret.cellTrust = setup.Utils.clamp(Number(secret.cellTrust) - 4, -100, 100);
        setup.AssemblyHouse.setResult("assembly.cell.result.initiation.failure", {}, "bad");
    }
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.fanaticOrderContextKey = function (id) {
    if (id === "burnerTributePrep" && setup.ExpeditionYard && typeof setup.ExpeditionYard.currentBurnerTribute === "function") {
        const tribute = setup.ExpeditionYard.currentBurnerTribute();
        if (tribute && tribute.announced) return "tribute";
    }
    const sabotage = setup.Sabotage && typeof setup.Sabotage.definition === "function" ? setup.Sabotage.definition(id) : null;
    const sectors = sabotage && sabotage.pressure ? Object.keys(sabotage.pressure) : [];
    if (setup.EconomicPressure && typeof setup.EconomicPressure.score === "function") {
        if (sectors.some(sector => setup.EconomicPressure.score(sector) <= -1)) return "abundance";
        if (sectors.some(sector => setup.EconomicPressure.score(sector) >= 2)) return "pressure";
    }
    if (["gateRoster", "convoyStores", "archiveRoster"].includes(id)) return "security";
    return "routine";
};

setup.AssemblyHouse.fanaticOrderGiverCandidates = function (definition, day) {
    const state = setup.AssemblyHouse.ensure();
    const targetId = Object.keys(setup.AssemblyHouse.FANATIC_ORDERS).find(id => setup.AssemblyHouse.FANATIC_ORDERS[id] === definition) || null;
    const actors = typeof setup.AssemblyHouse.fanaticActorCandidates === "function"
        ? setup.AssemblyHouse.fanaticActorCandidates(state, day)
        : setup.AssemblyHouse.ensureFanaticMembers(state).map(id => setup.NPC.personById(id)).filter(Boolean);
    return actors.slice().sort((left, right) => {
        const leftAccess = targetId && typeof setup.AssemblyHouse.fanaticAccessScore === "function" ? setup.AssemblyHouse.fanaticAccessScore(left, targetId) : 0;
        const rightAccess = targetId && typeof setup.AssemblyHouse.fanaticAccessScore === "function" ? setup.AssemblyHouse.fanaticAccessScore(right, targetId) : 0;
        if (rightAccess !== leftAccess) return rightAccess - leftAccess;
        const lh = Math.abs(setup.Utils.stringHash(`root-giver:${day}:${targetId}:${left.id}`));
        const rh = Math.abs(setup.Utils.stringHash(`root-giver:${day}:${targetId}:${right.id}`));
        return lh - rh || String(left.id).localeCompare(String(right.id));
    });
};

setup.AssemblyHouse.selectFanaticOrderGiver = function (id, day) {
    const definition = setup.AssemblyHouse.orderDefinition(id);
    if (!definition) return null;
    return setup.AssemblyHouse.fanaticOrderGiverCandidates(definition, day)[0] || null;
};

setup.AssemblyHouse.playerOrderOfferReady = function (day) {
    const state = setup.AssemblyHouse.ensure();
    const lastActionDay = Math.max(0, Number(state.secret.autonomy.lastActionDay) || 0);
    return !lastActionDay || Number(day) - lastActionDay >= 3;
};

setup.AssemblyHouse.fanaticPlayerOrderWeight = function (id, day) {
    let weight = typeof setup.AssemblyHouse.fanaticTargetWeight === "function" ? setup.AssemblyHouse.fanaticTargetWeight(id, day) : 10;
    const context = setup.AssemblyHouse.fanaticOrderContextKey(id);
    if (context === "abundance") weight += 5;
    else if (context === "pressure") weight += 2;
    else if (context === "tribute") weight += 8;
    return Math.max(1, weight);
};

setup.AssemblyHouse.pickPlayerFanaticOrder = function (eligible, day, trust) {
    const weighted = [];
    eligible.forEach(id => {
        const weight = setup.AssemblyHouse.fanaticPlayerOrderWeight(id, day);
        for (let index = 0; index < weight; index += 1) weighted.push(id);
    });
    if (!weighted.length) return eligible[0] || null;
    const roll = setup.RNG.unitFrom(`root-player-order:${day}:${trust}:${eligible.join("|")}`);
    return weighted[Math.min(weighted.length - 1, Math.floor(roll * weighted.length))];
};

/* The cell's instructions belong in the player's PRIVATE task list;
 * no public register or NPC knowledge is created by recording them. */
setup.AssemblyHouse.fanaticTaskId = function (order) {
    return order ? `fanatic:${order.id}:${Number(order.acceptedDay) || 1}` : null;
};
setup.AssemblyHouse.syncOrderTask = function (order) {
    if (!order || !order.id || !setup.Tasks || typeof setup.Tasks.upsert !== "function") return null;
    const definition = setup.AssemblyHouse.orderDefinition(order.id);
    if (!definition) return null;
    const doneInField = ["completed", "failed", "expired"].includes(order.status);
    const progressKey = order.status === "expired" ? "task.fanatic.expiredReport"
        : doneInField ? "task.fanatic.awaitingReport" : "task.fanatic.prepare";
    const key = `assembly.fanatic.order.${order.id}.field`;
    return setup.Tasks.upsert({
        id: setup.AssemblyHouse.fanaticTaskId(order),
        type: "fanaticOrder", secret: true,
        orderId: order.id,
        titleKey: `assembly.fanatic.order.${order.id}.name`,
        descriptionKey: key,
        progressKey,
        progressValues: { earliestDay: order.earliestDay, deadlineDay: order.deadlineDay },
        locationId: doneInField ? setup.AssemblyHouse.LOCATION_ID : Number(definition.locationId),
        deadline: { day: Number(order.deadlineDay) || 1, hour: 23, minute: 59 },
        received: { day: Number(order.acceptedDay) || 1, hour: 0, minute: 0 },
        status: "active"
    });
};
setup.AssemblyHouse.rememberOrder = function (order, phase, values) {
    if (!order || !setup.Chronicle) return;
    const id = setup.AssemblyHouse.fanaticTaskId(order);
    const key = `task.fanatic.memory.${phase}`;
    const extra = Object.assign({
        earliestDay: Number(order.earliestDay),
        deadlineDay: Number(order.deadlineDay)
    }, values || {});
    setup.Chronicle.note(`${id}:${phase}`, `assembly.fanatic.order.${order.id}.name`, key, extra,
        { kind: "mission", family: "fanatic-order", locationId: setup.AssemblyHouse.LOCATION_ID });
};

setup.AssemblyHouse.requestOrder = function () {
    const state = setup.AssemblyHouse.ensure();
    const orders = state.secret.orders;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!state.secret.initiated || !setup.AssemblyHouse.cellMeetingOpen() || orders.active || orders.pendingId || Number(orders.lastOfferDay) === day) return false;
    if (!setup.AssemblyHouse.playerOrderOfferReady(day)) {
        setup.AssemblyHouse.setResult("assembly.fanatic.order.preparing", {}, "neutral");
        setup.AssemblyHouse.refresh("AssemblyRootCell");
        return false;
    }
    const eligible = setup.AssemblyHouse.eligibleOrders();
    if (!eligible.length) {
        setup.AssemblyHouse.setResult("assembly.fanatic.order.none", {}, "neutral");
        setup.AssemblyHouse.refresh("AssemblyRootCell");
        return false;
    }
    const id = setup.AssemblyHouse.pickPlayerFanaticOrder(eligible, day, Number(state.secret.cellTrust) || 0);
    const giver = setup.AssemblyHouse.selectFanaticOrderGiver(id, day);
    if (!giver) {
        setup.AssemblyHouse.setResult("assembly.fanatic.order.noGiver", {}, "neutral");
        setup.AssemblyHouse.refresh("AssemblyRootCell");
        return false;
    }
    const pending = {
        id,
        giverId: giver.id,
        briefingKey: setup.AssemblyHouse.fanaticOrderContextKey(id),
        offeredDay: day
    };
    orders.pending = pending;
    orders.pendingId = id;
    orders.lastOfferDay = day;
    if (setup.NPC && typeof setup.NPC.revealPublicName === "function") setup.NPC.revealPublicName(giver);
    setup.AssemblyHouse.setResult(`assembly.fanatic.briefing.${pending.briefingKey}`, {
        giver: setup.World.encounterName(giver),
        target: setup.t(`assembly.fanatic.order.${id}.name`)
    }, "bad", "assembly.fanatic.order.offerTitle");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.acceptPendingOrder = function () {
    const state = setup.AssemblyHouse.ensure();
    const orders = state.secret.orders;
    const pending = orders.pending || (orders.pendingId ? { id: orders.pendingId, giverId: null, briefingKey: "routine" } : null);
    const id = pending && pending.id;
    const definition = setup.AssemblyHouse.orderDefinition(id);
    if (!state.secret.initiated || !id || !definition || orders.active) return false;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const lastActionDay = Math.max(0, Number(state.secret.autonomy.lastActionDay) || 0);
    const earliestDay = Math.max(day, lastActionDay ? lastActionDay + 6 : day);
    const deadlineDay = earliestDay + 2 + (Math.abs(setup.Utils.stringHash(`root-deadline:${day}:${id}`)) % 2);
    orders.active = {
        id,
        status: "active",
        acceptedDay: day,
        earliestDay,
        deadlineDay,
        giverId: pending.giverId || null,
        briefingKey: pending.briefingKey || "routine",
        attempts: 0,
        preparations: {},
        methodId: null,
        successBonus: 0,
        detectionModifier: 0,
        outcome: null,
        discovered: false,
        partial: false
    };
    orders.pending = null;
    orders.pendingId = null;
    orders.fieldResult = null;
    state.secret.autonomy.playerOrderReserved = true;
    setup.AssemblyHouse.syncOrderTask(orders.active);
    setup.AssemblyHouse.rememberOrder(orders.active, "accepted");
    const giver = setup.AssemblyHouse.orderGiver(orders.active);
    setup.AssemblyHouse.setResult("assembly.fanatic.order.acceptedTimed", {
        order: setup.t(`assembly.fanatic.order.${id}.name`),
        giver: giver ? setup.World.encounterName(giver) : setup.t("assembly.fanatic.order.giverUnknown"),
        earliest: setup.GameCalendar.formatDate(earliestDay),
        deadline: setup.GameCalendar.formatDate(deadlineDay)
    }, "bad");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.declinePendingOrder = function () {
    const state = setup.AssemblyHouse.ensure();
    const pending = state.secret.orders.pending;
    if (!state.secret.orders.pendingId) return false;
    const giver = setup.AssemblyHouse.orderGiver(pending);
    state.secret.orders.pending = null;
    state.secret.orders.pendingId = null;
    state.secret.cellTrust = setup.Utils.clamp(Number(state.secret.cellTrust) - 1, -100, 100);
    if (giver && setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") {
        setup.SocialActions.modifyRelation(giver, { trust: -1, familiarity: 1 });
    }
    setup.AssemblyHouse.setResult("assembly.fanatic.order.declined", {}, "neutral");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.expireActiveOrder = function (state, day) {
    const source = state || setup.AssemblyHouse.ensure();
    const active = source.secret.orders.active;
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    if (!active || active.status !== "active" || currentDay <= Number(active.deadlineDay)) return false;
    active.status = "expired";
    active.outcome = "expired";
    active.resolvedDay = currentDay;
    source.secret.autonomy.playerOrderReserved = false;
    source.secret.autonomy.nextActionDay = Math.max(Number(source.secret.autonomy.nextActionDay) || 0, currentDay + 3);
    source.secret.orders.fieldResult = { key: "assembly.fanatic.field.expired", values: {}, tone: "bad" };
    setup.AssemblyHouse.syncOrderTask(active);
    setup.AssemblyHouse.rememberOrder(active, "expired");
    return true;
};

setup.AssemblyHouse.preparationSkills = function (definition, preparation) {
    const skills = Object.assign({}, preparation && preparation.skills || {});
    if (preparation && preparation.usesTechnicalSkill && definition && definition.technicalSkill) {
        skills[definition.technicalSkill] = Math.max(Number(skills[definition.technicalSkill]) || 0, 2);
    }
    return skills;
};

setup.AssemblyHouse.scoreSkillWeights = function (skills, channel) {
    return Object.entries(skills || {}).reduce((score, entry) => score + setup.AssemblyHouse.skill(entry[0]) * Number(entry[1]), 0)
        + setup.RNG.int(1, 10, channel || "patient-root-player") + setup.Difficulty.rollModifier();
};

setup.AssemblyHouse.prepareOrder = function (preparationId, refreshPassage, confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const active = state.secret.orders.active;
    if (!active || active.status !== "active") return false;
    if (setup.AssemblyHouse.expireActiveOrder(state)) return false;
    const definition = setup.AssemblyHouse.orderDefinition(active.id);
    const preparation = setup.AssemblyHouse.orderPreparation(preparationId);
    if (!definition || !preparation || !(definition.preparations || []).includes(preparationId) || active.preparations[preparationId]) return false;
    const skills = setup.AssemblyHouse.preparationSkills(definition, preparation);
    const activityOptions = { intensity: "light", heat: "normal", skills: Object.keys(skills) };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(preparation.duration, activityOptions, () => setup.AssemblyHouse.prepareOrder(preparationId, refreshPassage, true))) return true;
    const activity = setup.AssemblyHouse.perform(preparation.duration, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`assembly.fanatic.prep.${preparationId}.name`), showPay: false });
    const score = setup.AssemblyHouse.scoreSkillWeights(skills, "patient-root-player-preparation");
    const success = score >= Number(preparation.difficulty);
    const detectedChance = setup.Utils.clamp((success ? 0.04 : 0.10) + (Number(state.secret.autonomy.heat) || 0) * 0.0015, 0.02, 0.28);
    const detected = setup.RNG.next("patient-root-player-preparation-detection") < detectedChance;
    active.preparations[preparationId] = { day: Number(setup.WorldState.currentDay()) || 1, success, detected };
    if (success) {
        active.successBonus += Number(preparation.successBonus) || 0;
        active.detectionModifier += Number(preparation.detectionModifier) || 0;
    } else {
        active.detectionModifier += 0.02;
    }
    if (detected) {
        state.secret.suspicion = setup.Utils.clamp(Number(state.secret.suspicion) + 3, 0, 100);
        if (setup.CouncilHouse && typeof setup.CouncilHouse.ensure === "function") {
            const council = setup.CouncilHouse.ensure();
            council.suspicion = setup.Utils.clamp(Number(council.suspicion) + 2, 0, 100);
        }
    }
    state.secret.orders.fieldResult = {
        key: detected ? "assembly.fanatic.prep.detected" : success ? "assembly.fanatic.prep.success" : "assembly.fanatic.prep.failure",
        values: { preparation: setup.t(`assembly.fanatic.prep.${preparationId}.name`) },
        tone: detected ? "bad" : success ? "good" : "neutral"
    };
    setup.AssemblyHouse.refresh(refreshPassage || State.passage);
    return true;
};

setup.AssemblyHouse.selectOrderMethod = function (methodId, refreshPassage) {
    const state = setup.AssemblyHouse.ensure();
    const active = state.secret.orders.active;
    if (!active || active.status !== "active") return false;
    const definition = setup.AssemblyHouse.orderDefinition(active.id);
    const method = setup.AssemblyHouse.orderMethod(methodId);
    if (!definition || !method || method.targetId !== active.id || !(definition.methods || []).includes(methodId)) return false;
    active.methodId = methodId;
    state.secret.orders.fieldResult = { key: "assembly.fanatic.method.selected", values: { method: setup.t(`assembly.fanatic.method.${methodId}.name`) }, tone: "neutral" };
    setup.AssemblyHouse.refresh(refreshPassage || State.passage);
    return true;
};

setup.AssemblyHouse.registerPlayerFanaticOperation = function (state, active, outcome, discovered, publicKnown) {
    const autonomy = state.secret.autonomy;
    const day = Number(setup.WorldState.currentDay()) || 1;
    autonomy.playerOrderReserved = false;
    autonomy.lastActionDay = day;
    autonomy.serial = (Number(autonomy.serial) || 0) + 1;
    autonomy.nextActionDay = day + 6 + setup.RNG.int(0, 2, "patient-root-player-next-operation");
    if (discovered) autonomy.heat = setup.Utils.clamp(Number(autonomy.heat) + 7, 0, 100);
    else if (outcome !== "failed") autonomy.heat = setup.Utils.clamp(Number(autonomy.heat) + 2, 0, 100);
    return setup.AssemblyHouse.fanaticAutonomyRecord({
        id: `root-player-${day}-${autonomy.serial}`,
        day,
        targetId: active.id,
        locationId: Number((setup.Sabotage.definition(active.id) || {}).locationId) || 0,
        actorId: "player",
        source: "player",
        success: outcome === "success",
        partial: outcome === "partial",
        discovered: Boolean(discovered),
        caught: false,
        publicKnown: Boolean(publicKnown),
        status: `${outcome}${discovered ? "Discovered" : "Hidden"}`
    });
};

setup.AssemblyHouse.applyPlayerSabotageEffect = function (active, definition, method, outcome, discovered, investigated) {
    if (!setup.Sabotage || typeof setup.Sabotage.activate !== "function") return null;
    const partial = outcome === "partial";
    const effect = setup.Sabotage.activate(active.id, {
        source: "patientRootPlayer",
        duration: Math.max(1, Number(method.effectDays || definition.effectDays) - (partial ? 1 : 0)),
        locationId: Number(definition.locationId) || 0,
        severity: partial ? 1 : Math.max(1, Number(method.severity) || 1),
        openInvestigation: Boolean(investigated),
        discovered: Boolean(discovered),
        outcome
    });
    if (effect) effect.discovered = Boolean(discovered);
    if (active.id === "burnerTributePrep" && setup.ExpeditionYard && typeof setup.ExpeditionYard.changeBurnerTension === "function") {
        setup.ExpeditionYard.changeBurnerTension(partial ? 2 : 3 + Math.max(1, Number(method.severity) || 1), "patientRootTributeSabotagePlayer");
    }
    return effect;
};

setup.AssemblyHouse.performSabotage = function (locationId, refreshPassage, confirmed) {
    const state = setup.AssemblyHouse.ensure();
    const orders = state.secret.orders;
    const active = orders.active;
    if (!state.secret.initiated || !active || active.status !== "active") return false;
    if (setup.AssemblyHouse.expireActiveOrder(state)) {
        setup.AssemblyHouse.refresh(refreshPassage || State.passage);
        return false;
    }
    const day = Number(setup.WorldState.currentDay()) || 1;
    const definition = setup.AssemblyHouse.orderDefinition(active.id);
    if (!definition || Number(definition.locationId) !== Number(locationId)) return false;
    if (day < Number(active.earliestDay)) {
        orders.fieldResult = { key: "assembly.fanatic.field.tooEarly", values: { date: setup.GameCalendar.formatDate(active.earliestDay) }, tone: "neutral" };
        setup.AssemblyHouse.refresh(refreshPassage || State.passage);
        return false;
    }
    const method = setup.AssemblyHouse.orderMethod(active.methodId);
    if (!method || method.targetId !== active.id) {
        orders.fieldResult = { key: "assembly.fanatic.field.chooseMethod", values: {}, tone: "neutral" };
        setup.AssemblyHouse.refresh(refreshPassage || State.passage);
        return false;
    }
    const activityOptions = { intensity: "light", heat: active.id === "forgeBellows" ? "hot" : "normal", skills: Object.keys(method.skills || {}) };
    if (!confirmed && setup.Survival && setup.Survival.confirmRiskyActivity(method.duration, activityOptions, () => setup.AssemblyHouse.performSabotage(locationId, refreshPassage, true))) return true;
    active.attempts = (Number(active.attempts) || 0) + 1;
    const activity = setup.AssemblyHouse.perform(method.duration, activityOptions);
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t(`assembly.fanatic.order.${active.id}.name`), showPay: false });
    const score = setup.AssemblyHouse.scoreSkillWeights(method.skills || {}, "patient-root-player-sabotage") + Number(active.successBonus || 0);
    const margin = score - Number(method.difficulty);
    const outcome = margin >= 0 ? "success" : margin >= -3 ? "partial" : "failed";
    const detectionBase = Number(method.detection) || 0.15;
    const outcomeDetection = outcome === "failed" ? 0.10 : outcome === "partial" ? 0.05 : 0;
    const detectionChance = setup.Utils.clamp(detectionBase + Number(active.detectionModifier || 0) + outcomeDetection + (Number(state.secret.autonomy.heat) || 0) * 0.002, 0.03, 0.58);
    const discovered = setup.RNG.next("patient-root-player-sabotage-detection") < detectionChance;
    const damageNoticeChance = outcome === "success" ? 0.48 : outcome === "partial" ? 0.30 : 0;
    const publicKnown = discovered || (damageNoticeChance > 0 && setup.RNG.next("patient-root-player-damage-noticed") < damageNoticeChance);
    const investigated = discovered || publicKnown;
    let effect = null;
    if (outcome !== "failed") effect = setup.AssemblyHouse.applyPlayerSabotageEffect(active, definition, method, outcome, discovered, investigated);
    else if (discovered && setup.Sabotage && typeof setup.Sabotage.registerAttemptIncident === "function") {
        setup.Sabotage.registerAttemptIncident(active.id, { outcome: "failedAttempt", locationId: definition.locationId, suspicion: 3 });
    }
    if (discovered) {
        state.secret.suspicion = setup.Utils.clamp(Number(state.secret.suspicion) + (outcome === "failed" ? 12 : 8), 0, 100);
        if (setup.CouncilHouse && typeof setup.CouncilHouse.ensure === "function") {
            const council = setup.CouncilHouse.ensure();
            council.suspicion = setup.Utils.clamp(Number(council.suspicion) + (outcome === "failed" ? 5 : 3), 0, 100);
        }
    }
    active.status = outcome === "failed" ? "failed" : "completed";
    active.outcome = outcome;
    active.partial = outcome === "partial";
    active.discovered = discovered;
    active.investigated = investigated;
    active.resolvedDay = day;
    setup.AssemblyHouse.syncOrderTask(active);
    setup.AssemblyHouse.rememberOrder(active, `field-${outcome}`, { detectedKey: discovered ? "task.fanatic.detected" : "" });
    setup.AssemblyHouse.registerPlayerFanaticOperation(state, active, outcome, discovered, publicKnown);
    orders.fieldResult = {
        key: `assembly.fanatic.field.outcome.${outcome}${discovered ? "Discovered" : "Hidden"}`,
        values: { target: setup.t(`assembly.fanatic.order.${active.id}.name`), method: setup.t(`assembly.fanatic.method.${active.methodId}.name`) },
        tone: outcome === "failed" || discovered ? "bad" : outcome === "partial" ? "neutral" : "good"
    };
    setup.AssemblyHouse.refresh(refreshPassage || State.passage);
    return Boolean(effect || outcome === "failed");
};

setup.AssemblyHouse.grantFanaticOrderReward = function (active) {
    if (!active || !["success", "partial"].includes(active.outcome)) return null;
    const trust = Number(setup.AssemblyHouse.ensure().secret.cellTrust) || 0;
    const roll = setup.RNG.unitFrom(`root-reward:${active.id}:${active.resolvedDay}:${trust}`);
    if (roll >= 0.28) return null;
    if (roll < 0.10 && setup.Careers && typeof setup.Careers.grantRations === "function") {
        setup.Careers.grantRations(1);
        return "ration";
    }
    if (roll < 0.20 && setup.Careers && typeof setup.Careers.grantWater === "function") {
        setup.Careers.grantWater(1);
        return "water";
    }
    setup.Economy.changeTokens(2);
    return "tokens";
};

setup.AssemblyHouse.reportOrder = function () {
    const state = setup.AssemblyHouse.ensure();
    const orders = state.secret.orders;
    const active = orders.active;
    if (!active || !["completed", "failed", "expired"].includes(active.status) || !setup.AssemblyHouse.cellMeetingOpen()) return false;
    const history = setup.AssemblyHouse.orderHistory(orders, active.id);
    history.lastResolvedDay = Number(setup.WorldState.currentDay()) || 1;
    const giver = setup.AssemblyHouse.orderGiver(active);
    let trustDelta = 0;
    let resultKey = "assembly.fanatic.order.report.failure";
    if (active.outcome === "success") {
        history.completed += 1;
        orders.completed += 1;
        trustDelta = active.discovered ? 6 : 8;
        resultKey = active.discovered ? "assembly.fanatic.order.report.successDiscovered" : "assembly.fanatic.order.report.success";
    } else if (active.outcome === "partial") {
        history.completed += 1;
        orders.completed += 1;
        trustDelta = active.discovered ? 3 : 5;
        resultKey = active.discovered ? "assembly.fanatic.order.report.partialDiscovered" : "assembly.fanatic.order.report.partial";
    } else {
        history.failed += 1;
        orders.failed += 1;
        trustDelta = active.outcome === "expired" ? -5 : active.discovered ? -5 : -2;
        resultKey = active.outcome === "expired" ? "assembly.fanatic.order.report.expired" : active.discovered ? "assembly.fanatic.order.report.failureDiscovered" : "assembly.fanatic.order.report.failure";
    }
    state.secret.cellTrust = setup.Utils.clamp(Number(state.secret.cellTrust) + trustDelta, -100, 100);
    if (giver && setup.SocialActions && typeof setup.SocialActions.modifyRelation === "function") {
        setup.SocialActions.modifyRelation(giver, active.outcome === "success" ? { trust: 3, respect: 3, familiarity: 2 }
            : active.outcome === "partial" ? { trust: 1, respect: 1, familiarity: 2 }
                : { trust: -2, respect: -1, familiarity: 1 });
    }
    const reward = setup.AssemblyHouse.grantFanaticOrderReward(active);
    setup.AssemblyHouse.setResult(resultKey, {
        order: setup.t(`assembly.fanatic.order.${active.id}.name`),
        reward: reward ? setup.t(`assembly.fanatic.reward.${reward}`) : setup.t("assembly.fanatic.reward.none")
    }, active.outcome === "success" && !active.discovered ? "good" : "bad");
    const task = setup.AssemblyHouse.syncOrderTask(active);
    if (task) {
        if (["success", "partial"].includes(active.outcome)) setup.Tasks.complete(task.id);
        else setup.Tasks.fail(task.id, active.outcome || "failed");
    }
    setup.AssemblyHouse.rememberOrder(active, `reported-${active.outcome || "failed"}`);
    orders.active = null;
    orders.fieldResult = null;
    state.secret.autonomy.playerOrderReserved = false;
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};

setup.AssemblyHouse.abandonOrder = function () {
    const state = setup.AssemblyHouse.ensure();
    const orders = state.secret.orders;
    if (!orders.active || orders.active.status !== "active") return false;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const abandoned = orders.active;
    const task = setup.AssemblyHouse.syncOrderTask(abandoned);
    if (task) setup.Tasks.fail(task.id, "abandoned");
    setup.AssemblyHouse.rememberOrder(abandoned, "abandoned");
    const history = setup.AssemblyHouse.orderHistory(orders, orders.active.id);
    history.failed += 1;
    history.lastResolvedDay = day;
    orders.failed += 1;
    orders.active = null;
    orders.fieldResult = null;
    state.secret.autonomy.playerOrderReserved = false;
    state.secret.autonomy.nextActionDay = Math.max(Number(state.secret.autonomy.nextActionDay) || 0, day + 3);
    state.secret.cellTrust = setup.Utils.clamp(Number(state.secret.cellTrust) - 6, -100, 100);
    setup.AssemblyHouse.setResult("assembly.fanatic.order.abandoned", {}, "bad");
    setup.AssemblyHouse.refresh("AssemblyRootCell");
    return true;
};


/* -------------------------------------------------------------------------
 * Public event: a nervous young priest has to lead tonight's sermon without
 * the older cleric who normally carries the difficult passages. The player
 * may walk away, listen, offer help, and then supply three doctrinal prompts.
 * The actual answers depend on the public cult scheduled for the evening.
 * ---------------------------------------------------------------------- */
setup.AssemblyHouse.SERMON_HELP_QUIZ = Object.freeze({
    circle: Object.freeze([
        Object.freeze({ id: "round", correct: "spread", answers: ["spread", "harden", "burn"] }),
        Object.freeze({ id: "saiman", correct: "layDownFire", answers: ["layDownFire", "commandHumus", "killCrocheuse"] }),
        Object.freeze({ id: "communion", correct: "acceptNeed", answers: ["acceptNeed", "ownLives", "sealDoors"] })
    ]),
    ashWitnesses: Object.freeze([
        Object.freeze({ id: "accused", correct: "notProven", answers: ["notProven", "alreadyGuilty", "bestForgotten"] }),
        Object.freeze({ id: "passive", correct: "hidesResponsibility", answers: ["hidesResponsibility", "honorsDead", "preventsRumors"] }),
        Object.freeze({ id: "memory", correct: "principle", answers: ["principle", "weakness", "forgiveness"] })
    ]),
    humListeners: Object.freeze([
        Object.freeze({ id: "attention", correct: "noticesPatterns", answers: ["noticesPatterns", "predictsIntentions", "rejectsDoubt"] }),
        Object.freeze({ id: "discipline", correct: "notAboutUs", answers: ["notAboutUs", "everyChangeWarning", "silenceMeansGone"] }),
        Object.freeze({ id: "context", correct: "whereStand", answers: ["whereStand", "whoIsGuilty", "whichGodSpeaks"] })
    ]),
    lastFlame: Object.freeze([
        Object.freeze({ id: "discipline", correct: "purificationFire", answers: ["purificationFire", "painDeath", "faithFear"] }),
        Object.freeze({ id: "vigilance", correct: "scraperPrayer", answers: ["scraperPrayer", "closedEyes", "sacredFuel"] }),
        Object.freeze({ id: "mastery", correct: "restraint", answers: ["restraint", "largestBlaze", "burnFirst"] })
    ])
});

setup.AssemblyHouse.youngSermonPriests = function (assemblyId) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const id = setup.AssemblyHouse.ASSEMBLIES.includes(assemblyId) ? assemblyId : setup.AssemblyHouse.currentAssembly();
    return setup.NPC.ensurePopulation().filter(person => {
        if (!person || !person.alive || !person.state) return false;
        if (Number(person.age) < 18 || Number(person.age) > 32) return false;
        if (setup.NPC.ensureCultAffiliation(person) !== id) return false;
        if (Number(person.state.currentLocation) !== setup.AssemblyHouse.LOCATION_ID) return false;
        return ["attendingAssembly", "leadingAssembly", "preparingProcession", "debatingDoctrine"].includes(person.state.activity);
    });
};

setup.AssemblyHouse.youngSermonPriest = function (assemblyId) {
    const candidates = setup.AssemblyHouse.youngSermonPriests(assemblyId);
    if (!candidates.length) return null;
    const day = Number(setup.WorldState.currentDay()) || 1;
    const selected = candidates.slice().sort((first, second) => {
        const firstClergy = ["priest", "preacher"].includes(first.occupation) ? 0 : 1;
        const secondClergy = ["priest", "preacher"].includes(second.occupation) ? 0 : 1;
        if (firstClergy !== secondClergy) return firstClergy - secondClergy;
        const a = Math.abs(setup.Utils.stringHash(`assembly-young-sermon:${day}:${assemblyId}:${first.id}`));
        const b = Math.abs(setup.Utils.stringHash(`assembly-young-sermon:${day}:${assemblyId}:${second.id}`));
        return a - b || String(first.id).localeCompare(String(second.id));
    })[0];
    if (!["priest", "preacher"].includes(selected.occupation)) {
        selected.religiousRole = "youngPriest";
    }
    return selected;
};

setup.AssemblyHouse.sermonHelperActor = function (instance) {
    return setup.NPC.personById((instance && instance.actorIds || [])[0]) || null;
};

setup.AssemblyHouse.sermonHelperName = function (instance) {
    const priest = setup.AssemblyHouse.sermonHelperActor(instance);
    return priest ? setup.NPC.displayName(priest) : setup.t("assembly.context.youngPriest.generic");
};

setup.AssemblyHouse.sermonHelpQuiz = function (assemblyId) {
    return setup.AssemblyHouse.SERMON_HELP_QUIZ[assemblyId] || setup.AssemblyHouse.SERMON_HELP_QUIZ.circle;
};

setup.AssemblyHouse.sermonHelpQuestion = function (instance) {
    const quiz = setup.AssemblyHouse.sermonHelpQuiz(instance && instance.assemblyId);
    return quiz[Math.max(0, Math.min(quiz.length - 1, Number(instance && instance.questionIndex) || 0))];
};

setup.AssemblyHouse.sermonHelpAnswerOrder = function (instance, question) {
    const answers = Array.isArray(question && question.answers) ? question.answers.slice() : [];
    const seed = `${instance && instance.instanceId || "assembly-sermon"}:${instance && instance.questionIndex || 0}`;
    return answers.sort((left, right) => {
        const a = Math.abs(setup.Utils.stringHash(`${seed}:${left}`));
        const b = Math.abs(setup.Utils.stringHash(`${seed}:${right}`));
        return a - b || String(left).localeCompare(String(right));
    });
};

setup.AssemblyHouse.markYoungSermonDay = function () {
    setup.ContextEvents.setFact("assemblyYoungSermonDay", Number(setup.WorldState.currentDay()) || 1);
};

setup.AssemblyHouse.youngSermonEligible = function () {
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (!setup.AssemblyHouse.serviceOpen()) return false;
    if (Number(setup.ContextEvents.fact("assemblyYoungSermonDay", 0)) === day) return false;
    return Boolean(setup.AssemblyHouse.youngSermonPriest(setup.AssemblyHouse.currentAssembly()));
};

setup.AssemblyHouse.createYoungSermonInstance = function () {
    const assemblyId = setup.AssemblyHouse.currentAssembly();
    const priest = setup.AssemblyHouse.youngSermonPriest(assemblyId);
    if (!priest) return null;
    return {
        actorIds: [priest.id],
        assemblyId,
        questionIndex: 0,
        correctAnswers: 0,
        answered: []
    };
};

setup.AssemblyHouse.finishYoungSermon = function (instance, outcome, textKey, tone, details) {
    setup.ContextEvents.showResult(instance, {
        outcome,
        tone: tone || "neutral",
        title: setup.t("assembly.context.youngPriest.result.title"),
        text: setup.t(textKey, Object.assign({
            name: setup.AssemblyHouse.sermonHelperName(instance),
            cult: setup.t(`assembly.${instance.assemblyId}.name`)
        }, details || {})),
        details: details || {}
    });
    return true;
};

setup.AssemblyHouse.leaveYoungPriest = function (instance, afterQuestion) {
    return setup.AssemblyHouse.finishYoungSermon(
        instance,
        afterQuestion ? "askedThenLeft" : "passedBy",
        afterQuestion ? "assembly.context.youngPriest.result.leaveAfterAsk" : "assembly.context.youngPriest.result.pass",
        "neutral",
        { stage: afterQuestion ? "afterAsk" : "initial" }
    );
};

setup.AssemblyHouse.renderYoungPriestProblem = function (instance) {
    setup.ContextEvents.openScene(setup.t("assembly.context.youngPriest.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("assembly.context.youngPriest.problem", {
            name: setup.AssemblyHouse.sermonHelperName(instance),
            cult: setup.t(`assembly.${instance.assemblyId}.name`)
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("assembly.context.youngPriest.leave"), () => setup.AssemblyHouse.leaveYoungPriest(instance, true));
        setup.ContextEvents.addButton(actions, setup.t("assembly.context.youngPriest.help"), () => setup.AssemblyHouse.startYoungPriestSermon(instance), { className: "is-highlighted" });
        content.appendChild(actions);
    }, "assembly-young-priest-problem");
    return true;
};

setup.AssemblyHouse.renderYoungPriestEncounter = function (instance) {
    setup.AssemblyHouse.markYoungSermonDay();
    setup.ContextEvents.openScene(setup.t("assembly.context.youngPriest.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("assembly.context.youngPriest.scene", {
            name: setup.AssemblyHouse.sermonHelperName(instance),
            cult: setup.t(`assembly.${instance.assemblyId}.name`)
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("assembly.context.youngPriest.pass"), () => setup.AssemblyHouse.leaveYoungPriest(instance, false));
        setup.ContextEvents.addButton(actions, setup.t("assembly.context.youngPriest.ask"), () => setup.AssemblyHouse.renderYoungPriestProblem(instance), { className: "is-highlighted" });
        content.appendChild(actions);
    }, "assembly-young-priest-encounter");
    return true;
};

setup.AssemblyHouse.startYoungPriestSermon = function (instance) {
    instance.questionIndex = 0;
    instance.correctAnswers = 0;
    instance.answered = [];
    return setup.AssemblyHouse.renderYoungPriestQuestion(instance);
};

setup.AssemblyHouse.renderYoungPriestQuestion = function (instance) {
    const question = setup.AssemblyHouse.sermonHelpQuestion(instance);
    if (!question) return setup.AssemblyHouse.resolveYoungPriestSermon(instance);
    const number = (Number(instance.questionIndex) || 0) + 1;
    setup.ContextEvents.openScene(setup.t("assembly.context.youngPriest.sermonTitle", { number }), content => {
        if (number === 1) {
            setup.ContextEvents.paragraph(content, setup.t("assembly.context.youngPriest.sermonBegin", {
                name: setup.AssemblyHouse.sermonHelperName(instance),
                cult: setup.t(`assembly.${instance.assemblyId}.name`)
            }), "context-event-lead");
        }
        setup.ContextEvents.paragraph(content, setup.t(`assembly.context.youngPriest.${instance.assemblyId}.${question.id}.prompt`));
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.AssemblyHouse.sermonHelpAnswerOrder(instance, question).forEach(answerId => {
            setup.ContextEvents.addButton(
                actions,
                setup.t(`assembly.context.youngPriest.${instance.assemblyId}.${question.id}.answer.${answerId}`),
                () => setup.AssemblyHouse.answerYoungPriestQuestion(instance, answerId)
            );
        });
        content.appendChild(actions);
    }, "assembly-young-priest-sermon");
    return true;
};

setup.AssemblyHouse.answerYoungPriestQuestion = function (instance, answerId) {
    const question = setup.AssemblyHouse.sermonHelpQuestion(instance);
    if (!question || !question.answers.includes(answerId)) return false;
    const correct = answerId === question.correct;
    if (correct) instance.correctAnswers = (Number(instance.correctAnswers) || 0) + 1;
    if (!Array.isArray(instance.answered)) instance.answered = [];
    instance.answered.push({ questionId: question.id, answerId, correct });
    instance.questionIndex = (Number(instance.questionIndex) || 0) + 1;
    if (instance.questionIndex >= setup.AssemblyHouse.sermonHelpQuiz(instance.assemblyId).length) {
        return setup.AssemblyHouse.resolveYoungPriestSermon(instance);
    }
    return setup.AssemblyHouse.renderYoungPriestQuestion(instance);
};

setup.AssemblyHouse.promoteYoungPriestFriendly = function (person) {
    if (!person || !person.alive) return false;
    const relationKey = setup.NPC.playerRelationKey(person);
    if (["friendly", "friend", "closeFriend"].includes(relationKey)) return false;
    const relation = setup.Reputation.individual.ensure(person);
    setup.Reputation.individual.change(person, {
        familiarity: Math.max(0, 30 - (Number(relation.familiarity) || 0)),
        affinity: Math.max(0, 15 - (Number(relation.affinity) || 0)),
        trust: Math.max(0, 10 - (Number(relation.trust) || 0)),
        respect: 4
    });
    const knowledge = setup.NPC.ensureKnowledge(person);
    knowledge.nameLevel = Math.max(1, Number(knowledge.nameLevel) || 0);
    knowledge.name = true;
    return true;
};

setup.AssemblyHouse.resolveYoungPriestSermon = function (instance) {
    const priest = setup.AssemblyHouse.sermonHelperActor(instance);
    const correct = Math.max(0, Math.min(3, Number(instance.correctAnswers) || 0));
    if (!priest) {
        return setup.AssemblyHouse.finishYoungSermon(instance, "cancelled", "assembly.context.youngPriest.result.missing", "neutral", { correct });
    }

    if (correct === 3) {
        setup.AssemblyHouse.promoteYoungPriestFriendly(priest);
        setup.Reputation.district.change(setup.AssemblyHouse.LOCATION_ID, 2, "youngPriestSermonPerfect");
        setup.AssemblyHouse.changeFamiliarity(instance.assemblyId, 3);
        return setup.AssemblyHouse.finishYoungSermon(
            instance,
            "perfect",
            "assembly.context.youngPriest.result.perfect",
            "good",
            { correct, districtReputation: 2 }
        );
    }

    if (correct === 2) {
        return setup.AssemblyHouse.finishYoungSermon(
            instance,
            "mixed",
            "assembly.context.youngPriest.result.mixed",
            "neutral",
            { correct }
        );
    }

    setup.Reputation.individual.change(priest, {
        familiarity: 3,
        affinity: -8,
        trust: -6,
        respect: -5,
        resentment: 4
    });
    setup.Reputation.district.change(setup.AssemblyHouse.LOCATION_ID, -2, "youngPriestSermonFailure");
    setup.AssemblyHouse.changeFamiliarity(instance.assemblyId, -2);
    return setup.AssemblyHouse.finishYoungSermon(
        instance,
        "failed",
        "assembly.context.youngPriest.result.failed",
        "bad",
        { correct, districtReputation: -2 }
    );
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "assembly_nervous_young_priest",
        family: "assembly_public_service",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 9,
        trigger: { locationIds: [setup.AssemblyHouse.LOCATION_ID], passages: ["BastionAssemblyHouse"] },
        isEligible() {
            return setup.AssemblyHouse.youngSermonEligible();
        },
        createInstance() {
            return setup.AssemblyHouse.createYoungSermonInstance();
        },
        open(instance) {
            return setup.AssemblyHouse.renderYoungPriestEncounter(instance);
        }
    });
}


/* Conversation extension: recruitment into the Assembly House's hidden cell. */
setup.ConversationProviders.register({
    id: "assemblyRecruitment",
    priority: 120,
    initialResult(person) {
        const offer = setup.AssemblyHouse.recruitmentOffer(person);
        if (!offer) return null;
        return {
            text: [setup.NPC.conversationOpening(person), offer.text].join("\n\n"),
            mode: "assemblyRecruitment"
        };
    },
    mode(person, result) {
        if (result.mode !== "assemblyRecruitment") return null;
        return {
            preemptActive: true,
            groups: [{
                headingKey: "assembly.recruitment.category",
                actions: setup.AssemblyHouse.recruitmentActions(person).map(action => ({
                    id: `assemblyHouse:${action.id}`,
                    labelKey: action.labelKey,
                    variables: action.variables,
                    cssClass: action.cssClass
                }))
            }]
        };
    },
    resolveAction(person, actionId) {
        const prefix = "assemblyHouse:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        return setup.AssemblyHouse.resolveRecruitment(person, String(actionId).slice(prefix.length));
    }
});

/* -------------------------------------------------------------------------
 * Patient Root autonomous world activity.
 *
 * The cell exists independently of the player. Its adult members periodically
 * attempt sabotage using the same systemic consequences as player orders.
 * Most details remain hidden from the player; only public damage, arrests and
 * rumours are exposed through ContextEvents.
 * ---------------------------------------------------------------------- */
setup.AssemblyHouse.fanaticAutonomy = function () {
    return setup.AssemblyHouse.ensure().secret.autonomy;
};

setup.AssemblyHouse.fanaticAutonomyRecord = function (record) {
    const autonomy = setup.AssemblyHouse.fanaticAutonomy();
    autonomy.history.push(record);
    if (autonomy.history.length > 40) autonomy.history.splice(0, autonomy.history.length - 40);
    return record;
};

setup.AssemblyHouse.fanaticCompromisedCount = function (day) {
    const autonomy = setup.AssemblyHouse.fanaticAutonomy();
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    return Object.values(autonomy.compromised || {}).filter(untilDay => Number(untilDay) >= currentDay).length;
};

setup.AssemblyHouse.fanaticActorCandidates = function (state, day) {
    const source = state || setup.AssemblyHouse.ensure();
    const currentDay = Math.max(1, Number(day) || Number(setup.WorldState.currentDay()) || 1);
    const compromised = source.secret.autonomy.compromised || {};
    return setup.AssemblyHouse.ensureFanaticMembers(source)
        .map(id => setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(id) : null)
        .filter(person => person && person.alive && Number(person.age) >= 18 && (!compromised[person.id] || Number(compromised[person.id]) < currentDay));
};

setup.AssemblyHouse.fanaticRecentTargets = function (autonomy, count) {
    return (autonomy.history || []).slice(-Math.max(1, Number(count) || 3)).map(entry => entry.targetId).filter(Boolean);
};

setup.AssemblyHouse.fanaticTargetCandidates = function (autonomy, day) {
    const recent = new Set(setup.AssemblyHouse.fanaticRecentTargets(autonomy, 3));
    const pool = setup.AssemblyHouse.FANATIC_AUTONOMY_TARGETS.filter(id => {
        if (!setup.Sabotage || !setup.Sabotage.definition(id)) return false;
        if (setup.Sabotage.isActive(id)) return false;
        return !recent.has(id);
    });
    return pool.length ? pool : setup.AssemblyHouse.FANATIC_AUTONOMY_TARGETS.filter(id => setup.Sabotage && setup.Sabotage.definition(id) && !setup.Sabotage.isActive(id));
};

setup.AssemblyHouse.fanaticTargetWeight = function (id, day) {
    const definition = setup.Sabotage.definition(id) || {};
    let weight = 10;
    if (["warehouseSpores", "waterCistern", "insectMash", "kitchenGrinder"].includes(id)) weight += 4;
    if (["cutterBrake", "myceliumProcessor"].includes(id)) weight += 3;
    if (["gateRoster", "convoyStores", "burnerTributePrep"].includes(id)) weight += 2;
    if (id === "burnerTributePrep" && setup.ExpeditionYard && typeof setup.ExpeditionYard.currentBurnerTribute === "function") {
        const tribute = setup.ExpeditionYard.currentBurnerTribute();
        const days = tribute ? Number(tribute.dueDay) - Number(day) : 99;
        if (tribute && tribute.announced && days >= 0 && days <= 3) weight += 10;
        else weight = Math.max(2, weight - 5);
    }
    if (Number(definition.locationId) === setup.AssemblyHouse.LOCATION_ID) weight = 0;
    return Math.max(0, weight);
};

setup.AssemblyHouse.pickFanaticTarget = function (autonomy, day) {
    const candidates = setup.AssemblyHouse.fanaticTargetCandidates(autonomy, day);
    if (!candidates.length) return null;
    const weighted = [];
    candidates.forEach(id => {
        const weight = setup.AssemblyHouse.fanaticTargetWeight(id, day);
        for (let index = 0; index < weight; index += 1) weighted.push(id);
    });
    if (!weighted.length) return candidates[0];
    const roll = setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:target`);
    return weighted[Math.min(weighted.length - 1, Math.floor(roll * weighted.length))];
};

setup.AssemblyHouse.fanaticAccessScore = function (person, targetId) {
    const definition = setup.Sabotage.definition(targetId) || {};
    const targetLocation = Number(definition.locationId) || 0;
    const workLocation = Number(person && person.workLocation) || 0;
    const homeLocation = Number(person && person.homeLocation) || 0;
    let score = 0;
    if (workLocation === targetLocation) score += 3;
    if (homeLocation === targetLocation) score += 1;
    const occupation = String(person && person.occupation || "");
    const useful = {
        forgeBellows: ["smith", "mechanic", "maintenance"],
        workshopMechanism: ["smith", "mechanic", "maintenance"],
        insectMash: ["insectKeeper", "cook"],
        myceliumProcessor: ["myceliumHarvester", "burner"],
        cutterBrake: ["myceliumHarvester", "maintenance"],
        waterCistern: ["warehouseWorker", "cook", "guard"],
        warehouseSpores: ["warehouseWorker", "scavenger"],
        gateRoster: ["guard", "politicalAdviser"],
        kitchenGrinder: ["cook", "insectKeeper"],
        archiveRoster: ["politicalAdviser", "priest", "preacher"],
        libraryCollection: ["politicalAdviser", "priest", "preacher"],
        convoyStores: ["scavenger", "guard", "burner"],
        burnerTributePrep: ["guard", "politicalAdviser", "burner", "scavenger"]
    };
    if ((useful[targetId] || []).includes(occupation)) score += 1;
    return score;
};

setup.AssemblyHouse.pickFanaticActor = function (actors, targetId, autonomy, day) {
    if (!actors.length) return null;
    const ranked = actors.map(person => ({
        person,
        access: setup.AssemblyHouse.fanaticAccessScore(person, targetId),
        noise: setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:actor:${person.id}`)
    })).sort((a, b) => b.access - a.access || a.noise - b.noise || String(a.person.id).localeCompare(String(b.person.id)));
    /* Good access matters, but the same best-placed member does not perform
       every operation. Choose among the strongest few. */
    const top = ranked.slice(0, Math.min(3, ranked.length));
    const roll = setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:actor-pick`);
    return top[Math.min(top.length - 1, Math.floor(roll * top.length))].person;
};

setup.AssemblyHouse.fanaticScheduleNext = function (autonomy, day, activeMembers) {
    const members = Math.max(1, Number(activeMembers) || 1);
    const compromised = setup.AssemblyHouse.fanaticCompromisedCount(day);
    const heat = setup.Utils.clamp(Number(autonomy.heat) || 0, 0, 100);
    const serial = Number(autonomy.serial) || 0;

    /* The Patient Root is a clandestine cell, not a disaster generator. A
       normal operation needs roughly a week of observation and preparation.
       A strong, cool cell can very rarely exploit a second opportunity four
       days later, but four days is the absolute floor: no rolling seven-day
       window can ever contain more than two autonomous attempts. */
    const rapidWindow = members >= 6 && compromised === 0 && heat < 20
        && setup.RNG.unitFrom(`patient-root:${day}:${serial}:tempo`) < 0.12;
    let delay;
    if (rapidWindow) {
        delay = 4;
    } else {
        let base = members >= 6 ? 6 : members >= 4 ? 7 : 8;
        if (heat >= 50) base += 2;
        else if (heat >= 25) base += 1;
        const spread = 2 + Math.min(2, compromised);
        const extra = Math.floor(setup.RNG.unitFrom(`patient-root:${day}:${serial}:next`) * (spread + 1));
        delay = base + extra;
    }
    autonomy.nextActionDay = day + Math.max(4, delay);
    return autonomy.nextActionDay;
};

setup.AssemblyHouse.applyAutonomousFanaticSuccess = function (targetId, actor, day, access, options) {
    const order = setup.AssemblyHouse.orderDefinition(targetId) || {};
    const settings = options || {};
    const partial = Boolean(settings.partial);
    const severity = partial ? 1 : access >= 3 ? 2 : 1;
    const effect = setup.Sabotage.activate(targetId, {
        source: "patientRootAutonomous",
        duration: Math.max(1, (Number(order.effectDays) || 2) - (partial ? 1 : 0)),
        locationId: Number(order.locationId) || Number((setup.Sabotage.definition(targetId) || {}).locationId) || 0,
        severity,
        openInvestigation: settings.openInvestigation !== undefined ? Boolean(settings.openInvestigation) : false,
        discovered: Boolean(settings.discovered),
        outcome: partial ? "partial" : "damage"
    });
    if (targetId === "burnerTributePrep" && setup.ExpeditionYard && typeof setup.ExpeditionYard.changeBurnerTension === "function") {
        setup.ExpeditionYard.changeBurnerTension(partial ? 2 : 3 + severity, "patientRootTributeSabotage");
    }
    return effect;
};

setup.AssemblyHouse.compromiseFanaticMember = function (state, actor, day, severity) {
    if (!actor) return 0;
    const autonomy = state.secret.autonomy;
    const duration = 10 + Math.max(0, Number(severity) || 0) * 3
        + Math.floor(setup.RNG.unitFrom(`patient-root:${day}:compromise:${actor.id}`) * 8);
    autonomy.compromised[actor.id] = day + duration;
    state.secret.fanaticNpcIds = state.secret.fanaticNpcIds.filter(id => id !== actor.id);
    autonomy.heat = setup.Utils.clamp((Number(autonomy.heat) || 0) + 14 + Math.max(0, Number(severity) || 0) * 4, 0, 100);
    state.secret.suspicion = setup.Utils.clamp((Number(state.secret.suspicion) || 0) + 8, 0, 100);
    if (setup.CouncilHouse && typeof setup.CouncilHouse.ensure === "function") {
        const council = setup.CouncilHouse.ensure();
        council.suspicion = setup.Utils.clamp((Number(council.suspicion) || 0) + 8, 0, 100);
    }
    return duration;
};

setup.AssemblyHouse.runAutonomousFanaticOperation = function (state, day) {
    const autonomy = state.secret.autonomy;
    const actors = setup.AssemblyHouse.fanaticActorCandidates(state, day);
    if (actors.length < 2) {
        setup.AssemblyHouse.fanaticScheduleNext(autonomy, day, actors.length || 1);
        return null;
    }
    const targetId = setup.AssemblyHouse.pickFanaticTarget(autonomy, day);
    if (!targetId) {
        setup.AssemblyHouse.fanaticScheduleNext(autonomy, day, actors.length);
        return null;
    }
    const actor = setup.AssemblyHouse.pickFanaticActor(actors, targetId, autonomy, day);
    const access = setup.AssemblyHouse.fanaticAccessScore(actor, targetId);
    const heat = setup.Utils.clamp(Number(autonomy.heat) || 0, 0, 100);
    const successChance = setup.Utils.clamp(0.58 + access * 0.07 - heat * 0.0025, 0.30, 0.82);
    const successRoll = setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:success:${targetId}:${actor.id}`);
    const success = successRoll < successChance;
    const partial = !success && successRoll < Math.min(0.94, successChance + 0.12);
    const detectionBase = success ? 0.12 : partial ? 0.17 : 0.22;
    const detectionChance = setup.Utils.clamp(detectionBase + heat * 0.003 - access * 0.025, 0.05, 0.52);
    const detectionRoll = setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:detect:${targetId}:${actor.id}`);
    const discovered = detectionRoll < detectionChance;
    const caughtChance = discovered ? (success ? 0.22 : partial ? 0.32 : 0.48) : 0;
    const caught = discovered && setup.RNG.unitFrom(`patient-root:${day}:${Number(autonomy.serial) || 0}:caught:${targetId}:${actor.id}`) < caughtChance;
    const effect = (success || partial) ? setup.AssemblyHouse.applyAutonomousFanaticSuccess(targetId, actor, day, access, { partial, openInvestigation: false, discovered }) : null;
    if (effect && discovered) effect.discovered = true;
    let compromisedDays = 0;
    if (caught) compromisedDays = setup.AssemblyHouse.compromiseFanaticMember(state, actor, day, success ? 2 : partial ? 1 : 1);
    else if (discovered) {
        autonomy.heat = setup.Utils.clamp(heat + (success ? 7 : partial ? 6 : 5), 0, 100);
        state.secret.suspicion = setup.Utils.clamp((Number(state.secret.suspicion) || 0) + 3, 0, 100);
    } else if (success || partial) autonomy.heat = setup.Utils.clamp(heat + (success ? 2 : 1), 0, 100);

    const publicKnown = Boolean(caught || discovered || ((success || partial) && setup.RNG.unitFrom(`patient-root:${day}:${targetId}:damage-noticed`) < (success ? 0.56 : 0.36)));
    if (effect && (discovered || publicKnown) && setup.Sabotage && typeof setup.Sabotage.openInvestigation === "function") {
        setup.Sabotage.openInvestigation(effect, { outcome: partial ? "partial" : "damage", discovered, suspicion: discovered ? 3 : 2 });
    } else if (!effect && discovered && setup.Sabotage && typeof setup.Sabotage.registerAttemptIncident === "function") {
        setup.Sabotage.registerAttemptIncident(targetId, { outcome: "failedAttempt", suspicion: 3 });
    }
    const record = setup.AssemblyHouse.fanaticAutonomyRecord({
        id: `root-auto-${day}-${Number(autonomy.serial) || 0}`,
        day,
        targetId,
        locationId: Number((setup.Sabotage.definition(targetId) || {}).locationId) || 0,
        actorId: actor.id,
        success,
        partial,
        discovered,
        caught,
        publicKnown,
        access,
        compromisedDays,
        status: success ? (caught ? "successCaught" : discovered ? "successDiscovered" : "successHidden")
            : partial ? (caught ? "partialCaught" : discovered ? "partialDiscovered" : "partialHidden")
                : (caught ? "failedCaught" : discovered ? "failedDiscovered" : "failedHidden")
    });
    autonomy.serial = (Number(autonomy.serial) || 0) + 1;
    autonomy.lastActionDay = day;
    setup.AssemblyHouse.fanaticScheduleNext(autonomy, day, setup.AssemblyHouse.fanaticActorCandidates(state, day).length);
    return record;
};


setup.AssemblyHouse.processFanaticAutonomyDay = function (state, day) {
    const autonomy = state.secret.autonomy;
    autonomy.heat = Math.max(0, (Number(autonomy.heat) || 0) - 2);
    setup.AssemblyHouse.expireActiveOrder(state, day);
    const playerOrder = state.secret.orders && state.secret.orders.active;
    if (autonomy.playerOrderReserved && playerOrder && playerOrder.status === "active") {
        autonomy.lastProcessedDay = Math.max(Number(autonomy.lastProcessedDay) || 0, day);
        return null;
    }
    if (!Number(autonomy.nextActionDay)) {
        /* First autonomous operation is also given preparation time. */
        autonomy.nextActionDay = day + 5 + Math.floor(setup.RNG.unitFrom(`patient-root:${day}:initial-next`) * 4);
        autonomy.lastProcessedDay = day;
        return null;
    }
    let result = null;
    if (day >= Number(autonomy.nextActionDay)) result = setup.AssemblyHouse.runAutonomousFanaticOperation(state, day);
    autonomy.lastProcessedDay = Math.max(Number(autonomy.lastProcessedDay) || 0, day);
    return result;
};

setup.AssemblyHouse.onFanaticAutonomyTimeStep = function () {
    if (!setup.WorldState.hasSeenMap || !setup.WorldState.hasSeenMap()) return null;
    const currentDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    /* Autonomy is a DAILY simulation. The hook still fires every 15 minutes,
       but a completed day has no new action to process. Avoid expensive
       population/roster normalization 95 extra times each day. Use the live
       semantic section, not a cross-save cache, so save loads and day changes
       immediately invalidate this check. Gameplay that needs the current
       roster still calls AssemblyHouse.ensure() directly. */
    const existing = setup.NPCState.section("assemblyHouse");
    const secret = existing && existing.secret;
    const rosterIds = secret && secret.fanaticNpcIds;
    const compromised = secret && secret.autonomy && secret.autonomy.compromised;
    const population = setup.NPCState.population();
    /* A death or newly compromised member must still cause an immediate
       rebuild, exactly as the original unconditional ensure() did. */
    const rosterReady = Array.isArray(rosterIds) && rosterIds.length > 0 && rosterIds.every(id => {
        const member = population.find(person => person && person.id === id);
        return Boolean(member && member.alive && member.hiddenAffiliations
            && member.hiddenAffiliations.fungalFanatic
            && (!compromised || !compromised[id] || Number(compromised[id]) < currentDay));
    });
    if (rosterReady && existing && Number(existing.version) === setup.AssemblyHouse.VERSION
        && existing.public && secret && secret.autonomy
        && Number(secret.autonomy.version) === 2
        && Number(secret.autonomy.lastProcessedDay) >= currentDay) return null;
    const state = setup.AssemblyHouse.ensure();
    const autonomy = state.secret.autonomy;
    let startDay = Math.max(1, Number(autonomy.lastProcessedDay) + 1);
    if (Number(autonomy.lastProcessedDay) <= 0) startDay = currentDay;
    let result = null;
    for (let day = startDay; day <= currentDay; day += 1) result = setup.AssemblyHouse.processFanaticAutonomyDay(state, day) || result;
    return result;
};

setup.AssemblyHouse.recentPublicFanaticIncident = function (maxAge) {
    const autonomy = setup.AssemblyHouse.fanaticAutonomy();
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const age = Math.max(1, Number(maxAge) || 4);
    return (autonomy.history || []).slice().reverse().find(entry => entry && entry.publicKnown && day - Number(entry.day) <= age && !autonomy.rumorMarkers[entry.id]) || null;
};

setup.AssemblyHouse.createFanaticRumorInstance = function () {
    const incident = setup.AssemblyHouse.recentPublicFanaticIncident(4);
    if (!incident || !setup.World || typeof setup.World.presentPeople !== "function") return null;
    const people = setup.World.presentPeople().filter(person => person && person.alive && Number(person.age) >= 18);
    if (!people.length) return null;
    const person = people[Math.floor(setup.RNG.unitFrom(`patient-root-rumor:${incident.id}`) * people.length)];
    return { incidentId: incident.id, personId: person.id, targetId: incident.targetId, status: incident.status, caught: incident.caught, success: incident.success };
};

setup.AssemblyHouse.openFanaticRumor = function (instance) {
    const autonomy = setup.AssemblyHouse.fanaticAutonomy();
    const incident = (autonomy.history || []).find(entry => entry.id === instance.incidentId);
    const person = setup.NPC.personById(instance.personId);
    if (!incident || !person) return false;
    autonomy.rumorMarkers[incident.id] = true;
    const variant = incident.caught ? "caught" : incident.success ? "damage" : incident.partial ? "partial" : "attempt";
    setup.ContextEvents.openScene(setup.t("assembly.fanatic.rumor.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("assembly.fanatic.rumor.approach", { name: setup.NPC.displayName ? setup.NPC.displayName(person) : person.name }), "context-event-lead");
        setup.ContextEvents.paragraph(content, setup.t(`assembly.fanatic.rumor.${variant}`, { target: setup.t(`sabotage.effect.${incident.targetId}.name`) }));
        setup.ContextEvents.paragraph(content, setup.t("assembly.fanatic.rumor.uncertain"));
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => setup.ContextEvents.finish(instance, "heard", { incidentId: incident.id }));
        content.appendChild(actions);
    }, "assembly-fanatic-rumor");
    return true;
};

if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    /* Burner diplomacy is resolved first (35). Fanatic damage then exists before
       daily prices/economy (30) and personal NPC economy (25). */
    setup.WorldTimeHooks.register("patientRootAutonomy", () => setup.AssemblyHouse.onFanaticAutonomyTimeStep(), 34);
}

/* Public Patient Root incidents are now circulated by the shared RumourSystem. */
