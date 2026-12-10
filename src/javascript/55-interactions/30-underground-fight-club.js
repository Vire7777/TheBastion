"use strict";

/*
 * SOUPIR: The Bastion
 * Underground bare-knuckle circle discovered through public fights.
 * The club meets twice per seven-day cycle (days 3 and 6) at 22:00;
 * entry is possible from 21:00 through 22:00. One match can be consumed per
 * meeting night, either as a fighter or as a spectator/bettor.
 */
setup.FightClub = setup.FightClub || {};
setup.FightClub.VERSION = 1;
setup.FightClub.MATCH_HOUR = 22;
setup.FightClub.ENTRY_LEAD_MINUTES = 60;
setup.FightClub.MATCH_DURATION_MINUTES = 30;
setup.FightClub.BET_OPTIONS = Object.freeze([0, 1, 3, 5, 10]);
setup.FightClub.DISTRICT_BARRACKS = 1;
setup.FightClub.DISTRICT_LOWER = 10;

setup.FightClub.defaultState = function () {
    return {
        version: setup.FightClub.VERSION,
        accepted: false,
        sourceDistrictId: null,
        inviterId: null,
        acceptedDay: 0,
        declinedCount: 0,
        lastEventDay: 0,
        lastVisitDay: 0,
        autoOpenedDay: 0,
        playerMatches: 0,
        playerWins: 0,
        spectatedMatches: 0,
        betsWon: 0,
        betsLost: 0,
        fiveMatchBonusAwarded: false,
        lastMode: null,
        lastOutcome: null,
        lastBet: 0,
        lastPayout: 0
    };
};

setup.FightClub.ensure = function () {
    const state = setup.WorldState.section("fightClub", setup.FightClub.defaultState());
    setup.Utils.ensureDefaults(state, setup.FightClub.defaultState());
    state.version = setup.FightClub.VERSION;
    state.accepted = Boolean(state.accepted);
    state.sourceDistrictId = [setup.FightClub.DISTRICT_BARRACKS, setup.FightClub.DISTRICT_LOWER].includes(Number(state.sourceDistrictId))
        ? Number(state.sourceDistrictId)
        : null;
    state.acceptedDay = Math.max(0, Math.floor(Number(state.acceptedDay) || 0));
    state.declinedCount = Math.max(0, Math.floor(Number(state.declinedCount) || 0));
    state.lastEventDay = Math.max(0, Math.floor(Number(state.lastEventDay) || 0));
    state.lastVisitDay = Math.max(0, Math.floor(Number(state.lastVisitDay) || 0));
    state.autoOpenedDay = Math.max(0, Math.floor(Number(state.autoOpenedDay) || 0));
    state.playerMatches = Math.max(0, Math.floor(Number(state.playerMatches) || 0));
    state.playerWins = Math.max(0, Math.floor(Number(state.playerWins) || 0));
    state.spectatedMatches = Math.max(0, Math.floor(Number(state.spectatedMatches) || 0));
    state.betsWon = Math.max(0, Math.floor(Number(state.betsWon) || 0));
    state.betsLost = Math.max(0, Math.floor(Number(state.betsLost) || 0));
    state.fiveMatchBonusAwarded = Boolean(state.fiveMatchBonusAwarded);
    state.lastBet = Math.max(0, Math.floor(Number(state.lastBet) || 0));
    state.lastPayout = Math.max(0, Math.floor(Number(state.lastPayout) || 0));
    if (state.inviterId && setup.NPC && typeof setup.NPC.personById === "function") {
        const inviter = setup.NPC.personById(state.inviterId);
        if (inviter && setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(inviter)) state.inviterId = null;
    }
    return state;
};

setup.FightClub.minuteOfDay = function () {
    return setup.WorldState.minuteOfDay();
};

setup.FightClub.isMeetingDay = function (day) {
    return [3, 6].includes((Math.max(1, Math.floor(Number(day) || 1)) - 1) % 7 + 1);
};

setup.FightClub.entryStartMinute = function () {
    return setup.FightClub.MATCH_HOUR * 60 - setup.FightClub.ENTRY_LEAD_MINUTES;
};

setup.FightClub.matchMinute = function () {
    return setup.FightClub.MATCH_HOUR * 60;
};

