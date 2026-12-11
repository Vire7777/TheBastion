/* v0.2.004 - Verification of three formerly unproven v0.2.003 promises:
 * a bounded dormant identity, genuine named convoy releases, and story
 * continuity after a participant is taken. All witnesses remain adults where
 * discussion of individual loss is concerned; the child is never sexualized. */
export function registerThreePointVerification004Tests(h) {
    const {testAt, assert, setup, State, context, resetExpeditionWorld} = h;
    let number=7420;
    const test=(name,fn)=>testAt(number++,`v004 three-point verification: ${name}`,fn);
    const reset=(seed='three-points004')=>{
        resetExpeditionWorld({day:1,hour:8,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.BurnerPopulation;
    };
    test('a dormant resident does not regain expensive profiles after daily trim',()=>{
        const B=reset(),child=B.alive().find(p=>p.age<13);
        assert(B.applyLoss(child,7,7));
        assert.equal(child.archivedResident,true);
        setup.NPCBehaviour.ensure(child);
        setup.NPCEconomy.ensure(child);
        setup.Drugs.ensureNPCProfile(child);
        assert(child.behaviourProfile && child.socialActionProfile && child.drugProfile);
        const before=JSON.stringify(child).length;
        assert.equal(B.compactOldDeparted(),1);
        assert(JSON.stringify(child).length<before*.65);
        assert(!child.socialActionProfile && !child.behaviourProfile && !child.drugProfile);
        assert.equal(B.compactOldDeparted(),0);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const saved=setup.NPCState.personById(child.id);
        assert(saved && saved.archivedResident && !saved.drugProfile);
        assert(setup.EventLedger.findRecord(`burner200:taken:7:${child.id}`));
    });
    test('named captive saved in a real convoy remains at home after collection and reload',()=>{
        const B=reset('convoy004'),demand={children:2,adolescents:1,youngWomen:1,youngMen:1};
        const plan=B.postList({announced:true,completed:false,dueDay:7,demand});
        assert(plan?.ids.length>=3);
        const old=B.currentPlan; B.currentPlan=()=>plan;
        try{
            const entry={id:'convoy-QA004',manifestId:'burnerTribute',status:'playerActive'};
            const cargo=setup.ExpeditionYard.tributeCargoForEntry(entry);
            assert.deepEqual(cargo.personIds,plan.ids);
            const original=plan.ids.slice(),run={consequences:[]};
            setup.ExpeditionYard.applyConvoyDilemma(run,entry,{type:'dilemma',dilemmaId:'convoy'},
                {id:'rescue',tributeEffect:'partialEscape',tension:{}},{outcome:'success'});
            const saved=run.consequences.find(x=>x.type==='namedCaptivesSaved');
            assert(saved?.personIds.length>=1);
            const freed=saved.personIds[0];
            assert(original.includes(freed) && !plan.ids.includes(freed));
            assert.equal(setup.NPCState.personById(freed).alive,true);
            const result=B.resolve(7);
            assert(result.deliveredIds.every(id=>original.includes(id)));
            assert(!result.deliveredIds.includes(freed));
            assert(result.deliveredIds.every(id=>setup.NPCState.personById(id).alive===false));
            State.variables=JSON.parse(JSON.stringify(State.variables));
            assert.equal(setup.NPCState.personById(freed).alive,true);
            assert(B.state().rescues.some(x=>x.ids.includes(freed)));
        } finally {B.currentPlan=old;}
    });
    test('lost plush outlives a taken child; mother can receive it without ghost delivery',()=>{
        const B=reset('plush004'),people=B.alive();
        const child=people.find(p=>p.age<13&&p.sex==='female'&&(p.socialLinks||[]).some(l=>{
            const q=setup.NPCState.personById(l.targetId);
            return (l.roles||[]).includes('child') && q?.sex==='female' && q.alive!==false;
        }));
        assert(child);
        const mother=child.socialLinks.map(l=>setup.NPCState.personById(l.targetId))
            .find(p=>p?.age>=18&&p.sex==='female'&&p.alive!==false);
        assert(mother);
        setup.NPCEconomy.profile(mother).wallet=30;
        const item=setup.StoryObjects.createLoss(child.id,mother.id,4);
        assert(item);
        assert(B.applyLoss(child,7,7));
        setup.WorldState.setClock(8,10,0);
        mother.playerRelation.trust=45;
        const answer=setup.StoryObjects.talk(mother,'ask');
        assert(answer?.text.includes(child.firstName));
        assert(answer._storyPlush243.missingEventId);
        const eventId=`burner200:taken:7:${child.id}`;
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert.equal(setup.StoryObjects.observeDisplayed(answer,'not displayed'),false);
        assert(!setup.EventLedger.knows(eventId,'player'));
        const root=context.document.createElement('div');
        const was=setup.GameModal.conversationPersonVisible;
        try{
            setup.GameModal.conversationPersonVisible=()=>true;
            setup.GameModal.renderConversationContent(root,mother,answer,true,10,()=>{});
        }finally{setup.GameModal.conversationPersonVisible=was;}
        assert(setup.EventLedger.knows(eventId,'player'));
        assert(setup.StoryObjects.take(item.id,'workshops'));
        assert(setup.StoryObjects.returnTo(mother));
        assert.equal(item.holder.type,'npc');
        assert.equal(item.holder.id,mother.id);
        const returnedFact=setup.EventLedger.findRecord(`story-object:${item.id}:plushReturned`);
        assert(returnedFact.actorIds.includes(mother.id) && !returnedFact.actorIds.includes(child.id),
            'a missing child cannot witness or participate in a later return');
        assert.equal(setup.NPCState.personById(child.id).alive,false);
        const sameDay=setup.StoryObjects.talk(mother,'ask');
        assert(sameDay && !sameDay.text.includes(child.firstName),
            'repeated questioning within the cooldown should not repeat the missing-child line');
        setup.WorldState.setClock(16,10,0);
        const followup=setup.StoryObjects.talk(mother,'ask');
        assert(followup.text.includes(child.firstName));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.StoryObjects.plush().holder.id,mother.id);
        for(const lang of ['fr','en','es','hu'])for(const k of ['childTaken','childTakenWithToy','childTakenToyReturned','returnedAfterLoss'])
            assert.equal(typeof setup.translations[lang][`story243.plush.${k}`],'string');
    });
    test('unfinished living story is interrupted but survives as an informed witness memory',()=>{
        const B=reset('living004'),L=setup.LivingStories,C=setup.LivingConnections;
        setup.WorldState.setClock(19,10,0);
        const adults=B.alive().filter(p=>p.age>=18&& !p.specialRole).slice(0,2);
        assert.equal(adults.length,2);
        const [survivor,missing]=adults;
        const story=L.STORIES.borrowed_coat;
        const thread=L.start({storyId:'borrowed_coat',cast:{a:survivor.id,b:missing.id}});
        thread.history=[{stage:'opening',choice:'accept',minute:L.now()-1440,
            resultKey:story.stages.opening.choices[0].resultKey,awareRoles:['a','b'],reactions:{a:1}}];
        thread.stage=story.stages.owner?'owner':'opening';
        thread.readyMinute=L.now()-60;thread.openInstance=null;
        assert(B.applyLoss(missing,19,19));
        L.reconcile();
        assert.equal(thread.status,'interrupted');
        assert.equal(thread.history.length,1);
        assert.equal(C.eligibleNext(survivor,thread),false);
        assert(C.topicsFor(survivor).some(t=>t.thread===thread));
        const said=C.recall(survivor,'borrowed_coat');
        const eventId=`burner200:taken:19:${missing.id}`;
        assert(said?.text.includes(missing.firstName));
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert.equal(C.observeDisplayed(said,'another text'),false);
        assert(!setup.EventLedger.knows(eventId,'player'));
        const root=context.document.createElement('div');
        const was=setup.GameModal.conversationPersonVisible;
        try{
            setup.GameModal.conversationPersonVisible=()=>true;
            setup.GameModal.renderConversationContent(root,survivor,said,true,10,()=>{});
        }finally{setup.GameModal.conversationPersonVisible=was;}
        assert(setup.EventLedger.knows(eventId,'player'));
        assert.equal(thread.history.length,1);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(L.thread('borrowed_coat').status,'interrupted');
        assert.equal(L.thread('borrowed_coat').history.length,1);
    });
}
