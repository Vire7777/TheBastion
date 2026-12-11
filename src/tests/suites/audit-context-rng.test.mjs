/* E9 / v0.1.213: spontaneous event identity must survive a real state snapshot/reload. */
export function registerAuditContextRNG213Tests(h) {
    const { testAt, assert, setup, State, reset } = h;
    const clone = value => JSON.parse(JSON.stringify(value));
    const context = { source: 'travel', locationId: 10, passage: 'BastionLowerDistrict', elapsedMinutes: 15 };
    const definitions = [
        { id: 'e9-alpha', family: 'e9-alpha', weight: 1, createInstance: () => ({ actorIds: [`npc_${setup.RNG.int(1, 50, 'e9-actors')}`] }) },
        { id: 'e9-beta', family: 'e9-beta', weight: 3, createInstance: () => ({ actorIds: [`npc_${setup.RNG.int(1, 50, 'e9-actors')}`] }) },
        { id: 'e9-gamma', family: 'e9-gamma', weight: 2, createInstance: () => ({ actorIds: [`npc_${setup.RNG.int(1, 50, 'e9-actors')}`] }) }
    ];
    const prepare = (seed = 'e9-reload-campaign') => {
        reset({ day: 5, hour: 20, minute: 0, locationId: 10, location: 'lowerDistrict', bastionMapSeen: true });
        setup.RNG.ensure().seed = seed;
        setup.RNG.ensure().counters = {};
        setup.RNG._volatileState = null;
    };

    testAt(1130, 'E9: weighted event ordering repeats on restored state regardless of volatile seed', () => {
        prepare();
        const before = clone(State.variables);
        setup.RNG._volatileState = { seed: 'different-browser-1', counters: {} };
        const first = setup.ContextEvents.weightedOrder(definitions, context).map(item => item.id);
        const resultingCounters = clone(setup.RNG.ensure().counters);
        assert.equal(resultingCounters['context-event-selection'], definitions.length, 'event selection must have its own saved RNG counter');
        assert.equal(resultingCounters['context-event-trigger'], undefined, 'selection cannot consume the trigger channel');
        assert.equal(resultingCounters.identifiers, undefined, 'selection cannot consume the identifiers channel');
        State.variables = clone(before);
        setup.RNG._volatileState = { seed: 'different-browser-2', counters: { 'context-event-selection': 1234 } };
        const second = setup.ContextEvents.weightedOrder(definitions, context).map(item => item.id);
        assert.deepEqual(second, first, 'reloading the same save must select the same order');
        assert.deepEqual(clone(State.variables.rngState.counters), resultingCounters, 'the saved RNG counters must also match');
    });

    testAt(1131, 'E9: actual contextual trigger, cast and instance ID reproduce after restoring a v3 snapshot', () => {
        prepare();
        const originalEligible = setup.ContextEvents.eligibleDefinitions;
        try {
            // Find a saved seed that hits the genuine 5% opportunity roll.
            let seed = null;
            for (let n = 1; n <= 500; n += 1) {
                const candidate = `e9-trigger-${n}`;
                if (setup.RNG.unitFrom(`${candidate}:context-event-trigger:0`) < 0.05) { seed = candidate; break; }
            }
            assert(seed !== null);
            setup.RNG.ensure().seed = seed;
            setup.ContextEvents.eligibleDefinitions = () => definitions;
            const saved = clone(State.variables);
            setup.RNG._volatileState = { seed: 'volatile-before-restart-a', counters: {} };
            const first = setup.ContextEvents.checkNow(context);
            assert(first && definitions.some(d => d.id === first.eventId), 'the saved opportunity must trigger an event');
            const afterFirst = clone(State.variables);
            assert.equal(afterFirst.contextEventState.pendingEvent.eventId, first.eventId);
            assert.equal(afterFirst.rngState.counters['context-event-trigger'], 1);
            assert.equal(afterFirst.rngState.counters['context-event-selection'], 3);

            // Equivalent to loading exactly the pre-checkpoint SugarCube variables.
            State.variables = clone(saved);
            setup.RNG._volatileState = { seed: 'volatile-before-restart-b', counters: { 'context-event-selection': 412 } };
            const second = setup.ContextEvents.checkNow(context);
            assert.deepEqual(clone(second), clone(first), 'the same load must present the same event, cast and instance');
            assert.deepEqual(clone(State.variables), afterFirst, 'all save state changes and RNG counters must be replay-identical');
        } finally {
            setup.ContextEvents.eligibleDefinitions = originalEligible;
        }
    });

    testAt(1132, 'E9: separate saved RNG streams keep unrelated gameplay rolls isolated', () => {
        prepare();
        setup.RNG.int(1, 30, 'workshop-pay');
        const snapshot = clone(State.variables);
        const expected = setup.RNG.int(1, 100, 'workshop-pay');
        State.variables = clone(snapshot);
        setup.ContextEvents.weightedOrder(definitions, context);
        assert.equal(setup.RNG.int(1, 100, 'workshop-pay'), expected,
            'introducing persistent event selection cannot change an unrelated gameplay roll');
    });

    testAt(1133, 'E9: a saved pending event is not drawn again or lost when replaying a load', () => {
        prepare();
        const originalOpen = setup.ContextEvents.definition;
        const originalEligible = setup.ContextEvents.eligibleDefinitions;
        const originalChance = setup.ContextEvents.currentChance;
        let opens = 0;
        try {
            setup.ContextEvents.currentChance = () => 100;
            setup.ContextEvents.eligibleDefinitions = () => definitions;
            setup.ContextEvents.definition = id => ({ id, repeatPolicy:'repeatable', open: () => { opens++; } });
            const instance = setup.ContextEvents.checkNow(context);
            assert(instance);
            const pendingSnapshot = clone(State.variables);
            assert.equal(setup.ContextEvents.openPending(), true);
            const activeSnapshot = clone(State.variables);
            assert.equal(opens, 1);
            assert.equal(setup.ContextEvents.checkNow(context), null, 'no second opportunity while active');
            State.variables = clone(pendingSnapshot);
            setup.RNG._volatileState = null;
            assert.equal(setup.ContextEvents.openPending(), true, 'load must open the saved pending encounter');
            assert.deepEqual(clone(State.variables), activeSnapshot, 'saved pending event must reopen without a new roll');
            assert.equal(opens, 2);
            State.variables = clone(activeSnapshot);
            assert.equal(setup.ContextEvents.checkNow(context), null, 'loaded active encounter is never reselected');
        } finally {
            setup.ContextEvents.definition = originalOpen;
            setup.ContextEvents.eligibleDefinitions = originalEligible;
            setup.ContextEvents.currentChance = originalChance;
        }
    });

    testAt(1134, 'E9: selection remains weighted and multiple genuine opportunities do not freeze the event pool', () => {
        prepare();
        const winners = new Set();
        for (let n = 0; n < 80; n += 1) winners.add(setup.ContextEvents.weightedOrder(definitions, context)[0].id);
        assert(winners.size >= 2, 'dedicated persisted RNG must still allow varied events as time passes');
        assert.equal(setup.RNG.ensure().counters['context-event-selection'], 80 * definitions.length);
    });
}
