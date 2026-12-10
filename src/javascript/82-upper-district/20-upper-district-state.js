"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: state.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.UpperDistrict.absoluteMinute = function () {
    return setup.WorldState.absoluteMinute();
};

setup.UpperDistrict.defaultState = function () {
    return {
        version: setup.UpperDistrict.VERSION,
        suspicion: 0,
        lastResult: null,
        descriptionIndex: -1,
        lastDescriptionIndex: -1,
        // Completed location observations are visit-independent discoveries,
        // not endlessly repeatable paid actions.
        exploredLanes: {},
        invitation: {
            inviterId: null,
            issuedAt: 0,
            expiresAt: 0,
            history: {}
        },
        temporaryAccess: {
            source: null,
            expiresAt: 0
        },
        smallJobsCompleted: 0,
        smallJobsFailed: 0,
        gateAttemptDay: 0,
        gateAttempts: 0,
        gateRetryAt: 0,
        gaming: {
            entryPaidDay: 0,
            visits: 0,
            wins: 0,
            losses: 0,
            pushes: 0,
            totalWagered: 0,
            standing: 0,
            drinkDay: 0,
            lastResult: null
        }
    };
};

setup.UpperDistrict.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!variables.upperDistrict || typeof variables.upperDistrict !== "object") {
        variables.upperDistrict = setup.UpperDistrict.defaultState();
    }
    const state = variables.upperDistrict;
    const defaults = setup.UpperDistrict.defaultState();
    setup.Utils.ensureDefaults(state, defaults);
    state.exploredLanes = state.exploredLanes && typeof state.exploredLanes === "object"
        && !Array.isArray(state.exploredLanes) ? state.exploredLanes : {};
    state.invitation = state.invitation && typeof state.invitation === "object" && !Array.isArray(state.invitation) ? state.invitation : {};
    setup.Utils.ensureDefaults(state.invitation, defaults.invitation);
    state.invitation.history = state.invitation.history && typeof state.invitation.history === "object" && !Array.isArray(state.invitation.history) ? state.invitation.history : {};
    state.temporaryAccess = state.temporaryAccess && typeof state.temporaryAccess === "object" && !Array.isArray(state.temporaryAccess) ? state.temporaryAccess : {};
    setup.Utils.ensureDefaults(state.temporaryAccess, defaults.temporaryAccess);
    state.gaming = state.gaming && typeof state.gaming === "object" && !Array.isArray(state.gaming) ? state.gaming : {};
    setup.Utils.ensureDefaults(state.gaming, defaults.gaming);
    state.suspicion = setup.Utils.clamp(Number(state.suspicion) || 0, 0, 100);
    state.version = setup.UpperDistrict.VERSION;
    setup.UpperDistrict.resetDaily(state);
    return state;
};

setup.UpperDistrict.resetDaily = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    if (Number(state.gateAttemptDay) !== day) {
        state.gateAttemptDay = day;
        state.gateAttempts = 0;
        state.suspicion = Math.max(0, Number(state.suspicion) - 1);
    }
};

setup.UpperDistrict.minute = function () {
    return setup.WorldState.minuteOfDay();
};

setup.UpperDistrict.isGamingOpen = function () {
    const minute = setup.UpperDistrict.minute();
    return minute >= setup.UpperDistrict.GAMING_OPEN || minute < setup.UpperDistrict.GAMING_CLOSE;
};

setup.UpperDistrict.isOwner = function () {
    const housing = setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : null;
    return Boolean(housing && housing.assigned && housing.tenure === "owned" && Number(housing.locationId) === setup.UpperDistrict.LOCATION_ID);
};

/* Permanent Upper District membership is tied to actually living there, not to
 * a temporary invitation, hotel key or professional permit. Rare story housing
 * can therefore make the player a resident without pretending they own it. */
setup.UpperDistrict.isPermanentResident = function () {
    const housing = setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : null;
    return Boolean(housing && housing.assigned && Number(housing.locationId) === setup.UpperDistrict.LOCATION_ID
        && ["owned", "rented", "assigned", "service"].includes(String(housing.tenure || "")));
};

setup.UpperDistrict.isMember = setup.UpperDistrict.isPermanentResident;

