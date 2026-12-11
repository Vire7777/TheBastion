/* Adult and youth social knowledge must use the same post-render conversation
 * boundary. This verifies actual provenance, not just a new wrapper name. */
export function registerSocialObservation023Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld }=h;
    let order=9180;
    const test=(name,fn)=>testAt(order++,`v023 unified observed accounts: ${name}`,fn);
    const init=(seed='social023')=>{
        resetExpeditionWorld({day:2,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.ConversationProviders;
    };
    const adultCase=(seed='social023-adult')=>{
        const providers=init(seed),N=setup.NPCAutonomy;
        const adults=setup.NPCState.population().filter(p=>Number(p.age)>=18&&N.available(p,2));
        const actor=adults[0],other=adults[1];assert(actor&&other);
        // Witness-name knowledge cannot be inherited from a previous test.
        other.knowledge={nameLevel:0,occupationLevel:0,name:false,occupation:false,traits:[]};
        const record=N.perform({actor,target:other,kind:'quarrel'},2);
        assert(record&&!setup.EventLedger.knows(record.id,'player'));
        return {providers,N,actor,other,record};
    };
    test('single reusable renderer dispatch replaces duplicated UI observation paths',()=>{
        const P=init();
        const ids=P.renderedObservers.map(([owner,method])=>`${owner}.${method}`);
        assert.equal(new Set(ids).size,ids.length);
        assert(ids.includes('NPCAutonomy.observeDisplayed'));
        assert(ids.includes('YouthLives.observeDisplayed'));
        assert(ids.includes('NarrativeAftermath.observeDisplayed'));
        assert(ids.includes('SocialFabric.observeDisplayed'));
        assert(ids.indexOf('NPCAutonomy.observeDisplayed')<ids.indexOf('YouthLives.observeDisplayed'));
        assert.equal(typeof P.observeRendered,'function');
        assert(setup.SocialFabric.VERSION>=3);
    });
    test('preparing adult firsthand dialogue cannot reveal its event or other name',()=>{
        const {N,actor,other,record}=adultCase();
        const preview=N.ask(actor,record.id,{preview:true});
        assert(preview.text&&!preview._npcAdultAccount023);
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
        assert.equal(setup.NPC.isNameKnown(other),false);
        const response=N.ask(actor,record.id);
        assert(response._npcAdultAccount023&&!response._npcAdultAccount023.observed);
        assert(response.text.includes(other.firstName),'the speaker must actually SAY the other name');
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
        assert.equal(setup.NPC.isNameKnown(other),false);
    });
    test('wrong rendered text does not publish an adult account',()=>{
        const {providers,N,actor,other,record}=adultCase('social023-mismatch');
        const answer=N.ask(actor,record.id);assert(answer._npcAdultAccount023);
        providers.observeRendered(actor,answer,'another answer entirely');
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
        assert.equal(setup.NPC.isNameKnown(other),false);
        assert.equal(answer._npcAdultAccount023.observed,false);
    });
    test('actual adult DOM answer teaches personal testimony exactly once',()=>{
        const {providers,N,actor,other,record}=adultCase('social023-shown');
        const answer=N.ask(actor,record.id);
        assert(providers.observeRendered(actor,answer,answer.text)>0);
        const perceived=setup.EventLedger.findRecord(record.id).perceptions.player;
        assert.equal(perceived.firsthand,true);
        assert.equal(perceived.sourceId,actor.id);
        assert.equal(perceived.key,answer.key);
        assert.equal(setup.NPC.isNameKnown(other),true);
        assert.equal(providers.observeRendered(actor,answer,answer.text),0);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.sourceId,actor.id);
    });
    test('a result shown under a different resident cannot grant the original account',()=>{
        const {providers,N,actor,record}=adultCase('social023-wrong-viewport');
        const outsider=setup.NPCState.population().find(p=>Number(p.age)>=18
            && !record.actorIds.includes(p.id));assert(outsider);
        const staged=N.ask(actor,record.id);
        providers.observeRendered(outsider,staged,staged.text);
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert.equal(staged._npcAdultAccount023.observed,false);
        providers.observeRendered(actor,staged,staged.text);
        assert(setup.EventLedger.knows(record.id,'player'));
    });
    test('unheard adult rumour stays a rumour until the real speaker is heard',()=>{
        const {providers,N,actor,record}=adultCase('social023-rumour');
        setup.EventLedger.teach(record.id,'player',{firsthand:false,sourceId:'street',
            reliability:'rumoured'});
        const staged=N.ask(actor,record.id);
        assert(staged._npcAdultAccount023);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
        providers.observeRendered(actor,staged,staged.text);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,true);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.sourceId,actor.id);
    });
    test('invented or missing records never reveal persons through the common helper',()=>{
        const {other}=adultCase('social023-no-forgery');
        assert.equal(setup.SocialFabric.publishSpoken({eventId:'not:in:ledger',
            perception:{sourceId:'nobody',firsthand:true},namedIds:[other.id]}),false);
        assert.equal(setup.NPC.isNameKnown(other),false);
    });
    test('an unrelated NPC cannot speak the missing adult event',()=>{
        const {N,actor,record}=adultCase('social023-no-impostor');
        const wrong=setup.NPCState.population().find(p=>Number(p.age)>=18&&p.id!==actor.id
            && !record.actorIds.includes(p.id));assert(wrong);
        const result=N.ask(actor,record.id);
        result._npcAdultAccount023.speakerId=wrong.id;
        assert.equal(N.observeDisplayed(result,result.text),false);
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
    });
    test('youth and adult accounts are displayed through the same renderer',()=>{
        const P=init('social023-youth'),Y=setup.YouthLives;
        const pair=Y.candidates(2)[0];assert(pair);
        const ep=Y.start(pair.a,pair.b,'blame',2);assert(ep);
        const original=Y.roll;Y.roll=()=>0.9;
        try {
            const reply=Y.account(pair.a);
            assert(reply._youth209?.phase==='account');
            assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
            P.observeRendered(pair.a,reply,'not the written answer');
            assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
            P.observeRendered(pair.a,reply,reply.text);
            assert(setup.EventLedger.knows(ep.lastEventId,'player'));
            const perception=setup.EventLedger.findRecord(ep.lastEventId).perceptions.player;
            assert.equal(perception.sourceId,pair.a.id);
            assert.equal(perception.firsthand,true);
            assert.equal(P.observeRendered(pair.a,reply,reply.text),0);
        }finally{Y.roll=original;}
    });
    test('a displayed account remains known after save-state serialization',()=>{
        const {providers,N,actor,record}=adultCase('social023-save');
        const reply=N.ask(actor,record.id);providers.observeRendered(actor,reply,reply.text);
        const retained=JSON.parse(JSON.stringify(State.variables));
        State.variables=retained;
        assert.equal(setup.EventLedger.knows(record.id,'player'),true);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.sourceId,actor.id);
    });
    test('the ordinary event ledger still publishes staged conversation output last',()=>{
        const {providers,N,actor,record}=adultCase('social023-ledger');
        const answer=setup.EventLedger.prepareConversationResult('npc-social-autonomy',actor.id,
            `npcAutonomy:ask:${record.id}`,N.ask(actor,record.id));
        const count=setup.EventLedger.ensure().nextSerial;
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert.equal(setup.EventLedger.ensure().nextSerial,count);
        providers.observeRendered(actor,answer,answer.text);
        assert(setup.EventLedger.knows(record.id,'player'));
        assert(setup.EventLedger.ensure().nextSerial>count);
        const transients=setup.EventLedger.ensure().records.filter(r=>r.source==='conversation');
        assert.equal(transients.at(-1)?.truth.providerId,'npc-social-autonomy');
        const n=transients.length;
        providers.observeRendered(actor,answer,answer.text);
        assert.equal(setup.EventLedger.ensure().records.filter(r=>r.source==='conversation').length,n);
    });
    test('global render dispatch with empty results does not manufacture a conversation',()=>{
        const P=init('social023-empty');
        const before=setup.EventLedger.ensure().nextSerial;
        assert.equal(P.observeRendered(null,null,''),0);
        assert.equal(P.observeRendered(null,{},''),0);
        assert.equal(setup.EventLedger.ensure().nextSerial,before);
    });
}
