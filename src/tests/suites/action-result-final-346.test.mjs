/* v0.3.46: decorated work results supersede their initial prepared text.
 * Reproduce forge bellows disaster -> serious torso injury as reported by a player.
 * Independent action outcomes and unacknowledged clicks remain separate. */
export function registerActionResultFinal346Tests(h) {
    const { testAt, assert, setup, State, reset } = h;
    const injury = { type: 'laceration', severity: 75, bodyPart: 'torso' };
    function controlled(fn) {
        const open = setup.GameModal.open;
        const injure = setup.Workshops.maybeInjure;
        setup.GameModal.open = () => true;
        try { return fn(); }
        finally { setup.GameModal.open = open; setup.Workshops.maybeInjure = injure; }
    }
    testAt(490346, 'v346 forge small work injury: only final decorated result appears', () => controlled(() => {
        reset({ day: 4, hour: 12, minute: 0, locationId: 8, money: 20 });
        const job = setup.Workshops.SMALL_JOBS.workBellows;
        setup.Workshops.maybeInjure = () => injury;
        const tx = setup.ActionResults.begin('Work the bellows');
        assert(tx, 'action transaction opens');
        setup.Workshops.applyJobOutcome('workBellows', job, null, { outcome: 'disaster', success: false });
        setup.ActionResults.end(tx);
        const [entry] = setup.ActionResults.state().queue;
        assert(entry, 'result is queued');
        assert.equal(entry.results.length, 1, 'original work message must be superseded');
        assert.equal(entry.results[0].key, 'survival.result.workInjury');
        const base = setup.t('workshops.result.job.workBellows.disaster', { pay: 0, employer: setup.t('workshops.unknownEmployer') });
        assert.equal(entry.results[0].text.split(base).length - 1, 1, 'base text appears exactly once');
        assert(entry.results[0].text.includes(setup.Survival.injuryResultText(injury)), 'injury remains in the final text');
        assert.equal(setup.Workshops.ensure().lastResult.key, 'survival.result.workInjury');
    }));

    testAt(490347, 'v346 consecutive jobs: only latest acknowledged action, no old result', () => controlled(() => {
        reset({ day: 5, hour: 12, minute: 0, locationId: 8, money: 20 });
        setup.Workshops.maybeInjure = () => null;
        const job = setup.Workshops.SMALL_JOBS.workBellows;
        const first = setup.ActionResults.begin('Work 1');
        setup.Workshops.applyJobOutcome('workBellows', job, null, { outcome: 'success', success: true });
        setup.ActionResults.end(first);
        const state = setup.ActionResults.state();
        assert.equal(state.queue.length, 1);
        assert.equal(state.queue[0].results.length, 1);
        const firstId = state.queue[0].id;
        assert(setup.ActionResults.acknowledge(firstId));
        assert.equal(state.queue.length, 0);
        const second = setup.ActionResults.begin('Work 2');
        setup.Workshops.maybeInjure = () => injury;
        setup.Workshops.applyJobOutcome('workBellows', job, null, { outcome: 'disaster', success: false });
        setup.ActionResults.end(second);
        assert.equal(state.queue.length, 1);
        assert.equal(state.queue[0].results.length, 1);
        assert.equal(state.queue[0].results[0].key, 'survival.result.workInjury');
        assert(!state.queue[0].results[0].text.includes(setup.t('workshops.result.job.workBellows.success', {pay: 4, employer: setup.t('workshops.unknownEmployer')})));
    }));

    testAt(490348, 'v346 wage then injury decorators chain to one final result', () => controlled(() => {
        reset({ day: 6, hour: 12, minute: 0, locationId: 8, money: 20 });
        const oldText = setup.EconomicPressure.settlementText;
        setup.EconomicPressure.settlementText = () => 'WAGE_DEDUCTION_QA346';
        try {
            const tx = setup.ActionResults.begin('Paid shift');
            setup.Workshops.setResult('workshops.result.job.workBellows.success', { pay: 4, employer: 'Forge worker' }, 'good');
            const state = setup.Workshops.ensure();
            assert(setup.EconomicPressure.decorateSettlementResult(state, { dirty: true, withheld: 1 }));
            setup.Survival.decorateResultWithInjury(state, injury);
            setup.ActionResults.end(tx);
            const [entry] = setup.ActionResults.state().queue;
            assert.equal(entry.results.length, 1);
            assert.equal(entry.results[0].key, 'survival.result.workInjury');
            assert.equal(entry.results[0].text.split('WAGE_DEDUCTION_QA346').length - 1, 1);
            assert(entry.results[0].text.includes(setup.Survival.injuryResultText(injury)));
        } finally { setup.EconomicPressure.settlementText = oldText; }
    }));

    testAt(490349, 'v346 distinct results in one click are preserved', () => controlled(() => {
        reset({ day: 7, hour: 12, minute: 0, locationId: 8, money: 20 });
        const tx = setup.ActionResults.begin('Work and notification');
        setup.Workshops.setResult('workshops.result.job.workBellows.disaster', { pay: 0, employer: 'Forge worker' }, 'bad');
        setup.EventLedger.prepareResult('DifferentAction', { key: 'workshops.result.tooLate', values: {}, tone: 'neutral' });
        setup.Survival.decorateResultWithInjury(setup.Workshops.ensure(), injury);
        setup.ActionResults.end(tx);
        const [entry] = setup.ActionResults.state().queue;
        assert.equal(entry.results.length, 2, 'unrelated event is not discarded');
        assert.deepEqual(Array.from(entry.results, item => item.key), ['survival.result.workInjury', 'workshops.result.tooLate']);
    }));

    testAt(490350, 'v346 save-state cloning between prep and injury still replaces duplicate', () => controlled(() => {
        reset({ day: 8, hour: 12, minute: 0, locationId: 8, money: 20 });
        const tx = setup.ActionResults.begin('Work + history clone');
        setup.Workshops.setResult('workshops.result.job.workBellows.disaster', { pay: 0, employer: 'Forge worker' }, 'bad');
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.Survival.decorateResultWithInjury(setup.Workshops.ensure(), injury);
        setup.ActionResults.end(tx);
        const [entry] = setup.ActionResults.state().queue;
        assert.equal(entry.results.length, 1);
        assert.equal(entry.results[0].key, 'survival.result.workInjury');
    }));
}
