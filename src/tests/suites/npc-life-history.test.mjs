/* v221 foundation for generic character-driven stories; no custom story arc. */
export function registerNpcLifeHistory221Tests(h) {
    const { testAt, assert, reset, setup, State } = h;
    let order = 3400;
    const test = (name, fn) => testAt(order++, `v221 npc life: ${name}`, fn);
    const person = (id, known = true) => ({ id, firstName: id, lastName: "Worker", age: 29,
        alive: true, isMinor: false, knowledge: { nameLevel: known ? 2 : 0, occupationLevel: known ? 2 : 0 },
        occupation: "worker", state: { currentLocation: 8, activity: "working", mood: "neutral" },
        workLocation: 8, socialLinks: [], personality: { empathy: 50 }, playerRelation: {} });
    const emitInjury = (id, eventId = "work:injury:1", knownTo = ["player"]) => setup.EventLedger.emit({
        id: eventId, source: "population", type: "injuredWorker", family: "workshops",
        actorIds: [id], knownTo, npcFacts: [{ personId: id, tag: "injuredAtWork", status: "injured", untilDay: 10 }],
        truth: { secretSupervisor: "classified-name" },
        perceptions: knownTo.includes("player") ? { player: { text: "An injured worker is carried away." } } : {}
    });
    test("one observed injury creates a status and a compact biography, not another truth leak", () => {
        reset({ day: 1, npcPopulation: [person("a")] });
        emitInjury("a");
        const current = setup.NPCLife.person("a");
        assert.equal(setup.NPCLife.hasTag("a", "injuredAtWork"), true);
        assert.equal(setup.NPCLife.getStatus("a", "injured").untilDay, 10);
        assert.equal(setup.NPCLife.knownFacts(current).length, 1);
        assert.equal(setup.NPC.naturalMood(current), "suffering", "injured status influences character behaviour");
        const observed = setup.EventLedger.forActor("a");
        assert.equal(observed.length, 1);
        assert.equal(observed[0].account.text, "An injured worker is carried away.");
        assert(!JSON.stringify(observed).includes("classified-name"));
        assert.equal(setup.EventLedger.emit({ id: "work:injury:1", npcFacts: [] }), null);
        assert.equal(current.lifeHistory.facts.length, 1);
    });
    test("old facts survive the 640-entry window and v3 save round-trip", () => {
        reset({ day: 1, npcPopulation: [person("a")] });
        emitInjury("a");
        for (let i = 0; i < setup.EventLedger.HISTORY_LIMIT + 30; i++)
            setup.EventLedger.emit({ id: `ambient:${i}`, transient: true, source: "ambient" });
        assert(setup.EventLedger.ensure().archive["work:injury:1"]);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(30, 9, 0);
        assert.equal(setup.EventLedger.forActor("a", { sinceDay: 1, tags: "injuredAtWork" }).length, 1);
        assert.equal(setup.EventLedger.forActor("a", { sinceDay: 3, tags: "injuredAtWork" }).length, 0);
        assert.equal(setup.NPCLife.getStatus("a", "injured"), null, "temporary injury ends but biography lasts");
        assert.equal(setup.NPCLife.hasTag("a", "injuredAtWork"), true);
    });
    test("private memories do not appear in the player's notebook or actor query", () => {
        reset({ npcPopulation: [person("known"), person("unknown", false)] });
        emitInjury("known", "hidden:event", []);
        emitInjury("unknown", "unknown:event", []);
        assert.equal(setup.EventLedger.forActor("known").length, 0);
        assert.equal(setup.EventLedger.forActor("known", { internal: true }).length, 1);
        assert.equal(setup.NPCLife.knownFacts(setup.NPCLife.person("known")).length, 0);
        assert.deepEqual(setup.NPCLife.knownResidents().map(p => p.id), ["known"]);
        assert.equal(setup.EventLedger.reveal("hidden:event", "player"), true);
        assert.equal(setup.NPCLife.knownFacts(setup.NPCLife.person("known")).length, 1);
    });
    test("debt is an adult-only, exactly-once ledger event and changes an existing NPC link", () => {
        reset({ npcPopulation: [person("borrower"), person("lender"), { ...person("child"), age: 14, isMinor: true }] });
        const first = setup.NPCLife.person("borrower"), second = setup.NPCLife.person("lender");
        setup.NPC.addRole(first, second.id, "coworker", { trust: 20, resentment: 10 });
        assert(setup.NPCLife.createDebt("borrower", "lender", 12, "debt:12"));
        assert.equal(first.socialLinks.length, 1);
        assert.equal(setup.NPC.getLink(first, "lender").trust, 19);
        assert.equal(setup.NPC.getLink(first, "lender").resentment, 12);
        assert.equal(setup.NPCLife.getStatus("borrower", "indebted").toId, "lender");
        assert.equal(setup.NPCLife.createDebt("borrower", "lender", 12, "debt:12"), null);
        assert.equal(setup.NPC.getLink(first, "lender").resentment, 12);
        assert.equal(setup.NPCLife.createDebt("child", "lender", 12, "debt:child"), null);
        assert.equal(setup.EventLedger.forActor("borrower").length, 0, "no invisible private debt disclosed");
    });
    test("close family feels a death even if nobody tells the player", () => {
        const survivor = person("survivor"), deceased = person("deceased");
        survivor.socialLinks.push({ targetId: deceased.id, roles: ["partner"], affinity: 75 });
        reset({ npcPopulation: [survivor, deceased] });
        assert.equal(setup.NPCState.markDead("deceased", "illness"), true);
        assert.equal(setup.NPCLife.hasTag("survivor", "bereaved"), true);
        assert(setup.NPCLife.getStatus("survivor", "bereaved"));
        assert.equal(setup.NPCLife.knownFacts(survivor).length, 0);
        assert.equal(setup.NPC.naturalMood(survivor), "grieving");
    });
    test("any death leaves real grief: widowhood, shaken stability and a remembered loss", () => {
        const survivor = person("widow"), deceased = person("husband"), child = { ...person("orphan"), age: 9, isMinor: true };
        survivor.socialLinks.push({ targetId: deceased.id, roles: ["spouse"], affinity: 80 });
        child.socialLinks = [{ targetId: deceased.id, roles: ["child"], affinity: 90 }];
        survivor.partnerId = deceased.id; survivor.relationshipStatus = "married";
        survivor.mental = { stability: 60, resilience: 45 };
        reset({ npcPopulation: [survivor, deceased, child] });
        assert.equal(setup.NPCState.markDead("husband", "cold"), true);
        assert.equal(survivor.relationshipStatus, "widowed");
        assert.equal(survivor.partnerId, null);
        assert(survivor.deceasedPartnerName);
        assert(survivor.state.grief > 0, "the widow grieves");
        assert(survivor.mental.stability < 60, "stability is shaken");
        assert.equal(survivor.state.deathLosses[0].cause, "cold");
        assert(!survivor.state.burnerLosses, "a death is not an abduction");
        assert(child.state.grief > survivor.state.grief, "an orphaned child grieves harder");
        assert.equal(setup.NPCState.markDead("husband", "cold"), false, "only once");
        assert.equal(survivor.state.deathLosses.length, 1);
    });
    test("a biography is capped at 16 and cannot grow linearly over years", () => {
        reset({ npcPopulation: [person("a")] });
        for (let i = 0; i < 30; i++) setup.EventLedger.emit({ id: `fact:${i}`, actorIds: ["a"],
            npcFacts: [{ personId: "a", tag: "witnessed" }] });
        assert.equal(setup.NPCLife.person("a").lifeHistory.facts.length, 16);
        assert.equal(setup.NPCLife.person("a").lifeHistory.facts[0].eventId, "fact:14");
    });
    test("history preference in casting selects a previously hurt worker with generic rules", () => {
        const a = person("experienced"), b = person("fresh");
        reset({ npcPopulation: [b, a] });
        emitInjury("experienced");
        const living = setup.LivingStories;
        const old = living.presentIds;
        try {
            living.presentIds = () => new Set([a.id, b.id]);
            const story = { id: "worker_history_validation", cast: { a: { occupations: ["worker"], preferHistory: ["injuredAtWork"], withinDays: 14 } } };
            const stage = { present: ["a"] };
            for (let n = 0; n < 4; n++) assert.equal(living.findCast(story, stage, 8, true).a, a.id);
            setup.WorldState.setClock(30, 8, 0);
            assert(living.findCast(story, stage, 8, true).a, "non-matching candidates remain eligible as fallback");
        } finally { living.presentIds = old; }
    });
    test("an NPC-to-NPC impact cannot mutate minors or unbounded hidden links", () => {
        reset({ npcPopulation: [person("a"), person("b"), { ...person("minor"), age: 15, isMinor: true }] });
        const a = setup.NPCLife.person("a");
        assert.equal(setup.NPCLife.changeLink("a", "minor", { affinity: 5 }), false);
        assert.equal(setup.NPCLife.changeLink("a", "b", { affinity: 200, resentment: 7 }), true);
        assert.equal(setup.NPC.getLink(a, "b").affinity, 100);
        assert.equal(setup.NPC.getLink(a, "b").resentment, 7);
    });
}