setup.FightClub.inEntryWindow = function (day, minuteOfDay) {
    const currentDay = Math.max(1, Math.floor(Number(day) || setup.WorldState.currentDay()));
    const minute = Number.isFinite(Number(minuteOfDay)) ? Number(minuteOfDay) : setup.FightClub.minuteOfDay();
    const state = setup.FightClub.ensure();
    return state.accepted
        && setup.FightClub.isMeetingDay(currentDay)
        && Number(state.lastEventDay) !== currentDay
        && minute >= setup.FightClub.entryStartMinute()
        && minute <= setup.FightClub.matchMinute();
};

setup.FightClub.nextMeetingDay = function (day, minuteOfDay) {
    let candidate = Math.max(1, Math.floor(Number(day) || setup.WorldState.currentDay()));
    const minute = Number.isFinite(Number(minuteOfDay)) ? Number(minuteOfDay) : setup.FightClub.minuteOfDay();
    const state = setup.FightClub.ensure();
    for (let offset = 0; offset <= 8; offset += 1) {
        const target = candidate + offset;
        if (!setup.FightClub.isMeetingDay(target)) continue;
        if (offset === 0 && (minute > setup.FightClub.matchMinute() || Number(state.lastEventDay) === target || Number(state.lastVisitDay) === target)) continue;
        return target;
    }
    return candidate + 7;
};

setup.FightClub.nextMeetingText = function () {
    const day = setup.FightClub.nextMeetingDay();
    return setup.GameCalendar.formatDateTime(day, setup.FightClub.MATCH_HOUR, 0);
};

setup.FightClub.isVictoryOutcome = function (outcome) {
    return ["win", "mercy", "overkill"].includes(String(outcome || ""));
};

setup.FightClub.inviterCandidates = function (sourceDistrictId, excludedIds) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const sourceId = Number(sourceDistrictId) || setup.FightClub.DISTRICT_LOWER;
    const excluded = new Set((excludedIds || []).filter(Boolean));
    const adults = setup.NPC.ensurePopulation().filter(person => person && person.alive && !person.isMinor && Number(person.age) >= 18
        && !excluded.has(person.id)
        && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)));
    const local = adults.filter(person => Number(person.homeLocation) === sourceId || Number(person.state && person.state.currentLocation) === sourceId);
    const pool = local.length ? local : adults;
    return pool.sort((left, right) => {
        const leftScore = setup.Utils.stringHash(`fight-club-inviter:${sourceId}:${left.id}`);
        const rightScore = setup.Utils.stringHash(`fight-club-inviter:${sourceId}:${right.id}`);
        return leftScore - rightScore;
    });
};

setup.FightClub.castInviter = function (sourceDistrictId, excludedIds) {
    const candidates = setup.FightClub.inviterCandidates(sourceDistrictId, excludedIds);
    return candidates[0] || null;
};

setup.FightClub.shouldOfferInvitation = function (outcome) {
    return setup.FightClub.isVictoryOutcome(outcome) && !setup.FightClub.ensure().accepted;
};

setup.FightClub.acceptInvitation = function (sourceDistrictId, inviter) {
    const state = setup.FightClub.ensure();
    state.accepted = true;
    state.sourceDistrictId = Number(sourceDistrictId) === setup.FightClub.DISTRICT_BARRACKS
        ? setup.FightClub.DISTRICT_BARRACKS
        : setup.FightClub.DISTRICT_LOWER;
    state.inviterId = inviter && inviter.id || null;
    state.acceptedDay = setup.WorldState.currentDay();
    if (setup.Chronicle) setup.Chronicle.note(`fight-club-invitation:${state.acceptedDay}`,
        "chronicle.fightClub.invitation.title", "chronicle.fightClub.invitation.text",
        { dateDay: setup.FightClub.nextMeetingDay() }, { kind: "event", family: "fightClub", locationId: state.sourceDistrictId });
    if (setup.Tasks && setup.Tasks.syncScheduledMeetings) setup.Tasks.syncScheduledMeetings();
    if (inviter && setup.Reputation && setup.Reputation.individual) {
        setup.Reputation.individual.change(inviter, { familiarity: 4, trust: 1, respect: 1 });
    }
    return state;
};

setup.FightClub.declineInvitation = function (inviter) {
    const state = setup.FightClub.ensure();
    state.declinedCount += 1;
    if (inviter && setup.Reputation && setup.Reputation.individual) {
        setup.Reputation.individual.change(inviter, { familiarity: 1 });
    }
    return state;
};

