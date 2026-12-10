/* v0.1.222 — An actual workshop casualty enters an NPC-to-NPC debt and
 * changes a generic Council witness's later testimony. No fixed cast. */
export function registerNpcConsequenceChain222Tests(h) {
    const { testAt, assert, reset, resetExpeditionWorld, setup, State } = h;
    let order = 3500;
    const test = (name, fn) => testAt(order++, `v222 chain: ${name}`, fn);
    const person = (id, occupation, workLocation = 8, age = 32) => ({
        id, firstName: id, lastName: "Resident", age, alive: true, isMinor: age < 18,
        occupation, workLocation, homeLocation: workLocation, sex: "female",
        knowledge: { nameLevel: 2, occupationLevel: 2 },
        state: { currentLocation: workLocation, activity: "working", mood: "neutral" },
        socialLinks: [], personality: { empathy: 50 }, playerRelation: {}
    });
    const fixture = () => {
        const people = [person("w1", "mechanic"), person("w2", "repairer"),
            person("l1", "dealer", 10), person("l2", "trader", 10),
            person("c1", "clerk", 11), person("minor", "trader", 10, 15)];
        reset({ day: 1, hour: 9, money: 90, locationId: 8, npcPopulation: people });
        return people;
    };
    const injure = (id = "w1", eventId = `injured:${id}`, known = true) => setup.EventLedger.emit({
        id: eventId, source: "population", family: "workshops", type: "injuredWorker",
        actorIds: [id], knownTo: known ? ["player"] : [],
        npcFacts: [{ personId: id, tag: "injuredAtWork", status: "injured", untilDay: 9 }],
        perceptions: known ? { player: { text: "I saw the worker fall." } } : {}
    });
    const openDebt = (known = true) => {
        fixture(); injure("w1", "injured:w1", known);
        setup.WorldState.setClock(2, 10, 0);
        assert.equal(setup.NPCThreads.advanceDay(), 1);
        const worker = setup.NPCLife.person("w1");
        const debt = setup.NPCLife.getStatus(worker, "indebted");
        assert(debt && Number(debt.amount) > 0);
        return { worker, debt };
    };

    test("one injury creates a hidden debt with a real adult Lower District creditor", () => {
        const { worker, debt } = openDebt();
        const lender = setup.NPCLife.person(debt.toId);
        assert(["l1", "l2"].includes(lender.id));
        assert(setup.NPCLife.hasTag(worker, "inDebtTo"));
        assert.equal(setup.EventLedger.knows(debt.eventId, "player"), false);
        assert.equal(setup.NPCLife.knownFacts(worker).some(f => f.tag === "inDebtTo"), false);
        assert.equal(setup.NPCThreads.advanceDay(), 0, "no duplicate loan on same day");
        setup.WorldState.setClock(3, 10, 0);
        assert.equal(setup.NPCThreads.advanceDay(), 0, "no duplicate loan next day");
    });
    test("conversation reveals the loan only after the injured resident tells you", () => {
        const { worker, debt } = openDebt();
        const group = setup.ConversationProviders.list().find(p => p.id === "injured-worker-debt").actionGroups(worker);
        assert(group.some(g => (g.actions || []).some(a => a.id === "injuryDebt:ask")));
        assert(!group.some(g => (g.actions || []).some(a => a.id === "injuryDebt:exploit")));
        const response = setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
        assert(response.handled && response.result.text.includes(String(debt.amount)));
        assert.equal(setup.EventLedger.knows(debt.eventId, "player"), true);
        assert(setup.NPCLife.knownFacts(worker).some(f => f.tag === "inDebtTo"));
        assert(setup.ConversationProviders.list().find(p => p.id === "injured-worker-debt").actionGroups(worker).some(g => (g.actions || []).some(a => a.id === "injuryDebt:help")));
    });
    test("a private injury does not give away a secret debt to the player", () => {
        const { worker, debt } = openDebt(false);
        assert(!setup.NPCThreads.canDiscuss(worker));
        assert(!setup.ConversationProviders.list().find(p => p.id === "injured-worker-debt").actionGroups(worker).some(g => (g.actions || []).some(a => a.id === "injuryDebt:ask")));
        assert.equal(setup.EventLedger.knows(debt.eventId, "player"), false);
    });
    test("gift lowers the debt and leaves an enduring grateful memory", () => {
        const { worker, debt } = openDebt();
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
        const original = debt.amount;
        const balance = setup.Economy.tokens();
        const response = setup.ConversationProviders.resolveAction(worker, "injuryDebt:help");
        assert(response.handled);
        assert.equal(setup.Economy.tokens(), balance - Math.min(10, original));
        assert.equal(setup.NPCLife.getStatus(worker, "indebted").amount, original - 10);
        assert.equal(setup.NPCThreads.testimony(worker), "grateful");
        assert.equal(setup.NPCThreads.canDiscuss(worker), false);
        assert(setup.NPCLife.knownFacts(worker).some(f => f.tag === "helped"));
    });
    test("buying the debt has a social cost; a refusal also leaves a durable trace", () => {
        for (const [action, expected] of [["exploit", "coerced"], ["refuse", "abandoned"]]) {
            const { worker, debt } = openDebt();
            setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
            const old = setup.Economy.tokens();
            const amount = debt.amount;
            const response = setup.ConversationProviders.resolveAction(worker, `injuryDebt:${action}`);
            assert(response.handled);
            assert.equal(setup.NPCThreads.testimony(worker), expected);
            assert.equal(setup.Economy.tokens(), old - (action === "exploit" ? amount : 0));
            assert.equal(setup.NPCMemory.favorsFromNpc(worker), action === "exploit" ? 1 : 0,
                "buying a debt must create a usable reciprocal NPC obligation");
            assert.equal(setup.NPCLife.getStatus(worker, "indebted") === null, action === "exploit");
            assert.equal(setup.ConversationProviders.resolveAction(worker, `injuryDebt:${action}`).result.text, setup.NPCThreads.text("gone"));
        }
    });
    test("no money means no gift, no debit, and no fabricated intervention", () => {
        const { worker } = openDebt();
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
        setup.Economy.setTokens(0);
        assert(setup.ConversationProviders.resolveAction(worker, "injuryDebt:exploit").result.text === setup.NPCThreads.text("poor", { name: setup.World.personName(worker) }));
        assert.equal(setup.NPCThreads.testimony(worker), "afraid");
        assert(setup.NPCThreads.canDiscuss(worker));
    });
    test("a second accident starts a new case rather than inheriting the earlier intervention", () => {
        const { worker, debt } = openDebt();
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:exploit");
        assert.equal(setup.NPCThreads.testimony(worker), "coerced");
        setup.WorldState.setClock(6, 10, 0);
        injure("w1", "injured:w1:again");
        setup.WorldState.setClock(7, 10, 0);
        assert.equal(setup.NPCThreads.advanceDay(), 1);
        const newDebt = setup.NPCLife.getStatus(worker, "indebted");
        assert(newDebt && newDebt.eventId !== debt.eventId);
        assert.equal(setup.NPCThreads.testimony(worker), "afraid");
        assert.equal(setup.NPCThreads.canDiscuss(worker), true);
        assert.equal(setup.NPCThreads.intervention(worker, debt.eventId), "exploited",
            "the original moral choice is still legible in the old case");
    });
    test("underage NPCs cannot borrow, be loan-sharks, or become case witnesses", () => {
        fixture();
        assert.equal(setup.NPCLife.createDebt("minor", "l1", 8, "forbidden:1"), null);
        assert.equal(setup.NPCLife.createDebt("w1", "minor", 8, "forbidden:2"), null);
        injure("minor", "forbidden:injury");
        setup.WorldState.setClock(2, 10, 0);
        assert.equal(setup.NPCThreads.advanceDay(), 0);
        assert.equal(setup.NPCLife.getStatus("minor", "indebted"), null);
    });
    test("an eligible witness must have BOTH injury and debt in their real biography", () => {
        fixture();
        injure("w1");
        assert.equal(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.workshopDebt.eligible(), false);
        setup.WorldState.setClock(2, 9, 0);
        setup.NPCThreads.advanceDay();
        assert.equal(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.workshopDebt.eligible(), true);
    });
    test("a 30-day save reload preserves testimony even after healing and repaying", () => {
        const { worker } = openDebt();
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
        setup.ConversationProviders.resolveAction(worker, "injuryDebt:exploit");
        const originalId = worker.id;
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(30, 9, 0);
        const restored = setup.NPCLife.person(originalId);
        assert.equal(setup.NPCLife.getStatus(restored, "injured"), null);
        assert.equal(setup.NPCLife.getStatus(restored, "indebted"), null);
        assert.equal(setup.NPCThreads.testimony(restored), "coerced");
        assert(["l1", "l2"].includes(setup.NPCThreads.borrowedFrom(restored)));
        assert(setup.NPCLife.hasTag(restored, "inDebtTo"));
        assert(setup.NPCLife.hasTag(restored, "exploited"));
    });
    test("new investigation board casts an actually injured debtor, no invented actor", () => {
        resetExpeditionWorld({ day: 1, hour: 10, minute: 0, locationId: 11, money: 80 });
        const residents = setup.NPCState.population();
        const worker = residents.find(p => p.alive !== false && p.age >= 18 && setup.Workshops.WORK_OCCUPATIONS.includes(p.occupation));
        const lender = residents.find(p => p.alive !== false && p.age >= 18 && p.id !== worker.id
            && (Number(p.workLocation) === 10 || Number(p.homeLocation) === 10)
            && setup.NPCThreads.CREDIT_OCCUPATIONS.includes(p.occupation));
        assert(worker && lender, "the generated Bastion needs adults in both occupations");
        injure(worker.id, "actual-worker-incident");
        setup.WorldState.setClock(2, 10, 0);
        setup.NPCThreads.advanceDay();
        const realDebt = setup.NPCLife.getStatus(worker, "indebted");
        assert(realDebt, "actual injury triggers a real creditor");
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 2;
        council.caseBoard.week = -1;
        council.caseBoard.cases = [];
        const cases = setup.CouncilHouse.ensureWeeklyCases(council);
        const current = cases.find(c => c.templateId === "workshopDebt");
        assert(current, "qualified Council investigator should receive a real file");
        assert.equal(current.actors.workerId, worker.id);
        assert.equal(current.actors.lenderId, realDebt.toId);
        assert(setup.NPCLife.adult(setup.CouncilHouse.casePerson(current.actors.foremanId)));
    });
    test("real station interrogation records a humanized answer and a sanction in the resident's biography", () => {
        resetExpeditionWorld({ day: 1, hour: 10, minute: 0, locationId: 11, money: 100, hunger: 0, thirst: 0, fatigue: 0 });
        const worker = setup.NPCState.population().find(p => p.alive !== false && Number(p.age) >= 18
            && setup.Workshops.WORK_OCCUPATIONS.includes(p.occupation));
        injure(worker.id, `full-chain:${worker.id}`);
        setup.WorldState.setClock(2, 10, 0);
        assert.equal(setup.NPCThreads.advanceDay(), 1);
        assert.equal(setup.NPCThreads.testimony(worker), "afraid");
        const record = { id: "v222-live-council", templateId: "workshopDebt", status: "open", mode: "station",
            advanced: true, activated: true, actionCount: 0, interviews: {}, evidence: [], sceneChecks: {}, contradictions: {},
            actors: setup.CouncilHouse.buildAdvancedCaseActors("workshopDebt", setup.CouncilHouse.caseWeek()) };
        assert.equal(record.actors.workerId, worker.id);
        const council = setup.CouncilHouse.ensure();
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        council.inspectorCareer.grade = 2;
        const check = setup.CouncilHouse.resolveInvestigationCheck;
        try {
            setup.CouncilHouse.resolveInvestigationCheck = () => ({ outcome: "success", success: true });
            setup.CouncilHouse.summonStationWitnesses(record);
            const first = setup.CouncilHouse.askAdvancedQuestion(record.id, "worker", "injury");
            assert(first && first.added.includes("injuryRecorded"), "an actual summoned witness can answer");
            const second = setup.CouncilHouse.askAdvancedQuestion(record.id, "worker", "pressure");
            assert(second && second.added.includes("workerKeepsQuiet"));
            assert.equal(record.witnessAnswers["worker.pressure"], "afraid");
            assert(setup.CouncilHouse.canConcludeAdvancedCase(record));
            assert(setup.CouncilHouse.resolveAdvancedConclusion(record.id, "blameWorker"));
            assert.equal(record.status, "closed");
            assert(setup.NPCLife.hasTag(worker, "accused"));
            assert(setup.NPCLife.hasTag(worker, "sanctioned"));
            assert(setup.NPCLife.getStatus(worker, "sanctioned"));
            assert(setup.NPCLife.hasTag(worker, "witnessed"));
        } finally { setup.CouncilHouse.resolveInvestigationCheck = check; }
    });
    test("generic Council question snapshots the day-30 witness's actual choice", () => {
        for (const [action, variant, evidence] of [
            ["help", "grateful", "workerSupportsInvestigation"],
            ["exploit", "coerced", "workerFearsCollector"],
            ["refuse", "abandoned", "workerDistrustsPlayer"]
        ]) {
            const { worker } = openDebt();
            setup.ConversationProviders.resolveAction(worker, "injuryDebt:ask");
            setup.ConversationProviders.resolveAction(worker, `injuryDebt:${action}`);
            State.variables = JSON.parse(JSON.stringify(State.variables));
            setup.WorldState.setClock(30, 11, 0);
            const record = { templateId: "workshopDebt", actors: { workerId: "w1", lenderId: "l1", foremanId: "w2" }, witnessAnswers: {} };
            const pressure = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.workshopDebt.witnesses[0].questions[1];
            const found = setup.CouncilHouse.memoryWitnessEvidence(record, "worker", pressure, true);
            assert.equal(found[0], evidence);
            assert.equal(record.witnessAnswers["worker.pressure"], variant);
            assert.equal(setup.CouncilHouse.advancedWitnessAnswerKey(record, "worker", "pressure"),
                `council.investigator.advanced.workshopDebt.answer.worker.pressure.${variant}`);
            assert.equal(setup.NPCThreads.testimony(setup.NPCLife.person("w1")), variant);
        }
    });
}
