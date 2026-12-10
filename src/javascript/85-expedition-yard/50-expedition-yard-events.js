"use strict";

/* SOUPIR: The Bastion — expedition lifecycle and player expedition events. */

setup.ExpeditionYard.taskId = function (entry) { return `expedition:${entry.id}`; };
setup.ExpeditionYard.ensurePlayerTask = function (entry) {
    const id = setup.ExpeditionYard.taskId(entry);
    return setup.Tasks.upsert({
        id, titleKey: "task.expedition.title", descriptionKey: "task.expedition.description",
        descriptionValues: {
            name: setup.t(`expedition.manifest.${entry.manifestId}.name`),
            dateDay: entry.day, time: setup.ExpeditionYard.formatTime(entry.minute)
        },
        locationId: setup.ExpeditionYard.LOCATION_ID,
        status: "active", deadline: {
            day: entry.day, hour: Math.floor(Number(entry.minute) / 60), minute: Number(entry.minute) % 60
        }, expeditionId: entry.id, type: "expedition"
    });
};
setup.ExpeditionYard.playerEnrollmentResolution = function (entry) {
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, leader = setup.ExpeditionYard.leader(entry), skills = {};
    (definition.skills || []).slice(0, 5).forEach((skill, index) => { skills[skill] = Math.max(1, 5 - index); });
    const vacancies = setup.ExpeditionYard.remainingSeats(entry), relation = leader && setup.Reputation && setup.Reputation.individual ? setup.Reputation.individual.score(leader) : 0;
    const manpower = vacancies >= 3 ? 12 : vacancies === 2 ? 9 : 6, relationLenient = setup.Utils.clamp(relation * 0.08, -6, 6);
    return setup.InteractionResolution.resolve(leader, { action: "expeditionEnrollment", context: "work", locationId: setup.ExpeditionYard.LOCATION_ID, difficulty: Math.max(2, Number(setup.ExpeditionYard.RISK_DIFFICULTY[definition.risk]) || 4), baseModifier: manpower + relationLenient, includeRelation: false, includeAppearance: true, includeReputation: true, includeCondition: true, includePersonality: true, includeTraits: true, randomRange: 2, skills });
};
setup.ExpeditionYard.enrollPlayer = function (entryId) {
    if (setup.ExpeditionYard.isTemporarilyClosed()) {
        setup.ExpeditionYard.setResult("expedition.closed.blocked", {}, "bad");
        return { accepted: false, reason: "closed" };
    }
    const state = setup.ExpeditionYard.ensure(); setup.ExpeditionYard.syncWorld(state); const entry = setup.ExpeditionYard.entryById(entryId, state);
    if (!entry || entry.status !== "scheduled" || setup.ExpeditionYard.manifestHasDeparted(entry)) { setup.ExpeditionYard.setResult("expedition.enroll.tooLate", {}, "bad"); return { accepted: false, reason: "tooLate" }; }
    const existing = setup.ExpeditionYard.activePlayerEnrollment();
    if (existing && existing.id !== entry.id) { setup.ExpeditionYard.setResult("expedition.enroll.already", { name: setup.t(`expedition.manifest.${existing.manifestId}.name`) }, "bad"); return { accepted: false, reason: "alreadyEnrolled" }; }
    setup.ExpeditionYard.syncCrewForEntry(entry, state); if (setup.ExpeditionYard.remainingSeats(entry) <= 0) { setup.ExpeditionYard.setResult("expedition.enroll.full", {}, "bad"); return { accepted: false, reason: "full" }; }
    if (entry.playerEnrolled) return {accepted:true,reason:"alreadyEnrolled",entry:setup.ExpeditionYard.hydrateEntry(entry)};
    const now=setup.ExpeditionYard.currentAbsoluteMinute();
    if (Number(entry.enrollmentRetryAfter)>now) { setup.ExpeditionYard.setResult("expedition.enroll.retryLater", {}, "bad"); return {accepted:false,reason:"retryLater"}; }
    const resolution = setup.ExpeditionYard.playerEnrollmentResolution(entry); entry.enrollmentResult = { outcome: resolution.outcome, chance: resolution.chance, roll: resolution.roll };
    const accepted = ["exceptional", "success", "partial"].includes(resolution.outcome), leader = setup.ExpeditionYard.leader(entry);
    if (!accepted) { entry.enrollmentRetryAfter=now+60; if (leader && setup.SocialActions) setup.SocialActions.modifyRelation(leader, { familiarity: 1, respect: -1 }); setup.ExpeditionYard.setResult("expedition.enroll.refused", {}, "bad"); return { accepted: false, reason: "refused", resolution }; }
    entry.playerEnrolled = true; entry.playerMissed = false; setup.ExpeditionYard.syncCrewForEntry(entry, state); if (leader && setup.SocialActions) setup.SocialActions.modifyRelation(leader, { familiarity: 2, respect: 1 }); setup.ExpeditionYard.ensurePlayerTask(entry);
    if (setup.Chronicle) setup.Chronicle.note(`expedition-enrolled:${entry.id}`,
        "chronicle.expedition.enrolled.title", "chronicle.expedition.enrolled.text",
        { nameKey: `expedition.manifest.${entry.manifestId}.name`, dateDay: entry.day, time: setup.ExpeditionYard.formatTime(entry.minute) },
        { kind: "mission", family: "expedition", locationId: setup.ExpeditionYard.LOCATION_ID });
    setup.ExpeditionYard.markPlayerCheckIn(); setup.ExpeditionYard.setResult("expedition.enroll.accepted", { date: setup.ExpeditionYard.formatDate(entry.day), time: setup.ExpeditionYard.formatTime(entry.minute) }, "good");
    return { accepted: true, resolution, entry: setup.ExpeditionYard.hydrateEntry(entry) };
};
setup.ExpeditionYard.penalizeMissedDeparture = function (entry) {
    if (!entry || entry.playerMissed) return; entry.playerMissed = true; entry.playerEnrolled = false; const leader = setup.ExpeditionYard.leader(entry);
    if (leader && setup.SocialActions) setup.SocialActions.modifyRelation(leader, { familiarity: 2, affinity: -8, trust: -12, respect: -15, resentment: 10 });
    if (setup.Reputation && setup.Reputation.district) setup.Reputation.district.change(setup.ExpeditionYard.LOCATION_ID, -10, "missedExpeditionDeparture");
    if (setup.Reputation && setup.Reputation.bastion) setup.Reputation.bastion.change(-2, "missedExpeditionDeparture");
    if (setup.Tasks && typeof setup.Tasks.fail === "function") setup.Tasks.fail(setup.ExpeditionYard.taskId(entry), "missedDeparture");
    if (setup.Chronicle) setup.Chronicle.note(`expedition-missed:${entry.id}`,
        "chronicle.expedition.missed.title", "chronicle.expedition.missed.text",
        { nameKey: `expedition.manifest.${entry.manifestId}.name` },
        { kind: "mission", family: "expedition", locationId: setup.ExpeditionYard.LOCATION_ID });
    setup.ExpeditionYard.setResult("expedition.departure.missed", {}, "bad");
};

setup.ExpeditionYard.backgroundOutcome = function (entry) {
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, crew = (entry.crewIds || []).map(setup.ExpeditionYard.entryPerson).filter(Boolean);
    const matched = crew.filter(person => (definition.professions || []).includes(person.occupation)).length, fit = crew.length ? matched / crew.length : 0, fill = Math.min(1, crew.length / Math.max(1, Number(entry.maxCrew) || 1)), risk = Number(setup.ExpeditionYard.RISK_DIFFICULTY[definition.risk]) || 4, random = setup.ExpeditionYard.seedText(entry.id, 701) % 51;
    const sabotagePenalty = setup.Sabotage && typeof setup.Sabotage.expeditionPenalty === "function" ? setup.Sabotage.expeditionPenalty() : 0;
    const score = Math.round(fit * 35 + fill * 25 + random - risk * 2.2 - sabotagePenalty); if (score >= 72) return "exceptional"; if (score >= 50) return "success"; if (score >= 34) return "partial"; if (score >= 18) return "failure"; return "disaster";
};
setup.ExpeditionYard.durationFactorRange = function (outcome) { return ({ exceptional: [82, 96], success: [104, 130], partial: [115, 148], failure: [68, 112], disaster: [48, 92] })[outcome] || [100, 125]; };
setup.ExpeditionYard.durationForOutcome = function (entry, outcome, salt) { const range = setup.ExpeditionYard.durationFactorRange(outcome), factor = range[0] + (setup.ExpeditionYard.seedText(entry.id, salt || 811) % (range[1] - range[0] + 1)); const raw = Math.max(60, (Number(entry.estimatedHours) || 1) * 60 * factor / 100); return setup.GameTime.quantizeMinutes(raw, "nearest"); };
/* The crew remains a real part of the population, but cannot also be seen
 * drinking in the Bastion while its expedition is beyond the walls. */
