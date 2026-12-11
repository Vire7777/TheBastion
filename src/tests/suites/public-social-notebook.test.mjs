/* v244 regression: public 5-percent slot reads real disputes; extortioners
 * drop a dated document only when its claimed debts actually existed. */
export function registerPublicSocialNotebook244Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,context}=h;
    let number=6300;
    const test=(name,fn)=>testAt(number++,`v244 public stories: ${name}`,fn);
    function world(location=10) {
        resetExpeditionWorld({day:12,hour:10,minute:0,locationId:location,bastionMapSeen:true,
            rngState:{version:1,seed:'public244-tests',counters:{},persistent:{}}});
        const adults=setup.NPC.ensurePopulation().filter(p=>setup.NPCLife.adult(p));
        for(const p of adults.slice(0,6)){p.state=p.state||{};p.state.currentLocation=location;}
        return adults;
    }
    function record(type='quarrel',place=10) {
        const adults=world(place),[a,b]=adults;
        const fact=setup.EventLedger.emit({id:`public244:test:${type}`,source:'npcAutonomy',family:'residentRelations',
            type,actorIds:[a.id,b.id],witnessIds:[a.id,b.id],locationId:place,knownTo:[],
            truth:{actorId:a.id,targetId:b.id,kind:type}});
        return {a,b,fact,adults};
    }
    function makeDebt() {
        const adults=world(),[leader,b,c,borrower]=adults;
        assert(leader && borrower);
        const loan=setup.EventLedger.emit({id:'public244:real-loan',source:'npcAutonomy',
            type:'loan',actorIds:[leader.id,borrower.id],witnessIds:[leader.id,borrower.id],
            truth:{actorId:leader.id,targetId:borrower.id,amount:11}});
        assert(loan);
        assert(setup.NPCState.setStatus(borrower,'indebted',{toId:leader.id,amount:11,eventId:loan.id}));
        return {leader,b,c,borrower,loan};
    }
    const force=(v,fn)=>{const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>v;
        try{return fn();}finally{setup.RNG.unitFrom=old;}};
    test('all four languages include public scenes, choices and notebook text',()=>{
        for(const lang of ['fr','en','es','hu'])for(const key of [
            'story244.public.title','story244.public.scene.quarrel','story244.public.scene.theftConfrontation',
            'story244.public.sideA','story244.public.result.mediationAccepted',
            'story244.notebook.item','story244.notebook.read','story244.notebook.ask'])
            assert.equal(typeof setup.translations[lang][key],'string',`${lang} ${key}`);
    });
    test('the event is part of the unchanged five-percent registry, not a second roll',()=>{
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE,5);
        assert(setup.ContextEvents.definition('resident_public_echo_244'));
        assert(String(setup.ContextEvents.checkNow).includes('context-event-trigger'));
        assert(!String(setup.PublicSocial.open).includes('context-event-trigger'));
    });
    test('a private incident, a minor or an absent adult can never form a public scene',()=>{
        const {a,b,adults}=record('secretThreat');
        assert.equal(setup.PublicSocial.candidates({locationId:10}).length,0);
        const visible=setup.EventLedger.emit({id:'public244:test:quarrel2',source:'npcAutonomy',type:'quarrel',
            actorIds:[a.id,b.id],locationId:10,truth:{actorId:a.id,targetId:b.id}});
        assert(visible && setup.PublicSocial.candidates({locationId:10}).includes(visible));
        b.state.currentLocation=8;
        assert.equal(setup.PublicSocial.candidates({locationId:10}).length,0);
        b.state.currentLocation=10; b.age=12;
        assert.equal(setup.PublicSocial.candidates({locationId:10}).length,0);
        assert(adults.length>2);
    });
    test('public scene never tells the player who stole the ration or private motives',()=>{
        const {a,b,fact}=record('theftConfrontation');
        const old=setup.ContextEvents.openScene;
        let spoken='';
        try {
            setup.ContextEvents.openScene=(title,render)=>{const host=context.document.createElement('div');render(host);spoken=[host,...(host.children||[])].map(n=>String(n.textContent||'')).join(' ');};
            setup.PublicSocial.open({instanceId:'244:scene1',eventId:'resident_public_echo_244',
                originId:fact.id,actorIds:[a.id,b.id],context:{locationId:10}});
        }finally{setup.ContextEvents.openScene=old;}
        assert(spoken && spoken.length>20);
        assert(!setup.EventLedger.knows(fact.id,'player'),'old secret history is not witnessed');
        const scene=setup.EventLedger.findRecord(`public244:${fact.id}`);
        assert(scene && scene.perceptions.player.evidenceKind==='observation');
        assert.equal(scene.truth.reasonEventId,fact.id);
    });
    test('taking sides leaves one persistent decision without rewriting the original deed',()=>{
        const {a,b,fact}=record('quarrel');
        const old=setup.ContextEvents.openScene;
        try {setup.ContextEvents.openScene=()=>true;
            const instance={instanceId:'public244:instance',eventId:'resident_public_echo_244',
                family:'resident_public_echo',originId:fact.id,actorIds:[a.id,b.id],context:{locationId:10}};
            const before=setup.EventLedger.findRecord(fact.id).truth;
            setup.ContextEvents.ensure().activeEvent=instance;
            setup.PublicSocial.resolve(instance,'sideA');
            assert.equal(setup.EventLedger.findRecord(fact.id).truth,before);
            assert.equal(setup.ContextEvents.ensure().history.filter(x=>x.instanceId===instance.instanceId).length,1);
            assert.equal(setup.PublicSocial.resolve(instance,'sideB'),false);
            const saved=JSON.parse(JSON.stringify(State.variables));State.variables=saved;
            assert.equal(setup.PublicSocial.resolve(instance,'sideB'),false);
        }finally{setup.ContextEvents.openScene=old;}
    });
    test('a notebook can list authentic or newly recorded extortion claims, never fake loan transfers',()=>{
        const adults=world();
        const wallet=setup.NPCEconomy.profile(adults[3]).wallet;
        const note=setup.DebtNotebook.seed(adults.slice(0,3));
        assert(note && note.contents.claims.length>=1 && note.contents.claims.length<=4);
        for (const claim of note.contents.claims) {
            assert.equal(claim.claimKind,'gangDemand');
            assert(setup.EventLedger.findRecord(claim.sourceEventId));
            assert.equal(setup.NPCLife.getStatus(adults[3],'indebted'),null,
                'a claimed debt must not create a real NPC debt status');
        }
        assert.equal(setup.NPCEconomy.profile(adults[3]).wallet,wallet);
        assert.equal(setup.DebtNotebook.seed(adults.slice(0,3)).id,note.id);
    });
    test('a real debt creates one physical held notebook; no debt or coins are forged',()=>{
        const {leader,b,c,borrower,loan}=makeDebt();
        const wallet=setup.NPCEconomy.profile(borrower).wallet;
        const item=setup.DebtNotebook.seed([leader,b,c]);
        assert(item && item.kind==='debtNotebook' && item.holder.id===leader.id);
        assert(item.contents.claims.length>=1 && item.contents.claims.length<=4);
        assert.equal(item.contents.claims[0].sourceEventId,loan.id);
        assert.equal(item.contents.claims[0].claimedAmount,11);
        assert.equal(setup.StoryObjects.isToken(setup.StoryObjects.token(item.id)),true);
        assert.equal(setup.NPCEconomy.profile(borrower).wallet,wallet);
        assert.equal(setup.DebtNotebook.seed([leader,b,c]).id,item.id);
        assert.equal(setup.StoryObjects.objects().filter(x=>x.kind==='debtNotebook').length,1);
        assert(!setup.StoryObjects.knows(`notebookRead:${item.id}`));
    });
    test('only a fight won by the actual holder can drop the notebook',()=>{
        const {leader,b,c}=makeDebt();
        const item=setup.DebtNotebook.seed([leader,b,c]);
        const instance={instanceId:'fight244:0',actorIds:[leader.id,b.id,c.id]};
        assert.equal(force(0,()=>setup.DebtNotebook.drop(instance,false)),null);
        assert.equal(force(.9,()=>setup.DebtNotebook.drop(instance,true)),null);
        assert.equal(item.holder.type,'npc');
        assert.equal(force(0,()=>setup.DebtNotebook.drop(instance,true)),'found');
        assert.equal(item.holder.type,'player');
        assert.equal(force(0,()=>setup.DebtNotebook.drop(instance,true)),null);
        assert.equal(setup.Economy.inventory().filter(id=>id===setup.StoryObjects.token(item.id)).length,1);
    });
    test('full bag leaves a single recoverable notebook at the scene',()=>{
        const {leader,b,c}=makeDebt();
        const item=setup.DebtNotebook.seed([leader,b,c]);
        const fill=Math.max(0,setup.Inventory.capacity()-setup.Inventory.carriedSupplyCount());
        setup.Economy.setInventory(Array.from({length:fill},()=> 'dentedBowl'));
        assert(!setup.Inventory.canAdd(1));
        const outcome=force(0,()=>setup.DebtNotebook.drop({instanceId:'full244',actorIds:[leader.id,b.id,c.id]},true));
        assert.equal(outcome,'left');
        assert.equal(item.holder.type,'ground');
        assert.equal(item.holder.locationKey,'lower');
        assert.equal(setup.StoryObjects.groundAt('lower').length,1);
        setup.Economy.setInventory([]);
        assert(setup.StoryObjects.take(item.id,'lower'));
        assert.equal(item.holder.type,'player');
    });
    test('reading creates only document claims, never certifies the original loan',()=>{
        const {leader,b,c,borrower,loan}=makeDebt();
        const item=setup.DebtNotebook.seed([leader,b,c]);
        force(0,()=>setup.DebtNotebook.drop({instanceId:'read244',actorIds:[leader.id,b.id,c.id]},true));
        assert(!setup.EventLedger.knows(loan.id,'player'));
        const text=setup.DebtNotebook.read(item.id);
        assert(text.includes(String(item.contents.claims[0].claimedAmount)));
        assert(setup.StoryObjects.knows(`notebookRead:${item.id}`));
        assert(!setup.EventLedger.knows(loan.id,'player'));
        const note=setup.EventLedger.findRecord(`story-object:${item.id}:read`);
        assert(note && note.perceptions.player.evidenceKind==='document');
        const groups=setup.ConversationProviders.actionGroups(borrower,{});
        assert(groups.some(g=>(g.actions||[]).some(x=>x.id==='notebook244:ask')));
    });
    test('a debtor statement is only recorded when actually displayed and cannot be forged by preview',()=>{
        const {leader,b,c,borrower}=makeDebt();
        const item=setup.DebtNotebook.seed([leader,b,c]);
        force(0,()=>setup.DebtNotebook.drop({instanceId:'debtor244',actorIds:[leader.id,b.id,c.id]},true));
        setup.DebtNotebook.read(item.id);
        const result=setup.DebtNotebook.ask(borrower);
        assert(result && result._notebook244);
        assert.equal(setup.DebtNotebook.observeDisplayed(result,'wrong'),false);
        assert.equal(setup.DebtNotebook.observeDisplayed(result,result.text),true);
        assert.equal(setup.DebtNotebook.observeDisplayed(result,result.text),false);
        const id=`notebook244:${item.id}:${borrower.id}:${setup.WorldState.currentDay()}`;
        assert.equal(setup.EventLedger.findRecord(id).perceptions.player.evidenceKind,'testimony');
    });
    test('selling and reloading transfers notebook to merchant without cloning',()=>{
        const {leader,b,c}=makeDebt();
        const item=setup.DebtNotebook.seed([leader,b,c]);
        force(0,()=>setup.DebtNotebook.drop({instanceId:'sell244',actorIds:[leader.id,b.id,c.id]},true));
        assert(setup.StoryObjects.sell(setup.StoryObjects.token(item.id),'lower',2));
        assert.equal(item.holder.type,'merchant');
        assert(!setup.StoryObjects.playerHas(item));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const restored=setup.StoryObjects.get(item.id);
        assert.equal(restored.holder.type,'merchant');
        assert.equal(setup.StoryObjects.groundAt('lower').length,0);
        assert.equal(setup.Economy.inventory().includes(setup.StoryObjects.token(item.id)),false);
    });
    test('the public event opens through the existing pending-event gate',()=>{
        const {a,b,fact}=record('rankChallenge');
        const original=setup.ContextEvents.openScene;
        try {
            setup.ContextEvents.openScene=(_title,build)=>build(context.document.createElement('div'));
            const def=setup.ContextEvents.definition('resident_public_echo_244');
            const ctx={source:'wait',locationId:10,passage:'BastionLowerDistrict'};
            assert(def.isEligible(ctx));
            const instance=setup.ContextEvents.createInstance(def,ctx);
            assert.equal(instance.originId,fact.id);
            setup.ContextEvents.ensure().pendingEvent=instance;
            assert.equal(setup.ContextEvents.openPending(),true);
            assert(setup.EventLedger.findRecord(`public244:${fact.id}`));
            assert(!setup.EventLedger.knows(fact.id,'player'));
            assert.equal(setup.ContextEvents.ensure().activeEvent.instanceId,instance.instanceId);
        }finally{setup.ContextEvents.openScene=original;}
    });
    test('a completed winning extortion fight can drop a prior notebook as an ordinary result',()=>{
        const {leader,b,c}=makeDebt();
        const originalGroup=setup.LowerDistrict.castExtortionGroup;
        const originalThread=setup.LowerDistrict.extortionGroupFromThread;
        const originalFight=setup.InteractionResolution.resolveGroup;
        const originalOpen=setup.ContextEvents.openScene;
        try {
            setup.LowerDistrict.extortionGroupFromThread=()=>null;
            setup.LowerDistrict.castExtortionGroup=()=>[leader,b,c];
            setup.InteractionResolution.resolveGroup=()=>({outcome:'success',success:true});
            setup.ContextEvents.openScene=()=>true;
            const def=setup.ContextEvents.definition('lower_extortion');
            const instance=Object.assign({instanceId:'integration244',eventId:'lower_extortion',
                family:'lower_extortion',context:{locationId:10}},def.createInstance());
            assert(instance.actorIds && instance.actorIds.length===3);
            const note=setup.DebtNotebook.notebook();
            assert(note && note.holder.id===leader.id,'prepared before the fight');
            setup.ContextEvents.ensure().activeEvent=instance;
            force(0,()=>setup.LowerDistrict.resolveExtortionFight(instance));
            assert.equal(note.holder.type,'player');
            const resolution=setup.ContextEvents.ensure().history.find(x=>x.instanceId===instance.instanceId);
            assert(resolution && resolution.outcome==='fight:success');
            assert.equal(resolution.details.droppedNotebook,'found');
            assert.equal(setup.DebtNotebook.read(note.id).includes('11'),true);
        }finally{
            setup.LowerDistrict.castExtortionGroup=originalGroup;
            setup.LowerDistrict.extortionGroupFromThread=originalThread;
            setup.InteractionResolution.resolveGroup=originalFight;
            setup.ContextEvents.openScene=originalOpen;
        }
    });

}