setup.FightClub.closeAndRefresh = function () {
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    if (typeof State !== "undefined" && State.passage && setup.Navigation) setup.Navigation.refresh(State.passage);
};

setup.FightClub.showInvitationDecision = function (accepted) {
    setup.ContextEvents.openScene(setup.t("fight.club.invitation.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(accepted ? "fight.club.invitation.accepted" : "fight.club.invitation.declined", {
            meeting: setup.FightClub.nextMeetingText(),
            hour: `${setup.FightClub.MATCH_HOUR}:00`
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), setup.FightClub.closeAndRefresh, { className: "is-highlighted" });
        content.appendChild(actions);
    }, "fight-club-invitation-result");
};

setup.FightClub.openInvitationAfterContextFight = function (options) {
    const settings = options || {};
    const instance = settings.instance;
    const outcome = String(settings.outcome || "win");
    if (!instance || !setup.FightClub.shouldOfferInvitation(outcome)) return false;
    const sourceDistrictId = Number(settings.sourceDistrictId) || setup.FightClub.DISTRICT_LOWER;
    const excluded = (settings.excludedIds || []).concat(settings.opponent && settings.opponent.id || []).filter(Boolean);
    const inviter = setup.FightClub.castInviter(sourceDistrictId, excluded);
    setup.ContextEvents.finish(instance, settings.eventOutcome || `fight_${outcome}`, settings.details || {});
    setup.ContextEvents.openScene(settings.resultTitle || setup.t("context.event.result.title"), content => {
        const result = document.createElement("div");
        result.className = `context-event-result is-${settings.tone || "neutral"}`;
        setup.ContextEvents.paragraph(result, settings.resultText || setup.t(`fight.minigame.result.${outcome}`, {
            name: settings.opponent ? setup.FightMinigame.personName(settings.opponent) : setup.t("ui.unknown")
        }), "context-event-result-text");
        content.appendChild(result);
        const divider = document.createElement("hr");
        divider.className = "fight-club-divider";
        content.appendChild(divider);
        setup.ContextEvents.paragraph(content, setup.t("fight.club.invitation.approach", {
            name: inviter ? setup.NPC.displayName(inviter) : setup.t("fight.club.invitation.stranger")
        }), "context-event-lead");
        setup.ContextEvents.paragraph(content, setup.t("fight.club.invitation.pitch", { hour: `${setup.FightClub.MATCH_HOUR}:00` }));
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("fight.club.invitation.accept"), () => {
            setup.FightClub.acceptInvitation(sourceDistrictId, inviter);
            setup.FightClub.showInvitationDecision(true);
        }, { className: "is-highlighted" });
        setup.ContextEvents.addButton(actions, setup.t("fight.club.invitation.refuse"), () => {
            setup.FightClub.declineInvitation(inviter);
            setup.FightClub.showInvitationDecision(false);
        });
        content.appendChild(actions);
    }, "fight-club-invitation");
    return true;
};

setup.FightClub.fighterCandidates = function (day) {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const currentDay = Math.max(1, Math.floor(Number(day) || setup.WorldState.currentDay()));
    return setup.NPC.ensurePopulation()
        .filter(person => person && person.alive && !person.isMinor && Number(person.age) >= 18 && (!person.state || !person.state.illness)
            && !(setup.NPC.isStandaloneResident && setup.NPC.isStandaloneResident(person)))
        .map(person => {
            const stats = setup.FightMinigame.opponentStats(person);
            const combatWeight = stats.combat * 7 + stats.strength * 4 + stats.endurance * 3 + stats.agility * 2;
            const variance = Math.abs(setup.Utils.stringHash(`fight-club:${currentDay}:${person.id}`)) % 35;
            return { person, score: combatWeight + variance };
        })
        .sort((left, right) => right.score - left.score || left.person.id.localeCompare(right.person.id))
        .map(entry => entry.person);
};

setup.FightClub.nightCast = function (day) {
    const candidates = setup.FightClub.fighterCandidates(day);
    return {
        fighters: candidates.slice(0, 2),
        audience: candidates.slice(2, 8)
    };
};

setup.FightClub.availableBetOptions = function () {
    const tokens = Math.max(0, Number(setup.Economy.tokens()) || 0);
    return setup.FightClub.BET_OPTIONS.filter(value => value === 0 || value <= tokens);
};

