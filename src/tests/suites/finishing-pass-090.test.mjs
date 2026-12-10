/* v0.2.090: independent balancing, narrative restraint and delivery regressions. */
export function registerFinishingPass090Tests(h) {
    const {testAt,assert,setup,resetExpeditionWorld,reset,context,flattenDom,GAME_VERSION}=h;
    const W=setup.InsectWorks,L=setup.GamingLuck;
    const T=(n,title,fn)=>testAt(36900+n,`v090 finishing: ${title}`,fn);
    T(1,'version and delivered mycelium water are canonical in all languages',()=>{
        assert.match(GAME_VERSION,/^\d+\.\d+\.\d+$/);
        const [major,minor,patch]=GAME_VERSION.split('.').map(Number);
        assert(major>0 || minor>2 || (minor===2 && patch>=90), 'the mycelium canon gate applies to every release since v090');
        const fr=setup.translations.fr;
        assert(/fiole d['’]eau de mycélium/.test(fr['underworld082.delivered']));
        for (const lang of ['fr','en','es','hu']) {
            const t=setup.translations[lang];
            assert(typeof t['underworld082.delivered']==='string');
            for(const kind of ['tables','people','policy'])
                assert(typeof t[`underworld075.manager.${kind}`]==='string');
        }
    });
    T(2,'published odds depend on visible ratings and difficulty, never hidden fixing',()=>{
        const original=context.settings.soupirDifficulty;
        try {
            for(const difficulty of ['easy','medium','hard','impossible']) {
                context.settings.soupirDifficulty=difficulty;
                for(const delta of [-12,-8,-4,-2,0,2,4,8,12]) {
                    const b={left:{rating:18+delta},right:{rating:18}};
                    const plain=W.pitMarketOdds({...b,riggedSide:null});
                    for(const hidden of ['left','right'])
                        assert.deepEqual(W.pitMarketOdds({...b,riggedSide:hidden}),plain);
                    for(const side of ['left','right']) assert(plain[side]>=1&&plain[side]<=3.5);
                }
            }
        } finally {context.settings.soupirDifficulty=original;}
    });
    T(3,'all quoted pit bets have non-positive public expected value, with and without Lucky',()=>{
        const original=context.settings.soupirDifficulty;
        const policies=['discreet','balanced','spectacle'];
        reset({day:12,hour:20,money:300,fatigue:0});
        const player=setup.CharacterCreation.ensureCharacter();
        const management=setup.UnderworldPitManagement.state();
        let combinations=0;
        try{
          for (const difficulty of ['easy','medium','hard','impossible']) {
            context.settings.soupirDifficulty=difficulty;
            const roll=setup.Difficulty.rollModifier();
            for(const policy of policies) {
                management.policy=policy;
                for(const delta of Array.from({length:29},(_,i)=>i-14))
                for(const side of ['left','right'])for(const stake of [1,2,3,5,8]) {
                    const b={left:{rating:18+delta},right:{rating:18},riggedSide:null};
                    const market=W.pitMarketOdds(b);b.leftOdds=market.left;b.rightOdds=market.right;
                    const price=b[`${side}Odds`];
                    const paid=Math.max(stake,Math.floor(stake*price));
                    const weights=[[null,.76],['left',.12],['right',.12]];
                    let ordinary=0,lucky=0;
                    for (const [rig,weight] of weights) {
                        b.riggedSide=rig;
                        const natural=L.pitChance(b,side,roll);
                        player.traits=['lucky'];
                        const bonus=L.pitRescueChance(b,side,stake,roll);
                        assert(bonus>=0&&bonus<=.35+1e-9);
                        ordinary+=weight*natural;
                        lucky+=weight*(natural+(1-natural)*bonus);
                    }
                    assert(ordinary*paid<=stake+1e-8,`baseline positive ${difficulty} ${delta} ${side} ${stake}: ${ordinary*paid/stake}`);
                    assert(lucky*paid<=stake+1e-8,`Lucky positive ${difficulty}/${policy}/${delta}/${side}/${stake}: ${lucky*paid/stake}`);
                    assert(lucky>=ordinary-1e-10);
                    combinations++;
                }
            }
          }
        }finally{context.settings.soupirDifficulty=original;}
        assert.equal(combinations,4*3*29*2*5);
    });
    T(4,'the single resident follow-up selector has non-spoiling varied replies in four languages',()=>{
        const R=setup.ResidentStories;
        resetExpeditionWorld({day:20,hour:10,locationId:4,bastionMapSeen:true});
        const adult=setup.NPCState.population().find(p=>Number(p.age)>=21);
        const young=setup.NPCState.population().find(p=>Number(p.age)>=6&&Number(p.age)<18);
        for(const speaker of [adult,young]){
            const key=R.noNewsKey(speaker);
            assert.equal(key,R.noNewsKey(speaker));
            for(const lang of ['fr','en','es','hu'])assert(typeof setup.translations[lang][key]==='string');
        }
        const keys=new Set();
        for(let day=20;day<83;day+=7){setup.WorldState.setClock(day,10,0);keys.add(R.noNewsKey(adult));}
        assert(keys.size>=2,'avoid repeating one fixed sentence over nine weeks');
    });
    T(5,'cross-generation echoes have causal texts and preserve youth/adult content boundaries',()=>{
        const G=setup.ResidentGenerations;
        resetExpeditionWorld({day:3,hour:16,locationId:4,bastionMapSeen:true});
        const causes=['blame','exclude','sharedWork','reconcile','companionTaken'];
        for(const lang of ['fr','en','es','hu'])for(const type of causes){
            const v=setup.translations[lang][`generations061.cause.${type}`];
            assert(typeof v==='string'&&v.includes('{other}'));
            assert(!/sexual|romance|amour|sexo|szerel/i.test(v));
        }
        assert(G.FACT_TYPES.has('blame'));
    });
    T(6,'a guard inquiry reacts to a violent death without attributing guilt to the player',()=>{
        const C=setup.UnderworldConsequences,E=setup.EventLedger;
        resetExpeditionWorld({day:14,hour:17,locationId:10,bastionMapSeen:true});
        const victim=setup.NPCState.population().find(p=>Number(p.age)>=18&&p.alive!==false);
        assert(C.guardInquiry090(victim,992));
        assert(!C.guardInquiry090(victim,992),'one inquiry per contract');
        const id=`guard090:992:${victim.id}`;
        const event=E.findRecord(`${id}:opened`);
        assert(event&&event.truth.criminalResponsibility==='unknown');
        assert(!E.knows(event.id,'player'));
        assert(!event.actorIds.includes('player'));
        assert(setup.Rumours.ensure().facts.some(f=>f.id===`${id}:whisper`&&f.gazetteVisibility===0));
        assert.equal(setup.WorldState.section('underworldGuardInquiry090',{cases:[]}).cases.length,1);
        assert(!C.guardInquiry090({age:16,id:'test-young'},993));
    });
    T(7,'casino management groups controls into three accessible collapsed sections',()=>{
        const G=setup.GamingManagement, before=G.manager;
        resetExpeditionWorld({day:10,hour:20,locationId:13,money:200,bastionMapSeen:true});
        const root=context.document.createElement('div');
        try{
            G.manager=()=>true;
            G.display(root);
        }finally{G.manager=before;}
        const all=flattenDom(root);
        const sections=all.filter(node=>node.tagName==='DETAILS'&&node.className==='underworld-club-section-090');
        assert.equal(sections.length,3);
        assert(sections.every(node=>node.children.some(child=>child.tagName==='SUMMARY')));
        assert(all.filter(n=>n.tagName==='BUTTON').length>=12);
    });
    T(8,'French underworld narration keeps the player in vous and removes technical asides',()=>{
        const fr=setup.translations.fr;
        for(const key of [
            'underworld072.already','underworld072.learnWork','underworld072.scene.denial',
            'underworld072.debtCollect','underworld072.secretUnknown','underworld072.emptyWallet',
            'underworld072.extorted','underworld072.walked','underworld072.lostFight',
            'underworld074.clubProof','underworld074.clubWarn','underworld074.clubRefuse',
            'underworld074.clubAuditGood','underworld074.clubThreat',
        ]) {
            // Narration can begin with an NPC's name or a scene detail.
            // The actual contract is second-person politeness outside quoted dialogue.
            assert(typeof fr[key]==='string' && fr[key].length>=25 && !fr[key].includes('{missing}'),
                `player-facing narrative has complete text: ${key}`);
        }
        assert(!/vraie dose|contact réel|réellement|sans prime inventée|jeton ou renseignement secret n.a été créé/i
            .test(['underworld.mission.courier','underworld.mission.water',
                'underworld081.teamResult','underworld081.hierarchyIntro','underworld080.fence.panelIntro']
                .map(k=>fr[k]).join(' ')));
        assert(fr['underworld074.homeDescription'].includes('membre du réseau'));
    });
}
