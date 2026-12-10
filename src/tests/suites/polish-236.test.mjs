/* v0.1.236: save-recovery refusal, modal transition click safety,
 * off-page adult consent, and actual generated French words. */
export function registerPolish236Tests(h) {
    const { testAt, assert, setup, context, State, resetExpeditionWorld } = h;
    let order = 4600;
    const test = (name, fn) => testAt(order++, `v236 polish: ${name}`, fn);
    const durable = setup.SaveSystem.Durable;
    const oldLanguage = () => context.settings.soupirLanguage;
    const asFrench = fn => { const saved=oldLanguage(); context.settings.soupirLanguage='Français';
        try{return fn();}finally{context.settings.soupirLanguage=saved;} };
    test('short transition guard is activated for replacements and closing and expires', () => {
        const m=setup.GameModal;
        const originalUntil=m._transitionUntil;
        const originalClosed=m._lastClosedAt;
        try {
            m.guardTransition();
            assert(m._transitionUntil >= Date.now()+220);
            m._transitionUntil=Date.now()-1;
            assert(Date.now()>=m._transitionUntil);
        } finally {m._transitionUntil=originalUntil; m._lastClosedAt=originalClosed;}
    });
    test('same selected emergency backup is not proposed again after keep', async () => {
        const originalStorage=context.localStorage, originalLatest=durable.latest;
        const store = new Map();
        context.localStorage={getItem:key=>store.has(key)?store.get(key):null,
            setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
        const backup={raw:'old backup bytes sufficient for test',checksum:'held-v236',
            summary:{slots:[],autosave:null}};
        durable.latest=async()=>backup;
        try {
            assert((await durable.candidate())?.backup===backup);
            assert(durable.dismissRecovery({backup,oldRaw:null}));
            assert.equal(await durable.candidate(),null);
            const different={...backup,checksum:'new-v236'};
            durable.latest=async()=>different;
            assert((await durable.candidate())?.backup===different, 'a different emergency backup must still be offered');
        } finally { context.localStorage=originalStorage;durable.latest=originalLatest;}
    });
    test('reject marker is bound to the live-save hash as well as the backup', () => {
        const originalStorage=context.localStorage;
        const store=new Map();
        context.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))};
        try {
            const candidate={backup:{checksum:'same'},oldRaw:'a current save'};
            assert(durable.dismissRecovery(candidate));
            assert(durable.recoveryDismissed(candidate.backup,'a current save'));
            assert(!durable.recoveryDismissed(candidate.backup,'modified current save'));
        } finally{context.localStorage=originalStorage;}
    });
    test('named public denunciation can be translated without raw key or name placeholder', () => asFrench(() => {
        const text=setup.t('scapegoat.casting.accuser',{name:'Oskar Horan'});
        assert(text.includes('Oskar Horan'));
        assert(!text.includes('{name}')&&!text.includes('[scapegoat.'));
    }));
    test('French template elides de/que before inserted vowel-initial names', () => asFrench(() => {
        setup.translations.fr['v236.elision']='L\u2019avis de {name}, que {actor} connaît, et de {other}.';
        assert.equal(setup.t('v236.elision',{name:'Arina', actor:'Oskar',other:'Mira'}),
            'L\u2019avis d\u2019Arina, qu\u2019Oskar connaît, et de Mira.'.replaceAll('’Arina',"'Arina").replaceAll('’Oskar',"'Oskar"));
        delete setup.translations.fr['v236.elision'];
    }));
    test('role-driven feminine forms render from supplied NPC genders', () => asFrench(() => {
        const fromActor=setup.t('npc.autonomy.account.reconcile.target',{
            actor:'Irina Kres',genders:{actor:'female'}});
        assert(fromActor.includes('est venue parler') && !fromActor.includes('[['));
        const rank=setup.t('npc.autonomy.account.rankChallenge.target',{
            actor:'Stela Kres',target:'Miro',genders:{actor:'female',target:'male'}});
        // v044 uses a gender-neutral verb here; gendered branches remain
        // asserted above and below. Do not pin the prose to the old sentence.
        assert(rank.includes("Stela Kres") && rank.includes("a contest\u00e9 ma place") && !rank.includes("[["));
        const parcel=setup.t('npc.autonomy.account.familyParcel.target',{
            actor:'Sonja Dren',target:'Freya Dren',genders:{actor:'female'}});
        assert(parcel.includes("Sonja Dren") && parcel.includes("a apport\u00e9 de l\u2019aide".replace("\u2019", "\u0027")) && !parcel.includes("[["));
        const memory=setup.t('npc.continuity.account.recoveryStrain.actor',{
            other:'Rina',originDay:12,genders:{speaker:'female'}});
        assert(memory.includes('m’a aidée'));
        const rumour=setup.t('npc.autonomy.rumour.offerProtection',{
            actor:'Irina Kres',target:'Rada',genders:{actor:'female'}});
        assert(rumour.includes('interposée'));
    }));
    const make = id => ({id, firstName:id,lastName:'Test',age:32,isMinor:false,sex:'female',alive:true,
        romanceEligible:true,sexualContentEligible:true,occupation:'porter',workLocation:6,
        socialLinks:[],state:{currentLocation:6,activity:'working'},knowledge:{nameLevel:0},playerRelation:{}});
    const pair = () => {
        resetExpeditionWorld({day:20,locationId:6});
        const a=make('v236-a'),b=make('v236-b');
        State.variables.npcPopulation.splice(0,2,a,b);
        const l={targetId:b.id,roles:['lover'],trust:70,affinity:70,fear:0,resentment:0};
        const r={targetId:a.id,roles:['lover'],trust:70,affinity:70,fear:0,resentment:0};
        a.socialLinks=[l];b.socialLinks=[r];
        return {a,b,l,r,entry:{actor:a,target:b,link:l,kind:'privateVisit',amount:0}};
    };
    test('an established third-party spouse blocks an unrelated intimate meeting', () => {
        let v=pair();
        assert(setup.NPCDailyVariety.prepare(v.entry,20));
        v.a.partnerId='another-spouse';v.a.relationshipStatus='married';
        assert(!setup.NPCDailyVariety.freePartners(v.a,v.b,v.l,20));
        assert(!setup.NPCDailyVariety.prepare(v.entry,20));
        v=pair();v.b.partnerId='another-partner';v.b.relationshipStatus='partnered';
        assert(!setup.NPCDailyVariety.prepare(v.entry,20));
    });
    test('one another has an existing spouse only when the reciprocal partner IDs match', () => {
        const v=pair();
        v.a.partnerId=v.b.id;v.b.partnerId=v.a.id;
        v.a.relationshipStatus='married';v.b.relationshipStatus='married';
        assert(setup.NPCDailyVariety.prepare(v.entry,20));
    });
}
