/* v0.2.001: real cohorts, real arrivals, weekly public nominations,
 * permanent disappearances and family dialogue knowledge gated on DOM display. */
export function registerBurnerPopulation200Tests(h) {
    const {testAt,assert,setup,State,context,resetExpeditionWorld}=h;
    let next=7350;
    const test=(label,fn)=>testAt(next++,`v200 Burner population: ${label}`,fn);
    function reset(seed='burner200-tests') {
        resetExpeditionWorld({day:1,hour:10,minute:0,locationId:10,
            bastionMapSeen:true,rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.BurnerPopulation;
    }
    const days=(B,start,end)=>{
        for(let day=start;day<=end;day++){
            setup.WorldState.setClock(day,7,0);
            setup.WorldTimeHooks.run(1440);
        }
        return B;
    };
    const identity=person=>person && person.id;
    test('180 real residents start with exactly 30 children, 20 teens and 130 adults',()=>{
        const B=reset();
        const people=setup.NPC.ensurePopulation();
        assert.equal(people.length,180);
        assert.deepEqual(JSON.parse(JSON.stringify(B.counts())),{children:30,adolescents:20,adults:130});
        assert.equal(new Set(people.map(identity)).size,180);
        assert.deepEqual(JSON.parse(JSON.stringify(B.bounds('children'))),{min:24,max:36});
        assert.deepEqual(JSON.parse(JSON.stringify(B.bounds('adolescents'))),{min:16,max:24});
        assert.deepEqual(JSON.parse(JSON.stringify(B.bounds('adults'))),{min:104,max:156});
    });
    test('an arrival is a real, persistent household with links and a story seed',()=>{
        const B=reset();setup.NPC.ensurePopulation();
        const family=B.addFamily({a:1,c:3,t:0,kind:'singleParent'},8);
        assert.equal(family.length,4);
        assert.equal(new Set(family.map(p=>p.id)).size,4);
        assert(family.every(p=>p.familyId===family[0].familyId && p.householdId===family[0].householdId));
        assert(family.every(p=>p.immigrant.arrivedDay===8 && B.STORIES.includes(p.immigrant.history)));
        assert.equal(family.filter(p=>p.age<13).length,3);
        const parent=family.find(p=>p.age>=18);
        assert(family.filter(p=>p.age<13).every(child=>child.socialLinks.some(link=>link.targetId===parent.id)));
        assert.equal(setup.NPC.ensurePopulation().length,184);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert(setup.NPCState.personById(family[0].id)?.immigrant?.history);
    });
    test('cohort priorities favor children and teens without exceeding the upper threshold',()=>{
        const B=reset();setup.NPC.ensurePopulation();
        const people=B.alive().filter(p=>B.group(p)==='children');
        people.slice(0,6).forEach(p=>{p.alive=false;});
        const needs=B.arrivalNeeds();
        assert(needs.children>needs.adults);
        assert(needs.children<=12);
        const added=B.arrivalsForWeek(8);
        assert(added.some(p=>p.age<13));
        assert(B.counts().children<=36 && B.counts().adolescents<=24 && B.counts().adults<=156);
    });
    test('no early secret lists; names are selected when weekly demand is public',()=>{
        const B=reset();setup.NPC.ensurePopulation();B.onTimeStep();
        const current=setup.ExpeditionYard.currentBurnerTribute();
        assert(!B.state().plans['14'], 'next week cannot have reserved victims');
        assert(!setup.EventLedger.findRecord('burner200:secret:7'));
        if (!current.announced) {
            assert(!B.state().plans['7'], 'no list before public announcement');
            assert.equal(B.readList(),null);
        }
        const announceDay=setup.ExpeditionYard.ensure({skipRelics:true}).burners.tribute.announcementDay;
        days(B,2,Math.max(2,announceDay));
        const demand=setup.ExpeditionYard.currentBurnerTribute();
        assert(demand.announced, 'tribute was announced');
        const plan=B.currentPlan();
        assert(plan && plan.ids.length>0 && plan.published);
        assert.equal(plan.publishedDay, Math.max(2,announceDay));
        assert(!B.state().plans['14']);
        const ids=plan.ids.slice();
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(JSON.stringify(B.currentPlan().ids),JSON.stringify(ids), 'posted names must persist through a save');
    });
    test('weekly selection respects age floors even if residents disappear before announcement',()=>{
        const B=reset();setup.NPC.ensurePopulation();
        const children=B.alive().filter(p=>B.group(p)==='children');
        while(B.counts().children>24 && children.length) children.pop().alive=false;
        assert.equal(B.counts().children,24);
        const selected=B.select({children:4,adolescents:2,youngWomen:1,youngMen:1},7);
        assert.equal(selected.filter(id=>B.group(setup.NPCState.personById(id))==='children').length,0);
    });
    test('v200 saves discard unread secret future nominations but preserve known history',()=>{
        const B=reset();setup.NPC.ensurePopulation();
        const state=B.state();
        state.version=1;
        state.plans['14']={dueDay:14,ids:['npc_001'],delivered:false};
        state.plans['21']={dueDay:21,ids:['npc_002'],delivered:false};
        state.plans['7']={dueDay:7,ids:['npc_003'],delivered:true};
        state.readDays['21']=true;
        B.state();
        assert(!state.plans['14']);
        assert(state.plans['21'] && state.plans['21'].published);
        assert(state.plans['7'] && state.plans['7'].published);
        assert.equal(state.version,3);
    });
    test('protected top officials remain immune while mentors can be nominated',()=>{
        const B=reset();setup.NPC.ensurePopulation();
        const mentors=setup.Mentors.ensureAssignments();
        B.onTimeStep();
        for(const plan of Object.values(B.state().plans)) for(const id of plan.ids) {
            const person=setup.NPCState.personById(id);
            assert(!B.occupationProtected(person),`${person.id} should be protected`);
        }
        assert(mentors);
        assert(Object.values(mentors).some(entry => {
            const person=setup.NPCState.personById(entry.personId);
            return person && !B.occupationProtected(person) && B.available(person,7);
        }), 'mentors without final rank or Council status are selectable');
    });
    test('a child taken by Burners is permanently absent and causes intense family grief',()=>{
        const B=reset();const people=setup.NPC.ensurePopulation();
        const child=people.find(p=>p.age<13 && people.some(q=>q.age>=18 && q.familyId===p.familyId));
        assert(child);
        const parent=people.find(p=>p.age>=18 && p.familyId===child.familyId);
        const stability=parent.mental.stability;
        assert.equal(B.applyLoss(child,7,7),true);
        assert.equal(child.alive,false);
        assert.equal(child.disappearance.by,'burners');
        assert(child.state.departedFromBastion);
        assert(parent.state.grief>=25);
        assert(parent.mental.stability<stability);
        assert(parent.state.burnerLosses.some(x=>x.personId===child.id));
        assert.equal(B.applyLoss(child,7,7),false,'loss cannot be applied twice');
        assert(!B.alive().some(p=>p.id===child.id));
        assert(!setup.EventLedger.knows(`burner200:taken:7:${child.id}`,'player'));
    });
    test('family testimony is delivered only when actually rendered; four languages exist',()=>{
        const B=reset();const people=setup.NPC.ensurePopulation();
        const child=people.find(p=>p.age<13 && people.some(q=>q.age>=18 && q.familyId===p.familyId));
        const parent=people.find(p=>p.age>=18 && p.familyId===child.familyId);
        B.applyLoss(child,7,7);setup.WorldState.setClock(8,10,0);
        parent.playerRelation.familiarity=35; parent.playerRelation.trust=40;
        const group=B.familyQuestion(parent);
        assert.equal(group[0].actions[0].id,'burner200:askFamily');
        const reply=B.familyReply(parent,'burner200:askFamily');
        const event=`burner200:taken:7:${child.id}`;
        assert(reply.text.includes(child.firstName));
        assert(!setup.EventLedger.knows(event,'player'));
        assert.equal(B.observeDisplayed(reply,'A different text'),false);
        assert(!setup.EventLedger.knows(event,'player'));
        const root=context.document.createElement('div');
        const originalVisible=setup.GameModal.conversationPersonVisible;
        try {
            setup.GameModal.conversationPersonVisible=()=>true;
            setup.GameModal.renderConversationContent(root,parent,reply,true,Number(parent.homeLocation)||10,()=>{});
        } finally {setup.GameModal.conversationPersonVisible=originalVisible;}
        assert(root.children.find(n=>n.className==='conversation-opening')?.textContent===reply.text);
        assert(setup.EventLedger.knows(event,'player'));
        assert.equal(B.observeDisplayed(reply,reply.text),false,'once only');
        for(const lang of ['fr','en','es','hu'])for(const key of ['askFamily','voice.child.parent','voice.adolescent.other','voice.adult.other'])
            assert.equal(typeof setup.translations[lang][`burner200.${key}`],'string');
    });
    test('hostile family members withhold names instead of leaking a hidden truth',()=>{
        const B=reset();const people=setup.NPC.ensurePopulation();
        const child=people.find(p=>p.age<13 && people.some(q=>q.age>=18 && q.familyId===p.familyId));
        const parent=people.find(p=>p.age>=18 && p.familyId===child.familyId);
        B.applyLoss(child,7,7);setup.WorldState.setClock(8,10,0);
        parent.playerRelation.familiarity=13; parent.playerRelation.trust=-30;
        const result=B.familyReply(parent,'burner200:askFamily');
        assert(!result._burner200Family && result.text===setup.t('burner200.privateFamily'));
        assert(!setup.EventLedger.knows(`burner200:taken:7:${child.id}`,'player'));
    });
    test('an immigrant has pre-existing contacts and tells a backstory only on display',()=>{
        const B=reset();const existing=setup.NPC.ensurePopulation();
        const family=B.addFamily({a:1,c:2,t:1,kind:'singleParent'},8);
        const immigrant=family.find(p=>p.age>=18);
        assert(immigrant);
        assert(immigrant.socialLinks.some(link=>existing.some(p=>p.id===link.targetId)));
        immigrant.playerRelation.familiarity=28;
        assert(B.storyQuestion(immigrant)[0].actions.some(action=>action.id==='burner200:askOrigin'));
        const reply=B.storyReply(immigrant,'burner200:askOrigin');
        const eventId=`burner200:arrival:${immigrant.immigrant.familyId}`;
        assert(reply.text && reply.text.length>40);
        assert(!setup.EventLedger.knows(eventId,'player'));
        assert(!B.observeOrigin(reply,'text the player never saw'));
        assert(!setup.EventLedger.knows(eventId,'player'));
        const root=context.document.createElement('div');
        const originalVisible=setup.GameModal.conversationPersonVisible;
        try{
            setup.GameModal.conversationPersonVisible=()=>true;
            setup.GameModal.renderConversationContent(root,immigrant,reply,true,10,()=>{});
        }finally{setup.GameModal.conversationPersonVisible=originalVisible;}
        assert(root.children.some(node=>node.className==='conversation-opening' && node.textContent===reply.text));
        assert(setup.EventLedger.knows(eventId,'player'));
        for(const lang of ['fr','en','es','hu'])for(const kind of B.STORIES)
            assert.equal(typeof setup.translations[lang][`burner200.origin.${kind}`],'string');
    });
    test('no unannounced list is conjured after a skipped 100-day migration',()=>{
        const B=reset();setup.NPC.ensurePopulation();B.onTimeStep();
        setup.WorldState.setClock(102,10,0);
        B.onTimeStep();
        assert.equal(B.state().skippedDays,100);
        assert(B.state().losses.length===0);
        assert(Object.keys(B.state().plans).length<9);
    });
    test('two weekly losses and incoming families keep real identities and jobs',()=>{
        const B=reset();setup.NPC.ensurePopulation();B.onTimeStep();
        days(B,2,16);
        const state=B.state(),people=setup.NPC.ensurePopulation();
        assert(state.losses.length>=2);
        assert(state.arrivals.length>=2);
        assert.equal(new Set(people.map(p=>p.id)).size,people.length);
        const takenIds=state.losses.flatMap(loss=>loss.ids);
        assert.equal(new Set(takenIds).size,takenIds.length);
        for(const id of takenIds) assert.equal(setup.NPCState.personById(id).alive,false);
        for(const person of people.filter(p=>p.alive===false)) assert(!B.alive().includes(person));
        const counts=B.counts();
        for(const group of Object.keys(counts)) assert(counts[group]<=B.bounds(group).max);
        assert(setup.Mentors.ensureAssignments());
    });
}