setup.UpperDistrict.isHotelGuest = function () {
    const housing = setup.Housing && typeof setup.Housing.ensure === "function" ? setup.Housing.ensure() : null;
    return Boolean(housing && housing.assigned && housing.tenure === "hotel" && Number(housing.locationId) === setup.UpperDistrict.LOCATION_ID);
};

setup.UpperDistrict.hasInvitation = function () {
    const invitation = setup.UpperDistrict.ensure().invitation;
    return Number(invitation.expiresAt) > setup.UpperDistrict.absoluteMinute();
};

setup.UpperDistrict.hasTemporaryAccess = function () {
    const access = setup.UpperDistrict.ensure().temporaryAccess;
    return Number(access.expiresAt) > setup.UpperDistrict.absoluteMinute();
};

setup.UpperDistrict.hasAccess = function () {
    const councilPass = setup.CouncilHouse && typeof setup.CouncilHouse.hasValidPermit === "function"
        ? setup.CouncilHouse.hasValidPermit("upperPass")
        : false;
    const inspectorAccess = setup.CouncilHouse && typeof setup.CouncilHouse.hasPermanentUpperAccess === "function"
        ? setup.CouncilHouse.hasPermanentUpperAccess()
        : false;
    return setup.UpperDistrict.isPermanentResident() || setup.UpperDistrict.isHotelGuest() || inspectorAccess || councilPass || setup.UpperDistrict.hasInvitation() || setup.UpperDistrict.hasTemporaryAccess();
};

setup.UpperDistrict.accessKey = function () {
    const state = setup.UpperDistrict.ensure();
    if (setup.UpperDistrict.isOwner()) return "owner";
    if (setup.UpperDistrict.isPermanentResident()) return "resident";
    if (setup.UpperDistrict.isHotelGuest()) return "hotel";
    if (setup.CouncilHouse && typeof setup.CouncilHouse.hasPermanentUpperAccess === "function" && setup.CouncilHouse.hasPermanentUpperAccess()) return "inspector";
    if (setup.CouncilHouse && typeof setup.CouncilHouse.hasValidPermit === "function" && setup.CouncilHouse.hasValidPermit("upperPass")) return "temporary";
    if (setup.UpperDistrict.hasInvitation()) return "invited";
    if (setup.UpperDistrict.hasTemporaryAccess()) return state.temporaryAccess.source === "work" ? "work" : "temporary";
    return "barred";
};

setup.UpperDistrict.setResult = function (key, values, tone) {
    setup.UpperDistrict.ensure().lastResult = setup.EventLedger.prepareResult("UpperDistrict", { key, values: values || {}, tone: tone || "neutral" });
    if (String(key || "").includes("upper.gate.result.") && !setup.UpperDistrict.hasAccess()
        && setup.Tasks && typeof setup.Tasks.syncUpperGoal064 === "function") setup.Tasks.syncUpperGoal064(true);
};

setup.UpperDistrict.isUpperResident = function (person) {
    return Boolean(person && person.alive && Number(person.age) >= 18 && Number(person.homeLocation) === 13);
};

setup.UpperDistrict.residents = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    return setup.NPC.ensurePopulation().filter(setup.UpperDistrict.isUpperResident);
};

setup.UpperDistrict.isFriendlyResident = function (person) {
    return setup.UpperDistrict.isUpperResident(person)
        && ["friendly", "friend", "closeFriend"].includes(setup.UpperDistrict.relationKey(person));
};

setup.UpperDistrict.grantInvitation = function (person, days) {
    const state = setup.UpperDistrict.ensure();
    const duration = Math.max(1, Number(days) || 3) * 1440;
    state.invitation.inviterId = person ? person.id : null;
    state.invitation.issuedAt = setup.UpperDistrict.absoluteMinute();
    state.invitation.expiresAt = setup.UpperDistrict.absoluteMinute() + duration;
    if (person) state.invitation.history[person.id] = Number(setup.WorldState.currentDay()) || 1;
    state.suspicion = Math.max(0, Number(state.suspicion) - 3);
    return state.invitation;
};

setup.UpperDistrict.grantTemporaryAccess = function (source, minutes) {
    const state = setup.UpperDistrict.ensure();
    state.temporaryAccess.source = source || "temporary";
    state.temporaryAccess.expiresAt = setup.UpperDistrict.absoluteMinute() + Math.max(30, Number(minutes) || 90);
};