setup.FightClub.takeBet = function (stake) {
    const amount = Math.max(0, Math.floor(Number(stake) || 0));
    return amount === 0 || setup.Economy.pay(amount);
};

setup.FightClub.settleBet = function (stake, outcome) {
    const amount = Math.max(0, Math.floor(Number(stake) || 0));
    const state = setup.FightClub.ensure();
    let payout = 0;
    if (amount > 0 && outcome === "win") {
        payout = amount * 2;
        setup.Economy.credit(payout);
        state.betsWon += 1;
    } else if (amount > 0 && outcome === "push") {
        payout = amount;
        setup.Economy.credit(payout);
    } else if (amount > 0) {
        state.betsLost += 1;
    }
    state.lastBet = amount;
    state.lastPayout = payout;
    return payout;
};

setup.FightClub.applyAudienceWinReputation = function (opponent, audience) {
    const state = setup.FightClub.ensure();
    const districtId = Number(state.sourceDistrictId) || setup.FightClub.DISTRICT_LOWER;
    setup.Reputation.district.change(districtId, 1, "fightClubWin");
    (audience || []).forEach(person => setup.Reputation.individual.change(person, {
        familiarity: 2,
        respect: 2,
        affinity: 1
    }));
    if (opponent) setup.Reputation.individual.change(opponent, {
        familiarity: 4,
        respect: 3,
        affinity: -1,
        resentment: 1
    });
};

setup.FightClub.applyFiveMatchBonus = function () {
    const state = setup.FightClub.ensure();
    if (state.fiveMatchBonusAwarded || state.playerMatches < 5) return false;
    state.fiveMatchBonusAwarded = true;
    const districtId = Number(state.sourceDistrictId) || setup.FightClub.DISTRICT_LOWER;
    setup.Reputation.district.change(districtId, 5, "fightClubFiveMatches");
    setup.Reputation.bastion.change(2, "fightClubFiveMatches");
    return true;
};

setup.FightClub.recordPlayerMatch = function (result, opponent, audience, stake) {
    const state = setup.FightClub.ensure();
    const outcome = String(result && result.outcome || "draw");
    state.playerMatches += 1;
    state.lastMode = "player";
    state.lastOutcome = outcome;
    const won = setup.FightClub.isVictoryOutcome(outcome);
    if (won) {
        state.playerWins += 1;
        if (setup.Achievements) setup.Achievements.noteOnce("fightWins", "match:" + state.playerMatches);
        setup.FightClub.applyAudienceWinReputation(opponent, audience);
    }
    const payout = setup.FightClub.settleBet(stake, won ? "win" : outcome === "draw" ? "push" : "loss");
    const milestone = setup.FightClub.applyFiveMatchBonus();
    return { outcome, won, payout, milestone };
};

setup.FightClub.simulateNpcFight = function (first, second, day) {
    if (!first || !second) return null;
    const firstStats = setup.FightMinigame.opponentStats(first);
    const secondStats = setup.FightMinigame.opponentStats(second);
    const power = stats => stats.strength * 2.2 + stats.agility * 1.5 + stats.endurance * 1.4 + stats.combat * 2.5 + stats.observation * 0.8;
    const firstRoll = power(firstStats) + setup.RNG.int(-10, 10, `fight-club-sim:${day}:${first.id}:${second.id}:a`);
    const secondRoll = power(secondStats) + setup.RNG.int(-10, 10, `fight-club-sim:${day}:${first.id}:${second.id}:b`);
    return firstRoll >= secondRoll ? first : second;
};

setup.FightClub.showNightResult = function (key, values, tone) {
    if (setup.Chronicle && Number(setup.FightClub.ensure().lastEventDay) > 0) {
        setup.Chronicle.note(`fight-club-night:${setup.FightClub.ensure().lastEventDay}`,
            "fight.club.night.result.title", key, values,
            { kind: "event", family: "fightClub", locationId: setup.FightClub.DISTRICT_BARRACKS });
    }
    setup.ContextEvents.openScene(setup.t("fight.club.night.result.title"), content => {
        const block = document.createElement("div");
        block.className = `context-event-result is-${tone || "neutral"}`;
        setup.ContextEvents.paragraph(block, setup.t(key, values || {}), "context-event-result-text");
        content.appendChild(block);
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), setup.FightClub.closeAndRefresh, { className: "is-highlighted" });
        content.appendChild(actions);
    }, "fight-club-night-result");
};

