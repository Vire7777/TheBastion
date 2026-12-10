/* v0.2.022 — compatibility checks for the single social substrate.
 * No new population or automatic player discovery is permitted. */
export function registerSocialUnification022Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let order=9150;
    const test=(label,fn)=>testAt(order++,`v022 shared social engine: ${label}`,fn);
    const prepare=(seed='social-022')=>{
        resetExpeditionWorld({day:2,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    test('both original social hooks registered by one shared coordinator without changing priorities',()=>{
        const S=prepare();
        const hooks=setup.WorldTimeHooks.list();
        for(const [id,priority] of [['youthLives209',18],['npcSocialAutonomy',23]]) {
            assert.equal(hooks.filter(h=>h.id===id).length,1);
            assert.equal(hooks.find(h=>h.id===id).priority,priority);
            assert.equal(S.producers[id].hookId,id);
        }
        assert.equal(Object.keys(S.producers).length,3);
    });
    test('core eligibility rejects missing, departed and expedition-away residents of every age',()=>{
        const S=prepare(),pop=setup.NPCState.population();
        const minor=pop.find(p=>p.age<18),adult=pop.find(p=>p.age>=18);
        assert(minor&&adult&&S.available(minor)&&S.available(adult));
        for(const p of [minor,adult]) {
            const old=p.state.expeditionAwayId;p.state.expeditionAwayId='away';
            assert.equal(S.available(p),false);p.state.expeditionAwayId=old;
            const was=p.state.departedFromBastion;p.state.departedFromBastion=true;
            assert.equal(S.available(p),false);p.state.departedFromBastion=was;
        }
    });
    test('adult-specific unavailability is not imposed on children',()=>{
        const S=prepare(),pop=setup.NPCState.population();
        const adult=pop.find(p=>p.age>=18),minor=pop.find(p=>p.age>=6&&p.age<18);
        assert(adult&&minor);
        adult.state.storyUnavailableUntilDay=10;
        assert.equal(setup.NPCAutonomy.available(adult,2),false);
        assert.equal(S.available(adult),true);
        minor.state.storyUnavailableUntilDay=10;
        assert.equal(S.available(minor),true);
    });
    test('minor peers must really share a place and must not be close family',()=>{
        const S=prepare(),Y=setup.YouthLives;
        const choices=Y.candidates(2);assert(choices.length>0);
        const pair=choices[0];
        assert(S.pairEligible(pair.a,pair.b,{minAge:6,maxAgeExclusive:18,maxAgeGap:5,
            excludeCloseFamily:true,requireSharedPlace:true}));
        assert.equal(Y.pairEligible(pair.a,pair.b),true);
        const adult=setup.NPCState.population().find(p=>p.age>=18);
        assert.equal(Y.pairEligible(pair.a,adult),false);
        assert.equal(S.pairEligible(pair.a,pair.b,{adultOnly:true}),false);
    });
    test('one cooldown algorithm handles youth map and adult receipt list without growth',()=>{
        const S=prepare();
        const map={"a|b":10};const receipts=[{key:'a|b',day:10}];
        for(const day of [10,11,17,18,21,22]) {
            assert.equal(S.pairReady(map,'a|b',day,12),day>=22);
            assert.equal(S.pairReady(receipts,'a|b',day,8),day>=18);
        }
        assert(S.pairReady(map,'other',11,12));
        assert(S.pairReady(receipts,'other',11,8));
    });
    test('shared weighted picker uses the old deterministic youth distribution',()=>{
        const S=prepare(),Y=setup.YouthLives;
        const options=Y.candidates(2);assert(options.length>0);
        const total=options.reduce((n,p)=>n+p.weight,0);
        let roll=Y.roll('pair:2')*total;
        const expected=options.find(p=>(roll-=p.weight)<0)||options[options.length-1];
        assert.equal(Y.choose(2).pair,expected.pair);
        assert.equal(S.weightedPick([1,2,3],()=>0,.4),null);
    });
    test('shared equal-weight selector preserves the adult kind choice',()=>{
        const S=prepare();
        const group=['first','second','third','fourth'];
        for(const r of [0,.1,.25,.51,.74,.99])
            assert.equal(S.weightedPick(group,()=>1,r),group[Math.floor(r*group.length)]);
    });
    test('daily gate is idempotent and preserves adult first tick vs youth first tick',()=>{
        const S=prepare();
        const adult={lastDay:0},youth={lastDay:0};
        assert.equal(S.advanceDay(adult,2,{skipFirst:true}),false);
        assert.equal(S.advanceDay(youth,2),true);
        assert.equal(S.advanceDay(adult,2,{skipFirst:true}),false);
        assert.equal(S.advanceDay(youth,2),false);
        assert.equal(S.advanceDay(adult,3,{skipFirst:true}),true);
        assert.equal(S.advanceDay(youth,3),true);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(S.advanceDay(adult,3),false);
    });
    test('shared source still preserves 180 real residents without a second population',()=>{
        const S=prepare();
        assert.equal(setup.NPCState.population().length,180);
        const young=setup.YouthLives.choose(2);assert(young);
        assert(setup.YouthLives.start(young.a,young.b,'sharedWork',2));
        assert.equal(setup.NPCState.population().length,180);
        const rec=setup.EventLedger.findRecord(setup.YouthLives.state().episodes[0].lastEventId);
        assert(rec&&rec.source==='youth209');
        assert.equal(setup.EventLedger.knows(rec.id,'player'),false);
        assert.equal(S.person(rec.actorIds[0]).id,rec.actorIds[0]);
    });
    test('youth incident rejects close relatives and adult initiators',()=>{
        const S=prepare(),Y=setup.YouthLives;
        const choices=Y.candidates(2);assert(choices.length);
        const adult=setup.NPCState.population().find(p=>p.age>=18);
        assert.equal(Y.start(adult,choices[0].b,'blame',2),null);
        assert.equal(Y.start(choices[0].a,adult,'blame',2),null);
        assert.equal(S.available(adult,{minAge:6,maxAgeExclusive:18}),false);
    });
    test('adult work bans do not create backdated youth episodes on resume',()=>{
        const S=prepare(),N=setup.NPCAutonomy,Y=setup.YouthLives;
        const adult=setup.NPCState.population().find(p=>p.age>=18);
        adult.state.scapegoatWorkBanUntil=2;
        assert.equal(N.available(adult,2),false);
        assert.equal(N.available(adult,3),true);
        const youthState=Y.state();youthState.lastDay=2;
        setup.WorldState.setDay(3);
        const before=youthState.episodes.length;
        setup.SocialFabric.runProducer("youthLives209");
        assert(youthState.episodes.length<=before+1);
        const count=youthState.episodes.length;
        setup.SocialFabric.runProducer("youthLives209");assert.equal(youthState.episodes.length,count);
    });
    test('shared registry hooks survive save-state cloning and never multiply',()=>{
        const S=prepare();const count=setup.WorldTimeHooks.list().length;
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.WorldTimeHooks.list().length,count);
        assert.equal(Object.keys(S.producers).length,3);
    });
}