setup.UpperDistrict.knownResidentForBluff = function () {
    const candidates = setup.UpperDistrict.residents().filter(person => setup.NPC && setup.NPC.isFullNameKnown && setup.NPC.isFullNameKnown(person));
    candidates.sort((a, b) => {
        const ar = a.playerRelation || {};
        const br = b.playerRelation || {};
        return ((Number(br.affinity) || 0) + (Number(br.trust) || 0)) - ((Number(ar.affinity) || 0) + (Number(ar.trust) || 0));
    });
    return candidates[0] || null;
};

setup.UpperDistrict.professionalExcuseAvailable = function () {
    return setup.UpperDistrict.professionalGrade() >= 2;
};

// Gate checks are actions, not free rerolls. Absolute time survives midnight/save.
setup.UpperDistrict.gateRetryRemaining = function () {
    return Math.max(0, Math.ceil((Number(setup.UpperDistrict.ensure().gateRetryAt) || 0) - setup.UpperDistrict.absoluteMinute()));
};

setup.UpperDistrict.canAttemptGate = function () {
    return !setup.GameTime.terminalState() && Number(setup.WorldState.locationId()) === setup.UpperDistrict.LOCATION_ID
        && !setup.UpperDistrict.hasAccess() && setup.UpperDistrict.gateRetryRemaining() === 0;
};

setup.UpperDistrict.beginGateAttempt = function (label) {
    if (!setup.UpperDistrict.canAttemptGate()) return null;
    const activity = setup.UpperDistrict.perform(15, { intensity: "light", suppressEvents: true });
    if (activity?.interrupted || setup.GameTime.terminalState()) {
        setup.Survival?.finalizeInterruptedActivity?.(activity, { label, showPay: false });
        return null;
    }
    const state = setup.UpperDistrict.ensure();
    state.gateAttempts = Math.max(0, Number(state.gateAttempts) || 0) + 1;
    return state;
};

setup.UpperDistrict.tryProfessionalEntry = function () {
    if (!setup.UpperDistrict.canAttemptGate()) return false;
    const grade = setup.UpperDistrict.professionalGrade();
    if (grade < 2) {
        setup.UpperDistrict.setResult("upper.gate.result.noProfessionalReason", {}, "bad");
        return setup.UpperDistrict.refresh();
    }
    const state = setup.UpperDistrict.beginGateAttempt(setup.t("upper.gate.action.professional"));
    if (!state) return false;
    const resolution = setup.InteractionResolution.resolve(null, {
        action: "upperProfessionalEntry",
        context: "work",
        difficulty: 8 - (grade * 2),
        includeRelation: false,
        includePersonality: false,
        includeTraits: false,
        professionalStanding: grade * 4,
        skills: { oratory: 3, learning: 3, willpower: 2 },
        randomRange: 5,
        threshold: 0,
        slope: 2,
        locationId: setup.UpperDistrict.LOCATION_ID
    });
    if (resolution.success) {
        setup.UpperDistrict.grantTemporaryAccess("work", 180);
        setup.UpperDistrict.setResult("upper.gate.result.professionalAccepted", {}, "good");
    } else {
        state.suspicion = setup.Utils.clamp(Number(state.suspicion) + 4, 0, 100);
        state.gateRetryAt = setup.UpperDistrict.absoluteMinute() + 120;
        setup.UpperDistrict.setResult("upper.gate.result.professionalRejected", {}, "bad");
    }
    setup.UpperDistrict.refresh();
};