setup.ExpeditionYard.markCrewAway = function (entry) {
    if (!entry) return 0;
    let marked = 0;
    [...new Set(entry.crewIds || [])].forEach(id => {
        const person = setup.ExpeditionYard.entryPerson(id);
        if (!person || person.alive === false) return;
        person.state = person.state || {};
        person.state.expeditionAwayId = entry.id;
        marked += 1;
    });
    return marked;
};
setup.ExpeditionYard.releaseCrew = function (entry, outcome) {
    if (!entry) return [];
    if (entry.historical) {
        [...new Set(entry.crewIds || [])].forEach(id => {
            const person = setup.ExpeditionYard.entryPerson(id);
            if (person && person.state && person.state.expeditionAwayId === entry.id) delete person.state.expeditionAwayId;
        });
        return [];
    }
    if (entry.crewResolutionApplied) return (entry.crewConsequences || []).slice();
    const crew = [...new Set(entry.crewIds || [])]
        .map(setup.ExpeditionYard.entryPerson).filter(person => person && person.alive !== false);
    const lost = outcome === "disaster";
    // One confirmed death on a lost expedition; other missing crew members
    // remain unavailable for several days, but are not declared dead without
    // evidence. All choices are deterministic from the manifest identifier.
    const protectedIds = setup.ExpeditionYard.protectedCrewIds();
    const eligibleCasualties = crew.filter(person => !protectedIds.has(person.id)
        && !person.isPlayerRoommate && !person.isPlayerMentor);
    /* Old v3 saves may already contain protected residents in an expedition.
     * Never silently turn that into a fatality after upgrading the game. */
    const casualtyIndex = lost && eligibleCasualties.length
        ? crew.indexOf(eligibleCasualties[setup.ExpeditionYard.seedText(entry.id, 1189) % eligibleCasualties.length])
        : -1;
    const consequences = [];
    crew.forEach((person, index) => {
        person.state = person.state || {};
        if (person.state.expeditionAwayId === entry.id) delete person.state.expeditionAwayId;
        if (index === casualtyIndex) {
            if (setup.NPCState.markDead(person, "lostExpedition")) consequences.push({ type: "crewDeath", personId: person.id });
        } else if (lost) {
            const days = 3 + (setup.ExpeditionYard.seedText(`${entry.id}:${person.id}`, 1193) % 6);
            person.state.storyUnavailableUntilDay = Math.max(Number(person.state.storyUnavailableUntilDay) || 0, setup.WorldState.currentDay() + days);
            person.state.storyUnavailableReason = "missingExpedition";
            consequences.push({ type: "crewMissing", personId: person.id, days });
        } else if (outcome === "failure" && index === 0) {
            // Survivors of failed expeditions do not return completely unscathed.
            const prior = person.state.injury;
            if (!prior || Number(prior.severity) < 28) {
                person.state.injury = { type: "bruise", severity: 28, remainingMinutes: 2 * 1440 };
            }
            consequences.push({ type: "crewInjury", personId: person.id });
        }
    });
    entry.crewResolutionApplied = true;
    entry.crewConsequences = consequences.slice();
    return consequences;
};
setup.ExpeditionYard.startBackgroundExpedition = function (entry) {
    if (!entry || entry.status !== "scheduled") return;
    const state=setup.ExpeditionYard.ensure({skipRelics:true});
    setup.ExpeditionYard.syncCrewForEntry(entry,state,{atDeparture:true});
    entry.status = "inProgress";
    entry.backgroundOutcomePlanned = setup.ExpeditionYard.backgroundOutcome(entry);
    entry.actualDurationMinutes = setup.ExpeditionYard.durationForOutcome(entry, entry.backgroundOutcomePlanned, 823);
    entry.returnAbsolute = setup.ExpeditionYard.entryDepartureAbsolute(entry) + entry.actualDurationMinutes;
    setup.ExpeditionYard.markCrewAway(entry);
    if (entry.manifestId === "burnerTribute") setup.ExpeditionYard.tributeCargoForEntry(entry);
};
setup.ExpeditionYard.reportCargoKey = function (entry, outcome) { const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, band = ["exceptional", "success"].includes(outcome) ? "good" : outcome === "partial" ? "partial" : "bad"; return `expedition.report.cargo.${definition.loot || "trade"}.${band}`; };
setup.ExpeditionYard.pushReport = function (entry, report) {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true }), reportId = `report-${entry.id}`, existing = state.expeditionReports.findIndex(candidate => candidate.id === reportId), record = Object.assign({ id: reportId, expeditionId: entry.id }, report);
    if (existing >= 0) state.expeditionReports[existing] = record; else state.expeditionReports.push(record); state.expeditionReports.sort((a, b) => Number(b.returnAbsolute) - Number(a.returnAbsolute)); if (state.expeditionReports.length > setup.ExpeditionYard.REPORT_LIMIT) state.expeditionReports.length = setup.ExpeditionYard.REPORT_LIMIT; entry.reportId = reportId;
    if (setup.BastionHope && typeof setup.BastionHope.recordExpedition === "function") setup.BastionHope.recordExpedition(record, entry);
    // An actual completed expedition may generate a durable physical discovery.
    if (setup.WorldDiscoveries?.onReport) setup.WorldDiscoveries.onReport(record, entry);
    if (setup.ExpeditionArt?.onReport) setup.ExpeditionArt.onReport(record, entry);
    return record;
};
setup.ExpeditionYard.resolveBackgroundExpedition = function (entry) {
    if (!entry || entry.status !== "inProgress") return null;
    const outcome = entry.backgroundOutcomePlanned || setup.ExpeditionYard.backgroundOutcome(entry);
    entry.status = outcome === "disaster" ? "lost" : outcome === "failure" ? "failed" : "completed";
    const dilemma = setup.ExpeditionYard.convoyDilemmaScene(entry);
    if (entry.manifestId === "burnerTribute") {
        const delta = ({ exceptional: -7, success: -5, partial: -2, failure: 5, disaster: 9 })[outcome] || 0;
        setup.ExpeditionYard.changeBurnerTension(delta, `backgroundTribute:${outcome}`);
        const burners = setup.ExpeditionYard.burnerState();
        if (["exceptional", "success", "partial"].includes(outcome)) burners.deliveredTributes = Math.max(0, Number(burners.deliveredTributes) || 0) + 1;
    }
    const consequences = setup.ExpeditionYard.releaseCrew(entry, outcome);
    if (entry.manifestId === "burnerTribute") {
        for (const id of entry.tributeCargo?.personIds || []) {
            const person=setup.NPCState.personById(id);
            if (person && person.state?.expeditionAwayId === entry.id) {
                delete person.state.expeditionAwayId;
                delete person.state.burnerConvoyDueDay;
                person.state.activity="idle";
            }
        }
    }
    return setup.ExpeditionYard.pushReport(entry, { manifestId: entry.manifestId, departureAbsolute: setup.ExpeditionYard.entryDepartureAbsolute(entry), returnAbsolute: Number(entry.returnAbsolute) || setup.ExpeditionYard.currentAbsoluteMinute(), estimatedMinutes: (Number(entry.estimatedHours) || 1) * 60, actualDurationMinutes: Number(entry.actualDurationMinutes) || 60, outcome, playerParticipated: false, crewIds: Array.isArray(entry.crewIds) ? entry.crewIds.slice() : [], leaderId: entry.leaderId, salary: 0, rewards: [], consequences, incidentIds: setup.ExpeditionYard.selectLoreIncidents(entry, 1), dilemmaId: dilemma ? dilemma.dilemmaId : null, cargoKey: setup.ExpeditionYard.reportCargoKey(entry, outcome) });
};
setup.ExpeditionYard.pruneOldReports = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true }), cutoff = setup.ExpeditionYard.reportCutoffAbsolute();
    source.expeditionReports = source.expeditionReports.filter(report => Number(report.returnAbsolute) >= cutoff);
    return source.expeditionReports;
};
setup.ExpeditionYard.initializePrehistory = function (state) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true }), calendar = source.expeditionCalendar;
    if (calendar.prehistorySeeded) return;
    calendar.prehistorySeeded = true;
    const plan = [
        { day: -6, minute: 420, manifestId: "huntingParty", risk: "low", hours: 18, outcome: "success" },
        { day: -5, minute: 360, manifestId: "rondeHarvest", risk: "extreme", hours: 30, outcome: "partial" },
        { day: -5, minute: 600, manifestId: "salvageSweep", risk: "medium", hours: 36, outcome: "success" },
        { day: -3, minute: 450, manifestId: "supplyRun", risk: "high", hours: 38, outcome: "failure" },
        { day: -3, minute: 570, manifestId: "huntingParty", risk: "medium", hours: 20, outcome: "success" },
        { day: -2, minute: 360, manifestId: "aidConvoy", risk: "high", hours: 40, outcome: "partial" },
        { day: -1, minute: 480, manifestId: "salvageSweep", risk: "low", hours: 30, outcome: "exceptional" },
        { day: -1, minute: 1200, manifestId: "merchantCaravan", risk: "medium", hours: 72, outcome: "success" },
        { day: 0, minute: 1080, manifestId: "burnerTribute", risk: "extreme", hours: 60, outcome: "partial" }
    ];
    const historical = [];
    plan.forEach((spec, index) => {
        calendar.nextSerial = Math.max(0, Number(calendar.nextSerial) || 0) + 1;
        const definition = setup.ExpeditionYard.MANIFESTS[spec.manifestId], crewRange = definition.crew;
        const maxCrew = Math.round((crewRange[0] + crewRange[1]) / 2);
        const entry = { id: `pre-exp-${index + 1}`, manifestId: spec.manifestId, risk: spec.risk, day: spec.day, minute: spec.minute, estimatedHours: spec.hours, maxCrew, leaderId: null, crewIds: [], status: "scheduled", playerEnrolled: false, playerCheckedIn: false, playerJoined: false, playerMissed: false, enrollmentResult: null, actualDurationMinutes: spec.hours * 60, returnAbsolute: setup.ExpeditionYard.absoluteMinute(spec.day, spec.minute) + (spec.hours * 60), reportId: null, createdWeek: "prehistory", historical: true, backgroundOutcomePlanned: spec.outcome };
        calendar.expeditions.push(entry); historical.push(entry);
    });
    historical.forEach(entry => setup.ExpeditionYard.syncCrewForEntry(entry, source));
    historical.forEach(entry => {
        entry.status = "inProgress";
        if (Number(entry.returnAbsolute) <= setup.ExpeditionYard.currentAbsoluteMinute()) setup.ExpeditionYard.resolveBackgroundExpedition(entry);
        else setup.ExpeditionYard.markCrewAway(entry);
    });
    calendar.expeditions.sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b));
};