setup.FightClub.resolvePlayerMatch = function (result, opponent, audience, stake) {
    const resolution = setup.FightClub.recordPlayerMatch(result, opponent, audience, stake);
    if (setup.GameTime && typeof setup.GameTime.advance === "function") {
        setup.GameTime.advance(Math.max(0, setup.FightClub.MATCH_DURATION_MINUTES - 15), { source: "fightClubMatch", suppressEvents: true });
    }
    const values = {
        name: setup.FightMinigame.personName(opponent),
        stake: Math.max(0, Number(stake) || 0),
        payout: resolution.payout,
        wins: setup.FightClub.ensure().playerWins,
        matches: setup.FightClub.ensure().playerMatches
    };
    let key = resolution.won ? "fight.club.night.player.win" : resolution.outcome === "draw" ? "fight.club.night.player.draw" : "fight.club.night.player.loss";
    if (resolution.milestone) key = "fight.club.night.player.milestone";
    setup.FightClub.showNightResult(key, values, resolution.won || resolution.milestone ? "good" : resolution.outcome === "draw" ? "neutral" : "bad");
    return resolution;
};

setup.FightClub.startPlayerMatch = function (opponent, audience, stake) {
    if (!opponent) return false;
    const state = setup.FightClub.ensure();
    const day = setup.WorldState.currentDay();
    if (Number(state.lastEventDay) === day) return false;
    if (!setup.FightClub.takeBet(stake)) return false;
    state.lastEventDay = day;
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.FightMinigame.start({
        opponent,
        context: "undergroundFightClub",
        stakes: `bet:${Math.max(0, Number(stake) || 0)}`,
        maxExchanges: 6,
        introText: setup.t("fight.club.night.player.intro", { name: setup.FightMinigame.personName(opponent) }),
        onFinish: result => setup.FightClub.resolvePlayerMatch(result, opponent, audience, stake)
    });
    return true;
};

setup.FightClub.openPlayerBet = function (opponent, audience) {
    setup.ContextEvents.openScene(setup.t("fight.club.bet.self.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("fight.club.bet.self.text", { name: setup.FightMinigame.personName(opponent) }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.FightClub.availableBetOptions().forEach(stake => {
            setup.ContextEvents.addButton(actions, stake > 0 ? setup.t("fight.club.bet.amount", { stake }) : setup.t("fight.club.bet.none"), () => setup.FightClub.startPlayerMatch(opponent, audience, stake), { className: stake === 0 ? "" : "is-highlighted" });
        });
        content.appendChild(actions);
    }, "fight-club-player-bet");
};

setup.FightClub.resolveSpectatorMatch = function (fighters, audience, selectedId, stake) {
    const day = setup.WorldState.currentDay();
    const state = setup.FightClub.ensure();
    if (!Array.isArray(fighters) || fighters.length < 2 || Number(state.lastEventDay) === day || !setup.FightClub.takeBet(stake)) return false;
    state.lastEventDay = day;
    state.spectatedMatches += 1;
    state.lastMode = "spectator";
    const winner = setup.FightClub.simulateNpcFight(fighters[0], fighters[1], day);
    const wonBet = winner && winner.id === selectedId;
    const payout = setup.FightClub.settleBet(stake, wonBet ? "win" : "loss");
    state.lastOutcome = wonBet ? "betWin" : "betLoss";
    if (setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(setup.FightClub.MATCH_DURATION_MINUTES, { source: "fightClubMatch", suppressEvents: true });
    setup.FightClub.showNightResult(wonBet ? "fight.club.night.spectator.win" : "fight.club.night.spectator.loss", {
        winner: setup.FightMinigame.personName(winner),
        stake: Math.max(0, Number(stake) || 0),
        payout
    }, wonBet ? "good" : stake > 0 ? "bad" : "neutral");
    return { winner, wonBet, payout, audience };
};

setup.FightClub.openSpectatorStake = function (fighters, audience, selected) {
    setup.ContextEvents.openScene(setup.t("fight.club.bet.spectator.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("fight.club.bet.spectator.selected", { name: setup.FightMinigame.personName(selected) }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.FightClub.availableBetOptions().forEach(stake => {
            setup.ContextEvents.addButton(actions, stake > 0 ? setup.t("fight.club.bet.amount", { stake }) : setup.t("fight.club.bet.none"), () => setup.FightClub.resolveSpectatorMatch(fighters, audience, selected.id, stake));
        });
        content.appendChild(actions);
    }, "fight-club-spectator-stake");
};

