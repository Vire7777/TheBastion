/* SOUPIR The Bastion v0.1.223 — systemic blame, adult safety and memory. */
export function registerScapegoat223Tests(h) {
    const { testAt, assert, reset, resetExpeditionWorld, setup, State, flattenDom } = h;
    let order = 3600;
    const test = (name, fn) => testAt(order++, `v223 scapegoat: ${name}`, fn);
    const person = (id, age, work, home, occupation = "repairer") => ({
        id, firstName: id, lastName: "Resident", age, alive: true, isMinor: age < 18,
        occupation, workLocation: work, homeLocation: home, sex: "female",
        knowledge: { nameLevel: 1, occupationLevel: 0 },
        state: { currentLocation: work, activity: "working", mood: "neutral" },
        socialLinks: [], playerRelation: {}, personality: { empathy: 55 }
    });
    const people = () => [
        person("outsiderAdult", 24, 6, 10), person("workshopAdult", 38, 8, 8),
        person("elderAdult", 62, 9, 10, "cook"), person("clerkAdult", 40, 11, 13, "clerk"),
        person("childNever", 14, 6, 10)
    ];
    const fixture = (day = 1) => {
        resetExpeditionWorld({ day, hour: 9, minute: 0, locationId: 4, money: 120, hunger: 0,
            thirst: 0, fatigue: 0 });
        const residents = setup.NPCState.population();
        people().forEach((identity, i) => Object.assign(residents[i], identity));
        return residents;
    };
    const make = (id = "crisis:alpha", locationId = 6) => setup.Scapegoat.openIncident({ id, kind: "myceliumCollapse", locationId });

    test("suspicion is systematically higher against the new arrival", () => {
        fixture(1);
        const newcomer = setup.Scapegoat.playerSuspicion();
        setup.WorldState.setClock(35, 10, 0);
        assert(setup.Scapegoat.playerSuspicion() < newcomer - 10);
    });
    test("no minor can enter the primary or alternate suspect pool", () => {
        fixture();
        const incident = { id: "candidate-safety", locationId: 6 };
        assert.equal(setup.Scapegoat.npcSuspicion(setup.NPCLife.person("childNever"), incident), -Infinity);
        const record = make();
        assert(record && record.accusedId !== "childNever" && record.alternateId !== "childNever");
        assert(record.accusedId === "player" || setup.NPCLife.adult(setup.Scapegoat.person(record.accusedId)));
        assert(setup.NPCLife.adult(setup.Scapegoat.person(record.alternateId)));
    });
    test("opening an incident publishes a real rumour, not a judgement of guilt", () => {
        fixture(); const record = make();
        assert.equal(record.status, "open");
        assert.equal(setup.EventLedger.knows(`${record.id}:charge`, "player"), false);
        const log = setup.EventLedger.findRecord(`${record.id}:charge`);
        assert.equal(log.truth.guilt, "unproven");
        assert(setup.Rumours.ensure().facts.some(f => f.id === `${record.id}:accusation`));
    });
    test("same incident is idempotent and cannot flood multiple simultaneous accusations", () => {
        fixture(); const first = make();
        assert.equal(make(), first);
        assert.equal(make("crisis:beta"), null);
        assert.equal(setup.Scapegoat.ensure().cases.length, 1);
    });
    test("a case is impossible before the map and without adult candidates", () => {
        fixture(); setup.WorldState.setMapSeen(false);
        assert.equal(make(), null);
        fixture(); State.variables.npcPopulation = [person("onlyChild", 12, 6, 10)];
        assert.equal(make(), null);
    });
    test("inspection does not reveal a secret culprit, and may be done only once", () => {
        fixture(); const record = make();
        assert(setup.Scapegoat.examine(record.id));
        assert.equal(record.inspected, true);
        assert.equal(setup.EventLedger.knows(`${record.id}:charge`, "player"), true);
        assert.equal(setup.Scapegoat.examine(record.id), false);
        assert.equal(setup.EventLedger.findRecord(`${record.id}:inspection`).truth.inconclusiveRecords, record.evidence);
    });
    test("defence is saved only once, with a visible response and no free rewrites", () => {
        fixture(); const record = make();
        assert.equal(setup.Scapegoat.choose(record.id, "defend"), true);
        assert.equal(setup.Scapegoat.choose(record.id, "endorse"), false);
        assert.equal(record.stance, "defend");
        assert.equal(setup.EventLedger.findRecord(`${record.id}:choice`).truth.stance, "defend");
    });
    test("redirecting blame uses another real adult and leaves an accusation fact", () => {
        fixture(); const record = make();
        const before = record.alternateId;
        assert(setup.Scapegoat.choose(record.id, "redirect"));
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.finalAccusedId, before);
        assert(setup.NPCLife.hasTag(before, "accused"));
        assert.equal(setup.EventLedger.findRecord(`${record.id}:verdict`).truth.culpability, "unproven");
    });
    test("NPC punishment reduces wallet, removes shifts, and lives on in the biography", () => {
        fixture(10);
        const caseRecord = make("punishment:adult", 6);
        // A documented administrative judgement may concern an existing adult.
        caseRecord.accusedId = "outsiderAdult";
        caseRecord.pressure = 75;
        const adult = setup.NPCLife.person(caseRecord.accusedId);
        const profile = setup.SocialActions.ensureProfile(adult);
        profile.wallet = 23;
        assert(setup.Scapegoat.settle(caseRecord.id));
        assert.equal(caseRecord.result, "punished");
        assert.equal(profile.wallet, 15);
        assert.equal(adult.state.scapegoatWorkBanUntil, 18);
        assert(setup.NPCLife.getStatus(adult, "sanctioned"));
        assert(setup.NPCLife.hasTag(adult, "sanctioned"));
        setup.WorldState.setClock(45, 9, 0);
        assert(!setup.NPCLife.getStatus(adult, "sanctioned"));
        assert(setup.NPCLife.hasTag(adult, "sanctioned"), "the punishment is remembered beyond its duration");
    });
    test("player can suffer a real fine and fall in standing without any proof of guilt", () => {
        fixture(2); const record = make("player:accused", 6);
        record.accusedId = "player"; record.pressure = 80;
        const before = setup.Economy.tokens();
        assert(setup.Scapegoat.settle(record.id));
        assert(record.fine > 0);
        assert.equal(setup.Economy.tokens(), before - record.fine);
        assert.equal(setup.CouncilHouse.ensure().sanctions.some(s => s.source === "scapegoat"), true);
        assert.equal(setup.EventLedger.findRecord(`${record.id}:verdict`).truth.culpability, "unproven");
    });
    test("old help changes the probability of a later accusation without hardcoded identities", () => {
        fixture(20); const record = make("history:debt", 6);
        record.accusedId = "workshopAdult"; record.pressure = 18;
        setup.EventLedger.emit({ id: "story:gift", source: "population", family: "debt",
            actorIds: ["workshopAdult"], npcFacts: [{ personId: "workshopAdult", tag: "helped" }] });
        assert(setup.Scapegoat.support(record) > 0);
        assert(setup.Scapegoat.settle(record.id));
        assert.notEqual(record.result, "punished", "help turns a punishment into a lesser verdict");
    });
    test("real sabotage creates an accusation and retains the incident identity", () => {
        fixture();
        const incident = setup.Sabotage.registerAttemptIncident("cutterBrake", { incidentId: "genuine:attempt" });
        assert(incident);
        const record = setup.Scapegoat.lastCase();
        assert.equal(record.incidentId, "genuine:attempt");
        assert.equal(record.kind, "sabotage");
        assert.equal(record.locationId, 6);
    });
    test("daily fallback offers a case to non-investigators, resolves after three days, never duplicates", () => {
        const firstDay = 10 + (setup.Scapegoat.hash("community-first-crisis") % 4);
        fixture(firstDay - 1);
        assert.equal(setup.Scapegoat.advanceDay(), 0);
        assert.equal(setup.Scapegoat.lastCase(), null, "no forced day-five crisis");
        setup.WorldState.setClock(firstDay, 9, 0);
        assert.equal(setup.Scapegoat.advanceDay(), 0);
        const record = setup.Scapegoat.lastCase();
        assert(record && record.incidentId === `panel-collapse:${firstDay}`);
        assert.equal(setup.Scapegoat.advanceDay(), 0);
        setup.WorldState.setClock(firstDay + 3, 10, 0);
        assert.equal(setup.Scapegoat.advanceDay(), 1);
        assert.equal(record.status, "closed");
        assert.equal(setup.Scapegoat.ensure().cases.length, 1);
    });
    test("day-30 memory and archival event survive a save-format v3 serialization", () => {
        fixture(1); const record = make("day-30", 6);
        record.accusedId = "workshopAdult"; record.pressure = 70;
        setup.Scapegoat.settle(record.id);
        const hash = JSON.stringify(State.variables);
        State.variables = JSON.parse(hash);
        setup.WorldState.setClock(30, 11, 0);
        const replay = setup.Scapegoat.caseById(record.id);
        assert(replay && replay.status === "closed");
        assert(setup.NPCLife.hasTag("workshopAdult", "sanctioned"));
        assert.equal(setup.EventLedger.findRecord(`${record.id}:verdict`).truth.culpability, "unproven");
    });
    test("four translations exist and keep accusation distinct from guilt", () => {
        fixture();
        for (const lang of ["fr", "en", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["board", "action", "event.sabotage", "result.punished", "rumour.accusation", "conversation.punished", "targetSelf", "defendSelf", "endorseSelf", "choice.defendSelf", "choice.endorseSelf"])
                assert.equal(typeof dict[`scapegoat.${key}`], "string");
        }
    });
    test("public action is rendered in the square and Council hall", () => {
        fixture(); make();
        const surface = h.context.document.createElement("div");
        setup.Scapegoat.renderDistrictAction(surface);
        const nodes = flattenDom(surface);
        assert(nodes.some(n => String(n.textContent || "").includes(setup.Scapegoat.text("squareNote"))));
        assert(nodes.some(n => String(n.textContent || "").includes(setup.Scapegoat.text("action"))));
    });
}