setup.ExpeditionYard.syncWorld = function (state, options) {
    const source = state || setup.ExpeditionYard.ensure({ skipRelics: true }), opts = options || {}; setup.ExpeditionYard.ensureCalendar(source); setup.ExpeditionYard.initializePrehistory(source); const now = setup.ExpeditionYard.currentAbsoluteMinute(), crewBucket = Math.floor(now / 360);
    if (opts.forceCrewSync || Number(source.expeditionCalendar.lastCrewSyncBucket) !== crewBucket) { setup.ExpeditionYard.syncCrews(source); source.expeditionCalendar.lastCrewSyncBucket = crewBucket; }
    // Release completed trips first, including returns exactly at departure time.
    source.expeditionCalendar.expeditions.filter(entry=>entry.status==="inProgress"&&Number(entry.returnAbsolute)<=now)
        .sort((a,b)=>Number(a.returnAbsolute)-Number(b.returnAbsolute)).forEach(entry=>setup.ExpeditionYard.resolveBackgroundExpedition(entry));
    source.expeditionCalendar.expeditions.slice().sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(a) - setup.ExpeditionYard.entryDepartureAbsolute(b)).forEach(entry => {
        const departure = setup.ExpeditionYard.entryDepartureAbsolute(entry);
        if (entry.status === "scheduled") {
            if (entry.playerEnrolled && !entry.playerJoined) { if (now > departure) { setup.ExpeditionYard.penalizeMissedDeparture(entry); setup.ExpeditionYard.startBackgroundExpedition(entry); } }
            else if (now >= departure) setup.ExpeditionYard.startBackgroundExpedition(entry);
        }
        if (entry.status === "inProgress" && Number(entry.returnAbsolute) <= now) setup.ExpeditionYard.resolveBackgroundExpedition(entry);
    });
    setup.ExpeditionYard.pruneOldReports(source); source.expeditionCalendar.lastSyncAbsolute = now; return source;
};

