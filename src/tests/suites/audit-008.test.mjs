/* v0.2.008 — independent regression contracts for C1–C3, F1, T1–T5. */
export function registerAudit008Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let serial=7490;
    const test=(name,fn)=>testAt(serial++,`v008 correction: ${name}`,fn);
    const reset=(seed='audit008',day=1)=>{
        resetExpeditionWorld({day,hour:8,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.BurnerPopulation;
    };
    const newPlan=(B,dueDay=7)=>B.postList({announced:true,completed:false,dueDay,
        demand:{children:3,adolescents:2,youngWomen:1,youngMen:1}});
    const convoy=(E,id)=>({id,manifestId:'burnerTribute',status:'playerActive',day:5,minute:480});
    const kin=(adult,child,role)=>(adult.socialLinks||[]).some(link=>link.targetId===child.id&&(link.roles||[]).includes(role));
    test('C2 active convoy retains its original due day even after following weekly List',()=>{
        const B=reset('008-old-convoy'),E=setup.ExpeditionYard;
        const old=newPlan(B,7);assert(old?.ids.length);
        const prior=B.currentPlan;B.currentPlan=()=>old;
        const entry=convoy(E,'v008-original-7');
        try {
            const cargo=E.tributeCargoForEntry(entry);
            assert.equal(cargo.dueDay,7);
            const first=cargo.personIds.slice();assert(first.length);
            setup.WorldState.setClock(7,12,0);
            B.resolve(7);assert(old.delivered);
            setup.WorldState.setClock(9,12,0);
            const future=newPlan(B,14);assert(future?.ids.length);
            B.currentPlan=()=>future;
            assert.deepEqual(E.tributeCargoForEntry(entry).personIds,first);
            assert.equal(E.tributeCargoForEntry(entry).dueDay,7);
            const futureIds=future.ids.slice();
            const run={consequences:[]};
            E.applyConvoyDilemma(run,entry,{type:'dilemma',dilemmaId:'v008'},
                {id:'free',tributeEffect:'freed',tension:{}},{outcome:'success'});
            assert.equal(run.convoyWarningKey,'burner200.convoyTooLate');
            assert.deepEqual(future.ids,futureIds,'old rescue must never touch the next List');
            assert.equal(B.state().rescues.filter(x=>Number(x.dueDay)===14).length,0);
        } finally {B.currentPlan=prior;}
    });
    test('C2 manifest survives a JSON save while the next weekly List is posted',()=>{
        const B=reset('008-convoy-save'),E=setup.ExpeditionYard;
        const first=newPlan(B,7);assert(first.ids.length>0);
        const original=B.currentPlan; B.currentPlan=()=>first;
        try {
            const entry=convoy(E,'v008-persisted-7');
            const calendar=E.ensure({skipRelics:true}).expeditionCalendar;
            calendar.expeditions.push(entry);
            const captured=E.tributeCargoForEntry(entry);
            assert.equal(captured.dueDay,7);
            const originalIds=captured.personIds.slice();
            State.variables=JSON.parse(JSON.stringify(State.variables));
            setup.WorldState.setClock(7,8,0);
            B.resolve(7);
            setup.WorldState.setClock(9,8,0);
            const second=newPlan(B,14);assert(second.ids.length);
            const futureIds=second.ids.slice();
            B.currentPlan=()=>second;
            const live=E.ensure({skipRelics:true}).expeditionCalendar.expeditions.find(x=>x.id===entry.id);
            assert(live && live.tributeCargo);
            assert.equal(live.tributeCargo.dueDay,7);
            assert.equal(E.tributeCargoForEntry(live).personIds.join(','),originalIds.join(','));
            assert.equal(B.releaseFromConvoy(7,originalIds,'freed').length,0);
            assert.equal(second.ids.join(','),futureIds.join(','));
        } finally {B.currentPlan=original;}
    });
    test('C1 previewing board creates no cached cargo, cached active cargo still marks people away',()=>{
        const B=reset('008-cached-convoy'),E=setup.ExpeditionYard;
        const plan=newPlan(B);assert(plan.ids.length);
        const prior=B.currentPlan;B.currentPlan=()=>plan;
        try {
            const entry={id:'v008-board-7',manifestId:'burnerTribute',status:'scheduled'};
            const preview=E.tributeCargoForEntry(entry);
            assert.deepEqual(preview.personIds,plan.ids);
            assert.equal(entry.tributeCargo,undefined,'board must not modify state');
            entry.status='playerActive';
            const cargo=E.tributeCargoForEntry(entry);
            assert.deepEqual(cargo.personIds,plan.ids);
            cargo.personIds.forEach(id=>{
                const p=setup.NPCState.personById(id);
                assert.equal(p.state.expeditionAwayId,entry.id);
                assert.equal(setup.NPCAutonomy.available(p),false);
            });
            const captive=setup.NPCState.personById(cargo.personIds[0]);
            delete captive.state.expeditionAwayId;
            E.tributeCargoForEntry(entry); // cache hit must reassert absence
            assert.equal(captive.state.expeditionAwayId,entry.id);
        } finally {B.currentPlan=prior;}
    });
    test('C3 a prisoner rescued in this cycle cannot be drawn again as an appeal substitute',()=>{
        const B=reset('008-petition'),E=setup.ExpeditionYard;
        const plan=newPlan(B);assert(plan.ids.length>=3);
        const previous=B.currentPlan; B.currentPlan=()=>plan;
        const entry=convoy(E,'v008-petition-7');
        const oldUnit=B.unit;
        try {
            const cargo=E.tributeCargoForEntry(entry);
            const freed=cargo.personIds[0],target=cargo.personIds[1];
            assert.equal(B.releaseFromConvoy(7,[freed],'freed').join(','),freed);
            const state=B.state();state.readDays['7']=true;
            // The engine normally holds entries inside its persistent calendar.
            const cal=E.ensure({skipRelics:true}).expeditionCalendar;
            cal.expeditions.push(entry);
            B.unit=()=>0; // deterministic success, no gameplay RNG consumption
            const answer=B.petition(target);
            assert.equal(answer,'accepted');
            const amendment=plan.amendments?.at(-1),replacement=amendment?.added?.[0];
            assert(replacement && replacement!==freed);
            assert(!plan.ids.includes(target) && !plan.ids.includes(freed));
            assert(!entry.tributeCargo.personIds.includes(target));
            assert(entry.tributeCargo.personIds.includes(replacement));
            assert.equal(setup.NPCState.personById(target).state.expeditionAwayId,undefined);
            assert.equal(setup.NPCState.personById(replacement).state.expeditionAwayId,entry.id);
            assert.equal(setup.NPCState.personById(freed).state.expeditionAwayId,undefined);
        } finally {B.currentPlan=previous;B.unit=oldUnit;}
    });
    test('F1 immigrant parents are old enough and guardians remain distinct from biological parents',()=>{
        const B=reset('008-immigration');
        for (const recipe of B.RECIPES) {
            const members=B.addFamily(recipe,8),adults=members.filter(p=>p.age>=18);
            const children=members.filter(p=>p.age<18);
            for (const child of children) {
                const parents=adults.filter(adult=>kin(adult,child,'parent'));
                const guardians=adults.filter(adult=>kin(adult,child,'guardian'));
                assert(parents.length<=2);
                if (recipe.kind==='singleParent'||recipe.kind==='couple') {
                    assert(parents.length>0);
                    assert(parents.every(parent=>parent.age>=child.age+18 && parent.age<=child.age+45));
                }
                if(recipe.kind==='guardian') {
                    assert.equal(parents.length,0,'guardian is not necessarily biological parent');
                    assert.equal(guardians.length,adults.length);
                    assert(guardians.every(guardian=>kin(child,guardian,'ward')));
                }
            }
        }
    });
    test('F1 guardian and ward grief is real but never labeled parenthood',()=>{
        const B=reset('008-guardian-loss');
        const recipe=B.RECIPES.find(r=>r.kind==='guardian'&&r.a===1&&r.t>0);
        const people=B.addFamily(recipe,8),adult=people.find(p=>p.age>=18),teen=people.find(p=>p.age<18);
        assert(adult && teen && kin(adult,teen,'guardian'));
        assert(!kin(adult,teen,'parent'));
        B.applyLoss(teen,14,14);
        assert(adult.state.burnerLosses.some(l=>l.personId===teen.id&&l.memberRole==='guardian'));
        adult.playerRelation.trust=30;
        const reply=B.familyReply(adult,'burner200:askFamily');
        assert(reply.text && !reply.text.includes('Mon enfant'));
        for(const lang of ['fr','en','es','hu'])assert(setup.translations[lang]['burner200.voice.guardian']);
    });
    test('T1 sequel question is reliable yet independent of hidden continuation; answer has variants',()=>{
        const B=reset('008-followup'),E=setup.NPCBiographyEpisodes;
        const p=B.alive().find(p=>p.age>=18);
        const event=setup.EventLedger.emit({id:'008-episode',source:'npcAutonomy',family:'residentRelations',type:'quarrel',threadId:'008-episode',
            actorIds:[p.id],witnessIds:[p.id],truth:{actorId:p.id,targetId:'npc_none'}});
        assert(event);setup.EventLedger.teach(event.id,'player',{sourceId:p.id});
        const original=setup.RNG.unitFrom;
        try {
            setup.RNG.unitFrom=()=>.01;
            assert(E.actionGroups(p).some(group=>group.actions.some(a=>a.id==='bio249:follow')));
            const answer=E.resolveFollowup(p,'bio249:follow');
            assert(answer.text && !answer._npcBiography249);
            assert.equal(E.actionGroups(p).length,0,'no second question immediately');
            setup.WorldState.setClock(8,12,0);
            assert(E.actionGroups(p).length>0,'week later may be offered');
            setup.RNG.unitFrom=()=>.9;
            assert(E.actionGroups(p).length>0,'v054 offer no longer randomly disappears; it still reveals no sequel');
        } finally {setup.RNG.unitFrom=original;}
        for(const lang of ['fr','en','es','hu'])for(let i=0;i<4;i++)
            assert(setup.translations[lang][`story249.bio.notNow.${i}`]);
    });
    test('T2 mother stops repeating exactly the same plush story on successive days',()=>{
        const B=reset('008-plush'),people=B.alive();
        const child=people.find(p=>p.sex==='female'&&p.age>=6&&p.age<=12&&(p.socialLinks||[]).some(l=>
            (l.roles||[]).includes('child')&&setup.NPCState.personById(l.targetId)?.sex==='female'));
        assert(child);
        const mother=child.socialLinks.map(l=>setup.NPCState.personById(l.targetId))
            .find(p=>p?.sex==='female'&&kin(p,child,'parent'));
        assert(mother);
        setup.NPCEconomy.profile(mother).wallet=25;
        const item=setup.StoryObjects.createLoss(child.id,mother.id,3);assert(item);
        mother.playerRelation.trust=45;
        const first=setup.StoryObjects.talk(mother,'ask');assert(first && first._storyPlush243);
        setup.StoryObjects.observeDisplayed(first,first.text);
        setup.WorldState.setClock(2,10,0);
        const repeat=setup.StoryObjects.talk(mother,'ask');
        assert(repeat.text!==first.text && repeat._storyPlush243.pause);
        B.applyLoss(child,7,7);
        const grief=setup.StoryObjects.talk(mother,'ask');
        assert(grief._storyPlush243.missingEventId,'new abduction must bypass old plush cooldown');
    });
    test('T3 spontaneous bereavement replaces evasive filler without leaking before display',()=>{
        const B=reset('008-spontaneous'),people=B.alive();
        const child=people.find(p=>p.age<13&&(p.socialLinks||[]).some(l=>(l.roles||[]).includes('child')));
        const parent=child.socialLinks.map(l=>setup.NPCState.personById(l.targetId))
            .find(p=>p&&kin(p,child,'parent'));
        assert(parent);B.applyLoss(child,7,7);setup.WorldState.setClock(8,10,0);
        parent.playerRelation.familiarity=50;parent.playerRelation.trust=40;
        const old=B.unit;B.unit=()=>0;
        try {
            const result=B.spontaneousGrief(parent,{text:'I prefer not to answer.',_ordinaryTopic247:'wellbeing'});
            assert(result?.text && result._burner200Family);
            assert(!result.text.includes('I prefer not to answer.'));
            const id=`burner200:taken:7:${child.id}`;
            assert(!setup.EventLedger.knows(id,'player'));
            B.observeDisplayed(result,result.text);
            assert(setup.EventLedger.knows(id,'player'));
        } finally {B.unit=old;}
    });
    test('T4 rumours use multiple translated variants, never reveal automatically',()=>{
        const B=reset('008-rumours'),people=B.alive();
        const child=people.find(p=>p.age<13&&(p.socialLinks||[]).some(l=>(l.roles||[]).includes('child')));
        const original=B.unit;B.unit=key=>key.startsWith('rumourLoss:')?0:key.startsWith('rumourForm:')?.75:0;
        try {B.applyLoss(child,7,7);} finally {B.unit=original;}
        const id=`burner-loss:7:${child.id}`,fact=setup.Rumours.ensure().facts.find(x=>x.id===id);
        assert(fact);assert(/^burner200\.rumourLoss\.[012]$/.test(fact.key));
        assert(!setup.Rumours.knowledge(id));
        for(const lang of ['fr','en','es','hu'])for(let i=0;i<3;i++)
            assert(setup.translations[lang][`burner200.rumourLoss.${i}`]);
    });
    test('T5 Spanish family gender and Hungarian loan actor/target use proper phrasing',()=>{
        reset('008-locales');
        for(const lang of ['fr','en','es','hu']) {
            for (const sex of ['male','female'])
                for(const role of ['sibling','childRelative'])
                    assert(setup.translations[lang][`burner200.voice.${role}.${sex}`]);
        }
        assert(!setup.translations.hu['story248.bio.namedLoan.target'].includes('segítségével'));
        assert(!setup.translations.fr['story248.bio.event.quarrel.target'].includes('opposé'));
    });
}
