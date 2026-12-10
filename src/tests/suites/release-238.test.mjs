/* v0.1.238 regression contracts. These are Node fixture tests, NOT browser playtests. */
export function registerRelease238Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 4840;
    const test = (name, fn) => testAt(order++, `v238 fixes: ${name}`, fn);
    function world(seed) {
        resetExpeditionWorld({ day: 7, hour: 10, minute: 0, locationId: 4,
            rngState: { version: 1, seed, counters: {}, persistent: {} } });
        const population = setup.NPC.ensurePopulation();
        const adults = population.filter(person => setup.NPCLife.adult(person));
        return { adults, minors: population.filter(person => Number(person.age) < 18) };
    }
    test('rumour listening controls append to the actual action group, including outside the central square', () => {
        const oldRender = setup.DistrictUI.renderActionGroup;
        const oldAdd = setup.DistrictUI.addButton;
        const oldEcho = setup.ResidentEchoes.renderDistrict;
        const oldGazette = setup.Rumours.canBuyGazette;
        const oldEntries = setup.Rumours.knownEntries;
        const group = { id: 'actual-group' }, additions = [], observed = [];
        try {
            setup.DistrictUI.renderActionGroup = () => group;
            setup.DistrictUI.addButton = (node, label) => { additions.push({ node, label }); };
            setup.ResidentEchoes.renderDistrict = node => { observed.push(node); };
            setup.Rumours.canBuyGazette = () => false;
            setup.Rumours.knownEntries = () => [];
            for (const district of [1, 2, 3, 6, 8, 10, 11, 13]) {
                additions.length = 0;
                assert.equal(setup.Rumours.renderDistrictPanel({}, district), group);
                assert.equal(additions.length, 2);
                assert(additions.every(item => item.node === group));
            }
            assert(observed.every(item => item === group));
        } finally {
            setup.DistrictUI.renderActionGroup = oldRender;
            setup.DistrictUI.addButton = oldAdd;
            setup.ResidentEchoes.renderDistrict = oldEcho;
            setup.Rumours.canBuyGazette = oldGazette;
            setup.Rumours.knownEntries = oldEntries;
        }
    });
    test('minor residents speak of forced work without an adult career or sexual action', () => {
        const { minors } = world('v238-child');
        assert(minors.length > 0);
        for (const language of ['fr', 'en', 'es', 'hu']) {
            for (const duty of ['insects', 'water', 'mycelium', 'rounds'])
                assert(typeof setup.translations[language][`npc.child.work.${duty}`] === 'string');
        }
        const child = minors[0];
        const original = setup.getLanguage();
        try {
            setup.setLanguage('fr');
            const spoken = setup.NPC.workDisclosure(child, true);
            assert(spoken.length > 30 && !spoken.includes('Mon métier'));
            assert.equal(setup.NPC.ensureKnowledge(child).occupationLevel, 2);
        } finally { setup.setLanguage(original); }
    });
    test('a sanctioned official receives only a recorded upheld sanction sequel; never a minor', () => {
        const { adults, minors } = world('v238-sanction');
        assert(adults.length > 1 && minors.length > 0);
        const [official, victim] = adults;
        const day = setup.WorldState.currentDay();
        const record = setup.EventLedger.emit({id:'test:upheld:238', source:'narrativeOpportunities',
            type:'playerReport', actorIds:[official.id,victim.id],
            truth:{referenceId:'case:238',choice:'report',outcome:'upheld'}});
        const queue = setup.NPCContinuity.queue();
        const previousLength = queue.length;
        assert(setup.NPCContinuity.schedule({kind:"playerSanction",actor:victim,target:official}, record, day));
        assert.equal(queue.length, previousLength + 1);
        assert.equal(queue[queue.length - 1].kind, 'playerSanction');
        assert(!setup.NPCContinuity.schedule({kind:"playerSanction",actor:victim,target:official}, record, day), 'idempotent');
        assert(!setup.NPCContinuity.schedule({kind:"playerSanction",actor:minors[0],target:official}, { id: 'test:minor', truth: { outcome: 'upheld' } }, day));
        assert(!setup.NPCContinuity.schedule({kind:"playerSanction",actor:victim,target:official}, { id: 'test:dismissed', truth: { outcome: 'dismissed' } }, day));
    });
    test('player giving aid stores its actual amount in the chronicle perception', () => {
        const { adults } = world('v238-chronicle');
        const [actor, target] = adults;
        const recorded = setup.NarrativeOpportunities.emitChoice({
            id: 'test:aid:238', actorId: actor.id, targetId: target.id,
            fact: { threadId: 'test:thread:238' }
        }, 'give', 'help', { amount: 4, tokens: 4 });
        assert(recorded);
        assert.equal(recorded.truth.amount, 4);
        assert.equal(recorded.perceptions.player.values.amount, 4);
    });
    test('all previously reversed alternate voices are different for actor and target', () => {
        for (const language of ['fr','en','es','hu']) {
            const terms = setup.translations[language];
            for (const kind of ['theftConfrontation', 'recoveryStrain', 'recoveryProgress']) {
                const prefix = `npc.continuity.account.${kind}.`;
                assert.notEqual(terms[`${prefix}actor.alt1`], terms[`${prefix}target.alt1`]);
            }
        }
    });
}
