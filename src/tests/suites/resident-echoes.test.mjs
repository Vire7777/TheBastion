/* Locally discoverable social aftermath: a street rumour is not a fact. */
export function registerResidentEcho228Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 3798;
    const test = (label, fn) => testAt(order++, `v228 echoes: ${label}`, fn);
    const make = (id, age = 30) => ({ id, firstName: id, lastName: "Resident", age,
        isMinor: age < 18, alive: true, occupation: "myceliumWorker", workLocation: 6,
        homeLocation: 10, householdId: `${id}-house`, shift: [420, 960], sex: "female",
        appearance: { height: "average", bodyMass: "average", hairColor: "brown", hairLength: "short", distinguishingFeature: "none" },
        personality: { empathy: 55, honesty: 55, ambition: 50, courage: 50, aggression: 40,
            jealousy: 40, discipline: 60, sociability: 50, suspicion: 40 },
        state: { currentLocation: 6, activity: "working" }, socialLinks: [],
        playerRelation: {}, knowledge: { nameLevel: 0, occupationLevel: 0 } });
    function scene(withMap = true) {
        resetExpeditionWorld({ day: 2, hour: 10, minute: 0, locationId: 6, bastionMapSeen: withMap, money: 30 });
        const people = State.variables.npcPopulation;
        people.splice(0, people.length, make("ada"), make("bogdan"), make("young", 15));
        const [a, b, minor] = people;
        a.socialLinks.push({ targetId: b.id, roles: ["coworker"], trust: 30, affinity: 20, resentment: 0, fear: 0 });
        b.socialLinks.push({ targetId: a.id, roles: ["coworker"], trust: 30, affinity: 20, resentment: 0, fear: 0 });
        const record = setup.NPCAutonomy.perform({ actor: a, target: b, kind: "quarrel", amount: 0,
            link: a.socialLinks[0] }, 2);
        assert(record, "test needs a real autonomy event");
        const rumorId = `social:${record.id}`;
        setup.Rumours.publishFact({ id: rumorId, source: "npcAutonomy", day: 2,
            key: "npc.autonomy.rumour.quarrel", locations: [6], originLocation: 6,
            durationDays: 12, scope: "local", truth: "uncertain", reliability: "rumoured",
            recordPublication: false, values: { actor: "ada Resident", target: "bogdan Resident", actorId: a.id, targetId: b.id, eventId: record.id } });
        return { a, b, minor, record, rumorId };
    }
    test("unseen facts remain private even after publication elsewhere", () => {
        const { record, rumorId } = scene();
        assert(!setup.EventLedger.knows(record.id, "player"));
        setup.WorldState.setLocationId(8);
        assert.equal(setup.ResidentEchoes.local(8).length, 0);
        assert.equal(setup.ResidentEchoes.prepare(6, false), null);
        assert(!setup.Rumours.knowledge(rumorId));
        assert(!setup.EventLedger.knows(record.id, "player"));
    });
    test("crossing the actual district hears a rumour, not an eyewitness account", () => {
        const { record, rumorId, a, b } = scene();
        const oldRoll = setup.RNG.unitFrom;
        try {
            setup.RNG.unitFrom = () => 0;
            const discovered = setup.ResidentEchoes.prepare(6, true);
            assert(discovered && discovered.text.includes("ada") && discovered.text.includes("bogdan"));
            assert.equal(setup.Rumours.knowledge(rumorId), null, 'preparing cannot teach');
            assert.equal(setup.ResidentEchoes.ensure().heard,0);
            assert(setup.ResidentEchoes.commitRendered(discovered,{isConnected:true,textContent:discovered.text}));
            assert.equal(setup.Rumours.knowledge(rumorId).timesHeard, 1);
            assert(setup.EventLedger.knows(record.id, "player"));
            assert.equal(setup.EventLedger.findRecord(record.id).perceptions.player.firsthand, false);
            // A street rumour becomes a known account, not a verified
            // biographical fact; the original private tag stays hidden.
            assert.equal(setup.NPCLife.knownFacts(b).length, 0);
            const account = setup.EventLedger.forActor(b.id, { limit: 10 })
                .find(entry => entry.id === record.id);
            assert(account && account.account && account.account.firsthand === false);
            assert.equal(setup.ResidentEchoes.prepare(6, true), null);
            assert(setup.ResidentEchoes.current(6));
            // A player can still ask a participant for their firsthand version.
            assert.equal(setup.NPCAutonomy.unheard(a).id, record.id);
        } finally { setup.RNG.unitFrom = oldRoll; }
    });
    test("no new gossip on a fresh save before first entry", () => {
        const { record } = scene(false);
        assert.equal(setup.ResidentEchoes.prepare(6, true), null);
        assert(!setup.EventLedger.knows(record.id, "player"));
    });
    test("a daily incidental cap survives JSON roundtrips and district returns", () => {
        const { record } = scene();
        const oldRoll = setup.RNG.unitFrom;
        try {
            setup.RNG.unitFrom = () => 0;
            const prepared=setup.ResidentEchoes.prepare(6, true);
            assert(prepared);
            assert(setup.ResidentEchoes.commitRendered(prepared,{isConnected:true,textContent:prepared.text}));
            State.variables = JSON.parse(JSON.stringify(State.variables));
            assert.equal(setup.ResidentEchoes.prepare(6, true), null);
            assert.equal(setup.ResidentEchoes.current(6).fact.id, `social:${record.id}`);
            setup.WorldState.setLocationId(4);
            assert.equal(setup.ResidentEchoes.current(4), null);
            setup.WorldState.setClock(3, 11, 0);
            assert.equal(setup.ResidentEchoes.ensure().heard, 0);
        } finally { setup.RNG.unitFrom = oldRoll; }
    });
    test("expiration removes leads, not people memory or learned facts", () => {
        const { record, b } = scene();
        setup.WorldState.setClock(16, 10, 0);
        assert.equal(setup.ResidentEchoes.local(6).length, 0);
        assert.equal(setup.ResidentEchoes.prepare(6, false), null);
        assert(!setup.EventLedger.knows(record.id, "player"));
        assert(setup.NPCLife.hasTag(b, "quarreled"));
    });
    test("private secrets never surface through ambient whispers", () => {
        const { a, b } = scene();
        const secret = setup.EventLedger.emit({ id: "secret:228", source: "npcAutonomy",
            type: "secretThreat", actorIds: [a.id, b.id], knownTo: [], locationId: 6,
            truth: { actorId: a.id, targetId: b.id, leverage: "personal" } });
        setup.Rumours.publishFact({ id: `social:${secret.id}`, source: "npcAutonomy", day: 2,
            key: "npc.autonomy.rumour.secretThreat", locations: [6], originLocation: 6,
            recordPublication: false, values: { actorId: a.id, targetId: b.id, eventId: secret.id } });
        assert(setup.ResidentEchoes.local(6).every(item => item.id !== `social:${secret.id}`));
    });
    test("no minors appear in local hears even if a bad publisher submits them", () => {
        const { a, minor } = scene();
        const bad = setup.EventLedger.emit({ id: "minor:228", source: "npcAutonomy",
            type: "quarrel", actorIds: [a.id, minor.id], knownTo: [], locationId: 6,
            truth: { actorId: a.id, targetId: minor.id } });
        setup.Rumours.publishFact({ id: `social:${bad.id}`, source: "npcAutonomy", day: 2,
            key: "npc.autonomy.rumour.quarrel", locations: [6], originLocation: 6,
            recordPublication: false, values: { actorId: a.id, targetId: minor.id, eventId: bad.id } });
        assert(setup.ResidentEchoes.local(6).every(item => item.id !== `social:${bad.id}`));
    });
    test("previously heard names produce only a cautious link, not hidden motives", () => {
        const { record, rumorId, a, b } = scene();
        const follow = setup.EventLedger.emit({ id: "second:228", source: "npcAutonomy",
            type: "reconcile", actorIds: [a.id, b.id], knownTo: [], locationId: 6,
            truth: { actorId: a.id, targetId: b.id } });
        setup.Rumours.publishFact({ id: `social:${follow.id}`, source: "npcAutonomy", day: 2,
            key: "npc.autonomy.rumour.reconcile", locations: [6], originLocation: 6,
            recordPublication: false, values: { actorId: a.id, targetId: b.id, eventId: follow.id, actor: "ada", target: "bogdan" } });
        assert.equal(setup.ResidentEchoes.relatedKnown(setup.Rumours.activePublishedFacts().find(x => x.id === `social:${follow.id}`)), false);
        setup.Rumours.recordKnowledge(setup.Rumours.activePublishedFacts().find(x => x.id === rumorId), "street", "street");
        assert.equal(setup.ResidentEchoes.relatedKnown(setup.Rumours.activePublishedFacts().find(x => x.id === `social:${follow.id}`)), true);
        assert(!setup.EventLedger.knows(follow.id, "player"));
    });
    test("a name heard on day 2 can be recognized in a new affair on day 32", () => {
        const { a, b, rumorId } = scene();
        setup.Rumours.recordKnowledge(setup.Rumours.activePublishedFacts().find(x => x.id === rumorId), "street", "street");
        setup.WorldState.setClock(32, 10, 0);
        const newFact = { id: "social:day32", values: { actorId: a.id, targetId: b.id } };
        assert.equal(setup.ResidentEchoes.relatedKnown(newFact), true);
        assert(setup.EventLedger.knows(rumorId.slice(7), "player"));
    });
    test("4 languages offer a cautious overheard line and an optional inquiry", () => {
        scene();
        for (const lang of ["fr", "en", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["passing", "uncertain", "recurring", "inquire", "notebook", "quarrel"]) {
                assert(typeof dict[`npc.echo.${key}`] === "string" && dict[`npc.echo.${key}`].length > 12);
            }
        }
    });
}
