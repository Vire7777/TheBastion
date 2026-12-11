/* SOUPIR 0.1.241 -- tests for the actual corrections, not simulated playthroughs. */
export function registerVoicesPolish241Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld, context } = h;
    let order = 4940;
    const test = (label, fn) => testAt(order++, `v241 social voice: ${label}`, fn);
    const V = setup.NPCStoryVoices, L = setup.NPCLivedReactions;
    const make = (id, age = 36) => ({
        id, firstName: id, lastName: 'Test', age, isMinor: age < 18,
        sex: 'female', alive: true, occupation: 'myceliumWorker',
        homeLocation: 10, workLocation: 6, householdId: `house-${id}`,
        appearance: { height:'average', bodyMass:'average', hairColor:'brown', hairLength:'short' },
        personality: {empathy: 60, honesty: 55, ambition: 40, courage: 45,
            aggression: 30, jealousy: 35, discipline: 50, sociability: 52, suspicion: 40},
        playerRelation: { trust:10, affinity:5 }, state: {currentLocation:6, activity:'working'},
        knowledge: {nameLevel:1,occupationLevel:0}, socialLinks: []
    });
    function scene() {
        resetExpeditionWorld({day:2,hour:10,minute:0,locationId:6,bastionMapSeen:true,
            rngState:{version:1,seed:'v241',counters:{},persistent:{}}});
        const pop=State.variables.npcPopulation;
        pop.splice(0,pop.length,make('Ada'),make('Boris'),make('Child',7));
        const [a,b,child]=pop;
        for (const [x,y] of [[a,b],[b,a]]) x.socialLinks.push({targetId:y.id,
            roles:['coworker'],trust:60,affinity:45,resentment:0,fear:0});
        return {a,b,child};
    }
    const at = day => setup.WorldState.setClock(day,10,0);
    const emit=(id,type,a,b,reason)=>setup.EventLedger.emit({id,source:'npcAutonomy',type,
        actorIds:[a.id,b.id],knownTo:[],locationId:6,truth:{actorId:a.id,targetId:b.id,
            ...(reason ? {reasonEventId:reason.id,reasonDay:reason.day}: {})}});
    const force=(n,fn)=>{const old=setup.RNG.unitFrom;
        setup.RNG.unitFrom=()=>n; try{return fn();}finally{setup.RNG.unitFrom=old;}};
    test('private root survives the 12-day purge while a genuine second or third deed needs it',()=>{
        const {a,b}=scene();
        const first=emit('241:root','rationTheft',a,b);
        emit('241:unrelated','quarrel',a,b);
        at(12);const second=emit('241:middle','theftConfrontation',b,a,first);
        at(20);setup.NPCAutonomy.prune(20);
        assert(setup.EventLedger.findRecord(first.id),'a cause still needed by the second deed must survive');
        assert.equal(setup.EventLedger.findRecord('241:unrelated'),null,'unrelated unknown deed must expire');
        at(35);const third=emit('241:end','theftRift',a,b,second);
        at(60);setup.NPCAutonomy.prune(60);
        assert.equal(V.chain(third,a.id).length,3);
        assert(!setup.EventLedger.knows(first.id,'player'),'preservation is not discovery');
        at(113);setup.NPCAutonomy.prune(113);
        assert.equal(setup.EventLedger.findRecord(first.id),null,'unknown causes eventually expire');
    });
    test('three firsthand stages keep concrete actions and participants while dates remain in the ledger',()=>{
        const {a,b}=scene();
        const first=emit('241:ration','rationTheft',a,b);
        at(15);const second=emit('241:confront','theftConfrontation',b,a,first);
        at(30);const third=emit('241:rift','theftRift',a,b,second);
        context.settings.soupirLanguage='Français';
        try {
            const line=V.chainAccount(V.chain(third,a.id),a);
            assert(line.includes('ration') && line.includes('comptes') && /salue|table/.test(line));
            assert.deepEqual(Array.from(V.chain(third,a.id),record=>Number(record.day)),[2,15,30]);
            assert(!/\b(?:le jour|on day|el día)\s+\d+/iu.test(line),'a person must not recite a log date aloud');
            assert(!line.includes('remis ça sur le tapis'));
            assert.equal(V.chain(third,make('Unrelated')).length,0);
            assert(!setup.EventLedger.knows(first.id,'player'));
        } finally {context.settings.soupirLanguage='English';}
    });
    test('each stage and several nonidentical entrances have translated text in all four languages',()=>{
        for(const language of ['fr','en','es','hu']) {
            const dict=setup.translations[language];
            for(const kind of ['rationTheft','theftConfrontation','theftRift','rankChallenge','rankConcession','rankPact','withdrawalCare','recoveryStrain','recoveryResolve','sanctionAftermath']) {
                for(const role of ['actor','target']) {
                    assert(typeof dict[`npc.voices.deed.${kind}.${role}`]==='string', `${language}:${kind}:${role}`);
                }
            }
            for(const tone of ['wary','hard','warm'])for(let index=0;index<3;index++)
                assert(dict[`npc.voices.lead.${tone}.${index}`]?.length>10);
        }
        const {a}=scene();
        const event={id:'241:lead'};
        const lines=[0,.4,.7,.95].map(n=>force(n,()=>V.lead(a,event)));
        assert(new Set(lines).size>=3,'entrances must not be identical in the same save');
    });
    test('preview does not reveal three events, but the actual displayed speech records exactly the ending',()=>{
        const {a,b}=scene();
        const first=emit('241:testroot','rationTheft',a,b);
        at(14);const middle=emit('241:testmiddle','theftConfrontation',b,a,first);
        at(29);const third=emit('241:testend','theftRift',a,b,middle);
        at(31);
        setup.NPC.beginConversation(a);
        const proposal=force(0,()=>V.decorate(a,{text:'Bonjour.'},{continuing:false}));
        assert(proposal && proposal._npcStoryVoice);
        assert(proposal.text.includes('Boris Test') || proposal.text.includes('Boris'));
        assert.equal(V.observeDisplayed(proposal,'A different paragraph'),false);
        assert(!setup.EventLedger.knows(third.id,'player'));
        assert(V.observeDisplayed(proposal,proposal.text));
        assert(setup.EventLedger.knows(third.id,'player'));
        assert(!setup.EventLedger.knows(first.id,'player'));
        assert.equal(V.observeDisplayed(proposal,proposal.text),false);
    });
    test('private financial help belongs to the recipient, not an omniscient superior',()=>{
        const {a,b}=scene();
        const record=setup.EventLedger.emit({id:'241:help-private',source:'narrativeOpportunities',
            type:'playerChoice',actorIds:[a.id,b.id],knownTo:['player'],
            truth:{choice:'help',outcome:'help',tokens:4,amount:4,publicWitnessed:false}});
        const item={actor:a,target:b};
        assert.equal(L.memoryWitnesses(item,record).map(x=>x.person.id).join(','),b.id);
        assert.equal(L.noteChoice(item,record),1);
        assert(setup.NPCMemory.score(b)>0);
        assert.equal(setup.NPCMemory.ensure(a).entries.some(x=>x.type==='playerIntervened'),false);
        const publicFact={...record,truth:{...record.truth,publicWitnessed:true}};
        assert.equal(L.memoryWitnesses(item,publicFact).length,2);
    });
    test('child of seven has nonsexual ordinary chores but never claims Ronde initiation',()=>{
        const {child}=scene();
        context.settings.soupirLanguage='Français';
        try {
            for(let i=0;i<45;i++) {
                child.id=`child-${i}`;
                assert(!setup.NPC.workDisclosure(child,true,'').includes('Rondes'));
            }
            child.age=11;let found=false;
            for(let i=0;i<50;i++) {
                child.id=`junior-${i}`;
                if(setup.NPC.workDisclosure(child,true,'').includes('Rondes'))found=true;
            }
            assert(found,'the older child can describe the Ronde rhythm');
        } finally{context.settings.soupirLanguage='English';}
    });
    test('gender agreement and anonymous French elision remain correct',()=>{
        scene();const old=context.settings.soupirLanguage;
        context.settings.soupirLanguage='Français';
        try {
            assert(setup.t('npc.lived.memory.insult',{day:4,genders:{speaker:'female'}}).includes('humiliée'));
            assert(setup.t('npc.continuity.account.theftRift.actor',{other:'Boris',originDay:10,genders:{speaker:'female'}}).includes('regardée'));
            setup.translations.fr['v241:anonymous']='Le nom de {name} est inconnu.';
            assert(setup.t('v241:anonymous',{name:'Une femme aux cheveux courts'}).includes("d'une femme"));
            delete setup.translations.fr['v241:anonymous'];
        } finally{context.settings.soupirLanguage=old;}
    });
    test('Hungarian ordinal article follows pronounced initial and leaves consonant numbers alone',()=>{
        const old=context.settings.soupirLanguage;context.settings.soupirLanguage='Magyar';
        try {
            setup.translations.hu['v241:article']='A {day}. napon nem történt semmi.';
            for(const n of [1,5,50,51,59]) assert(setup.t('v241:article',{day:n}).startsWith('Az '),`day ${n}`);
            for(const n of [2,3,4,6,10,15,49,60]) assert(setup.t('v241:article',{day:n}).startsWith('A '),`day ${n}`);
            delete setup.translations.hu['v241:article'];
        } finally{context.settings.soupirLanguage=old;}
    });
    test('generated full names do not double the same first name as surname',()=>{
        scene();const seen=new Set();
        for(let n=0;n<140;n++) {
            const name=setup.NPC.uniqueName('male',seen);
            assert.notEqual(name.firstName,name.lastName);
        }
    });
    test('a real local sanction is easier to overhear than an equivalent ordinary sequel',()=>{
        scene();
        const sample={id:'local:241',source:'npcAutonomy',importance:6,originLocation:6,
            day:setup.Rumours.day(),expiresDay:setup.Rumours.day()+10,
            topics:['social'],values:{claimKind:'sanctionAftermath'},scope:'local'};
        const old=setup.Rumours.localInformationQuality;
        setup.Rumours.localInformationQuality=()=>1;
        try {
            const sanction=setup.Rumours.streetScore(sample,6);
            const normal=setup.Rumours.streetScore({...sample,values:{claimKind:'theftRift'}},6);
            assert(sanction>normal*2);
            assert.equal(setup.Rumours.streetScore({...sample,originLocation:9},6),
                setup.Rumours.streetScore({...sample,originLocation:9,values:{claimKind:'theftRift'}},6));
        } finally{setup.Rumours.localInformationQuality=old;}
    });
    test('single adult levy labels have valid singular forms without changing the demanded numbers',()=>{
        scene();const old=context.settings.soupirLanguage;
        try {
            for(const [lang,needle] of [['Français','1 jeune femme majeure'],['English','1 young adult woman'],['Español','1 mujer joven adulta']]) {
                context.settings.soupirLanguage=lang;
                const text=setup.ExpeditionYard.formatBurnerDemand({youngWomen:1,youngMen:2});
                assert(text.includes(needle), `${lang}: ${text}`);
                assert(text.includes('2 '));
            }
        } finally{context.settings.soupirLanguage=old;}
    });
    test('replacement modal installs the protection again after its full content is drawn',()=>{
        scene();
        const modal=setup.GameModal;
        const doc=context.document;
        const oldQuery=doc.querySelector,oldAppend=doc.body.appendChild,oldGuard=modal.guardTransition;
        const order=[];let removed=false;
        const oldOverlay=doc.createElement('div');
        oldOverlay.remove=()=>{removed=true;};
        doc.querySelector=key => key==='.soupir-modal-backdrop' && !removed ? oldOverlay : null;
        doc.body.appendChild=()=>{};
        modal.guardTransition=()=>{order.push('guard');oldGuard();};
        try {
            modal.open('Test',()=>order.push('content'), 'test-modal',null,{readOnly:true});
            const draw=order.indexOf('content');
            assert(draw>=0 && order.slice(draw+1).includes('guard'),
                `no post-render transition guard: ${order.join(',')}`);
            assert(modal._transitionUntil>=Date.now()+200);
        } finally {
            doc.querySelector=oldQuery;doc.body.appendChild=oldAppend;modal.guardTransition=oldGuard;
        }
    });
    test('brief contextual maxims are optional, not attached to all volunteered stories',()=>{
        const {a,b}=scene();const record={id:'241:coda',actorIds:[a.id,b.id],type:'rankPact'};
        assert.equal(force(0,()=>L.shouldAppendCoda(a,record)),true);
        assert.equal(force(.5,()=>L.shouldAppendCoda(a,record)),false);
    });
}
