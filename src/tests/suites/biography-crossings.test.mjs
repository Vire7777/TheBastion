/* Cross-story continuity, actual rendering boundary, single-action safety and
 * physical object alternatives.  World facts never materialise in preview. */
export function registerBiographyCrossings248Tests(h) {
    const {testAt,assert,setup,State,context,resetExpeditionWorld}=h;
    let serial=7010;
    const test=(title,fn)=>testAt(serial++,`v248 biography / continuity: ${title}`,fn);
    const reset=(day=20,locationId=10)=>{
        resetExpeditionWorld({day,hour:10,minute:0,locationId,bastionMapSeen:true,
            rngState:{version:1,seed:'biography248-tests',counters:{},persistent:{}}});
        State.passage=setup.World.locations[locationId].passage;
        setup.WorldState.setLocationId(locationId);
        return setup.NPC.ensurePopulation();
    };
    function actor(){const p=reset().find(x=>setup.NPCLife.adult(x));assert(p);return p;}
    function event(person,suffix,type,day=20,known=true){
        const item=setup.EventLedger.emit({id:`biography248:${suffix}`,source:'npcAutonomy',
            family:'residentRelations',threadId:`npc-pair:248:${suffix}`,type,
            actorIds:[person.id],witnessIds:known?[person.id]:[],
            truth:{actorId:person.id,targetId:'npc_else',amount:3}});
        assert(item);item.day=day;return item;
    }
    const force=(value,fn)=>{const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=old;}};
    test('biography provider and localized dates are registered in four languages',()=>{
        assert(setup.ConversationProviders.list().some(p=>p.id==='npc-biography-crossings-248'));
        for(const lang of ['fr','en','es','hu']) {
            for(const key of ['story248.bio.bridge.0','story248.bio.day',
                'story248.bio.event.wagePressure.target','story248.bio.event.withdrawalCare.target'])
                assert.equal(typeof setup.translations[lang][key],'string',`${lang} ${key}`);
        }
    });
    test('two lived distinct threads may be joined, but no testimony leaks on preview',()=>{
        const p=actor();const e1=event(p,'wages','wagePressure',12),e2=event(p,'care','withdrawalCare',19);
        setup.NPC.beginConversation(p);
        const groups=setup.NPCBiographyCrossings.stories(p);
        assert.equal(groups.length,2);assert(!setup.EventLedger.knows(e1.id,'player'));
        const result=force(0,()=>setup.NPCBiographyCrossings.decorate(p,{text:'ordinary',_ordinaryTopic247:'bastion'}));
        assert(result && result._npcBiography248 && result.text.length>70);
        assert.deepEqual([e1.day,e2.day],[12,19],'original ledger chronology remains exact');
        assert(!/\b(?:le jour|on day|el día)\s+\d+/iu.test(result.text),'the speaker describes events, not ledger day numbers');
        assert.equal(setup.EventLedger.knows(e1.id,'player'),false);
        assert.equal(setup.NPCBiographyCrossings.observeDisplayed(result,'not what rendered'),false);
        assert.equal(setup.NPCBiographyCrossings.observeDisplayed(result,result.text),true);
        assert(setup.EventLedger.knows(e1.id,'player') && setup.EventLedger.knows(e2.id,'player'));
        assert.equal(setup.EventLedger.findRecord(e2.id).perceptions.player.evidenceKind,'testimony');
        assert.equal(setup.NPCBiographyCrossings.observeDisplayed(result,result.text),false);
        assert.equal(setup.NPCBiographyCrossings.pick(p),null,'do not recite the same combined biography today');
    });
    test('one known thread or an unwitnessed private event never creates a crossing',()=>{
        const p=actor();event(p,'one','quarrel');event(p,'private','wagePressure',20,false);
        assert.equal(setup.NPCBiographyCrossings.stories(p).length,1);
        setup.NPC.beginConversation(p);
        assert.equal(force(0,()=>setup.NPCBiographyCrossings.decorate(p,{text:'generic',_ordinaryTopic247:'wellbeing'})),null);
    });
    test('a resident can legitimately link a documented lost toy and an unrelated deed',()=>{
        const p=actor();event(p,'real-help','aid',15);
        const item={id:`plush:${p.id}`,kind:'lostPlush',motherId:p.id,childId:'npc_other',
            createdDay:10,holder:{type:'ground',locationKey:'workshops'},contents:{tokens:4},history:[]};
        setup.StoryObjects.ensure().instances[item.id]=item;
        const other=setup.EventLedger.emit({id:'biography248:toy',source:'population',family:'lostBelonging',
            type:'plushLost',threadId:`lost-belonging:${item.id}`,actorIds:[p.id],witnessIds:[p.id],
            truth:{itemId:item.id,motherId:p.id}});
        assert(other);other.day=11;
        assert.equal(setup.NPCBiographyCrossings.stories(p).length,2);
        setup.NPC.beginConversation(p);
        const answer=force(0,()=>setup.NPCBiographyCrossings.decorate(p,{text:'ordinary',_ordinaryTopic247:'wellbeing'}));
        assert(answer && answer.text.length>60);
        assert(!answer.text.includes('parce que'),'do not create a false causal link between unrelated histories');
    });
    test('ordinary gossip answers do not append the old repetitive job sermon',()=>{
        const p=actor();setup.NPC.beginConversation(p);
        const original={text:'Rendez-vous utile. Le travail achète de la nourriture.',_ordinaryTopic247:'bastion'};
        const reply=force(0.99,()=>setup.NPCStoryBridge.decorate(p,original,{playerLocation:10}));
        assert(reply && reply.text && !reply.text.includes('Rendez-vous utile.'));
        assert(reply._npcStoryBridge247?.kind==='ordinary','neutral fallback is a rendered voice, not a rumour');
    });
    test('social echoes allow a genuine ten-day-old conflict when adults are together in another public place',()=>{
        const people=reset(20,10).filter(p=>setup.NPCLife.adult(p));const [a,b]=people;
        for(const person of [a,b]){person.alive=true;person.state.currentLocation=10;}
        const source=setup.EventLedger.emit({id:'biography248:echo',source:'npcAutonomy',
            family:'residentRelations',type:'quarrel',actorIds:[a.id,b.id],witnessIds:[a.id,b.id],
            locationId:8,truth:{actorId:a.id,targetId:b.id}});
        source.day=12;
        assert(setup.PublicSocial.candidates({locationId:10}).some(x=>x.id===source.id));
        source.day=7;
        assert(!setup.PublicSocial.candidates({locationId:10}).some(x=>x.id===source.id));
    });
    test('a queued public event must not open over a visible modal',()=>{
        reset();const st=setup.ContextEvents.ensure();st.pendingEvent={instanceId:'biography248:pending',eventId:'missing'};
        const initial=setup.ContextEvents.hasAnyModal248;
        try{setup.ContextEvents.hasAnyModal248=()=>true;
            assert.equal(setup.ContextEvents.openPending(),false);
            assert(st.pendingEvent,'deferred event remains queued until modal is closed');
        }finally{setup.ContextEvents.hasAnyModal248=initial;}
    });
    test('closing a result modal resumes a previously selected event without rolling again',()=>{
        reset();const st=setup.ContextEvents.ensure();
        st.pendingEvent={instanceId:'biography248:pending-close',eventId:'missing'};
        st.deferredActions247.push({key:'later',source:'work',locationId:10,elapsedMinutes:30,completed:true});
        const originalOpen=setup.ContextEvents.openPending;
        const originalModal=setup.ContextEvents.hasAnyModal248;
        const originalBlocking=setup.ContextEvents.hasBlockingModal;
        const oldScheduled=setup.ContextEvents._scheduled;
        const originalTimer=context.setTimeout;
        let called=0;
        try{
            setup.ContextEvents._scheduled=false;
            setup.ContextEvents.hasAnyModal248=()=>false;
            setup.ContextEvents.hasBlockingModal=()=>false;
            setup.ContextEvents.openPending=()=>{called++;st.pendingEvent=null;return true;};
            // Run only the dispatch callback inline for this order invariant.
            // An older test may leave a real timer queued; mixing two worlds'
            // timers was the source of the intermittent failure under load.
            context.setTimeout=callback=>{callback();return 0;};
            setup.ContextEvents.flushDeferred247();
            assert.equal(called,1);
            assert.equal(st.deferredActions247.length,1,'later actions do not overtake an already selected event');
        }finally{
            setup.ContextEvents.openPending=originalOpen;
            setup.ContextEvents.hasAnyModal248=originalModal;
            setup.ContextEvents.hasBlockingModal=originalBlocking;
            setup.ContextEvents._scheduled=oldScheduled;
            context.setTimeout=originalTimer;
        }
    });
    test('district buttons suppress a second click on the same completed timed action',()=>{
        reset();const root=context.document.createElement('div');
        const oldCreate=context.document.createElement,oldModal=setup.GameModal.guardTransition;
        let click=null,count=0;
        try {
            context.document.createElement=(tag)=>{
                const el=oldCreate(tag);if(tag==='button')el.addEventListener=(type,fn)=>{if(type==='click')click=fn;};
                return el;
            };
            setup.GameModal.guardTransition=()=>{};
            const b=setup.DistrictUI.addButton(root,'Timed action',()=>{
                count++;State.variables.minute+=30;
            });
            assert(click);click({});click({});
            assert.equal(count,1);assert.equal(b.disabled,true);
        }finally{context.document.createElement=oldCreate;setup.GameModal.guardTransition=oldModal;
            setup.DistrictUI._timedActionUntil248=0;}
    });
    test('notebook can be mislaid by a gang and still has one physical holder',()=>{
        const adults=reset().filter(x=>setup.NPCLife.adult(x));
        const item=setup.DebtNotebook.seed(adults.slice(0,3));assert(item);
        item.createdDay=1;
        const moved=force(0,()=>setup.DebtNotebook.onDay248(20));
        assert.equal(moved,true);
        assert.equal(item.holder.type,'ground');assert.equal(item.holder.locationKey,'lower');
        assert.equal(setup.StoryObjects.objects().filter(x=>x.id===item.id).length,1);
    });
    test('public five-percent trigger and the separate discovery stream remain distinct',()=>{
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE,5);
        assert(String(setup.ContextEvents.checkNow).includes('context-event-trigger'));
        assert(String(setup.StoryObjects.noticeAt248).includes('story248:notice:'));
    });
}
