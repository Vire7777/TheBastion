export function registerCouncilAutonomy098Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    const test = (index, title, fn) => testAt(36700 + index, `v098 political autonomy: ${title}`, fn);
    const C=setup.CouncilHouse, A=setup.CouncilAutonomy,
        S=setup.CouncilSuccession,R=setup.CouncilCrisis;
    let sequence=0;
    const fresh=(day=60)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:11,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'political098-'+(++sequence),counters:{},persistent:{}}});
        State.passage='BastionCouncilHouse';
        const p=C.ensurePolitics();
        return {p,people:setup.NPC.ensurePopulation(),members:p.councilIds.map(id=>setup.NPC.personById(id))};
    };
    const proposal=(p,week=10)=>C.generateProposal(p,week);
    test(1,'every NPC proposal has an eligible actual sponsor and no invented seat',()=>{
        const {p}=fresh();const ids=p.councilIds.slice(),pr=p.proposal;
        assert.equal(ids.length,7);assert(pr.sponsorId098);assert(ids.includes(pr.sponsorId098));
        assert(Object.hasOwn(C.POLICY_AXES,pr.axis));assert.notEqual(pr.from,pr.target);
        assert.equal(p.playerCouncilSeat,undefined);assert.deepEqual(p.councilIds,ids);
    });
    test(2,'documented shortage affects the agenda, not the quantity of food or Council seats',()=>{
        const {p,people}=fresh();const affected=people.filter(C.isCouncilEligible)
            .filter(x=>!p.councilIds.includes(x.id)).slice(0,3);
        p.civicAffairs093={cases:[{id:'evidence-water098',day:60,kind:'water',status:'petition',
            affectedIds:affected.map(x=>x.id)}],endorsements:[],requests:{}};
        p.laws.resources=-1;
        const snapshot=affected.map(x=>setup.NPCEconomy.stock(x,'water'));
        const pr=proposal(p);assert.equal(pr.axis,'resources');assert.equal(pr.target,1);
        assert.equal(pr.crisisId098,'evidence-water098');
        assert.deepEqual(snapshot,affected.map(x=>setup.NPCEconomy.stock(x,'water')));
        assert.equal(p.councilIds.length,7);
    });
    test(3,'shortages without real affected inhabitants cannot direct Council agenda',()=>{
        const {p}=fresh();p.civicAffairs093={cases:[{id:'bad',day:60,kind:'food',status:'open',
            affectedIds:['fictional','ghost']}],requests:{},endorsements:[]};
        assert.equal(A.recentCrisis(p),null);
    });
    test(4,'a player proposal remains a player proposal without NPC appropriation',()=>{
        const {p}=fresh();const own={id:'player098',axis:'justice',from:0,target:1,
            playerProposed:true,week:11};A.decorateProposal(p,own);
        assert.equal(own.id,'player098');assert.equal(own.sponsorId098,undefined);
    });
    test(5,'a vote builds memory only from actual councillor ballots',()=>{
        const {p}=fresh();const pr=p.proposal;
        pr.status='resolved';pr.result='passed';pr.votes=p.councilIds.slice(0,3)
            .map((id,i)=>({personId:id,yes:i<2})).concat({personId:'ghost',yes:true});
        assert(A.afterVote(p,pr));const s=A.state(p);
        assert.equal(Object.keys(s.ties).length,3);
        const agreement=Object.values(s.ties).find(x=>x.agreements===1);
        assert(agreement&&agreement.alignment===1);
        assert(Object.values(s.ties).some(x=>x.disagreements===1&&x.alignment===-2));
        assert(Object.values(s.ties).every(x=>!x.memberIds.includes('ghost')));
    });
    test(6,'recording the same vote twice has no effect and memory remains bounded',()=>{
        const {p}=fresh();const pr=p.proposal;pr.status='resolved';pr.votes=p.councilIds
            .map(id=>({personId:id,yes:true}));
        assert(A.afterVote(p,pr));const original=JSON.stringify(A.state(p));
        assert(!A.afterVote(p,pr));assert.equal(JSON.stringify(A.state(p)),original);
    });
    test(7,'substantive disagreements lower but cap a councillor vote modifier',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;const pr=p.proposal;
        pr.sponsorId098=a;
        const x=setup.NPC.personById(b);const initial=A.voteModifier(x,pr,p);
        const key=[a,b].sort().join('|');A.state(p).ties[key]={memberIds:[a,b].sort(),alignment:-100,
            agreements:0,disagreements:20,lastDay:60};
        assert.equal(A.voteModifier(x,pr,p),-7);assert.equal(initial,0);
    });
    test(8,'the game preserves an individual conviction even in a public pact',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;const member=setup.NPC.personById(b);
        const pr=p.proposal;pr.sponsorId098=a;pr.axis='justice';
        A.state(p).pacts=[{memberIds:[a,b].sort(),axis:'justice',sinceDay:59,untilDay:89}];
        assert.equal(A.voteModifier(member,pr,p),2);
        assert(!p.playerCouncilSeat);assert.equal(p.councilIds.length,7);
    });
    test(9,'two observed common votes can produce an actual named temporary pact',()=>{
        const {p}=fresh();const s=A.state(p),[a,b]=p.councilIds;
        const first={id:'real-ballot-one',status:'resolved',result:'passed',axis:'labor',
            sponsorId098:a,votes:[{personId:a,yes:true},{personId:b,yes:true}]};
        const second={...first,id:'real-ballot-two'};
        assert(A.afterVote(p,first));assert.equal(s.pacts.length,0);
        assert(A.afterVote(p,second));assert.equal(s.pacts.length,1);
        assert.deepEqual(Array.from(s.pacts[0].memberIds),[a,b].sort());assert.equal(s.pacts[0].axis,'labor');
        assert.equal(s.pacts[0].fromProposalId,'real-ballot-two');
    });
    test(10,'political agreements expire without erasing old vote evidence',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        const s=A.state(p);s.pacts=[{memberIds:[a,b].sort(),axis:'labor',untilDay:61}];
        setup.WorldState.setClock(65,11,0);A.onTimeStep();
        assert.equal(s.pacts.length,0);assert.equal(p.councilIds.length,7);
    });
    test(11,'an NPC campaign uses a real living candidate and an actual voter, without teleportation',()=>{
        const {p}=fresh();p.councilIds.pop();S.reconcile(p);const v=p.vacancy094;
        assert(v?.candidateIds.length);const original=v.candidateIds.map(id=>({id,loc:setup.NPC.personById(id).state?.currentLocation}));
        assert(A.canvass(p));assert(v.canvass098?.length===1);
        const message=v.canvass098[0];
        assert(v.candidateIds.includes(message.candidateId));assert(p.councilIds.includes(message.recipientId));
        assert.equal(message.kind,'writtenDeclaration');
        for(const old of original)assert.equal(setup.NPC.personById(old.id).state?.currentLocation,old.loc);
        assert(!A.canvass(p));
    });
    test(12,'a written political declaration changes one cooptation score but cannot create a ballot',()=>{
        const {p}=fresh();p.councilIds.pop();S.reconcile(p);const v=p.vacancy094;
        A.canvass(p);const letter=v.canvass098[0];
        const m=setup.NPC.personById(letter.recipientId),c=setup.NPC.personById(letter.candidateId);
        const delta=A.candidateModifier(m,c,v);
        assert([-3,2,6].includes(delta));
        assert.equal(A.candidateModifier(setup.NPC.personById(p.councilIds.find(id=>id!==m.id)),c,v),0);
        assert.equal(v.votes.length,0);
    });
    test(13,'candidate petitions stay invalid after a candidacy closes',()=>{
        const {p}=fresh();p.councilIds.pop();S.reconcile(p);const v=p.vacancy094;
        v.status='filled';assert(!A.canvass(p));assert.equal(v.canvass098?.length||0,0);
    });
    test(14,'a player councillor is not replaced by an eighth NPC after a political initiative',()=>{
        const {p}=fresh();p.councilIds.pop();p.playerCouncilSeat={sinceDay:60,via:'cooptation'};
        const orig=p.councilIds.slice();
        const pr=proposal(p,11);assert(pr.sponsorId098);assert.equal(p.councilIds.length,6);
        assert.deepEqual(p.councilIds,orig);assert.equal(A.initiative(p,11)?.sponsorId!=='player',true);
    });
    test(15,'laws adopted on food and labor change deliberation, never fabricate a transfer',()=>{
        const {p,people}=fresh();const crew=people.filter(C.isCouncilEligible).slice(0,3);
        const members=p.councilIds.map(id=>setup.NPC.personById(id));
        for(const member of members)member.personality.empathy=44;
        const targets=crew.map(x=>x.id);
        const population=setup.NPC.ensurePopulation();
        const initial=population.reduce((sum,x)=>sum+setup.NPCEconomy.stock(x,'food'),0);
        p.laws.resources=1;
        const c={id:'law-098',kind:'food',status:'petition',affectedIds:targets,
            decisionDay:60,transfers:[]};
        assert(R.resolve(c));assert.equal(c.policyAtDecision.axis,'resources');assert.equal(c.policyAtDecision.position,1);
        assert(['approved','declined'].includes(c.status));
        const final=population.reduce((sum,x)=>sum+setup.NPCEconomy.stock(x,'food'),0);
        assert.equal(final,initial);
    });
    test(16,'majority decisions still require the pre-existing institutional votes',()=>{
        const {p}=fresh();const pr=p.proposal,orig=C.voteScore;
        let count=0;C.voteScore=()=>++count<=3?10:-10;
        try{C.resolvePoliticalVote(p);}finally{C.voteScore=orig;}
        assert.equal(pr.result,'rejected');assert.equal(pr.votes.length,7);
        assert.equal(p.laws[pr.axis],pr.from);
    });
    test(17,'current councillors survive a save/restore without spurious caucuses',()=>{
        const {p}=fresh();const ids=[...p.councilIds],state=A.state(p);
        state.pacts=[{memberIds:ids.slice(0,2),axis:'resources',sinceDay:60,untilDay:90}];
        const saved=JSON.parse(JSON.stringify(State.variables));
        State.variables=saved;
        const after=C.ensurePolitics();
        assert.deepEqual(Array.from(after.councilIds),ids);
        assert.equal(A.state(after).pacts.length,1);
        assert.deepEqual(Array.from(A.state(after).pacts[0].memberIds),ids.slice(0,2));
    });
    test(18,'new government initiatives do not introduce factions or a rival Council',()=>{
        const {p}=fresh();for(let week=10;week<30;week++){
            const pr=proposal(p,week);
            assert(p.councilIds.includes(pr.sponsorId098));
            assert(Object.hasOwn(C.POLICY_AXES,pr.axis));
            assert(pr.target!==pr.from);
        }
        assert.equal(p.councilIds.length,7);
    });
    test(19,'political history is capped after hundreds of votes',()=>{
        const {p}=fresh();for(let n=0;n<400;n++){
            const pr={id:'repeated-'+n,status:'resolved',axis:'resources',
                sponsorId098:p.councilIds[0],result:'passed',votes:p.councilIds.map(id=>({personId:id,yes:true}))};
            A.afterVote(p,pr);
        }
        const s=A.state(p);
        assert(s.records.length<=16);assert(Object.keys(s.ties).length<=21);
        assert(s.pacts.length<=8);
    });
    test(20,'chairmanship and Burner protection remain attached to the same existing seats',()=>{
        const {p}=fresh();const chair=p.chairId,ids=p.councilIds.slice();
        A.decorateProposal(p,p.proposal);
        assert.deepEqual(p.councilIds,ids);assert.equal(p.chairId,chair);
        for(const id of ids)assert.equal(setup.NPC.personById(id).councilRole,'councillor');
    });
}