setup.ExpeditionYard.scenesForEntry = function (entry) { const definition = setup.ExpeditionYard.entryDefinition(entry) || {}; return setup.ExpeditionYard.SCENES[definition.category] || setup.ExpeditionYard.SCENES.convoy; };
setup.ExpeditionYard.runScenesForEntry = function (entry, run) {
    const base = setup.ExpeditionYard.scenesForEntry(entry);
    const incidentIds = run && Array.isArray(run.incidentIds) && run.incidentIds.length ? run.incidentIds.slice(0, 2) : setup.ExpeditionYard.selectLoreIncidents(entry, 2);
    const incidents = incidentIds.map(setup.ExpeditionYard.loreIncidentScene).filter(Boolean);
    if (base.length < 3 || incidents.length < 2) return base.slice();
    const dilemma = setup.ExpeditionYard.convoyDilemmaScene(entry);
    if (dilemma) return [base[0], incidents[0], base[1], dilemma, incidents[1], base[2]];
    return [base[0], incidents[0], base[1], incidents[1], base[2]];
};
setup.ExpeditionYard.beginPlayerExpedition = function (entryId) {
    if (setup.ExpeditionYard.isTemporarilyClosed()) {
        setup.ExpeditionYard.setResult("expedition.closed.blocked", {}, "bad");
        return false;
    }
    const state = setup.ExpeditionYard.ensure(); setup.ExpeditionYard.syncWorld(state); const entry = setup.ExpeditionYard.entryById(entryId, state);
    if (!entry || !setup.ExpeditionYard.playerReadyFor(entry)) { setup.ExpeditionYard.setResult("expedition.departure.notReady", {}, "bad"); return false; }
    if (setup.Survival && typeof setup.Survival.criticalReason === "function" && setup.Survival.criticalReason()) { setup.ExpeditionYard.setResult("expedition.departure.tooWeak", {}, "bad"); return false; }
    // Early check-in actually departs immediately; retain the published date separately.
    entry.actualDepartureAbsolute = setup.ExpeditionYard.currentAbsoluteMinute();
    setup.ExpeditionYard.syncCrewForEntry(entry,state,{atDeparture:true});
    if (!entry.crewIds.length || state.activeRun) { setup.ExpeditionYard.setResult("expedition.departure.notReady", {}, "bad"); return false; }
    entry.playerCheckedIn = true; entry.playerJoined = true; entry.status = "playerActive";
    setup.ExpeditionYard.markCrewAway(entry);
    if (entry.manifestId === "burnerTribute") {
        delete entry.tributeCargo; // a departure-board preview is not a real manifest
        setup.ExpeditionYard.tributeCargoForEntry(entry);
    }
    state.activeRun = { entryId: entry.id,
        // Saved with the active expedition so any later incident cannot worsen needs.
        startNeeds: { hunger: setup.PlayerState.hunger(), thirst: setup.PlayerState.thirst(), fatigue: setup.PlayerState.fatigue() },
        stage: 0, score: 0, logs: [], consequences: [], incidentIds: setup.ExpeditionYard.selectLoreIncidents(entry, 2), incidentDurationMinutes: 0, dilemmaId: null, dilemmaChoiceId: null, feedbackKey: null, feedbackTone: "neutral", outcome: null, actualDurationMinutes: null, salary: 0, rewards: [], reportPrepared: false };
    if (setup.ExpeditionYard.Field364) setup.ExpeditionYard.Field364.initialize(state.activeRun, entry);
    if (setup.Tasks) setup.Tasks.complete(setup.ExpeditionYard.taskId(entry)); if (typeof setup.ExpeditionYard.openExpeditionRun === "function") setup.ExpeditionYard.openExpeditionRun(); return true;
};
setup.ExpeditionYard.outcomeScore = function (outcome) { return ({ exceptional: 2, success: 1, partial: 0, failure: -1, disaster: -2 })[outcome] || 0; };
setup.ExpeditionYard.grantChoiceXp = function (choice) { if (!choice || !choice.skills || !setup.Learning || typeof setup.Learning.grantXp !== "function") return []; const skills = Object.keys(choice.skills).sort((a, b) => Number(choice.skills[b]) - Number(choice.skills[a])).slice(0, 2); return skills.map((skillId, index) => setup.Learning.grantXp(skillId, index === 0 ? 3 : 1, { source: "event" })); };
setup.ExpeditionYard.loseRandomItem = function (run, entry) { if (!setup.Inventory) return null; const inventory = setup.Economy.inventory(), eligible = inventory.map((itemId, index) => ({ itemId, index })).filter(candidate => !setup.Inventory.isEquipped(candidate.itemId)); if (!eligible.length) return null; const pick = eligible[setup.ExpeditionYard.seedText(`${entry.id}:${run.stage}`, 907) % eligible.length], removed = setup.Inventory.removeAt(pick.index, { silent: true }); if (removed) run.consequences.push({ type: "lostItem", itemId: removed }); return removed; };
setup.ExpeditionYard.applyChoiceConsequences = function (run, entry, result, scene) {
    const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, outcome = result.outcome, stress = ({ exceptional: -2, success: -1, partial: 2, failure: 6, disaster: 11 })[outcome] || 0; if (stress) setup.PlayerState.changeStress(stress); if (!["failure", "disaster"].includes(outcome)) return;
    const riskBonus = ({ low: -5, medium: 0, high: 6, extreme: 15, lethal: 15, coercion: 9 })[definition.risk] || 0, injuryChance = (outcome === "disaster" ? 55 : 20) + riskBonus;
    if (setup.Utils.randomInt(1, 100) <= injuryChance && setup.Survival && typeof setup.Survival.addInjury === "function") { const types = scene && Array.isArray(scene.injuryTypes) && scene.injuryTypes.length ? scene.injuryTypes : (definition.injuryTypes || ["bruise", "cut"]), type = types[setup.ExpeditionYard.seedText(`${entry.id}:${run.stage}`, 919) % types.length], severity = outcome === "disaster" ? setup.Utils.randomInt(24, 46) : setup.Utils.randomInt(10, 24), injury = setup.Survival.addInjury(type, severity, { source: "expedition", skipFatigueIncrease: true }); if (injury) run.consequences.push({ type: "injury", injuryId: injury.id, injuryType: injury.type, severity: injury.severity, bodyPart: injury.bodyPart, label: setup.Survival.injuryResultText(injury) }); }
    if (outcome === "disaster" && setup.Utils.randomInt(1, 100) <= 35) setup.ExpeditionYard.loseRandomItem(run, entry);
    if (outcome === "disaster" && !setup.Survival.currentIllness() && setup.Utils.randomInt(1, 100) <= 15) { const illness = setup.Survival.startIllness("common", { source: "expedition", severity: setup.Utils.randomInt(12, 24), remainingSleeps: setup.Utils.randomInt(2, 4), skipNeedsIncrease: true }); if (illness) run.consequences.push({ type: "illness", illnessType: illness.type }); }
};
setup.ExpeditionYard.dilemmaOutcomeBand = function (outcome) { return ["exceptional", "success"].includes(outcome) ? "good" : outcome === "partial" ? "neutral" : "bad"; };
setup.ExpeditionYard.applyConvoyDilemma = function (run, entry, scene, choice, result) {
    if (!run || !entry || !scene || scene.type !== "dilemma" || !choice || !result) return;
    const tensionMap = choice.tension || {}, delta = Number(tensionMap[result.outcome] ?? tensionMap.default ?? 0) || 0;
    if (delta) setup.ExpeditionYard.changeBurnerTension(delta, `convoy:${scene.dilemmaId}:${choice.id}:${result.outcome}`);
    run.dilemmaId = scene.dilemmaId; run.dilemmaChoiceId = choice.id;
    if (entry.manifestId === "burnerTribute") {
        const burners=setup.ExpeditionYard.burnerState();
        const cargo=setup.ExpeditionYard.tributeCargoForEntry(entry) || {personIds:[]};
        const ids=Array.isArray(cargo.personIds) ? cargo.personIds : [];
        const favorable=["exceptional","success"].includes(result.outcome);
        if (choice.tributeEffect === "delivered" && ids.length)
            burners.deliveredTributes=Math.max(0,Number(burners.deliveredTributes)||0)+1;
        if (["partialEscape","freed","returned"].includes(choice.tributeEffect) && favorable && ids.length) {
            const desired=choice.tributeEffect === "partialEscape" ? Math.max(1,Math.floor(ids.length/3)) : ids.length;
            const actual=setup.BurnerPopulation.releaseFromConvoy(cargo.dueDay,ids.slice(0,desired),choice.tributeEffect);
            if (!actual.length && !run.convoyWarningKey) {
                const plan=setup.BurnerPopulation.state().plans[String(cargo.dueDay)];
                run.convoyWarningKey=plan?.delivered ? "burner200.convoyTooLate" : "burner200.convoyNoCaptives";
                run.consequences=Array.isArray(run.consequences)?run.consequences:[];
                run.consequences.push({type:"namedRescueUnsuccessful",dueDay:cargo.dueDay,
                    reason:plan?.delivered ? "alreadyCollected" : "noneEligible"});
            }
            if (actual.length) {
                if (choice.tributeEffect === "returned")
                    burners.returnedCaptives=Math.max(0,Number(burners.returnedCaptives)||0)+actual.length;
                else burners.rescuedCaptives=Math.max(0,Number(burners.rescuedCaptives)||0)+actual.length;
                burners.defiance=Math.max(0,Number(burners.defiance)||0)
                    + ({partialEscape:1,freed:3,returned:4}[choice.tributeEffect]||0);
                run.consequences=Array.isArray(run.consequences)?run.consequences:[];
                run.consequences.push({type:"namedCaptivesSaved",personIds:actual.slice(),dueDay:cargo.dueDay});
            }
        }
    }
};