setup.UpperDistrict.tryMessageBluff = function () {
    if (!setup.UpperDistrict.canAttemptGate()) return false;
    const resident = setup.UpperDistrict.knownResidentForBluff();
    if (!resident) {
        setup.UpperDistrict.setResult("upper.gate.result.noKnownResident", {}, "bad");
        return setup.UpperDistrict.refresh();
    }
    const state = setup.UpperDistrict.beginGateAttempt(setup.t("upper.gate.action.message", { name: setup.World.personName(resident) }));
    if (!state) return false;
    const resolution = setup.InteractionResolution.resolve(null, {
        action: "upperMessageBluff",
        context: "social",
        difficulty: 22 + Math.floor(Number(state.suspicion) / 4)
            + Math.min(12, Math.max(0, state.gateAttempts - 1) * 4),
        includeRelation: false,
        includePersonality: false,
        includeTraits: false,
        skills: { deception: 6, persuasion: 3, oratory: 2, streetwise: 2, composure: 1 },
        randomRange: 5,
        threshold: 0,
        slope: 2.5,
        locationId: setup.UpperDistrict.LOCATION_ID
    });
    if (resolution.success) {
        setup.UpperDistrict.grantTemporaryAccess("message", 90);
        state.suspicion = setup.Utils.clamp(Number(state.suspicion) + 4, 0, 100);
        state.gateRetryAt = setup.UpperDistrict.absoluteMinute() + 180;
        setup.UpperDistrict.setResult("upper.gate.result.messageAccepted", { name: setup.World.personName(resident) }, "good");
    } else {
        state.suspicion = setup.Utils.clamp(Number(state.suspicion) + (resolution.outcome === "disaster" ? 16 : 10), 0, 100);
        state.gateRetryAt = setup.UpperDistrict.absoluteMinute() + 120;
        setup.Reputation.district.change(13, resolution.outcome === "disaster" ? -3 : -1);
        setup.UpperDistrict.setResult("upper.gate.result.messageRejected", { name: setup.World.personName(resident) }, "bad");
    }
    setup.UpperDistrict.refresh();
};

setup.UpperDistrict.currentDescription = function () {
    const state = setup.UpperDistrict.ensure();
    if (!setup.UpperDistrict.hasAccess()) {
        return [setup.t("upper.gate.description.1"), setup.t("upper.gate.description.2")];
    }
    const count = 6;
    let index = Math.abs(setup.Utils.stringHash(`upper:${setup.WorldState.currentDay()}:${setup.WorldState.number("worldTravelSerial", 0) || 0}`)) % count;
    if (count > 1 && index === Number(state.lastDescriptionIndex)) index = (index + 1) % count;
    state.descriptionIndex = index;
    state.lastDescriptionIndex = index;
    return [setup.t(`upper.description.${index + 1}.1`), setup.t(`upper.description.${index + 1}.2`)];
};

setup.UpperDistrict.prepareVisit = function () {
    setup.World.arrive(13);
    setup.UpperDistrict.ensure();
};

setup.UpperDistrict.perform = function (minutes, options) {
    if (setup.Survival && typeof setup.Survival.performActivity === "function") return setup.Survival.performActivity(minutes, options || {});
    const result = setup.GameTime.advance(minutes);
    return { interrupted: Boolean(result && result.interrupted), elapsedMinutes: result ? result.elapsedMinutes : minutes };
};

setup.UpperDistrict.canExploreLane = function (id) {
    return ["streets", "residences", "servants", "cistern"].includes(id)
        && !setup.UpperDistrict.ensure().exploredLanes[id];
};

setup.UpperDistrict.explore = function (id) {
    // Exactly like the one-time forge and infirmary inspections: do not spend
    // another 30 minutes for a description the player has already discovered.
    // Keep the four flags in the save, including after a passage transition.
    if (!setup.UpperDistrict.canExploreLane(id)) return false;
    const activity = setup.UpperDistrict.perform(30, {
        intensity: "light", heat: "warm", eventSource: "ambient", spontaneousOpportunity: true
    });
    if (activity?.interrupted) {
        if (setup.Survival?.finalizeInterruptedActivity) {
            const labelKeys = {
                streets: "upper.action.exploreStreets",
                residences: "upper.action.exploreResidences",
                servants: "upper.action.exploreServants",
                cistern: "upper.action.exploreCistern"
            };
            setup.Survival.finalizeInterruptedActivity(activity, {
                label: setup.t(labelKeys[id]), showPay: false
            });
        }
        return false;
    }
    setup.UpperDistrict.ensure().exploredLanes[id] = true;
    const variant = (Math.abs(setup.Utils.stringHash(`${id}:${setup.WorldState.currentDay()}:${setup.WorldState.currentHour()}`)) % 3) + 1;
    setup.UpperDistrict.setResult(`upper.explore.${id}.${variant}`, {}, "neutral");
    setup.UpperDistrict.refresh();
    return true;
};

