/* Grounded counter-accounts and discoverable aftermaths for existing incidents. */
export function registerTwoPerspectives018Tests(h) {
    const {testAt, assert, setup, State, context, resetExpeditionWorld} = h;
    let order = 8950;
    const test = (name, fn) => testAt(order++, `v018 perspectives: ${name}`, fn);
    const reset = (seed = "two-perspectives-018") => {
        resetExpeditionWorld({ day: 2, hour: 9, minute: 0, locationId: 4,
            bastionMapSeen: true, rngState: { version: 1, seed, counters: {}, persistent: {} } });
        return setup.TwoPerspectives;
    };
    const day = n => setup.WorldState.setClock(n, 16, 0);
    function scenario(kind = "blame", roll = 0.9) {
        const P = reset(`perspectives-${kind}-${roll}`);
        const Y = setup.YouthLives, A = setup.NarrativeAftermath;
        const pair = Y.candidates(2)[0];
        assert(pair);
        const ep = Y.start(pair.a, pair.b, kind);
        assert(ep);
        const previous = Y.roll;
        Y.roll = () => roll;
        try { day(ep.nextDay); assert(Y.advanceEpisode(ep, ep.nextDay)); }
        finally { Y.roll = previous; }
        // v055: unobserved youth testimony is discoverable within 30 days.
        day(25);
        return {P, Y, A, a: pair.a, b: pair.b, ep};
    }
    function firstAccount(s) {
        const {A, b, ep} = s;
        const old = A.roll;
        A.roll = () => 0;
        try {
            const result = A.decorate(b, {text: "ordinary", _ordinaryTopic247: "wellbeing"}, {});
            assert(result && result.text);
            assert.equal(setup.EventLedger.knows(ep.lastEventId, "player"), false);
            assert(A.observeDisplayed(result, result.text));
            assert(setup.EventLedger.knows(ep.lastEventId, "player"));
            return result;
        } finally { A.roll = old; }
    }
    test("a hidden incident gives a nameless hint without revealing it", () => {
        const {P, b, ep} = scenario();
        const count = setup.NPCState.population().length;
        const rng = JSON.stringify(State.variables.rngState.counters);
        const original = P.roll;
        P.roll = () => 0;
        try {
            const hint = P.hint(b);
            assert(hint && !hint.includes(ep.actorId) && !hint.includes(ep.targetId));
            assert(!hint.includes(b.firstName));
            assert(!setup.EventLedger.knows(ep.lastEventId, "player"));
            assert.equal(P.find(b), null);
            assert.equal(setup.NPCState.population().length, count);
            assert.equal(JSON.stringify(State.variables.rngState.counters), rng);
        } finally { P.roll = original; }
    });
    test("only a displayed first witness unlocks a targeted question", () => {
        const s = scenario();
        const {P, A, b, a, ep} = s;
        const old = A.roll; A.roll = () => 0;
        try {
            const staged = A.decorate(b, {text: "ordinary", _ordinaryTopic247: "bastion"}, {});
            assert(staged);
            assert.equal(P.find(a), null);
            assert.equal(P.actionGroups(a).length, 0);
            assert.equal(A.observeDisplayed(staged, "different text"), false);
            assert.equal(P.actionGroups(a).length, 0);
            assert(A.observeDisplayed(staged, staged.text));
            const offered = P.actionGroups(a);
            assert.equal(offered.length, 1);
            assert.equal(offered[0].actions[0].id, `perspective018:ask:${ep.lastEventId}`);
        } finally { A.roll = old; }
    });
    test("the second account reaches the actual conversation DOM before committing", () => {
        const s = scenario();
        const {P, a, b, ep} = s;
        firstAccount(s);
        const groups = setup.ConversationProviders.actionGroups(a, {playerLocation: 4});
        const action = groups.flatMap(group => group.actions || []).find(entry =>
            String(entry.id).startsWith("perspective018:ask:"));
        assert(action);
        assert.equal(setup.NPC.isFullNameKnown(b), false,
            "first witness is not magically named just by finding the action");
        const answer = setup.GameModal.dispatchConversationAction(a, action.id, {text: "talk"});
        assert(answer?._npcPerspective018);
        const before = setup.EventLedger.findRecord(ep.lastEventId).perceptions.player;
        assert.equal(before.sourceId, b.id);
        assert.equal(before.corroboratingAccounts, undefined);
        assert.equal(P.state().answered[`${ep.lastEventId}:${a.id}`], undefined);
        const visible = setup.GameModal.conversationPersonVisible;
        setup.GameModal.conversationPersonVisible = () => true;
        try {
            const root = context.document.createElement("div");
            setup.GameModal.renderConversationContent(root, a, answer, true, 4, () => {});
            const text = root.children.find(child => child.className === "conversation-opening")?.textContent;
            assert(text && text === answer.text && text.length > 45);
            const perception = setup.EventLedger.findRecord(ep.lastEventId).perceptions.player;
            assert.equal(perception.sourceId, b.id, "first account must not be overwritten");
            assert.equal(perception.corroboratingAccounts.length, 1);
            assert.equal(perception.corroboratingAccounts[0].sourceId, a.id);
            assert.equal(P.state().answered[`${ep.lastEventId}:${a.id}`], 25);
            assert.equal(setup.NPC.isFullNameKnown(b), true,
                "the second speaker can say the original witness name when actually heard");
            assert.equal(P.actionGroups(a).length, 0);
            assert.equal(P.observeDisplayed(answer, text), false);
        } finally { setup.GameModal.conversationPersonVisible = visible; }
    });
    test("neither asking nor previewing awards a second testimony", () => {
        const s = scenario();
        const {P, a, ep} = s;
        firstAccount(s);
        const result = P.answer(a, `perspective018:ask:${ep.lastEventId}`);
        assert(result._npcPerspective018);
        assert.equal(P.observeDisplayed(result, "wrong displayed text"), false);
        assert.equal(P.state().answered[`${ep.lastEventId}:${a.id}`], undefined);
        assert.equal(setup.EventLedger.findRecord(ep.lastEventId).perceptions.player.corroboratingAccounts, undefined);
    });
    test("rumours and generic knowledge never unlock a first-hand cross examination", () => {
        const {P, a, ep} = scenario();
        setup.EventLedger.teach(ep.lastEventId, "player", {sourceId: "street", firsthand: false,
            reliability: "rumoured"});
        assert.equal(P.find(a), null);
        setup.EventLedger.teach(ep.lastEventId, "player", {sourceId: ep.targetId,
            firsthand: false, reliability: "personalAccount"});
        assert.equal(P.find(a), null);
        setup.EventLedger.teach(ep.lastEventId, "player", {sourceId: "some-other-resident",
            firsthand: true, reliability: "personalAccount"});
        assert.equal(P.find(a), null);
    });
    test("second witness cannot be someone else or be taken by the Burners", () => {
        const s = scenario();
        const {P, a, ep} = s;
        firstAccount(s);
        const third = setup.NPCState.population().find(p => p.alive && p.id !== a.id && p.id !== s.b.id);
        assert(third && P.find(third) == null);
        a.alive = false;
        assert.equal(P.find(a), null);
        assert.equal(P.actionGroups(a).length, 0);
        assert.equal(P.answer(a, `perspective018:ask:${ep.lastEventId}`)._npcPerspective018, undefined);
    });
    test("the second perspective is not offered after the 90-day story window", () => {
        const s = scenario();
        firstAccount(s);
        day(94);
        assert.equal(s.P.find(s.a), null);
        assert.equal(s.P.actionGroups(s.a).length, 0);
    });
    test("second testimony survives a world-state JSON save and reload", () => {
        const s = scenario();
        const {P, a, ep} = s;
        firstAccount(s);
        const response = P.answer(a, `perspective018:ask:${ep.lastEventId}`);
        assert(P.observeDisplayed(response, response.text));
        State.variables = JSON.parse(JSON.stringify(State.variables));
        const restored = setup.NPCState.personById(a.id);
        assert.equal(P.find(restored), null);
        assert.equal(P.state().answered[`${ep.lastEventId}:${a.id}`], 25);
        assert.equal(setup.EventLedger.findRecord(ep.lastEventId).perceptions.player.corroboratingAccounts.length, 1);
    });
    test("other firsthand YouthLives testimony also enables an independent view", () => {
        const {P, Y, a, b, ep} = scenario();
        const prior = Y.roll;Y.roll = () => 0.5;
        try {
            // v060 chronology: a resident cannot recount the ending before
            // the player has heard the real opening from that witness.
            const opening = Y.account(b);
            assert.equal(opening?._youth209?.eventId, `${ep.id}:begin`);
            assert(Y.observeDisplayed(opening, opening.text));
            assert(!setup.EventLedger.knows(ep.lastEventId, "player"), 'the ending is not yet firsthand knowledge');
            day(26);
            const outcome = Y.account(b);
            assert.equal(outcome?._youth209?.eventId, ep.lastEventId);
            assert(Y.observeDisplayed(outcome, outcome.text));
            assert(P.find(a));
        } finally { Y.roll = prior; }
    });
    test("followup labels and subjective accounts exist in four languages", () => {
        scenario();
        const required = ["ask", "askUnknown", "askMentor", "unavailable", "hint.help", "hint.drift",
            "hint.mend", "hint.strain", "hint.loss", "hint.mentor"];
        for (const kind of ["sharedWork", "welcome", "blame", "exclude"])
            for (const role of ["actor", "target"]) required.push(`${kind}.${role}`);
        for (const outcome of ["returnedHelp", "drifted", "reconcile", "resisted", "worsened"])
            required.push(`outcome.${outcome}`);
        for (const kind of ["replaced", "vacant"])
            for (const role of ["colleague", "close"]) required.push(`mentor.${kind}.${role}`);
        for (const lang of ["fr", "en", "es", "hu"])
            for (const key of required)
                assert(String(setup.translations[lang][`perspective018.${key}`] || "").length >= 12,
                    `${lang}:${key}`);
    });
    test("another colleague can recount an actual lost mentor without naming the successor", () => {
        const P = reset("perspective-mentor-2"), A = setup.NarrativeAftermath,
            B = setup.BurnerPopulation;
        setup.Mentors.ensureAssignments();
        const eligible = setup.Mentors.registry().map(entry => ({
            ...entry, mentor: setup.Mentors.person(entry.skillId)
        })).find(entry => entry.mentor && !B.occupationProtected(entry.mentor)
            && setup.NPCState.population().filter(p => p.id !== entry.mentor.id
                && Number(p.age) >= 18 && Number(p.workLocation) > 0
                && Number(p.workLocation) === Number(entry.mentor.workLocation)).length >= 2);
        assert(eligible, "need a genuine mentor with at least two resident colleagues");
        const colleagues = setup.NPCState.population().filter(p => p.id !== eligible.mentor.id
            && Number(p.age) >= 18 && Number(p.workLocation) > 0
            && Number(p.workLocation) === Number(eligible.mentor.workLocation));
        assert(B.applyLoss(eligible.mentor, 7, 7));
        day(35);
        const previous = A.roll;A.roll = () => 0;
        try {
            const first = A.decorate(colleagues[0], {text: "ordinary", _ordinaryTopic247: "wellbeing"}, {});
            assert(first?._npcAftermath017?.type === "mentor");
            assert(A.observeDisplayed(first, first.text));
        } finally { A.roll = previous; }
        const next = P.find(colleagues[1]);
        assert(next && next.type === "mentor");
        const result = P.answer(colleagues[1], `perspective018:ask:${next.record.id}`);
        assert(result?._npcPerspective018?.type === "mentor");
        assert(result.text.includes(eligible.mentor.firstName));
        assert(P.observeDisplayed(result, result.text));
        assert(!setup.Mentors.isDiscovered(eligible.skillId));
        assert.equal(P.find(colleagues[1]), null);
    });
}
