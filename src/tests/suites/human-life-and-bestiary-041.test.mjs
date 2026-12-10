/* v0.2.041: grounded three-stage biographies, public sequels, Haven provenance. */
export function registerHumanLifeAndBestiary041Tests(h){
    const {testAt,assert,setup,resetExpeditionWorld,context}=h;
    let serial=11000;
    const test=(title,fn)=>testAt(serial++,`v041 living society: ${title}`,fn);
    const fresh=seed=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed:`life041:${seed}`,counters:{},persistent:{}}});
        return {L:setup.PrivateLives,P:setup.PublicAfterlife,
            S:setup.SocialFabric,C:setup.CommunityLife};
    };
    const day=n=>setup.WorldState.setClock(n,12,0);
    test('Haven registry has nine sourced entries and distinguishes Cendriers from Haven game-originals',()=>{
        const {S}=fresh('lore');
        const H=setup.HavenEcology;
        assert.equal(Object.keys(H.ENTRIES).length,9);
        for(const [term,e] of Object.entries(H.ENTRIES)){
            assert(setup.Canon.term(term,'fr'));
            assert.equal(setup.Canon.entry(`world.haven041.${term}`).status,
                term==='cendriers'?'novelCanon':'gameOriginal');
            assert(e.provenance.includes('Haven')||e.provenance.includes('SOUPIR III'));
        }
        assert.notEqual(setup.Canon.term('verrier','fr'),setup.Canon.term('glassFlowers','fr'));
        assert(H.entry('greyWeavers').description.includes('araignées')||H.entry('greyWeavers').mechanics.includes('terrain'));
        assert(S.present(setup.NPCState.population()[0]));
    });
    test('ten private narrative families have content in each game language and exact phases',()=>{
        const {L}=fresh('copy');assert.equal(L.THEMES.length,10);
        for(const lang of ['fr','en','es','hu'])for(const kind of L.THEMES)
            for(const part of ['opening','response','ending.closer','ending.distant']){
                assert(setup.translations[lang][`life041.${kind}.${part}`],`${lang} ${kind} ${part}`);
            }
    });
    test('all public families have distinct subsequent lines and Gazette keys in four languages',()=>{
        const {P}=fresh('pubcopy');assert.equal(P.TYPES.length,9);
        for(const lang of ['fr','en','es','hu'])for(const kind of P.TYPES)
            for(const part of ['followup.closer','followup.distant','decision.closer','decision.distant',
                'followup.gazette','decision.gazette'])
                assert(setup.translations[lang][`public041.${kind}.${part}`],`${lang}:${kind}:${part}`);
    });
    test('romance candidates are only adults and are not close family; youth vocation is not romance',()=>{
        const {L}=fresh('ages');
        for(const {a,b} of L.candidates('romance')){
            assert(Number(a.age)>=18&&Number(b.age)>=18);
            assert(!setup.NPC.areCloseFamily(a,b));
        }
        for(const {a,b} of L.candidates('familyVocation')){
            assert(Number(a.age)>=12&&Number(a.age)<18);
            assert(Number(b.age)>=30&&setup.NPC.areCloseFamily(a,b));
        }
        assert(!L.eligible('romance',{id:'child',age:15}, {id:'older',age:30}));
    });
    test('opening an autonomous story writes a persistent fact without player knowledge or a new NPC',()=>{
        const {L}=fresh('first'); const count=setup.NPCState.population().length;
        day(4);const n=L.advance(4),e=L.state().episodes[0];
        assert(n>=1&&e,`expected new story, found ${n}`);
        assert.equal(setup.NPCState.population().length,count);
        const rec=setup.EventLedger.findRecord(`${e.id}:opening`);
        assert(rec && rec.actorIds.length===2);
        assert(!setup.EventLedger.knows(rec.id,'player'));
        assert(rec.witnessIds.includes(e.a)&&rec.witnessIds.includes(e.b));
    });
    test('the story has an independent followup and resolution whether the player intervenes or not',()=>{
        const {L}=fresh('closure');day(4);L.advance(4);
        const e=L.state().episodes[0];assert(e);
        for(let d=5;d<=18;d++){day(d);L.advance(d);}
        assert.equal(e.stage,'ending');
        assert(['closer','distant'].includes(e.outcome));
        assert(setup.EventLedger.has(`${e.id}:response`));
        assert(setup.EventLedger.has(`${e.id}:ending`));
        assert.equal(setup.EventLedger.findRecord(`${e.id}:ending`).truth.previousId,`${e.id}:response`);
        assert(!setup.EventLedger.knows(`${e.id}:ending`,'player'));
        const old=setup.EventLedger.ensure().nextSerial;
        L.advance(18);assert.equal(setup.EventLedger.ensure().nextSerial,old);
    });
    test('100-day world has many differing biographies, no repeated source IDs, and bounded state',()=>{
        const {L}=fresh('hundred');
        for(let d=3;d<=100;d++){day(d);L.advance(d);}
        const all=Object.values(setup.EventLedger.ensure().archive).concat(setup.EventLedger.ensure().records)
            .filter(x=>x.family==='personalLife041'&&x.type==='privateLifeMoment');
        const themes=new Set(all.map(x=>x.truth.kind));
        assert.equal(themes.size,10,`missing themes from hundred-day simulation: ${[...themes].join(',')}`);
        assert(all.length>=25,`only ${all.length} independent moments`);
        assert.equal(new Set(all.map(x=>x.id)).size,all.length);
        assert(L.state().episodes.length<=110);
        assert(setup.NPCState.population().length<=210);
    });
    test('hearing a private account requires exact actual rendered text and speaking person',()=>{
        const {L,S}=fresh('heard');day(4);L.advance(4);
        const e=L.state().episodes[0],actor=S.person(e.a);
        setup.WorldState.setLocationId(actor.homeLocation);
        const rec=setup.EventLedger.findRecord(`${e.id}:opening`);
        const action=`social021:life041:hear:${rec.id}`;
        assert(S.actionGroups(actor).some(group=>group.actions?.some(x=>x.id===action)));
        const result=S.act(actor,action);
        assert(result._life041&&result.text.includes(S.person(e.b).firstName));
        assert(!S.observeDisplayed(result,result.text+'not rendered',actor));
        assert(!setup.EventLedger.knows(rec.id,'player'));
        assert(S.observeDisplayed(result,result.text,actor));
        assert(setup.EventLedger.knows(rec.id,'player'));
        assert(setup.EventLedger.has(`${rec.id}:heard:${actor.id}`));
        assert(!S.observeDisplayed(result,result.text,actor));
    });
    test('player counsel only occurs after actual first-hand knowledge and is idempotent',()=>{
        const {L,S}=fresh('counsel');
        const kind=L.THEMES.find(x=>L.ADVISABLE.has(x)&&L.candidates(x).length);
        assert(kind);
        day(4);const e=L.create(4,kind);assert(e);
        const speaker=S.person(e.a);setup.WorldState.setLocationId(speaker.homeLocation);
        assert(!L.adviceCase(speaker));
        const rec=setup.EventLedger.findRecord(`${e.id}:opening`);
        const heard=S.act(speaker,`social021:life041:hear:${rec.id}`);
        assert(S.observeDisplayed(heard,heard.text,speaker));
        const advice=S.act(speaker,`social021:life041:encourage:${e.id}`);
        assert(advice._life041);
        assert(!S.observeDisplayed(advice,advice.text+'x',speaker));
        assert.equal(e.advice,null);
        assert(S.observeDisplayed(advice,advice.text,speaker));
        assert.equal(e.advice,'encourage');
        assert(!S.observeDisplayed(advice,advice.text,speaker));
        day(e.endingDay+1);L.next(e,e.endingDay+1);L.next(e,e.endingDay+1);
        const end=setup.EventLedger.findRecord(`${e.id}:ending`);
        assert(end&&end.truth.advice==='encourage');
    });
    test('story cannot continue for a departed protagonist; original fact remains',()=>{
        const {L,S}=fresh('depart');day(4);L.advance(4);
        const e=L.state().episodes[0],a=S.person(e.a);
        a.state.departedFromBastion=true;
        day(10);assert(!L.next(e,10));
        assert.equal(e.status,'lost');
        assert(!setup.EventLedger.has(`${e.id}:response`));
        assert(setup.EventLedger.has(`${e.id}:opening`));
    });
    test('public sequel requires an ended real gathering; no fabricated retrospective cast',()=>{
        const {P,C}=fresh('noPublic');const p=C.prepare();
        assert(!P.record(p,'followup',p.day+4));
        day(40);P.advance(40);
        assert(!setup.EventLedger.has(`${p.id}:public041:followup`));
    });
    test('satire creates two dated sequels with real attendees even without player',()=>{
        const {P,C,S}=fresh('public');const p=C.prepare();
        setup.WorldState.setClock(p.day,p.hour,5);setup.WorldState.setLocationId(p.locationId);
        setup.NPC.updateAllLocations();C.tick();assert.equal(p.status,'happening');
        setup.WorldState.setClock(p.day,p.hour+3,0);C.tick();assert.equal(p.status,'finished');
        day(p.day+4);P.advance(p.day+4);
        const first=setup.EventLedger.findRecord(`${p.id}:public041:followup`);
        assert(first && first.actorIds.every(x=>p.actorIds.includes(x)));
        assert.equal(first.truth.previousId,`${p.id}:ended`);
        assert(!setup.EventLedger.knows(first.id,'player'));
        day(p.day+11);P.advance(p.day+11);
        const second=setup.EventLedger.findRecord(`${p.id}:public041:decision`);
        assert(second&&second.truth.previousId===first.id);
        assert(!setup.EventLedger.knows(second.id,'player'));
        assert(p.afterlife041.followup && p.afterlife041.decision);
    });
    test('Gazette sequel teaches only after visible actual article, with no secret reader',()=>{
        const {P,C}=fresh('paper');const p=C.prepare();
        setup.WorldState.setClock(p.day,p.hour,5);setup.WorldState.setLocationId(p.locationId);
        setup.NPC.updateAllLocations();C.tick();
        setup.WorldState.setClock(p.day,p.hour+3,0);C.tick();
        day(p.day+4);P.advance(p.day+4);
        const id=`${p.id}:public041:followup`,notice=`public041:recap:${p.id}:followup`;
        assert(setup.EventLedger.has(id));
        assert(setup.Rumours.candidates(0,'gazette').some(x=>x.id===notice));
        C.onGazetteDisplayed([{id:notice}]);assert(!setup.EventLedger.knows(id,'player'));
        const prior=context.document.querySelector;
        context.document.querySelector=query=>query==='.rumour-gazette-list'?{}:null;
        try{C.onGazetteDisplayed([{id:notice}]);}finally{context.document.querySelector=prior;}
        assert(setup.EventLedger.knows(id,'player'));
        assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
    });
    test('public participant can speak of later consequences and never reveals them on preview',()=>{
        const {P,C,S}=fresh('publicTalk');const p=C.prepare();
        setup.WorldState.setClock(p.day,p.hour,5);setup.WorldState.setLocationId(p.locationId);
        setup.NPC.updateAllLocations();C.tick();
        setup.WorldState.setClock(p.day,p.hour+3,0);C.tick();
        day(p.day+4);P.advance(p.day+4);
        const rec=setup.EventLedger.findRecord(`${p.id}:public041:followup`);
        const speaker=S.person(rec.actorIds[0]);setup.WorldState.setLocationId(speaker.homeLocation);
        const action=`social021:public041:talk:${rec.id}`;
        assert(S.actionGroups(speaker).some(g=>g.actions?.some(a=>a.id===action)));
        const answer=S.act(speaker,action);
        assert(answer._public041);
        assert(!setup.EventLedger.knows(rec.id,'player'));
        assert(!S.observeDisplayed(answer,'just a preview',speaker));
        assert(S.observeDisplayed(answer,answer.text,speaker));
        assert(setup.EventLedger.knows(rec.id,'player'));
    });
    test('nine public categories can all resolve followups if two survivors exist',()=>{
        const {P,C}=fresh('nine');let successes=0;
        for(let index=0;index<9;index++){
            const p=C.prepare();assert(p);
            setup.WorldState.setClock(p.day,p.hour,15);setup.WorldState.setLocationId(p.locationId||4);
            setup.NPC.updateAllLocations();C.tick();assert.equal(p.status,'happening',p.type);
            setup.WorldState.setClock(p.day,p.hour+3,0);C.tick();
            day(p.day+4);P.advance(p.day+4);
            if(setup.EventLedger.has(`${p.id}:public041:followup`))successes++;
        }
        assert.equal(successes,9);
    });
}
