/* v0.2.017: world routines and observable, grounded, delayed testimony. */
export function registerNarrativeAftermath017Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 8900;
    const test = (name, fn) => testAt(order++, `v017 aftermath: ${name}`, fn);
    const reset = (seed = "after-017") => {
        resetExpeditionWorld({ day: 2, hour: 9, minute: 0, locationId: 4,
            bastionMapSeen: true, rngState: { version: 1, seed, counters: {}, persistent: {} } });
        return setup.NarrativeAftermath;
    };
    const day = n => setup.WorldState.setClock(n, 16, 0);
    function youthScenario(kind = "blame", roll = .5) {
        const A = reset(`after-${kind}-${roll}`), Y = setup.YouthLives;
        const pair = Y.candidates(2).find(p => kind !== "welcome" || p.immigrantA !== p.immigrantB);
        assert(pair, "genuine peer pair required");
        let a = pair.a, b = pair.b;
        if (kind === "welcome") { a = pair.immigrantA ? pair.b : pair.a; b = pair.immigrantA ? pair.a : pair.b; }
        const episode = Y.start(a, b, kind);
        assert(episode);
        const original = Y.roll;
        Y.roll = () => roll;
        try { day(episode.nextDay); assert(Y.advanceEpisode(episode, episode.nextDay)); }
        finally { Y.roll = original; }
        day(32);
        return { A, Y, a, b, episode };
    }
    test("no new resident, story or global RNG draw is created on an aftermath query", () => {
        const {A, b} = youthScenario();
        const beforeCount = setup.NPCState.population().length;
        const beforeCounters = JSON.stringify(State.variables.rngState.counters);
        A.pick(b); A.youthRoutine(b, 970, false);
        assert.equal(setup.NPCState.population().length, beforeCount);
        assert.equal(JSON.stringify(State.variables.rngState.counters), beforeCounters);
    });
    test("generosity may fade rather than becoming a scripted friendship", () => {
        const {Y, episode} = youthScenario("sharedWork", .99);
        assert.equal(episode.outcome,"drifted");
        assert(setup.EventLedger.findRecord(episode.lastEventId));
        assert.equal(Y.settleRelation(episode, "nonexistent"), false);
    });
    test("real young residents can speak about the day-2 incident at day 32", () => {
        const {A,Y,a,b,episode} = youthScenario();
        assert(!setup.EventLedger.knows(episode.lastEventId,"player"));
        const candidate = A.youthCandidate(b, A.state());
        assert(candidate && candidate.phase === "month" && candidate.eventId === episode.lastEventId);
        assert(candidate.values.other.includes(a.firstName));
        const previous = A.roll; A.roll = () => 0;
        try {
            const opening = A.decorate(b, {text:"ordinary",_ordinaryTopic247:"wellbeing"},{});
            assert(opening && opening.text.includes(a.firstName));
            assert(!setup.EventLedger.knows(episode.lastEventId,"player"));
            assert.equal(A.observeDisplayed(opening,"not actually displayed"),false);
            assert(!setup.EventLedger.knows(episode.lastEventId,"player"));
            assert(A.observeDisplayed(opening, opening.text));
            assert(setup.EventLedger.knows(episode.lastEventId,"player"));
            assert.equal(A.observeDisplayed(opening, opening.text),false);
            assert.equal(A.youthCandidate(b,A.state()),null,"same month account cannot be farmed");
        } finally { A.roll = previous; }
    });
    test("later NPC speech does not fire if a special reply was already staged", () => {
        const {A,b} = youthScenario();
        for (const guard of ["_npcStoryVoice","_npcBiography248","_npcPrivate245","_eventLedgerConversation","_youth209"])
            assert.equal(A.decorate(b,{text:"special",_ordinaryTopic247:"bastion",[guard]:{}},{}),null,guard);
        assert.equal(A.decorate(b,{text:"special",_ordinaryTopic247:"wellbeing",mode:"mentorOffer"},{}),null);
    });
    test("aftereffects change actual afternoon schedules, not school or work shifts", () => {
        const {A,Y,a,b,episode} = youthScenario("sharedWork",0);
        assert.equal(episode.outcome,"returnedHelp");
        const old = A.roll; A.roll = () => 0;
        try {
            for (const person of [a,b]) {
                assert.equal(A.youthRoutine(person,570,false),null,"morning learning remains protected");
                assert.equal(A.youthRoutine(person,900,true),null,"work shifts remain protected");
                const activeHour = person.age<=12 ? 960 : 1100;
                const routine = A.youthRoutine(person,activeHour,false);
                assert(routine && routine.activity === "socialising");
                assert.equal(routine.eventId, episode.lastEventId);
            }
        } finally { A.roll = old; }
    });
    test("resentment, disappearance and friendship lead to different real routines", () => {
        const {A,Y,a,b,episode} = youthScenario("blame",.99);
        assert.equal(episode.outcome,"worsened");
        const old = A.roll;A.roll = () => 0;
        try {
            const minute = b.age<=12 ? 960 : 1100;
            assert.equal(A.youthRoutine(b,minute,false).locationId, Number(b.homeLocation)||4);
            assert.equal(A.youthRoutine(a,a.age<=12 ? 960 : 1100,false).locationId,4);
            const away = b.state.expeditionAwayId; b.state.expeditionAwayId="outside";
            assert.equal(A.youthRoutine(b,minute,false),null);
            b.state.expeditionAwayId = away;
        } finally {A.roll = old;}
    });
    test("long aftereffects survive a JSON world-state roundtrip and expire", () => {
        const {A,Y,b,episode} = youthScenario();
        State.variables=JSON.parse(JSON.stringify(State.variables));
        day(60);
        assert(A.youthCandidate(setup.NPCState.personById(b.id),A.state()));
        day(112);
        assert.equal(A.youthCandidate(setup.NPCState.personById(b.id),A.state()),null);
    });
    test("a colleague can testify about a lost mentor without discovering the successor", () => {
        const A=reset("aftermath-mentor-1"), B=setup.BurnerPopulation;
        setup.Mentors.ensureAssignments();
        const entries=setup.Mentors.registry().map(entry=>({...entry,mentor:setup.Mentors.person(entry.skillId)}));
        const eligible=entries.find(entry=>entry.mentor && !B.occupationProtected(entry.mentor)
            && setup.NPCState.population().some(other=>other.id!==entry.mentor.id
                && Number(other.age)>=18 && Number(other.workLocation)>0
                && Number(other.workLocation)===Number(entry.mentor.workLocation)));
        assert(eligible);
        const victim=eligible.mentor;
        const colleague=setup.NPCState.population().find(other=>other.id!==victim.id
            && Number(other.age)>=18 && Number(other.workLocation)>0
            && Number(other.workLocation)===Number(victim.workLocation));
        assert(B.applyLoss(victim,7,7));
        day(35);
        const item=A.mentorCandidate(colleague,A.state());
        assert(item && item.type === "mentor" && item.otherId === victim.id && item.phase === "month");
        const original=A.roll;A.roll=()=>0;
        try {
            const response=A.decorate(colleague,{text:"ordinary",_ordinaryTopic247:"bastion"},{});
            assert(response && response.text.includes(victim.firstName));
            assert(!setup.EventLedger.knows(item.eventId,"player"));
            assert(A.observeDisplayed(response,response.text));
            assert(setup.EventLedger.knows(item.eventId,"player"));
            assert(!setup.Mentors.isDiscovered(eligible.skillId),"the successor must stay unknown");
        } finally {A.roll=original;}
    });
    test("an arriving stranger cannot claim first-hand memories of a mentor lost earlier", () => {
        const A=reset("aftermath-mentor-2"), B=setup.BurnerPopulation;
        setup.Mentors.ensureAssignments();
        const entry=setup.Mentors.registry().map(x=>({...x,mentor:setup.Mentors.person(x.skillId)}))
            .find(x=>x.mentor&&!B.occupationProtected(x.mentor));
        assert(entry && B.applyLoss(entry.mentor,7,7));
        const newcomer=B.addFamily({a:1,c:0,t:0,kind:"alone"},12)[0];
        day(35);
        assert.equal(A.mentorCandidate(newcomer,A.state()),null);
    });
    test("young people who were taken cannot speak; their survivor can remember", () => {
        const A=reset("aftermath-interrupted"), Y=setup.YouthLives;
        const pair=Y.candidates(2)[0];assert(pair);
        const episode=Y.start(pair.a,pair.b,"blame");
        assert(setup.BurnerPopulation.applyLoss(pair.b,3,3));
        day(episode.nextDay);
        assert(Y.advanceEpisode(episode,episode.nextDay));
        day(35);
        assert(A.youthCandidate(pair.a,A.state())?.kind === "taken");
        assert.equal(A.youthCandidate(pair.b,A.state()),null);
    });
    test("translations cover six actual youth outcomes and mentor's vacancy in four languages", () => {
        reset("aftermath-locales");
        for (const lang of ["en","fr","es","hu"]) {
            const copy=setup.translations[lang];
            for (const kind of ["returnedHelp","drifted","reconcile","resisted","worsened","taken"])
                for (const role of ["actor","target"])
                    assert(typeof copy[`aftermath017.youth.${kind}.${role}`]==="string"
                        && copy[`aftermath017.youth.${kind}.${role}`].length>30);
            for (const kind of ["vacant","replaced"])
                for (const role of ["close","colleague"])
                    assert(typeof copy[`aftermath017.mentor.${kind}.${role}`]==="string"
                        && copy[`aftermath017.mentor.${kind}.${role}`].length>30);
        }
    });
}