setup.ExpeditionYard.resolvePlayerChoice = function (choiceId) {
    const state = setup.ExpeditionYard.ensure(), run = state.activeRun, entry = run ? setup.ExpeditionYard.entryById(run.entryId, state) : null; if (!run || !entry || entry.status !== "playerActive" || run.reportPrepared) return null;
    if (setup.ExpeditionYard.Field364?.hasCheckpoint(run)) return setup.ExpeditionYard.Field364.resolve(run, choiceId);
    const scenes = setup.ExpeditionYard.runScenesForEntry(entry, run), scene = scenes[run.stage]; if (!scene) return null; const choice = scene.choices.find(candidate => candidate.id === choiceId); if (!choice) return null; const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, riskDifficulty = Math.round((Number(setup.ExpeditionYard.RISK_DIFFICULTY[definition.risk]) || 4) * 0.35);
    const actionId = scene.type === "incident" ? `expedition:incident:${scene.incidentId}:${choice.id}` : scene.type === "dilemma" ? `expedition:dilemma:${scene.dilemmaId}:${choice.id}` : `expedition:${entry.manifestId}:${choice.id}`;
    const stanceModifier = scene.type === "dilemma" && choice.stanceSensitive ? setup.ExpeditionYard.burnerStanceModifier() : 0;
    const expeditionPolicyDelta = setup.CouncilHouse && typeof setup.CouncilHouse.policyExpeditionDifficultyDelta === "function"
        ? setup.CouncilHouse.policyExpeditionDifficultyDelta()
        : 0;
    const result = choice.fixedOutcome ? { outcome: choice.fixedOutcome, success: true, chance: 100, roll: 0 } : setup.InteractionResolution.resolve(null, { action: actionId, context: choice.context || "work", locationId: setup.ExpeditionYard.LOCATION_ID, difficulty: (Number(choice.difficulty) || 0) + riskDifficulty + expeditionPolicyDelta, baseModifier: stanceModifier, includeRelation: false, includeAppearance: false, includeReputation: false, includePersonality: false, includeTraits: true, includeCondition: true, randomRange: 2, skills: choice.skills || {} });
    setup.ExpeditionYard.grantChoiceXp(choice); run.score += setup.ExpeditionYard.outcomeScore(result.outcome); run.logs.push({ stage: scene.id, choiceId: choice.id, incidentId: scene.incidentId || null, dilemmaId: scene.dilemmaId || null, outcome: result.outcome, chance: result.chance, roll: result.roll }); setup.ExpeditionYard.applyChoiceConsequences(run, entry, result, scene);
    if (scene.type === "incident") {
        const band = setup.ExpeditionYard.dilemmaOutcomeBand(result.outcome);
        run.feedbackKey = `expedition.incident.${scene.incidentId}.result.${band}`;
        run.feedbackTone = band;
        run.incidentDurationMinutes = Number(run.incidentDurationMinutes) || 0;
        run.incidentDurationMinutes += ({ exceptional: -30, success: -15, partial: 15, failure: 60, disaster: 120 })[result.outcome] || 0;
    } else if (scene.type === "dilemma") {
        const band = setup.ExpeditionYard.dilemmaOutcomeBand(result.outcome);
        setup.ExpeditionYard.applyConvoyDilemma(run, entry, scene, choice, result);
        run.feedbackKey = run.convoyWarningKey
            || `expedition.dilemma.${scene.dilemmaId}.result.${choice.id}.${band}`;
        run.feedbackTone = band;
        run.incidentDurationMinutes = Number(run.incidentDurationMinutes) || 0;
        run.incidentDurationMinutes += ({ exceptional: -15, success: 0, partial: 30, failure: 75, disaster: 150 })[result.outcome] || 0;
    } else {
        run.feedbackKey = null; run.feedbackTone = "neutral";
    }
    run.stage += 1; if (run.stage >= scenes.length) setup.ExpeditionYard.preparePlayerReport(run, entry); if (typeof setup.ExpeditionYard.openExpeditionRun === "function") setup.ExpeditionYard.openExpeditionRun(); return result;
};
setup.ExpeditionYard.finalOutcomeFromScore = function (score) { const value = Number(score) || 0; if (value >= 5) return "exceptional"; if (value >= 2) return "success"; if (value >= 0) return "partial"; if (value >= -2) return "failure"; return "disaster"; };
setup.ExpeditionYard.salaryForOutcome = function (entry, outcome) { const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, range = definition.salary || [8, 12], base = range[0] + (setup.ExpeditionYard.seedText(entry.id, 1009) % (range[1] - range[0] + 1)), multiplier = ({ exceptional: 1.55, success: 1.25, partial: 1, failure: 0.55, disaster: 0.2 })[outcome] || 1; return Math.max(0, Math.round(base * multiplier)); };
setup.ExpeditionYard.rewardsForOutcome = function (entry, outcome) {
    if (!["exceptional", "success", "partial"].includes(outcome)) return []; const definition = setup.ExpeditionYard.entryDefinition(entry) || {}, strong = ["exceptional", "success"].includes(outcome), exceptional = outcome === "exceptional";
    switch (definition.loot) {
        case "ronde": return [{ kind: "supply", resource: "rondePortions", amount: strong ? (exceptional ? 6 : 3) : 1 }];
        case "hunt": return [{ kind: "supply", resource: "foodRations", amount: strong ? (exceptional ? 4 : 3) : 1 }];
        case "salvage": { const first = setup.ExpeditionYard.SALVAGE_LOOT[setup.ExpeditionYard.seedText(entry.id, 1013) % setup.ExpeditionYard.SALVAGE_LOOT.length], rewards = [{ kind: "item", itemId: first }]; if (exceptional) { const second = setup.ExpeditionYard.SALVAGE_LOOT[setup.ExpeditionYard.seedText(entry.id, 1019) % setup.ExpeditionYard.SALVAGE_LOOT.length]; if (second !== first) rewards.push({ kind: "item", itemId: second }); } return rewards; }
        case "supply": case "aid": return strong ? [{ kind: "item", itemId: exceptional ? "myceliumWaterFlask" : "mushroomBroth" }] : [];
        case "trade": return strong ? [{ kind: "item", itemId: exceptional ? "peddlerCompass" : "insectBar" }] : [];
        default: return exceptional ? [{ kind: "supply", resource: "foodRations", amount: 1 }] : [];
    }
};
setup.ExpeditionYard.preparePlayerReport = function (run, entry) { if (!run || run.reportPrepared) return run; const stageCount = Math.max(1, Number(run.stage) || 3); const scaledScore = Math.round((Number(run.score) || 0) * 3 / stageCount); run.outcome = setup.ExpeditionYard.finalOutcomeFromScore(scaledScore); run.actualDurationMinutes = Math.max(60, setup.ExpeditionYard.durationForOutcome(entry, run.outcome, 1031) + (Number(run.incidentDurationMinutes) || 0)); run.salary = setup.ExpeditionYard.salaryForOutcome(entry, run.outcome); run.rewards = setup.ExpeditionYard.rewardsForOutcome(entry, run.outcome); run.reportPrepared = true; return run; };
/* The crew provides food, water and rest along the journey: the player's
 * existing needs must never be worsened (or arbitrarily healed) by the trip.
 * Poor outcomes have their own stress, injury and illness consequences in
 * applyChoiceConsequences(), and still advance the actual world clock. */
