/* The new editorial layer must preserve identity, chronology, knowledge gates,
 * and four-language integrity; natural voice must not become extra facts. */
export function registerHumanDialogues043Tests(h) {
    const {testAt, assert, setup, resetExpeditionWorld, context} = h;
    let order=16500;
    const test=(name,fn)=>testAt(order++,`v043 human voices: ${name}`,fn);
    const codeNames={en:"English",fr:"Français",es:"Español",hu:"Magyar"};
    const withLanguage=(lang,fn)=>{
        const old=context.settings.soupirLanguage;
        try {context.settings.soupirLanguage=codeNames[lang];return fn();}
        finally {context.settings.soupirLanguage=old;}
    };
    const people=()=>{resetExpeditionWorld({day:2,hour:12,minute:0,bastionMapSeen:true});
        const list=setup.NPCState.population().filter(p=>p.alive!==false);
        assert(list.length>40);return list;};
    const tokens=s=>[...String(s).matchAll(/\{([A-Za-z][A-Za-z0-9]*)\}/g)]
        .map(m=>m[1]).sort().join(',');
    const entryKeys=(prefix,keys)=>keys.map(key=>`${prefix}.${key}`);
    test('each locale contains carefully written live and after-silence variants for all nine perspectives',()=>{
        const moods=['fear','hope','rational','ash','listener','circle','flame','child','follower'];
        for(const lang of Object.keys(codeNames))for(const kind of ['live','after'])for(const mood of moods){
            const key=kind==='live'?`world043.hum.live.${mood}`:`world043.hum.after.${mood}.alt`;
            assert.equal(typeof setup.translations[lang][key],'string',`${lang}/${key}`);
            assert(setup.translations[lang][key].length>60,`${lang}/${key} too short`);
        }
    });
    test('founder has first-person accounts at all four movement stages, without pretending doctrine is true',()=>{
        for(const lang of Object.keys(codeNames))for(const phase of ['whisper','growing','circle','faded']){
            const key=`world043.belief.founder.${phase}`;
            assert.equal(typeof setup.translations[lang][key],'string',`${lang}/${key}`);
            assert(setup.translations[lang][key].includes('{reading}'));
        }
        const cast=people(), founder=cast.find(p=>Number(p.age)>=18);
        const b={id:'test-belief043',founderId:founder.id,followers:[founder.id],critics:[],
            status:'whisper',interpretation:'warning'};
        const witness=cast.find(p=>p.id!==founder.id);
        withLanguage('fr',()=>{
            const own=setup.WorldDiscoveryVoices.text('belief',b,founder);
            const heard=setup.WorldDiscoveryVoices.text('belief',b,witness);
            assert(own.includes('C\'est moi'),`founder not speaking as themselves: ${own}`);
            assert(!own.includes(`${founder.firstName} ${founder.lastName}`));
            assert(heard.includes(founder.firstName));
        });
    });
    test('the active silence never uses a retrospective line that claims the sound has returned',()=>{
        const cast=people(), V=setup.WorldDiscoveryVoices,D=setup.WorldDiscoveries;
        const h=D.state().hum;
        const doc=context.document;context.document=undefined;
        try{setup.HumActivity.applyShift('silence');}
        finally{context.document=doc;}
        const incident=h[h.length-1];assert(incident);
        const friend=cast.find(p=>Number(p.age)>=18);
        withLanguage('en',()=>{
            const live=V.text('hum',incident,friend);
            assert(live.length>50);
            const tone=V.tone(friend,incident);
            assert.equal(live,setup.t(`world043.hum.live.${tone}`));
            // Advance until the actual interruption ends; the reply must change.
            setup.WorldState.setClock(3,12,0);
            const after=V.text('hum',incident,friend);
            assert.notEqual(after,live);
            assert(after.length>50);
        });
    });
    test('ordinary dialogue avoids audible-Bourdon assertions during a physical silence',()=>{
        const cast=people(), person=cast[0],A=setup.SceneAudio;
        const old=A.humSilenceActive;
        try {A.humSilenceActive=()=>true;
            for(const lang of Object.keys(codeNames))withLanguage(lang,()=>{
                for(let n=0;n<55;n++)for(const group of ['ambientLore','openingWary','openingRejecting','openingAcceptable','wellbeingPositive']){
                    const line=setup.NPC.dialogueLine(person,group,`silent043:${n}`);
                    assert(!/\b(Bourdon|Hum|Zumbido|Zúgás)\b/iu.test(line),`${lang}/${group}: ${line}`);
                }
            });
        }finally {A.humSilenceActive=old;}
    });
    test('the 20 revised everyday pools keep choices, text interpolation and four language coverage',()=>{
        const groups=['openingRejecting','openingWary','openingAcceptable','wellbeingPositive',
            'wellbeingNeutral','wellbeingLow','wellbeingTense','wellbeingGuarded',
            'smallTalkWarm','smallTalkReserved','smallTalkCold','workVague',
            'refusalPolite','refusalHarsh','convinceSuccess','convinceFailure',
            'nameFull','nameFirst','workFull','ambientLore'];
        for(const lang of Object.keys(codeNames)){
            const t=setup.NPC.CONVERSATION_LINES[lang];
            for(const group of groups){
                assert(t[group]&&t[group].length>=19,`${lang} missing dialogue pool ${group}`);
                assert(new Set(t[group]).size===t[group].length,`${lang}/${group} duplicate line`);
            }
            assert(t.nameFull.some(s=>s.includes('{fullName}')));
            assert(t.nameFirst.some(s=>s.includes('{firstName}')));
            assert(t.workFull.some(s=>s.includes('{job}')));
        }
    });
    test('private and public story placeholders have identical sets across languages',()=>{
        const keys=[];
        for(const prefix of ['life041.','public041.'])
            for(const k of Object.keys(setup.translations.en).filter(k=>k.startsWith(prefix)&&
                (k.includes('.opening')||k.includes('.response')||k.includes('.ending')||
                    k.includes('.followup')||k.includes('.decision'))))keys.push(k);
        assert(keys.length>=70);
        for(const key of keys){
            const source=setup.translations.en[key];
            for(const lang of Object.keys(codeNames)){
                const candidate=setup.translations[lang][key];
                assert.equal(typeof candidate,'string',`${lang} missing ${key}`);
                assert.equal(tokens(candidate),tokens(source),`${lang} placeholder mismatch ${key}`);
            }
        }
    });
    test('all nine public scenes contain same facts and placeholders in the four languages',()=>{
        const families=['satire','tradition','insects','petition','worksite','expedition',
            'fauna','belief','humSilence'];
        for(const family of families){
            const key=`public040.${family}.scene`,source=setup.translations.en[key];
            for(const lang of Object.keys(codeNames)){
                const copy=setup.translations[lang][key];
                assert(copy.length>=120,`${lang}/${key} was truncated`);
                assert.equal(tokens(copy),tokens(source),`${lang}/${key}`);
            }
        }
    });
    test('species names in discovery accounts come from current locale, not a fixed French locale',()=>{
        const person=people()[0],V=setup.WorldDiscoveryVoices;
        for(const lang of Object.keys(codeNames))withLanguage(lang,()=>{
            const name=setup.Canon.term('bourdon');
            const output=V.text('find',{kind:'specimen',status:'examined',term:'bourdon'},person);
            assert(output.includes(name),`${lang}: expected canonical term ${name} in ${output}`);
        });
    });
}