setup.UpperDistrict.enterGamingHouse = function () {
    const state = setup.UpperDistrict.ensure();
    if (!setup.UpperDistrict.hasAccess()) {
        setup.UpperDistrict.setResult("upper.gaming.result.noAccess", {}, "bad");
        return setup.UpperDistrict.refresh();
    }
    if (!setup.UpperDistrict.canStartGamingRound()) {
        setup.UpperDistrict.setResult("upper.gaming.result.closed", {}, "bad");
        return setup.UpperDistrict.refresh();
    }
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.gaming.entryPaidDay) === day || setup.UpperDistrict.gamingEntryFee() === 0) {
        state.gaming.entryPaidDay = day;
        state.gaming.visits += 1;
        return Engine.play("BastionUpperGamingHouse");
    }
    const fee = setup.UpperDistrict.gamingEntryFee();
    setup.GameModal.open(setup.t("upper.gaming.name"), content => {
        const text = document.createElement("p");
        text.textContent = setup.t("upper.gaming.entry.description", { fee });
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.UpperDistrict.addButton(actions, setup.t("upper.gaming.entry.pay", { fee }), () => {
            if ((Number(setup.Economy.tokens()) || 0) < fee) return;
            setup.Economy.changeTokens(-(fee));
            state.gaming.entryPaidDay = day;
            state.gaming.visits += 1;
            setup.GameModal.close({ silent: true });
            Engine.play("BastionUpperGamingHouse");
        }, { disabled: Number(setup.Economy.tokens()) < fee, className: "is-highlighted" });
        setup.UpperDistrict.addButton(actions, setup.t("upper.gaming.entry.leave"), setup.GameModal.close, { className: "is-cancel" });
        content.append(text, actions);
    }, "upper-gaming-entry-modal");
};

setup.UpperDistrict.gamingStatusKey = function () {
    const standing = Number(setup.UpperDistrict.ensure().gaming.standing) || 0;
    if (standing >= 35) return "patron";
    if (standing >= 12) return "recognised";
    if (standing <= -15) return "unwelcome";
    return "stranger";
};

/* Every game takes 30 minutes. Do not allow a new hand that would
 * continue past the 02:00 closing time, even from an already open screen. */
setup.UpperDistrict.canStartGamingRound = function () {
    const minute = setup.UpperDistrict.minute();
    const remaining = minute >= setup.UpperDistrict.GAMING_OPEN
        ? 1440 + setup.UpperDistrict.GAMING_CLOSE - minute
        : setup.UpperDistrict.GAMING_CLOSE - minute;
    return setup.UpperDistrict.isGamingOpen() && remaining >= 30;
};

/* Only competence, fatigue and difficulty affect the skill-based card game.
 * Reputation, fine clothes and the usual exceptional-roll threshold do not
 * alter the house payouts. This keeps a real skill gradient while bounding
 * the expected return on EVERY difficulty and EVERY legal stake. */
setup.UpperDistrict.gamingOdds = function (gameId, stake) {
    const game = setup.UpperDistrict.GAMES[gameId];
    if (!game) return null;
    const luckyOdds = base => setup.GamingLuck
        ? setup.GamingLuck.adjustOdds(base, stake || 5,
            (outcome, amount) => setup.UpperDistrict.gamingPayout(gameId, outcome, amount), "casino")
        : base;
    if (game.pureChance) return luckyOdds(game.odds);
    const entries = Object.entries(game.skills);
    const totalWeight = entries.reduce((sum, entry) => sum + entry[1], 0);
    const mastery = entries.reduce((sum, entry) => sum +
        setup.InteractionResolution.playerSkill(entry[0]) * entry[1], 0) / totalWeight;
    const difficulty = setup.Difficulty.currentId();
    const difficultyAdjustment = ({ easy: 4, medium: 2, hard: 0, impossible: -4 })[difficulty] || 0;
    const condition = Math.max(-8, Math.min(0,
        Math.round(setup.InteractionResolution.conditionModifier("clandestine") * 0.35)));
    const winningChance = setup.Utils.clamp(
        Math.round(34 + mastery * 4 + difficultyAdjustment + condition), 10, 58
    );
    const jackpot = Math.min(winningChance, 3 + Math.round(mastery * 0.5));
    return luckyOdds({ jackpot, win: winningChance - jackpot, push: 15 });
};

/* A pure roll-to-result mapping permits exact probability enumeration in QA.
 * jackpot/win/push odds are EXCLUSIVE, not nested cumulative chances. */
