/* Claude audit: real witness retries, delayed investigative pay, social memory and peripheral defects. */
export function registerAuditSocialInvestigations196Tests(h) {
    const { testAt, assert, setup, reset, resetExpeditionWorld, setAbsoluteMinute, context, fs, SRC, path } = h;
    const fresh = (day = 14) => resetExpeditionWorld({ day, hour: 10, minute: 0, locationId: 11, infirmaryStage: 'finished', money: 0, hunger: 0, thirst: 0, fatigue: 0 });
    const makeCase = (id, template = 'borrowedMedicine') => {
        const record = {
            id, templateId: template, week: setup.CouncilHouse.caseWeek(), status: 'open',
            advanced: true, activated: true, mode: 'station', actionCount: 2, evidence: [],
            sceneChecks: {}, interviews: {}, contradictions: {},
            actors: setup.CouncilHouse.buildAdvancedCaseActors(template, setup.CouncilHouse.caseWeek())
        };
        const state = setup.CouncilHouse.ensure();
        state.caseBoard.week = setup.CouncilHouse.caseWeek();
        state.caseBoard.cases = [record];
        return record;
    };

    testAt(900, 'audit E9: an unsuccessful interview is not permanently marked completed', () => {
        fresh(11);
        const record = makeCase('retry-witness');
        setup.CouncilHouse.summonStationWitnesses(record);
        const witness = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.borrowedMedicine.witnesses.find(w => w.role === 'porter');
        const question = witness.questions.find(q => q.id === 'sale');
        const original = setup.InteractionResolution.resolve;
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: 'failure', success: false });
            assert(setup.CouncilHouse.advancedQuestionAvailable(record, witness, question));
            const answer = setup.CouncilHouse.askAdvancedQuestion(record.id, witness.role, question.id);
            assert(answer && answer.result.outcome === 'failure');
            assert.equal(record.interviews.porter.length, 0, 'failed answer cannot be marked as completed');
            assert.equal(setup.CouncilHouse.advancedQuestionAvailable(record, witness, question), false, 'no infinite retry same day');
            setAbsoluteMinute(setup.WorldState.absoluteMinute() + 1440, 11);
            setup.CouncilHouse.summonStationWitnesses(record);
            assert.equal(setup.CouncilHouse.advancedQuestionAvailable(record, witness, question), true, 'can try again next day');
            setup.InteractionResolution.resolve = () => ({ outcome: 'success', success: true });
            const retry = setup.CouncilHouse.askAdvancedQuestion(record.id, witness.role, question.id);
            assert(retry && retry.result.success);
            assert(record.evidence.includes('noMarketSale'));
            assert.equal(setup.CouncilHouse.advancedQuestionAvailable(record, witness, question), false, 'successful clue is final');
        } finally { setup.InteractionResolution.resolve = original; }
    });

    testAt(901, 'audit E9: a failing witness still takes time and counts as a real investigative attempt', () => {
        fresh();
        const record = makeCase('retry-cost');
        setup.CouncilHouse.summonStationWitnesses(record);
        const original = setup.InteractionResolution.resolve;
        const time = setup.WorldState.absoluteMinute();
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: 'disaster', success: false });
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, 'porter', 'sale'));
            assert.equal(setup.WorldState.absoluteMinute() - time, 30);
            assert.equal(record.actionCount, 3);
        } finally { setup.InteractionResolution.resolve = original; }
    });

    testAt(902, 'audit É12: reports earn a constant filing wage so payment does not immediately reveal guilt', () => {
        fresh();
        const grade = setup.CouncilHouse.inspectorCareer(); grade.grade = 2;
        const fullPay = setup.CouncilHouse.advancedCaseCompletionPay();
        const expected = setup.CouncilHouse.advancedReportBasePay(fullPay);
        const correct = makeCase('report-correct');
        const before = setup.Economy.tokens();
        assert(setup.CouncilHouse.resolveAdvancedConclusion(correct.id, 'prosecuteMedic'));
        assert.equal(setup.Economy.tokens() - before, expected);
        const state = setup.CouncilHouse.ensure();
        const correctEffect = state.advancedInvestigation.afterEffects.find(e => e.caseId === correct.id && e.id.startsWith('aftermath:'));
        assert.equal(correctEffect.bonusTokens, fullPay - expected);
        assert.equal(correctEffect.resolved, false);
        const afterFile = setup.Economy.tokens();
        assert(setup.CouncilHouse.applyInvestigationAfterEffect(correctEffect));
        assert.equal(setup.Economy.tokens() - afterFile, fullPay - expected);
        assert.equal(setup.CouncilHouse.applyInvestigationAfterEffect(correctEffect), false);
        assert.equal(setup.Economy.tokens() - afterFile, fullPay - expected, 'review bonus cannot be claimed twice');
    });

    testAt(903, 'audit É12: wrong report receives no deferred accuracy bonus', () => {
        fresh();
        const grade = setup.CouncilHouse.inspectorCareer(); grade.grade = 2;
        const fullPay = setup.CouncilHouse.advancedCaseCompletionPay();
        const wrong = makeCase('report-wrong');
        const before = setup.Economy.tokens();
        assert(setup.CouncilHouse.resolveAdvancedConclusion(wrong.id, 'accusePorter'));
        assert.equal(setup.Economy.tokens() - before, setup.CouncilHouse.advancedReportBasePay(fullPay));
        const effect = setup.CouncilHouse.ensure().advancedInvestigation.afterEffects.find(e => e.caseId === wrong.id && e.id.startsWith('aftermath:'));
        assert.equal(effect.bonusTokens, 0);
        assert(setup.CouncilHouse.applyInvestigationAfterEffect(effect));
        assert.equal(setup.Economy.tokens() - before, setup.CouncilHouse.advancedReportBasePay(fullPay));
    });

    testAt(904, 'audit P1: all clandestine encounter lines use real persistent NPC names rather than missing person.name', () => {
        const source = fs.readFileSync(path.join(SRC, 'javascript/52-drugs/15-clandestine-conversation.js'), 'utf8');
        assert(!/name:\s*person\.name\b/.test(source));
        fresh();
        const person = setup.NPCState.population().find(p => p.alive && Number(p.age) >= 18);
        const originalReaction = setup.Clandestine.playerSaleReaction;
        const originalDoseCount = setup.Drugs.inventoryDoseCount;
        try {
            setup.Drugs.inventoryDoseCount = () => 1;
            setup.Clandestine.playerSaleReaction = () => 'refuse';
            const result = setup.Clandestine.openPlayerSale(person);
            assert(!result.text.includes('undefined'), 'name must never be undefined in refusal');
            assert(result.text.includes(setup.World.encounterName(person)));
        } finally { setup.Clandestine.playerSaleReaction = originalReaction; setup.Drugs.inventoryDoseCount = originalDoseCount; }
    });

    testAt(905, 'audit P2: a working resident does not initiate romantic or sexual advances', () => {
        fresh();
        const person = setup.NPCState.population().find(p => p.alive && Number(p.age) >= 18);
        const old = person.state && person.state.activity;
        person.state = person.state || {};
        try {
            person.state.activity = 'working';
            assert.equal(setup.RomanceDates.isBusyActivity(person), true);
            assert.equal(setup.NPCDesires.availableForApproach(person), false);
            person.state.activity = 'sleeping';
            assert.equal(setup.NPCDesires.availableForApproach(person), false);
        } finally { person.state.activity = old; }
    });

    testAt(906, 'audit P3: a rejected advance is not credited as a positive memory', () => {
        fresh();
        const person = setup.NPCState.population().find(p => p.alive && Number(p.age) >= 18);
        person.playerMemory = null;
        const relation = setup.Reputation.individual.ensure(person);
        const rejected = setup.NPCMemory.notePlayerAction(person, 'flirt', relation, relation, { memoryOutcome: 'negative' });
        assert(rejected && rejected.valence === -1 && rejected.type === 'unwelcomeGesture');
        assert.equal(setup.NPCMemory.notePlayerAction(person, 'flirt', relation, relation, { memoryOutcome: 'neutral' }), null);
        assert.equal(setup.NPCMemory.notePlayerAction(person, 'flirt', relation, relation, {}), null);
        assert(setup.NPCMemory.notePlayerAction(person, 'flirt', relation, relation, { memoryOutcome: 'positive' }).valence === 1);
        assert(person.playerMemory.entries.filter(e => e.valence === 1).length === 1);
    });

    testAt(907, 'audit P3: rejected kiss and neutral joke never earn grateful social memory', () => {
        fresh();
        const person = setup.NPCState.population().find(p => p.alive && Number(p.age) >= 18);
        person.playerMemory = null;
        assert.equal(setup.NPCMemory.notePlayerAction(person, 'joke', {}, {}, { memoryOutcome: 'neutral' }), null);
        const rejected = setup.NPCMemory.notePlayerAction(person, 'kiss', {}, {}, { memoryOutcome: 'negative' });
        assert(rejected && rejected.valence === -1 && rejected.weight >= 3);
        assert.equal(setup.NPCMemory.score(person) < 0, true);
    });

    testAt(908, 'audit P7: serial-body rumours really last twelve days and no longer eight', () => {
        fresh();
        const fn = setup.ContextEvents.definition;
        try {
            setup.ContextEvents.definition = () => ({ family: 'serial_killer_body', trigger: { locationIds: [4] } });
            const fact = setup.Rumours.onContextEventFinished({ eventId: 'body', instanceId: 'corpse-a', day: 14 });
            assert(fact);
            assert.equal(fact.expiresDay - fact.day, 12);
        } finally { setup.ContextEvents.definition = fn; }
    });

    testAt(909, 'audit E4: world-time hooks keep running after a faulty independent hook', () => {
        fresh(); // Hooks are a world-time integration test, not a malformed-save test.
        const called = [];
        const oldConsole = context.console;
        const errors = [];
        context.console = { ...console, error(...args) { errors.push(args); } };
        try {
            setup.WorldTimeHooks.register('test-error-196', () => { throw new Error('intentional'); }, 10000);
            setup.WorldTimeHooks.register('test-after-196', () => { called.push('still-running'); }, -10000);
            setup.WorldTimeHooks.run(15);
            assert.deepEqual(called, ['still-running']);
            assert.equal(errors.filter(args => String(args[0]).includes('test-error-196')).length, 1, 'the intentionally failing hook must be logged exactly once');
            const recorded=setup.WorldTimeHooks.consumeErrors();
            assert.equal(recorded.length,1);
            assert.equal(recorded[0].id,'test-error-196');
        } finally {
            setup.WorldTimeHooks.unregister('test-error-196');
            setup.WorldTimeHooks.unregister('test-after-196');
            context.console = oldConsole;
        }
    });
}