setup.ExpeditionYard.advanceExpeditionTime = function (minutes, outcome, entryId, startNeeds) {
    const survival = setup.Survival.ensure({ skipRecovery: true });
    const atReturn = {
        hunger: setup.PlayerState.hunger(),
        thirst: setup.PlayerState.thirst(),
        fatigue: setup.PlayerState.fatigue()
    };
    // Existing in-flight saves may lack startNeeds: preserve their current
    // state rather than attempting to reconstruct unknowable departure needs.
    const needsBefore = Object.fromEntries(Object.keys(atReturn).map(need => {
        const raw = startNeeds && Object.prototype.hasOwnProperty.call(startNeeds, need)
            ? Number(startNeeds[need]) : NaN;
        const initial = Number.isFinite(raw) ? setup.Utils.clamp(raw, 0, 100) : atReturn[need];
        return [need, Math.min(initial, atReturn[need])];
    }));
    const previousPause = Boolean(survival.expeditionNeedsPaused);
    const previousSuppression = Boolean(survival.suppressCritical);
    survival.expeditionNeedsPaused = true;
    survival.suppressCritical = true;
    survival.pendingCollapse = null;
    survival.collapseScheduled = false;
    let result;
    try {
        result = setup.GameTime.advance(Math.max(0, Number(minutes) || 0), {
            source: "expedition", expeditionId: entryId || null
        });
    } finally {
        // Other world-time hooks might alter needs; never let an expedition
        // increase them. Honor any legitimate decrease instead of overwriting it.
        setup.PlayerState.setHunger(Math.min(needsBefore.hunger, setup.PlayerState.hunger()));
        setup.PlayerState.setThirst(Math.min(needsBefore.thirst, setup.PlayerState.thirst()));
        setup.PlayerState.setFatigue(Math.min(needsBefore.fatigue, setup.PlayerState.fatigue()));
        survival.expeditionNeedsPaused = previousPause;
        survival.suppressCritical = previousSuppression;
        survival.pendingCollapse = null;
        survival.collapseScheduled = false;
    }
    // Check real medical risks after the trip, never manufactured starvation.
    if (setup.Survival && typeof setup.Survival.scheduleCriticalCheck === "function") {
        survival.lastCollapseCheckMinute = -1;
        setup.Survival.scheduleCriticalCheck({ force: true });
    }
    return result;
};
setup.ExpeditionYard.applyPlayerRewards = function (run) { if (!run) return []; if (Number(run.salary) > 0) setup.Economy.credit(Number(run.salary)); const granted = []; (run.rewards || []).forEach(reward => { if (reward.kind === "supply") { const amount = setup.Inventory.addSupply(reward.resource, reward.amount, { allowPartial: true, silent: true }); granted.push(Object.assign({}, reward, { amount })); } else if (reward.kind === "item") { const result = setup.Inventory.grantReward(reward.itemId, { source: "expedition", locationKey: "expedition", silent: true }); granted.push(Object.assign({}, reward, { queued: Boolean(result.queued) })); } }); return granted; };
setup.ExpeditionYard.applyPlayerReturnRelations = function (entry, outcome) {
    if (!entry) return;
    const profiles = {
        exceptional: {
            leader: { familiarity: 4, affinity: 6, trust: 6, respect: 7 },
            member: { familiarity: 3, affinity: 4, trust: 3, respect: 4 },
            district: 6,
            bastion: 2
        },
        success: {
            leader: { familiarity: 4, affinity: 4, trust: 4, respect: 5 },
            member: { familiarity: 3, affinity: 3, trust: 2, respect: 3 },
            district: 4,
            bastion: 1
        },
        partial: {
            leader: { familiarity: 2, affinity: 1, trust: 1, respect: 1 },
            member: { familiarity: 2, affinity: 1, trust: 1, respect: 1 },
            district: 1,
            bastion: 0
        },
        failure: {
            leader: { familiarity: 2, affinity: -2, trust: -2, respect: -3 },
            member: { familiarity: 2, affinity: -1, trust: -1, respect: -1 },
            district: -2,
            bastion: 0
        },
        disaster: {
            leader: { familiarity: 2, affinity: -4, trust: -5, respect: -5, resentment: 3 },
            member: { familiarity: 2, affinity: -3, trust: -3, respect: -3, resentment: 2 },
            district: -5,
            bastion: -1
        }
    };
    const profile = profiles[outcome] || profiles.partial;
    const leader = setup.ExpeditionYard.leader(entry);
    if (leader && setup.SocialActions) setup.SocialActions.changeRelation(leader, profile.leader);
    (entry.crewIds || [])
        .filter(personId => personId !== entry.leaderId)
        .map(setup.ExpeditionYard.entryPerson)
        .filter(Boolean)
        .forEach(person => { if (setup.SocialActions) setup.SocialActions.changeRelation(person, profile.member); });
    if (setup.Reputation && setup.Reputation.district && profile.district) setup.Reputation.district.change(setup.ExpeditionYard.LOCATION_ID, profile.district, "expeditionReturn");
    if (setup.Reputation && setup.Reputation.bastion && profile.bastion) setup.Reputation.bastion.change(profile.bastion, "expeditionReturn");
};
setup.ExpeditionYard.completePlayerExpedition = function () {
    const state = setup.ExpeditionYard.ensure(), run = state.activeRun, entry = run ? setup.ExpeditionYard.entryById(run.entryId, state) : null; if (!run || !entry || !run.reportPrepared || entry.status!=="playerActive" || run.finalizing364) return false;
    const field = setup.ExpeditionYard.Field364?.hasCheckpoint(run) ? setup.ExpeditionYard.Field364 : null;
    if(field){if(!field.canComplete(run))return false;run.finalizing364=true;field.applyBeforeTime(run,entry);}
    const departureAbsolute = Number.isFinite(entry.actualDepartureAbsolute) ? entry.actualDepartureAbsolute : setup.ExpeditionYard.currentAbsoluteMinute();
    entry.returnAbsolute = departureAbsolute + run.actualDurationMinutes;
    const timeResult=setup.ExpeditionYard.advanceExpeditionTime(run.actualDurationMinutes, run.outcome, entry.id, run.startNeeds);
    if(setup.GameTime.terminalState()){
        entry.status="failed";entry.playerEnrolled=false;
        entry.actualDurationMinutes=timeResult.elapsedMinutes;entry.returnAbsolute=setup.ExpeditionYard.currentAbsoluteMinute();
        if(field){field.release(run,entry);field.detach();}else setup.ExpeditionYard.releaseCrew(entry,"failure");state.activeRun=null;return false;
    }
    const rewards = setup.ExpeditionYard.applyPlayerRewards(run); setup.ExpeditionYard.applyPlayerReturnRelations(entry, run.outcome);
    entry.actualDurationMinutes = run.actualDurationMinutes; entry.returnAbsolute = departureAbsolute + run.actualDurationMinutes; entry.status = "completed"; entry.playerEnrolled = false;
    const crewConsequences = field ? field.release(run,entry) : setup.ExpeditionYard.releaseCrew(entry, run.outcome);
    const report = setup.ExpeditionYard.pushReport(entry, { manifestId: entry.manifestId, departureAbsolute, returnAbsolute: entry.returnAbsolute, estimatedMinutes: (Number(entry.estimatedHours) || 1) * 60, actualDurationMinutes: run.actualDurationMinutes, outcome: run.outcome, playerParticipated: true, crewIds: Array.isArray(entry.crewIds) ? entry.crewIds.slice() : [], leaderId: entry.leaderId, salary: run.salary, rewards, consequences: (Array.isArray(run.consequences) ? run.consequences.slice() : []).concat(crewConsequences), incidentIds: Array.isArray(run.incidentIds) ? run.incidentIds.slice() : [], dilemmaId: run.dilemmaId || null, dilemmaChoiceId: run.dilemmaChoiceId || null, cargoKey: setup.ExpeditionYard.reportCargoKey(entry, run.outcome), ...(field ? { field364:field.archive(run) } : {}) });
    state.activeRun = null; if(field)field.detach(); setup.ExpeditionYard.syncWorld(state); setup.ExpeditionYard.checkBurnerAttack();
    if (setup.Chronicle) setup.Chronicle.note(`expedition-return:${entry.id}`,
        "chronicle.expedition.returned.title", "chronicle.expedition.returned.text",
        { nameKey: `expedition.manifest.${entry.manifestId}.name`, outcomeKey: `expedition.outcome.${report.outcome}` },
        { kind: "mission", family: "expedition", locationId: setup.ExpeditionYard.LOCATION_ID });
    if (setup.Achievements && !setup.PlayerState.section("survivalState")?.dead) setup.Achievements.noteOnce("expeditions", entry.id);
    setup.ExpeditionYard.setResult("expedition.return.player", { name: setup.t(`expedition.manifest.${entry.manifestId}.name`), outcome: setup.t(`expedition.outcome.${report.outcome}`) }, ["exceptional", "success"].includes(report.outcome) ? "good" : report.outcome === "partial" ? "neutral" : "bad"); if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true }); if (setup.Navigation && typeof setup.Navigation.refresh === "function") setup.Navigation.refresh("BastionExpeditionYard"); return report;
};

/* Existing Yard flavour actions. */
setup.ExpeditionYard.listenToReturns = function () { return setup.Rumours.listenAndOpen ? setup.Rumours.listenAndOpen(2) : setup.Rumours.listen(2); };
setup.ExpeditionYard.inspectLevy = function () { const state = setup.ExpeditionYard.ensure(); const tribute = setup.ExpeditionYard.currentBurnerTribute(); const activity = setup.GameTime.advance(30); if (activity?.interrupted || setup.GameTime.terminalState()) return false; state.levy.lastObservedDay = Number(setup.WorldState.currentDay()) || 1; state.levy.manifestRead = true; setup.ExpeditionYard.setResult("expedition.result.levy.inspect", { demand: tribute && tribute.announced ? setup.ExpeditionYard.formatBurnerDemand(tribute.demand) : setup.t("expedition.tribute.notAnnounced") }, "bad"); setup.Navigation.refresh("BastionExpeditionYard"); };
setup.ExpeditionYard.questionLevyClerk = function () { const state = setup.ExpeditionYard.ensure(); const activity = setup.GameTime.advance(30); if (activity?.interrupted || setup.GameTime.terminalState()) return false; const score = setup.ExpeditionYard.skill("persuasion") + setup.ExpeditionYard.skill("oratory") + setup.ExpeditionYard.skill("streetwise") + setup.Utils.randomInt(1, 8) + setup.Difficulty.rollModifier(); state.levy.questionedDay = Number(setup.WorldState.currentDay()) || 1; if (score >= 11) setup.ExpeditionYard.setResult("expedition.result.levy.question.success", {}, "neutral"); else { state.levy.suspicion = Math.max(0, Number(state.levy.suspicion) + 2); setup.ExpeditionYard.setResult("expedition.result.levy.question.failure", {}, "bad"); } setup.Navigation.refresh("BastionExpeditionYard"); };

