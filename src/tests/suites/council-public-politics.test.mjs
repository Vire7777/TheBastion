export function registerCouncilPolitics099Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    const test = (i,label,fn) => testAt(36800+i,`v099 public politics: ${label}`,fn);
    const C=setup.CouncilHouse, A=setup.CouncilPolitics,
        memory=setup.CouncilAutonomy;
    let sequence=0;
    const fresh = (today=60) => {
        resetExpeditionWorld({day:today,hour:11,minute:0,locationId:11,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            rngState:{version:1,seed:'political099-'+(++sequence),counters:{},persistent:{}}});
        State.passage='BastionCouncilHouse';
        const p=C.ensurePolitics(),people=setup.NPC.ensurePopulation();
        return {p,people,members:p.councilIds.map(id=>setup.NPC.personById(id))};
    };
    const noTime = fn => {const original=setup.GameTime.advance;
        setup.GameTime.advance=minutes=>({plannedMinutes:minutes,completedMinutes:minutes});
        try {return fn();} finally {setup.GameTime.advance=original;}};
    const vacate = ({p,members}) => {
        members[6].alive=false;
        C.ensurePolitics();
        const v=p.vacancy094;
        assert(v?.status==='open' && v.candidateIds.length>0);
        return v;
    };
    const moveAway = people => {
        for (const person of people) if (person.state) person.state.currentLocation=8;
    };
    const setHall = person => {person.state=person.state||{};person.state.currentLocation=11;};
    const adultPublic = (p,people,v) => people.filter(x=>C.isCouncilEligible(x)
        && !p.councilIds.includes(x.id) && !v.candidateIds.includes(x.id));
    const meetingSetup = (today=60) => {
        const f=fresh(today),v=vacate(f);
        moveAway(f.people);
        const candidate=setup.NPC.personById(v.candidateIds[0]);
        const publicPeople=adultPublic(f.p,f.people,v).slice(0,3);
        assert.equal(publicPeople.length,3);
        setHall(candidate);publicPeople.slice(0,2).forEach(setHall);
        return {...f,v,candidate,publicPeople};
    };
    test(1,'new records are empty and the canon has seven seats',()=>{
        const {p}=fresh(),s=A.state(p);
        assert.equal(p.councilIds.length,7);assert.equal(s.dialogues.length,0);
        assert.equal(s.breaks.length,0);assert(!p.playerCouncilSeat);
    });
    test(2,'different temperaments lead to distinct actual replies',()=>{
        const {members}=fresh(),p=members[0];
        p.personality={empathy:95,discipline:30,courage:30};assert.equal(A.voice(p),'compassionate');
        p.personality={empathy:30,discipline:95,courage:30};assert.equal(A.voice(p),'stern');
        p.personality={empathy:45,discipline:45,courage:45};assert.equal(A.voice(p),'cautious');
    });
    test(3,'a discussion requires physical presence, not merely a seat',()=>{
        const {members}=fresh(),member=members[0];
        member.state.currentLocation=10;assert(!A.canDiscuss(member.id));
        setHall(member);assert(A.canDiscuss(member.id));
        setup.WorldState.setLocationId(10);assert(!A.canDiscuss(member.id));
    });
    test(4,'a recorded conversation takes 15 minutes and is not repeatable',()=>{
        const {p,members}=fresh(),member=members[0];setHall(member);
        let minutes=0;const original=setup.GameTime.advance;
        setup.GameTime.advance=n=>{minutes+=n;return {completedMinutes:n};};
        try {assert(A.discuss(member.id));} finally {setup.GameTime.advance=original;}
        assert.equal(minutes,15);assert(!A.canDiscuss(member.id));
        const record=A.state(p).dialogues[0];assert.equal(record.proposalId,p.proposal.id);
        assert.equal(record.personId,member.id);assert.equal(record.kind,'councillor');
        assert(p.councilIds.includes(member.id));
    });
    test(5,'an unheard opinion is not stored or mistaken for a ballot',()=>{
        const {p,members}=fresh(),member=members[0];setHall(member);
        assert.equal(A.state(p).dialogues.length,0);
        assert.equal(p.proposal.votes.length,0);
        assert.equal(A.canDiscuss(member.id),true);
        assert.equal(A.state(p).dialogues.length,0);
    });
    test(6,'any visiting resident can ask a councillor; no seat is granted',()=>{
        const {p,members}=fresh(),member=members[0];setHall(member);
        assert(!p.playerCouncilSeat);assert(noTime(()=>A.discuss(member.id)));
        assert.equal(p.councilIds.length,7);assert(!p.playerCouncilSeat);
    });
    test(7,'a candidate is questioned only while physically present and vacancy open',()=>{
        const f=meetingSetup(),{candidate,v,p}=f;
        assert(A.canAskCandidate(candidate.id));
        setHall(candidate);assert(noTime(()=>A.askCandidate(candidate.id)));
        assert.equal(A.state(p).dialogues.at(-1).vacancyId,v.id);
        assert(!A.canAskCandidate(candidate.id));
        assert.equal(v.votes.length,0);assert(!p.playerCouncilSeat);
    });
    test(8,'candidate must not be invited by a menu when elsewhere',()=>{
        const f=meetingSetup(),{candidate}=f;
        candidate.state.currentLocation=10;
        assert(!A.canAskCandidate(candidate.id));
        assert(!noTime(()=>A.askCandidate(candidate.id)));
    });
    test(9,'public meeting requires a real present candidate plus at least two adult listeners',()=>{
        const f=meetingSetup(),{p,v,candidate,publicPeople}=f;
        publicPeople[1].state.currentLocation=8;
        assert(!A.tryMeeting(p));assert.equal((v.meetings099||[]).length,0);
        publicPeople[1].state.currentLocation=11;
        setup.WorldState.setClock(60,12,0);
        assert(A.tryMeeting(p));assert.equal(v.meetings099.length,1);
        const meeting=v.meetings099[0];
        assert.equal(meeting.candidateId,candidate.id);
        assert(meeting.listenerIds.includes(publicPeople[0].id));
        assert(meeting.listenerIds.includes(publicPeople[1].id));
        assert.equal(meeting.venueId,11);
    });
    test(10,'no meetings with people marked as minors',()=>{
        const f=meetingSetup(),{p,v,publicPeople}=f;
        publicPeople[1].age=17;
        assert(!A.tryMeeting(p));assert.equal((v.meetings099||[]).length,0);
    });
    test(11,'one meeting per day, no duplicate crowd, and no invented money',()=>{
        const f=meetingSetup(),{p,people,v}=f;
        const money=setup.Economy.tokens(),ids=p.councilIds.slice();
        assert(A.tryMeeting(p));assert(!A.tryMeeting(p));
        setup.WorldState.setClock(60,16,0);assert(!A.tryMeeting(p));
        assert.equal(v.meetings099.length,1);assert.equal(setup.Economy.tokens(),money);
        assert.deepEqual(p.councilIds,ids);
        assert(v.meetings099[0].listenerIds.every(id=>people.some(x=>x.id===id)));
    });
    test(12,'absence of an actual candidate prevents a public event',()=>{
        const f=meetingSetup(),{p,v,candidate}=f;
        candidate.state.currentLocation=8;
        assert(!A.tryMeeting(p));assert.equal((v.meetings099||[]).length,0);
    });
    test(13,'a physically attending councillor alone gains the campaign benefit',()=>{
        const f=meetingSetup(),{p,v,candidate,members}=f;
        members[0].state.currentLocation=11;
        assert(A.tryMeeting(p));
        const m=v.meetings099[0];assert(m.listenerIds.includes(members[0].id));
        assert.equal(A.candidateModifier(members[1],candidate,v),0);
        assert([-3,0,4].includes(A.candidateModifier(members[0],candidate,v)));
        assert.equal(A.candidateModifier({id:'absent'},candidate,v),0);
    });
    test(14,'the candidate is never moved to speak elsewhere',()=>{
        const f=meetingSetup(),{p,candidate,publicPeople}=f;
        const locations=[candidate,...publicPeople].map(x=>x.state.currentLocation);
        A.tryMeeting(p);
        assert.deepEqual([candidate,...publicPeople].map(x=>x.state.currentLocation),locations);
    });
    test(15,'a recorded pact actually breaks on conflicting ballots on the SAME issue',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        const s=memory.state(p);
        s.pacts=[{memberIds:[a,b].sort(),axis:'resources',sinceDay:48,untilDay:95}];
        const pr={id:'split099',axis:'resources',status:'resolved',result:'passed',
            votes:[{personId:a,yes:true},{personId:b,yes:false}]};
        assert(memory.afterVote(p,pr));assert.equal(s.pacts.length,0);
        assert.equal(A.state(p).breaks.length,1);assert(A.cooldown(p,a,b,'resources'));
    });
    test(16,'no breakup on a different policy axis',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        const pact={memberIds:[a,b].sort(),axis:'justice',sinceDay:48,untilDay:95};
        memory.state(p).pacts=[pact];
        const pr={id:'different099',axis:'commerce',status:'resolved',result:'passed',
            votes:[{personId:a,yes:true},{personId:b,yes:false}]};
        memory.afterVote(p,pr);assert.equal(memory.state(p).pacts.length,1);
        assert.equal(A.state(p).breaks.length,0);
    });
    test(17,'an absent ballot cannot be interpreted as dissent',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        memory.state(p).pacts=[{memberIds:[a,b].sort(),axis:'resources',sinceDay:48,untilDay:95}];
        const pr={id:'abstained099',axis:'resources',status:'resolved',result:'rejected',
            votes:[{personId:a,yes:true}]};memory.afterVote(p,pr);
        assert.equal(memory.state(p).pacts.length,1);assert.equal(A.state(p).breaks.length,0);
    });
    test(18,'agreement is not broken by two matching real ballots',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        memory.state(p).pacts=[{memberIds:[a,b].sort(),axis:'resources',sinceDay:48,untilDay:95}];
        memory.afterVote(p,{id:'matching099',axis:'resources',status:'resolved',result:'passed',
            sponsorId098:a,votes:[{personId:a,yes:true},{personId:b,yes:true}]});
        assert.equal(A.state(p).breaks.length,0);
    });
    test(19,'two former allies have a bounded 21-day cooling-off period',()=>{
        const {p}=fresh();const [a,b]=p.councilIds;
        A.state(p).breaks.push({day:60,axis:'resources',memberIds:[a,b]});
        assert(A.cooldown(p,a,b,'resources'));
        setup.WorldState.setClock(80,11,0);assert(A.cooldown(p,b,a,'resources'));
        setup.WorldState.setClock(81,11,0);assert(!A.cooldown(p,a,b,'resources'));
    });
    test(20,'serialized political memories survive without changing real seats',()=>{
        const {p,members}=fresh();setHall(members[0]);noTime(()=>A.discuss(members[0].id));
        const ids=p.councilIds.slice();const saved=JSON.parse(JSON.stringify(State.variables));
        State.variables=saved;const restored=C.ensurePolitics();
        assert.equal(JSON.stringify(restored.councilIds),JSON.stringify(ids));
        assert.equal(A.state(restored).dialogues.length,1);
    });
    test(21,'history remains bounded even after many public dialogues and breaks',()=>{
        const {p}=fresh(),s=A.state(p),pair=p.councilIds.slice(0,2);
        for(let n=0;n<300;n++){
            s.dialogues.push({day:59,personId:pair[0],kind:'councillor',proposalId:'old-'+n});
            s.breaks.push({day:59,memberIds:pair,axis:'resources'});
        }
        setup.WorldState.setClock(60,19,0);A.onTimeStep();
        assert(s.dialogues.length<=20);assert(s.breaks.length<=12);
    });
    test(22,'all four languages translate every emotional position and action',()=>{
        fresh();for(const lang of ['en','fr','es','hu']){
            const lex=setup.translations[lang];
            for(const key of ['title','ask','askCandidate','meeting','break','quiet'])
                assert(lex['council.politics099.'+key],lang+':'+key);
            for(const kind of ['councillor','candidate'])for(const voice of ['stern','cautious','compassionate'])
                for(const stance of kind==='candidate'?['support','oppose']:['support','oppose','uncertain'])
                    assert(lex[`council.politics099.${kind}.${voice}.${stance}`],lang+':'+kind+':'+voice+':'+stance);
        }
    });
    test(24,'campaigns also happen at the market without moving people to Council',()=>{
        const f=meetingSetup(),{p,candidate,publicPeople,v}=f;
        candidate.state.currentLocation=4;
        publicPeople.slice(0,2).forEach(person=>person.state.currentLocation=4);
        assert(A.tryMeeting(p));assert.equal(v.meetings099[0].venueId,4);
        assert.equal(candidate.state.currentLocation,4);
        assert.equal(publicPeople[0].state.currentLocation,4);
    });
    test(25,'a councillor cites only documented affected residents, never a fabricated shortage',()=>{
        const {p,members,people}=fresh(),member=members[0];setHall(member);
        const affected=people.filter(x=>C.isCouncilEligible(x)).slice(0,3);
        p.civicAffairs093={cases:[{id:'actualShortage099',kind:'water',day:60,status:'petition',
            affectedIds:affected.map(x=>x.id)}]};
        p.proposal.crisisId098='actualShortage099';
        assert(noTime(()=>A.discuss(member.id)));
        const record=A.state(p).dialogues.at(-1);
        assert.equal(record.affectedCount,3);assert.equal(record.crisisKind,'water');
        assert.equal(record.crisisId,'actualShortage099');
    });
    test(26,'a formerly allied councillor recalls the actual split without naming strangers',()=>{
        const {p,members}=fresh(),member=members[0],other=members[1];setHall(member);
        const state=A.state(p);
        state.breaks.push({day:59,axis:p.proposal.axis,memberIds:[member.id,other.id],
            reason:'opposedBallots',proposalId:'actualBallot099'});
        assert(noTime(()=>A.discuss(member.id)));
        assert.equal(state.dialogues.at(-1).formerAllyId,other.id);
    });
    test(27,'a real campaign meeting remains in public history after a seat is filled',()=>{
        const {p,v,candidate}=meetingSetup();
        assert(A.tryMeeting(p));
        const savedMeeting=v.meetings099[0];
        assert.equal(A.state(p).meetingsHistory.length,1);
        assert.equal(A.state(p).meetingsHistory[0].candidateId,candidate.id);
        v.status='filled';
        assert.equal(A.state(p).meetingsHistory.length,1);
        assert.equal(A.state(p).meetingsHistory[0].venueId,savedMeeting.venueId);
        const restored=JSON.parse(JSON.stringify(p));
        assert.equal(A.state(restored).meetingsHistory.length,1);
        assert.equal(A.state(restored).meetingsHistory[0].vacancyId,v.id);
    });
    test(28,'public meeting history is bounded and old entries expire without losing seats',()=>{
        const {p}=fresh(),state=A.state(p),seats=p.councilIds.slice();
        for(let n=0;n<40;n++)state.meetingsHistory.push({day:1+n,venueId:4,candidateId:'npc-'+n,listenerIds:['npc-a','npc-b']});
        setup.WorldState.setClock(230,19,0);
        A.onTimeStep();
        assert.equal(state.meetingsHistory.length,0);
        assert.deepEqual(p.councilIds,seats);
    });
    test(23,'records are appended only by real interactions and votes, never by reading the UI',()=>{
        const {p}=fresh();
        const state=A.state(p);assert.equal(state.dialogues.length,0);
        assert.equal(state.breaks.length,0);
        assert.equal((p.vacancy094?.meetings099||[]).length,0);
    });
}
