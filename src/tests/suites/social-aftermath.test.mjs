export function registerSocialAftermathTests(h) {
    const { testAt, assert, reset, setup, State } = h;
    let order = 865;
    const test = (label, fn) => testAt(order++, `social aftermath: ${label}`, fn);
    const person = (id, age = 34) => ({
        id, age, alive: true, firstName: `Resident${id}`, lastName: "Test",
        knowledge: { nameLevel: 2, occupationLevel: 0, traits: [] },
        playerRelation: {}, personality: {}, traits: [], socialLinks: [],
        state: { currentLocation: 7, activity: "resting", mood: "neutral" }
    });
    const world = (...people) => reset({
        day: 3, hour: 14, locationId: 7,
        npcPopulation: people, npcPopulationGenerated: true
    });
    const emit = (id, npc, kind = "grudge", other = {}) => setup.EventLedger.emit({
        id, source: "context", family: "olderStory", type: "sceneResolution",
        actorIds: [npc.id], witnessIds: [npc.id], knownTo: ["player"],
        truth: { culpritId: "hidden-other" },
        social: [{ personId: npc.id, kind, scene: "locker" }], ...other
    });

    test("old scenes create a delayed memory, not an instant second reward", () => {
        const a = person("a"); const b = person("b"); world(a,b);
        const before = setup.Economy.tokens();
        const event = emit("older-case", a);
        assert.equal(a.socialAftermath.length, 1);
        assert.equal(b.socialAftermath, undefined);
        assert.equal(setup.SocialAftermath.next(a), null);
        assert.equal(setup.Economy.tokens(), before);
        assert.equal(setup.EventLedger.emit({ id: event.id, social: [{ personId: b.id, kind: "grudge" }] }), null);
        assert.equal(a.socialAftermath.length, 1);
        assert.equal(setup.EventLedger.forObserver("player").some(entry => JSON.stringify(entry).includes("hidden-other")), false);
    });

    test("actor listed but not informed never reacts to the event", () => {
        const a = person("a"); world(a);
        setup.EventLedger.emit({ id: "unwitnessed", actorIds: [a.id], knownTo: ["player"],
            social: [{ personId: a.id, kind: "grudge", scene: "quarrel" }] });
        assert.equal(a.socialAftermath, undefined);
        assert.equal(setup.EventLedger.knows("unwitnessed", "npc:a"), false);
    });

    test("mere rumour does not become certain knowledge and explicit perception can trigger a response", () => {
        const a = person("a"); world(a);
        setup.EventLedger.emit({ id: "accusation", actorIds: [a.id], knownTo: ["player"],
            truth: { secret: "someone else stole the tools" },
            social: [{ personId: a.id, kind: "grudge", scene: "quarrel" }] });
        setup.EventLedger.teach("accusation", "npc:a", { claim: "the player was there" });
        assert.equal(a.socialAftermath, undefined, "hearsay alone does not certify the grievance");
        setup.EventLedger.teach("accusation", "npc:a", { claim: "player was to blame", socialKind: "grudge" });
        assert.equal(a.socialAftermath.length, 1);
        assert.equal(setup.EventLedger.forObserver("npc:a")[0].account.claim, "player was to blame");
        assert(!JSON.stringify(setup.EventLedger.forObserver("npc:a")).includes("someone else stole"));
        setup.EventLedger.teach("accusation", "npc:a", { claim: "still believes it", socialKind: "grudge" });
        assert.equal(a.socialAftermath.length, 1);
    });

    test("reactions only emerge after two in-world days", () => {
        const a = person("a"); world(a); emit("then", a, "gratitude");
        setup.WorldState.setClock(4, 9, 0);
        assert.equal(setup.SocialAftermath.next(a), null);
        setup.WorldState.setClock(5, 9, 0);
        assert.equal(setup.SocialAftermath.next(a).eventId, "then");
        const initial = setup.ConversationProviders.list().find(provider => provider.id === "socialAftermath").initialResult(a, {});
        assert.equal(initial.mode, "socialAftermath");
        assert(initial.text.includes("locker") || initial.text.includes("casier") || initial.text.length > 20);
        const responseMode = setup.ConversationProviders.list().find(provider => provider.id === "socialAftermath").mode(a, initial, {});
        assert.equal(responseMode.preemptActive, true);
        assert.equal(responseMode.groups[0].actions.length, 3);
    });

    test("reaction dialogue changes actual relations exactly once", () => {
        const a = person("a"); world(a); emit("slander", a, "grudge");
        setup.WorldState.setClock(5, 9, 0);
        const opening = setup.SocialAftermath.opening(a);
        const first = setup.ConversationProviders.resolveAction(a, `aftermath:${opening.echoId}:answer`);
        assert.equal(first.handled, true);
        assert.equal(first.result.mode, "socialAftermathResolved");
        assert.equal(setup.SocialAftermath.next(a), null);
        const ledgerCount = setup.EventLedger.ensure().records.length;
        const second = setup.SocialAftermath.respond(a, opening.echoId, "answer");
        assert.equal(second.endConversation, true);
        assert.equal(setup.EventLedger.ensure().records.length, ledgerCount);
        assert.equal(a.socialAftermath[0].status, "resolved");
        assert(setup.Chronicle.entries().some(item => item.family === "socialAftermath"));
    });

    test("author deliberately controls which disputants remember which side", () => {
        const a = person("a"), b = person("b"); world(a,b);
        const event = setup.EventLedger.contextResult({
            instanceId: "dispute-9", eventId: "everyday_debt_argument", family: "everyday_social",
            actorIds: [a.id,b.id]
        }, { outcome: "side", title:"Argument",text:"The player sided with A", details: {} }, {}, null, true);
        assert.equal(event.social.length, 2);
        assert.equal(a.socialAftermath[0].kind, "gratitude");
        assert.equal(b.socialAftermath[0].kind, "grudge");
        assert.equal(setup.EventLedger.emit({ id: "scene:dispute-9" }), null);
    });

    test("old locker and small-debt outcomes emit authored social signals", () => {
        const a = person("a"); world(a);
        const locker = setup.EventLedger.contextResult({ instanceId: "locker-9", eventId: "arc_locker47", family: "locker47", actorIds: [a.id] },
            { outcome: "reported", text: "He was reported", title: "Locker 47", details: {} }, {}, null, true);
        assert.equal(locker.social[0].kind, "grudge");
        const debt = setup.EventLedger.contextResult({ instanceId: "loan-5", eventId: "arc_small_debt", family: "small_debt", actorIds: [a.id] },
            { outcome: "lent", text: "Five tokens lent", title: "Loan", details: {} }, {}, null, true);
        assert.equal(debt.social[0].kind, "gratitude");
        assert.equal(a.socialAftermath.length, 2);
    });

    test("previous workshop incident uses a named participant, not guessed prose", () => {
        const a = person("a"); world(a);
        const entry = setup.EventLedger.presentResult("Workshops", {
            key: "workshops.result.incident.injuredWorker.treat.success", values: { person: "Someone" }, tone: "good"
        }, { actorIds: [a.id], witnessIds: [a.id] });
        assert(entry);
        assert.equal(a.socialAftermath[0].kind, "gratitude");
        setup.EventLedger.presentResult("Workshops", {
            key: "workshops.result.incident.injuredWorker.exploit.success", values: { person: "Someone" }, tone: "good"
        }, { actorIds: [a.id], witnessIds: [a.id] });
        assert.equal(a.socialAftermath.length, 1);
    });

    test("children receive no adult-social aftermath, even as witnesses", () => {
        const child = person("child", 15); world(child);
        emit("child-witness", child, "gratitude");
        assert.equal(child.socialAftermath, undefined);
    });

    test("an NPC can refuse material aid; the player cannot farm conversations", () => {
        const a = person("a"); world(a); emit("owed", a, "respect");
        setup.WorldState.setClock(5, 11, 0);
        const initial = setup.SocialAftermath.opening(a);
        const before = setup.Economy.tokens();
        const outcome = setup.SocialAftermath.respond(a, initial.echoId, "ask");
        assert.equal(outcome.endConversation, true);
        assert(setup.Economy.tokens() <= before + 2);
        assert.equal(a.socialAftermath[0].status, "resolved");
        const second = setup.SocialAftermath.respond(a, initial.echoId, "ask");
        assert.equal(second.endConversation, true);
        assert(setup.Economy.tokens() <= before + 2);
    });

    test("residents can initiate the later confrontation themselves", () => {
        const a = person("a"); world(a); emit("known-betrayal", a, "grudge");
        setup.WorldState.setClock(5, 8, 0);
        const initiative = setup.NPCInitiatives.typeFor(a);
        assert.equal(initiative.type, "aftermath");
        assert(initiative.priority >= 130);
        const instance = { personId: a.id, initiativeType: "aftermath", echoId: initiative.echoId };
        const orig = setup.ContextEvents.openScene;
        let sawDialogue = false;
        setup.ContextEvents.openScene = (title, build) => {
            const content = h.context.document.createElement("div");
            build(content);
            sawDialogue = content.children.length > 0;
        };
        try { assert.equal(setup.NPCInitiatives.render(instance), true); }
        finally { setup.ContextEvents.openScene = orig; }
        assert(sawDialogue);
        assert.equal(a.socialAftermath[0].status, "pending");
    });

    test("a spontaneous follow-up closes the scene without duplicating its origin", () => {
        const a = person("a"); world(a); emit("workplace-feud", a, "grudge");
        setup.WorldState.setClock(5, 9, 0);
        const echo = setup.SocialAftermath.next(a);
        const initiative = { initiativeType: "aftermath", personId: a.id, echoId: echo.id };
        const oldFinish = setup.ContextEvents.finish;
        const oldOpen = setup.ContextEvents.openScene;
        let closed = null;
        let resultShown = false;
        const start = setup.EventLedger.ensure().records.length;
        setup.ContextEvents.finish = (instance, status, details, options) => { closed = { instance, status, details, options }; };
        setup.ContextEvents.openScene = () => { resultShown = true; };
        try {
            const result = setup.NPCInitiatives.resolveAftermath(initiative, a, "answer");
            assert.equal(result.endConversation, true);
        } finally {
            setup.ContextEvents.finish = oldFinish;
            setup.ContextEvents.openScene = oldOpen;
        }
        assert.equal(closed.instance, initiative);
        assert.equal(closed.status, "resolved");
        assert.equal(closed.options.deferLedger, true);
        assert(resultShown);
        assert.equal(a.socialAftermath[0].status, "resolved");
        assert.equal(setup.EventLedger.ensure().records.length, start + 1,
            "only the new dialogue outcome should be published");
        assert.equal(setup.SocialAftermath.next(a), null);
    });

    test("new scenes can emit precisely authored signals through the same central route", () => {
        const a = person("a"); world(a);
        setup.EventLedger.emit({ id: "new-scene", source: "gameplay", family: "futureEvent",
            social: [{ personId: a.id, kind: "respect", scene: "other" }],
            witnessIds: [a.id], knownTo: ["player"] });
        assert.equal(a.socialAftermath[0].kind, "respect");
        assert.equal(a.socialAftermath[0].eventId, "new-scene");
    });

    test("dialogue keys exist in every current UI language", () => {
        for (const lang of ["en", "fr", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["social.aftermath.heading", "social.aftermath.choice.listen",
                "social.aftermath.open.grudge.hard", "social.aftermath.open.leverage.quiet",
                "social.aftermath.open.gratitude.warm", "social.aftermath.result.gaveHelp"]) {
                assert.equal(typeof dict[key], "string", `${lang}: ${key}`);
            }
        }
    });
}