setup.ExpeditionYard.checkBurnerAttack = function () {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true }), burners = state.burners;
    if (!burners || burners.attackTriggered || burners.attackScheduledAbsolute === null || burners.attackScheduledAbsolute === undefined) return false;
    if (setup.ExpeditionYard.currentAbsoluteMinute() < Number(burners.attackScheduledAbsolute)) return false;
    if (state.activeRun) return false;
    burners.attackTriggered = true;
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    if (typeof Engine !== "undefined" && Engine && typeof Engine.play === "function") Engine.play("BastionBurnerFall");
    return true;
};
setup.ExpeditionYard.onBurnerEconomyTimeStep = function () {
    const state = setup.ExpeditionYard.ensure({ skipRelics: true });
    setup.ExpeditionYard.syncBurnerTributeSystem(state);
    /* Reuse the fully ensured state later in the same ordered world-time slice.
       This keeps Burner pressure ahead of the economy without paying for a
       second calendar ensure before the historical expedition hook. */
    setup.ExpeditionYard._timeStepState = state;
    setup.ExpeditionYard._timeStepAbsolute = setup.ExpeditionYard.currentAbsoluteMinute();
};
setup.ExpeditionYard.onTimeStep = function () {
    const now = setup.ExpeditionYard.currentAbsoluteMinute();
    const cached = Number(setup.ExpeditionYard._timeStepAbsolute) === now ? setup.ExpeditionYard._timeStepState : null;
    const state = cached || setup.ExpeditionYard.ensure({ skipRelics: true });
    setup.ExpeditionYard._timeStepState = null;
    setup.ExpeditionYard._timeStepAbsolute = null;
    setup.ExpeditionYard.syncWorld(state);
    setup.ExpeditionYard.checkBurnerAttack();
};
if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    /* Burner pressure must exist before the dirty-economy and NPC-economy hooks,
       while the expedition calendar keeps its historical post-economy order. */
    setup.WorldTimeHooks.register("burnerEconomy", () => setup.ExpeditionYard.onBurnerEconomyTimeStep(), 35);
    setup.WorldTimeHooks.register("expeditionYard", () => setup.ExpeditionYard.onTimeStep(), 20);
}

/* A furtive relic peddler sells real Old-World tools under supernatural names. */
setup.ExpeditionYard.peddlerDisplayName = function (instance) {
    const actor = setup.ExpeditionYard.peddlerActor(instance);
    return actor ? setup.ExpeditionYard.personName(actor) : setup.t("expedition.peddler.stranger");
};

setup.ExpeditionYard.renderPeddlerOffer = function (instance) {
    if (!instance || !setup.ExpeditionYard.PEDDLER_RELICS[instance.relicId]) return false;
    const id = instance.relicId;
    const price = Math.max(1, Math.floor(Number(instance.currentPrice) || 1));
    setup.ContextEvents.openScene(setup.t("expedition.peddler.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("expedition.peddler.approach", { name: setup.ExpeditionYard.peddlerDisplayName(instance) }), "context-event-lead");
        setup.ContextEvents.paragraph(content, setup.t(`expedition.peddler.${id}.myth`), "context-event-lead");
        setup.ContextEvents.paragraph(content, setup.t(`expedition.peddler.${id}.pitch`));
        setup.ContextEvents.paragraph(content, setup.t(`expedition.peddler.${id}.story`));
        setup.ContextEvents.paragraph(content, setup.t("expedition.peddler.doubt"));
        setup.ContextEvents.paragraph(content, setup.t("expedition.peddler.hidden"));
        setup.ContextEvents.paragraph(content, setup.t("expedition.peddler.price", { price }), "context-event-price");

        if (instance.askedWhy) setup.ContextEvents.feedback(content, setup.t("expedition.peddler.why.answer"), "neutral");
        if (instance.feedbackKey) setup.ContextEvents.feedback(content, setup.t(instance.feedbackKey, instance.feedbackValues || {}), instance.feedbackTone || "neutral");

        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        if (!instance.askedWhy) {
            const whyButton = setup.ContextEvents.addButton(actions, setup.t("expedition.peddler.why.ask"), () => {
                if (instance.askedWhy) return;
                instance.askedWhy = true;
                instance.feedbackKey = null;
                // A locked ContextEvents modal refuses to reopen while visible.
                // Reply in the *existing* modal, on the first click instead.
                setup.ContextEvents.feedback(content, setup.t("expedition.peddler.why.answer"), "neutral");
                if (whyButton) whyButton.disabled = true;
            });
        }
        setup.ContextEvents.addButton(actions, setup.t("expedition.peddler.appraise"), () => {
            const result = setup.ExpeditionYard.peddlerAppraise(instance);
            instance.feedbackKey = result && result.key;
            instance.feedbackValues = result && result.values || {};
            instance.feedbackTone = result && result.level >= 3 ? "good" : result && result.level > 0 ? "neutral" : "bad";
            setup.ExpeditionYard.renderPeddlerOffer(instance);
        });
        setup.ContextEvents.addButton(actions, setup.t("expedition.peddler.haggle", { round: Math.min(setup.ExpeditionYard.PEDDLER_MAX_HAGGLE_ROUNDS, Number(instance.haggleRounds) + 1), max: setup.ExpeditionYard.PEDDLER_MAX_HAGGLE_ROUNDS }), () => {
            const result = setup.ExpeditionYard.peddlerHaggle(instance);
            if (!result) {
                instance.feedbackKey = "expedition.peddler.haggle.exhausted";
                instance.feedbackValues = {};
                instance.feedbackTone = "bad";
            } else {
                instance.feedbackKey = `expedition.peddler.haggle.${result.resolution.outcome}`;
                instance.feedbackValues = { old: result.previous, price: result.price };
                instance.feedbackTone = ["exceptional", "success"].includes(result.resolution.outcome) ? "good" : result.resolution.outcome === "disaster" ? "bad" : "neutral";
            }
            setup.ExpeditionYard.renderPeddlerOffer(instance);
        }, { disabled: Number(instance.haggleRounds) >= setup.ExpeditionYard.PEDDLER_MAX_HAGGLE_ROUNDS });
        setup.ContextEvents.addButton(actions, setup.t("expedition.peddler.buy", { price }), () => {
            const purchase = setup.ExpeditionYard.buyPeddlerRelic(instance);
            if (!purchase.ok) {
                instance.feedbackKey = purchase.reason === "space" ? "expedition.peddler.buy.noSpace" : "expedition.peddler.buy.noMoney";
                instance.feedbackValues = { price };
                instance.feedbackTone = "bad";
                return setup.ExpeditionYard.renderPeddlerOffer(instance);
            }
            setup.ContextEvents.showResult(instance, {
                outcome: "bought",
                tone: "good",
                title: setup.t("expedition.peddler.result.title"),
                text: setup.t("expedition.peddler.result.bought", { item: setup.Items.name(purchase.id), price: purchase.price })
            });
        }, {
            className: "is-highlighted",
            disabled: !setup.Economy.canAfford(price) || !setup.Inventory.canAdd(1),
            title: !setup.Inventory.canAdd(1) ? setup.t("expedition.peddler.buy.noSpace") : !setup.Economy.canAfford(price) ? setup.t("expedition.peddler.buy.noMoney", { price }) : ""
        });
        setup.ContextEvents.addButton(actions, setup.t("expedition.peddler.leave"), () => {
            setup.ContextEvents.showResult(instance, {
                outcome: "refused",
                tone: "neutral",
                title: setup.t("expedition.peddler.result.title"),
                text: setup.t("expedition.peddler.result.refused")
            });
        });
        content.appendChild(actions);
    }, "expedition-peddler-modal");
    return true;
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "expedition_secret_relic_peddler",
        family: "expedition_secret_trade",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 8,
        trigger: { locationIds: [setup.ExpeditionYard.LOCATION_ID], passages: ["BastionExpeditionYard"] },
        isEligible() { return setup.ExpeditionYard.peddlerEligible(); },
        createInstance() { return setup.ExpeditionYard.createPeddlerOffer(); },
        open(instance) { return setup.ExpeditionYard.renderPeddlerOffer(instance); }
    });
}


