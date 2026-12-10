/* v0.2.011: Mentors can be taken; incoming trainers preserve specialties. */
export function registerMentorTurnover211Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld} = h;
    let order = 7950;
    const test = (name,run) => testAt(order++,`v211 mentor turnover: ${name}`,run);
    const reset = (seed='mentor-turnover-211') => {
        resetExpeditionWorld({day:1,hour:10,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        const B=setup.BurnerPopulation;
        setup.NPC.ensurePopulation();
        setup.CouncilHouse.ensurePolitics();
        setup.Mentors.ensureAssignments();
        return B;
    };
    const findVulnerable = (B,skillHint) => {
        const skills=skillHint ? [skillHint] : Object.keys(setup.Mentors.ensureAssignments());
        return skills.map(skillId=>({skillId,person:setup.Mentors.person(skillId)}))
            .find(entry=>entry.person && !B.occupationProtected(entry.person));
    };
    test('only top jobs or council seats are protected; mentor title gives no immunity',()=>{
        const B=reset();
        const people=setup.NPC.ensurePopulation();
        assert(people.some(p=>p.councilRole==='councillor'), 'Council must be initialized');
        assert(people.filter(p=>p.councilRole==='councillor').every(p=>B.occupationProtected(p)));
        assert(people.some(p=>p.occupation==='medic' && !B.occupationProtected(p)), 'ordinary medics must be selectable');
        assert(people.some(p=>p.occupation==='priest' && !B.occupationProtected(p)), 'ordinary priests must be selectable');
        assert(people.some(p=>p.occupation==='secretary' && !B.occupationProtected(p)), 'Council clerks/secretaries are not councillors');
        assert(people.filter(p=>Object.keys(p).some(k=>/Supervisor$/.test(k)&&p[k]===true))
            .every(p=>B.occupationProtected(p)));
        const vulnerable=findVulnerable(B);
        assert(vulnerable, 'some mentor must be eligible for the List');
        assert(B.available(vulnerable.person,7), 'their mentor status cannot block a nomination');
    });
    test('an abducted mentor becomes a vacancy: known trainer and personal history persist',()=>{
        const B=reset();
        const {person,skillId}=findVulnerable(B);
        setup.Mentors.discover(skillId,'test-known');
        const before=setup.Mentors.assignment(skillId).personId;
        const previousName=`${person.firstName} ${person.lastName}`;
        assert.equal(B.applyLoss(person,7,7),true);
        assert.equal(person.alive,false);
        assert.equal(setup.Mentors.assignment(skillId).personId,null);
        assert.equal(setup.Mentors.person(skillId),null);
        assert.equal(setup.Mentors.isDiscovered(skillId),false);
        assert.equal(setup.Mentors.knownName(skillId),null);
        assert(setup.Mentors.pendingSkills().includes(skillId));
        assert(setup.Mentors.state().departures.some(x=>x.skillId===skillId&&x.previousPersonId===before&&x.previouslyKnown));
        const archived=setup.NPCState.personById(before);
        assert(archived && `${archived.firstName} ${archived.lastName}`===previousName);
        assert(setup.Mentors.ensureAssignments()[skillId].personId===null,'lookup must not secretly repopulate');
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.Mentors.assignment(skillId).personId,null,'save/restore must not resurrect mentor');
    });
    test('the replacement is a new adult immigrant, same skill and plausible trade, and stays unknown',()=>{
        const B=reset();
        const {person,skillId}=findVulnerable(B);
        setup.Mentors.discover(skillId,'test-known');
        B.applyLoss(person,7,7);
        const people=setup.NPC.ensurePopulation();
        assert(!people.some(p=>p.incomingMentorSkill));
        const family=B.addFamily({a:1,c:1,t:0,kind:'singleParent'},8);
        const adult=family.find(p=>p.age>=18);
        assert(adult && adult.id !== person.id);
        assert.equal(adult.mentorSpecialty,skillId);
        assert.equal(setup.Mentors.assignment(skillId).personId,adult.id);
        assert.equal(setup.Mentors.person(skillId).id,adult.id);
        assert.equal(setup.Mentors.isDiscovered(skillId),false,'arrival cannot give the player secret knowledge');
        const def=setup.Mentors.definition(skillId);
        assert((def.occupations||[]).concat(def.fallbackOccupations||[]).includes(adult.occupation), 'arrival must match trainer specialization');
        assert(adult.immigrant && adult.familyId === family[0].familyId);
        assert(setup.EventLedger.findRecord(`mentor:arrival:${skillId}:8:${adult.id}`));
    });
    test('minor-only arrivals do not replace an adult mentor',()=>{
        const B=reset();const {person,skillId}=findVulnerable(B);
        B.applyLoss(person,7,7);
        const children=B.addFamily({a:0,c:2,t:0,kind:'orphans'},8);
        assert(children.every(p=>p.age<18));
        assert.equal(setup.Mentors.person(skillId),null);
        const adults=B.addFamily({a:1,c:0,t:0,kind:'alone'},15);
        assert.equal(setup.Mentors.person(skillId).id,adults[0].id);
    });
    test('two vacancies are filled by two distinct immigrants, without merging specialties',()=>{
        const B=reset();
        const eligible=setup.Mentors.registry().map(entry=>({skillId:entry.skillId,person:setup.Mentors.person(entry.skillId)}))
            .filter(entry=>entry.person&&!B.occupationProtected(entry.person));
        assert(eligible.length>=2,'at least two vulnerable mentors are required');
        const [one,two]=eligible.slice(0,2);
        B.applyLoss(one.person,7,7);B.applyLoss(two.person,7,7);
        const additions=B.addFamily({a:2,c:0,t:0,kind:'couple'},8);
        assert.equal(setup.Mentors.person(one.skillId).mentorSpecialty,one.skillId);
        assert.equal(setup.Mentors.person(two.skillId).mentorSpecialty,two.skillId);
        assert.notEqual(setup.Mentors.person(one.skillId).id,setup.Mentors.person(two.skillId).id);
        assert(additions.some(p=>p.id===setup.Mentors.person(one.skillId).id));
        assert(additions.some(p=>p.id===setup.Mentors.person(two.skillId).id));
        assert.equal(setup.Mentors.pendingSkills().length,0);
    });
    test('search requires remembered mentor, a visible List or learned disappearance, and an actual conversation',()=>{
        const B=reset(); const {person,skillId}=findVulnerable(B);
        setup.Mentors.discover(skillId,'test-known');
        B.applyLoss(person,7,7);
        const [immigrant]=B.addFamily({a:1,c:0,t:0,kind:'alone'},8);
        immigrant.playerRelation={familiarity:35,affinity:10,trust:20,respect:15};
        assert(!setup.Mentors.searchableSuccessors(immigrant).length, 'unread List must not reveal missing trainer');
        B.state().readDays['7']=true;
        const quests=setup.Mentors.searchableSuccessors(immigrant);
        assert(quests.some(q=>q.skillId===skillId));
        assert.equal(setup.Mentors.isDiscovered(skillId),false);
        const answer=setup.Mentors.resolveConversationAction(immigrant,`seek:${skillId}`);
        assert(answer.text.includes(setup.World.personName(immigrant)));
        assert.equal(setup.Mentors.isDiscovered(skillId),true);
        assert.equal(setup.Mentors.discovery(skillId).personId,immigrant.id);
        assert(setup.Mentors.discoveredSkillsForPerson(immigrant).includes(skillId),
            'replacement must be teachable through an ordinary NPC conversation');
        assert.equal(setup.Mentors.searchableSuccessors(immigrant).length,0);
    });
    test('unknown prior trainer never yields a quest or an automatic discovery',()=>{
        const B=reset();const {person,skillId}=findVulnerable(B);
        assert.equal(setup.Mentors.isDiscovered(skillId),false);
        B.applyLoss(person,7,7);
        const [immigrant]=B.addFamily({a:1,c:0,t:0,kind:'alone'},8);
        B.state().readDays['7']=true;
        assert(!setup.Mentors.searchableSuccessors(immigrant).some(x=>x.skillId===skillId));
        assert.equal(setup.Mentors.isDiscovered(skillId),false);
    });
    test('a second unknown mentor departure does not leak through the first known departure',()=>{
        const B=reset();const {person,skillId}=findVulnerable(B);
        setup.Mentors.discover(skillId,'test-first-known');
        B.applyLoss(person,7,7);
        B.state().readDays['7']=true;
        const [successor]=B.addFamily({a:1,c:0,t:0,kind:'alone'},8);
        assert.equal(setup.Mentors.person(skillId).id,successor.id);
        // The player never met this replacement before they were taken.
        B.applyLoss(successor,14,14);
        B.state().readDays['14']=true;
        const [third]=B.addFamily({a:1,c:0,t:0,kind:'alone'},15);
        third.playerRelation={familiarity:40,affinity:10,trust:30,respect:20};
        assert.equal(setup.Mentors.person(skillId).id,third.id);
        assert(!setup.Mentors.searchableSuccessors(third).some(q=>q.skillId===skillId));
        assert.equal(setup.Mentors.isDiscovered(skillId),false);
    });
    test('an arrival must not replace a mentor still alive or create duplicate skills',()=>{
        const B=reset();
        const original=Object.fromEntries(setup.Mentors.registry().map(entry=>[entry.skillId,entry.personId]));
        B.addFamily({a:2,c:1,t:0,kind:'couple'},8);
        assert.deepEqual(JSON.parse(JSON.stringify(Object.fromEntries(setup.Mentors.registry().map(entry=>[entry.skillId,entry.personId])))), original);
        assert.equal(new Set(Object.values(original)).size,Object.keys(original).length);
    });
}
