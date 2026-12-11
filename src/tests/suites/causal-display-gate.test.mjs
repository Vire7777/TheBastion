/* v0.2.030: factual discovery depends on the actual DOM/visible testimony,
 * and a delayed institutional sanction requires a persisted upheld verdict.
 * A preview never consumes the hearing budget or creates a known fact. */
export function registerCausalDisplayGate030Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let number=9500;
    const test=(label,fn)=>testAt(number++,`v030 causal display gate: ${label}`,fn);
    const reset=(tag='030-base',day=2)=>{
        resetExpeditionWorld({day,hour:10,minute:0,locationId:6,bastionMapSeen:true,
            rngState:{version:1,seed:tag,counters:{},persistent:{}}});
        return setup.NPCState.population().filter(p=>setup.NPCLife.adult(p));
    };
    const scene=(tag='030-echo')=>{
        const residents=reset(tag,2),actor=residents[0],target=residents[1],outsider=residents[2];
        assert(actor&&target&&outsider);
        const record=setup.EventLedger.emit({id:`030:${tag}`,source:'npcAutonomy',
            family:'residentRelations',type:'quarrel',actorIds:[actor.id,target.id],
            witnessIds:[actor.id,target.id],knownTo:[],locationId:6,day:2,
            truth:{actorId:actor.id,targetId:target.id}});
        assert(record);
        const rumour=setup.Rumours.publishFact({id:`social:${record.id}`,source:'npcAutonomy',
            day:2,key:'npc.autonomy.rumour.quarrel',locations:[6],originLocation:6,
            durationDays:12,scope:'local',truth:'uncertain',reliability:'rumoured',
            recordPublication:false,values:{actorId:actor.id,targetId:target.id,eventId:record.id,
                actor:setup.NPCAutonomy.fullName(actor),target:setup.NPCAutonomy.fullName(target)}});
        assert(rumour);
        return {actor,target,outsider,record,rumour};
    };
    const prepare=(tag='030-echo',passive=true)=>{
        const e=scene(tag);
        const previous=setup.RNG.unitFrom;
        setup.RNG.unitFrom=()=>0;
        let line;
        try{line=setup.ResidentEchoes.prepare(6,passive);}finally{setup.RNG.unitFrom=previous;}
        assert(line && line.text && line.fact.id===e.rumour.id);
        return {...e,line};
    };
    const connected=line=>({isConnected:true,textContent:line.text});
    const S=()=>setup.SocialFabric;
    test('preparation does not disclose a rumour, name or ledger deed',()=>{
        const {actor,target,record,rumour}=prepare('030-quiet');
        assert.equal(setup.Rumours.knowledge(rumour.id),null);
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
        assert.equal(setup.ResidentEchoes.ensure().heard,0);
        assert.equal(setup.NPC.isNameKnown(target),false);
    });
    test('a detached passage is rejected and remains eligible for a later render',()=>{
        const {line,rumour}=prepare('030-detached');
        assert.equal(setup.ResidentEchoes.commitRendered(line,{isConnected:false,textContent:line.text}),false);
        assert.equal(setup.Rumours.knowledge(rumour.id),null);
        assert.equal(setup.ResidentEchoes.ensure().heard,0);
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
    });
    test('mutated line is rejected even with a connected node',()=>{
        const {line,record}=prepare('030-mutate');
        assert.equal(setup.ResidentEchoes.commitRendered(line,{isConnected:true,textContent:'Not the same line'}),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('location changes after preparation cancel the knowledge commit',()=>{
        const {line,record}=prepare('030-other-district');
        setup.WorldState.setLocationId(9);
        assert.equal(setup.ResidentEchoes.commitRendered(line,connected(line)),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('a day change cancels both the prepared rumour and passive quota',()=>{
        const {line,record}=prepare('030-next-day');
        setup.WorldState.setClock(3,9,0);
        assert.equal(setup.ResidentEchoes.commitRendered(line,connected(line)),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
        assert.equal(setup.ResidentEchoes.ensure().heard,0);
    });
    test('a forged rumour identity cannot teach an unrelated event',()=>{
        const {line,record}=prepare('030-forged');
        line.fact={...line.fact,id:'social:imposter'};
        assert.equal(setup.ResidentEchoes.commitRendered(line,connected(line)),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('an altered translation key cannot be committed',()=>{
        const {line,record}=prepare('030-key');
        line.key='npc.echo.nonexistent';
        assert.equal(setup.ResidentEchoes.commitRendered(line,connected(line)),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('published fact removed after preparation teaches nothing',()=>{
        const {line,record}=prepare('030-expire');
        setup.WorldState.setClock(20,10,0); // the rumour and its discovery window have expired
        line.day=20;
        assert.equal(setup.ResidentEchoes.commitRendered(line,connected(line)),false);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('one rendered ambient rumour teaches hearsay and consumes one slot',()=>{
        const {line,record,rumour}=prepare('030-actual');
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
        assert.equal(setup.Rumours.knowledge(rumour.id).timesHeard,1);
        assert.equal(setup.ResidentEchoes.ensure().heard,1);
        assert(setup.EventLedger.knows(record.id,'player'));
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
    });
    test('rerendering the same excerpt does not double-count or re-teach',()=>{
        const {line,rumour}=prepare('030-repeat');
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
        assert.equal(setup.Rumours.knowledge(rumour.id).timesHeard,1);
        assert.equal(setup.ResidentEchoes.ensure().heard,1);
    });
    test('a committed echo persists over JSON reloading and is not replayed',()=>{
        const {line,rumour}=prepare('030-persist');
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert(setup.ResidentEchoes.current(6));
        assert.equal(setup.ResidentEchoes.passing(6).fact.id,rumour.id);
        assert.equal(setup.ResidentEchoes.ensure().heard,1);
        assert.equal(setup.Rumours.knowledge(rumour.id).timesHeard,1);
    });
    test('voluntary inquiry does not consume the passive daily slot',()=>{
        const {line,rumour}=prepare('030-inquire',false);
        assert(setup.ResidentEchoes.commitRendered(line,connected(line)));
        assert.equal(setup.ResidentEchoes.ensure().heard,0);
        assert.equal(setup.Rumours.knowledge(rumour.id).sources.includes('localInquiry'),true);
    });
    test('without a valid map no ambient discovery is allowed',()=>{
        prepare('030-no-map');
        setup.WorldState.setMapSeen(false);
        assert.equal(setup.ResidentEchoes.prepare(6,true),null);
    });
    test('the participant who answers after several days is still unknown at preview',()=>{
        const {actor,target,record}=scene('030-story');
        setup.WorldState.setClock(11,9,0);
        const continuation=setup.EventLedger.emit({id:'030:later:story',source:'npcAutonomy',
            type:'rankPact',family:'residentRelations',actorIds:[actor.id,target.id],
            knownTo:[],truth:{actorId:actor.id,targetId:target.id,reasonEventId:record.id,reasonDay:2}});
        assert(continuation);
        setup.WorldState.setClock(15,9,0);
        assert.equal(setup.NPCContinuity.memory(actor).id,continuation.id);
        const staged=setup.NPCContinuity.ask(actor,continuation.id);
        assert(staged._npcContinuity030 && staged.text);
        assert(!setup.EventLedger.knows(continuation.id,'player'));
        assert.equal(setup.NPC.isNameKnown(target),false);
    });
    test('a wrong person cannot make the prepared causal account public',()=>{
        const {actor,target,outsider,record}=scene('030-impostor');
        setup.WorldState.setClock(11,9,0);
        const later=setup.EventLedger.emit({id:'030:impostor:later',source:'npcAutonomy',
            type:'rankPact',actorIds:[actor.id,target.id],truth:{actorId:actor.id,targetId:target.id,
                reasonEventId:record.id,reasonDay:2}});
        setup.WorldState.setClock(15,9,0);
        const staged=setup.NPCContinuity.ask(actor,later.id);
        assert.equal(setup.ConversationProviders.observeRendered(outsider,staged,staged.text),0);
        assert(!setup.EventLedger.knows(later.id,'player'));
        assert(!setup.NPC.isNameKnown(target));
    });
    test('mismatched causal text grants no fact or name',()=>{
        const {actor,target,record}=scene('030-false-words');
        setup.WorldState.setClock(11,9,0);
        const later=setup.EventLedger.emit({id:'030:false:later',source:'npcAutonomy',
            type:'rankPact',actorIds:[actor.id,target.id],truth:{actorId:actor.id,targetId:target.id,
                reasonEventId:record.id,reasonDay:2}});
        setup.WorldState.setClock(15,9,0);
        const staged=setup.NPCContinuity.ask(actor,later.id);
        setup.ConversationProviders.observeRendered(actor,staged,'not the line shown');
        assert(!setup.EventLedger.knows(later.id,'player'));
        assert(!setup.NPC.isNameKnown(target));
    });
    test('actual rendered causal speech commits once and survives JSON reload',()=>{
        const {actor,target,record}=scene('030-remember');
        setup.WorldState.setClock(11,9,0);
        const later=setup.EventLedger.emit({id:'030:remember:later',source:'npcAutonomy',
            type:'rankPact',actorIds:[actor.id,target.id],truth:{actorId:actor.id,targetId:target.id,
                reasonEventId:record.id,reasonDay:2}});
        setup.WorldState.setClock(15,9,0);
        const staged=setup.NPCContinuity.ask(actor,later.id);
        assert(setup.ConversationProviders.observeRendered(actor,staged,staged.text)>0);
        assert(setup.EventLedger.knows(later.id,'player'));
        assert(setup.EventLedger.findRecord(later.id).perceptions.player.firsthand);
        assert(setup.NPC.isNameKnown(target));
        assert.equal(setup.ConversationProviders.observeRendered(actor,staged,staged.text),0);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.EventLedger.findRecord(later.id).perceptions.player.sourceId,actor.id);
    });
    test('fabricated upheld verdict cannot schedule a later punishment',()=>{
        const [official,victim]=reset('030-fake-censure');
        assert.equal(setup.NPCContinuity.schedule({kind:'playerSanction',actor:victim,target:official},
            {id:'invented:upheld',truth:{outcome:'upheld'}},2),false);
        assert.equal(setup.NPCContinuity.queue().length,0);
    });
    test('a real dismissed verdict cannot schedule a later punishment',()=>{
        const [official,victim]=reset('030-dismissed');
        const record=setup.EventLedger.emit({id:'030:dismissed',source:'narrativeOpportunities',
            type:'playerReport',actorIds:[official.id,victim.id],
            truth:{referenceId:'case:030',choice:'report',outcome:'dismissed'}});
        assert.equal(setup.NPCContinuity.schedule({kind:'playerSanction',actor:victim,target:official},
            record,2),false);
    });
    test('legitimate upheld verdict schedules one delayed aftermath for real adults',()=>{
        const [official,victim]=reset('030-censure');
        const record=setup.EventLedger.emit({id:'030:upheld',source:'narrativeOpportunities',
            type:'playerReport',actorIds:[official.id,victim.id],
            truth:{referenceId:'case:030',choice:'report',outcome:'upheld'}});
        const pair={kind:'playerSanction',actor:victim,target:official};
        assert(setup.NPCContinuity.schedule(pair,record,2));
        assert(!setup.NPCContinuity.schedule(pair,record,2));
        const entries=setup.NPCContinuity.queue();
        assert.equal(entries.length,1);
        assert(entries[0].dueDay>=11 && entries[0].dueDay<=17);
        assert.equal(entries[0].untilDay,28);
    });
    test('an upheld report about other people cannot sanction this pair',()=>{
        const [official,victim,other]=reset('030-wrong-cast');
        const record=setup.EventLedger.emit({id:'030:othercase',source:'narrativeOpportunities',
            type:'playerReport',actorIds:[official.id,other.id],
            truth:{referenceId:'case:030',choice:'report',outcome:'upheld'}});
        assert(!setup.NPCContinuity.schedule({kind:'playerSanction',actor:victim,target:official},record,2));
    });
    test('a non-report outcome cannot masquerade as a Council judgment',()=>{
        const [official,victim]=reset('030-not-report');
        const record=setup.EventLedger.emit({id:'030:notreport',source:'narrativeOpportunities',
            type:'playerHelp',actorIds:[official.id,victim.id],
            truth:{referenceId:'case:030',choice:'help',outcome:'upheld'}});
        assert(!setup.NPCContinuity.schedule({kind:'playerSanction',actor:victim,target:official},record,2));
    });
    test('a legitimate sealed sanction queue survives serialization and expires',()=>{
        const [official,victim]=reset('030-expire-sanction');
        const record=setup.EventLedger.emit({id:'030:sealed',source:'narrativeOpportunities',
            type:'playerReport',actorIds:[official.id,victim.id],
            truth:{referenceId:'case:030',choice:'report',outcome:'upheld'}});
        assert(setup.NPCContinuity.schedule({kind:'playerSanction',actor:victim,target:official},record,2));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert(setup.NPCContinuity.hasOpenReference(record.id));
        setup.WorldState.setClock(29,8,0);
        setup.NPCContinuity.followUp(29,setup.NPCAutonomy.ensure(),new Set());
        assert(!setup.NPCContinuity.hasOpenReference(record.id));
    });
    test('the same common narrative engine still registers young and adult producers',()=>{
        reset('030-one-engine');
        assert.equal(setup.SocialFabric.policyForSource('npcAutonomy').priority,23);
        assert.equal(setup.SocialFabric.policyForSource('youth209').priority,18);
        assert.equal(setup.NPCState.population().length,180);
        assert.equal(setup.SocialFabric.VERSION,9);
    });
}