setup.UpperDistrict.gamingOutcome = function (gameId, roll, odds) {
    const game = setup.UpperDistrict.GAMES[gameId];
    if (!game || !odds) return null;
    const number = Math.floor(Number(roll));
    if (!Number.isFinite(number) || number < 1 || number > 100) return null;
    if (number <= odds.jackpot) return "jackpot";
    if (number <= odds.jackpot + odds.win) return "win";
    if (number <= odds.jackpot + odds.win + odds.push) return "push";
    return "loss";
};

setup.UpperDistrict.gamingPayout = function (gameId, outcome, bet) {
    const game = setup.UpperDistrict.GAMES[gameId];
    const amount = Number(bet);
    if (!game || !Number.isFinite(amount) || amount <= 0) return 0;
    return Math.floor(amount * (Number(game.returns[outcome]) || 0));
};

/* Display-only explanation: strictly reuse the settlement code. A 5-token
 * wager differs from 20 tokens because payouts are floored; never pretend that
 * the quoted theoretical return is a promise about any individual hand. */
setup.UpperDistrict.gamingRisk = function (gameId, stake) {
    const amount = Number(stake);
    const odds = setup.UpperDistrict.gamingOdds(gameId, amount);
    if (!odds || !Number.isFinite(amount) || amount <= 0) return null;
    const loss = 100 - odds.jackpot - odds.win - odds.push;
    const averageNet = (
        odds.jackpot * (setup.UpperDistrict.gamingPayout(gameId, "jackpot", amount) - amount)
        + odds.win * (setup.UpperDistrict.gamingPayout(gameId, "win", amount) - amount)
        + odds.push * (setup.UpperDistrict.gamingPayout(gameId, "push", amount) - amount)
        - loss * amount
    ) / 100;
    return { jackpot: odds.jackpot, win: odds.win, push: odds.push, loss,
        stake: amount, expectedLoss: Math.max(0, -averageNet), averageNet };
};

setup.UpperDistrict.gamingFeeling = function (gameId, stake) {
    const game = setup.UpperDistrict.GAMES[gameId];
    const amount = Number(stake);
    const risk = setup.UpperDistrict.gamingRisk(gameId, amount);
    if (!game || !risk) return null;
    const lucky = !!(setup.GamingLuck?.hasTrait?.());
    const skills = game.skills ? Object.entries(game.skills) : [];
    const totalWeight = skills.reduce((sum, [, weight]) => sum + weight, 0);
    const mastery = totalWeight > 0
        ? skills.reduce((sum, [name, weight]) => sum
            + (Number(setup.InteractionResolution.playerSkill(name)) || 0) * weight, 0) / totalWeight
        : 0;
    // For bones there is no readable pattern: only Lucky grants a meaningful hint.
    // A novice at cards also has no grounds for a useful prediction.
    const reliable = lucky || (!game.pureChance && mastery >= 2);
    if (!reliable) {
        // Presentation-only guess, independent of the actual roll and odds.
        // Stable on refresh, but changes after a played round; no gameplay RNG used.
        const results = setup.UpperDistrict.ensure()?.gaming || {};
        const played = (Number(results.wins) || 0) + (Number(results.losses) || 0)
            + (Number(results.pushes) || 0);
        const today = Number(setup.WorldState.currentDay()) || 0;
        const guesses = ["bad", "anotherTime", "rebound", "lucky", "sure",
            "random.blur", "random.swing", "random.coin"];
        const hash = Math.abs(setup.Utils.stringHash(`casino-feeling:${gameId}:${today}:${played}:${amount}`));
        return { key: `upper.gaming.feeling.${guesses[hash % guesses.length]}`, reliable: false };
    }
    // An impression, not a guarantee: use the same odds as the settlement.
    // Draw odds (refunded stake) count as less risky than losses.
    const apparentChance = risk.jackpot + risk.win + risk.push * 0.2;
    let word = "bad";
    if (apparentChance >= 54) word = "sure";
    else if (apparentChance >= 47) word = "lucky";
    else if (apparentChance >= 40) word = "rebound";
    else if (apparentChance >= 34) word = "anotherTime";
    return { key: `upper.gaming.feeling.${word}`, reliable: true };
};

setup.UpperDistrict.allowedBets = function () {
    const bets = [5, 10, 20];
    if (Number(setup.UpperDistrict.ensure().gaming.standing) >= 20) bets.push(40);
    return bets;
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("UpperDistrict.hasAccess");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("UpperDistrict.accessKey");

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("UpperDistrict.canStartGamingRound");
