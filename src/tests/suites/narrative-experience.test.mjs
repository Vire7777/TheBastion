/* v054: one accessible listening question, no previewed secrets, factual
 * eyewitness accounts only, exactly-once post-render learning, four locales. */
export function registerNarrativeExperience054Tests(h) {
    const {testAt,assert,setup,State,context,resetExpeditionWorld}=h;
    let index=21400;
    const test=(label,fn)=>testAt(index++,`v054 narrative experience: ${label}`,fn);
    const reset=(day=20)=>{
        resetExpeditionWorld({day,hour:10,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed:'narrative-054',counters:{},persistent:{}}});
        State.passage=setup.World.locations[10].passage;
        // An adult actually in the district: a conversation needs them here.
        const pop=setup.NPC.ensurePopulation();
        const p=pop.find(p=>p&&p.alive&&setup.NPCLife.adult(p)&&setup.NPC.isVisibleToPlayer(p))
            ||pop.find(p=>p&&p.alive&&setup.NPCLife.adult(p));
        assert(p);setup.NPC.beginConversation(p);return p;
    };
    const event=(p,id='first',type='loan',day=11,thread='lived')=>{
        const e=setup.EventLedger.emit({id:`narrative054:${id}`,source:'npcAutonomy',
            family:'residentRelations',threadId:`thread054:${thread}`,type,
            actorIds:[p.id],witnessIds:[p.id],truth:{actorId:p.id,targetId:'other'}});
        assert(e);e.day=day;assert(setup.NPCBiographyCrossings.informed(p,e));return e;
    };
    const force=(value,fn)=>{const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=old;}};
    const asked=p=>setup.ConversationProviders.actionGroups(p,{}).flatMap(x=>x.actions||[])
        .some(x=>x.id==='bio254:listen');
    test('public menu action is independent of whether a resident has an unspoken secret',()=>{
        const p=reset(),q=setup.NPC.ensurePopulation().find(x=>x.id!==p.id&&x.alive);
        assert(q);assert(asked(p));assert(asked(q));event(p);
        assert(asked(p));assert(asked(q));
        assert.equal(setup.ConversationProviders.list().filter(x=>x.id==='npc-biography-invitation-054').length,1);
    });
    test('all four translations provide adult and youth invitations and three response moods',()=>{
        reset();for(const lang of ['fr','en','es','hu']){
            for(const key of ['ask','askYoung','unavailable','alreadyAsked','alreadyAskedYoung'])
                assert.equal(typeof setup.translations[lang][`story254.listen.${key}`],'string');
            for(const mood of ['warm','wary','hard'])for(let i=0;i<3;i++)
                assert.equal(typeof setup.translations[lang][`story254.listen.noAccount.${mood}.${i}`],'string');
            for(const mood of ['warm','wary','hard'])for(let i=0;i<3;i++)
                assert.equal(typeof setup.translations[lang][`story254.listen.noAccountYoung.${mood}.${i}`],'string');
            for(let i=0;i<6;i++)assert(setup.translations[lang][`story249.bio.episode.${i}`]);
        }
    });
    test('asking an informed adult does not teach a record before DOM rendering',()=>{
        const p=reset(),e=event(p);assert(!setup.EventLedger.knows(e.id,'player'));
        const result=force(0,()=>setup.GameModal.dispatchConversationAction(p,'bio254:listen',{text:'old'}));
        assert(result && result._npcBiography248?.ids?.[0]===e.id);
        assert(!setup.EventLedger.knows(e.id,'player'));
        assert.equal(setup.ConversationProviders.observeRendered(p,result,'wrong text'),0);
        assert(!setup.EventLedger.knows(e.id,'player'));
        const beforeCount=setup.EventLedger.ensure().records.filter(x=>x.source==='conversation').length;
        assert.equal(result.recordConversation,false);
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,p,result,true,10,()=>{});
        assert(root.children.find(x=>x.className==='conversation-opening')?.textContent===result.text);
        assert(setup.EventLedger.knows(e.id,'player'));
        assert.equal(setup.EventLedger.ensure().records.filter(x=>x.source==='conversation').length,beforeCount);
        assert(result._npcBiography248.observed && result._npcBiography249.observed);
        assert.equal(setup.ConversationProviders.observeRendered(p,result,result.text),0);
    });
    test('a refusal does not invent a second narrative event or observed story',()=>{
        const p=reset();event(p);
        const original=setup.EventLedger.ensure().records.length;
        const reply=force(.99,()=>setup.GameModal.dispatchConversationAction(p,'bio254:listen',{}));
        assert.equal(reply.recordConversation,false);
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,p,reply,true,10,()=>{});
        assert.equal(setup.EventLedger.ensure().records.length,original);
        assert(!setup.EventLedger.knows('narrative054:first','player'));
    });
    test('question is allowed once daily; attempted listening survives a JSON save/load',()=>{
        const p=reset();assert(asked(p));
        const text=force(0,()=>setup.GameModal.dispatchConversationAction(p,'bio254:listen',{}));
        assert(text && typeof text.text==='string');assert(!asked(p));
        const again=setup.GameModal.dispatchConversationAction(p,'bio254:listen',{});
        assert.equal(again.text,setup.t('story254.listen.alreadyAsked'));
        const id=p.id;State.variables=JSON.parse(JSON.stringify(State.variables));
        const reloaded=setup.NPCState.personById(id);
        assert(!asked(reloaded));
        setup.WorldState.setClock(21,10,0);assert(asked(reloaded));
    });
    test('a rejection and a day without a record have the same non-spoiling reply',()=>{
        const p=reset();event(p);const a=force(.999,()=>setup.NPCBiographyEpisodes.listen054(p,'bio254:listen'));
        assert(a && typeof a.text==='string'&&!a._npcBiography248);
        assert(!setup.EventLedger.knows('narrative054:first','player'));
        const p2=reset();const b=force(.999,()=>setup.NPCBiographyEpisodes.listen054(p2,'bio254:listen'));
        assert.equal(a.text,b.text);
    });
    test('listening can connect two genuinely witnessed histories with one display-gated testimony',()=>{
        const p=reset();const a=event(p,'work','wagePressure',12,'work');
        const b=event(p,'health','withdrawalCare',18,'health');
        assert.equal(setup.NPCBiographyCrossings.stories(p).length,2);
        const answer=force(0,()=>setup.GameModal.dispatchConversationAction(p,'bio254:listen',{}));
        assert.equal(answer.recordConversation,false);
        assert.deepEqual(new Set(answer._npcBiography248.ids),new Set([a.id,b.id]));
        assert(!setup.EventLedger.knows(a.id,'player'));
        assert(!setup.EventLedger.knows(b.id,'player'));
        assert.equal(setup.ConversationProviders.observeRendered(p,answer,'hidden'),0);
        assert(!setup.EventLedger.knows(a.id,'player'));
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,p,answer,true,10,()=>{});
        assert(setup.EventLedger.knows(a.id,'player'));
        assert(setup.EventLedger.knows(b.id,'player'));
        assert.equal(setup.ConversationProviders.observeRendered(p,answer,answer.text),0);
        assert(!setup.NPCBiographyCrossings.pick(p),'once heard today the chapter is not told again');
    });
    test('the action does not consume the world random number stream',()=>{
        const p=reset(),rng=JSON.stringify(setup.RNG.ensure());event(p);
        force(0,()=>setup.NPCBiographyEpisodes.listen054(p,'bio254:listen'));
        assert.equal(JSON.stringify(setup.RNG.ensure()),rng);
    });
    test('follow-up is shown reliably after a known account, never revealing hidden sequels',()=>{
        const p=reset(),first=event(p);
        assert.equal(setup.NPCBiographyEpisodes.actionGroups(p).length,0);
        setup.EventLedger.teach(first.id,'player',{sourceId:p.id,evidenceKind:'testimony'});
        assert(setup.NPCBiographyEpisodes.actionGroups(p).flatMap(x=>x.actions).some(x=>x.id==='bio249:follow'));
        // Only the player's known knowledge, not an event's hidden sequel, controls menu availability.
        event(p,'second','repayment',18);
        assert(setup.NPCBiographyEpisodes.actionGroups(p).flatMap(x=>x.actions).some(x=>x.id==='bio249:follow'));
        setup.NPCBiographyEpisodes.state().lastFollowupAsked[p.id]=20;
        assert.equal(setup.NPCBiographyEpisodes.actionGroups(p).length,0);
        setup.WorldState.setClock(23,10,0);
        assert(setup.NPCBiographyEpisodes.actionGroups(p).length===1);
    });
    test('an unwitnessed record is never offered as personal testimony',()=>{
        const p=reset(),e=event(p);
        e.knownTo=e.knownTo.filter(x=>x!==`npc:${p.id}`);
        const answer=force(0,()=>setup.NPCBiographyEpisodes.listen054(p,'bio254:listen'));
        assert(!answer._npcBiography248);
        assert(!setup.EventLedger.knows(e.id,'player'));
    });
    test('children receive a child-appropriate invitation; no adult intimacy invented',()=>{
        reset();const p=setup.NPC.ensurePopulation().find(x=>x.alive&&Number(x.age)<18);
        assert(p);
        const options=setup.NPCBiographyEpisodes.invitation054(p);
        assert.equal(options[0].actions[0].label,setup.t('story254.listen.askYoung'));
        const answer=force(0,()=>setup.NPCBiographyEpisodes.listen054(p,'bio254:listen'));
        assert(typeof answer.text==='string');
        assert(!/(sexual|intimacy|lover|escort)/i.test(answer.text));
    });
    test('farewell interception contains a single introduction, not two stacked stage directions',()=>{
        const p=reset(),e=event(p,'farewell','loan',11);
        // V.decorate requires the source counterpart to be a real living adult.
        const q=setup.NPC.ensurePopulation().find(x=>x.id!==p.id&&setup.NPCLife.adult(x));
        assert(q);e.actorIds.push(q.id);e.truth.targetId=q.id;
        const result=force(0,()=>setup.NPCStoryVoices.decorate(p,
            {text:setup.t('npc.leave242.hesitation')},{forcedEvent:e,leaveInterception:true}));
        assert(result?._npcStoryVoice);
        for(const lang of ['fr','en','es','hu']){
            // No independent lead when the goodbye has already introduced the speaker.
            assert(!result.text.includes(setup.translations[lang]['npc.voices.lead.warm.1']));
        }
        assert(!result.text.includes('La personne vous retient'));
    });
}
