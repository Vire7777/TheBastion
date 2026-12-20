/* v0.1.216: consistent trait-aware stress and targeted editorial corrections. */
export function registerAuditFinish216Tests(h) {
    const { testAt, assert, setup, State, reset, context, fs, path, SRC } = h;
    const setTrait = (id = 'strongWilled') => {
        reset({stress:0});
        setup.CharacterCreation.ensureCharacter().traits=[id];
    };
    testAt(1150, 'v216: all relative stress writers apply Strong-Willed exactly once', () => {
        setTrait();
        assert.equal(setup.TraitEffects.stressMultiplier(),0.88);
        setup.PlayerState.adjustStress(10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001);
        setup.PlayerState.setStress(0);
        setup.PlayerState.changeStress(10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001);
        setup.PlayerState.setStress(0);
        setup.Survival.adjustNeed('stress',10);
        assert(Math.abs(setup.PlayerState.stress()-8.8)<0.001,'Survival must not double scale');
    });
    testAt(1151, 'v216: negative recovery unscaled, raw absolute setters preserved for v3 loads', () => {
        setTrait();
        setup.PlayerState.setStress(70);
        assert.equal(setup.PlayerState.stress(),70);
        setup.PlayerState.adjustStress(-11);
        assert.equal(setup.PlayerState.stress(),59);
        setup.Survival.adjustNeed('stress',-4);
        assert.equal(setup.PlayerState.stress(),55);
        setup.PlayerState.adjustStress(1000);
        assert.equal(setup.PlayerState.stress(),100);
        setup.PlayerState.setStress(5);
        setup.PlayerState.adjustStress(-1000);
        assert.equal(setup.PlayerState.stress(),0);
    });
    testAt(1152, 'v216: barracks mattress event respects personality modifier and no double application', () => {
        setTrait();
        setup.EntranceBarracksDaily.applyMattressEffect('infested');
        assert(Math.abs(setup.PlayerState.stress()-5.28)<0.001);
    });
    testAt(1153, 'v216: narrator does not assume female before completed character creation', () => {
        const savedLanguage=context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage='Français';
            reset();
            const ch=setup.CharacterCreation.ensureCharacter();
            assert.equal(ch.sex,'female');
            assert.equal(ch.creationComplete,false);
            assert(setup.t('quarantine.p10').includes('porteur de blessures graves'));
            assert(!setup.t('quarantine.p10').includes('blessée'));
            ch.creationComplete=true;
            assert(setup.t('quarantine.p10').includes('dangereusement blessée'));
            ch.sex='male';
            assert(setup.t('quarantine.p10').includes('dangereusement blessé'));
        } finally {context.settings.soupirLanguage=savedLanguage;}
    });
    testAt(1154, 'v216: FR social aftermath keeps narration in vous and residents in tu', () => {
        const fr=setup.translations.fr;
        for (const key of ['social.aftermath.open.grudge.hard','social.aftermath.open.respect.guarded','social.aftermath.result.answerQuiet','social.aftermath.result.gaveHelp','social.aftermath.open.rumour.grudge']) {
            const value=fr[key];
            assert(typeof value==='string',key);
            // v0.4.0: the narrator says "vous"; residents speak to the player with "tu" inside « ».
            // Speech is either between « » or on a line opened by a dialogue dash.
            const speech=/«[^»]*»|^—[^\n]*/gm;
            const quotes=(value.match(speech)||[]).join(' ');
            const narration=value.replace(speech,' ');
            assert(!/(?<!\p{L})(?:tu|toi|te|ta|ton|tes|tienne)(?!\p{L})/iu.test(narration),`${key} narration: ${value}`);
            assert(!/(?<!\p{L})(?:vous|votre|vos|vôtre)(?!\p{L})/iu.test(quotes),`${key} quote: ${value}`);
        }
    });
    testAt(1155, 'v216: selected FR accents and HU bad-batch text are clean', () => {
        const fr=setup.translations.fr, hu=setup.translations.hu;
        assert(fr['barracks.daily.package.title'].includes('ça'));
        assert(fr['barracks.daily.packageSearch.title'].includes('très précise'));
        assert(fr['barracks.daily.mattress.title'].includes('à vendre'));
        assert(hu['drugs.event.drug_bad_batch.result.helpFailure'].includes('{name}'));
    });
    testAt(1156, 'v216: saved-state version and raw drug stress adjustments stay compatible', () => {
        reset();
        assert.equal(setup.SAVE_FORMAT.version,3);
        const drug=fs.readFileSync(path.join(SRC,'javascript/52-drugs/14-drug-effects.js'),'utf8');
        assert(drug.includes('TraitEffects.stressDelta'), 'drug effects remain pre-adjusted');
        assert(!drug.includes('adjustStress('), 'no accidental double scaling of drug effects');
    });
    testAt(1157, 'v216: HU bad-batch NPC name is passed to result at runtime', () => {
        const previousLanguage=context.settings.soupirLanguage;
        const previousName=setup.DrugEvents.actorName;
        const previousResult=setup.ContextEvents.showResult;
        let captured=null;
        try {
            context.settings.soupirLanguage='Magyar';
            setup.DrugEvents.actorName=()=>'Béla';
            setup.ContextEvents.showResult=(_instance,options)=>{ captured=options; };
            setup.DrugEvents.finish({eventId:'drug_bad_batch',actorIds:['npc_test']},'helpFailure',{tone:'bad'});
            assert(captured && captured.text.includes('Béla'), captured && captured.text);
            assert(!captured.text.includes('{name}'));
        } finally {
            context.settings.soupirLanguage=previousLanguage;
            setup.DrugEvents.actorName=previousName;
            setup.ContextEvents.showResult=previousResult;
        }
    });

}
