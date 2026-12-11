/* Regression tests for Claude audit: age safeguards and SugarCube 2.30 saves.
 * These call runtime functions, not just inspect the source as text. */
export function registerAuditStability191Tests(h) {
    const { testAt, assert, setup, State, context, reset } = h;

    testAt(800, 'audit A1: one age policy rejects absent, invalid, fractional minor and marked-minor ages', () => {
        for (const age of [undefined, null, NaN, 'unknown', '17', 17.99, -1, Infinity]) {
            assert.equal(setup.Utils.isAdult({ age, alive: true }), false, `Unexpected adult eligibility for ${String(age)}`);
        }
        assert.equal(setup.Utils.isAdult({ age: 25, isMinor: true }), false);
        assert.equal(setup.Utils.isAdult({ age: 25, alive: false }), false);
        assert.equal(setup.Utils.isAdult({ age: '18', alive: true, isMinor: false }), true);
    });

    testAt(801, 'audit A1: invalid-age NPCs cannot acquire adult drug profiles', () => {
        reset();
        for (const age of [undefined, NaN, 'x', 14, 17]) {
            const person = { id: `malformed-${String(age)}`, age, alive: true, traits: [], occupation: 'guard' };
            const profile = setup.Drugs.ensureNPCProfile(person);
            assert.equal(profile.eligible, false);
            assert.equal(profile.use, 'none');
            assert.equal(profile.dependence, 0);
            assert.equal(profile.supplyNetworks.length, 0);
            assert.deepEqual(Array.from(setup.Clandestine.conversationActionGroups(person)), []);
        }
    });

    testAt(802, 'audit A1: direct drug actions reject malformed-age recipients before changing inventory or money', () => {
        reset({ money: 11, inventory: ['myceliumWaterFlask'] });
        setup.Drugs.registerCarriedDose({ quality: 'clean', sourceNetwork: 'pressDiversion' });
        const baseline = { count: setup.Drugs.inventoryDoseCount(), money: setup.Economy.tokens() };
        const invalid = { id: 'corrupt-underage', age: undefined, isMinor: true, alive: true };
        const responses = [
            setup.Clandestine.giveDoseToNPC(invalid, false),
            setup.Clandestine.completePlayerSale(invalid, 99),
            setup.Clandestine.offerPlayerDrugGift(invalid, 'clean'),
            setup.Clandestine.purchaseDose(invalid, { networkId: 'pressDiversion' }),
            setup.Clandestine.resolveConversationAction(invalid, 'sell', {})
        ];
        assert(responses.every(result => result && typeof result.text === 'string'));
        assert.equal(setup.Drugs.inventoryDoseCount(), baseline.count);
        assert.equal(setup.Economy.tokens(), baseline.money);
    });

    testAt(803, 'audit A2: contraband gifts are not displayed to minors but remain available to adults', () => {
        reset({ money: 5, inventory: ['myceliumWaterFlask'] });
        setup.Drugs.registerCarriedDose({ quality: 'clean', sourceNetwork: 'pressDiversion' });
        const minor = { id: 'minor', age: 17, isMinor: true, alive: true };
        const adult = { id: 'adult', age: 26, isMinor: false, alive: true };
        assert(!setup.SocialActions.availableGifts(minor).some(gift => String(gift.id).startsWith('drugWater:')));
        assert(setup.SocialActions.availableGifts(adult).some(gift => gift.id === 'drugWater:clean'));
    });

    testAt(804, 'audit A4: malformed or minor player ages are clamped when restoring character', () => {
        for (const [age, expected] of [[16, 18], [17.9, 18], [84, 64], ['no age', 28], [NaN, 28]]) {
            reset();
            setup.PlayerState.character().age = age;
            assert.equal(setup.CharacterCreation.ensureCharacter().age, expected, `Age ${String(age)}`);
        }
    });

    testAt(805, 'audit A3: a stored intimate encounter cannot reopen with invalid-aged client or player', () => {
        reset();
        const sw = setup.LowerDistrict.SexWork;
        const original = [sw.currentPerson, sw.currentProfile, sw.playerCharacter, sw.ensureEncounterDefinition];
        let created = 0;
        const originalCreate = setup.InteractiveEncounter.create;
        setup.InteractiveEncounter.create = () => { created++; return {}; };
        try {
            sw.currentPerson = () => ({ age: undefined, alive: true, sexualContentEligible: true });
            sw.currentProfile = () => ({ profileId: 'test' });
            sw.playerCharacter = () => ({ age: 30 });
            sw.ensureEncounterDefinition = () => true;
            assert.equal(sw.openIntimacy(), false);
            sw.currentPerson = () => ({ age: 25, alive: true, sexualContentEligible: true });
            sw.playerCharacter = () => ({ age: 16 });
            assert.equal(sw.openIntimacy(), false);
            assert.equal(created, 0);
        } finally {
            [sw.currentPerson, sw.currentProfile, sw.playerCharacter, sw.ensureEncounterDefinition] = original;
            setup.InteractiveEncounter.create = originalCreate;
        }
    });

    testAt(806, 'audit E1: saves contain a detached copy of current modal changes, not a stale passage moment', () => {
        reset({ money: 5, day: 2 });
        setup.Economy.setTokens(17);
        const marshalled = { state: { index: 0, history: [{ title: 'BastionHome', variables: { money: 5, day: 1 } }] } };
        context.Config.saves.onSave(marshalled);
        assert.equal(marshalled.state.history[0].variables.money, 17);
        assert.equal(marshalled.state.history[0].variables.day, 2);
        setup.Economy.setTokens(30);
        assert.equal(marshalled.state.history[0].variables.money, 17);
        assert.equal(marshalled.bastionSaveFormatVersion, setup.SAVE_FORMAT.version);
    });

    testAt(807, 'audit E1: committing a modal creates a SugarCube history moment without rendering another passage', () => {
        reset();
        const previous = { create: State.create, size: State.size, passage: State.passage, active: State.active };
        const oldPlay = context.Engine.play;
        const calls = [];
        try {
            State.size = 1;
            State.passage = 'BastionHome';
            const liveRoot = State.variables;
            State.active = { variables: null };
            State.create = passage => calls.push(passage);
            context.Engine.play = () => { throw new Error('A state commit must never replay passage macros'); };
            assert.equal(setup.SaveSystem.commitActiveState(), true);
            assert.deepEqual(calls, ['BastionHome']);
            assert.equal(State.active.variables, liveRoot, 'Modal closures must retain the active object identity');
        } finally {
            context.Engine.play = oldPlay;
            if (previous.create === undefined) delete State.create; else State.create = previous.create;
            if (previous.size === undefined) delete State.size; else State.size = previous.size;
            if (previous.active === undefined) delete State.active; else State.active = previous.active;
            State.passage = previous.passage;
        }
    });

    testAt(808, 'audit E5: current SugarCube save hook trims overlong chronicle before snapshot', () => {
        reset();
        const journal = setup.Chronicle.ensure();
        journal.entries = Array.from({ length: setup.Chronicle.LIMIT + 17 }, (_, id) => ({ id: `item-${id}` }));
        const marshalled = { state: { index: 0, history: [{ title: 'BastionHome', variables: {} }] } };
        context.Config.saves.onSave(marshalled);
        assert(journal.entries.length <= setup.Chronicle.LIMIT);
        assert(marshalled.state.history[0].variables.personalChronicle.entries.length <= setup.Chronicle.LIMIT);
    });
}
