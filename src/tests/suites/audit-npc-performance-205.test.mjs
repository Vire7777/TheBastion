/* v0.1.205: preserve the 15-minute simulation while reducing repeated NPC,
   expedition and Patient Root work. No timing assertions: CI is variable. */
export function registerAuditNPCPerformance205Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld, reset } = h;
    const snapshot = value => JSON.parse(JSON.stringify(value));
    const initialise = (overrides = {}) => {
        resetExpeditionWorld({ day: 9, hour: 10, minute: 0, locationId: 4, location: "centralSquare", ...overrides });
        setup.NPC.updateAllLocations();
        return setup.NPC.ensurePopulation();
    };
    const oldRanking = (entry, state) => setup.NPC.ensurePopulation()
        .filter(person => setup.ExpeditionYard.isAdultCrewCandidate(person))
        .filter(person => !setup.ExpeditionYard.npcBusyWithOtherExpedition(person.id, entry, state))
        .sort((a, b) => setup.ExpeditionYard.rankCrewCandidate(b, entry) - setup.ExpeditionYard.rankCrewCandidate(a, entry));

    testAt(1030, "NPC performance: expedition candidate ranking matches the original calendar scan", () => {
        const population = initialise();
        const manifestId = Object.keys(setup.ExpeditionYard.MANIFESTS)[0];
        assert(manifestId);
        const entries = [
            { id: "perf-a", manifestId, status: "scheduled", day: 10, minute: 480, estimatedHours: 8, maxCrew: 5, crewIds: [] },
            { id: "perf-b", manifestId, status: "scheduled", day: 10, minute: 540, estimatedHours: 8, maxCrew: 5, crewIds: [population[5].id, population[8].id] },
            { id: "perf-c", manifestId, status: "inProgress", day: 10, minute: 660, estimatedHours: 8, maxCrew: 5, crewIds: [population[11].id] },
            { id: "perf-d", manifestId, status: "playerActive", day: 12, minute: 480, estimatedHours: 8, maxCrew: 5, crewIds: [population[14].id] },
            { id: "perf-e", manifestId, status: "returned", day: 10, minute: 510, estimatedHours: 8, maxCrew: 5, crewIds: [population[17].id] }
        ];
        const state = { expeditionCalendar: { expeditions: entries } };
        for (const entry of entries.slice(0, 3)) {
            assert.deepEqual(setup.ExpeditionYard.selectCrewCandidates(entry, state).map(person => person.id),
                oldRanking(entry, state).map(person => person.id));
        }
        const chosen = setup.ExpeditionYard.selectCrewCandidates(entries[0], state);
        assert(!chosen.some(person => entries[1].crewIds.includes(person.id)));
    });

    testAt(1031, "NPC performance: crew availability is recomputed after assignment, not cached between entries", () => {
        initialise();
        const manifestId = Object.keys(setup.ExpeditionYard.MANIFESTS)[0];
        const a = { id: "perf-1", manifestId, status: "scheduled", day: 10, minute: 480, estimatedHours: 8, maxCrew: 5, crewIds: [] };
        const b = { id: "perf-2", manifestId, status: "scheduled", day: 10, minute: 495, estimatedHours: 8, maxCrew: 5, crewIds: [] };
        const state = { expeditionCalendar: { expeditions: [a, b] } };
        const first = setup.ExpeditionYard.selectCrewCandidates(a, state);
        assert(first.length > 3);
        b.crewIds.push(first[0].id);
        const after = setup.ExpeditionYard.selectCrewCandidates(a, state);
        assert(!after.some(person => person.id === first[0].id));
        assert.deepEqual(after.map(person => person.id), oldRanking(a, state).map(person => person.id));
        b.day = 25;
        assert(setup.ExpeditionYard.selectCrewCandidates(a, state).some(person => person.id === first[0].id));
    });

    testAt(1032, "NPC performance: normalized RNG draws do not re-ensure their state but resume after reload", () => {
        reset({ rngState: { version: 1, seed: "perf:npc-rng", counters: {}, persistent: {} } });
        const original = setup.RNG.ensure;
        let ensures = 0;
        try {
            setup.RNG.ensure = function (...args) { ensures++; return original.apply(this, args); };
            for (let i = 0; i < 15; i++) {
                assert.equal(setup.RNG.next("npc-health-events"), setup.RNG.unitFrom(`perf:npc-rng:npc-health-events:${i}`));
            }
            assert.equal(ensures, 0, "Every normalized roll should not run the RNG migration/ensure path");
            const saved = snapshot(State.variables);
            State.variables = snapshot(saved);
            const expected = setup.RNG.unitFrom("perf:npc-rng:npc-health-events:15");
            assert.equal(setup.RNG.next("npc-health-events"), expected);
            State.variables = { ...snapshot(saved), rngState: { version: 0, seed: "perf:npc-rng", counters: { "npc-health-events": 15 }, persistent: {} } };
            assert.equal(setup.RNG.next("npc-health-events"), expected);
            assert.equal(ensures, 1, "Only a non-normalized RNG record should need migration");
            assert.equal(State.variables.rngState.version, setup.RNG.VERSION);
        } finally { setup.RNG.ensure = original; }
    });

    testAt(1033, "NPC performance: mood fast path preserves due date and cleanup of legacy gauges", () => {
        const population = initialise();
        const person = population.find(candidate => candidate && candidate.alive && candidate.state.moodInitialized);
        assert(person);
        const original = setup.NPC.ensureMoodSchedule;
        let ensures = 0;
        try {
            setup.NPC.ensureMoodSchedule = function (...args) { ensures++; return original.apply(this, args); };
            const state = person.state;
            const before = snapshot(state);
            if (state.nextMoodChangeAt <= setup.WorldState.absoluteMinute()) {
                setup.NPC.setMood(person, "neutral", { durationMinutes: 600 });
            }
            const stable = snapshot(person.state);
            setup.NPC.updateMood(person);
            assert.equal(ensures, 0);
            assert.deepEqual(snapshot(person.state), stable);
            person.state.hunger = 30;
            setup.NPC.updateMood(person);
            assert.equal(ensures, 1, "Legacy cleanup must not be bypassed");
            assert.equal(Object.hasOwn(person.state, "hunger"), false);
            setup.NPC.updateMood(person, { force: true });
            assert(ensures >= 2, "Forced mood updates must still run normally");
            Object.assign(person.state, before);
        } finally { setup.NPC.ensureMoodSchedule = original; }
    });

    testAt(1034, "NPC performance: transient lookup yields exactly the same patient while in a schedule slice", () => {
        const population = initialise();
        const original = setup.NPC.pick;
        try {
            setup.NPC.pick = choices => choices[0] || null;
            for (const person of population.filter(person => person.socialLinks && person.socialLinks.length).slice(0, 14)) {
                const reference = setup.NPC.closePatientFor(person);
                setup.NPC._schedulePopulationIndex = new Map(population.map(item => [item.id, item]));
                const indexed = setup.NPC.closePatientFor(person);
                assert.equal(indexed && indexed.id, reference && reference.id);
            }
        } finally {
            setup.NPC.pick = original;
            setup.NPC._schedulePopulationIndex = undefined;
        }
    });

    testAt(1035, "NPC performance: ephemeral per-step lookup is always released, even if an NPC throws", () => {
        initialise();
        const original = setup.NPC.determineLocationAndActivity;
        const marker = new Map([["previous", true]]);
        setup.NPC._schedulePopulationIndex = marker;
        try {
            setup.NPC.determineLocationAndActivity = () => { throw new Error("schedule sentinel"); };
            assert.throws(() => setup.NPC.updateAllLocations(), /schedule sentinel/);
            assert.equal(setup.NPC._schedulePopulationIndex, marker);
        } finally {
            setup.NPC.determineLocationAndActivity = original;
            setup.NPC._schedulePopulationIndex = undefined;
        }
        setup.NPC.updateAllLocations();
        assert.equal(setup.NPC._schedulePopulationIndex, undefined);
    });

    testAt(1036, "NPC performance: Patient Root autonomy does not re-run after its day has finished", () => {
        initialise();
        const house = setup.AssemblyHouse;
        house.onFanaticAutonomyTimeStep();
        const state = house.ensure();
        assert.equal(state.secret.autonomy.lastProcessedDay, setup.WorldState.currentDay());
        const original = house.ensure;
        let ensures = 0;
        try {
            house.ensure = function (...args) { ensures++; return original.apply(this, args); };
            for (let i = 0; i < 10; i++) house.onFanaticAutonomyTimeStep();
            assert.equal(ensures, 0, "No expensive normalization is needed for a completed day");
            setup.WorldState.setClock(setup.WorldState.currentDay() + 1, 7, 0);
            house.onFanaticAutonomyTimeStep();
            assert(ensures > 0, "A new day must still run the autonomous cult simulation");
        } finally { house.ensure = original; }
    });

    testAt(1037, "NPC performance: dead/compromised Patient Root members trigger same-day repair", () => {
        const pop = initialise();
        const house = setup.AssemblyHouse;
        house.onFanaticAutonomyTimeStep();
        const state = house.ensure();
        const deadId = state.secret.fanaticNpcIds[0];
        const dead = pop.find(person => person.id === deadId);
        assert(dead);
        dead.alive = false;
        house.onFanaticAutonomyTimeStep();
        assert(!house.ensure().secret.fanaticNpcIds.includes(deadId));
        const compromisedId = state.secret.fanaticNpcIds[0];
        state.secret.autonomy.compromised[compromisedId] = setup.WorldState.currentDay() + 5;
        house.onFanaticAutonomyTimeStep();
        assert(!house.ensure().secret.fanaticNpcIds.includes(compromisedId));
    });

    testAt(1038, "NPC performance: the clock continues to resolve full fifteen-minute slices while resting", () => {
        reset({ day: 4, hour: 21, minute: 0, locationId: 4, bastionMapSeen: true,
            health: 100, hunger: 5, thirst: 5, fatigue: 5, survivalState: {} });
        assert.equal(setup.GameTime.WORLD_STEP_MINUTES, 15);
        const originalNPC = setup.NPC.advance;
        const originalHooks = setup.WorldTimeHooks.run;
        const steps = [];
        try {
            setup.NPC.advance = minutes => { steps.push(minutes); };
            setup.WorldTimeHooks.run = () => null;
            const result = setup.GameTime.advance(480, { source: "rest", sleeping: true });
            assert.equal(result.elapsedMinutes, 480);
            assert.equal(result.interrupted, false);
            assert.equal(steps.length, 32);
            assert(steps.every(minutes => minutes === 15));
        } finally { setup.NPC.advance = originalNPC; setup.WorldTimeHooks.run = originalHooks; }
    });
}
