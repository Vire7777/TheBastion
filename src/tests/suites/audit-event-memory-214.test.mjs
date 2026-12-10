/* E7 / v0.1.214: consequential knowledge must outlive the 640-event recent window.
 * Tests use the live event bus and v3 state snapshots, not an invented mirror. */
export function registerAuditEventMemory214Tests(h) {
    const { testAt, assert, reset, setup, State } = h;
    let order = 3181;
    const test = (description, fn) => testAt(order++, `audit E7 archive: ${description}`, fn);
    const flood = (count = setup.EventLedger.HISTORY_LIMIT + 25) => {
        for (let i = 0; i < count; i++) {
            setup.EventLedger.emit({ id: `test:ambient:${i}`, source: "ambient", family: "ambient", transient: true });
        }
    };

    test("a witnessed accusation remains known after a full ledger rollover", () => {
        reset({ day: 12 });
        setup.EventLedger.emit({ id: "case:betrayal", source: "context", family: "betrayal",
            threadId: "long:betrayal", type: "accusation", witnessIds: ["anna"],
            knownTo: ["player"], truth: { culprit: "secret-person" },
            perceptions: { player: { claim: "The stranger did it", reliability: "unconfirmed" } } });
        flood();
        assert.equal(setup.EventLedger.ensure().records.length, setup.EventLedger.HISTORY_LIMIT);
        assert.equal(setup.EventLedger.ensure().records.some(item => item.id === "case:betrayal"), false);
        assert.equal(setup.EventLedger.knows("case:betrayal", "npc:anna"), true);
        assert.equal(setup.EventLedger.knows("case:betrayal", "player"), true);
        assert.equal(setup.EventLedger.forObserver("player").find(x => x.id === "case:betrayal").account.claim, "The stranger did it");
        assert.equal(setup.EventLedger.forThread("long:betrayal").length, 1);
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("secret-person"));
    });

    test("a sealed fact can be taught an incomplete belief after eviction and a v3 roundtrip", () => {
        reset();
        setup.EventLedger.emit({ id: "sealed:deal", source: "custom", family: "secret",
            truth: { trueDebtorId: "never-disclose" }, knownTo: ["npc:witness"] });
        flood();
        State.variables = JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.EventLedger.knows("sealed:deal", "player"), false);
        assert.equal(setup.EventLedger.teach("sealed:deal", "player", { suspicion: "wrong-neighbour", confidence: 0.4 }), true);
        assert.equal(setup.EventLedger.forObserver("player")[0].account.suspicion, "wrong-neighbour");
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("never-disclose"));
        assert.equal(setup.EventLedger.reveal("sealed:deal", "npc:clerk"), true);
        assert.equal(setup.EventLedger.knows("sealed:deal", "npc:clerk"), true);
        assert.equal(setup.EventLedger.emit({ id: "sealed:deal", impacts: [] }), null, "no second consequence");
    });

    test("an unpublished rumour can be learned after its event leaves the recent window", () => {
        reset();
        setup.Rumours.publishFact({ id: "old-gossip", key: "rumour.generic.event", truth: "untrue", importance: 3 });
        flood();
        assert.equal(setup.EventLedger.knows("rumour:old-gossip", "player"), false);
        setup.Rumours.recordKnowledge({ id: "old-gossip", key: "rumour.generic.event", importance: 3 }, "street", "distorted");
        assert.equal(setup.EventLedger.knows("rumour:old-gossip", "player"), true);
        const rumour = setup.EventLedger.forObserver("player").find(x => x.id === "rumour:old-gossip");
        assert.equal(rumour.account.version, "distorted");
        assert(!JSON.stringify(rumour).includes('"truth":"untrue"'));
    });

    test("routine mechanical outcomes are not duplicated in durable save state", () => {
        reset();
        flood(setup.EventLedger.HISTORY_LIMIT + 250);
        assert.equal(setup.EventLedger.ensure().records.length, setup.EventLedger.HISTORY_LIMIT);
        assert.equal(Object.keys(setup.EventLedger.ensure().archive || {}).length, 0);
    });

    test("the durable archive stays compact and does not replay a settled NPC favor", () => {
        reset({ npcPopulation: [{ id: "worker", age: 32, alive: true }] });
        setup.EventLedger.emit({ id: "promise:important", knownTo: ["player"],
            witnessIds: ["worker"], impacts: [{ type: "npcFavorFromNpc", personId: "worker", amount: 1 }] });
        const before = setup.NPCMemory.favorsFromNpc(setup.NPCState.personById("worker"));
        flood();
        const archive = setup.EventLedger.ensure().archive;
        assert(archive && archive["promise:important"]);
        assert.equal(archive["promise:important"].impacts, undefined);
        assert.equal(archive["promise:important"].social, undefined);
        assert.equal(setup.EventLedger.emit({ id: "promise:important", impacts: [{ type: "npcFavorFromNpc", personId: "worker", amount: 2 }] }), null);
        assert.equal(setup.NPCMemory.favorsFromNpc(setup.NPCState.personById("worker")), before);
    });

    test("thread query filters before applying its display limit", () => {
        reset();
        setup.EventLedger.emit({ id: "thread:first", threadId: "thread:old", knownTo: ["player"],
            perceptions: { player: { claim: "old promise" } } });
        for (let i = 0; i < 365; i++) {
            setup.EventLedger.emit({ id: `public:${i}`, knownTo: ["player"], perceptions: { player: { text: `brief ${i}` } } });
        }
        assert.equal(setup.EventLedger.forThread("thread:old", "player").length, 1);
    });

    test("legacy v3 save without an archive is upgraded lazily without a format change", () => {
        reset();
        setup.EventLedger.emit({ id: "old-v3:favour", knownTo: ["npc:friend"],
            truth: { reason: "An act of kindness" } });
        const oldSave = JSON.parse(JSON.stringify(State.variables));
        delete oldSave.eventLedger.archive;
        State.variables = oldSave;
        assert.equal(setup.EventLedger.ensure().version, 1);
        assert.deepEqual(Object.keys(setup.EventLedger.ensure().archive), []);
        flood();
        assert.equal(setup.EventLedger.knows("old-v3:favour", "npc:friend"), true);
        assert.equal(setup.EventLedger.findRecord("old-v3:favour").truth.reason, "An act of kindness");
        assert.equal(State.variables.saveFormatVersion, setup.SAVE_FORMAT.version);
    });

    test("short-term social rumours still find the source after an overflowing busy day", () => {
        const make = id => ({ id, age: 34, alive: true, firstName: id, lastName: "Tester",
            occupation: "worker", workLocation: 7, personality: { suspicion: 10, honesty: 85, empathy: 65 },
            knowledge: { nameLevel: 2 }, playerRelation: { trust: 20 }, traits: [], socialLinks: [],
            state: { currentLocation: 7, activity: "resting", mood: "neutral" } });
        const a = make("a"), b = make("b");
        a.socialLinks.push({ targetId: "b", roles: ["coworker"], trust: 70, affinity: 30 });
        b.socialLinks.push({ targetId: "a", roles: ["coworker"], trust: 70, affinity: 30 });
        b.behaviourProfile = { version: setup.NPCBehaviour.VERSION,
            dimensions: { loyalty: 85, riskTolerance: 80, opportunism: 25, vindictiveness: 20, dominance: 40, compassion: 75 },
            motivations: ["duty"] };
        reset({ day: 3, hour: 14, locationId: 7, npcPopulation: [a,b], npcPopulationGenerated: true });
        setup.EventLedger.emit({ id: "news:workshop", source: "context", type: "sceneResolution",
            witnessIds: ["a"], knownTo: ["player"], truth: { culprit: "hidden" },
            social: [{ personId: "a", kind: "gratitude", scene: "workshop" }] });
        assert.equal(setup.SocialRipples.ensure().queue.length, 1);
        flood();
        setup.WorldState.setClock(4, 14, 0);
        assert.equal(setup.SocialRipples.onTimeStep(), 1);
        assert.equal(setup.EventLedger.knows("news:workshop", "npc:b"), true);
        assert(!JSON.stringify(setup.EventLedger.forObserver("npc:b")).includes("hidden"));
    });
}
