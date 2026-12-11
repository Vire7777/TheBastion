/* v0.2.002 - transient indexed resident access and daily target caching.
 * Every optimization must preserve the live save/restore semantics. */
export function registerDemographicStability002Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 7370;
    const test = (name, fn) => testAt(order++, `v002 stability: ${name}`, fn);
    const reset = () => resetExpeditionWorld({ day: 1, hour: 8, minute: 0,
        bastionMapSeen: true, rngState: { version: 1, seed: "v002-stability", counters: {}, persistent: {} } });

    test("indexed lookup sees each resident but never enters save state", () => {
        reset();
        const population = setup.NPC.ensurePopulation();
        const ids = population.map(person => person.id);
        const before = JSON.stringify(State.variables);
        setup.NPCState.withIndexedPopulation(() => {
            for (const id of ids) {
                assert.equal(setup.NPCState.personById(id), population.find(person => person.id === id));
                assert.equal(setup.NPC.personById(id), setup.NPCState.personById(id));
            }
            assert.equal(setup.NPCState.personById("not-a-person"), null);
            assert.equal(JSON.stringify(State.variables), before);
        });
        assert.equal(setup.NPCState._populationLookupScope, undefined);
        assert.equal(JSON.stringify(State.variables), before);
    });

    test("population replacement invalidates even when the array identity remains", () => {
        reset();
        const population = setup.NPC.ensurePopulation();
        const first = population[0];
        const newId = "v002-test-newcomer";
        const newcomer = { ...first, id: newId };
        setup.NPCState.withIndexedPopulation(() => {
            assert.equal(setup.NPCState.personById(first.id), first);
            population.push(newcomer);
            setup.NPCState.setPopulation(population);
            assert.equal(setup.NPCState.personById(newId), newcomer);
            // Restoring a saved root of equal length must never expose an old
            // resident object from before the restore.
            const restored = JSON.parse(JSON.stringify(State.variables));
            State.variables = restored;
            assert.equal(setup.NPCState.personById(first.id), restored.npcPopulation[0]);
            assert.notEqual(setup.NPCState.personById(first.id), first);
        });
        assert.equal(setup.NPCState.personById(newId).id, newId);
    });

    test("nested index scopes and throwing hooks cannot retain stale residents", () => {
        reset();
        const original = setup.NPC.ensurePopulation()[0];
        assert.throws(() => setup.NPCState.withIndexedPopulation(() => {
            assert.equal(setup.NPCState.personById(original.id), original);
            setup.NPCState.withIndexedPopulation(() => {
                assert.equal(setup.NPCState.personById(original.id), original);
            });
            throw new Error("forced-exit");
        }), /forced-exit/);
        assert.equal(setup.NPCState._populationLookupScope, undefined);
        assert.equal(setup.NPCState.personById(original.id), original);
    });

    test("daily economy snapshot remains action-local after time advances", () => {
        reset();
        const person = setup.NPC.ensurePopulation().find(p => p.age >= 18);
        const target = setup.NPCEconomy.target(person);
        setup.WorldTimeHooks.run(1440);
        assert.equal(setup.NPCEconomy._targetSnapshot, undefined);
        assert.equal(setup.NPCState._populationLookupScope, undefined);
        const home = person.homeLocation;
        person.homeLocation = home === 13 ? 10 : 13;
        const changed = setup.NPCEconomy.target(person);
        person.homeLocation = home;
        assert.notEqual(changed.center, target.center);
    });
    test("Burner abduction removes future crews while preserving past crew history", () => {
        reset();
        const B = setup.BurnerPopulation;
        const person = setup.NPC.ensurePopulation().find(p => Number(p.age) >= 18 && !B.occupationProtected(p));
        assert(person, "A non-protected adult must exist for the test");
        const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
        const upcoming = yard.expeditionCalendar.expeditions.find(e => e.status === "scheduled");
        assert(upcoming);
        upcoming.crewIds = [person.id];
        upcoming.leaderId = person.id;
        const archive = { ...upcoming, id: "v002-archived-crew", status: "completed", crewIds: [person.id] };
        yard.expeditionCalendar.expeditions.push(archive);
        assert.equal(B.applyLoss(person, 1, 1), true);
        assert.equal(person.alive, false);
        assert(!upcoming.crewIds.includes(person.id), "Abducted resident may not remain in a future crew");
        assert.equal(upcoming.leaderId, null);
        assert.deepEqual(archive.crewIds, [person.id], "A completed expedition must retain its historical crew");
        setup.ExpeditionYard.syncCrewForEntry(upcoming, yard);
        assert(upcoming.crewIds.every(id => setup.ExpeditionYard.isAdultCrewCandidate(setup.ExpeditionYard.entryPerson(id))));
    });

    test("future expedition crew is rebuilt if assigned resident has died", () => {
        reset();
        const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
        const upcoming = yard.expeditionCalendar.expeditions.find(e => e.status === "scheduled");
        const person = setup.NPC.ensurePopulation().find(p => p.alive !== false && Number(p.age) >= 18 && !p.specialRole);
        assert(upcoming && person);
        upcoming.crewIds = [person.id, person.id];
        upcoming.leaderId = person.id;
        person.alive = false;
        setup.ExpeditionYard.syncCrewForEntry(upcoming, yard);
        assert(!upcoming.crewIds.includes(person.id));
        assert.notEqual(upcoming.leaderId, person.id);
        assert.equal(new Set(upcoming.crewIds).size, upcoming.crewIds.length);
    });

}
