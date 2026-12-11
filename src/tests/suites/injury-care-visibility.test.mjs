/* v0.3.15: observable injury care, honest recovery estimate, and drink effects. */
export function registerInjuryCareVisibility315Tests(h) {
    const { testAt, assert, reset, setup, fs, path, JAVASCRIPT } = h;
    const test = (n, label, fn) => testAt(9500 + n, `v315 care ${label}`, fn);

    test(1, 'bar drink effects are explicit and grounded in the actual game data', () => {
        reset({ money: 40, day: 5, hour: 18, intoxication: 0, stress: 35, thirst: 10 });
        const catalog = setup.LowerDistrict.BAR_DRINKS;
        assert.deepEqual(JSON.parse(JSON.stringify(catalog.cutSpirit)), { price: 2, intoxication: 8, stress: 2 });
        assert.deepEqual(JSON.parse(JSON.stringify(catalog.houseMix)), { price: 3, intoxication: 11, stress: 3 });
        assert.deepEqual(JSON.parse(JSON.stringify(catalog.strongSpirit)), { price: 4, intoxication: 16, stress: 4 });
        assert.equal(setup.t('lower.bar.drink.effects', { intoxication: 8, stress: 2, thirst: 1 }).includes('+8'), true);
        assert.equal(setup.LowerDistrict.intoxicationKey(), 'lower.intoxication.sober');
    });

    test(2, 'a dressing leaves a remaining cut visibly bandaged and still active', () => {
        reset({ day: 3, health: 100, injuries: [] });
        setup.Survival.addInjury('cut', 34, { bodyPart: 'arm', skipImmediateEffects: true, skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        assert.equal(setup.Survival.treatInjuries(12, 'dressing'), 12);
        const wound = setup.Survival.activeInjuries()[0];
        assert.equal(wound.severity, 22);
        assert.equal(wound.careKind, 'dressing');
        assert.equal(wound.treated, true);
        assert(setup.Survival.injuryLabel(wound).includes(setup.t('survival.injury.care.dressing')));
        const days = setup.Survival.estimateInjuryRecovery(wound);
        assert(days && days.min >= 1 && days.max >= days.min && days.max <= 90);
        assert(setup.Survival.injuryPrognosis(wound).includes(String(days.max)));
    });

    test(3, 'deep care is a different visible status, and full healing removes the wound', () => {
        reset({ day: 4, health: 100, injuries: [] });
        setup.Survival.addInjury('laceration', 35, { bodyPart: 'leg', skipImmediateEffects: true, skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        assert.equal(setup.Survival.treatInjuries(26, 'deep'), 26);
        const wound = setup.Survival.activeInjuries()[0];
        assert.equal(wound.severity, 9);
        assert.equal(wound.careKind, 'deep');
        assert(setup.Survival.injuryLabel(wound).includes(setup.t('survival.injury.care.deep')));
        assert.equal(setup.Survival.treatInjuries(9, 'dressing'), 9);
        assert.equal(setup.Survival.activeInjuries().length, 0);
    });

    test(4, 'legacy saves with treated injuries but without careKind stay legible', () => {
        reset({ day: 7, injuries: [] });
        setup.PlayerState.setInjuries([{ id:'injury-old', type:'cut', bodyPart:'arm', severity:17, day:3, lastRecoveryDay:7, treated:true }]);
        const wound = setup.Survival.activeInjuries()[0];
        assert(setup.Survival.injuryLabel(wound).includes(setup.t('survival.injury.care.other')));
        assert(setup.Survival.estimateInjuryRecovery(wound)?.max >= 1);
    });

    test(5, 'forecast does not modify wound, traits or time and respects recovery traits', () => {
        reset({ day: 6, injuries: [] });
        setup.Survival.addInjury('cut', 46, { bodyPart:'arm', skipImmediateEffects:true, skipPermanentCheck:true, skipTraitReduction:true, skipTraitIncrease:true });
        const wound = setup.Survival.activeInjuries()[0];
        const severity = wound.severity;
        const day = setup.WorldState.currentDay();
        const normal = setup.Survival.estimateInjuryRecovery(wound);
        const character = setup.CharacterCreation.ensureCharacter();
        character.traits.push('slowRecovery');
        const slow = setup.Survival.estimateInjuryRecovery(wound);
        assert(normal && slow && slow.min >= normal.min && slow.max >= normal.max);
        assert.equal(wound.severity, severity);
        assert.equal(setup.WorldState.currentDay(), day);
    });

    test(8, 'paying for a real infirmary dressing visibly updates injury care', () => {
        reset({ day: 6, hour: 10, minute: 0, money: 100, health: 100, hunger: 10, thirst: 10, fatigue: 10, injuries: [] });
        setup.Survival.addInjury('cut', 36, { bodyPart: 'arm', skipImmediateEffects: true,
            skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        const before = setup.Economy.tokens();
        const price = setup.InfirmaryDistrict.treatmentPrice('dressing');
        const severity = setup.Survival.mostSevereInjury().severity;
        const outcome = setup.InfirmaryDistrict.receiveTreatment('dressing');
        assert.equal(outcome, true);
        assert.equal(setup.Economy.tokens(), before - price);
        const after = setup.Survival.mostSevereInjury();
        assert(after && after.severity < severity);
        assert.equal(after.careKind, 'dressing');
        assert.equal(setup.InfirmaryDistrict.ensure().lastResult.key, 'infirmary.district.result.treatment.dressing');
    });

    test(9, 'the infirmary actually renders wound, received care and an estimate', () => {
        reset({ day: 8, injuries: [] });
        setup.Survival.addInjury('cut', 26, { bodyPart: 'arm', skipImmediateEffects: true,
            skipPermanentCheck: true, skipTraitReduction: true, skipTraitIncrease: true });
        setup.Survival.treatInjuries(12, 'dressing');
        const card = setup.InfirmaryDistrict.injuryFollowup();
        assert(card && card.children.length >= 3);
        assert.equal(card.children[0].textContent, setup.t('infirmary.district.followup.title'));
        const summary = card.children[1].textContent;
        assert(summary.includes(setup.t('survival.injury.care.dressing')));
        assert(summary.includes(setup.t('survival.injury.type.cut')));
        assert(summary.includes(setup.Survival.injuryPrognosis(setup.Survival.activeInjuries()[0])));
    });

    test(6, 'all languages expose the same care and drinks fields', () => {
        const keys = ['survival.injury.care.dressing','survival.injury.care.deep','survival.injury.care.other',
            'survival.injury.forecast.range','survival.injury.forecast.single','survival.injury.forecast.one','survival.injury.forecast.uncertain',
            'infirmary.district.followup.title','infirmary.district.followup.note','infirmary.district.followup.sequel',
            'lower.bar.drink.effects','lower.bar.drink.warning'];
        for (const lang of ['fr','en','es','hu']) {
            for (const key of keys) assert.equal(typeof setup.translations[lang][key], 'string', `${lang}: ${key}`);
            for (const placeholder of ['{min}', '{max}'])
                assert(setup.translations[lang]['survival.injury.forecast.range'].includes(placeholder));
        }
    });

    test(7, 'infirmary and bar interfaces actually render the new player-facing lines', () => {
        const careUI = fs.readFileSync(path.join(JAVASCRIPT,'70-infirmary/60-infirmary-interface.js'),'utf8');
        const barUI = fs.readFileSync(path.join(JAVASCRIPT,'81-lower-district/60-lower-district-interface.js'),'utf8');
        assert(careUI.includes('setup.InfirmaryDistrict.injuryFollowup()'));
        assert(careUI.includes('setup.Survival.injuryPrognosis(injury)'));
        assert(barUI.includes('lower.bar.drink.effects'));
        assert(barUI.includes('lower.bar.drink.warning'));
    });
}
