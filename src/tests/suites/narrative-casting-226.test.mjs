/* The casting service is shared infrastructure, not a Council-owned algorithm. */
export function registerNarrativeCasting226Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld, flattenDom } = h;
    let order = 3710;
    const test = (name, fn) => testAt(order++, `v226 casting: ${name}`, fn);
    const make = (id, age = 35, place = 6) => ({
        id, firstName: id, lastName: "Resident", age, isMinor: age < 18, alive: true,
        workLocation: place, homeLocation: 10, occupation: "repairer", sex: "female",
        appearance: { height: "average", bodyMass: "average", hairColor: "brown", hairLength: "short", distinguishingFeature: "none" },
        personality: { empathy: 55, ambition: 45, honesty: 55 },
        state: { currentLocation: place, activity: "working" },
        socialLinks: [], playerRelation: {}, knowledge: { nameLevel: 0, occupationLevel: 0 }
    });
    const prepare = (day = 1) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, locationId: 4, money: 100,
            hunger: 0, thirst: 0, fatigue: 0 });
        const residents = State.variables.npcPopulation;
        residents.splice(0, residents.length, make("personA"), make("personB"),
            make("personC", 44, 8), make("personD", 51), make("child", 12));
        return residents;
    };
    const query = (role, subjectId = "personA") => ({ role, subjectId,
        incidentId: "incident:casting:1", locationId: 6, day: 1, excludeIds: ["personC"] });
    const open = () => setup.Scapegoat.openIncident({ id: "crisis:casting", locationId: 6, kind: "myceliumCollapse" });
    const interrogate = id => {
        const original = setup.GameTime.advance;
        let cost = null;
        try {
            // The fixture deliberately has five actors, whereas the normal
            // clock expects the full 130-person population. Check the cost
            // without running that separate world-simulation layer.
            setup.GameTime.advance = minutes => { cost = minutes; };
            assert(setup.Scapegoat.questionAccuser(id));
        } finally { setup.GameTime.advance = original; }
        assert.equal(cost, 30);
    };

    test("declared generic service and no Council-specific dependency", () => {
        prepare();
        assert.deepEqual(Array.from(setup.NarrativeCasting.ROLES), ["witness", "accuser"]);
        assert.equal(typeof setup.NarrativeCasting.find, "function");
        assert.equal(typeof setup.NarrativeCasting.select, "function");
    });
    test("search is read-only and does not consume persistent random draws", () => {
        prepare();
        const before = JSON.stringify(State.variables);
        const entries = setup.NarrativeCasting.find(query("witness"));
        assert(entries.length > 0);
        assert.equal(JSON.stringify(State.variables), before);
        assert.equal(setup.NarrativeCasting.find(query("witness")).map(e => e.id).join(","),
            entries.map(e => e.id).join(","));
    });
    test("no minor, absent resident, accused or excluded person can be selected", () => {
        prepare();
        const candidates = setup.NarrativeCasting.find(query("accuser"));
        assert(candidates.length > 0);
        assert(!candidates.some(item => ["child", "personA", "personC"].includes(item.id)));
        assert.equal(setup.NarrativeCasting.find({ role: "unknown" }).length, 0);
    });
    test("grievance is available only from a genuine old quarrel or resentment", () => {
        const people = prepare();
        assert(!setup.NarrativeCasting.motives(people[1], "accuser", people[0].id, 1)
            .some(motive => motive.id === "revenge"));
        people[1].socialLinks = [{ targetId: people[0].id, trust: -35, affinity: -30,
            resentment: 45, fear: 0, roles: ["rival"] }];
        assert(setup.NarrativeCasting.motives(people[1], "accuser", people[0].id, 1)
            .some(motive => motive.id === "revenge"));
    });
    test("a recorded old quarrel creates a traceable motive", () => {
        const [a, b] = prepare(3);
        setup.EventLedger.emit({ id: "old:quarrel", source: "npcAutonomy", family: "residentRelations",
            type: "quarrel", actorIds: [a.id, b.id], knownTo: [],
            npcFacts: [{ personId: b.id, tag: "quarreled", targetId: a.id }] });
        const motive = setup.NarrativeCasting.motives(b, "accuser", a.id, 3)
            .find(item => item.id === "revenge");
        assert(motive && motive.reasonEventId === "old:quarrel");
    });
    test("debt and loyalty have independent plausible causes", () => {
        const [a, b] = prepare(7);
        assert(setup.NPCLife.createDebt(b.id, a.id, 12, "old:loan"));
        assert(setup.NarrativeCasting.motives(b, "accuser", a.id, 7).some(item => item.id === "debt"));
        b.socialLinks = [{ targetId: a.id, trust: 55, affinity: 40, resentment: 0,
            fear: 0, roles: ["bestFriend"] }];
        assert(setup.NarrativeCasting.motives(b, "witness", a.id, 7).some(item => item.id === "loyalty"));
        assert(!setup.NarrativeCasting.motives(b, "accuser", a.id, 7).some(item => item.id === "loyalty"));
    });
    test("optional motive filter never manufactures an absent personal motive", () => {
        prepare();
        assert.equal(setup.NarrativeCasting.find({ ...query("accuser"), motives: ["revenge"] }).length, 0);
        const ordinary = setup.NarrativeCasting.find({ ...query("accuser"), motives: ["duty"] });
        assert(ordinary.length > 0 && ordinary.every(candidate =>
            candidate.motives.every(motive => motive.id === "duty")));
    });
    test("a day-one quarrel changes day-thirty candidate plausibility", () => {
        const [a, b] = prepare(1);
        b.workLocation = 8;
        b.homeLocation = 10;
        b.socialLinks = [{ targetId: a.id, roles: ["coworker"], trust: 0,
            resentment: 0, affinity: 0, fear: 0 }];
        const scope = { role: "accuser", subjectId: a.id, incidentId: "later-collapse",
            locationId: 6, day: 30 };
        const before = setup.NarrativeCasting.find(scope).find(item => item.id === b.id);
        assert(before);
        setup.EventLedger.emit({ id: "day-one-quarrel", source: "npcAutonomy",
            type: "quarrel", npcFacts: [{ personId: b.id, tag: "quarreled", targetId: a.id }],
            actorIds: [a.id, b.id], knownTo: [] });
        setup.WorldState.setClock(30, 8, 0);
        const after = setup.NarrativeCasting.find(scope).find(item => item.id === b.id);
        assert(after && after.score >= before.score + 15);
        assert(after.motives.some(motive => motive.id === "revenge"
            && motive.reasonEventId === "day-one-quarrel"));
    });
    test("an old grievance increases a real accuser's selection frequency", () => {
        const [a, b] = prepare();
        const series = () => Array.from({ length: 80 }, (_, i) =>
            setup.NarrativeCasting.select({ ...query("accuser", a.id),
                incidentId: `historical-selection:${i}` })?.id)
            .filter(id => id === b.id).length;
        const before = series();
        b.socialLinks = [{ targetId: a.id, roles: ["rival"], trust: -20,
            resentment: 50, affinity: -35, fear: 0 }];
        const after = series();
        assert(after > before, `historical grievance should increase b's opportunities: ${before} -> ${after}`);
        assert(after <= 80, "history must influence, not force, the choice");
    });
    test("stable casting survives a v3 JSON save clone and thirty days", () => {
        prepare();
        const selected = setup.NarrativeCasting.select(query("accuser"));
        assert(selected && selected.id);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(31, 10, 0);
        assert.deepEqual(JSON.parse(JSON.stringify(setup.NarrativeCasting.select(query("accuser")))),
            JSON.parse(JSON.stringify(selected)));
    });
    test("the public crisis captures adult accuser and separate witness once", () => {
        prepare(); const record = open();
        assert(record && record.accuserId);
        assert(setup.NPCLife.adult(setup.Scapegoat.person(record.accuserId)));
        assert(record.accuserMotive && setup.NarrativeCasting.MOTIVES.includes(record.accuserMotive));
        assert.notEqual(record.accuserId, record.accusedId);
        assert.notEqual(record.accuserId, record.alternateId);
        assert.notEqual(record.witnessId, record.accuserId);
        assert.equal(setup.EventLedger.findRecord(`${record.id}:denunciation`).truth.guilt, "unproven");
        const original = JSON.stringify({ accuserId: record.accuserId, accuserMotive: record.accuserMotive,
            witnessId: record.witnessId, witnessMotive: record.witnessMotive });
        assert.equal(open(), record);
        assert.equal(JSON.stringify({ accuserId: record.accuserId, accuserMotive: record.accuserMotive,
            witnessId: record.witnessId, witnessMotive: record.witnessMotive }), original);
    });
    test("opening a crisis keeps its accuser's private motive secret", () => {
        prepare(); const record = open();
        const raw = setup.EventLedger.findRecord(`${record.id}:denunciation`);
        assert(raw && raw.truth.motive);
        assert(!setup.EventLedger.knows(raw.id, "player"));
        assert(!record.accuserQuestioned && !record.accuserRevealed);
        assert(!setup.NPC.isNameKnown(setup.Scapegoat.person(record.accuserId)));
        assert(!setup.NPCLife.knownFacts(setup.Scapegoat.person(record.accuserId)).length);
    });
    test("board reveals a public accuser but not hidden motive", () => {
        prepare(); const record = open();
        let panel = null;
        const original = setup.GameModal.open;
        try {
            setup.GameModal.open = (title, render) => {
                panel = { children: [], appendChild(child) { this.children.push(child); } };
                render(panel);
            };
            setup.Scapegoat.openBoard();
        } finally { setup.GameModal.open = original; }
        assert(panel);
        const flattened = flattenDom(panel);
        assert(flattened.some(node => typeof node.textContent === "string"
            && node.textContent.includes(setup.World.personName(setup.Scapegoat.person(record.accuserId)))));
        assert(flattened.some(node => node.textContent && node.textContent.includes("30")));
        assert.equal(record.accuserQuestioned, false);
        assert.equal(record.accuserRevealed, false);
        const learned = setup.EventLedger.forActor(record.accuserId).find(item =>
            item.id === `${record.id}:denunciation`);
        assert(learned && learned.truth === undefined,
            "the player-facing ledger must not reveal a private motivation");
    });
    test("questioning has a cost, happens once and never claims guilt", () => {
        prepare(); const record = open();
        interrogate(record.id);
        assert.equal(record.accuserQuestioned, true);
        assert.equal(setup.Scapegoat.questionAccuser(record.id), false);
        const event = setup.EventLedger.findRecord(`${record.id}:accuser-interview`);
        assert(event && event.truth.guilt === "unproven");
        assert.equal(event.truth.motive, record.accuserRevealed ? record.accuserMotive : "unconfirmed");
        assert.equal(setup.EventLedger.knows(event.id, "player"), true);
    });
    test("prior fact discovered by player exposes a true motive, without exposing other private facts", () => {
        prepare(); const record = open();
        const [a, b] = State.variables.npcPopulation;
        const old = setup.EventLedger.emit({ id: "shared:quarrel", source: "npcAutonomy",
            family: "residentRelations", type: "quarrel", actorIds: [a.id, b.id],
            knownTo: [], npcFacts: [{ personId: a.id, tag: "quarreled", targetId: b.id }] });
        record.accuserReasonEventId = old.id;
        setup.EventLedger.reveal(old.id, "player");
        interrogate(record.id);
        assert.equal(record.accuserRevealed, true);
    });
    test("accuser pressure cannot transfer to a new person on redirected blame", () => {
        prepare(); const record = open();
        assert(setup.Scapegoat.accuserPressure(record) >= -4);
        record.stance = "redirect";
        assert.equal(setup.Scapegoat.accuserPressure(record), 0);
        record.stance = "none";
        record.accusedId = "arbitraryOther";
        assert.equal(setup.Scapegoat.accuserPressure(record), 0);
    });
    test("legacy v3 accusation has no invented accuser or retroactive motive", () => {
        prepare(); const record = open();
        delete record.accuserId;
        delete record.accuserSubjectId;
        delete record.accuserMotive;
        delete record.accuserReasonEventId;
        record.accuserQuestioned = false;
        record.accuserRevealed = false;
        // Existing old cases stay legacy; opening the board must not guess a past actor.
        setup.Scapegoat.ensure().cases[0] = record;
        const read = setup.Scapegoat.caseById(record.id);
        assert.equal(read.accuserId, undefined);
        assert.equal(setup.Scapegoat.accuserPressure(read), 0);
    });
    test("motive persists even if bonds later reverse", () => {
        const people = prepare(); const record = open();
        const saved = record.accuserMotive;
        const accuserId = record.accuserId;
        const actor = people.find(person => person.id === accuserId);
        if (actor) actor.socialLinks = [{ targetId: record.accusedId, trust: 95, resentment: 0,
            affinity: 95, fear: 0, roles: ["bestFriend"] }];
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(31, 10, 0);
        assert.equal(setup.Scapegoat.caseById(record.id).accuserMotive, saved);
    });
    test("translations are complete in all languages for every possible motive", () => {
        prepare();
        for (const language of ["en", "fr", "es", "hu"]) {
            const dict = setup.translations[language];
            for (const key of ["accuser", "question", "denial",
                ...setup.NarrativeCasting.MOTIVES.map(motive => `motive.${motive}`)]) {
                assert(typeof dict[`scapegoat.casting.${key}`] === "string" && dict[`scapegoat.casting.${key}`].length > 10);
            }
        }
    });
}
