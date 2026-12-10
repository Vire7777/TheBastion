export function registerEventLedgerTests(h) {
    const { testAt, assert, reset, setup, State } = h;
    let order = 790;
    const test = (name, fn) => testAt(order++, `event ledger: ${name}`, fn);

    test("unique IDs, clock and place survive a state round trip", () => {
        reset({ day: 9, hour: 16, minute: 45, locationId: 8 });
        const first = setup.EventLedger.emit({ id: "incident:test", source: "custom", family: "power",
            type: "accusation", outcome: "unproven", knownTo: ["player"] });
        assert.equal(first.id, "incident:test");
        assert.equal(first.day, 9);
        assert.equal(first.locationId, 8);
        assert.equal(setup.EventLedger.emit({ id: "incident:test", source: "custom", family: "power" }), null);
        assert.equal(setup.EventLedger.ensure().records.length, 1);
        const saved = JSON.parse(JSON.stringify(State.variables));
        reset({ day: 1 });
        assert.equal(setup.EventLedger.ensure().records.length, 0);
        State.variables = saved;
        assert(setup.EventLedger.has("incident:test"));
        assert.equal(setup.EventLedger.forObserver("player")[0].day, 9);
    });

    test("false accusations are beliefs, never world truth", () => {
        reset();
        setup.EventLedger.emit({ id: "slander", family: "council", source: "custom",
            actorIds: ["real-culprit", "innocent"],
            truth: { culpritId: "real-culprit", clue: "sealed" },
            knownTo: ["npc:witness-one"] });
        assert.equal(setup.EventLedger.knows("slander", "player"), false);
        assert.equal(setup.EventLedger.forObserver("player").length, 0);
        assert.equal(setup.EventLedger.knows("slander", "npc:witness-one"), true);
        assert.equal(setup.EventLedger.knows("slander", "npc:innocent"), false);
        assert.equal(setup.EventLedger.teach("slander", "player", { claim: "innocent did it", confidence: "uncertain" }), true);
        assert.equal(setup.EventLedger.forObserver("player")[0].account.claim, "innocent did it");
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("real-culprit"));
        assert(!JSON.stringify(setup.Chronicle.entries()).includes("real-culprit"));
    });

    test("a context result creates one shared fact and one visible memory", () => {
        reset({ day: 3, locationId: 7 });
        const instance = { instanceId: "source-scene-1", eventId: "arc_missingTools", family: "theft",
            actorIds: ["secret-suspect"], context: { locationId: 7 } };
        const settings = { title: "Des outils manquent", text: "On t'accuse devant tous.", outcome: "accused",
            details: { realCulpritId: "secret-suspect", internalMark: 33 } };
        const original = setup.ContextEvents.openScene;
        setup.ContextEvents.openScene = () => {};
        try {
            setup.ContextEvents.showResult(instance, settings);
        } finally { setup.ContextEvents.openScene = original; }
        const ids = setup.EventLedger.ensure().records.filter(e => e.id === "scene:source-scene-1");
        assert.equal(ids.length, 1);
        assert.equal(ids[0].source, "context");
        assert.equal(ids[0].truth.details.realCulpritId, "secret-suspect");
        assert.equal(setup.Chronicle.entries().length, 1);
        assert(!JSON.stringify(setup.Chronicle.entries()).includes("secret-suspect"));
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("secret-suspect"));
    });

    test("dismissed events are tracked without creating imaginary recollections", () => {
        reset();
        setup.ContextEvents.finish({ instanceId: "cancelled-scene", eventId: "npc_initiative", family: "social" }, "cancelled", { reason: "actorMissing" });
        assert(setup.EventLedger.has("scene:cancelled-scene"));
        assert.equal(setup.Chronicle.entries().length, 0);
        assert.equal(setup.EventLedger.knows("scene:cancelled-scene", "player"), false);
    });

    test("living-story audience comes from informed roles, not every actor", () => {
        reset();
        const contextState = setup.ContextEvents.ensure();
        contextState.threads["living:dummy"] = { history: [
            { awareRoles: ["a"] }
        ] };
        const event = setup.EventLedger.contextResult({ instanceId: "living-scene-1", eventId: "living_relations",
            family: "living_relations", actorIds: ["a-person", "b-person"] },
        { title: "Une histoire", text: "Une décision connue", details: {
            livingStoryId: "dummy", cast: { a: "a-person", b: "b-person" }
        } }, { repeatPolicy: "repeatable" }, null, true);
        assert(event);
        assert(setup.EventLedger.knows(event.id, "npc:a-person"));
        assert(!setup.EventLedger.knows(event.id, "npc:b-person"));
        assert(setup.EventLedger.knows(event.id, "player"));
    });

    test("chronicle notes still translate but are logged once through the bus", () => {
        reset();
        const entry = setup.Chronicle.note("fanatic:test", "chronicle.investigation.closed.title",
            "chronicle.investigation.advancedFiled.text", { nameKey: "council.investigator.advanced.borrowedMedicine.name", pay: 20 });
        assert(entry);
        assert(setup.EventLedger.has("chronicle:fanatic:test"));
        assert.equal(setup.Chronicle.note("fanatic:test", "chronicle.investigation.closed.title",
            "chronicle.investigation.advancedFiled.text", { pay: 200 }), null);
        assert.equal(setup.Chronicle.entries().length, 1);
        assert.equal(entry.values.pay, 20);
    });

    test("tasks create, change phase and close exactly once", () => {
        reset();
        const task = setup.Tasks.upsert({ id: "mission:cell:14", type: "mission", titleKey: "task.reportInfirmary.title",
            descriptionKey: "task.reportInfirmary.description", locationId: 12 });
        assert.equal(task.status, "active");
        assert(setup.EventLedger.has("task:mission:cell:14:accepted"));
        const count = setup.EventLedger.ensure().records.length;
        setup.Tasks.upsert({ id: task.id, descriptionKey: task.descriptionKey, locationId: 12 });
        assert.equal(setup.EventLedger.ensure().records.length, count);
        setup.Tasks.upsert({ id: task.id, descriptionKey: task.descriptionKey, locationId: 8 });
        assert(setup.EventLedger.ensure().records.some(x => x.id.startsWith(`task:${task.id}:updated:`)));
        setup.Tasks.complete(task.id);
        setup.Tasks.complete(task.id);
        assert.equal(setup.WorldState.tasks().find(x => x.id === task.id).status, "completed");
        assert.equal(setup.EventLedger.ensure().records.filter(x => x.id === `task:${task.id}:completed`).length, 1);
    });

    test("a single event can create a task and an eyewitness memory", () => {
        reset({ npcPopulation: [{ id: "witness", age: 35, alive: true, playerRelation: {} }] });
        const event = {
            id: "agreement:one", family: "relations", knownTo: ["player"], witnessIds: ["witness"],
            player: { id: "agreement:one", title: "Une promesse", text: "Un voisin te croit." },
            task: { action: "upsert", definition: { id: "agreement-task", titleKey: "task.reportInfirmary.title", status: "active" } },
            impacts: [{ type: "npcMemory", personId: "witness", memory: { type: "promise", valence: 1, weight: 5, tags: ["loyalty"] } }]
        };
        setup.EventLedger.emit(event);
        setup.EventLedger.emit(event);
        assert.equal(setup.Chronicle.entries().length, 1);
        assert.equal(setup.WorldState.tasks().length, 1);
        assert.equal(setup.NPCState.personById("witness").playerMemory.entries.length, 1);
        assert(setup.NPCMemory.knowsEvent(setup.NPCState.personById("witness"), "agreement:one"));
        assert.equal(setup.EventLedger.ensure().records.filter(x => x.id === event.id).length, 1);
    });

    test("NPC's existing private memory is mirrored without publishing thoughts", () => {
        reset({ npcPopulation: [{ id: "sara", age: 30, alive: true }] });
        const npc = setup.NPCState.personById("sara");
        const memory = setup.NPCMemory.record(npc, { source: "choice:one", type: "betrayal", valence: -1, weight: 8, tags: ["loyalty"] });
        assert(memory);
        assert(setup.EventLedger.has(`npc-memory:sara:${memory.id}`));
        assert.equal(setup.EventLedger.knows(`npc-memory:sara:${memory.id}`, "player"), false);
        assert.equal(setup.NPCMemory.knownEvents(npc).length, 1);
        assert.equal(setup.Chronicle.entries().length, 0);
    });

    test("published rumours stay secret until heard; a distorted reading is not fact", () => {
        reset();
        setup.Rumours.publishFact({ id: "hall-whisper", key: "rumour.generic.event", truth: "false", reliability: "uncertain" });
        assert(setup.EventLedger.has("rumour:hall-whisper"));
        assert(!setup.EventLedger.knows("rumour:hall-whisper", "player"));
        setup.Rumours.recordKnowledge({ id: "hall-whisper", key: "rumour.generic.event", values: { suspect: "X" }, importance: 3 }, "street", "distorted");
        assert(setup.EventLedger.knows("rumour:hall-whisper", "player"));
        const known = setup.EventLedger.forObserver("player").find(e => e.id === "rumour:hall-whisper");
        assert.equal(known.account.version, "distorted");
        assert(!JSON.stringify(known).includes('"truth":"false"'));
    });

    test("a deliberate non-witness must not acquire secret testimony", () => {
        reset();
        setup.EventLedger.emit({ id: "sealed-report", knownTo: ["npc:clerk"], truth: { suspect: "X" } });
        assert.equal(setup.EventLedger.reveal("sealed-report", "npc:warden"), true);
        assert.equal(setup.EventLedger.reveal("sealed-report", "npc:warden"), false);
        assert.equal(setup.EventLedger.knows("sealed-report", "npc:other"), false);
        assert(!JSON.stringify(setup.EventLedger.forObserver("npc:warden")).includes("X"));
    });

    test("committed impacts remain locked even after the history window rotates", () => {
        reset({ npcPopulation: [{ id: "worker", age: 28, alive: true }] });
        setup.EventLedger.emit({ id: "old-promise", witnessIds: ["worker"], impacts: [
            { type: "npcFavorFromNpc", personId: "worker", amount: 1 }
        ] });
        const npc = setup.NPCState.personById("worker");
        assert.equal(setup.NPCMemory.favorsFromNpc(npc), 1);
        for (let i = 0; i < setup.EventLedger.HISTORY_LIMIT + 5; i++) {
            setup.EventLedger.emit({ id: `filler:${i}`, source: "test", family: "test" });
        }
        assert(setup.EventLedger.has("old-promise"));
        assert.equal(setup.EventLedger.emit({ id: "old-promise", impacts: [{ type: "npcFavorFromNpc", personId: "worker", amount: 2 }] }), null);
        assert.equal(setup.NPCMemory.favorsFromNpc(npc), 1);
    });

    test("a new scene cannot inject invalid impact types or task actions", () => {
        reset();
        assert.throws(() => setup.EventLedger.emit({ id: "bad-effect", impacts: [{ type: "eval", personId: "p" }] }), /Unknown event impact/);
        assert(!setup.EventLedger.has("bad-effect"));
        assert.throws(() => setup.EventLedger.emit({ id: "bad-task", task: { action: "warp" } }), /Invalid event task/);
        assert(!setup.EventLedger.has("bad-task"));
    });
}
