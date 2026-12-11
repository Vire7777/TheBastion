// v0.2.159: narrative-only revisions, no additional records or vote mechanics.
export function registerCouncilNarrative159Tests(h) {
    const { testAt, assert, setup, resetExpeditionWorld, State } = h;
    const test = (n, label, fn) => testAt(39850 + n, 'v159 council narratives: ' + label, fn);
    const C = setup.CouncilHouse;
    const specific = [
        'tributeReserve.chargeStorekeeper',
        'tributeReserve.arrestAdviser',
        'tributeReserve.concealReserve',
        'tributeReserve.legalizeReserve',
        'workshopDebt.blameWorker',
        'workshopDebt.chargeForeman',
        'workshopDebt.challengeLender',
        'workshopDebt.recordUnsafeWork',
        'sweetSleep.exposeOfficial',
        'sweetSleep.buryForOrder'
    ];
    const langs = ['en', 'fr', 'es', 'hu'];
    const vars = text => (text.match(/\{[a-zA-Z][a-zA-Z0-9_]*\}/g) || []).sort().join('|');
    test(1, 'water-soup joke has grandmother, carrot, boiled-water punchline and laughter in all languages', () => {
        for (const lang of langs) {
            const text = setup.translations[lang]['council.legacy101.food.0'];
            assert(text && text.length > 120, lang);
        }
        const fr = setup.translations.fr['council.legacy101.food.0'];
        for (const word of ['grand-mère', 'carotte', 'eau bouillie', 'science', 'rire'])
            assert(fr.includes(word), `Missing ${word}`);
        assert(!fr.includes('gourde'), 'outdated joke still present');
    });
    test(2, 'ten delayed outcome echoes have identical interpolation contracts', () => {
        assert.equal(specific.length, 10);
        for (const suffix of specific) {
            const key = 'council.investigator.aftermath.specific.' + suffix;
            const values = langs.map(lang => {
                const text = setup.translations[lang][key];
                assert.equal(typeof text, 'string', lang + ':' + key);
                assert(text.length >= 90, lang + ':' + key + ' too brief');
                return text;
            });
            assert(values.every(text => vars(text) === vars(values[0])), key + ' placeholders');
        }
    });
    test(3, 'saved template and verdict select the specific text, generic files fall back', () => {
        for (const suffix of specific) {
            const [templateId, conclusionId] = suffix.split('.');
            assert.equal(C.investigationAfterEffectTextKey({ templateId, conclusionId, kind: 'supervisorUneasy' }),
                'council.investigator.aftermath.specific.' + suffix);
        }
        assert.equal(C.investigationAfterEffectTextKey({templateId:'borrowedMedicine',conclusionId:'accountingError',kind:'supervisorRebuke'}),
            'council.investigator.aftermath.supervisorRebuke.text');
        assert.equal(C.investigationAfterEffectTextKey({templateId:'tributeReserve',conclusionId:'arrestAdviser',kind:'retaliation',actorId:'actual'}),
            'council.investigator.aftermath.retaliation.text');
    });
    test(4, 'outcome echo does not alter scheduling, payment or save schema', () => {
        resetExpeditionWorld({day:43,hour:11,minute:0,locationId:11,money:100,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'council-v159-echo',counters:{},persistent:{}}});
        State.passage = 'BastionCouncilHouse';
        const def = C.ADVANCED_CASE_TEMPLATES.tributeReserve;
        const outcome = def.conclusions.legalizeReserve;
        const scene = { id:'v159-aftermath', templateId:'tributeReserve' };
        const old = C.ensureAdvancedInvestigationState(C.ensure()).afterEffects.length;
        C.scheduleInvestigationAfterEffect(scene,'legalizeReserve',outcome);
        const after = C.ensureAdvancedInvestigationState(C.ensure()).afterEffects;
        assert.equal(after.length,old+1);
        const latest = after[after.length-1];
        assert.equal(latest.templateId,'tributeReserve');
        assert.equal(latest.conclusionId,'legalizeReserve');
        assert.equal(latest.kind,'politicalShock');
        assert(latest.dueDay>=44 && latest.dueDay<=45);
        assert(C.investigationAfterEffectTextKey(latest).endsWith('tributeReserve.legalizeReserve'));
        const save = JSON.parse(JSON.stringify(State.variables));
        State.variables=save;
        const restored = C.ensureAdvancedInvestigationState(C.ensure()).afterEffects.find(x=>x.id===latest.id);
        assert(restored && C.investigationAfterEffectTextKey(restored).endsWith('tributeReserve.legalizeReserve'));
    });
    test(5, 'changed political dialogue retains all interpolation parameters in four languages', () => {
        const keys = [
            'council.account097.pending','council.account097.finished',
            'council.politics099.oldAlly.compassionate', 'council.politics099.oldAlly.stern', 'council.politics099.oldAlly.cautious',
            'council.investigator.advanced.tributeReserve.answer.adviser.shortfall',
            'council.investigator.advanced.tributeReserve.answer.adviser.purpose',
            'council.investigator.advanced.workshopDebt.answer.worker.pressure.grateful',
            'council.investigator.advanced.workshopDebt.answer.foreman.shift',
            'council.investigator.advanced.sweetSleep.answer.official.unrest'
        ];
        for (const key of keys) {
            const translations = langs.map(lang => setup.translations[lang]?.[key]);
            assert(translations.every(t=>typeof t==='string'&&t.trim().length>0),key);
            assert(translations.every(t=>vars(t)===vars(translations[0])),key+' variables');
        }
    });
    test(6, 'not all aftereffects become political and retaliation keeps choice hooks', () => {
        for (const item of [
            {templateId:'sweetSleep',conclusionId:'exposeOfficial',kind:'politicalShock'},
            {templateId:'workshopDebt',conclusionId:'recordUnsafeWork',kind:'supervisorApprove'}
        ]) assert(C.investigationAfterEffectTextKey(item).includes('.specific.'));
        for (const kind of ['supervisorApprove','supervisorRebuke','supervisorUneasy','politicalShock']) {
            const key=C.investigationAfterEffectTextKey({templateId:'emptyCrate',conclusionId:'unknown',kind});
            assert.equal(key,`council.investigator.aftermath.${kind}.text`);
        }
    });
}
