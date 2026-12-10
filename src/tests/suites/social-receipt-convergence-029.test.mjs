/* v0.2.029 — the existing social engine owns resident conversation receipts
 * and all four daily counters. It is NOT a new event engine or a save migrator.
 * A candidate response must never teach an event to the wrong conversation.
 */
export function registerSocialReceiptConvergence029Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,fs,path,SRC}=h;
    let order=9450;
    const test=(name,fn)=>testAt(order++,`v029 precise social receipts: ${name}`,fn);
    const reset=(seed='social-receipts-029',day=3)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:6,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const readers=[
        ['npcStoryVoices',()=>setup.NPCStoryVoices.state()],
        ['npcLivedReactions240',()=>setup.NPCLivedReactions.state()],
        ['npcRumourFollowups242',()=>setup.NPCRumourFollowups.ensure()],
        ['residentEchoes',()=>setup.ResidentEchoes.ensure()]
    ];
    function scene(seed='029-scene') {
        reset(seed,11);
        const adult=setup.NPCState.population().filter(p=>setup.NPCLife.adult(p));
        const [actor,target,outsider]=adult;
        assert(actor&&target&&outsider);
        for(const person of [actor,target,outsider]) {
            person.state=person.state||{};person.state.currentLocation=6;
        }
        setup.WorldState.setClock(10,11,0);
        const event=setup.EventLedger.emit({id:`029:incident:${seed}`,source:'npcAutonomy',
            type:'rationTheft',actorIds:[actor.id,target.id],witnessIds:[actor.id,target.id],
            knownTo:[],locationId:6,day:10,truth:{actorId:actor.id,targetId:target.id,amount:3}});
        const rumour=setup.Rumours.publishFact({id:`social:${event.id}`,source:'npcAutonomy',
            key:'npc.autonomy.rumour.rationTheft',originLocation:6,
            values:{eventId:event.id,claimKind:'rationTheft',actorId:actor.id,targetId:target.id,
                actor:setup.NPCAutonomy.fullName(actor),target:setup.NPCAutonomy.fullName(target)},
            locations:[6]});
        setup.WorldState.setClock(11,11,0);
        return {actor,target,outsider,event,rumour};
    }
    function force(value,fn) {
        const prev=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=prev;}
    }
    test('all four receipts are streams of one version-9 root, with no old sections',()=>{
        const S=reset('029-roots');
        assert.equal(S.VERSION,9);
        assert.equal(S.ensure().version,9);
        for(const [name,get] of readers){
            assert.strictEqual(get(),S.ensure().streams[name],name);
            assert.equal(setup.WorldState.has(name),false,name);
        }
        assert.equal(setup.WorldState.has('npcLeaveConfidences242'),false);
        assert.equal(setup.NPCState.population().length,180);
    });
    test('receipt streams never alias each other or the event ledger',()=>{
        const S=reset('029-alias');
        const streams=readers.map(([,get])=>get());
        assert.equal(new Set(streams).size,streams.length);
        streams[2].attempts['arbitrary:resident']={day:3,count:2};
        assert.equal(streams[0].attempts,undefined);
        assert.equal(streams[1].attempts,undefined);
        assert.equal(streams[3].attempts,undefined);
        assert.equal(S.ensure().streams.npcRumourFollowups242.attempts['arbitrary:resident'].count,2);
    });
    test('a single story-voice day also resets its farewell budget and speakers',()=>{
        reset('029-shared-day');
        const s=setup.NPCStoryVoices.state();
        s.speakers['A']=3;s.count=1;s.leaveOffered['A']=true;s.leaveCount=2;
        assert.strictEqual(s,setup.NPCStoryVoices.state());
        assert.equal(s.leaveCount,2);
        setup.WorldState.setClock(4,7,0);
        assert.strictEqual(s,setup.NPCStoryVoices.state());
        assert.equal(s.day,4);assert.equal(s.count,0);
        assert.equal(JSON.stringify(s.speakers),"{}");assert.equal(s.leaveCount,0);
        assert.equal(JSON.stringify(s.leaveOffered),"{}");
    });
    test('voice and farewell budgets remain independent on one shared day',()=>{
        reset('029-budgets');
        const s=setup.NPCStoryVoices.state();
        s.count=3;
        assert.equal(s.leaveCount,0);
        s.leaveCount=2;
        assert.equal(s.count,3);
        setup.WorldState.setClock(4,7,0);
        assert.equal(setup.NPCStoryVoices.state().count,0);
        assert.equal(setup.NPCStoryVoices.state().leaveCount,0);
    });
    test('all receipt streams survive a JSON save and reload, without event duplication',()=>{
        const S=reset('029-save');
        const initialSerial=setup.EventLedger.ensure().nextSerial;
        for(const [name,get] of readers)get().auditValue=name;
        setup.NPCStoryVoices.state().leaveOffered['test']=true;
        const before=JSON.stringify(S.ensure());
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(JSON.stringify(S.ensure()),before);
        for(const [name,get] of readers)assert.equal(get().auditValue,name);
        assert.equal(setup.NPCStoryVoices.state().leaveOffered.test,true);
        assert.equal(setup.EventLedger.ensure().nextSerial,initialSerial);
    });
    test('reading and resetting receipt counters never creates or teaches facts',()=>{
        reset('029-no-leak');
        const before=setup.EventLedger.ensure().records.length;
        for(const [,get] of readers)get();
        setup.WorldState.setClock(4,7,0);
        for(const [,get] of readers)get();
        assert.equal(setup.EventLedger.ensure().records.length,before);
    });
    test('echoes carry their own 1/day limit and clear last location on next day',()=>{
        reset('029-echo');
        const E=setup.ResidentEchoes, s=E.ensure();
        s.heard=1;s.last={day:3,locationId:6,factId:'test',linked:false};
        assert.equal(E.ensure().heard,1);
        setup.WorldState.setClock(4,7,0);
        assert.strictEqual(E.ensure(),s);
        assert.equal(s.heard,0);assert.equal(s.last,null);assert.equal(s.day,4);
    });
    test('rumour attempt pruning retains recent evidence, deletes only stale overflow',()=>{
        reset('029-prune',50);
        const RF=setup.NPCRumourFollowups, state=RF.ensure();
        for(let i=0;i<161;i++)state.attempts[`stale:${i}`]={day:2,count:1};
        state.attempts['recent']={day:49,count:1};
        RF.ensure();
        assert.equal(Object.hasOwn(state.attempts,'recent'),true);
        assert.equal(Object.hasOwn(state.attempts,'stale:0'),false);
        assert.equal(Object.keys(state.attempts).length,1);
    });
    test('a staged candid rumour reply stays hearsay until displayed',()=>{
        const {target,event,rumour}=scene('029-stage');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=force(0,()=>setup.NPCRumourFollowups.ask(target,event.id));
        assert(result._npcRumour242?.candid);
        assert.equal(setup.EventLedger.findRecord(event.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.ensure().attempts[`${event.id}:${target.id}`],undefined);
    });
    test('a rumour reply shown to a different speaker cannot teach first-hand knowledge',()=>{
        const {target,outsider,event,rumour}=scene('029-rumour-speaker');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=force(0,()=>setup.NPCRumourFollowups.ask(target,event.id));
        assert(result._npcRumour242?.candid);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,outsider),false);
        assert.equal(setup.EventLedger.findRecord(event.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),true);
        assert.equal(setup.EventLedger.findRecord(event.id).perceptions.player.firsthand,true);
    });
    test('a prepared reply with an invented named third party is refused without locking',()=>{
        const {target,outsider,event,rumour}=scene('029-false-other');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=force(0,()=>setup.NPCRumourFollowups.ask(target,event.id));
        const original=result._npcRumour242.otherId;
        result._npcRumour242.otherId=outsider.id;
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),false);
        assert.equal(result._npcRumour242.observed,false);
        assert.equal(setup.EventLedger.findRecord(event.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.ensure().attempts[`${event.id}:${target.id}`],undefined);
        result._npcRumour242.otherId=original;
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),true);
    });
    test('a candid rumour reply is committed once, without minting a new deed',()=>{
        const {target,event,rumour}=scene('029-commit');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=force(0,()=>setup.NPCRumourFollowups.ask(target,event.id));
        const before=setup.EventLedger.ensure().nextSerial;
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),true);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),false);
        assert.equal(setup.EventLedger.ensure().nextSerial,before);
        assert.equal(setup.NPCRumourFollowups.ensure().attempts[`${event.id}:${target.id}`].count,1);
    });
    test('an evasive answer records a single attempt but never a firsthand account',()=>{
        const {target,event,rumour}=scene('029-evasive');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=force(0.999,()=>setup.NPCRumourFollowups.ask(target,event.id));
        assert.equal(result._npcRumour242.candid,false);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text,target),true);
        assert.equal(setup.EventLedger.findRecord(event.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.ensure().attempts[`${event.id}:${target.id}`].count,1);
    });
    test('an adult story voice displayed to another resident does not reveal the deed',()=>{
        const {actor,outsider,event}=scene('029-voice-speaker');
        const result=setup.NPCStoryVoices.decorate(actor,{text:'Conversation'}, {forcedEvent:event});
        assert(result?._npcStoryVoice,'voice was not staged');
        assert.equal(setup.EventLedger.knows(event.id,'player'),false);
        assert.equal(setup.NPCStoryVoices.observeDisplayed(result,result.text,outsider),false);
        assert.equal(setup.EventLedger.knows(event.id,'player'),false);
        assert.equal(setup.NPCStoryVoices.state().count,0);
        assert.equal(setup.NPCStoryVoices.observeDisplayed(result,result.text,actor),true);
        assert.equal(setup.EventLedger.knows(event.id,'player'),true);
        assert.equal(setup.NPCStoryVoices.state().count,1);
    });
    test('a lived memory displayed to an unrelated resident remains unobserved',()=>{
        reset('029-lived-speaker');
        const [speaker,other]=setup.NPCState.population().filter(p=>setup.NPCLife.adult(p));
        const text='A private memory';
        const result={text,_npcLivedReaction:{personId:speaker.id,id:`memory:${speaker.id}:029`,day:2,
            key:'npc.lived.memory.gift',values:{day:2},spoken:text,heard:false}};
        assert.equal(setup.NPCLivedReactions.observeDisplayed(result,text,other),false);
        assert.equal(result._npcLivedReaction.heard,false);
        assert.equal(setup.NPCLivedReactions.state().heard[result._npcLivedReaction.id],undefined);
        assert.equal(setup.NPCLivedReactions.observeDisplayed(result,text,speaker),true);
        assert.equal(result._npcLivedReaction.heard,true);
    });
    test('age-specific producer priorities and source policies remain unchanged',()=>{
        const S=reset('029-policies');
        assert.equal(S.producers.youthLives209.priority,18);
        assert.equal(S.producers.npcSocialAutonomy.priority,23);
        assert.equal(S.policyForSource('npcAutonomy').id,'npcSocialAutonomy');
        assert.equal(S.policyForSource('youth209').id,'youthLives209');
    });
    test('no former standalone receipts or day-clock facades remain in runtime modules',()=>{
        const names=['npcStoryVoices','npcLeaveConfidences242','npcLivedReactions240','npcRumourFollowups242','residentEchoes'];
        const dir=path.join(SRC,'javascript/50-npc');
        for(const name of names) {
            const source=fs.readdirSync(dir).filter(file=>file.endsWith('.js'))
                .map(file=>fs.readFileSync(path.join(dir,file),'utf8')).join('\n');
            assert(!source.includes(`WorldState.section("${name}"`),name);
        }
        assert.equal(Object.hasOwn(setup.NPCStoryVoices,'day'),false);
        assert.equal(Object.hasOwn(setup.NPCLivedReactions,'day'),false);
        assert.equal(Object.hasOwn(setup.NPCRumourFollowups,'day'),false);
        assert.equal(Object.hasOwn(setup.ResidentEchoes,'day'),false);
    });
}