setup.FightClub.openSpectatorChoice = function (fighters, audience) {
    setup.ContextEvents.openScene(setup.t("fight.club.bet.spectator.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("fight.club.bet.spectator.text", {
            first: setup.FightMinigame.personName(fighters[0]),
            second: setup.FightMinigame.personName(fighters[1])
        }), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        fighters.forEach(person => setup.ContextEvents.addButton(actions, setup.t("fight.club.bet.choose", { name: setup.FightMinigame.personName(person) }), () => setup.FightClub.openSpectatorStake(fighters, audience, person)));
        content.appendChild(actions);
    }, "fight-club-spectator-choice");
};

setup.FightClub.openNight = function () {
    const state = setup.FightClub.ensure();
    const day = setup.WorldState.currentDay();
    if (!setup.FightClub.inEntryWindow(day, setup.FightClub.minuteOfDay())) return false;
    const wait = Math.max(0, setup.FightClub.matchMinute() - setup.FightClub.minuteOfDay());
    if (wait > 0 && setup.GameTime && typeof setup.GameTime.advance === "function") setup.GameTime.advance(wait, { source: "fightClubWait", suppressEvents: true });
    const cast = setup.FightClub.nightCast(day);
    if (cast.fighters.length < 2) return false;
    state.lastVisitDay = day;
    if (setup.Tasks && setup.Tasks.attendScheduledMeeting) setup.Tasks.attendScheduledMeeting("fightClub", day);
    setup.ContextEvents.openScene(setup.t("fight.club.night.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("fight.club.night.scene", { hour: `${setup.FightClub.MATCH_HOUR}:00` }), "context-event-lead");
        setup.ContextEvents.paragraph(content, setup.t("fight.club.night.rule"));
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        setup.ContextEvents.addButton(actions, setup.t("fight.club.night.fight", { name: setup.FightMinigame.personName(cast.fighters[0]) }), () => setup.FightClub.openPlayerBet(cast.fighters[0], cast.audience), { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("fight.club.night.watch"), () => setup.FightClub.openSpectatorChoice(cast.fighters, cast.audience));
        content.appendChild(actions);
    }, "fight-club-night");
    return true;
};

setup.FightClub.onTrainingRoomVisit = function () {
    const state = setup.FightClub.ensure();
    const day = setup.WorldState.currentDay();
    if (!setup.FightClub.inEntryWindow(day, setup.FightClub.minuteOfDay()) || Number(state.autoOpenedDay) === day) return false;
    state.autoOpenedDay = day;
    if (typeof setTimeout === "function") setTimeout(() => setup.FightClub.openNight(), 0);
    else setup.FightClub.openNight();
    return true;
};

setup.FightClub.renderTrainingAccess = function (container) {
    const state = setup.FightClub.ensure();
    if (!state.accepted || !container || typeof document === "undefined") return;
    if (setup.Tasks && setup.Tasks.syncScheduledMeetings) setup.Tasks.syncScheduledMeetings();
    const section = document.createElement("section");
    section.className = "central-action-group fight-club-training-access";
    const title = document.createElement("h3");
    title.textContent = setup.t("fight.club.access.title");
    const text = document.createElement("p");
    const day = setup.WorldState.currentDay();
    const open = setup.FightClub.inEntryWindow(day, setup.FightClub.minuteOfDay());
    const consumed = Number(state.lastEventDay) === day;
    text.textContent = consumed
        ? setup.t("fight.club.access.done")
        : open
            ? setup.t("fight.club.access.open", { hour: `${setup.FightClub.MATCH_HOUR}:00` })
            : setup.t("fight.club.access.next", { meeting: setup.FightClub.nextMeetingText(), hour: `${setup.FightClub.MATCH_HOUR}:00` });
    section.append(title, text);
    if (open && !consumed) {
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        setup.DistrictUI.addButton(actions, setup.t("fight.club.access.enter"), setup.FightClub.openNight, { highlight: true });
        section.appendChild(actions);
    }
    container.appendChild(section);
};
