/* SOUPIR v0.2.101: real founders, evidenced dual authority, voluntary Burns. */
export function registerCouncilLegacies101Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const C=setup.CouncilHouse,A=setup.CouncilLegacies,B=setup.BurnerPopulation;
    let seq=0;
    const test=(n,why,fn)=>testAt(37000+n,`v101 Council legacies: ${why}`,fn);
    const fresh=(d=50)=>{
        resetExpeditionWorld({day:d,hour:11,minute:0,locationId:11,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'legacies101-'+(++seq),counters:{},persistent:{}}});
        State.passage='BastionCouncilHouse';
        const p=C.ensurePolitics();return {p,founder:setup.NPC.personById(p.founderIds[0])};
    };
    const spare=p=>setup.NPC.ensurePopulation().find(x=>C.isCouncilEligible(x)&&!p.councilIds.includes(x.id));
    test(1,'founder history is bound to an original existing resident',()=>{
        const {p,founder}=fresh();const role=setup.CouncilConcordance.ensureFounders(p)[founder.id].role;
        assert(['defense','supplies','food','care','negotiation','shelter'].includes(role));
        assert.equal(A.state(p).stories[founder.id],undefined);
    });
    test(2,'testimony requires genuine physical attendance, not an open menu',()=>{
        const {founder}=fresh();founder.state.currentLocation=9;
        assert(!A.canHear(founder.id));assert(!A.hear(founder.id));
    });
    test(3,'three chapters progress across days, not repeated same-day clicks',()=>{
        const {p,founder}=fresh();founder.state.currentLocation=11;
        assert(A.hear(founder.id));assert.equal(A.state(p).stories[founder.id].chapter,1);
        assert(!A.hear(founder.id));
        setup.WorldState.setClock(51,11,0);founder.state.currentLocation=11;assert(A.hear(founder.id));
        setup.WorldState.setClock(52,11,0);founder.state.currentLocation=11;assert(A.hear(founder.id));
        setup.WorldState.setClock(53,11,0);assert(!A.canHear(founder.id));
        assert.equal(A.state(p).stories[founder.id].chapter,3);
    });
    test(4,'written chapters persist through save serialization without altered offices',()=>{
        const {p,founder}=fresh();founder.state.currentLocation=11;const ids=p.councilIds.slice();
        assert(A.hear(founder.id));const saved=JSON.parse(JSON.stringify(State.variables));
        State.variables=saved;const restored=C.ensurePolitics();
        assert.equal(JSON.stringify(restored.councilIds),JSON.stringify(ids));
        assert.equal(A.state(restored).stories[founder.id].chapter,1);
    });
    test(5,'dual authority is not created for an unrelated civic petitioner',()=>{
        const {p}=fresh();assert.equal(A.dualHolder(p),null);assert.equal(A.case(p),null);
    });
    test(6,'private underworld leadership and Council seat establish potential duality',()=>{
        const {p}=fresh();p.playerCouncilSeat={sinceDay:35};
        setup.UnderworldCareer.ensure().status='leader';
        const d=A.case(p);assert(d && d.targetId==='player' && d.status==='hidden');
        assert.equal(d.witnessIds.length,0);
        assert(!A.state(p).dualHistory.length);
    });
    test(7,'a signed personal confession starts hearing but does not instantly remove seat',()=>{
        const {p}=fresh();p.playerCouncilSeat={sinceDay:37};
        setup.UnderworldCareer.ensure().status='leader';
        assert(A.canDeclare());assert(A.declare());
        const d=A.state(p).dual;assert.equal(d.status,'hearing');
        assert.equal(d.reason,'signedDeclaration');assert(p.playerCouncilSeat);
        assert.equal(p.councilIds.length,7);
    });
    test(8,'an actual seven-seat Council records six votes on its own member',()=>{
        const {p}=fresh();p.councilIds=p.councilIds.slice(0,6);p.playerCouncilSeat={sinceDay:30};
        setup.UnderworldCareer.ensure().status='leader';
        assert.equal(setup.CouncilSuccession.seats(p),7);
        assert(A.declare());assert(A.canRespond());assert(A.respond('defend'));
        assert.equal(A.state(p).dual.response,'defend');assert(!A.canRespond());
        setup.WorldState.setClock(A.state(p).dual.hearingDay,11,0);
        assert(A.resolveHearing(p));
        assert.equal(A.state(p).dual.status,'resolved');
        assert.equal(A.state(p).dual.votes.length,6);
        assert([6,7].includes(setup.CouncilSuccession.seats(C.ensurePolitics())));
        assert.equal(setup.UnderworldCareer.ensure().status,'leader');
        assert(A.state(p).dualHistory.length===1);
        assert(C.ensurePolitics().councilIds.length+(C.ensurePolitics().playerCouncilSeat?1:0)<=7);
    });
    test(9,'testimony by a stranger not known to councillor is rejected',()=>{
        const {p}=fresh();p.playerCouncilSeat={sinceDay:20};
        setup.UnderworldCareer.ensure().status='leader';
        const gang=setup.UnderworldSociety.staff();
        if (!gang.length)return;
        const id=p.councilIds[0];
        const stranger=gang.find(x=>!setup.NPC.getLink(x,id)&&!setup.NPC.getLink(setup.NPC.personById(id),x.id));
        if (!stranger)return;
        assert(!A.receiveTestimony(p,stranger.id,id));
        assert.equal(A.state(p).dual.status,'hidden');
    });
    test(10,'one actual clandestine informant does not trigger dismissal',()=>{
        const {p}=fresh();p.playerCouncilSeat={sinceDay:20};
        setup.UnderworldCareer.ensure().status='leader';
        const staff=setup.UnderworldSociety.staff().find(x=>C.isCouncilEligible(x));
        if (!staff)return;
        const recipient=setup.NPC.personById(p.councilIds[0]);
        setup.NPC.addRole(recipient,staff.id,'friend',{trust:32});
        assert(A.receiveTestimony(p,staff.id,recipient.id));
        assert.equal(A.state(p).dual.status,'suspected');
        assert.equal(A.state(p).dual.witnessIds.length,1);
        assert(p.playerCouncilSeat);
    });
    test(11,'two independent informants to two members open a Council hearing',()=>{
        const {p}=fresh();p.playerCouncilSeat={sinceDay:20};
        setup.UnderworldCareer.ensure().status='leader';
        const gang=setup.UnderworldSociety.staff().filter(C.isCouncilEligible);
        if(gang.length<2)return;
        const ids=p.councilIds.slice(0,2);
        gang.slice(0,2).forEach((x,i)=>{
            setup.NPC.addRole(setup.NPC.personById(ids[i]),x.id,'friend',{trust:25});
            assert(A.receiveTestimony(p,x.id,ids[i]));
        });
        assert.equal(A.state(p).dual.status,'hearing');
        assert.equal(A.state(p).dual.informedIds.length,7);
    });
    test(12,'NPC mafia boss who holds a seat is a potential dual-power case',()=>{
        const {p}=fresh();const boss=setup.UnderworldCareer.peekBoss();
        assert(boss);p.councilIds=p.councilIds.slice(0,6).concat(boss.id);boss.councilRole='councillor';
        assert.equal(A.dualHolder(p),boss.id);assert.equal(A.case(p).targetId,boss.id);
    });
    test(13,'failed NPC allegation never reveals boss to player',()=>{
        const {p}=fresh();const boss=setup.UnderworldCareer.peekBoss();
        p.councilIds=p.councilIds.slice(0,6).concat(boss.id);boss.councilRole='councillor';
        const d=A.case(p);d.status='suspected';d.witnessIds=['unverified'];
        assert(!setup.UnderworldCareer.known());
        assert.equal(A.beginHearing(p,d,'invalid'),true); // hearing itself is not a discovery
        assert(!setup.UnderworldCareer.known());
    });
    test(14,'immunity is unchanged absent a specifically recorded volunteer',()=>{
        const {p}=fresh();const c=setup.NPC.personById(p.councilIds[0]);
        assert(B.occupationProtected(c));assert(!B.available(c,56));
    });
    const volunteerScenario=()=>{
        const {p}=fresh(50);const founder=setup.NPC.personById(p.councilIds[0]);
        founder.personality={...founder.personality,empathy:96,courage:96};
        const key=Number(founder.age)>=60?'olderAdults': Number(founder.age)>=40?'adultWorkers':
            founder.sex==='female'?'youngWomen':'youngMen';
        const recipient=setup.NPC.ensurePopulation().find(x=>x.id!==founder.id &&
            !p.councilIds.includes(x.id)&&C.isCouncilEligible(x)&&B.matchesDemand(x,key)
            &&B.available(x,56));
        if(!recipient)throw new Error('No real compatible adult available');
        setup.NPC.addRole(founder,recipient.id,'friend',{trust:45});
        const demand={children:0,adolescents:0,youngWomen:0,youngMen:0,olderAdults:0,adultWorkers:0};demand[key]=1;
        const plan={dueDay:56,publishedDay:50,published:true,delivered:false,demand,
            ids:[recipient.id],categories:{[recipient.id]:key},shortfall:{},nominationsChanged:0};
        B.state().plans['56']=plan;
        return {p,founder,recipient,plan,key};
    };
    test(15,'an adult volunteer can replace a specific eligible named adult',()=>{
        const {p,founder,recipient,plan}=volunteerScenario();
        const choice=A.sacrificeOptions(p,plan).find(x=>x.councillorId===founder.id);
        assert(choice,JSON.stringify({age:founder.age,sex:founder.sex,key:plan.categories[recipient.id],occupation:founder.occupation,roles:founder.socialLinks.find(x=>x.targetId===recipient.id),away:founder.state?.expeditionAwayId,match:B.matchesDemand(founder,plan.categories[recipient.id])}));assert(A.offerSacrifice(p,plan,choice));
        assert.deepEqual(plan.ids,[founder.id]);
        assert.equal(plan.voluntarySwaps.length,1);
        assert.equal(A.state(p).volunteers[0].status,'promised');
        assert(B.available(founder,56));
        assert(!B.available(founder,63));
        assert(!plan.ids.includes(recipient.id));
    });
    test(16,'a councillor cannot volunteer to replace a child',()=>{
        const {p,founder,plan}=volunteerScenario();
        const child=setup.NPC.ensurePopulation().find(x=>x.alive!==false&&x.age<13);
        if(!child)return;
        plan.ids=[child.id];plan.categories={[child.id]:'children'};
        assert(!A.sacrificeOptions(p,plan).length);
        assert(!A.offerSacrifice(p,plan,{councillorId:founder.id,nomineeId:child.id}));
    });
    test(17,'a councillor does not volunteer to save a stranger',()=>{
        const {p,founder,recipient,plan}=volunteerScenario();
        founder.socialLinks=founder.socialLinks.filter(x=>x.targetId!==recipient.id);
        recipient.socialLinks=recipient.socialLinks.filter(x=>x.targetId!==founder.id);
        assert(!A.sacrificeOptions(p,plan).some(x=>x.councillorId===founder.id));
    });
    test(18,'volunteer swap does not change the official category or number required',()=>{
        const {p,plan,key}=volunteerScenario();const need=plan.demand[key];
        assert(A.offerSacrifice(p,plan,A.sacrificeOptions(p,plan)[0]));
        assert.equal(plan.demand[key],need);assert.equal(plan.ids.length,1);
        assert(!B.state().readDays['56']);
    });
    test(19,'a named volunteer is genuinely carried off and loses their protection',()=>{
        const {p,founder,recipient,plan}=volunteerScenario();
        const oldSeats=p.councilIds.slice();
        assert(A.offerSacrifice(p,plan,A.sacrificeOptions(p,plan)[0]));
        const record=JSON.parse(JSON.stringify(State.variables));State.variables=record;
        setup.WorldState.setClock(56,11,0);
        const result=B.resolve(56);
        assert(result?.deliveredIds.includes(founder.id));
        assert.equal(setup.NPC.personById(founder.id).disappearance.by,'burners');
        assert(setup.NPC.personById(recipient.id).alive!==false);
        const restored=C.ensurePolitics();A.settleSacrifices(restored);
        assert.equal(A.state(restored).volunteers[0].status,'taken');
        assert(!C.ensurePolitics().councilIds.includes(founder.id));
        assert.equal(oldSeats.length,7);
    });
    test(20,'founder dialogue and event outcome keys exist in four languages',()=>{
        fresh();for(const lang of ['fr','en','es','hu']){
            const dict=setup.translations[lang];
            for(const role of ['defense','supplies','food','care','negotiation','shelter'])
                for(let chapter=0;chapter<3;chapter++)assert(dict[`council.legacy101.${role}.${chapter}`],lang);
            for(const key of ['hearing','volunteer.promised','volunteer.taken','outsideScandal','removed'])
                assert(dict[`council.legacy101.${key}`],lang+' '+key);
        }
    });
}
