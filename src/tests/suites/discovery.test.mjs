/* v242: event-backed discovery, actual DOM knowledge boundary, optional
 * exit confession, complaint admissibility and immutable social RNG. */
export function registerDiscovery242Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,context} = h;
    let order = 6000;
    const test = (name,fn)=>testAt(order++,`v242 discovery: ${name}`,fn);
    function scene(kind='rationTheft') {
        resetExpeditionWorld({day:11,hour:10,minute:0,locationId:6,bastionMapSeen:true,
            rngState:{version:1,seed:'v242-discover',counters:{},persistent:{}}});
        const adults=setup.NPC.ensurePopulation().filter(p=>setup.NPCLife.adult(p));
        const [actor,target]=adults;
        for(const p of [actor,target]) {p.state=p.state || {}; p.state.currentLocation=6;}
        const record=setup.EventLedger.emit({id:`242:${kind}`,source:'npcAutonomy',type:kind,
            actorIds:[actor.id,target.id],witnessIds:[actor.id,target.id],knownTo:[],locationId:6,
            truth:{actorId:actor.id,targetId:target.id,amount:3}});
        const rumour=setup.Rumours.publishFact({id:`social:${record.id}`,
            source:'npcAutonomy',key:`npc.autonomy.rumour.${kind}`, originLocation:6,
            values:{eventId:record.id,claimKind:kind,actorId:actor.id,targetId:target.id,
                actor:setup.NPCAutonomy.fullName(actor),target:setup.NPCAutonomy.fullName(target),amount:3},
            locations:[6]});
        return {actor,target,record,rumour};
    }
    const forceRoll=(value,fn)=>{
        const old=setup.RNG.unitFrom; setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=old;}
    };
    test('the four language variants have nonempty contextual rumour and farewell labels',()=>{
        for(const lang of ['fr','en','es','hu']) for(const key of ['npc.rumour242.ask','npc.rumour242.preface',
            'npc.rumour242.evasive','npc.rumour242.unavailable','npc.leave242.hesitation','npc.opportunity.admissible'])
            assert.equal(typeof setup.translations[lang][key],'string',`${lang} ${key}`);
    });
    test('a mere unpublished or unheard incident never opens a named conversation option',()=>{
        const {actor,target,record}=scene();
        assert.equal(setup.NPCRumourFollowups.available(actor).length,0);
        assert.equal(setup.NPCRumourFollowups.available(target).length,0);
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('a heard theft becomes a specific question to its participants, not an invented quest',()=>{
        const {actor,target,record,rumour}=scene();
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const options=setup.NPCRumourFollowups.available(target);
        assert(options.some(c=>c.id===record.id));
        assert(!setup.NPCRumourFollowups.available(setup.NPC.ensurePopulation().find(p=>p.id!==actor.id && p.id!==target.id)).length);
        const group=setup.ConversationProviders.actionGroups(target,{conversationResult:{},playerLocation:6});
        assert(group.some(g=>(g.actions || []).some(a=>a.id===`npcRumour242:ask:${record.id}`)));
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
    });
    test('a staged reply does not leak before actual display, then is committed once',()=>{
        const {actor,target,record,rumour}=scene();
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=forceRoll(0,()=>setup.NPCRumourFollowups.ask(target,record.id));
        assert(result._npcRumour242 && result._npcRumour242.candid);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,'wrong text'),false);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text),true);
        const view=setup.EventLedger.findRecord(record.id).perceptions.player;
        assert.equal(view.firsthand,true);
        assert.equal(view.evidenceKind,'testimony');
        assert.equal(view.sourceId,target.id);
        assert.equal(setup.NPCRumourFollowups.observeDisplayed(result,result.text),false);
        assert(!setup.NPCRumourFollowups.available(target).some(c=>c.id===record.id));
        assert.equal(setup.EventLedger.ensure().nextSerial > 1,true);
    });
    test('an evasive answer is not treated as first-hand evidence',()=>{
        const {target,record,rumour}=scene();
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const result=forceRoll(0.999,()=>setup.NPCRumourFollowups.ask(target,record.id));
        assert(result._npcRumour242 && !result._npcRumour242.candid);
        assert(setup.NPCRumourFollowups.observeDisplayed(result,result.text));
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand,false);
        assert.equal(setup.NPCRumourFollowups.available(target).length,0,'one question per person per day');
    });
    test('a private or minor incident cannot be questioned via a street rumour',()=>{
        const {actor,target,record,rumour}=scene('privateVisit');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        assert(!setup.NPCRumourFollowups.available(actor).length);
        const child=setup.NPC.ensurePopulation().find(p=>!setup.NPCLife.adult(p));
        if(child) assert(!setup.NPCRumourFollowups.available(child).length);
    });
    test('a pending direct victim statement only becomes evidence after it is displayed',()=>{
        const {actor,target,record,rumour}=scene('wagePressure');
        setup.Rumours.recordKnowledge(rumour,'street','heard');
        const proposal=(()=>{const old=setup.NarrativeOpportunities.roll;
            setup.NarrativeOpportunities.roll=()=>0;
            try {return setup.NarrativeOpportunities.firsthand(record.id,target.id,{staged:true});}
            finally {setup.NarrativeOpportunities.roll=old;}})();
        assert(proposal._npcOpportunityTestimony242);
        assert.equal(setup.NarrativeOpportunities.caseFor(record.id).level,1);
        assert.equal(setup.NarrativeOpportunities.caseFor(record.id).victimCorroborated,false);
        assert(!setup.NarrativeOpportunities.observeTestimony(proposal,'wrong text'));
        assert(setup.NarrativeOpportunities.observeTestimony(proposal,proposal.text));
        assert.equal(setup.NarrativeOpportunities.caseFor(record.id).victimCorroborated,true);
        assert.equal(setup.NarrativeOpportunities.caseFor(record.id).level,2);
        assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.evidenceKind,'testimony');
        assert(!setup.NarrativeOpportunities.observeTestimony(proposal,proposal.text));
    });
    test('a causal history may interrupt leaving without inventing a new social deed',()=>{
        const {actor,target,record}=scene();
        setup.WorldState.setClock(16,10,0);
        const sequel=setup.EventLedger.emit({id:'242:confront',source:'npcAutonomy',
            type:'theftConfrontation',actorIds:[target.id,actor.id],knownTo:[],locationId:6,
            truth:{actorId:target.id,targetId:actor.id,reasonEventId:record.id,reasonDay:11}});
        setup.WorldState.setClock(21,10,0);
        setup.NPC.beginConversation(target);
        const before=setup.EventLedger.ensure().nextSerial;
        const result=forceRoll(0,()=>setup.NPCStoryVoices.beforeLeave(target,{conversationResult:{text:'...'}}));
        assert(result && result._npcStoryVoice);
        assert.equal(result._npcStoryVoice.eventId,sequel.id);
        assert.equal(setup.EventLedger.ensure().nextSerial,before,'preview is not an event');
        assert(!setup.EventLedger.knows(sequel.id,'player'));
        assert.equal(setup.NPCStoryVoices.beforeLeave(target,{conversationResult:{text:'...'}}),null,'same day cannot intercept twice');
        assert(setup.NPCStoryVoices.observeDisplayed(result,result.text));
        assert(setup.EventLedger.knows(sequel.id,'player'));
        const save=JSON.parse(JSON.stringify(State.variables));
        State.variables=save;
        assert.equal(setup.NPCStoryVoices.beforeLeave(target,{conversationResult:{text:'...'}}),null);
    });
    test('the social event generator and five-percent trigger are not changed by listening features',()=>{
        assert.equal(setup.NPCAutonomy.MAX_PER_DAY,3);
        assert.equal(setup.NPCStoryVoices.DAILY_LIMIT,3);
        const source=setup.ContextEvents.tryTrigger ? String(setup.ContextEvents.tryTrigger) : '';
        assert(!source.includes('npc-rumour242'));
        const registrations=setup.ConversationProviders.list().filter(p=>p.id.includes('242'));
        assert(registrations.some(p=>p.id==='npc-rumour-followups-242'));
        assert(registrations.some(p=>p.id==='npc-leave-voices-242'));
    });
}
