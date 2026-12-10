"use strict";

/*
 * SOUPIR: The Bastion — InsectWorks
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.InsectWorks.hasInsectKeeperBackground = function (character) {
    const source = character || (setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : setup.PlayerState.character());
    if (!source || typeof source !== "object") return false;
    const identifier = value => {
        if (typeof value === "string") return value;
        if (value && typeof value.id === "string") return value.id;
        return "";
    };
    return [
        source.occupation,
        source.occupationId,
        source.formerOccupation,
        source.background,
        source.publicBackground,
        setup.WorldState.occupation()
    ].some(value => identifier(value) === "insectKeeper");
};

setup.InsectWorks.grantBackgroundPitAccess = function (state, character) {
    if (!state || !setup.InsectWorks.hasInsectKeeperBackground(character)) return false;
    state.pit.discovered = true;
    state.pit.clueProgress = 3;
    state.pit.discoverySource = "background";
    state.clues.codedMarks = true;
    state.clues.missingFeed = true;
    state.clues.fighterCages = true;
    return true;
};

setup.InsectWorks.defaultState = function () {
    return {
        version: setup.InsectWorks.VERSION,
        dailyDay: 0,
        dailySeed: 1,
        lastResult: null,
        currentDescriptionVariant: 1,
        lastHandledTravelSerial: 0,
        observations: { cages: 0, nursery: 0, processing: 0, feed: 0 },
        observedAreaDays: {},
        clues: { codedMarks: false, missingFeed: false, fighterCages: false, handlerPayments: false },
        casualJobsCompleted: 0,
        casualJobsFailed: 0,
        salvageLastDay: 0,
        careerTrial: { day: 0, id: null, attempted: false },
        rationDay: 0,
        rationPurchases: 0,
        career: {
            grade: -1,
            shifts: 0,
            standing: 0,
            lastWorkedDay: 0,
            supervisorId: null,
            teamIds: [],
            pendingPromotion: null
        },
        pit: {
            discovered: false,
            clueProgress: 0,
            lastSearchDay: 0,
            standing: 0,
            visits: 0,
            bouts: 0,
            wins: 0,
            losses: 0,
            currentBout: null,
            lastBoutSessionDay: 0,
            lastVisitSessionDay: 0,
            lastBet: null,
            inspectedBout: -1,
            riggingKnown: false,
            riggingSide: null,
            discoverySource: null,
            revealedByNpcId: null,
            entranceInspected: false
        }
    };
};

setup.InsectWorks.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.insectWorks || typeof variables.insectWorks !== "object") {
        variables.insectWorks = setup.InsectWorks.defaultState();
    }
    const state = variables.insectWorks;
    const defaults = setup.InsectWorks.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    const ensureBranch = (key, branchDefaults) => {
        if (!state[key] || typeof state[key] !== "object" || Array.isArray(state[key])) state[key] = {};
        return setup.Utils.ensureDefaults(state[key], branchDefaults);
    };
    ensureBranch("observations", defaults.observations);
    ensureBranch("observedAreaDays", defaults.observedAreaDays);
    ensureBranch("clues", defaults.clues);
    ensureBranch("career", defaults.career);
    state.career.teamIds = Array.isArray(state.career.teamIds) ? state.career.teamIds : [];
    ensureBranch("careerTrial", defaults.careerTrial);
    state.careerTrial.attempted = Boolean(state.careerTrial.attempted);
    ensureBranch("pit", defaults.pit);
    state.casualJobsCompleted = Math.max(0, Number(state.casualJobsCompleted) || 0);
    state.casualJobsFailed = Math.max(0, Number(state.casualJobsFailed) || 0);
    state.pit.entranceInspected = Boolean(state.pit.entranceInspected);
    state.pit.lastBoutSessionDay = Math.max(0, Math.floor(Number(state.pit.lastBoutSessionDay) || 0));
    state.pit.lastVisitSessionDay = Math.max(0, Math.floor(Number(state.pit.lastVisitSessionDay) || 0));
    if ((Number(state.pit.visits) || 0) > 0 || (Number(state.pit.bouts) || 0) > 0) {
        state.pit.discovered = true;
        state.pit.entranceInspected = true;
        state.pit.clueProgress = 3;
    }
    state.version = setup.InsectWorks.VERSION;
    setup.InsectWorks.resetDaily(state);
    setup.InsectWorks.assignCareerPeople(state);
    setup.InsectWorks.syncEmployment(state);

    const character = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter()
        : null;

    const knownClueCount = Object.values(state.clues).filter(Boolean).length;
    state.pit.clueProgress = Math.min(3, Math.max(Number(state.pit.clueProgress) || 0, knownClueCount));
    setup.InsectWorks.grantBackgroundPitAccess(state, character);
    return state;
};

// Observations are discovery attempts, not endlessly repeatable descriptions.
// One attempt per area/day while its secret can still be uncovered.
setup.InsectWorks.canObserveArea = function (area) {
    if (!["cages", "nursery", "processing", "feed"].includes(area)) return false;
    const state = setup.InsectWorks.ensure();
    const clueId = setup.InsectWorks.CLUE_BY_AREA[area];
    return Number(state.pit.clueProgress) < 3 && !state.clues[clueId]
        && Number(state.observedAreaDays[area]) !== Number(setup.WorldState.currentDay());
};

setup.InsectWorks.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.dailyDay) === day) return;
    state.dailyDay = day;
    state.dailySeed = setup.Utils.randomInt(1, 999999);
    state.rationDay = day;
    state.rationPurchases = 0;
    state.careerTrial = { day, id: null, attempted: false };
    // A session extends past midnight; do not reroll its fighters at 00:00.
    const sessionDay = setup.InsectWorks.pitSessionDay(day, setup.WorldState.minuteOfDay());
    if (!state.pit.currentBout || Number(state.pit.currentBout.sessionDay) !== sessionDay) {
        state.pit.currentBout = null;
        state.pit.inspectedBout = -1;
        state.pit.riggingKnown = false;
        state.pit.riggingSide = null;
    }
};

setup.InsectWorks.changeRelation = function (person, changes) {
    return setup.SocialActions.changeRelation(person, changes);
};

setup.InsectWorks.skill = function (id) {
    return setup.Survival.activitySkillValue(id);
};

setup.InsectWorks.minute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.InsectWorks.servicesOpen = function () {
    const minute = setup.InsectWorks.minute();
    return minute >= setup.InsectWorks.SERVICE_OPEN && minute < setup.InsectWorks.SERVICE_CLOSE;
};

setup.InsectWorks.canFitShift = function (duration) {
    return setup.InsectWorks.servicesOpen()
        && setup.InsectWorks.minute() + Number(duration || 0) <= setup.InsectWorks.SERVICE_CLOSE;
};

setup.InsectWorks.isPitMeetingDay = function (day) {
    return [2, 5].includes((Math.max(1, Math.floor(Number(day) || 1)) - 1) % 7 + 1);
};
// The session belongs to the evening on which it started, even after midnight.
setup.InsectWorks.pitSessionDay = function (day, minuteOfDay) {
    const current = Math.max(1, Math.floor(Number(day) || setup.WorldState.currentDay()));
    const minute = Number.isFinite(Number(minuteOfDay)) ? Number(minuteOfDay) : setup.InsectWorks.minute();
    if (minute >= setup.InsectWorks.PIT_OPEN && setup.InsectWorks.isPitMeetingDay(current)) return current;
    if (minute < setup.InsectWorks.PIT_CLOSE && current > 1 && setup.InsectWorks.isPitMeetingDay(current - 1)) return current - 1;
    return null;
};
setup.InsectWorks.nextPitMeetingDay = function (day, minuteOfDay, lastAttended) {
    const current = Math.max(1, Math.floor(Number(day) || setup.WorldState.currentDay()));
    const minute = Number.isFinite(Number(minuteOfDay)) ? Number(minuteOfDay) : setup.InsectWorks.minute();
    const attended = Math.max(0, Number(lastAttended) || 0);
    const openSession = setup.InsectWorks.pitSessionDay(current, minute);
    if (openSession && openSession !== attended) return openSession;
    for (let offset = 0; offset <= 14; offset += 1) {
        const candidate = current + offset;
        if (!setup.InsectWorks.isPitMeetingDay(candidate) || candidate === attended) continue;
        if (offset === 0 && minute >= setup.InsectWorks.PIT_OPEN) continue;
        return candidate;
    }
    return current + 7;
};
setup.InsectWorks.nextPitMeetingText = function () {
    return setup.GameCalendar.formatDateTime(setup.InsectWorks.nextPitMeetingDay(), 18, 0);
};
setup.InsectWorks.pitOpen = function () {
    return setup.InsectWorks.pitSessionDay() !== null
        && !(setup.UnderworldPitManagement && setup.UnderworldPitManagement.closed());
};

setup.InsectWorks.setResult = function (key, values, tone) {
    setup.InsectWorks.ensure().lastResult = setup.EventLedger.prepareResult("InsectWorks", { key, values: values || {}, tone: tone || "neutral" });
};

setup.InsectWorks.prepareVisit = function () {
    const state = setup.InsectWorks.ensure();
    const context = setup.WorldState.travelContext() || {};
    const serial = Number(context.serial) || 0;
    if (serial && serial !== Number(state.lastHandledTravelSerial)) {
        state.lastHandledTravelSerial = serial;
        state.currentDescriptionVariant = setup.Utils.randomInt(1, setup.InsectWorks.DESCRIPTION_COUNT);
    }
    if (!Number(state.currentDescriptionVariant)) state.currentDescriptionVariant = 1;
};

setup.InsectWorks.currentDescription = function () {
    setup.InsectWorks.prepareVisit();
    const variant = setup.InsectWorks.ensure().currentDescriptionVariant;
    return [
        setup.t(`insect.description.${variant}.1`),
        setup.t(`insect.description.${variant}.2`)
    ];
};

setup.InsectWorks.refreshPit = function () {
    return setup.Navigation.refresh("BastionInsectFightPit");
};

setup.InsectWorks.perform = function (minutes, options) {
    const activity = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(minutes, options || { intensity: "light", heat: "warm" })
        : (setup.GameTime.advance(minutes), { plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
    return activity;
};

setup.InsectWorks.salvage = function () {
    const state = setup.InsectWorks.ensure();
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.salvageLastDay) === day) {
        setup.InsectWorks.setResult("insect.result.salvageAlready", {}, "bad");
        return setup.InsectWorks.refresh();
    }
    const activity = setup.InsectWorks.perform(45, { intensity: "moderate", heat: "warm", skills: ["scavenging", "survival", "trapping"] });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("insect.action.salvage"), showPay: false });
    state.salvageLastDay = day;
    const difficultyRoll = setup.Difficulty && typeof setup.Difficulty.rollModifier === "function"
        ? setup.Difficulty.rollModifier()
        : 0;
    const score = setup.InsectWorks.skill("scavenging") * 3 + setup.InsectWorks.skill("survival") * 2 + setup.InsectWorks.skill("trapping") + setup.Utils.randomInt(1, 12) + difficultyRoll;
    if (score >= 13) {
        const reward = setup.Utils.pick(["insectBar", "scrapCloth"]);
        setup.Inventory.grantReward(reward, { source: "insectSalvage", locationKey: "location:5", silent: true });
        setup.InsectWorks.setResult("insect.result.salvageItem", { item: setup.Inventory.itemName(reward) }, "good");
    } else if (score >= 8) {
        const added = setup.Inventory.addSupply("foodRations", 1, { silent: true, allowPartial: true });
        if (added) setup.InsectWorks.setResult("insect.result.salvageFood", {}, "good");
        else setup.InsectWorks.setResult("insect.result.salvageNothing", {}, "neutral");
    } else {
        const injury = setup.Survival.maybeWorkInjury({
            source: "insectWorks",
            outcome: score <= 4 ? "failure" : "partial",
            baseRisk: 18,
            difficulty: 8,
            skills: ["trapping", "cooking"],
            injuryTypes: ["cut", "laceration", "bruise"]
        });
        setup.InsectWorks.setResult(injury ? "insect.result.salvageBites" : "insect.result.salvageNothing", {}, injury ? "bad" : "neutral");
        setup.Survival.decorateResultWithInjury(state, injury);
    }
    setup.InsectWorks.refresh();
    return true;
};

setup.InsectWorks.insectKeepers = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    return setup.NPC.ensurePopulation().filter(person => person && person.alive && person.occupation === "insectKeeper" && Number(person.age) >= 18);
};

setup.InsectWorks.isTrustedKeeper = function (person) {
    if (!person || !person.alive || person.occupation !== "insectKeeper") return false;
    const relationKey = setup.NPC && typeof setup.NPC.playerRelationKey === "function"
        ? setup.NPC.playerRelationKey(person)
        : "stranger";
    return ["friendly", "friend", "closeFriend"].includes(relationKey);
};

setup.InsectWorks.trustedKeeperDisclosure = function (person) {
    const state = setup.InsectWorks.ensure();
    if (state.pit.discovered || !setup.InsectWorks.isTrustedKeeper(person)) return "";

    state.pit.discovered = true;
    state.pit.clueProgress = 3;
    state.pit.discoverySource = "trustedKeeper";
    state.pit.revealedByNpcId = person.id || null;
    state.clues.codedMarks = true;

    const variant = (setup.Utils.stringHash(`${person.id || "keeper"}:trustedPitDisclosure`) % 4) + 1;
    return setup.t(`insect.pit.friendReveal.${variant}`);
};

setup.InsectWorks.syncEmployment = function (state) {
    if (Number(state.career.grade) >= 0) setup.WorldState.setEmployment(`insectWorks${state.career.grade}`);
    else if (/^insectWorks/.test(setup.WorldState.employment())) setup.WorldState.setEmployment("none");
};

setup.InsectWorks.resign = function () {
    const state = setup.InsectWorks.ensure();
    state.career.grade = -1;
    state.career.pendingPromotion = null;
    state.career.standing = Math.min(0, Number(state.career.standing) || 0);
    setup.InsectWorks.syncEmployment(state);
    setup.InsectWorks.setResult("insect.result.career.resigned", {}, "neutral");
    setup.InsectWorks.refresh();
};

setup.InsectWorks.enterPit = function () {
    const state = setup.InsectWorks.ensure();
    setup.World.arrive(setup.InsectWorks.LOCATION_ID);
    if (state.pit.discovered && state.pit.entranceInspected && setup.InsectWorks.pitOpen()) state.pit.visits += 1;
};

setup.InsectWorks.goToPit = function () {
    const state = setup.InsectWorks.ensure();
    if (!state.pit.discovered || !state.pit.entranceInspected || !setup.InsectWorks.pitOpen()) return false;
    const sessionDay = setup.InsectWorks.pitSessionDay();
    const activity = setup.InsectWorks.perform(15, { intensity: "light", heat: "warm" });
    if (activity.interrupted) return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("insect.pit.title"), showPay: false });
    state.pit.lastVisitSessionDay = sessionDay;
    if (setup.Tasks && setup.Tasks.attendScheduledMeeting) setup.Tasks.attendScheduledMeeting("insectPit", sessionDay);
    Engine.play("BastionInsectFightPit");
    return true;
};

setup.InsectWorks.stakeText = function (stake) {
    const amount = Math.max(0, Math.floor(Number(stake) || 0));
    return `${amount} ${setup.t(amount === 1 ? "insect.pit.unit.one" : "insect.pit.unit.other")}`;
};

setup.InsectWorks.fighterLabel = function (fighter) {
    return setup.t("insect.pit.fighterLabel", {
        name: setup.t(`insect.pit.name.${fighter.nameId}`),
        type: setup.t(`insect.pit.type.${fighter.typeId}`)
    });
};

// Published odds use only the fighters' visible ratings, chosen difficulty
// and a public model of possible tampering (24% chance, split equally).
// They NEVER depend on the actual hidden rigging side.
setup.InsectWorks.pitMarketOdds = function (bout) {
    const mod=setup.Difficulty?.rollModifier?.()||0;
    const publicChance=setup.GamingLuck?.pitPublicChance;
    const price=side=>{
        const chance=publicChance ? publicChance(bout,side,mod) : 0.5;
        // Minimum 8% house margin, before the Lucky trait. For a nearly
        // certain favourite the payout cannot exceed the original stake.
        const multiplier=Math.max(1,Math.min(3.5,.92/Math.max(.0001,chance)));
        return Math.floor(multiplier*100+1e-8)/100;
    };
    return {left:price("left"),right:price("right")};
};
setup.InsectWorks.ensureBout = function () {
    const state = setup.InsectWorks.ensure();
    const sessionDay = setup.InsectWorks.pitSessionDay();
    if (!sessionDay || Number(state.pit.lastBoutSessionDay) === sessionDay) return null;
    if (state.pit.currentBout && Number(state.pit.currentBout.sessionDay) === sessionDay && state.pit.currentBout.winner === null) {
        // Settings live outside saves. Reprice the unpublished bout when the
        // player changes difficulty; a saved old quote is not guaranteed.
        const bout=state.pit.currentBout;
        const market=setup.InsectWorks.pitMarketOdds(bout);
        bout.leftOdds=market.left;bout.rightOdds=market.right;
        return bout;
    }
    const types = setup.Utils.shuffle(setup.InsectWorks.FIGHTERS).slice(0, 2);
    const names = setup.Utils.shuffle(setup.InsectWorks.FIGHTER_NAMES).slice(0, 2);
    const make = (type, nameId) => ({
        typeId: type.id,
        nameId,
        rating: type.power + type.speed + type.armour + setup.Utils.randomInt(-3, 3)
    });
    const left = make(types[0], names[0]);
    const right = make(types[1], names[1]);
    const difference = left.rating - right.rating;
    const market=setup.InsectWorks.pitMarketOdds({left,right});
    const leftOdds=market.left,rightOdds=market.right;
    const rigged = setup.Utils.randomInt(1, 100) <= 24;
    const riggedSide = rigged ? setup.Utils.pick(["left", "right"]) : null;
    state.pit.currentBout = {
        id: (Number(state.pit.bouts) || 0) + 1,
        sessionDay,
        left,
        right,
        leftOdds,
        rightOdds,
        rigged,
        riggedSide,
        winner: null
    };
    state.pit.riggingKnown = false;
    state.pit.riggingSide = null;
    return state.pit.currentBout;
};

setup.InsectWorks.allowedStakes = function () {
    const pitStanding = Number(setup.InsectWorks.ensure().pit.standing) || 0;
    return pitStanding >= 20 ? [1, 2, 3, 5, 8] : [1, 2, 3, 5];
};

setup.InsectWorks.placeBet = function (side, stake) {
    const state = setup.InsectWorks.ensure();
    const pit = state.pit;
    const bout = setup.InsectWorks.ensureBout();
    const amount = Number(stake) || 0;
    if (!bout || !setup.InsectWorks.pitOpen() || (setup.UnderworldPitManagement && setup.UnderworldPitManagement.closed()) || !["left", "right"].includes(side) || !setup.InsectWorks.allowedStakes().includes(amount)) return false;
    if ((Number(setup.Economy.tokens()) || 0) < amount) {
        setup.InsectWorks.setResult("insect.result.notEnoughTokens", { price: amount }, "bad");
        return setup.InsectWorks.refreshPit();
    }
    setup.Economy.changeTokens(-(amount));
    const bookmaker = setup.UnderworldInsectPit;
    const managed = bookmaker && bookmaker.acceptStake(amount);
    const activity = setup.InsectWorks.perform(30, { intensity: "sedentary", heat: "warm" });
    if (activity.interrupted) {
        if (managed) bookmaker.refundStake(amount);
        setup.Economy.credit(amount);
        return setup.Survival.finalizeInterruptedActivity(activity, { label: setup.t("insect.pit.title"), showPay: false });
    }
    let leftScore = bout.left.rating + setup.Utils.randomInt(1, 12);
    let rightScore = bout.right.rating + setup.Utils.randomInt(1, 12);
    const playerLuck = setup.Difficulty && typeof setup.Difficulty.rollModifier === "function"
        ? setup.Difficulty.rollModifier()
        : 0;
    if (side === "left") leftScore += playerLuck;
    if (side === "right") rightScore += playerLuck;
    if (bout.riggedSide === "left") leftScore += 7;
    if (bout.riggedSide === "right") rightScore += 7;
    let winner = leftScore === rightScore ? setup.Utils.pick(["left", "right"]) : (leftScore > rightScore ? "left" : "right");
    const rescue = setup.GamingLuck && setup.GamingLuck.pitRescueChance
        ? setup.GamingLuck.pitRescueChance(bout, side, amount, playerLuck) : 0;
    if (winner !== side && rescue > 0
        && setup.RNG.int(1, 1000000, "pit-lucky-086") <= Math.floor(rescue * 1000000)) winner = side;
    bout.winner = winner;
    const won = side === winner;
    const odds = side === "left" ? bout.leftOdds : bout.rightOdds;
    const payout = won ? Math.max(amount, Math.floor(amount * odds)) : 0;
    const settlement = managed ? bookmaker.payPayout(payout) : { paid: payout, owed: 0 };
    if (!managed && payout) setup.Economy.credit(payout);
    if (managed) bookmaker.finishBet(amount, settlement);
    pit.bouts += 1;
    pit.standing = setup.Utils.clamp((Number(pit.standing) || 0) + (won ? 2 : 1), 0, 100);
    if (won) pit.wins += 1;
    else pit.losses += 1;
    pit.lastBet = { side, stake: amount, winner, payout: settlement.paid,
        promised: payout, owed: settlement.owed, left: bout.left, right: bout.right };
    setup.InsectWorks.setResult(settlement.owed ? "insect078.insolvent"
        : won ? "insect.result.pit.win" : "insect.result.pit.lose", {
        winner: setup.InsectWorks.fighterLabel(bout[winner]),
        payout: settlement.paid, owed: settlement.owed,
        stake: amount
    }, won && !settlement.owed ? "good" : "bad");
    pit.lastBoutSessionDay = bout.sessionDay;
    if (setup.Chronicle) setup.Chronicle.note(`insect-pit-bout:${bout.sessionDay}`,
        "insect.pit.title", won ? "insect.result.pit.win" : "insect.result.pit.lose",
        { winner: setup.InsectWorks.fighterLabel(bout[winner]), payout: settlement.paid,
            stake: amount },
        { kind: "event", family: "insectPit", locationId: setup.InsectWorks.LOCATION_ID });
    pit.currentBout = null;
    setup.InsectWorks.refreshPit();
    return won;
};

setup.InsectWorks.pitStandingKey = function () {
    const value = Number(setup.InsectWorks.ensure().pit.standing) || 0;
    if (value >= 35) return "trusted";
    if (value >= 20) return "regular";
    if (value >= 8) return "known";
    return "stranger";
};

setup.InsectWorks.personRole = function (person) {
    const state = setup.InsectWorks.ensure();
    if (!person || person.occupation !== "insectKeeper") return null;
    return person.id === state.career.supervisorId ? "supervisor" : "coworker";
};

/* Conversation extension: a trusted keeper may reveal the clandestine pit. */
setup.ConversationProviders.register({
    id: "insectKeeperDisclosure",
    priority: 100,
    openingAddon(person) {
        return setup.InsectWorks.trustedKeeperDisclosure(person);
    }
});
