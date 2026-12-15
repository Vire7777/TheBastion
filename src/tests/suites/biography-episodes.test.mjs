/* v249: delivered biography fragments, role-aware copy, and renderer-bound
 * knowledge without a new history store. Use actual runtime event records. */
export function registerBiographyEpisodes249Tests(h) {
    const {testAt,assert,setup,State,context,resetExpeditionWorld}=h;
    let index=7200;
    const test=(name,fn)=>testAt(index++,`v249 biographies: ${name}`,fn);
    const reset=(day=20,loc=10)=>{
        resetExpeditionWorld({day,hour:10,minute:0,locationId:loc,bastionMapSeen:true,
            rngState:{version:1,seed:'biography249-tests',counters:{},persistent:{}}});
        State.passage=setup.World.locations[loc].passage;
        setup.WorldState.setLocationId(loc);
        // An adult actually in the district: a conversation needs them here.
        const pop=setup.NPC.ensurePopulation();
        const person=pop.find(p=>setup.NPCLife.adult(p)&&setup.NPC.isVisibleToPlayer(p))||pop.find(p=>setup.NPCLife.adult(p));
        assert(person);
        setup.NPC.beginConversation(person);
        return person;
    };
    const record=(person,id,type='loan',day=15,thread='thread249')=>{
        const event=setup.EventLedger.emit({id:`biography249:${id}`,source:'npcAutonomy',
            family:'residentRelations',threadId:`real:${thread}`,type,actorIds:[person.id],
            witnessIds:[person.id],truth:{actorId:person.id,targetId:'other'}});
        assert(event);event.day=day;
        assert(setup.NPCBiographyCrossings.informed(person,event));
        return event;
    };
    const force=(value,fn)=>{const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=old;}};
    const base=()=>({text:'Ordinary response',_ordinaryTopic247:'wellbeing'});
    test('registers episodes after v248 crossings and translates all six voices',()=>{
        assert(setup.ConversationProviders.list().some(p=>p.id==='npc-biography-episodes-249'));
        for(const lang of ['fr','en','es','hu'])for(let i=0;i<6;i++)
            assert.equal(typeof setup.translations[lang][`story249.bio.episode.${i}`],'string');
    });
    test('a single genuinely lived story is heard in fragments, only when displayed',()=>{
        const p=reset();const first=record(p,'initial','loan',9),second=record(p,'follow-up','repayment',16);
        const intro=force(.01,()=>setup.NPCBiographyEpisodes.decorate(p,base()));
        assert(intro && intro._npcBiography249 && intro._npcBiography248.ids.length===1);
        assert.equal(intro._npcBiography249.recordId,first.id);
        assert(!setup.EventLedger.knows(first.id,'player'));
        assert(!setup.NPCBiographyCrossings.observeDisplayed(intro,'not the text'));
        assert(!setup.NPCBiographyEpisodes.observeDisplayed(intro,'not the text'));
        assert(!setup.EventLedger.knows(first.id,'player'));
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,p,intro,true,10,()=>{});
        const paragraph=root.children.find(node=>node.className==='conversation-opening');
        assert(paragraph && paragraph.textContent===intro.text);
        assert(setup.EventLedger.knows(first.id,'player'));
        assert(!setup.EventLedger.knows(second.id,'player'));
        assert(intro._npcBiography248.observed && intro._npcBiography249.observed);
        assert.equal(setup.NPCBiographyEpisodes.pick(p),null);
        setup.WorldState.setClock(23,10,0);
        const next=force(.01,()=>setup.NPCBiographyEpisodes.decorate(p,base()));
        assert(next && next._npcBiography249.recordId===second.id);
        assert(!setup.EventLedger.knows(second.id,'player'));
        setup.NPCBiographyCrossings.observeDisplayed(next,next.text);
        setup.NPCBiographyEpisodes.observeDisplayed(next,next.text);
        assert(setup.EventLedger.knows(second.id,'player'));
        assert.equal(setup.NPCBiographyEpisodes.observeDisplayed(next,next.text),false);
    });
    test('an unobserved or uninformed fact never becomes a first-person account',()=>{
        const p=reset();
        const fact=setup.EventLedger.emit({id:'biography249:private',source:'npcAutonomy',
            family:'residentRelations',threadId:'private249',type:'wagePressure',
            actorIds:[p.id],witnessIds:[],truth:{actorId:p.id,targetId:'other'}});
        fact.day=14;
        assert.equal(setup.NPCBiographyEpisodes.pick(p),null);
        assert.equal(force(0,()=>setup.NPCBiographyEpisodes.decorate(p,base())),null);
        assert(!setup.EventLedger.knows(fact.id,'player'));
    });
    test('language joins produce complete sentences, not And On day or Et Le jour',()=>{
        const p=reset();record(p,'one','loan',9,'one');record(p,'two','aid',15,'two');
        const old=setup.getLanguage;
        try {
            for(const lang of ['fr','en','es','hu']){
                setup.getLanguage=()=>lang;
                const result=force(0,()=>setup.NPCBiographyCrossings.decorate(p,base()));
                assert(result && result._npcBiography248.ids.length===2);
                assert(!/\b(?:le jour|on day|el día)\s+\d+/iu.test(result.text),'numbers belong in records rather than spontaneous speech');
                assert.deepEqual([setup.EventLedger.findRecord('biography249:one').day,setup.EventLedger.findRecord('biography249:two').day],[9,15]);
                assert(!/\b(?:And On day|Et Le jour|Y El d\u00eda|\u00c9s A \d)/i.test(result.text),`${lang}: ${result.text}`);
                assert(!/\.\s*(?:Et puis|After that,|Y despu\u00e9s)\s+[A-Z\u00c0-\u017f]/.test(result.text));
            }
        }finally{setup.getLanguage=old;}
    });
    test('family and formulation cooldowns persist through a JSON save roundtrip',()=>{
        const p=reset();const e=record(p,'persist','quarrel',12);
        const one=force(0,()=>setup.NPCBiographyEpisodes.decorate(p,base()));
        assert(one);
        setup.NPCBiographyCrossings.observeDisplayed(one,one.text);
        setup.NPCBiographyEpisodes.observeDisplayed(one,one.text);
        const previous=setup.NPCBiographyEpisodes.state().last[p.id];
        assert.equal(previous,20);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.NPCBiographyEpisodes.state().last[p.id],previous);
        assert(setup.NPCBiographyEpisodes.state().heard[`${p.id}:${e.id}`]);
        assert(!setup.NPCBiographyEpisodes.pick(setup.NPCState.personById(p.id)));
        assert(setup.EventLedger.knows(e.id,'player'));
    });
    test('no biography disclosure rolls the public five-percent chance',()=>{
        const p=reset();record(p,'private-ration','rationShare',12);
        const chance=setup.ContextEvents.TRIGGER_CHANCE;
        const old=setup.ContextEvents.checkNow;
        let calls=0;
        try {
            setup.ContextEvents.checkNow=()=>{calls++;};
            const result=force(0,()=>setup.NPCBiographyEpisodes.decorate(p,base()));
            assert(result);
            setup.NPCBiographyCrossings.observeDisplayed(result,result.text);
            setup.NPCBiographyEpisodes.observeDisplayed(result,result.text);
            assert.equal(calls,0);
        }finally{setup.ContextEvents.checkNow=old;}
        assert.equal(chance,5);
    });
    test('ordinary talk follows resident temperament with four-language coverage',()=>{
        const p=reset();
        for(const lang of ['fr','en','es','hu'])
            for(const topic of ['bastion','wellbeing'])
                for(const mood of ['warm','wary','hard'])
                    for(let index=0;index<3;index++)
                        assert.equal(typeof setup.translations[lang][`story249.ordinary.${topic}.${mood}.${index}`],'string');
        const first=force(0,()=>setup.NPCStoryBridge.ordinary(p,base(),'wellbeing',1));
        assert(first._npcStoryBridge247?.kind==='ordinary');
        assert(!setup.NPCStoryBridge.state().told[`${p.id}:wellbeing:${first._npcStoryBridge247.mood}`]);
        assert(!setup.NPCStoryBridge.observeDisplayed(first,'not rendered'));
        assert(setup.NPCStoryBridge.observeDisplayed(first,first.text));
        const second=force(0,()=>setup.NPCStoryBridge.ordinary(p,base(),'wellbeing',1));
        assert.notEqual(first.text,second.text,'the displayed formulation is not recited immediately');
        assert(!second._npcBiography248 && !second._npcBiography249);
        assert.equal(setup.NPCStoryBridge.observeDisplayed(first,first.text),false);
    });
    test('multi-story reflection responds to the lived kind, never asserts a false causal link',()=>{
        const p=reset();const a=record(p,'money','loan',9,'money');const b=record(p,'care','withdrawalCare',14,'care');
        const start=force(0,()=>setup.NPCBiographyCrossings.decorate(p,base()));
        assert(start?._npcBiography248?.ids?.length===2);
        assert(!setup.EventLedger.knows(a.id,'player'));
        const reply=force(0,()=>setup.NPCBiographyEpisodes.decorate(p,start));
        assert(reply && reply._npcBiography249Pair);
        assert(reply.text.includes(setup.t('story249.bio.reflection.recovery')));
        assert.equal(setup.NPCBiographyEpisodes.decorate(p,reply),null,'never append the commentary twice');
        assert(!setup.EventLedger.knows(a.id,'player'));
        assert(setup.NPCBiographyCrossings.observeDisplayed(reply,reply.text));
        assert(setup.EventLedger.knows(a.id,'player') && setup.EventLedger.knows(b.id,'player'));
    });
    test('rumour introductions do not add dangling conjunctions to public text',()=>{
        for(const lang of ['fr','en','es','hu'])for(let index=1;index<=4;index++){
            const intro=setup.translations[lang][`story248.gossip.${index}`];
            assert.equal(typeof intro,'string');
            assert(intro.trim().endsWith(':'),`${lang} ${index}: ${intro}`);
        }
    });
    test('follow-up stays a neutral question when no further firsthand fragment exists',()=>{
        const p=reset();const first=record(p,'known-alone','loan',9,'followup-alone');
        assert.equal(setup.NPCBiographyEpisodes.actionGroups(p).length,0,'no knowledge, no follow-up prompt');
        setup.EventLedger.teach(first.id,'player',{sourceId:p.id,evidenceKind:'testimony'});
        const options=setup.NPCBiographyEpisodes.actionGroups(p).flatMap(group=>group.actions);
        assert.equal(options.length,1,'the existence of a secret sequel must not be exposed by the menu');
        const reply=setup.GameModal.dispatchConversationAction(p,'bio249:follow',{text:'previous'});
        assert(reply && Array.from({length:4},(_,i)=>setup.t(`story249.bio.notNow.${i}`)).includes(reply.text),
            'a neutral answer is drawn from four real localized alternatives');
        assert(!reply._npcBiography248 && !reply._npcBiography249);
    });
    test('a player-initiated follow-up reveals only the next real witnessed episode after display',()=>{
        const p=reset();const first=record(p,'follow-initial','loan',9,'followup-two');
        const second=record(p,'follow-second','repayment',16,'followup-two');
        setup.EventLedger.teach(first.id,'player',{sourceId:p.id,evidenceKind:'testimony'});
        assert.equal(setup.NPCBiographyEpisodes.actionGroups(p)[0].actions[0].id,'bio249:follow');
        const reply=force(0,()=>setup.GameModal.dispatchConversationAction(p,'bio249:follow',{text:'previous'}));
        assert(reply?._npcBiography249?.recordId===second.id);
        assert(!setup.EventLedger.knows(second.id,'player'));
        assert.equal(setup.NPCBiographyEpisodes.observeDisplayed(reply,'unrelated'),false);
        assert(!setup.EventLedger.knows(second.id,'player'));
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,p,reply,true,10,()=>{});
        assert(root.children.find(node=>node.className==='conversation-opening')?.textContent===reply.text);
        assert(setup.EventLedger.knows(second.id,'player'));
        assert.equal(setup.NPCBiographyEpisodes.state().heard[`${p.id}:${second.id}`],20);
        assert(Array.from({length:4},(_,i)=>setup.t(`story249.bio.notNow.${i}`)).includes(
            setup.NPCBiographyEpisodes.resolveFollowup(p,'bio249:follow').text));
        for(const lang of ['fr','en','es','hu'])for(const key of ['followup','notNow'])
            assert.equal(typeof setup.translations[lang][`story249.bio.${key}`],'string');
    });

    test('female narrators agree in French and Spanish on witnessed events',()=>{
        const p=reset();p.sex='female';
        const quarrel=record(p,'female-quarrel','quarrel',12,'female-quarrel');
        const theft=record(p,'female-theft','theftRift',14,'female-theft');
        const old=setup.getLanguage;
        try{
            setup.getLanguage=()=> 'fr';
            assert(setup.NPCBiographyCrossings.describe(p,{record:quarrel,kind:'relations'}).includes('disputée'));
            setup.getLanguage=()=> 'es';
            assert(setup.NPCBiographyCrossings.describe(p,{record:theft,kind:'theft'}).includes('implicada'));
        }finally{setup.getLanguage=old;}
    });
    test('identical acts in separate threads are not mechanically juxtaposed as a false crossing',()=>{
        const p=reset();record(p,'same-a','rationShare',9,'same-a');record(p,'same-b','rationShare',16,'same-b');
        assert.equal(setup.NPCBiographyCrossings.stories(p).length,2);
        assert.equal(setup.NPCBiographyCrossings.pick(p),null);
    });

}
