/* v0.1.206: deterministic appearance ratings must not inflate story snapshots.
 * Old v3 saves keep every custom rating and every relation intact. */
export function registerAuditNPCSerialization206Tests(h) {
    const { testAt, assert, setup, State, context, reset, resetExpeditionWorld } = h;
    const snapshot = value => JSON.parse(JSON.stringify(value));
    const population = () => {
        resetExpeditionWorld({ day: 3, hour: 9, minute: 0, locationId: 4 });
        return setup.NPC.ensurePopulation();
    };
    testAt(1060, "NPC serialization 206: initial core profiles are derived without storing their ratings", () => {
        const people = population();
        assert.equal(people.length, setup.NPC.POPULATION_SIZE);
        assert(people.every(person => !Object.hasOwn(person, "appearancePreferences")));
        const first = people[0];
        const expected = setup.NPC.buildAppearancePreferences(first);
        const actual = setup.NPC.ensureAppearancePreferences(first);
        assert.deepEqual(snapshot(actual), snapshot(expected));
        assert.equal(setup.NPC.ensureAppearancePreferences(first), actual, "repeated reads use the same in-memory cached object");
        assert.equal(Object.hasOwn(first, "appearancePreferences"), false);
        assert(!JSON.stringify(State.variables).includes('"appearancePreferences"'));
    });
    testAt(1061, "NPC serialization 206: profiles are identical after saved-state replacement and do not change RNG", () => {
        const people = population();
        const previous = people.map(person => snapshot(setup.NPC.buildAppearancePreferences(person)));
        const rng = JSON.stringify(State.variables.rngState);
        State.variables = snapshot(State.variables);
        for (let i = 0; i < previous.length; i++) {
            assert.deepEqual(snapshot(setup.NPC.ensureAppearancePreferences(State.variables.npcPopulation[i])), previous[i]);
        }
        assert.equal(JSON.stringify(State.variables.rngState), rng);
        assert(State.variables.npcPopulation.every(person => !Object.hasOwn(person, "appearancePreferences")));
    });
    testAt(1062, "NPC serialization 206: legacy v3 defaults are stripped but user edits are preserved", () => {
        const people = population();
        const custom = people[0];
        const nonstandard = people[1];
        for (const person of people) person.appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(person));
        custom.appearancePreferences.ratings.eyeColor.blue = 123;
        nonstandard.appearancePreferences.version = 2;
        const named = people.map(person => ({ id: person.id, firstName: person.firstName,
            links: JSON.stringify(person.socialLinks), perception: JSON.stringify(person.initialPlayerPerception) }));
        assert.equal(setup.NPC.compactAppearancePreferences(people), people.length - 2);
        assert.equal(custom.appearancePreferences.ratings.eyeColor.blue, 123);
        assert.equal(nonstandard.appearancePreferences.version, 2);
        assert(people.slice(2).every(person => !Object.hasOwn(person, "appearancePreferences")));
        assert.equal(setup.NPC.compactAppearancePreferences(people), 0, "migrating twice is idempotent");
        assert.deepEqual(people.map(person => ({ id: person.id, firstName: person.firstName,
            links: JSON.stringify(person.socialLinks), perception: JSON.stringify(person.initialPlayerPerception) })), named);
    });
    testAt(1063, "NPC serialization 206: old v3 save load is accepted and compacts every history moment", () => {
        const people = population();
        people[2].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[2]));
        const before = snapshot(State.variables);
        const save = { bastionSaveFormat: setup.SAVE_FORMAT.marker,
            bastionSaveFormatVersion: setup.SAVE_FORMAT.version,
            state: { index: 1, history: [{ title: "BastionMap", variables: snapshot(before) }, { title: "BastionCentralSquare", variables: snapshot(before) }] } };
        assert.doesNotThrow(() => context.Config.saves.onLoad(save));
        assert.equal(save.state.history[0].variables.npcPopulation[2].appearancePreferences, undefined);
        assert.equal(save.state.history[1].variables.npcPopulation[2].appearancePreferences, undefined);
        assert.equal(save.state.history[0].variables.npcPopulation[2].id, people[2].id);
        assert.equal(save.bastionSaveFormatVersion, 3, "v3 save format is unchanged");
    });
    testAt(1064, "NPC serialization 206: manual save preserves modal state, memories and custom profiles", () => {
        const people = population();
        people[0].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[0]));
        people[1].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[1]));
        people[1].appearancePreferences.ratings.hairColor.black = 99;
        people[0].playerRelation.trust = 72;
        people[0].conversationMemory.testMarker = "modal-change";
        const history = snapshot(State.variables);
        history.npcPopulation[0].playerRelation.trust = 0;
        const save = { state: { index: 0, history: [{ title: "BastionCentralSquare", variables: history }] } };
        context.Config.saves.onSave(save);
        assert.equal(save.state.history[0].variables.npcPopulation[0].appearancePreferences, undefined);
        assert.equal(save.state.history[0].variables.npcPopulation[0].playerRelation.trust, 72);
        assert.equal(save.state.history[0].variables.npcPopulation[0].conversationMemory.testMarker, "modal-change");
        assert.equal(save.state.history[0].variables.npcPopulation[1].appearancePreferences.ratings.hairColor.black, 99);
        assert.equal(save.bastionSaveFormat, setup.SAVE_FORMAT.marker);
        assert.equal(save.bastionSaveFormatVersion, 3);
    });
    testAt(1065, "NPC serialization 206: browser session migration prunes only deterministic legacy ratings", () => {
        const people = population();
        people[6].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[6]));
        people[7].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[7]));
        people[7].appearancePreferences.ratings.skinTone.pale = 501;
        setup.SaveSystem.assertCurrentState();
        assert.equal(people[6].appearancePreferences, undefined);
        assert.equal(people[7].appearancePreferences.ratings.skinTone.pale, 501);
        assert.equal(setup.WorldState.currentMinute(), 0);
    });
    testAt(1066, "NPC serialization 206: unsupported saves still reject before migration", () => {
        const people = population();
        people[3].appearancePreferences = snapshot(setup.NPC.buildAppearancePreferences(people[3]));
        const save = { bastionSaveFormat: "other", bastionSaveFormatVersion: 3,
            state: { index: 0, history: [{ title: "Old", variables: State.variables }] } };
        assert.throws(() => context.Config.saves.onLoad(save), /incompatible/i);
        assert.notEqual(people[3].appearancePreferences, undefined);
    });
    testAt(1067, "NPC serialization 206: computed traits survive a full 8-hour world simulation", () => {
        const people = population();
        const ids = people.map(person => person.id);
        const before = snapshot(setup.NPC.ensureAppearancePreferences(people[15]));
        const score = setup.NPC.playerAppearancePreferenceBreakdown(people[15]).total;
        setup.WorldState.setClock(3, 9, 0);
        const result = setup.GameTime.advance(480, { source: "rest", sleeping: true });
        assert.equal(result.elapsedMinutes, 480);
        assert.deepEqual(setup.NPC.ensurePopulation().map(person => person.id), ids);
        assert.deepEqual(snapshot(setup.NPC.ensureAppearancePreferences(setup.NPC.ensurePopulation()[15])), before);
        assert.equal(setup.NPC.playerAppearancePreferenceBreakdown(setup.NPC.ensurePopulation()[15]).total, score);
        assert.equal(Object.hasOwn(setup.NPC.ensurePopulation()[15], "appearancePreferences"), false);
    });
    testAt(1068, "NPC serialization 206: unrecognized third-party profile fields remain untouched", () => {
        const people = population();
        const person = people[10];
        person.appearancePreferences = { version: 3, ratings: { sex: { female: 4 } }, customMeta: true };
        assert.equal(setup.NPC.compactAppearancePreferences(people), 0);
        assert.deepEqual(snapshot(person.appearancePreferences), { version: 3, ratings: { sex: { female: 4 } }, customMeta: true });
        assert.equal(setup.NPC.ensureAppearancePreferences(person), person.appearancePreferences);
    });
}
