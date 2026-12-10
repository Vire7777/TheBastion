/* v0.2.007 — independent regression contracts for audit R1–R3,
 * witnessed disappearances, and real convoy absences. */
export function registerAudit007Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let seq=7470;
    const test=(name,fn)=>testAt(seq++,`v007 audit: ${name}`,fn);
    const reset=(seed='audit007')=>{
        resetExpeditionWorld({day:1,hour:8,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.BurnerPopulation;
    };
    const relation=(p,id,role)=>(p.socialLinks||[]).some(l=>l.targetId===id&&(l.roles||[]).includes(role));
    test('R1 siblings and spouses do not transitively merge unrelated families',()=>{
        const B=reset(),people=B.alive();
        const child=people.find(p=>p.age<13&&(p.socialLinks||[]).some(l=>(l.roles||[]).includes('child')));
        assert(child);
        const parent=child.socialLinks.map(l=>setup.NPCState.personById(l.targetId))
            .find(p=>p?.age>=child.age+15 && relation(p,child.id,'parent'));
        assert(parent);
        const strangers=people.filter(p=>p.age>=30 && !relation(p,child.id,'parent')
            && !relation(p,child.id,'sibling') && p.id!==parent.id).slice(0,2);
        assert.equal(strangers.length,2);
        const [inLaw,stranger]=strangers;
        inLaw.familyId='unrelated-family-A';stranger.familyId='unrelated-family-B';
        setup.NPC.addMutualRole(parent,inLaw,'sibling','sibling');
        setup.NPC.addMutualRole(inLaw,stranger,'partner','partner');
        setup.NPC.reconcileCoreFamilyIds(people);
        assert.notEqual(parent.familyId,inLaw.familyId,'sibling relationship must not merge separate households');
        assert.notEqual(inLaw.familyId,stranger.familyId,'a spouse must not merge extended households');
        assert(B.applyLoss(child,7,7));
        assert(parent.state.burnerLosses?.some(x=>x.personId===child.id && x.memberRole==='parent'));
        for(const person of strangers)
            assert(!(person.state.burnerLosses||[]).some(x=>x.personId===child.id),
                'unrelated adult must not claim a lost child or receive parent grief');
    });
    test('R1 every grieving parent has an explicit direct parent role',()=>{
        const B=reset('audit007-family'),people=B.alive();
        const children=people.filter(p=>p.age<13).slice(0,8);
        for (const child of children) {
            const parents=people.filter(p=>p.alive!==false && relation(p,child.id,'parent'));
            assert(parents.length<=2,`too many actual parents for ${child.id}`);
            B.applyLoss(child,7,7);
            const affected=people.filter(p=>(p.state?.burnerLosses||[]).some(x=>x.personId===child.id));
            assert(affected.every(p=>relation(p,child.id,'parent') || relation(p,child.id,'sibling')
                ||relation(p,child.id,'partner')||relation(p,child.id,'spouse')||relation(p,child.id,'child')),
                'only documented direct relatives may grieve');
            assert(affected.filter(p=>p.state.burnerLosses.some(x=>x.personId===child.id&&x.memberRole==='parent')).length<=2);
        }
    });
    test('R2 first bereavement line uses spouse, sibling and child-relative copy',()=>{
        const B=reset('audit007-voices'),people=B.alive();
        const spouse=people.find(p=>p.partnerId && setup.NPCState.personById(p.partnerId)?.alive!==false);
        assert(spouse);
        const lost=setup.NPCState.personById(spouse.partnerId);
        B.applyLoss(lost,7,7);setup.WorldState.setClock(8,10,0);
        spouse.playerRelation.trust=40;spouse.playerRelation.familiarity=50;
        const answer=B.familyReply(spouse,'burner200:askFamily');
        assert(answer?.text);
        assert.equal(answer.text,setup.t('burner200.voice.spouse',{name:`${lost.firstName} ${lost.lastName}`}));
    });
    test('R3 named accounts preserve actor and target perspective without awkward name suffix',()=>{
        const B=reset('audit007-biography'),people=B.alive().filter(p=>p.age>=18);
        const [carer,patient]=people;
        const record=setup.EventLedger.emit({id:'audit007:care',source:'npcAutonomy',
            family:'residentRelations',type:'withdrawalCare',threadId:'audit007:care',
            actorIds:[carer.id,patient.id],witnessIds:[carer.id,patient.id],
            truth:{actorId:carer.id,targetId:patient.id}});
        assert(record);record.day=1;
        const carerText=setup.NPCBiographyCrossings.describe(carer,{record,kind:'recovery'});
        const patientText=setup.NPCBiographyCrossings.describe(patient,{record,kind:'recovery'});
        assert(carerText.includes(patient.firstName),carerText);
        assert(patientText.includes(carer.firstName),patientText);
        assert(!carerText.includes('en faisait aussi partie'),carerText);
        assert(!patientText.includes('en faisait aussi partie'),patientText);
        assert.notEqual(carerText,patientText);
    });
    test('B15 follow-up action is neutral even if no secret continuation exists',()=>{
        reset('audit007-followup');const p=setup.NPC.ensurePopulation().find(x=>x.age>=18);
        const ev=setup.EventLedger.emit({id:'audit007:single',source:'npcAutonomy',
            family:'residentRelations',type:'quarrel',threadId:'audit007:single',
            actorIds:[p.id],witnessIds:[p.id],truth:{actorId:p.id,targetId:'npc_none'}});
        assert(ev);ev.day=1;
        setup.EventLedger.teach(ev.id,'player',{sourceId:p.id});
        assert(setup.NPCBiographyEpisodes.hasKnownStory(p));
        assert.equal(setup.NPCBiographyEpisodes.pickFollowup(p),null);
        assert(setup.NPCBiographyEpisodes.actionGroups(p).some(g=>g.actions.some(a=>a.id==='bio249:follow')));
        assert(setup.NPCBiographyEpisodes.resolveFollowup(p,'bio249:follow').text);
    });
    test('B7 active convoy removes named captives from district schedules until rescued',()=>{
        const B=reset('audit007-convoy');
        const plan=B.postList({announced:true,completed:false,dueDay:7,
            demand:{children:2,adolescents:1,youngWomen:1,youngMen:1}});
        assert(plan?.ids.length>=2);
        const original=B.currentPlan;B.currentPlan=()=>plan;
        try {
            const entry={id:'audit007-convoy',manifestId:'burnerTribute',status:'playerActive'};
            const cargo=setup.ExpeditionYard.tributeCargoForEntry(entry);
            assert(cargo.personIds.length);
            for(const id of cargo.personIds) {
                const p=setup.NPCState.personById(id);
                assert.equal(p.state.expeditionAwayId,entry.id);
                assert.equal(setup.NPCAutonomy.available(p),false);
            }
            const freed=B.releaseFromConvoy(7,[cargo.personIds[0]],'freed');
            assert.equal(freed.length,1);
            assert(!setup.NPCState.personById(freed[0]).state.expeditionAwayId);
            const delivered=B.resolve(7);
            assert(!delivered.deliveredIds.includes(freed[0]));
            assert(delivered.deliveredIds.every(id=>setup.NPCState.personById(id).alive===false));
        } finally {B.currentPlan=original;}
    });
    test('R6 family loss can publish a real named rumour without instant player knowledge',()=>{
        const B=reset('audit007-rumour');const people=B.alive();
        const child=people.find(p=>p.age<13 && (p.socialLinks||[]).some(l=>(l.roles||[]).includes('child')));
        assert(child);
        const orig=B.unit;B.unit=()=>0;
        try { assert(B.applyLoss(child,7,7)); } finally {B.unit=orig;}
        const id=`burner-loss:7:${child.id}`;
        const fact=setup.Rumours.ensure().facts.find(p=>p.id===id);
        assert(fact && fact.values.name.includes(child.firstName));
        assert(!setup.Rumours.knowledge(id),'publishing a rumour is not hearing it');
    });
    test('R6 mother can reveal the taken daughter during ordinary conversation only once displayed',()=>{
        const B=reset('audit007-plush-voice'),people=B.alive();
        const child=people.find(p=>p.sex==='female' && p.age>=6 && p.age<=12 &&
            (p.socialLinks||[]).some(l=>(l.roles||[]).includes('child') &&
                setup.NPCState.personById(l.targetId)?.sex==='female' &&
                setup.NPCState.personById(l.targetId)?.familyId===p.familyId));
        assert(child);
        const mother=child.socialLinks.map(l=>setup.NPCState.personById(l.targetId)).find(p=>
            p?.sex==='female' && p?.familyId===child.familyId &&
            (p.socialLinks||[]).some(l=>l.targetId===child.id && (l.roles||[]).includes('parent')));
        assert(mother);
        setup.NPCEconomy.profile(mother).wallet=30;
        const item=setup.StoryObjects.createLoss(child.id,mother.id,4);
        assert(item);assert(B.applyLoss(child,7,7));
        setup.WorldState.setClock(8,10,0);
        mother.playerRelation.trust=45;mother.playerRelation.familiarity=50;
        const eventId=`burner200:taken:7:${child.id}`;
        assert(!setup.EventLedger.knows(eventId,'player'));
        const decorator=setup.ConversationProviders.list().find(p=>p.id==='story-objects-243');
        assert(decorator?.decorateResult);
        const orig=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>0;
        let answer;
        try {
            answer=decorator.decorateResult(mother,{text:'An ordinary morning',_ordinaryTopic247:'bastion'});
        } finally {setup.RNG.unitFrom=orig;}
        assert(answer?.text.includes(child.firstName));
        assert(answer._storyPlush243.spontaneous);
        assert(!setup.EventLedger.knows(eventId,'player'),'preview cannot teach the missing name');
        assert.equal(setup.StoryObjects.observeDisplayed(answer,'text never displayed'),false);
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert(setup.StoryObjects.observeDisplayed(answer,answer.text));
        assert(setup.EventLedger.knows(eventId,'player'));
        assert.equal(item.lastSpontaneousLossDay,8);
        setup.RNG.unitFrom=()=>0;
        try {
            assert.equal(decorator.decorateResult(mother,{text:'another morning',_ordinaryTopic247:'bastion'}),null,
                'the mother should not repeat the same loss every conversation');
        } finally {setup.RNG.unitFrom=orig;}
    });
    test('R6 surviving living-story witness can mention a truly taken participant during ordinary conversation',()=>{
        const B=reset('audit007-living-spontaneous');
        const L=setup.LivingStories,C=setup.LivingConnections;
        setup.WorldState.setClock(19,10,0);
        const [survivor,missing]=B.alive().filter(p=>p.age>=18 && !p.specialRole).slice(0,2);
        assert(survivor&&missing);
        const story=L.STORIES.borrowed_coat;
        const thread=L.start({storyId:'borrowed_coat',cast:{a:survivor.id,b:missing.id}});
        thread.history=[{stage:'opening',choice:'accept',minute:L.now()-1440,
            resultKey:story.stages.opening.choices[0].resultKey,awareRoles:['a','b'],reactions:{a:1}}];
        thread.stage=story.stages.owner?'owner':'opening';thread.readyMinute=L.now()-60;
        thread.openInstance=null;
        assert(B.applyLoss(missing,19,19));
        // Ordinary dialogue must itself reconcile a freshly interrupted story.
        // No explicit L.reconcile() from the test or from an unrelated story event.
        survivor.playerRelation.familiarity=50;
        const provider=setup.ConversationProviders.list().find(p=>p.id==='living-connections-246');
        const orig=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>0;
        let answer;
        try { answer=provider.decorateResult(survivor,{text:'A normal day',_ordinaryTopic247:'bastion'}); }
        finally {setup.RNG.unitFrom=orig;}
        const eventId=`burner200:taken:19:${missing.id}`;
        assert(answer?._livingLost204?.spontaneous);
        assert.equal(thread.status,'interrupted');
        assert(answer.text.includes(missing.firstName));
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert.equal(C.observeDisplayed(answer,'undisplayed'),false);
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert(C.observeDisplayed(answer,answer.text));
        assert(setup.EventLedger.knows(eventId,'player'));
        assert.equal(C.recallState247().last[`${survivor.id}:borrowed_coat`],19);
    });
}
