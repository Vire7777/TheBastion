export function registerExpeditionsTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;

    testAt(69, "expedition-yard casual jobs are public, rotate daily and disappear while closed", () => {
        const jobIds = Object.keys(setup.ExpeditionYard.JOBS);
        assert(jobIds.length >= 4);

        for (let day = 1; day <= 12; day += 1) {
            reset({ day, hour: 8, minute: 0, locationId: 2, npcPopulation: [] });
            const offers = setup.CasualWork.offerIds(2, jobIds);
            assert(offers.length >= 1 && offers.length <= 3, `Day ${day} produced ${offers.length} offers`);
            assert.equal(offers.length, new Set(offers).size);
            assert(offers.every(id => jobIds.includes(id)));
        }

        reset({ day: 19, hour: 8, minute: 0, locationId: 2, npcPopulation: [] });
        State.variables.casualWork = {
            version: 2,
            day: 19,
            offers: { 2: { day: 19, signature: "legacy", ids: ["loadCarts"], claimed: [] } },
            accepted: [{ locationId: 2, jobId: "loadCarts" }]
        };
        const migratedOffers = setup.CasualWork.offerIds(2, jobIds);
        assert(!migratedOffers.includes("loadCarts"), "A task already completed before the patch must not be offered again");
        assert(migratedOffers.length >= 1 && migratedOffers.length <= 3);

        reset({ day: 20, hour: 8, minute: 0, locationId: 2, npcPopulation: [] });
        assert.equal(setup.ExpeditionYard.isOpen(), true);
        assert.equal(setup.ExpeditionYard.canStartJob({ minutes: 90 }), true);
        const morningPanel = context.document.createElement("div");
        setup.ExpeditionYard.renderPanel(morningPanel);
        const flatten = node => [node, ...((node && node.children) || []).flatMap(flatten)];
        const morningLabels = flatten(morningPanel)
            .filter(node => node.tagName === "BUTTON")
            .map(node => node.textContent);
        const morningOffers = setup.CasualWork.offerIds(2, jobIds);
        assert(morningOffers.every(id => morningLabels.includes(setup.t(`expedition.job.${id}`, {
            minutes: setup.ExpeditionYard.JOBS[id].minutes,
            pay: setup.ExpeditionYard.JOBS[id].pay
        }))));

        reset({ day: 20, hour: 21, minute: 0, locationId: 2, npcPopulation: [] });
        assert.equal(setup.ExpeditionYard.isOpen(), false);
        const nightPanel = context.document.createElement("div");
        setup.ExpeditionYard.renderPanel(nightPanel);
        const nightNodes = flatten(nightPanel);
        const nightLabels = nightNodes.filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        assert(jobIds.every(id => !nightLabels.includes(setup.t(`expedition.job.${id}`, {
            minutes: setup.ExpeditionYard.JOBS[id].minutes,
            pay: setup.ExpeditionYard.JOBS[id].pay
        }))));
        assert(nightNodes.some(node => node.textContent === setup.t("expedition.work.closed")));

        reset({ day: 21, hour: 20, minute: 0, locationId: 2, npcPopulation: [] });
        assert.equal(setup.ExpeditionYard.canStartJob({ minutes: 60 }), true);
        assert.equal(setup.ExpeditionYard.canStartJob({ minutes: 75 }), false);
    });
    testAt(70, "expedition calendar keeps roughly nine departures in every rolling seven-day window", () => {
        let sampledWeeks = 0;
        let sampledDepartures = 0;
        const categories = new Set();

        for (let weekStart = 1; weekStart <= 134; weekStart += 7) {
            reset({ day: weekStart, hour: 0, minute: 0, locationId: 2 });
            const state = setup.ExpeditionYard.ensure({ skipRelics: true });
            setup.ExpeditionYard.generateWeek(state, weekStart + 7);
            const entries = state.expeditionCalendar.expeditions.filter(entry => entry.day >= weekStart && entry.day <= weekStart + 13);
            const counts = Array.from({ length: 14 }, (_, offset) => entries.filter(entry => entry.day === weekStart + offset).length);

            const firstWeekTotal = counts.slice(0, 7).reduce((sum, count) => sum + count, 0);
            assert(firstWeekTotal >= 8 && firstWeekTotal <= 10, `Week ${weekStart} produced ${firstWeekTotal} departures`);
            assert(counts.slice(0, 7).some(count => count === 0), "Every generated week should be able to contain a quiet day");
            assert(counts.every(count => count >= 0 && count <= 3), "No day may schedule more than three departures");

            for (let start = 0; start <= 7; start += 1) {
                const rolling = counts.slice(start, start + 7).reduce((sum, count) => sum + count, 0);
                assert(rolling >= 8 && rolling <= 10, `Rolling window ${weekStart + start} produced ${rolling} departures`);
            }

            entries.forEach(entry => categories.add(setup.ExpeditionYard.entryDefinition(entry).category));
            sampledDepartures += firstWeekTotal;
            sampledWeeks += 1;
        }

        const mean = sampledDepartures / sampledWeeks;
        assert(mean >= 8.5 && mean <= 9.5, `Mean weekly departures should remain around nine, got ${mean}`);
        assert.deepEqual(Array.from(categories).sort(), ["convoy", "hunt", "ronde", "salvage"]);
    });
    testAt(71, "expedition risks use varied low medium high and extreme bands instead of fixed manifest risks", () => {
        resetExpeditionWorld({ day: 1, hour: 8, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        setup.ExpeditionYard.syncWorld(state, { forceCrewSync: true });
        const future = setup.ExpeditionYard.futureExpeditions();
        const visibleRisks = new Set(future.map(entry => entry.definition.risk));
        assert.deepEqual(Array.from(visibleRisks).sort(), ["extreme", "high", "low", "medium"]);
        assert(setup.ExpeditionYard.RISK_DIFFICULTY.low < setup.ExpeditionYard.RISK_DIFFICULTY.medium);
        assert(setup.ExpeditionYard.RISK_DIFFICULTY.medium < setup.ExpeditionYard.RISK_DIFFICULTY.high);
        assert(setup.ExpeditionYard.RISK_DIFFICULTY.high < setup.ExpeditionYard.RISK_DIFFICULTY.extreme);

        // Reconnaissance missions can replace a hunting departure in a given week.
        // Inspect several actual calendar weeks instead of requiring two hunts in
        // one randomly composed seven-day noticeboard.
        for (const week of [8,15,22,29]) setup.ExpeditionYard.generateWeek(state,week);
        const huntingRisks = new Set(state.expeditionCalendar.expeditions
            .filter(entry => entry.manifestId === "huntingParty").map(entry => entry.risk));
        assert(huntingRisks.size >= 2, "Hunting parties should carry varied risk across several weeks");
        const burner = state.expeditionCalendar.expeditions.find(entry => entry.manifestId === "burnerTribute");
        assert(burner && setup.ExpeditionYard.entryDefinition(burner).specialCondition === "burnerCustody");
        assert(!future.some(entry => entry.definition.risk === "coercion" || entry.definition.risk === "lethal"), "Special conditions and legacy lethal labels must not replace the four-level risk scale");

        const originalLanguage = context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage = "Français";
            assert.equal(setup.t("expedition.risk.low"), "faible");
            assert.equal(setup.t("expedition.risk.medium"), "moyen");
            assert.equal(setup.t("expedition.risk.extreme"), "extrême");
        } finally {
            context.settings.soupirLanguage = originalLanguage;
        }

        for (let weekStart = 1; weekStart <= 134; weekStart += 7) {
            reset({ day: weekStart, hour: 0, minute: 0, locationId: 2 });
            const sample = setup.ExpeditionYard.ensure({ skipRelics: true }).expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled" && entry.day >= weekStart && entry.day < weekStart + 7);
            const bands = new Set(sample.map(entry => setup.ExpeditionYard.entryDefinition(entry).risk));
            assert.deepEqual(Array.from(bands).sort(), ["extreme", "high", "low", "medium"], `Week ${weekStart} should contain all four normal risk bands`);
            assert(sample.filter(entry => entry.manifestId === "rondeHarvest").every(entry => setup.ExpeditionYard.entryDefinition(entry).risk !== "low"), "Ronde harvesting should never be classified as low risk");
        }
    });
    testAt(72, "the Expedition Yard exposes separate future, active and return registers", () => {
        resetExpeditionWorld({ day: 3, hour: 8, minute: 0, locationId: 2 });
        const panel = context.document.createElement("div");
        setup.ExpeditionYard.renderDepartureBoard(panel);
        const labels = flattenDom(panel).filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        assert(labels.includes(setup.t("expedition.manifest.openBoard")));
        assert(labels.includes(setup.t("expedition.active.open")));
        assert(labels.includes(setup.t("expedition.reports.open")));
        assert.equal(labels.filter(label => [setup.t("expedition.manifest.openBoard"), setup.t("expedition.active.open"), setup.t("expedition.reports.open")].includes(label)).length, 3);

        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled" && setup.ExpeditionYard.entryDepartureAbsolute(candidate) > setup.ExpeditionYard.currentAbsoluteMinute());
        assert(entry);
        entry.status = "inProgress";
        entry.actualDurationMinutes = 360;
        entry.returnAbsolute = setup.ExpeditionYard.currentAbsoluteMinute() + 360;

        const originalOpen = setup.GameModal.open;
        let captured = null;
        setup.GameModal.open = (title, renderContent, className) => {
            const content = context.document.createElement("div");
            renderContent(content);
            captured = { title, className, content };
        };
        try {
            setup.ExpeditionYard.openActiveExpeditions();
        } finally {
            setup.GameModal.open = originalOpen;
        }
        assert(captured);
        assert.equal(captured.className, "expedition-active-modal");
        assert.equal(flattenDom(captured.content).filter(node => node.tagName === "BUTTON").length, 0, "Active expeditions must be read-only");
    });
    testAt(73, "day one already contains pre-existing expeditions in progress and recent return reports", () => {
        resetExpeditionWorld({ day: 1, hour: 8, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        setup.ExpeditionYard.syncWorld(state, { forceCrewSync: true });
        const active = setup.ExpeditionYard.activeExpeditions();
        const reports = setup.ExpeditionYard.reports();
        assert(active.some(entry => entry.historical === true), "The Bastion should already have an expedition outside on the player's first day");
        assert(reports.length > 0, "The Expedition Yard should already have return reports on the player's first day");
        assert(reports.every(report => Number(report.returnAbsolute) <= setup.ExpeditionYard.currentAbsoluteMinute()));
        assert.equal(state.expeditionCalendar.prehistorySeeded, true);
    });
    testAt(74, "expedition reports expose only the preceding seven days", () => {
        resetExpeditionWorld({ day: 20, hour: 12, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.expeditionCalendar.prehistorySeeded = true;
        const now = setup.ExpeditionYard.currentAbsoluteMinute();
        state.expeditionReports = [
            { id: "recent-report", expeditionId: "recent", manifestId: "huntingParty", returnAbsolute: now - (6 * 1440), actualDurationMinutes: 600, outcome: "success" },
            { id: "old-report", expeditionId: "old", manifestId: "salvageSweep", returnAbsolute: now - (8 * 1440), actualDurationMinutes: 600, outcome: "partial" }
        ];
        assert.deepEqual(setup.ExpeditionYard.reports().map(report => report.id), ["recent-report"]);
        setup.ExpeditionYard.pruneOldReports(state);
        assert.deepEqual(state.expeditionReports.map(report => report.id), ["recent-report"]);
    });
    testAt(75, "the game calendar uses localized calendar dates instead of numbered day labels", () => {
        reset({ day: 1, hour: 6, minute: 30 });
        const originalLanguage = context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage = "Français";
            assert.equal(setup.GameCalendar.formatDate(1), "23 septembre");
            assert.equal(setup.GameCalendar.formatDate(9), "1 octobre");
            assert.equal(setup.GameUI.formatDateTime(1, 6, 30), "23 septembre, 06:30");
            context.settings.soupirLanguage = "English";
            assert.equal(setup.GameCalendar.formatDate(1), "September 23");
        } finally {
            context.settings.soupirLanguage = originalLanguage;
        }
    });
    testAt(76, "puncture injuries and legacy expedition injury labels are localized", () => {
        reset();
        const originalLanguage = context.settings.soupirLanguage;
        try {
            const expected = { English: "puncture wound", "Français": "plaie perforante", "Español": "herida punzante", Magyar: "szúrt seb" };
            for (const [language, label] of Object.entries(expected)) {
                context.settings.soupirLanguage = language;
                assert.equal(setup.t("survival.injury.type.puncture"), label);
                const text = setup.Survival.injuryLabel({ type: "puncture", severity: 35, bodyPart: "torso" });
                assert(text.includes(label));
                assert(!text.includes("[survival.injury.type.puncture]"));
            }
            context.settings.soupirLanguage = "Français";
            const repaired = setup.ExpeditionYard.consequenceText({ type: "injury", label: "Blessure grave : [survival.injury.type.puncture], torse" });
            assert.equal(repaired, "Blessure grave : plaie perforante, torse");
        } finally {
            context.settings.soupirLanguage = originalLanguage;
        }
    });
    testAt(77, "Expedition Yard summary uses the shared label-value hierarchy", () => {
        resetExpeditionWorld({ day: 1, hour: 8, minute: 0, locationId: 2 });
        const host = context.document.createElement("div");
        setup.ExpeditionYard.renderPanel(host);
        const nodes = flattenDom(host);
        const summary = nodes.find(node => String(node.className || "").split(/\s+/).includes("expedition-summary"));
        assert(summary, "The Expedition Yard summary should render");
        const rows = (summary.children || []).filter(node => String(node.className || "").split(/\s+/).includes("central-info-row"));
        assert.equal(rows.length, 4, "The Expedition Yard should use four standard information rows");
        rows.forEach(row => {
            const label = (row.children || []).find(node => String(node.className || "").split(/\s+/).includes("central-info-label"));
            const value = (row.children || []).find(node => String(node.tagName || "").toLowerCase() === "strong");
            assert(label, "Each Expedition Yard summary row should use the small muted label style");
            assert(value, "Each Expedition Yard summary row should render its value in strong emphasis");
        });
        const css = fs.readFileSync(path.join(STYLES, "85-expedition-yard/00-expedition-yard.css"), "utf8");
        assert(!/\.expedition-summary\s*>\s*div\s*\{[\s\S]*?display\s*:\s*grid\s*;/.test(css),
            "Expedition Yard summary rows must keep the shared horizontal label-value layout");
    });
    testAt(78, "future expedition crews fill progressively with unique persistent adults and useful professions", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        setup.ExpeditionYard.syncWorld(state, { forceCrewSync: true });
        const future = state.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled" && entry.day <= 7);
        assert(future.length >= 8 && future.length <= 10);
        let professionMatches = 0;

        for (const entry of future) {
            assert(entry.crewIds.length >= 1, `${entry.id} should have begun recruiting`);
            assert(entry.crewIds.length <= entry.maxCrew);
            assert.equal(entry.crewIds.length, new Set(entry.crewIds).size);
            if (entry.leaderId) assert(entry.crewIds.includes(entry.leaderId));
            for (const personId of entry.crewIds) {
                const person = setup.ExpeditionYard.entryPerson(personId);
                assert(person && person.alive !== false);
                assert.notEqual(person.occupation, "child");
                assert(!Number.isFinite(Number(person.age)) || Number(person.age) >= 18);
                if ((setup.ExpeditionYard.entryDefinition(entry).professions || []).includes(person.occupation)) professionMatches += 1;
            }
        }
        assert(professionMatches > 0, "Professional suitability should influence at least some crew assignments");

        for (let i = 0; i < future.length; i += 1) {
            for (let j = i + 1; j < future.length; j += 1) {
                if (!setup.ExpeditionYard.entriesOverlap(future[i], future[j])) continue;
                const overlap = future[i].crewIds.filter(id => future[j].crewIds.includes(id));
                assert.equal(overlap.length, 0, "One persistent NPC cannot serve on overlapping expeditions");
            }
        }
    });
    testAt(79, "caravan enrollment is manpower-led, relation-lenient and creates a dated player task", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.filter(candidate => candidate.status === "scheduled").sort((a, b) => setup.ExpeditionYard.entryDepartureAbsolute(b) - setup.ExpeditionYard.entryDepartureAbsolute(a))[0];
        assert(entry);
        entry.maxCrew = Math.max(8, Number(entry.maxCrew) || 0);
        entry.crewIds = [];
        entry.leaderId = null;
        state.expeditionCalendar.lastCrewSyncBucket = Math.floor(setup.ExpeditionYard.currentAbsoluteMinute() / 360);

        const originalResolve = setup.InteractionResolution.resolve;
        let capturedOptions = null;
        setup.InteractionResolution.resolve = (_person, options) => {
            capturedOptions = options;
            return { outcome: "partial", success: false, chance: 58, roll: 55 };
        };
        let result;
        try {
            result = setup.ExpeditionYard.enrollPlayer(entry.id);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }

        assert.equal(result.accepted, true, "A partial manpower decision should still accept the player");
        assert(capturedOptions);
        assert.equal(capturedOptions.includeRelation, false, "Caravan masters must not apply the normal relation gate");
        assert(Number(capturedOptions.baseModifier) >= 6, "Vacant seats should materially help enrollment");
        assert.equal(entry.playerEnrolled, true);
        assert(setup.ExpeditionYard.crewCount(entry) <= entry.maxCrew);
        const task = setup.WorldState.tasks().find(candidate => candidate.id === setup.ExpeditionYard.taskId(entry));
        assert(task && task.status === "active");
        assert.equal(task.deadline.day, entry.day);
        assert.equal(task.deadline.hour, Math.floor(entry.minute / 60));
        assert.equal(task.deadline.minute, entry.minute % 60);
        assert.equal(task.descriptionValues.dateDay, entry.day);
        assert.equal(task.descriptionValues.time, setup.ExpeditionYard.formatTime(entry.minute));
    });
    testAt(80, "full expeditions and simultaneous expedition commitments are rejected", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        let state = setup.ExpeditionYard.ensure({ skipRelics: true });
        let entries = state.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled");
        const full = entries[0];
        setup.ExpeditionYard.syncCrewForEntry(full, state);
        const candidates = setup.ExpeditionYard.selectCrewCandidates(full, state);
        full.crewIds = candidates.slice(0, full.maxCrew).map(person => person.id);
        full.leaderId = full.crewIds[0] || null;
        state.expeditionCalendar.lastCrewSyncBucket = Math.floor(setup.ExpeditionYard.currentAbsoluteMinute() / 360);
        assert.equal(setup.ExpeditionYard.remainingSeats(full), 0);
        assert.equal(setup.ExpeditionYard.enrollPlayer(full.id).reason, "full");

        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        state = setup.ExpeditionYard.ensure({ skipRelics: true });
        entries = state.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled");
        const first = entries.at(-1);
        const second = entries.at(-2);
        first.maxCrew = second.maxCrew = 8;
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        try {
            assert.equal(setup.ExpeditionYard.enrollPlayer(first.id).accepted, true);
            const refusal = setup.ExpeditionYard.enrollPlayer(second.id);
            assert.equal(refusal.accepted, false);
            assert.equal(refusal.reason, "alreadyEnrolled");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });
    testAt(81, "the expedition gathering window accepts the preceding hour and the exact departure minute", () => {
        reset({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled");
        assert(entry);
        entry.playerEnrolled = true;
        const departure = setup.ExpeditionYard.entryDepartureAbsolute(entry);

        setAbsoluteMinute(departure - 61, 2);
        assert.equal(setup.ExpeditionYard.playerReadyFor(entry), false);
        setAbsoluteMinute(departure - 60, 2);
        assert.equal(setup.ExpeditionYard.playerReadyFor(entry), true);
        setAbsoluteMinute(departure, 2);
        assert.equal(setup.ExpeditionYard.playerReadyFor(entry), true, "The exact departure minute remains boardable");
        setAbsoluteMinute(departure + 1, 2);
        assert.equal(setup.ExpeditionYard.playerReadyFor(entry), false);
        setAbsoluteMinute(departure - 30, 3);
        assert.equal(setup.ExpeditionYard.playerReadyFor(entry), false, "The player must physically be in the Expedition Yard");
    });
    testAt(82, "missing an enrolled departure fails the task and damages leader, district and Bastion standing", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled");
        setup.ExpeditionYard.syncCrewForEntry(entry, state);
        assert(entry.leaderId);
        entry.playerEnrolled = true;
        setup.ExpeditionYard.ensurePlayerTask(entry);
        const leader = setup.ExpeditionYard.leader(entry);
        const beforeTrust = Number(leader.playerRelation && leader.playerRelation.trust) || 0;
        const beforeDistrict = setup.Reputation.district.get(2);
        const beforeBastion = setup.Reputation.bastion.get();

        setAbsoluteMinute(setup.ExpeditionYard.entryDepartureAbsolute(entry) + 1, 2);
        setup.ExpeditionYard.syncWorld(state);

        assert.equal(entry.playerMissed, true);
        assert.equal(entry.playerEnrolled, false);
        assert.equal(entry.status, "inProgress", "The expedition should continue without the absent player");
        const task = setup.WorldState.tasks().find(candidate => candidate.id === setup.ExpeditionYard.taskId(entry));
        assert(task && task.status === "failed" && task.failed.reason === "missedDeparture");
        assert.equal(setup.Reputation.district.get(2), beforeDistrict - 10);
        assert.equal(setup.Reputation.bastion.get(), beforeBastion - 2);
        assert(Number(leader.playerRelation.trust) < beforeTrust);
    });
    testAt(83, "ambient expedition synchronization does not consume the shared RNG through the relic market", () => {
        resetExpeditionWorld({ day: 4, hour: 12, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.relicMarket.lastRefreshDay = 0;
        state.relicMarket.nextRefreshDay = 0;
        const before = JSON.stringify(State.variables.rngState);
        setup.ExpeditionYard.onTimeStep();
        assert.equal(JSON.stringify(State.variables.rngState), before, "Passive expedition hooks must not perturb unrelated seeded gameplay RNG");
        assert.equal(state.relicMarket.nextRefreshDay, 0, "Passive expedition hooks must not initialize or refresh the relic market");
    });
    testAt(84, "background expeditions depart and later create reports even without the player", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled");
        setup.ExpeditionYard.syncCrewForEntry(entry, state);
        const departure = setup.ExpeditionYard.entryDepartureAbsolute(entry);
        setAbsoluteMinute(departure, 2);
        setup.ExpeditionYard.syncWorld(state);
        assert.equal(entry.status, "inProgress");
        assert(Number(entry.returnAbsolute) > departure);

        setAbsoluteMinute(entry.returnAbsolute, 2);
        setup.ExpeditionYard.syncWorld(state);
        assert(["completed", "failed", "lost"].includes(entry.status));
        const report = setup.ExpeditionYard.reports().find(candidate => candidate.expeditionId === entry.id);
        assert(report);
        assert.equal(report.playerParticipated, false);
        assert(Number(report.actualDurationMinutes) > 0);
    });
    testAt(85, "v348 expedition time preserves hunger thirst fatigue for all five outcomes without stopping the world clock", () => {
        const cases = [
            ["exceptional", 60], ["success", 12 * 60], ["partial", 18 * 60],
            ["failure", 24 * 60], ["disaster", 24 * 60]
        ];
        for (const [outcome, duration] of cases) {
            resetExpeditionWorld({ day: 2, hour: 8, minute: 0, locationId: 2,
                hunger: 18, thirst: 22, fatigue: 26, health: 100, stress: 13 });
            const beforeAbsolute = setup.WorldState.absoluteMinute();
            const before = [setup.PlayerState.hunger(), setup.PlayerState.thirst(),
                setup.PlayerState.fatigue(), setup.PlayerState.health(), setup.PlayerState.stress()];
            const travel = setup.ExpeditionYard.advanceExpeditionTime(duration, outcome, `v348-${outcome}`);
            assert.equal(setup.WorldState.absoluteMinute(), beforeAbsolute + duration, `${outcome}: the full journey must elapse`);
            assert.equal(travel.interrupted, false, `${outcome}: the journey must finish`);
            assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue(),
                setup.PlayerState.health(), setup.PlayerState.stress()], before,
                `${outcome}: time must not impose hunger/thirst/fatigue/stress or deprivation damage`);
            const survival = setup.Survival.ensure({ skipRecovery: true });
            assert.equal(Boolean(survival.expeditionNeedsPaused), false);
            assert.equal(Boolean(survival.suppressCritical), false);
            assert.equal(Boolean(survival.pendingCollapse), false);
            assert.equal(Boolean(survival.collapseScheduled), false);
        }
    });
    testAt(85.01, "v348 injured or ill expedition participants remain ill but do not gain fatigue during the trip", () => {
        resetExpeditionWorld({ day: 2, hour: 8, minute: 0, locationId: 2,
            hunger: 40, thirst: 35, fatigue: 38, health: 85, stress: 28 });
        const state = setup.Survival.ensure({ skipRecovery: true });
        state.illness = { type: "common", severity: 35, remainingSleeps: 3 };
        const clock = setup.WorldState.absoluteMinute();
        const result = setup.ExpeditionYard.advanceExpeditionTime(24 * 60, "disaster", "v348-sick");
        assert.equal(result.interrupted, false);
        assert.equal(setup.WorldState.absoluteMinute(), clock + 24 * 60);
        assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue()], [40, 35, 38]);
        assert.equal(setup.PlayerState.health(), 85);
        assert(setup.Survival.currentIllness(), "An actual expedition illness must not vanish");
        // The rest of the game still applies ordinary metabolism and illness fatigue.
        setup.GameTime.advance(60);
        assert(setup.PlayerState.hunger() > 40 && setup.PlayerState.thirst() > 35);
        assert(setup.PlayerState.fatigue() > 38);
    });
    testAt(85.02, "v348 expedition consequences keep bad-outcome stress and injuries without starvation", () => {
        resetExpeditionWorld({ day: 4, hour: 9, minute: 0, locationId: 2,
            hunger: 24, thirst: 18, fatigue: 20, health: 100, stress: 12 });
        const entry = { id: "v348-stress", manifestId: "rondeHarvest", risk: "extreme" };
        const run = { stage: 1, consequences: [] };
        const oldRandom = setup.Utils.randomInt;
        setup.Utils.randomInt = () => 100; // avoid a random injury in this stress-only assertion
        try {
            setup.ExpeditionYard.applyChoiceConsequences(run, entry, { outcome: "failure" }, {});
            assert.equal(setup.PlayerState.stress(), 18, "Failure must increase stress by 6");
            setup.ExpeditionYard.advanceExpeditionTime(24 * 60, "failure", entry.id);
            assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue()], [24, 18, 20]);
            assert.equal(setup.PlayerState.stress(), 18, "Travel must not double-charge or erase outcome stress");
        } finally { setup.Utils.randomInt = oldRandom; }
    });
    testAt(85.03, "v348 disaster injury raises stress and reduces health but never expedition fatigue", () => {
        resetExpeditionWorld({ day: 3, hour: 8, minute: 0, locationId: 2,
            hunger: 19, thirst: 24, fatigue: 22, health: 100, stress: 12 });
        const entry = { id: "v348-wounded", manifestId: "rondeHarvest", risk: "extreme" };
        const run = { stage: 2, consequences: [] };
        const initial = { hunger: setup.PlayerState.hunger(), thirst: setup.PlayerState.thirst(),
            fatigue: setup.PlayerState.fatigue() };
        const oldRandom = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min; // injury + illness paths are deterministic
        try {
            setup.ExpeditionYard.applyChoiceConsequences(run, entry, { outcome: "disaster" }, { injuryTypes: ["laceration"] });
        } finally { setup.Utils.randomInt = oldRandom; }
        assert(run.consequences.some(item => item.type === "injury"), "A disastrous encounter must still wound the player");
        assert(setup.Survival.activeInjuries().length > 0);
        assert(setup.PlayerState.health() < 100, "Injury still reduces health");
        assert(setup.PlayerState.stress() > 12, "Bad outcome and injury still induce stress");
        assert.equal(setup.PlayerState.fatigue(), initial.fatigue, "Expedition injury must not add fatigue");
        const healthBeforeTravel = setup.PlayerState.health();
        const stressBeforeTravel = setup.PlayerState.stress();
        const now = setup.WorldState.absoluteMinute();
        const outcome = setup.ExpeditionYard.advanceExpeditionTime(24 * 60, "disaster", entry.id, initial);
        assert.equal(outcome.interrupted, false);
        assert.equal(setup.WorldState.absoluteMinute(), now + 24 * 60);
        assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue()],
            [initial.hunger, initial.thirst, initial.fatigue]);
        assert.equal(setup.PlayerState.health(), healthBeforeTravel, "The trip should not add deprivation damage");
        assert.equal(setup.PlayerState.stress(), stressBeforeTravel, "Stress must not be cleared on return");
        assert.equal(setup.Survival.ensure({ skipRecovery: true }).rescuesUsed, 0,
            "The mission must not force infirmary rescue through fabricated needs");
    });
    testAt(85.04, "v348 predeparture need snapshot wins over interim need changes and old saves remain compatible", () => {
        resetExpeditionWorld({ day: 2, hour: 8, minute: 0, locationId: 2,
            hunger: 24, thirst: 31, fatigue: 35, health: 100, stress: 22 });
        const original = { hunger: 24, thirst: 31, fatigue: 35 };
        setup.PlayerState.setFatigue(47); // emulate a legacy interim expedition side effect
        setup.PlayerState.setThirst(39);
        setup.ExpeditionYard.advanceExpeditionTime(120, "failure", "v348-snapshot", original);
        assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue()],
            [24, 31, 35]);
        // Active-run saves created before v0.3.48 have no stored snapshot.
        setup.ExpeditionYard.advanceExpeditionTime(120, "failure", "v348-legacy");
        assert.deepEqual([setup.PlayerState.hunger(), setup.PlayerState.thirst(), setup.PlayerState.fatigue()],
            [24, 31, 35]);
    });
    testAt(86, "a player expedition resolves three work stages plus two canon incidents, grants pay and loot, and writes a personal return report", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2, money: 10, hunger: 20, thirst: 20, fatigue: 20, stress: 20 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.filter(candidate => candidate.status === "scheduled").at(-1);
        entry.maxCrew = 8;
        const originalResolve = setup.InteractionResolution.resolve;
        const originalOpenRun = setup.ExpeditionYard.openExpeditionRun;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        setup.ExpeditionYard.openExpeditionRun = () => {};
        try {
            assert.equal(setup.ExpeditionYard.enrollPlayer(entry.id).accepted, true);
            setAbsoluteMinute(setup.ExpeditionYard.entryDepartureAbsolute(entry), 2);
            assert.equal(setup.ExpeditionYard.beginPlayerExpedition(entry.id), true);
            // Legacy in-flight save fixture: continue the original stage resolver.
            delete state.activeRun.field364; delete state.activeRun.fieldChecksum381; delete state.activeRun.fieldRecovery381; setup.ExpeditionYard.Field364.detach();
            assert.equal(entry.status, "playerActive");
            for (const need of ["hunger", "thirst", "fatigue"])
                assert.equal(state.activeRun.startNeeds[need], setup.PlayerState.stat(need),
                    `Departure ${need} must be persisted in the active run`);
            const task = setup.WorldState.tasks().find(candidate => candidate.id === setup.ExpeditionYard.taskId(entry));
            assert(task && task.status === "completed");

            const runScenes = setup.ExpeditionYard.runScenesForEntry(entry, state.activeRun);
            assert.equal(runScenes.length, 5);
            assert.equal(runScenes.filter(scene => scene.type === "incident").length, 2);
            for (let stage = 0; stage < runScenes.length; stage += 1) {
                const scene = setup.ExpeditionYard.runScenesForEntry(entry, state.activeRun)[stage];
                assert(scene && scene.choices.length === 3);
                assert(setup.ExpeditionYard.resolvePlayerChoice(scene.choices[0].id));
            }
            const run = state.activeRun;
            assert.equal(run.reportPrepared, true);
            assert.equal(run.logs.length, 5);
            assert.equal(run.outcome, "success");
            assert(run.salary > 0);
            run.actualDurationMinutes = 60;
            const beforeMoney = setup.Economy.tokens();
            const report = setup.ExpeditionYard.completePlayerExpedition();
            assert(report && report.playerParticipated === true);
            assert.equal(report.outcome, "success");
            assert.equal(report.actualDurationMinutes, 60);
            assert.equal(setup.Economy.tokens(), beforeMoney + report.salary);
            assert.equal(entry.status, "completed");
            assert.equal(state.activeRun, null);
            assert(setup.ExpeditionYard.reports().some(candidate => candidate.expeditionId === entry.id && candidate.playerParticipated));
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.ExpeditionYard.openExpeditionRun = originalOpenRun;
        }
    });
    testAt(87, "successful expeditions improve standing with the leader crew Yard and Bastion", () => {
        resetExpeditionWorld({ day: 2, hour: 6, minute: 0, locationId: 2, bastionReputation: 0, districtReputation: {} });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        setup.ExpeditionYard.syncWorld(state, { forceCrewSync: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled" && candidate.leaderId && candidate.crewIds.length >= 2);
        assert(entry, "A populated expedition with a leader and another member is required");
        const leader = setup.ExpeditionYard.leader(entry);
        const member = entry.crewIds.filter(id => id !== entry.leaderId).map(setup.ExpeditionYard.entryPerson).find(Boolean);
        assert(leader && member);

        const leaderBefore = setup.Reputation.individual.score(leader);
        const memberBefore = setup.Reputation.individual.score(member);
        const districtBefore = setup.Reputation.district.get(setup.ExpeditionYard.LOCATION_ID);
        const bastionBefore = setup.Reputation.bastion.get();

        setup.ExpeditionYard.applyPlayerReturnRelations(entry, "success");

        const leaderGain = setup.Reputation.individual.score(leader) - leaderBefore;
        const memberGain = setup.Reputation.individual.score(member) - memberBefore;
        assert(leaderGain > 0, "The expedition leader should think better of the player after a success");
        assert(memberGain > 0, "Other expedition members should think better of the player after a success");
        assert(leaderGain > memberGain, "The expedition leader should receive the strongest relationship gain");
        assert.equal(setup.Reputation.district.get(setup.ExpeditionYard.LOCATION_ID), districtBefore + 4);
        assert.equal(setup.Reputation.bastion.get(), bastionBefore + 1);
    });
    testAt(88, "expedition calendar enrollment tasks and reports survive JSON save replacement", () => {
        resetExpeditionWorld({ day: 2, hour: 8, minute: 0, locationId: 2 });
        let state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled" && setup.ExpeditionYard.entryDepartureAbsolute(candidate) > setup.ExpeditionYard.currentAbsoluteMinute());
        assert(entry);
        entry.playerEnrolled = true;
        setup.ExpeditionYard.ensurePlayerTask(entry);
        setup.ExpeditionYard.pushReport(entry, {
            manifestId: entry.manifestId,
            departureAbsolute: setup.ExpeditionYard.entryDepartureAbsolute(entry),
            returnAbsolute: setup.ExpeditionYard.currentAbsoluteMinute(),
            estimatedMinutes: entry.estimatedHours * 60,
            actualDurationMinutes: 120,
            outcome: "partial",
            playerParticipated: false,
            crewIds: [], leaderId: entry.leaderId, salary: 0, rewards: [], consequences: [], cargoKey: setup.ExpeditionYard.reportCargoKey(entry, "partial")
        });
        const snapshot = JSON.parse(JSON.stringify(State.variables));
        State.variables = snapshot;
        state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const restored = setup.ExpeditionYard.entryById(entry.id, state);
        assert(restored && restored.playerEnrolled);
        assert(setup.WorldState.tasks().some(task => task.id === setup.ExpeditionYard.taskId(restored) && task.status === "active"));
        assert(setup.ExpeditionYard.reports().some(report => report.expeditionId === restored.id));
        assert(Object.keys(state.expeditionCalendar.generatedWeeks).length >= 1);
    });
    testAt(187, "expedition lore incidents cover core SOUPIR hazards and select two distinct incidents per player run", () => {
        const ids = Object.keys(setup.ExpeditionYard.LORE_INCIDENTS);
        ["mangeDouce", "igniferNest", "crocheuseTrap", "rondeAlarm", "mortBlancheVeil", "verrierGallery", "bourdonShift", "livingWar"].forEach(id => assert(ids.includes(id), `Missing canon incident ${id}`));
        assert(ids.length >= 10, "The outside world should have a broad incident pool");
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        for (const category of ["ronde", "hunt", "salvage", "convoy"]) {
            const entry = state.expeditionCalendar.expeditions.find(candidate => setup.ExpeditionYard.entryDefinition(candidate).category === category);
            assert(entry, `Missing ${category} expedition`);
            const selected = setup.ExpeditionYard.selectLoreIncidents(entry, 2);
            assert.equal(selected.length, 2);
            assert.equal(new Set(selected).size, 2);
            assert(selected.every(id => setup.ExpeditionYard.loreIncidentPool(entry).includes(id)));
        }
    });
    testAt(188, "background expedition reports carry a deterministic outside-world incident", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => candidate.status === "scheduled");
        setup.ExpeditionYard.syncCrewForEntry(entry, state);
        setup.ExpeditionYard.startBackgroundExpedition(entry);
        setup.ExpeditionYard.resolveBackgroundExpedition(entry);
        const report = state.expeditionReports.find(candidate => candidate.expeditionId === entry.id);
        assert(report && Array.isArray(report.incidentIds));
        assert.equal(report.incidentIds.length, 1);
        assert(setup.ExpeditionYard.LORE_INCIDENTS[report.incidentIds[0]]);
    });
    testAt(189, "canon incident choices use three skill-driven responses and feed visible consequence prose", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const entry = state.expeditionCalendar.expeditions.find(candidate => setup.ExpeditionYard.entryDefinition(candidate).category === "hunt");
        entry.maxCrew = 8;
        const originalResolve = setup.InteractionResolution.resolve;
        const originalOpenRun = setup.ExpeditionYard.openExpeditionRun;
        setup.InteractionResolution.resolve = () => ({ outcome: "failure", success: false, chance: 30, roll: 80 });
        setup.ExpeditionYard.openExpeditionRun = () => {};
        try {
            entry.playerEnrolled = true;
            setAbsoluteMinute(setup.ExpeditionYard.entryDepartureAbsolute(entry), 2);
            assert.equal(setup.ExpeditionYard.beginPlayerExpedition(entry.id), true);
            // Legacy in-flight save fixture: continue the original stage resolver.
            delete state.activeRun.field364; delete state.activeRun.fieldChecksum381; delete state.activeRun.fieldRecovery381; setup.ExpeditionYard.Field364.detach();
            const run = state.activeRun;
            run.stage = 1;
            const scene = setup.ExpeditionYard.runScenesForEntry(entry, run)[1];
            assert.equal(scene.type, "incident");
            assert.equal(scene.choices.length, 3);
            assert(scene.choices.every(choice => Object.keys(choice.skills || {}).length >= 3));
            setup.ExpeditionYard.resolvePlayerChoice(scene.choices[0].id);
            assert.equal(run.logs.at(-1).incidentId, scene.incidentId);
            assert.equal(run.feedbackKey, `expedition.incident.${scene.incidentId}.result.bad`);
            assert(Number(run.incidentDurationMinutes) >= 60);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.ExpeditionYard.openExpeditionRun = originalOpenRun;
        }
    });

    testAt(190, "hidden Burner diplomacy starts in difficulty-specific bands and keeps a persistent Bastion stance", () => {
        const originalDifficulty = context.settings.soupirDifficulty;
        try {
            for (const difficultyId of ["easy", "medium", "hard", "impossible"]) {
                context.settings.soupirDifficulty = difficultyId;
                resetExpeditionWorld({ day: 1, hour: 8, minute: 0, locationId: 2, expeditionYard: null, rngState: null });
                const state = setup.ExpeditionYard.ensure({ skipRelics: true });
                const burners = state.burners;
                const range = setup.ExpeditionYard.BURNER_START_RANGES[difficultyId];
                assert.equal(burners.initialDifficulty, difficultyId);
                assert(["defiant", "cautious", "compliant"].includes(burners.stance));
                assert(Number(burners.tension) >= range[0] && Number(burners.tension) <= range[1], `${difficultyId} tension ${burners.tension} outside ${range}`);
                const first = { tension: burners.tension, stance: burners.stance, initialDifficulty: burners.initialDifficulty };
                context.settings.soupirDifficulty = difficultyId === "easy" ? "impossible" : "easy";
                setup.ExpeditionYard.ensure({ skipRelics: true });
                assert.deepEqual({ tension: burners.tension, stance: burners.stance, initialDifficulty: burners.initialDifficulty }, first, "The relationship must not reroll when Options difficulty changes later");
            }
        } finally {
            context.settings.soupirDifficulty = originalDifficulty;
        }
    });

    testAt(191, "every convoy has one political dilemma plus two distinct outside-world incidents", () => {
        resetExpeditionWorld({ day: 3, hour: 8, minute: 0, locationId: 2 });
        const convoyIds = Object.entries(setup.ExpeditionYard.MANIFESTS).filter(([, definition]) => definition.category === "convoy").map(([id]) => id).sort();
        assert.deepEqual(convoyIds, ["aidConvoy", "burnerTribute", "merchantCaravan", "supplyRun"]);
        convoyIds.forEach((manifestId, index) => {
            const entry = { id: `dilemma-test-${index}`, manifestId };
            const dilemma = setup.ExpeditionYard.convoyDilemmaScene(entry);
            assert(dilemma && dilemma.type === "dilemma" && dilemma.choices.length >= 3, `${manifestId} needs a convoy dilemma`);
            const run = { incidentIds: setup.ExpeditionYard.selectLoreIncidents(entry, 2) };
            const scenes = setup.ExpeditionYard.runScenesForEntry(entry, run);
            assert.equal(scenes.length, 6, `${manifestId} should have six decisions`);
            assert.equal(scenes.filter(scene => scene.type === "dilemma").length, 1);
            assert.equal(scenes.filter(scene => scene.type === "incident").length, 2);
            assert.equal(new Set(scenes.filter(scene => scene.type === "incident").map(scene => scene.incidentId)).size, 2);
        });
    });

    testAt(192, "Burner tribute cargo separates forced-labour minors from adult exploitation and exposes four moral choices", () => {
        resetExpeditionWorld({ day: 4, hour: 8, minute: 0, locationId: 2 });
        const entry = { id: "tribute-cargo-regression", manifestId: "burnerTribute" };
        const cargo = setup.ExpeditionYard.tributeCargoForEntry(entry);
        assert(Array.isArray(cargo.personIds));
        assert.equal(cargo.minorWorkers+cargo.adultLaborers+cargo.adultWomen,cargo.personIds.length);
        assert(cargo.personIds.every(id=>setup.NPCState.personById(id)?.alive!==false));
        const dilemma = setup.ExpeditionYard.convoyDilemmaScene(entry);
        assert.equal(Array.from(dilemma.choices, choice => choice.id).join(","), "deliver,loosenBonds,freeCaptives,turnBack");
        const fr = setup.I18N && setup.I18N.translations && setup.I18N.translations.fr ? setup.I18N.translations.fr["expedition.dilemma.humanTribute.scene"] : setup.t("expedition.dilemma.humanTribute.scene", cargo);
        assert(!/mineur[^.]{0,100}sexuel|enfant[^.]{0,100}sexuel/i.test(String(fr)), "Minor tribute text must never sexualize minors");
    });

    testAt(193, "tribute defiance raises hidden tension while delivery lowers it and Bastion stance modifies open rebellion", () => {
        resetExpeditionWorld({ day: 5, hour: 8, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const burners = state.burners;
        burners.initialized = true;
        burners.tension = 40;
        burners.attackScheduledAbsolute = null;
        burners.attackTriggered = false;
        const entry = { id: "tribute-choice-regression", manifestId: "burnerTribute" };
        const run = { dilemmaId: null, dilemmaChoiceId: null };
        const scene = setup.ExpeditionYard.convoyDilemmaScene(entry);
        const deliver = scene.choices.find(choice => choice.id === "deliver");
        setup.ExpeditionYard.applyConvoyDilemma(run, entry, scene, deliver, { outcome: "success" });
        assert.equal(burners.tension, 32);
        assert.equal(burners.deliveredTributes, 1);

        burners.tension = 40;
        const free = scene.choices.find(choice => choice.id === "freeCaptives");
        setup.ExpeditionYard.applyConvoyDilemma(run, entry, scene, free, { outcome: "success" });
        assert.equal(burners.tension, 59);
        assert(Number(burners.rescuedCaptives) > 0);
        assert(Number(burners.defiance) >= 3);

        burners.stance = "defiant";
        assert.equal(setup.ExpeditionYard.burnerStanceModifier(), 4);
        burners.stance = "cautious";
        assert.equal(setup.ExpeditionYard.burnerStanceModifier(), 0);
        burners.stance = "compliant";
        assert.equal(setup.ExpeditionYard.burnerStanceModifier(), -4);
    });

    testAt(194, "extreme hidden Burner tension schedules an unwinnable assault ending instead of a fake combat", () => {
        resetExpeditionWorld({ day: 6, hour: 8, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        const burners = state.burners;
        burners.initialized = true;
        burners.tension = setup.ExpeditionYard.BURNER_ATTACK_THRESHOLD - 1;
        burners.attackScheduledAbsolute = null;
        burners.attackTriggered = false;
        state.activeRun = null;
        setup.ExpeditionYard.changeBurnerTension(2, "test:defiance");
        assert(Number.isFinite(Number(burners.attackScheduledAbsolute)));
        assert(Number(burners.attackScheduledAbsolute) > setup.ExpeditionYard.currentAbsoluteMinute());
        burners.attackScheduledAbsolute = setup.ExpeditionYard.currentAbsoluteMinute();
        const beforeCalls = runtime.engineCalls.length;
        assert.equal(setup.ExpeditionYard.checkBurnerAttack(), true);
        assert.equal(burners.attackTriggered, true);
        assert.equal(runtime.engineCalls.length, beforeCalls + 1);
        assert.equal(runtime.engineCalls.at(-1).title, "BastionBurnerFall");
        const passages = passageIndex().passages;
        assert(passages.has("BastionBurnerFall"), "The Burner assault game-over passage must exist");
    });

    testAt(195, "background tribute convoys also affect Burner relations and return reports remember the political dilemma", () => {
        resetExpeditionWorld({ day: 7, hour: 8, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.burners.initialized = true;
        state.burners.tension = 50;
        state.burners.attackScheduledAbsolute = null;
        const entry = {
            id: "background-tribute-regression", manifestId: "burnerTribute", status: "inProgress",
            day: 7, minute: 360, estimatedHours: 36, actualDurationMinutes: 2100,
            returnAbsolute: setup.ExpeditionYard.currentAbsoluteMinute(), crewIds: [], leaderId: null,
            backgroundOutcomePlanned: "success"
        };
        const report = setup.ExpeditionYard.resolveBackgroundExpedition(entry);
        assert(report);
        assert.equal(report.dilemmaId, "humanTribute");
        assert.equal(report.incidentIds.length, 1);
        assert.equal(state.burners.tension, 45);
        assert.equal(state.burners.deliveredTributes, 1);
    });

    testAt(196, "Burner tension becomes socially visible through increasingly frequent personality-shaped chatter", () => {
        resetExpeditionWorld({ day: 9, hour: 12, minute: 0, locationId: 2 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.burners.initialized = true;
        state.burners.tension = 44;
        assert.equal(setup.ExpeditionYard.burnerTensionChatterBand(44), null);
        assert.equal(setup.ExpeditionYard.burnerTensionChatterBand(45).cadenceDays, 4);
        assert.equal(setup.ExpeditionYard.burnerTensionChatterBand(60).cadenceDays, 3);
        assert.equal(setup.ExpeditionYard.burnerTensionChatterBand(75).cadenceDays, 2);
        assert.equal(setup.ExpeditionYard.burnerTensionChatterBand(90).cadenceDays, 1);
        assert(setup.ExpeditionYard.burnerTensionChatterBand(90).weight > setup.ExpeditionYard.burnerTensionChatterBand(60).weight);

        const population = setup.NPC.ensurePopulation();
        const person = population.find(candidate => candidate && Number(candidate.age) >= 18);
        assert(person, "The regression fixture needs one adult resident");
        population.forEach(candidate => { if (candidate && candidate.state) candidate.state.currentLocation = candidate.id === person.id ? 2 : 10; });
        state.burners.tension = 78;
        const candidate = setup.ExpeditionYard.burnerChatterCandidate();
        assert(candidate, "High tension should create ambient Burner chatter even without a heavy announced tribute");
        assert(["defiant", "fearful", "councilDoubt", "hardship", "resigned", "heavy", "revision", "distribution"].includes(candidate.kind));
        assert(candidate.marker.includes("tension:") || candidate.kind === "heavy" || candidate.kind === "revision" || candidate.kind === "distribution");

        person.behaviourProfile = { version: setup.NPCBehaviour.VERSION, dimensions: { opportunism: 35, loyalty: 20, vindictiveness: 70, riskTolerance: 95, dominance: 92, compassion: 40 }, motivations: ["power", "status", "curiosity"] };
        assert.equal(setup.ExpeditionYard.burnerChatterKindForPerson(person, 82), "defiant");
        person.behaviourProfile = { version: setup.NPCBehaviour.VERSION, dimensions: { opportunism: 20, loyalty: 65, vindictiveness: 15, riskTolerance: 8, dominance: 12, compassion: 65 }, motivations: ["security", "family", "duty"] };
        assert.equal(setup.ExpeditionYard.burnerChatterKindForPerson(person, 82), "fearful");
    });


    testAt(69.343, "expedition crime closure keeps departure lists and reports visible while physical activities stop", () => {
        resetExpeditionWorld({ day: 34, hour: 18, minute: 0, locationId: 2 });
        const flat = node => [node, ...((node && node.children) || []).flatMap(flat)];
        const normal = context.document.createElement("div");
        setup.ExpeditionYard.renderPanel(normal);
        assert(flat(normal).some(n => n.textContent === setup.t("expedition.group.manifests")),
            "Normal evening should show departure board");
        const endOfDay = setup.ExpeditionYard.isOpen();
        assert(endOfDay, "The yard should normally be open at 18:00");

        setup.SerialKiller.closeVenueToday("expeditionYard");
        assert.equal(setup.SerialKiller.isVenueClosed("expeditionYard"), true);
        const panel = context.document.createElement("div");
        setup.ExpeditionYard.renderPanel(panel);
        const nodes = flat(panel);
        const labels = new Set(nodes.map(n => n.textContent));
        for (const key of ["serial.expedition.closed", "expedition.group.manifests", "expedition.group.trade",
            "expedition.group.work", "expedition.group.levy", "expedition.work.closed",
            "expedition.phase.closedForInvestigation", "expedition.closed.consultOnly"]) {
            assert(labels.has(setup.t(key)), `Missing visible closure section ${key}`);
        }
        const buttons = nodes.filter(n => n.tagName === "BUTTON");
        for (const key of ["expedition.manifest.openBoard", "expedition.active.open", "expedition.reports.open"]) {
            assert(buttons.some(b => b.textContent === setup.t(key) && !b.disabled),
                `Read-only expedition information must remain clickable: ${key}`);
        }
        assert.equal(setup.ExpeditionYard.isOpen(), false, "A crime-scene closure must suspend work and trade");
        assert(buttons.some(b => b.textContent === setup.t("expedition.action.materials") && b.disabled),
            "Building materials cannot be bought inside a sealed yard");
        assert(buttons.some(b => b.textContent === setup.t("art123.scavenge.search") && b.disabled),
            "The yard cannot be scavenged while sealed");

        const future = setup.ExpeditionYard.futureExpeditions();
        assert(future.length > 0, "The calendar must still contain future expeditions");
        const modalOld = setup.GameModal.open;
        let modalContent = null;
        try {
            setup.GameModal.open = (_title, render) => {
                modalContent = context.document.createElement("div"); render(modalContent);
            };
            setup.ExpeditionYard.openDepartureBoard();
        } finally { setup.GameModal.open = modalOld; }
        const modalNodes = flat(modalContent);
        assert(modalNodes.some(n => n.textContent === setup.ExpeditionYard.entryName(future[0])),
            "A listed expedition must remain readable during closure");
        const joinButtons = modalNodes.filter(n => n.tagName === "BUTTON" && n.textContent === setup.t("expedition.manifest.join"));
        assert(joinButtons.length > 0 && joinButtons.every(n => n.disabled),
            "New enlistments must be shown but disabled during closure");
        const entry = future.find(e => e.status === "scheduled");
        if (entry) {
            const result = setup.ExpeditionYard.enrollPlayer(entry.id);
            assert.equal(result.accepted, false, "Direct enlistment must not circumvent closed-yard restriction");
            assert.equal(result.reason, "closed", "Enlistment should explain closed-yard restriction");
        }

        // The day-only closure must expire without clearing unrelated state.
        setup.WorldState.set("day", 35);
        assert.equal(setup.SerialKiller.isVenueClosed("expeditionYard"), false);
    });


    testAt(69.345, "expedition manifest useful skill profiles v0345 affect enrollment not just labels", () => {
        const expected = {
            rondeHarvest: ["mycology", "survival", "agility", "willpower"],
            supplyRun: ["navigation", "survival", "mechanics", "preservation"],
            salvageSweep: ["scavenging", "combat", "navigation", "survival", "appraisal"]
        };
        resetExpeditionWorld({ day: 14, hour: 18, minute: 0, locationId: 2 });
        const oldLeader = setup.ExpeditionYard.leader;
        const oldRemainingSeats = setup.ExpeditionYard.remainingSeats;
        const oldResolver = setup.InteractionResolution.resolve;
        const oldLanguage = context.settings.soupirLanguage;
        const calls = [];
        try {
            context.settings.soupirLanguage = "Français";
            setup.ExpeditionYard.leader = () => null;
            setup.ExpeditionYard.remainingSeats = () => 4;
            setup.InteractionResolution.resolve = (_leader, options) => {
                calls.push(options);
                return { outcome: "success", chance: 100, roll: 1 };
            };
            for (const [manifestId, primarySkills] of Object.entries(expected)) {
                // Old stored expeditions hold only the manifest ID. Their definition
                // must be resolved from the updated live profile after load.
                const entry = { manifestId, id: `legacy-${manifestId}`, day: 16, minute: 420,
                    maxCrew: 6, crewIds: [], status: "scheduled", risk: "medium" };
                const definition = setup.ExpeditionYard.entryDefinition(entry);
                assert(definition, `Unknown expedition manifest ${manifestId}`);
                assert.deepEqual(Array.from(definition.skills).slice(0, 5), primarySkills, `${manifestId}: primary skill profile`);
                const display = setup.ExpeditionYard.skillListText(definition);
                assert.equal(display, primarySkills.map(id => setup.t(`skill.${id}.name`, {}, id)).join(", "),
                    `${manifestId}: player-facing list must follow manifest data`);
                const result = setup.ExpeditionYard.playerEnrollmentResolution(entry);
                assert.equal(result.outcome, "success");
                const resolved = calls.at(-1);
                assert.deepEqual({ ...resolved.skills },
                    Object.fromEntries(primarySkills.map((skill, index) => [skill, 5 - index])),
                    `${manifestId}: enrollment must use the listed skills and priority weights`);
                assert(!Object.keys(resolved.skills).some(skill =>
                    (manifestId === "rondeHarvest" && skill === "combat") ||
                    (manifestId === "supplyRun" && (skill === "combat" || skill === "crafting")) ||
                    (manifestId === "salvageSweep" && (skill === "instinct" || skill === "crafting"))),
                    `${manifestId}: removed skill must not grant enrollment bonuses`);
            }
            assert.equal(calls.length, 3);
            // Situational decisions remain available: danger can still warrant
            // combat even when combat is not a manifest's general useful skill.
            assert("combat" in setup.ExpeditionYard.SCENES.ronde[0].choices[2].skills);
            assert("combat" in setup.ExpeditionYard.SCENES.convoy[0].choices[1].skills);
        } finally {
            setup.ExpeditionYard.leader = oldLeader;
            setup.ExpeditionYard.remainingSeats = oldRemainingSeats;
            setup.InteractionResolution.resolve = oldResolver;
            context.settings.soupirLanguage = oldLanguage;
        }
    });

    testAt(86.5, "a full crew of six residents plus the player departs and its field checkpoint reloads", () => {
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2, money: 10, hunger: 20, thirst: 20, fatigue: 20, stress: 20 });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        // An ordinary manifest: the burner tribute hands some residents over.
        const entry = state.expeditionCalendar.expeditions.filter(candidate => candidate.status === "scheduled" && candidate.manifestId !== "burnerTribute").at(-1);
        entry.maxCrew = 7; // seats counted with the player: six residents and the player
        const originalOpenRun = setup.ExpeditionYard.openExpeditionRun;
        const originalResolve = setup.InteractionResolution.resolve;
        const originalCandidates = setup.ExpeditionYard.selectCrewCandidates;
        setup.ExpeditionYard.openExpeditionRun = () => {};
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        try {
            assert.equal(setup.ExpeditionYard.enrollPlayer(entry.id).accepted, true);
            setAbsoluteMinute(setup.ExpeditionYard.entryDepartureAbsolute(entry), 2);
            setup.ExpeditionYard.syncWorld(state);
            // Chosen at the departure hour, among residents still alive then.
            const six = setup.NPC.ensurePopulation().filter(p => p && p.alive === true && setup.ExpeditionYard.isAdultCrewCandidate(p)
                && !p.state?.expeditionAwayId && !p.state?.departedFromBastion).slice(0, 6);
            // The calendar may publish seven seats (crew range [4, 7]); fill them all.
            setup.ExpeditionYard.selectCrewCandidates = () => six;
            entry.crewIds = six.map(p => p.id);
            assert.equal(setup.ExpeditionYard.beginPlayerExpedition(entry.id), true);
            const run = state.activeRun;
            assert(run.field364, "the live field engine must start");
            const fieldCrew = JSON.parse(run.field364).crew;
            assert.equal(fieldCrew.length, entry.crewIds.length + 1);
            assert(entry.crewIds.length >= 6, "six residents must leave with the player (" + entry.crewIds.length + ")");
            // Reload from the saved checkpoint, as after a save or a reopened modal.
            setup.ExpeditionYard.Field364.detach();
            assert.doesNotThrow(() => setup.ExpeditionYard.Field364.load(run));
        } finally {
            setup.ExpeditionYard.openExpeditionRun = originalOpenRun;
            setup.InteractionResolution.resolve = originalResolve;
            setup.ExpeditionYard.selectCrewCandidates = originalCandidates;
        }
    });

}
