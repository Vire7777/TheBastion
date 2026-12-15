/* SOUPIR v0.2.100: verify the original political promises against actual state. */
export function registerCouncilConcordance100Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld} = h;
    const C=setup.CouncilHouse,A=setup.CouncilConcordance;
    const test=(i,why,fn)=>testAt(36900+i,`v100 Council concordance: ${why}`,fn);
    let seq=0;
    const fresh=(d=50)=>{
        resetExpeditionWorld({day:d,hour:11,minute:0,locationId:11,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'concordance100-'+(++seq),counters:{},persistent:{}}});
        State.passage='BastionCouncilHouse';
        const p=C.ensurePolitics();return {p,boss:setup.UnderworldCareer.peekBoss(),
            voters:p.councilIds.map(id=>setup.NPC.personById(id))};
    };
    const supporter=(p)=>setup.NPC.ensurePopulation().find(x=>C.isCouncilEligible(x)
        &&!p.councilIds.includes(x.id));
    test(1,'seven seats and boss excluded from the original founding',()=>{
        const {p,boss}=fresh();assert.equal(p.councilIds.length,7);
        assert(!p.councilIds.includes(boss.id));assert(p.founderIds.length>0);
    });
    test(2,'each original founder receives a consistent personal contribution',()=>{
        const {p}=fresh();const records=A.ensureFounders(p);
        assert.equal(Object.keys(records).length,p.founderIds.length);
        for(const id of p.founderIds){const founder=setup.NPC.personById(id),r=records[id];
            assert(founder && r && r.id===id && r.role===A.founderRole(founder));
            assert(r.originAge>=18 && r.recordedDay===50);}
        assert.equal(JSON.stringify(records),JSON.stringify(A.ensureFounders(p)));
    });
    test(3,'founding biographies do not reassign or move living councillors',()=>{
        const {p,voters}=fresh();const ids=p.councilIds.slice();
        const before=voters.map(v=>v.state?.currentLocation);
        A.ensureFounders(p);A.ensureLinks(p);
        assert.deepEqual(ids,p.councilIds);
        assert.deepEqual(before,voters.map(v=>v.state?.currentLocation));
    });
    test(4,'a private deed unknown to the voter never boosts cooptation',()=>{
        const {p,voters}=fresh();const voter=voters[0],receiver=supporter(p);
        const original=setup.CouncilSuccession.playerScore(voter,p);
        p.civic={joinedDay:1,actions:[{day:40,kind:'food',personId:receiver.id}]};
        assert.equal(setup.CouncilSuccession.playerScore(voter,p),original);
        assert.equal(A.knownActs(voter,p).length,0);
    });
    test(5,'a public signed supporter counts; unrelated private deeds do not',()=>{
        const {p,voters}=fresh();const voter=voters[0],receiver=supporter(p);
        const baseline=setup.CouncilSuccession.playerScore(voter,p);
        p.civic={joinedDay:1,actions:[{day:42,kind:'food',personId:receiver.id}]};
        p.civicAffairs093={endorsements:[{id:receiver.id,day:43}]};
        assert(Math.abs(setup.CouncilSuccession.playerScore(voter,p)-baseline-5)<1e-9);
        assert.equal(A.knownActs(voter,p).length,0);
    });
    test(6,'a signed letter transmits documented testimony to ONE councillor',()=>{
        const {p,voters}=fresh();const receiver=supporter(p),voter=voters[0];
        p.civic={joinedDay:1,actions:[{day:45,kind:'food',personId:receiver.id}]};
        p.civicAffairs093={endorsements:[{id:receiver.id,day:46}]};
        setup.EventLedger.emit({id:'council-civic088:45:food:'+receiver.id,
            source:'player',family:'councilCivic',type:'residentAssisted',
            knownTo:['player',`npc:${receiver.id}`],actorIds:[receiver.id],
            truth:{kind:'food',residentId:receiver.id}});
        assert(A.fileLetter(voter.id,p.civic));
        assert.equal(A.knownActs(voter,p).length,1);
        assert.equal(A.knownActs(voters[1],p).length,0);
    });
    test(7,'no valid citizen testimony exists if the supposed witness is dead',()=>{
        const {p,voters}=fresh();const x=supporter(p);
        p.civicAffairs093={endorsements:[{id:x.id,day:45}]};
        assert.equal(A.knownSupport(voters[0],p),1);
        x.alive=false;assert.equal(A.knownSupport(voters[0],p),0);
    });
    test(8,'a boss without real public assistance cannot stand for a seat',()=>{
        const {p,boss}=fresh();boss.personality={...boss.personality,ambition:90};
        A.ensureLinks(p);assert(!A.bossWillStand(p,boss));
        assert(!setup.CouncilSuccession.candidates(p).some(x=>x.id===boss.id));
    });
    test(9,'a boss who materially helped can explicitly seek a future vacancy',()=>{
        const {p,boss}=fresh();boss.personality={...boss.personality,ambition:90};
        const receiver=supporter(p);assert(receiver);
        const s=A.state(p);s.consultations.push({bossId:boss.id,outcome:'delivery',
            transfer:{count:1,giverId:boss.id,receiverId:receiver.id}});
        assert(A.bossWillStand(p,boss));
        assert(setup.CouncilSuccession.candidates(p).some(x=>x.id===boss.id));
        assert(!p.councilIds.includes(boss.id));
    });
    test(10,'a councillor unaware of the boss connection receives no secret penalty',()=>{
        const {p,boss,voters}=fresh();A.ensureLinks(p);
        const know=new Set(A.linksFor(p,boss.id).map(x=>x.councillorId));
        const stranger=voters.find(x=>!know.has(x.id));
        if(stranger)assert.equal(A.bossCandidateModifier(stranger,boss,p),0);
    });
    test(11,'a Council consultation never creates another seat or public boss knowledge',()=>{
        const {p,boss}=fresh(55),voter=p.councilIds.map(id=>setup.NPC.personById(id))
            .find(x=>A.linksFor(p,boss.id).some(y=>y.councillorId===x.id)) || null;
        A.ensureLinks(p);
        const contact=A.linksFor(p,boss.id)[0];assert(contact);
        const chair=setup.NPC.personById(contact.councillorId);
        const seatIds=p.councilIds.slice();
        if(!setup.UnderworldSociety.staff().length)return;
        assert(A.startConsultation(p,boss,chair));
        assert.equal(A.state(p).pending.bossId,boss.id);
        assert.deepEqual(p.councilIds,seatIds);
        assert(!setup.EventLedger.knows(`council100:consult:55:${chair.id}`,'player'));
    });
    test(12,'a consultation response does not grant the boss a ballot',()=>{
        const {p,boss}=fresh(60);A.ensureLinks(p);
        const contact=A.linksFor(p,boss.id)[0];assert(contact);
        if(!setup.UnderworldSociety.staff().length)return;
        const delegate=setup.NPC.personById(contact.councillorId);
        assert(A.startConsultation(p,boss,delegate));
        setup.WorldState.setClock(62,11,0);
        assert(A.resolveConsultation(p,A.state(p).pending));
        assert.equal(A.state(p).consultations.length,1);
        assert(!A.state(p).pending);
        assert.equal(p.councilIds.length,7);
        assert(!p.councilIds.includes(boss.id));
    });
    test(13,'founder and consultation labels exist in all four locales',()=>{
        fresh();for(const lang of ['fr','en','es','hu']){
            const dict=setup.translations[lang];
            for(const role of ['defense','shelter','supplies','food','negotiation','care'])
                assert(dict['council.concord100.founder.'+role],lang+' '+role);
            assert(dict['council.concord100.title']);
        }
    });
    test(14,'reloading a save preserves founding records and Council seats',()=>{
        const {p}=fresh();A.ensureFounders(p);A.ensureLinks(p);
        const ids=p.councilIds.slice(),origins=JSON.stringify(p.councilOrigins);
        const roundtrip=JSON.parse(JSON.stringify(State.variables));
        State.variables=roundtrip;
        const restored=C.ensurePolitics();
        assert.equal(JSON.stringify(restored.councilIds),JSON.stringify(ids));
        assert.equal(JSON.stringify(restored.councilOrigins),origins);
        assert.equal(JSON.stringify(restored.concordance100.founders),JSON.stringify(p.concordance100.founders));
    });
    test(15,'founders retain distinct histories if their seats are inherited',()=>{
        const {p}=fresh();A.ensureFounders(p);const former=p.founderIds[0];
        const story=A.state(p).founders[former];
        setup.NPC.personById(former).alive=false;
        C.ensurePolitics();
        assert.equal(A.state(p).founders[former].role,story.role);
        assert(!p.councilIds.includes(former));
    });
    test(16,'a boss keeps credit for an actual material delivery after bounded reports expire',()=>{
        const {p,boss}=fresh(70);
        const s=A.state(p);
        s.bossService[boss.id]={deliveries:1,lastDay:65};
        s.consultations=Array.from({length:12},(_,i)=>({day:i+66,bossId:'unknown:'+i,outcome:'declined'}));
        assert(A.publicServiceByBoss(p,boss.id));
        boss.personality={...boss.personality,ambition:90};
        assert(A.bossWillStand(p,boss));
    });
    test(17,'a boss already sitting as councillor is never a nonvoting outsider',()=>{
        const {p,boss}=fresh(70);
        p.councilIds=p.councilIds.slice(0,6).concat(boss.id);
        const s=A.state(p);s.lastConsultDay=1;s.lastPulseDay=0;
        p.civicAffairs093={cases:[{id:'shortage:70',kind:'food',status:'open',day:70,affectedIds:[]}]};
        A.onTimeStep();
        assert.equal(s.pending,null);
        assert.equal(p.councilIds.length,7);
    });
}
