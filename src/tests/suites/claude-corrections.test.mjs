/* v0.2.003 - Independent counter-audit regressions. The test names refer
 * to Claude's B1-B16 findings and protect source-state/save invariants. */
export function registerClaudeCorrections003Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld } = h;
    let number=7390;
    const test=(name,fn)=>testAt(number++,`v003 Claude corrections: ${name}`,fn);
    const reset=(seed="claude003")=>{
        resetExpeditionWorld({day:1,hour:8,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.BurnerPopulation;
    };
    test('B1 compact identities keep history but discard costly simulation fields',()=>{
        const B=reset(),person=B.alive().find(p=>p.age<13);
        const before=JSON.stringify(person).length, id=person.id;
        assert(B.applyLoss(person,7,7));
        assert.equal(setup.NPCState.personById(id),person);
        assert.equal(person.archivedResident,true);
        assert(!person.schedule && !person.appearance && !person.behaviour);
        assert(JSON.stringify(person).length<before*.6);
        assert(setup.EventLedger.findRecord(`burner200:taken:7:${id}`));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert(setup.NPCState.personById(id)?.archivedResident);
    });
    test('B2 dead dependents and partners no longer distort the living household economy',()=>{
        const B=reset(),people=B.alive();
        const parent=people.find(p=>p.age>=18 && (p.socialLinks||[]).some(l=>(l.roles||[]).includes('parent')
            && setup.NPCState.personById(l.targetId)?.age<18));
        assert(parent);
        const child=parent.socialLinks.map(l=>setup.NPCState.personById(l.targetId))
            .find(p=>p?.age<18);
        const count=setup.NPCEconomy.dependentCount(parent);
        B.applyLoss(child,7,7);
        assert.equal(setup.NPCEconomy.dependentCount(parent),count-1);
    });
    test('B3 a taken identified killer is not said to have died',()=>{
        const B=reset(),thread=setup.SerialKiller.ensure();
        const killer=setup.NPCState.personById(thread.killerNpcId);
        assert(killer);
        thread.identified=true;
        B.applyLoss(killer,7,7);
        setup.SerialKiller.ensure();
        assert.equal(thread.outcome,'killerTaken');
        assert.equal(thread.status,'closed');
        for(const lang of ['fr','en','es','hu'])assert(setup.translations[lang]['serial.case.closedTakenIdentified']);
    });
    test('B4 young adult and older demands cannot be filled by the wrong category',()=>{
        const B=reset();
        const demand={children:1,adolescents:1,youngWomen:2,youngMen:1,olderAdults:1,adultWorkers:1};
        const result=B.selectDetailed(demand,7);
        for(const id of result.ids){
            const person=setup.NPCState.personById(id);
            assert(B.matchesDemand(person,result.categories[id]),`${id} not eligible for ${result.categories[id]}`);
        }
        for(const key of B.DEMAND_KEYS){
            const actual=result.ids.filter(id=>result.categories[id]===key).length;
            assert.equal(actual+result.shortfall[key],demand[key]);
        }
    });
    test('B5 a missing spouse is no longer a permanent partnership lock',()=>{
        const B=reset(),people=B.alive();
        const partner=people.find(p=>p.partnerId && setup.NPCState.personById(p.partnerId)?.alive!==false);
        assert(partner);
        const missing=setup.NPCState.personById(partner.partnerId);
        B.applyLoss(missing,7,7);
        assert.equal(partner.partnerId,null);
        assert.equal(partner.relationshipStatus,'partnerMissing');
        assert.equal(setup.NPCEconomy.partnerCount(partner),0);
        B.advanceGrief(53);
        assert.equal(partner.relationshipStatus,'single');
        assert.equal(partner.state.missingPartnerId,missing.id);
    });
    test('B6 a child losing a parent receives a substantial age-specific grief burden',()=>{
        const B=reset(),p=B.alive().find(p=>p.age<13 && (p.socialLinks||[]).some(l=>(l.roles||[]).includes('child')));
        assert(p);
        const parent=p.socialLinks.map(l=>setup.NPCState.personById(l.targetId)).find(x=>x?.age>=18);
        assert(parent);
        B.applyLoss(parent,7,7);
        assert(p.state.grief>=40);
        assert(p.state.griefUntilDay>=67);
        assert(p.state.burnerLosses.some(x=>x.personId===parent.id));
    });
    test('B7 convoy cargo is a real published List and rescue changes named destinies',()=>{
        const B=reset();
        const demand={children:2,adolescents:1,youngWomen:1,youngMen:1};
        const plan=B.postList({announced:true,completed:false,dueDay:7,demand});
        assert(plan && plan.ids.length>0);
        const current=B.currentPlan; B.currentPlan=()=>plan;
        try{
            const entry={id:'real-cargo-test',manifestId:'burnerTribute',status:'scheduled'};
            const cargo=setup.ExpeditionYard.tributeCargoForEntry(entry);
            assert.deepEqual(cargo.personIds,plan.ids);
            assert.equal(cargo.minorWorkers+cargo.adultLaborers+cargo.adultWomen,plan.ids.length);
            const save=B.releaseFromConvoy(7,cargo.personIds.slice(0,1),'freed');
            assert.equal(save.length,1);
            assert(!plan.ids.includes(save[0]));
            assert.equal(setup.NPCState.personById(save[0]).alive,true);
            assert.equal(B.state().readDays['7'],false);
            assert.equal(B.resolve(7).deliveredIds.includes(save[0]),false);
        } finally { B.currentPlan=current; }
    });
    test('B8 unavailable nominee is never silently replaced at collection',()=>{
        const B=reset();
        const plan=B.postList({announced:true,completed:false,dueDay:7,demand:{children:2,adolescents:1}});
        assert(plan?.ids.length>0);
        const original=plan.ids.slice(),victim=setup.NPCState.personById(original[0]);
        victim.alive=false;
        B.resolve(7);
        assert.deepEqual(plan.ids,original);
        assert(!plan.deliveredIds.includes(victim.id));
        assert(!plan.deliveredIds.some(id=>!original.includes(id)));
    });
    test('B10 conversation with departed person has an actionable exit',()=>{
        const B=reset(),person=B.alive()[0];
        B.applyLoss(person,7,7);
        const root=context.document.createElement('div');
        setup.GameModal.renderConversationContent(root,person,{text:'hello'},true,10,()=>{});
        assert(root.children.some(node=>node.className==='modal-empty'));
        assert(root.children.some(node=>node.tagName==='BUTTON' || node.nodeName==='BUTTON'
            || node.className==='is-leave'));
    });
    test('B11 bereavement variants only advance after display and require cooldown',()=>{
        const B=reset(),people=B.alive();
        const child=people.find(p=>p.age<13 && people.some(q=>q.age>=18 && q.familyId===p.familyId));
        const parent=people.find(p=>p.age>=18 && p.familyId===child.familyId);
        assert(parent && child);
        B.applyLoss(child,7,7);setup.WorldState.setClock(8,10,0);
        parent.playerRelation.familiarity=50;parent.playerRelation.trust=50;
        const first=B.familyReply(parent,'burner200:askFamily');
        assert(first?._burner200Family);
        assert(!B.state().familyVoicesSeen[`${parent.id}:${child.id}`]);
        assert(B.observeDisplayed(first,first.text));
        assert.equal(B.familyQuestion(parent).length,0);
        setup.WorldState.setClock(19,10,0);
        assert.equal(B.familyQuestion(parent).length,1);
        const second=B.familyReply(parent,'burner200:askFamily');
        assert.notEqual(second.text,first.text);
    });
    test('B12 orphaned children never speak as former employed adults',()=>{
        const B=reset();B.alive();
        const family=B.addFamily({a:0,c:3,t:0,kind:'orphans'},8);
        const child=family[0];child.playerRelation.familiarity=60;
        assert(['lostHome','brokenPromise','separatedFamily','mutualAid'].includes(child.immigrant.history));
        const result=B.storyReply(child,'burner200:askOrigin');
        assert(result.text.length>30);
        assert.equal(result.text,setup.t(`burner200.origin.orphan.${child.immigrant.history}`));
    });
    test('B13 every explicit core parent-child relation has a coherent family id',()=>{
        const B=reset(),people=B.alive();
        const byId=new Map(people.map(p=>[p.id,p]));
        for(const person of people){
            for(const link of person.socialLinks||[]){
                const other=byId.get(link.targetId);
                if(other && (link.roles||[]).some(r=>r==='parent'||r==='child'))
                    assert.equal(person.familyId,other.familyId,`${person.id} vs ${other.id}`);
            }
        }
    });
    test('B14 each real resident ages at their own anniversary without age-group reset',()=>{
        const B=reset(),p=B.alive().find(person=>person.age===17 && B.unit(`birthday:${person.id}`)>.01)
            || B.alive().find(person=>B.unit(`birthday:${person.id}`)>.01);
        const age=p.age;
        const day=1+Math.floor(B.unit(`birthday:${p.id}`)*365);
        B.advanceAges(day);
        assert.equal(p.age,age+1);
        assert.equal(p.isMinor,p.age<18);
        B.advanceAges(day);
        assert.equal(p.age,age+1);
    });
    test('B15 empty biographical follow-up not advertised to the player',()=>{
        const B=reset(),person=B.alive().find(p=>p.age>=18);
        const module=setup.NPCBiographyEpisodes,original=module.pickFollowup;
        try{module.pickFollowup=()=>null;assert.equal(module.actionGroups(person).length,0);}
        finally{module.pickFollowup=original;}
    });
    test('B16 personal chronology can name actually known co-actors',()=>{
        const B=reset(),person=B.alive().find(p=>p.age>=18 && (p.socialLinks||[]).some(l=>{
            const target=setup.NPCState.personById(l.targetId);return target && target.age>=18;
        }));
        assert(person);
        const other=person.socialLinks.map(l=>setup.NPCState.personById(l.targetId)).find(p=>p?.age>=18);
        const record={id:'v003-named',day:10,type:'loan',actorIds:[person.id,other.id],truth:{actorId:person.id}};
        const text=setup.NPCBiographyCrossings.describe(person,{record,kind:'money'});
        assert(text.includes(other.firstName));
    });
}