/* Burner tribute/distribution/tension chatter: world texture, not player control. */
setup.ExpeditionYard.burnerTensionChatterBand = function (tension) {
    const value = setup.Utils.clamp(Number(tension) || 0, 0, setup.ExpeditionYard.BURNER_TENSION_MAX);
    if (value >= 90) return { id: "critical", cadenceDays: 1, weight: 3.2 };
    if (value >= 75) return { id: "hostile", cadenceDays: 2, weight: 2.4 };
    if (value >= 60) return { id: "strained", cadenceDays: 3, weight: 1.7 };
    if (value >= 45) return { id: "uneasy", cadenceDays: 4, weight: 1.0 };
    return null;
};
setup.ExpeditionYard.burnerChatterKindForPerson = function (person, tension) {
    const profile = setup.NPCBehaviour && typeof setup.NPCBehaviour.ensure === "function" ? setup.NPCBehaviour.ensure(person) : null;
    const dimensions = profile && profile.dimensions ? profile.dimensions : {};
    const motivations = profile && Array.isArray(profile.motivations) ? profile.motivations : [];
    const personality = person && person.personality ? person.personality : {};
    const risk = Number(dimensions.riskTolerance) || 50;
    const dominance = Number(dimensions.dominance) || 50;
    const compassion = Number(dimensions.compassion) || 50;
    const loyalty = Number(dimensions.loyalty) || 50;
    const suspicion = Number(personality.suspicion) || 50;
    const discipline = Number(personality.discipline) || 50;
    const pressure = setup.EconomicPressure && typeof setup.EconomicPressure.score === "function"
        ? Math.max(0, setup.EconomicPressure.score("social"), setup.EconomicPressure.score("food"), setup.EconomicPressure.score("water"), setup.EconomicPressure.score("medicine"))
        : 0;
    const broke = setup.NPCEconomy && typeof setup.NPCEconomy.cashStatus === "function" && setup.NPCEconomy.cashStatus(person) === "broke";
    const security = motivations.includes("security") ? 18 : 0;
    const duty = motivations.includes("duty") ? 8 : 0;
    const power = motivations.includes("power") ? 10 : 0;
    const money = motivations.includes("money") ? 8 : 0;
    const tensionWeight = setup.Utils.clamp(Number(tension) || 0, 0, 100) * 0.18;
    const scores = {
        defiant: risk * 0.42 + dominance * 0.34 + power + tensionWeight - discipline * 0.08,
        fearful: (100 - risk) * 0.46 + suspicion * 0.18 + security + tensionWeight + pressure * 2.2,
        councilDoubt: suspicion * 0.30 + compassion * 0.17 + (100 - loyalty) * 0.18 + tensionWeight + pressure * 1.8 - duty,
        hardship: (broke ? 34 : 0) + pressure * 5.5 + money + security * 0.35 + tensionWeight,
        resigned: discipline * 0.22 + loyalty * 0.20 + suspicion * 0.12 + tensionWeight
    };
    const tie = id => setup.NPC.stringHash(`${person && person.id || "npc"}:${id}:burner-sentiment`) % 1000;
    return Object.entries(scores).sort((a, b) => Number(b[1]) - Number(a[1]) || tie(a[0]) - tie(b[0]))[0][0];
};
setup.ExpeditionYard.burnerChatterCandidate = function () {
    const tribute = setup.ExpeditionYard.currentBurnerTribute();
    const distribution = setup.ExpeditionYard.recentBurnerDistribution(1);
    const tension = setup.ExpeditionYard.burnerTension();
    const tensionBand = setup.ExpeditionYard.burnerTensionChatterBand(tension);
    const burners = setup.ExpeditionYard.burnerState();
    const scheduled = Number(burners && burners.attackScheduledAbsolute);
    const remainingMinutes = Number.isFinite(scheduled) && !burners.attackTriggered
        ? scheduled - setup.ExpeditionYard.currentAbsoluteMinute() : NaN;
    const attackImminent = Number.isFinite(remainingMinutes) && remainingMinutes > 0;
    const severe = tribute && tribute.announced && !tribute.completed && setup.ExpeditionYard.burnerDemandSeverity(tribute.demand) >= 3;
    const revised = tribute && tribute.revision && tribute.revision.direction === "increase";
    if (!attackImminent && !severe && !revised && !distribution && !tensionBand) return null;
    const population = setup.NPC && typeof setup.NPC.ensurePopulation === "function"
        ? setup.NPC.ensurePopulation().filter(person => person && person.alive !== false && Number(person.age) >= 18) : [];
    const localPeople = population.filter(person => Number(person.state && person.state.currentLocation) === Number(setup.WorldState.locationId()));
    if (!localPeople.length && !attackImminent) return null;
    /* An imminent assault warning must not disappear merely because the current
       public location happens to have no scheduled NPC in this time bucket. A
       resident can plausibly be crossing the district while the alarm spreads. */
    const people = localPeople.length ? localPeople : population;
    if (!people.length) return null;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const person = people.slice().sort((a, b) => setup.NPC.stringHash(`${day}:${a.id}:burner-chatter`) - setup.NPC.stringHash(`${day}:${b.id}:burner-chatter`))[0];
    if (attackImminent) return { person, kind: "imminent", tribute, distribution, tension, tensionBand, marker: `attack:${scheduled}`, hours: Math.max(1, Math.ceil(remainingMinutes / 60)) };
    if (distribution) return { person, kind: "distribution", tribute, distribution, tension, tensionBand, marker: `distribution:${distribution.day}` };
    if (revised) return { person, kind: "revision", tribute, distribution, tension, tensionBand, marker: `tribute:${tribute.dueDay}:revision` };
    if (severe) return { person, kind: "heavy", tribute, distribution, tension, tensionBand, marker: `tribute:${tribute.dueDay}:heavy` };
    const kind = setup.ExpeditionYard.burnerChatterKindForPerson(person, tension);
    const bucket = Math.floor((day - 1) / Math.max(1, Number(tensionBand.cadenceDays) || 1));
    return { person, kind, tribute, distribution, tension, tensionBand, marker: `tension:${tensionBand.id}:${bucket}` };
};
if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    setup.ContextEvents.register({
        id: "burner_world_chatter",
        family: "burner_world_pressure",
        difficultyTone: "neutral",
        repeatPolicy: "repeatable",
        weight: 2,
        weightModifier() {
            const candidate = setup.ExpeditionYard.burnerChatterCandidate();
            if (candidate && candidate.kind === "imminent") return 50;
            const band = setup.ExpeditionYard.burnerTensionChatterBand(setup.ExpeditionYard.burnerTension());
            return band ? band.weight : 1;
        },
        forceTrigger() {
            const candidate = setup.ExpeditionYard.burnerChatterCandidate();
            if (!candidate || candidate.kind !== "imminent") return false;
            return setup.ContextEvents.fact(`burnerChatter:${candidate.marker}`, false) !== true;
        },
        trigger: { sources: ["time", "travel", "wait", "training", "sleep"], passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
        isEligible() {
            const candidate = setup.ExpeditionYard.burnerChatterCandidate();
            if (!candidate) return false;
            return setup.ContextEvents.fact(`burnerChatter:${candidate.marker}`, false) !== true;
        },
        createInstance() {
            const candidate = setup.ExpeditionYard.burnerChatterCandidate();
            if (!candidate) return null;
            return { personId: candidate.person.id, chatterKind: candidate.kind, marker: candidate.marker, tension: candidate.tension, hours: candidate.hours || 0, actorIds: [candidate.person.id] };
        },
        open(instance) {
            const person = setup.NPC.personById(instance.personId);
            if (!person) return setup.ContextEvents.finish(instance, "cancelled", { reason: "personMissing" });
            setup.ContextEvents.openScene(setup.t("expedition.burner.chatter.title"), content => {
                setup.ContextEvents.paragraph(content, setup.t(`expedition.burner.chatter.${instance.chatterKind}`, { name: setup.NPC.displayName(person), hours: Math.max(1, Number(instance.hours) || 1) }), "context-event-lead");
                const actions = document.createElement("div");
                actions.className = "central-action-list context-event-actions";
                setup.ContextEvents.addButton(actions, setup.t("context.event.continue"), () => {
                    // A detached or repeated scene must not resolve the event again
                    // or close a newer modal. The normal action latch also protects clicks.
                    if (setup.ContextEvents.ensure().history.some(record => record.instanceId === instance.instanceId)) return;
                    setup.ContextEvents.setFact(`burnerChatter:${instance.marker}`, true);
                    setup.ContextEvents.finish(instance, "heard", { kind: instance.chatterKind, personId: person.id });
                    setup.GameModal.close({ silent: true });
                    if (typeof State !== "undefined" && State.passage) setup.Navigation.refresh(State.passage);
                }, { className: "is-highlighted" });
                content.appendChild(actions);
            }, "burner-world-chatter-event");
        }
    });
}
