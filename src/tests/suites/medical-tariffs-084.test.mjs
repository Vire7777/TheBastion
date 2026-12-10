/* v0.2.084 - medical charges grow with world age, never with debt age. */
export function registerMedicalTariffs084Tests(h) {
    const { testAt, assert, reset, setup, setAbsoluteMinute } = h;
    const test = (number, name, fn) => testAt(6910 + number, `v084 ${name}`, fn);
    const prepare = (day, other = {}) => reset({ day, hour: 8, minute: 0, money: 150,
        health: 100, hunger: 0, thirst: 0, fatigue: 0, ...other });

    test(1, 'prices follow the six day brackets including both boundaries', () => {
        const rows = [[1,10,15],[20,10,15],[21,15,24],[40,15,24],
            [41,20,33],[60,20,33],[61,25,42],[80,25,42],
            [81,30,51],[100,30,51],[101,35,60],[300,35,60]];
        for (const [day, first, second] of rows) {
            assert.equal(setup.Survival.rescueDebtCharge(1, day), first, `first rescue day ${day}`);
            assert.equal(setup.Survival.rescueDebtCharge(2, day), second, `second rescue day ${day}`);
        }
    });
    test(2, 'prices are bounded and nondecreasing through 300 world days', () => {
        let previousFirst = 0, previousSecond = 0;
        for (let day=1; day<=300; day++) {
            const first=setup.Survival.rescueDebtCharge(1,day);
            const second=setup.Survival.rescueDebtCharge(2,day);
            assert(first>=10 && first<=35 && first>=previousFirst);
            assert(second>=15 && second<=60 && second>=previousSecond && second>first);
            previousFirst=first; previousSecond=second;
        }
    });
    test(3, 'default charges use real game day rather than a fixed nominal rate', () => {
        prepare(41);
        assert.equal(setup.Survival.chargeRescueDebt(1).lastCharge, 20);
        assert.equal(setup.Survival.chargeRescueDebt(2).lastCharge, 33);
        assert.equal(setup.Survival.medicalDebt().amount, 53);
    });
    test(4, 'issued invoices never inflate when the world grows older', () => {
        prepare(20);
        const original=setup.Survival.chargeRescueDebt(1);
        const firstDeadline=original.deadlineMinute;
        const frozen=original.invoices[0].amount;
        setAbsoluteMinute(setup.WorldState.absoluteMinute()+9*1440);
        const debt=setup.Survival.medicalDebt();
        assert.equal(debt.amount, frozen);
        assert.equal(debt.invoices[0].amount, frozen);
        assert.equal(debt.invoices[0].deadlineMinute, firstDeadline);
    });
    test(5, 'rescue charges use the date they were needed on tier change days', () => {
        prepare(20, { hour: 22 });
        const s=setup.Survival.ensure({ skipRecovery: true });
        s.pendingCollapse='fatigue';
        assert.equal(setup.Survival.resolveCollapse(), true);
        assert.equal(s.rescuesUsed, 1);
        assert.equal(s.medicalDebt.lastCharge, 10);
        assert(setup.WorldState.currentDay()>=21);
    });
    test(6, 'two invoices straddling tier boundary keep separate rates and deadlines', () => {
        prepare(20,{hour:20});
        const first=setup.Survival.chargeRescueDebt(1);
        const dueFirst=first.deadlineMinute;
        setAbsoluteMinute(setup.Survival.absoluteMinute()+5*60);
        const both=setup.Survival.chargeRescueDebt(2);
        assert.equal(both.amount,34);
        assert.deepEqual(Array.from(both.invoices, invoice=>invoice.amount),[24,10]);
        assert(both.deadlineMinute<dueFirst, 'Second invoice has the earlier due date');
    });
    test(7, 'partial repayment still serves the earliest invoice first', () => {
        prepare(41);
        const initial=setup.Survival.absoluteMinute();
        setup.Survival.chargeRescueDebt(1);
        setAbsoluteMinute(initial+60);
        const both=setup.Survival.chargeRescueDebt(2);
        assert.equal(both.amount,53);
        assert.equal(setup.Survival.payMedicalDebt(12),12);
        assert.deepEqual(Array.from(setup.Survival.medicalDebt().invoices,invoice=>invoice.amount),[21,20]);
        assert.equal(setup.Survival.medicalDebt().amount,41);
    });
    test(8, 'existing pre-update invoices retain their amount and due time', () => {
        prepare(200);
        const s=setup.Survival.ensure({ skipRecovery: true });
        const due=setup.Survival.absoluteMinute()+5000;
        s.medicalDebt={ amount:35,deadlineMinute:due,rescueNumber:1,lastCharge:35 };
        const debt=setup.Survival.medicalDebt();
        assert.equal(debt.amount,35);
        assert.equal(debt.deadlineMinute,due);
        assert.equal(debt.invoices.length,1);
        assert.equal(debt.invoices[0].amount,35);
    });
    test(9, 'rescue deadlines are independent of the cost and remain 72/48 hours', () => {
        prepare(100);
        const before=setup.Survival.absoluteMinute();
        const first=setup.Survival.chargeRescueDebt(1);
        assert.equal(first.lastCharge,30);
        assert.equal(first.deadlineMinute-before,72*60);
        setAbsoluteMinute(before+120);
        const second=setup.Survival.chargeRescueDebt(2);
        assert.equal(second.lastCharge,51);
        assert.equal(second.deadlineMinute-setup.Survival.absoluteMinute(),48*60);
    });
    test(10, 'the initial bill is affordable with three starter wages of four tokens', () => {
        prepare(1,{money:12});
        const debt=setup.Survival.chargeRescueDebt(1);
        assert.equal(debt.amount,10);
        assert.equal(setup.Survival.payMedicalDebt(12),10);
        assert.equal(setup.Survival.medicalDebt().amount,0);
        assert.equal(setup.Economy.tokens(),2);
    });
}
