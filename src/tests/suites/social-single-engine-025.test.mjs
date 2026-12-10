/* v0.2.025 — one social state, one scheduler, one rumour writer and one
 * validated spoken-account writer. Policy differences concern content only. */
export function registerSocialSingleEngine025Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let order=9235;
    const test=(name,fn)=>testAt(order++,`v025 single social engine: ${name}`,fn);
    const reset=(seed='social025',day=2)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const adultCase=(seed='social025-adult')=>{
        const S=reset(seed),N=setup.NPCAutonomy;
        const adult=setup.NPCState.population().filter(p=>Number(p.age)>=18);
        const actor=adult[0],target=adult[1];
        assert(actor&&target);
        const record=N.perform({actor,target,kind:'quarrel'},2);
        assert(record);
        return {S,N,actor,target,record,candidate:{source:'npcAutonomy',key:'npc.autonomy.rumour.quarrel',
            values:{eventId:record.id,actorId:actor.id,targetId:target.id,
                actor:N.fullName(actor),target:N.fullName(target)}}};
    };
    const youthCase=(seed='social025-youth')=>{
        const S=reset(seed),Y=setup.YouthLives,pair=Y.candidates(2)[0];
        assert(pair);
        const ep=Y.start(pair.a,pair.b,'blame',2);
        assert(ep);
        return {S,Y,actor:pair.a,target:pair.b,ep,record:setup.EventLedger.findRecord(ep.lastEventId),
            candidate:{source:'youth209',key:'youth209.rumour.blame',values:{
                eventId:ep.lastEventId,actorId:pair.a.id,targetId:pair.b.id,
                actor:Y.name(pair.a),target:Y.name(pair.b)}}};
    };
    test('one persistent social root contains both age policies and no legacy roots',()=>{
        const S=reset(),N=setup.NPCAutonomy,Y=setup.YouthLives;
        assert.equal(S.VERSION,9);
        const adult=N.ensure(),young=Y.state();
        const streams=S.ensure().streams;
        assert.strictEqual(streams.npcSocialAutonomy,adult);
        assert.strictEqual(streams.youthLives209,young);
        assert.deepEqual(Object.keys(streams).sort(),['npcSocialAutonomy','youthLives209']);
        // The third policy remains lazily initialized, not materialized by reading another stream.
        assert(setup.SocialFabric.producers.residentGenerations061);
        assert.equal(setup.WorldState.has('npcAutonomy'),false);
        assert.equal(setup.WorldState.has('youthLives209'),false);
        assert.equal(setup.NPCState.population().length,180);
    });
    test('old standalone save roots are discarded, not migrated during development',()=>{
        const S=reset('social025-migrate');
        setup.WorldState.set('npcAutonomy',{lastDay:13,recentKinds:[{kind:'loan',day:12}]});
        setup.WorldState.set('youthLives209',{lastDay:12,episodes:[{id:'example'}]});
        const adult=setup.NPCAutonomy.ensure(),young=setup.YouthLives.state();
        assert.notEqual(adult.lastDay,13);
        assert.equal(adult.recentKinds.length,0);
        assert.equal(young.episodes.length,0);
        assert.equal(setup.WorldState.has('npcAutonomy'),false);
        assert.equal(setup.WorldState.has('youthLives209'),false);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.NPCAutonomy.ensure().lastDay,0);
        assert.equal(setup.YouthLives.state().episodes.length,0);
        assert.equal(S.ensure().version,9);
    });
    test('stale legacy save copies never replace the authoritative merged state',()=>{
        const S=reset('social025-stale');
        setup.NPCAutonomy.ensure().lastDay=9;
        setup.WorldState.set('npcAutonomy',{lastDay:100,recentPairs:[],recentKinds:[]});
        assert.equal(setup.NPCAutonomy.ensure().lastDay,9);
        assert.equal(setup.WorldState.has('npcAutonomy'),false);
        assert.equal(S.ensure().streams.npcSocialAutonomy.lastDay,9);
    });
    test('a single engine runs both age policies through the historical ordered hooks',()=>{
        const S=reset('social025-hooks');
        const hooks=setup.WorldTimeHooks.list();
        assert.deepEqual(Object.keys(S.producers).sort(),['npcSocialAutonomy','residentGenerations061','youthLives209']);
        const young=hooks.find(x=>x.id==='youthLives209');
        const adult=hooks.find(x=>x.id==='npcSocialAutonomy');
        assert(young&&adult);
        assert.equal(young.priority,18);
        assert.equal(adult.priority,23);
        assert(hooks.findIndex(x=>x.id==='npcSocialAutonomy')<hooks.findIndex(x=>x.id==='npcNarrativeOpportunities'));
        const original=S.runProducer,seen=[];
        try {
            S.runProducer=id=>{seen.push(id);return 0;};
            young.callback(1440);adult.callback(1440);
        } finally {S.runProducer=original;}
        assert.deepEqual(seen,['youthLives209','npcSocialAutonomy']);
    });
    test('common gate preserves the youth-first and adult-skip-first policy',()=>{
        const S=reset('social025-first'),N=setup.NPCAutonomy,Y=setup.YouthLives;
        const yp=S.producers.youthLives209,ap=S.producers.npcSocialAutonomy;
        const origY=yp.onDay,origA=ap.onDay,seen=[];
        try {
            yp.onDay=day=>{seen.push(`young${day}`);return 1;};
            ap.onDay=day=>{seen.push(`adult${day}`);return 2;};
            assert.equal(setup.SocialFabric.runProducer("youthLives209"),1);
            assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"),0);
            assert.equal(setup.SocialFabric.runProducer("youthLives209"),0);
            assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"),0);
            setup.WorldState.setClock(3,8,0);
            assert.equal(setup.SocialFabric.runProducer("youthLives209"),1);
            assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"),2);
            assert.deepEqual(seen,['young2','young3','adult3']);
        } finally {yp.onDay=origY;ap.onDay=origA;}
    });
    test('common gate refuses to generate either kind before the Bastion map',()=>{
        const S=reset('social025-map');
        setup.WorldState.set('bastionMapSeen',false);
        assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"),0);
        assert.equal(setup.SocialFabric.runProducer("youthLives209"),0);
        assert.equal(S.ensure().streams.npcSocialAutonomy,undefined);
        assert.equal(S.ensure().streams.youthLives209,undefined);
    });
    test('registering another age policy under an existing id is rejected',()=>{
        const S=reset('social025-duplicate'),before=setup.WorldTimeHooks.list().length;
        assert.throws(()=>S.registerProducer('npcSocialAutonomy',23,{getState:()=>({}),onDay:()=>1}),/Invalid\/duplicate/);
        assert.equal(setup.WorldTimeHooks.list().length,before);
    });
    test('shared rumour handler declines false sources without creating a belief',()=>{
        const {S,actor,target,record,candidate}=adultCase('social025-false');
        const before=setup.EventLedger.ensure().nextSerial;
        assert.equal(S.hearRumour({...candidate,source:'youth209'}),false);
        assert.equal(S.hearRumour({...candidate,values:{...candidate.values,eventId:'not-real'}}),false);
        assert.equal(S.hearRumour({...candidate,values:{...candidate.values,targetId:actor.id}}),false);
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
        assert.equal(setup.EventLedger.ensure().nextSerial,before);
    });
    test('an anonymous social rumour teaches uncertainty but does not reveal either name',()=>{
        const {S,actor,target,record,candidate}=adultCase('social025-anonymous');
        actor.knowledge={nameLevel:0,occupationLevel:0,name:false,occupation:false,traits:[]};
        target.knowledge={nameLevel:0,occupationLevel:0,name:false,occupation:false,traits:[]};
        assert(S.hearRumour({...candidate,values:{...candidate.values,actor:'a worker',target:'someone'}}));
        assert.equal(setup.EventLedger.knows(record.id,'player'),true);
        assert.equal(setup.NPC.isNameKnown(actor),false);
        assert.equal(setup.NPC.isNameKnown(target),false);
    });
    test('the adult rumour route keeps hearsay and only names real involved adults',()=>{
        const {S,record,actor,target,candidate}=adultCase('social025-adult-hear');
        target.knowledge={nameLevel:0,occupationLevel:0,name:false,occupation:false,traits:[]};
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert(S.hearRumour(candidate));
        assert(setup.EventLedger.knows(record.id,'player'));
        const perception=setup.EventLedger.findRecord(record.id).perceptions.player;
        assert.equal(perception.firsthand,false);
        assert.equal(perception.level,1);
        assert.equal(perception.reliability,'rumoured');
        assert.equal(setup.NPC.isFullNameKnown(target),true);
        assert(setup.NPCLife.adult(actor));
    });
    test('the young rumour route uses the same writer but keeps its own perception format',()=>{
        const {S,record,actor,target,candidate}=youthCase('social025-young-hear');
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert(S.hearRumour(candidate));
        const perception=setup.EventLedger.findRecord(record.id).perceptions.player;
        assert.equal(perception.firsthand,false);
        assert.equal(perception.reliability,'rumoured');
        assert.equal(perception.sourceId,'street');
        assert.equal(setup.NPC.isFullNameKnown(actor),true);
        assert.equal(setup.NPC.isFullNameKnown(target),true);
    });
    test('only the real street listening entry point teaches a social event',()=>{
        const {S,record,candidate}=adultCase('social025-street');
        const rumour=setup.Rumours.publishFact({...candidate,id:`social:${record.id}`,day:2,
            recordPublication:false,topics:['social'],importance:4});
        assert(rumour);
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert(!setup.EventLedger.has(`rumour:${rumour.id}`));
        setup.Rumours.recordKnowledge(rumour,'street','street');
        assert(setup.EventLedger.knows(record.id,'player'));
        assert(setup.EventLedger.knows(`rumour:${rumour.id}`,'player'));
    });
    test('a young street whisper does not become direct knowledge until listened to',()=>{
        const {record,candidate}=youthCase('social025-street-young');
        const rumour=setup.Rumours.publishFact({...candidate,id:'youth209:demo:street',day:2,
            recordPublication:false,importance:4});
        assert(!setup.EventLedger.knows(record.id,'player'));
        setup.Rumours.recordKnowledge(rumour,'street','street');
        assert(setup.EventLedger.knows(record.id,'player'));
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
    });
    test('shared spoken boundary rejects a wrong rendered line and wrong speaker',()=>{
        const {S,N,record,actor,target}=adultCase('social025-render');
        const answer=N.ask(actor,record.id);
        assert(answer._npcAdultAccount023);
        assert.equal(S.observeAccount({result:answer,visibleText:'missing',renderedPerson:actor,
            meta:answer._npcAdultAccount023,source:'npcAutonomy',speakerId:actor.id,
            otherId:target.id,eventId:record.id,perception:{sourceId:actor.id}}),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert.equal(setup.ConversationProviders.observeRendered(target,answer,answer.text),0);
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert(setup.ConversationProviders.observeRendered(actor,answer,answer.text)>0);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,true);
    });
    test('the common spoken boundary validates younger speakers too',()=>{
        const {Y,record,actor,target}=youthCase('social025-young-words');
        const old=Y.roll;Y.roll=()=>.8;
        try {
            const answer=Y.account(target);
            assert(answer._youth209?.phase==='account');
            assert(!setup.EventLedger.knows(record.id,'player'));
            assert.equal(setup.ConversationProviders.observeRendered(actor,answer,answer.text),0);
            assert(!setup.EventLedger.knows(record.id,'player'));
            assert(setup.ConversationProviders.observeRendered(target,answer,answer.text)>0);
            assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,true);
        } finally {Y.roll=old;}
    });
    test('a young survivor can tell of a real Burner removal, not a false witness',()=>{
        const {Y,actor,target,ep}=youthCase('social025-taken');
        actor.alive=false;
        actor.disappearance={by:'burners'};
        const result=Y.advanceEpisode(ep,ep.nextDay);
        assert(result);
        assert.equal(ep.status,'interrupted');
        const record=setup.EventLedger.findRecord(ep.lastEventId);
        assert(record);
        assert.deepEqual([...record.actorIds],[target.id]);
        const original=Y.roll;Y.roll=()=>.8;
        try {
            const first=Y.account(target);
            assert.equal(first._youth209?.eventId,`${ep.id}:begin`,
                'a survivor first reconstructs the real earlier incident');
            assert(setup.ConversationProviders.observeRendered(target,first,first.text)>0);
            assert(!setup.EventLedger.knows(record.id,'player'));
            setup.WorldState.setDay(ep.nextDay+1);
            const response=Y.account(target);
            assert.equal(response._youth209?.eventId,record.id);
            assert(setup.ConversationProviders.observeRendered(target,response,response.text)>0);
            assert(setup.EventLedger.knows(record.id,'player'));
            assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.sourceId,target.id);
        } finally {Y.roll=original;}
    });
    test('both policy states and EventLedger knowledge survive a save clone',()=>{
        const {S,Y,candidate:youngRum,record:youngRecord}=youthCase('social025-reload');
        const N=setup.NPCAutonomy;
        const adults=setup.NPCState.population().filter(p=>N.available(p,2));
        const actor=adults[0],target=adults[1];
        const record=N.perform({actor,target,kind:'quarrel'},2);
        assert(record);
        const adultRum={source:'npcAutonomy',key:'npc.autonomy.rumour.quarrel',values:{
            eventId:record.id,actorId:actor.id,targetId:target.id,
            actor:N.fullName(actor),target:N.fullName(target)}};
        assert(S.hearRumour(adultRum));
        assert(S.hearRumour(youngRum));
        const adult=N.ensure(),young=Y.state();
        adult.lastDay=13;young.lastDay=12;
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(S.ensure().streams.npcSocialAutonomy.lastDay,13);
        assert.equal(S.ensure().streams.youthLives209.lastDay,12);
        assert.strictEqual(N.ensure(),S.ensure().streams.npcSocialAutonomy);
        assert.strictEqual(Y.state(),S.ensure().streams.youthLives209);
        assert.equal(setup.EventLedger.knows(record.id,'player'),true);
        assert.equal(setup.EventLedger.knows(youngRecord.id,'player'),true);
        assert.equal(setup.WorldState.has('npcAutonomy'),false);
        assert.equal(setup.WorldState.has('youthLives209'),false);
    });
    test('legacy methods and second knowledge writers have actually been removed',()=>{
        const S=reset('social025-no-duplicate');
        assert.equal(typeof setup.NPCAutonomy.hearRumour,'undefined');
        assert.equal(typeof setup.YouthLives.hearRumour,'undefined');
        assert.equal(typeof setup.NPCAutonomy.dayWork,'function');
        assert.equal(typeof setup.YouthLives.dayWork,'function');
        assert.equal(typeof S.hearRumour,'function');
        assert.equal(typeof S.runProducer,'function');
    });
}
