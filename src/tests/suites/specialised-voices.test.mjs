import fs from 'node:fs';
const read = name => JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.045/' + name, import.meta.url), 'utf8'));
const corpus = read('specialised-corpus.json');
const witnesses = read('witness-voices.json');
const contracts = read('text-contracts.json');
// v0.2.128 style pass: reviewed, enumerated rewrites of snapshot keys.
const styleOverrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.128-style/dialogue-overrides.json', import.meta.url), 'utf8'));
// v0.2.137: when the later v0.2.136 localization already repaired a line, preserve
// that approved line instead of reverting to the archival v0.2.128 style snapshot.
const preserved136 = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.137/preserved-v136-dialogue.json', import.meta.url), 'utf8'));
// v0.2.142: two intentional four-language narrative rewrites supersede the 045 wording snapshot.
const v142Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.142/dialogue-overrides.json', import.meta.url), 'utf8'));
// v0.2.143: the next twelve complete stories now supersede those dated editorial snapshots.
const v143Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.143/dialogue-overrides.json', import.meta.url), 'utf8'));
const v144Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.144/dialogue-overrides.json', import.meta.url), 'utf8'));
const v145Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.145/dialogue-overrides.json', import.meta.url), 'utf8'));
const v146Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.146/dialogue-overrides.json', import.meta.url), 'utf8'));
// v0.2.147: four fully revised stories supersede dated excerpts while preserving original audit contracts.
const v147Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.147/dialogue-overrides.json', import.meta.url), 'utf8'));
const v148Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.148/dialogue-overrides.json', import.meta.url), 'utf8'));
// Editorial revisions v157-v159 supersede the 045 text snapshots. Keep all
// historical reviews intact and track each approved change in its own overlay.
const v157Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.157/dialogue-overrides.json', import.meta.url), 'utf8'));
const v158Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.158/dialogue-overrides.json', import.meta.url), 'utf8'));
const v159Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.159/dialogue-overrides.json', import.meta.url), 'utf8'));
// Frozen against unmodified official v158 source: 76 historical corrections from
// v149-v156 were not reflected in the v045-era expectation chain.
const v158Legacy045 = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.2.158/legacy-045-reconciliation.json', import.meta.url), 'utf8'));
const v317Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.3.17/dialogue-overrides-045.json', import.meta.url), 'utf8'));
// v0.4.0: residents address the player with "tu" (officials keep "vous").
const v040Overrides = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.4.0/dialogue-overrides-045.json', import.meta.url), 'utf8'));
// v0.4.0: questions in the killer scenes became in-scene answers (result.* -> answer.*).
const v040Renamed = JSON.parse(fs.readFileSync(new URL('../../reference/editorial/v0.4.0/renamed-keys.json', import.meta.url), 'utf8'));
const currentExpected = (key,lang,fallback) => v040Overrides[key]?.[lang] ?? v317Overrides[key]?.[lang] ?? v159Overrides[key]?.[lang] ?? v158Overrides[key]?.[lang] ?? v157Overrides[key]?.[lang] ?? v158Legacy045[key]?.[lang] ?? v148Overrides[key]?.[lang] ?? v147Overrides[key]?.[lang] ?? v146Overrides[key]?.[lang] ?? v145Overrides[key]?.[lang] ?? v144Overrides[key]?.[lang] ?? v143Overrides[key]?.[lang] ?? v142Overrides[key]?.[lang] ?? preserved136[key]?.[lang] ?? styleOverrides[key]?.[lang] ?? fallback;
export function registerSpecialisedVoices045Tests(h) {
    const {testAt, assert, setup, State, context, resetExpeditionWorld} = h;
    let order = 17000;
    const test = (name, fn) => testAt(order++, 'v045 specialised voices: ' + name, fn);
    const langs = {fr:'Fran\u00e7ais', en:'English', es:'Espa\u00f1ol', hu:'Magyar'};
    const language = (lang, fn) => {
        const previous = context.settings.soupirLanguage;
        try { context.settings.soupirLanguage = langs[lang]; return fn(); }
        finally { context.settings.soupirLanguage = previous; }
    };
    const fresh = () => {
        resetExpeditionWorld({day:14,hour:10,minute:0,locationId:11,infirmaryStage:'finished'});
        return setup.NPCState.population().find(p => p.alive && Number(p.age) >= 18);
    };
    const makeCase = (id='voices045', templateId='borrowedMedicine') => ({
        id,templateId,week:setup.CouncilHouse.caseWeek(),status:'open',advanced:true,activated:true,
        mode:'field',actionCount:0,interviews:{},sceneChecks:{},evidence:[],contradictions:{},
        actors:setup.CouncilHouse.buildAdvancedCaseActors(templateId,setup.CouncilHouse.caseWeek())
    });
    const all = {...corpus.keyed,...witnesses.keyed};
    const tokens = text => [...String(text).matchAll(/\{[A-Za-z][A-Za-z0-9_]*\}/g)].map(m=>m[0]).sort();
    const normalizeFrenchQuotes=(value,lang)=>lang==='fr'?String(value).replace(/[«»]/g,'"').replace(/[\u202f\u00a0]/g,'').replace(/décus/g,'déçus'):value;
    test('462 individually authored revisions and six new witness voices have four actual locales', () => {
        assert.equal(Object.keys(corpus.keyed).length,462);
        assert.equal(Object.keys(witnesses.keyed).length,6);
        for(const [key,row] of Object.entries(all)) for(const lang of Object.keys(langs)) {
            // v054 deliberately rewrites the six biography wrappers without
            // modifying the preserved v045 editorial reference files.
            if (/^story249\.bio\.episode\.[0-5]$/.test(key)) {
                assert.equal(typeof setup.translations[lang][key],"string",lang+'/'+key);
                assert(setup.translations[lang][key].includes('{detail}'),lang+'/'+key);
            } else assert.equal(normalizeFrenchQuotes(setup.translations[lang][v040Renamed[key]||key],lang),normalizeFrenchQuotes(currentExpected(key,lang,row[lang]),lang),lang+'/'+key);
            assert(row[lang].length > 0);
            if (key.startsWith('living.')) {
                const dir=new URL('../../build/narratives/',import.meta.url);
                const authorText=fs.readdirSync(dir).filter(n=>n.endsWith('.txt')).map(n=>fs.readFileSync(new URL(n,dir),'utf8')).join('\n');
                assert(authorText.includes(currentExpected(key,lang,row[lang]).replace(/\n/g,'\\n')), 'Generated story must retain its authored source: '+lang+'/'+key);
            }
        }
    });
    test('every original interpolation multiset is preserved per language', () => {
        for(const [key,row] of Object.entries(corpus.keyed)) for(const lang of Object.keys(langs)) {
            assert.deepEqual(tokens(row[lang]),contracts[key][lang].tokens,lang+'/'+key);
        }
        for(const row of Object.values(witnesses.keyed)) for(const lang of Object.keys(langs)) {
            assert.deepEqual(tokens(row[lang]),['{name}']);
        }
    });
    test('all grammatical selectors survive unchanged, including speaker gender', () => {
        for(const [key,row] of Object.entries(corpus.keyed)) for(const lang of Object.keys(langs)) {
            for(const marker of contracts[key][lang].gender) assert(row[lang].includes(marker),lang+'/'+key+': '+marker);
        }
    });
    test('no control character, broken unicode, author escape or replacement glyph is shipped', () => {
        for(const [key,row] of Object.entries(all)) for(const lang of Object.keys(langs)) {
            assert(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]/u.test(row[lang]),lang+'/'+key);
            assert(!/\\u[0-9a-f]{4}|~[0-9a-f]{2,4}~|~[a-z0-9]+/i.test(row[lang]),lang+'/'+key);
        }
    });
    test('all fourteen advanced case templates keep their full witness-answer families', () => {
        const authored=Object.keys(corpus.keyed).filter(k=>k.startsWith('council.investigator.advanced.')&&k.includes('.answer.'));
        assert.equal(authored.length,131);
        const original=Object.keys(setup.translations.fr).filter(k=>k.startsWith('council.investigator.advanced.')&&k.includes('.answer.'));
        assert.equal(original.length,144);
        for(const key of original) for(const lang of Object.keys(langs)) assert.equal(typeof setup.translations[lang][key],'string');
    });
    test('successful interview wording delegates to the original evidence-sensitive answer resolver', () => {
        const person=fresh(), record=makeCase();
        for(const lang of Object.keys(langs)) language(lang,()=>{
            const expected=setup.t(setup.CouncilHouse.advancedWitnessAnswerKey(record,'porter','sale'),setup.CouncilHouse.advancedCaseValues(record));
            assert.equal(setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,true),expected);
        });
    });
    test('workshop memory-dependent witness answers are not replaced by a generic result', () => {
        const person=fresh(), record=makeCase('memory045','workshopDebt');
        const old=setup.CouncilHouse.advancedWitnessAnswerKey;
        try {
            for(const suffix of ['grateful','coerced','abandoned','afraid']) {
                const key='council.investigator.advanced.workshopDebt.answer.worker.pressure.'+suffix;
                setup.CouncilHouse.advancedWitnessAnswerKey=()=>key;
                for(const lang of Object.keys(langs)) language(lang,()=>assert.equal(
                    setup.CouncilHouse.advancedInterviewText(record,'worker','pressure',person,true),
                    setup.t(key,setup.CouncilHouse.advancedCaseValues(record))));
            }
        } finally {setup.CouncilHouse.advancedWitnessAnswerKey=old;}
    });
    test('refusals use real resident voice weights and the selected name, not invented evidence', () => {
        const person=fresh(), record=makeCase();
        const original=setup.NPC.voiceLineIndex;
        let captured;
        try {
            setup.NPC.voiceLineIndex=(p,lines,tags,...rest)=>{captured={p,lines,tags,rest};return 5;};
            for(const lang of Object.keys(langs)) language(lang,()=>{
                const text=setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,false);
                assert.equal(text,setup.t('council.investigator.advanced.resists045.5',{name:setup.World.personName(person)}));
                assert(!text.includes('{name}'));
            });
            assert.equal(captured.p,person);
            assert.deepEqual(Array.from(captured.tags),witnesses.tones);
        } finally {setup.NPC.voiceLineIndex=original;}
    });
    test('wording reads do not change clues, case state, resident biography, or world RNG', () => {
        const person=fresh(), record=makeCase();
        setup.World.personName(person);setup.NPC.voiceWeights(person);
        const before={case:JSON.stringify(record),person:JSON.stringify(person),rng:JSON.stringify(setup.RNG.ensure())};
        for(let i=0;i<30;i++) setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,false);
        assert.equal(JSON.stringify(record),before.case);
        assert.equal(JSON.stringify(person),before.person);
        assert.equal(JSON.stringify(setup.RNG.ensure()),before.rng);
    });
    test('refusal voice remains identical across language switches and save-shaped clones', () => {
        const person=fresh(), record=makeCase();
        const indices=[];
        for(const lang of Object.keys(langs)) language(lang,()=>{
            const result=setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,false);
            const name=setup.World.personName(person);
            indices.push(Object.keys(witnesses.keyed).findIndex(k=>setup.t(k,{name})===result));
            assert.equal(setup.CouncilHouse.advancedInterviewText(JSON.parse(JSON.stringify(record)),'porter','sale',JSON.parse(JSON.stringify(person)),false),result);
        });
        assert(indices[0]>=0 && indices.every(i=>i===indices[0]),JSON.stringify(indices));
    });
    test('acute grief excludes the sarcastic refusal over many actual case seeds', () => {
        const person=fresh(), record=makeCase();person.state.mood='grieving';
        for(let i=0;i<200;i++) {
            record.id='grief-'+i;
            const result=setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,false);
            assert.notEqual(result,setup.t('council.investigator.advanced.resists045.3',{name:setup.World.personName(person)}));
        }
    });
    test('calm diverse case seeds reach multiple complete refusal voices', () => {
        const person=fresh(),record=makeCase();person.state.mood='calm';
        person.personality={sociability:50,empathy:50,suspicion:50,courage:50,discipline:50,aggression:50};
        const found=new Set();
        for(let i=0;i<300;i++){record.id='variation-'+i;found.add(setup.CouncilHouse.advancedInterviewText(record,'porter','sale',person,false));}
        assert(found.size>=4,found.size);
    });
    test('missing interview contexts produce an unavailable action, not a fictitious refusal', () => {
        const person=fresh(),record=makeCase();
        assert.equal(setup.CouncilHouse.advancedInterviewText(null,'porter','sale',person,false),setup.t('council.investigator.advanced.questionUnavailable'));
        assert.equal(setup.CouncilHouse.advancedInterviewText(record,'porter','sale',null,true),setup.t('council.investigator.advanced.questionUnavailable'));
    });
    test('cult recruitment uses the same locale-invariant personality selector', () => {
        const person=fresh();const before=JSON.stringify(person),rng=JSON.stringify(setup.RNG.ensure());
        for(const category of ['offer','persuasion','accepted','declined']) {
            const values=Object.keys(langs).map(lang=>language(lang,()=>setup.AssemblyHouse.recruitmentVariant(person,category)));
            assert(values.every(i=>i>=1&&i<=4&&i===values[0]));
        }
        assert.equal(JSON.stringify(person),before);assert.equal(JSON.stringify(setup.RNG.ensure()),rng);
    });
    test('both interview interfaces call the same wording helper without duplicating evidence resolution', () => {
        const system=fs.readFileSync(new URL('../../javascript/83-council-house/55-council-house-investigation-system.js',import.meta.url),'utf8');
        const station=fs.readFileSync(new URL('../../javascript/83-council-house/65-council-house-investigation-interface.js',import.meta.url),'utf8');
        assert(system.includes('text: setup.CouncilHouse.advancedInterviewText(caseRecord, role, questionId, person, success)'));
        assert(station.includes('setup.CouncilHouse.advancedInterviewText(caseRecord, role, question.id, person, success)'));
    });
    test('new generic survival codas and the insect conversation no longer assert an audible Hum', () => {
        for(const lang of Object.keys(langs))for(const key of ['npc.lived.bio.survive.warm','npc.lived.bio.survive.wary','npc.lived.bio.survive.warm.alt1','living.escaped_insects.breeding.text']){
            assert(!/Bourdon|\bHum\b|Zumbido|Z\u00fa~?g\u00e1s/i.test(setup.translations[lang][key]),lang+'/'+key);
        }
    });
    test('historical memory dates still become grounded relative speech in all locales', () => {
        fresh();
        for(const lang of Object.keys(langs))language(lang,()=>{
            const raw=setup.t('npc.lived.memory.gift',{day:13});
            const spoken=setup.SocialFabric.naturalizeDialogue(raw,lang);
            // Some memories were already naturalized in v0.2.136 at source
            // (e.g. 'Ce jour-là') and deliberately no longer contain {day}.
            if (raw.includes('{day}') || raw.includes('13')) {
                assert(spoken.toLowerCase().includes(setup.SocialFabric.when(13,lang).toLowerCase()),lang+': '+spoken);
            }
            assert(!spoken.includes('13'),lang+': '+spoken);
        });
    });
    test('case facts still distinguish a false lead from its witness contradiction', () => {
        for(const lang of Object.keys(langs)) {
            const prefix='council.investigator.advanced.voilardHunt.answer.';
            assert(setup.translations[lang][prefix+'huntingPartner.sack']);
            assert(setup.translations[lang][prefix+'huntingPartnerSpouse.dog']);
            assert.notEqual(setup.translations[lang][prefix+'huntingPartner.sack'],setup.translations[lang][prefix+'huntingPartnerSpouse.dog']);
        }
    });
    test('biographical reflections accept the locale actual closing quote without inventing causality', () => {
        const oldFind=setup.EventLedger.findRecord, oldInformed=setup.NPCBiographyCrossings.informed,
            oldKind=setup.NPCBiographyCrossings.kind, oldRoll=setup.RNG.unitFrom;
        try {
            // In v054 the reflective afterthought is optional, not mandatory.
            setup.RNG.unitFrom=()=>0;
            setup.EventLedger.findRecord=()=>({id:'record045'});
            setup.NPCBiographyCrossings.informed=()=>true;
            setup.NPCBiographyCrossings.kind=()=>'recovery';
            for(const lang of Object.keys(langs)) language(lang,()=>{
                for(const end of ['\u00bb','\u201d','"']) {
                    const original={text:'First account. Second account.'+end,_npcBiography248:{personId:'person045',ids:['one','two']}};
                    const value=setup.NPCBiographyEpisodes.humanizePair({id:'person045'},original);
                    assert(value && value._npcBiography249Pair);
                    assert(value.text.includes(setup.t('story249.bio.reflection.recovery')));
                    assert(value.text.endsWith(end));
                    assert.equal(setup.NPCBiographyEpisodes.humanizePair({id:'person045'},value),null);
                    assert.equal(original.text,'First account. Second account.'+end);
                }
            });
        } finally {setup.EventLedger.findRecord=oldFind;setup.NPCBiographyCrossings.informed=oldInformed;
            setup.NPCBiographyCrossings.kind=oldKind;setup.RNG.unitFrom=oldRoll;}
    });

}
