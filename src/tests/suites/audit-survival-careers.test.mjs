/* Claude audit follow-up: independent infirmary charges, work injuries and career limits. */
export function registerAuditSurvivalCareers193Tests(h) {
    const { testAt, assert, setup, reset, setAbsoluteMinute, context } = h;

    testAt(825, 'audit S3: first rescue receives 72 hours; second receives 48 hours independently', () => {
        reset({ day: 2, hour: 8, minute: 0, money: 100, hunger: 0, thirst: 0, fatigue: 0 });
        const first = setup.Survival.chargeRescueDebt(1);
        const firstDue = first.deadlineMinute;
        setAbsoluteMinute(setup.Survival.absoluteMinute() + 36 * 60);
        const second = setup.Survival.chargeRescueDebt(2);
        assert.equal(second.amount, 25);
        assert.equal(second.invoices.length, 2);
        assert.equal(second.invoices[0].deadlineMinute, firstDue);
        assert.equal(second.invoices[1].deadlineMinute, firstDue + 12 * 60);
        assert.equal(setup.Survival.medicalDebtDeadline().day, Math.floor(firstDue / 1440) + 1);
    });

    testAt(826, 'audit S3: payment clears oldest invoice first and reveals the later due date', () => {
        reset({ day: 2, hour: 8, minute: 0, money: 120 });
        const firstDue = setup.Survival.chargeRescueDebt(1).deadlineMinute;
        setAbsoluteMinute(setup.Survival.absoluteMinute() + 60);
        const secondDue = setup.Survival.absoluteMinute() + setup.Survival.RESCUE_DEBT_DEADLINE_MINUTES;
        setup.Survival.chargeRescueDebt(2);
        assert.equal(setup.Survival.payMedicalDebt(5), 5);
        assert.deepEqual(Array.from(setup.Survival.medicalDebt().invoices, x => x.amount), [10, 10]);
        assert.equal(setup.Survival.payMedicalDebt(10), 10);
        const debt = setup.Survival.medicalDebt();
        assert.equal(debt.amount, 10);
        assert.equal(debt.deadlineMinute, firstDue);
        assert(secondDue < firstDue, 'Second rescue is more urgent and is paid before the first');
        setAbsoluteMinute(secondDue);
        assert.equal(setup.Survival.medicalDebtOverdue(), false, 'Settled second rescue cannot expel player early');
        setAbsoluteMinute(firstDue);
        assert.equal(setup.Survival.medicalDebtOverdue(), true);
    });

    testAt(827, 'audit S6: work injuries apply trait severity once, not again in addInjury', () => {
        reset({ character: setup.CharacterCreation.newCharacter(), health: 100, hunger: 0, thirst: 0, fatigue: 0 });
        const oldRandom = setup.Utils.randomInt;
        const oldAdd = setup.Survival.addInjury;
        let captured = null;
        try {
            setup.Utils.randomInt = (minimum) => minimum;
            setup.Survival.addInjury = (type, severity, options) => { captured = { type, severity, options }; return { type, severity }; };
            setup.Survival.maybeWorkInjury({ outcome: 'disaster', baseRisk: 80, difficulty: 5, skills: [], injuryTypes: ['cut'] });
            assert(captured, 'A deterministic dangerous shift must cause an injury');
            assert.equal(captured.options.skipTraitReduction, true);
            assert.equal(captured.options.skipTraitIncrease, true);
        } finally {
            setup.Utils.randomInt = oldRandom;
            setup.Survival.addInjury = oldAdd;
        }
    });

    testAt(828, 'audit S6: direct non-work injuries keep their original trait handling', () => {
        reset({ health: 100, hunger: 0, thirst: 0, fatigue: 0, character: setup.CharacterCreation.newCharacter() });
        const character = setup.CharacterCreation.ensureCharacter();
        character.traits = ['tough'];
        const direct = setup.Survival.addInjury('bruise', 40, { skipImmediateEffects: true, bodyPart: 'arm' });
        assert.equal(direct.severity, 34, 'Direct injury still receives the 15% robust reduction');
    });

    testAt(829, 'audit economic shift: shared guard allows the next day but not two shifts today', () => {
        reset({ day: 6, hour: 9 });
        const career = { lastWorkedDay: 0 };
        assert.equal(setup.Careers.canWorkToday(career), true);
        assert.equal(setup.Careers.markWorkToday(career), true);
        assert.equal(career.lastWorkedDay, 6);
        assert.equal(setup.Careers.canWorkToday(career), false);
        assert.equal(setup.Careers.markWorkToday(career), false);
        setup.WorldState.setClock(7, 0, 0);
        assert.equal(setup.Careers.canWorkToday(career), true);
    });

    testAt(830, 'audit economic shift: blocked direct market call cannot pay or advance time', () => {
        reset({ day: 3, hour: 12, money: 10, hunger: 0, thirst: 0, fatigue: 0 });
        const state = setup.CentralSquare.ensure();
        state.marketCareer.grade = 0;
        state.marketCareer.lastWorkedDay = 3;
        state.activeCareer = 'market';
        const before = setup.WorldState.absoluteMinute();
        const money = setup.Economy.tokens();
        const originalRefresh = setup.CentralSquare.refresh;
        try {
            setup.CentralSquare.refresh = () => null;
            assert.equal(setup.CentralSquare.workMarketShift(), false);
            assert.equal(setup.WorldState.absoluteMinute(), before);
            assert.equal(setup.Economy.tokens(), money);
            assert.equal(state.marketCareer.shifts, 0);
            assert.equal(state.lastResult.key, 'careers.result.alreadyWorkedToday');
        } finally { setup.CentralSquare.refresh = originalRefresh; }
    });

    testAt(831, 'audit economic shift: all four translations include refusal to repeat registered work', () => {
        for (const language of ['en', 'fr', 'es', 'hu']) {
            assert.equal(typeof setup.translations[language]['careers.result.alreadyWorkedToday'], 'string');
            assert(setup.translations[language]['careers.result.alreadyWorkedToday'].length > 25);
        }
    });

    testAt(832, 'audit promotion: professional trust and respect outweigh negative affinity', () => {
        reset({ day: 4, hour: 8 });
        const person = { playerRelation: { affinity: -60, trust: 85, respect: 80 } };
        assert(setup.Careers.professionalRelationMeets(person, 42), 'Excellent work must be recognised despite personal dislike');
        person.playerRelation = { affinity: 70, trust: -35, respect: -35 };
        assert.equal(setup.Careers.professionalRelationMeets(person, 20), false, 'Affection cannot replace unreliable work');
    });
    testAt(833, 'audit career barracks: collapse cannot award complete-duty salary or promotion credit', () => {
        reset({ day: 3, hour: 9, locationId: 1, money: 5, health: 50, hunger: 5, thirst: 5, fatigue: 5 });
        const state = setup.EntranceBarracks.ensure();
        state.career.grade = 0;
        state.career.shifts = 0;
        state.career.lastWorkedDay = 0;
        const grade = setup.EntranceBarracks.GRADES[0];
        const oldPerform = setup.EntranceBarracks.performActivity;
        const oldConfirm = setup.Survival.confirmRiskyActivity;
        const oldFinalize = setup.Survival.finalizeInterruptedActivity;
        const oldRefresh = setup.Navigation.refresh;
        let finalized = null;
        try {
            setup.EntranceBarracks.performActivity = () => ({
                plannedMinutes: grade.minutes, completedMinutes: Math.floor(grade.minutes * 0.8),
                interrupted: true, reason: 'fatigue'
            });
            setup.Survival.confirmRiskyActivity = () => false;
            setup.Survival.finalizeInterruptedActivity = (activity, details) => { finalized = { activity, details }; return false; };
            setup.Navigation.refresh = () => null;
            const beforeMoney = setup.Economy.tokens();
            setup.EntranceBarracks.workShift();
            assert(finalized, 'Critical interruption must be sent through the collapse resolver');
            assert.equal(state.career.shifts, 0, 'An incomplete shift cannot count towards promotion');
            assert.equal(state.career.lastWorkedDay, 3, 'A day of attempted paid duty counts as work');
            assert.equal(finalized.details.pay, Math.floor(grade.pay * 0.8));
            assert.equal(setup.Economy.tokens(), beforeMoney + finalized.details.pay);
            assert(finalized.details.pay < grade.pay, 'Interrupted shift must not pay the full wage');
        } finally {
            setup.EntranceBarracks.performActivity = oldPerform;
            setup.Survival.confirmRiskyActivity = oldConfirm;
            setup.Survival.finalizeInterruptedActivity = oldFinalize;
            setup.Navigation.refresh = oldRefresh;
        }
    });

}
