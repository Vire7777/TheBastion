/* v0.2.083: player-reported triage and economic deadlines.
 * These tests exercise real GameTime/Survival/Housing state, not stubbed clocks. */
export function registerSurvivalPolish083Tests(h) {
    const { testAt, assert, reset, setup, State, setAbsoluteMinute } = h;
    const test = (number, name, fn) => testAt(6900 + number, `v083 ${name}`, fn);
    const prepare = (options = {}) => reset({
        day: 3, hour: 9, minute: 0, bastionMapSeen: false,
        housing: 'assigned', playerHousing: { assigned: true, type: 'shared', locationId: 10 },
        health: 100, hunger: 10, thirst: 10, fatigue: 100, ...options
    });
    test(1, 'first infirmary rescue has a true 72-hour deadline', () => {
        prepare({ fatigue: 0 });
        const now = setup.Survival.absoluteMinute();
        const first = setup.Survival.chargeRescueDebt(1);
        assert.equal(first.amount, setup.Survival.rescueDebtCharge(1, 3));
        assert.equal(first.deadlineMinute - now, 72 * 60);
        setAbsoluteMinute(now + 48 * 60);
        assert.equal(setup.Survival.medicalDebtOverdue(), false);
        setAbsoluteMinute(now + 72 * 60);
        assert.equal(setup.Survival.medicalDebtOverdue(), true);
    });
    test(2, 'second infirmary rescue still has independent 48-hour invoice', () => {
        prepare({ fatigue: 0 });
        const start = setup.Survival.absoluteMinute();
        setup.Survival.chargeRescueDebt(1);
        setAbsoluteMinute(start + 60);
        const debt = setup.Survival.chargeRescueDebt(2);
        assert.equal(debt.amount, setup.Survival.rescueDebtCharge(1, 3) + setup.Survival.rescueDebtCharge(2, 3));
        assert.equal(debt.invoices[0].deadlineMinute, start + 49 * 60);
        assert.equal(debt.invoices[1].deadlineMinute, start + 72 * 60);
        assert.equal(setup.Survival.payMedicalDebt(0), 0);
    });
    test(3, 'two-hour nap restores fatigue even after pending fatigue-only collapse', () => {
        prepare();
        const state = setup.Survival.ensure();
        state.pendingCollapse = 'fatigue';
        state.collapseScheduled = true;
        const start = setup.Survival.absoluteMinute();
        setup.Housing.rest(2);
        assert.equal(state.pendingCollapse, null);
        assert.equal(state.collapseScheduled, false);
        assert.equal(state.sleeping, false);
        assert(setup.PlayerState.fatigue() < 100, 'Nap must actually restore the fatigue gauge');
        assert.equal(setup.Survival.absoluteMinute() - start, 120);
    });
    test(4, 'eight-hour sleep restores fatigue without a stamina-collapse loop', () => {
        prepare({ fatigue: 98 });
        const state = setup.Survival.ensure();
        state.pendingCollapse = 'fatigue'; state.collapseScheduled = true;
        setup.Housing.rest(8);
        assert(!state.pendingCollapse);
        assert(setup.PlayerState.fatigue() <= 60);
        assert.equal(state.sleeping, false);
    });
    test(5, 'sleep never cancels a pre-existing thirst collapse', () => {
        prepare({ thirst: 100, fatigue: 0 });
        const state = setup.Survival.ensure();
        state.pendingCollapse = 'thirst'; state.collapseScheduled = true;
        assert.equal(setup.Survival.beginRest(), true);
        assert.equal(state.pendingCollapse, 'thirst');
        assert.equal(state.collapseScheduled, true);
        assert.equal(setup.Survival.collapseRisk()?.reason, 'thirst');
    });
    test(6, 'unassigned sleeper can sleep outside and reduce exhaustion', () => {
        prepare({ housing: 'none', playerHousing: { assigned: false, type: 'none', locationId: 0 } });
        const s = setup.Survival.ensure();
        s.pendingCollapse = 'fatigue'; s.collapseScheduled = true;
        const before = setup.Survival.absoluteMinute();
        assert.equal(setup.Housing.sleepOutside(4), true);
        assert(setup.PlayerState.fatigue() < 100);
        assert.equal(setup.Survival.absoluteMinute() - before, 240);
    });
    test(8, 'infirmary rescue warnings match the actual first and second deadlines in four languages', () => {
        for (const lang of ['fr','en','es','hu']) {
            const first=setup.translations[lang]['survival.recovery.warning'];
            const second=setup.translations[lang]['survival.recovery.lastWarning'];
            assert(first.includes('72'),`first rescue warning in ${lang}`);
            assert(second.includes('48'),`second rescue warning in ${lang}`);
            assert(first.includes('{charge}') && first.includes('{debt}'));
            assert(second.includes('{charge}') && second.includes('{debt}'));
        }
    });
    test(7, 'material market availability does not depend on CentralSquare implementation', () => {
        prepare({ fatigue: 0 });
        assert.equal(typeof setup.Housing.materialSourceIsOpen, 'function');
        assert.equal(setup.Housing.materialSourceIsOpen('market'), true);
        setAbsoluteMinute(setup.Survival.absoluteMinute() + 12 * 60);
        assert.equal(setup.Housing.materialSourceIsOpen('market'), false);
    });
}
