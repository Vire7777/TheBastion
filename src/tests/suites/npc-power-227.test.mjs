/* SOUPIR I: authority, withheld wages, shelter, secrets and resistance.
 * All new incidents use real adult residents, true sources and known events. */
export function registerNpcPower227Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 3780;
    const test = (label, fn) => testAt(order++, `v227 power: ${label}`, fn);
    const make = (id, occupation, age = 34) => ({
        id, firstName: id, lastName: "Resident", age, isMinor: age < 18, alive: true,
        workLocation: setup.NPC.OCCUPATIONS[occupation].work, homeLocation: 10,
        occupation, sex: "female", householdId: id + "-house", shift: [420, 960],
        appearance: { height: "average", bodyMass: "average", hairColor: "brown", hairLength: "short",
            distinguishingFeature: "none" },
        personality: { empathy: 55, honesty: 55, ambition: 55, courage: 55,
            aggression: 45, jealousy: 50, discipline: 60, sociability: 50, suspicion: 50 },
        state: { currentLocation: 6, activity: "working" },
        socialLinks: [], playerRelation: {}, knowledge: { nameLevel: 0, occupationLevel: 0 }
    });
    const link = (a, b, roles = ["coworker"], secret = false) => {
        a.socialLinks.push({ targetId: b.id, roles, secret, trust: 30, affinity: 25,
            resentment: 0, fear: 0, respect: 20 });
    };
    const prepare = (day = 2) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, locationId: 4, money: 100 });
        const population = State.variables.npcPopulation;
        population.splice(0, population.length, make("senior", "chemist"),
            make("worker", "myceliumWorker"), make("ally", "myceliumWorker"),
            make("housemate", "server"), make("minor", "apprentice", 15));
        const [senior, worker, ally, housemate, minor] = population;
        for (const p of population) setup.NPCEconomy.profile(p).wallet = 18;
        senior.socialActionProfile.wallet = 40;
        worker.socialActionProfile.wallet = 2;
        ally.socialActionProfile.wallet = 18;
        housemate.socialActionProfile.wallet = 30;
        link(senior, worker); link(worker, senior);
        link(worker, ally); link(ally, worker);
        link(housemate, worker, ["neighbour"]); link(worker, housemate, ["neighbour"]);
        link(senior, minor); link(minor, senior);
        return { senior, worker, ally, housemate, minor };
    };
    const entry = (actor, target, kind, leverage, fields = {}) => ({ actor, target, kind, leverage,
        link: setup.NPC.getLink(actor, target.id), score: 100, ...fields });

    test("all four levers require a real source", () => {
        const { senior, worker, ally, housemate, minor } = prepare();
        assert(setup.PowerLevers.sources(senior, worker).some(x => x.type === "professional"));
        assert(!setup.PowerLevers.sources(ally, senior).some(x => x.type === "professional"));
        assert(!setup.PowerLevers.sources(housemate, worker).some(x => x.type === "material"));
        assert(!setup.PowerLevers.sources(senior, minor).length);
        setup.NPCLife.createDebt(worker.id, senior.id, 8, "true-debt");
        assert(setup.PowerLevers.sources(senior, worker).some(x => x.type === "economic" && x.eventId === "true-debt"));
        setup.NPC.getLink(senior, worker.id).secret = true;
        setup.NPC.getLink(senior, worker.id).roles = ["inLove"];
        assert(setup.PowerLevers.sources(senior, worker).some(x => x.type === "personal"));
    });
    test("a superior can withhold actual positive pseudo-earnings for two days", () => {
        const { senior, worker } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        assert(record && record.id);
        assert.equal(worker.state.socialWageDockUntil, 4);
        assert(setup.NPCLife.hasTag(worker, "wagesWithheld"));
        const noDock = setup.NPCEconomy.cashDeltaForDay(worker, 7);
        const dock = setup.NPCEconomy.cashDeltaForDay(worker, 3);
        assert(noDock > 0 && dock <= 0);
        assert.equal(setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2), null);
    });
    test("pressure is not fabricated when there is no superior", () => {
        const { worker, senior } = prepare();
        setup.PowerLevers.state();
        const before = JSON.stringify(State.variables);
        assert.equal(setup.NPCAutonomy.perform(entry(worker, senior, "wagePressure", "professional"), 2), null);
        assert.equal(JSON.stringify(State.variables), before);
    });
    test("a real loan permits economic leverage but a settled debt does not", () => {
        const { senior, worker } = prepare();
        setup.NPCLife.createDebt(worker.id, senior.id, 5, "debt:227");
        assert(setup.NPCAutonomy.perform(entry(senior, worker, "serviceDemand", "economic"), 2));
        setup.NPCState.setStatus(worker, "indebted", { clear: true });
        assert(!setup.PowerLevers.sources(senior, worker).some(x => x.type === "economic"));
    });
    test("a bunk cannot be threatened until an actual neighbour lends it", () => {
        const { housemate, worker } = prepare();
        assert.equal(setup.NPCAutonomy.perform(entry(housemate, worker, "bedThreat", "material"), 2), null);
        assert(setup.NPCAutonomy.perform(entry(housemate, worker, "offerBunk", "material"), 2));
        assert(setup.PowerLevers.sources(housemate, worker, 3).some(x => x.type === "material"));
        assert(setup.NPCAutonomy.perform(entry(housemate, worker, "bedThreat", "material"), 3));
        assert(setup.NPCLife.hasTag(worker, "shelterThreatened"));
    });
    test("private secret cannot be fabricated or exposed in the public journal", () => {
        const { senior, worker } = prepare();
        assert.equal(setup.NPCAutonomy.perform(entry(senior, worker, "secretThreat", "personal"), 2), null);
        const rel = setup.NPC.getLink(senior, worker.id);
        rel.roles = ["inLove"];
        rel.secret = true;
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "secretThreat", "personal"), 2);
        assert(record);
        assert(!setup.EventLedger.knows(record.id, "player"));
        const archived = setup.EventLedger.findRecord(record.id);
        assert.equal(archived.truth.leverage, "personal");
        assert(!archived.truth.secretDetails);
    });
    test("resistance changes relations, closes the old pressure, persists after reload", () => {
        const { senior, worker } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        setup.WorldState.setClock(3, 10, 0);
        const response = setup.NPCAutonomy.perform(entry(worker, senior, "resistPressure", "professional",
            { pressureId: record.id }), 3);
        assert(response);
        assert(setup.NPCLife.hasTag(worker, "resisted"));
        assert.equal(setup.PowerLevers.pressureFor(worker, 4), null);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(32, 10, 0);
        assert(setup.NPCLife.hasTag(worker, "wagesWithheld"));
        assert(setup.NPCLife.hasTag(worker, "resisted"));
    });
    test("a compassionate friend can protect victim and release withheld wages", () => {
        const { senior, worker, ally } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        setup.WorldState.setClock(3, 10, 0);
        const response = setup.NPCAutonomy.perform(entry(ally, worker, "offerProtection", "professional",
            { pressureId: record.id }), 3);
        assert(response);
        assert(worker.state.socialWageDockUntil < 3);
        assert(setup.NPCLife.hasTag(worker, "protected"));
    });
    test("the player can intervene only after a real disclosure", () => {
        const { senior, worker, ally } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        setup.WorldState.setClock(3, 10, 0);
        const provider = setup.ConversationProviders.list().find(x => x.id === "npc-power-intervention");
        assert(provider);
        assert.equal(provider.actionGroups(worker).length, 0);
        assert.equal(provider.resolveAction(ally, `npcPower:help:${record.id}`).text, setup.t("npc.power.unavailable"));
        const answer = setup.NPCAutonomy.ask(worker, record.id);
        assert(!setup.EventLedger.knows(record.id, "player"));
        setup.ConversationProviders.observeRendered(worker, answer, answer.text);
        const text = answer.text;
        assert(text.includes("senior") && setup.EventLedger.knows(record.id, "player"));
        const available = provider.actionGroups(worker).flatMap(x => x.actions);
        assert.equal(available.length, 1);
        const help = provider.resolveAction(worker, available[0].id);
        assert(typeof help.text === "string" && help.text.length > 20);
        assert.equal(provider.actionGroups(worker).length, 0);
        assert(setup.EventLedger.knows(`${record.id}:player-pledge`, "player"));
    });
    test("the player cannot see private social acts until hearing them", () => {
        const { senior, worker } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "refusedDominance", "professional"), 2);
        assert(record && !setup.EventLedger.knows(record.id, "player"));
        assert.equal(setup.NPCLife.knownFacts(worker).length, 0);
        const answer = setup.NPCAutonomy.ask(worker, record.id);
        setup.ConversationProviders.observeRendered(worker, answer, answer.text);
        // A participant's own account is discoverable, but must not be
        // presented as objective private truth in the people notebook.
        assert.equal(setup.NPCLife.knownFacts(worker).length, 0);
        const heard = setup.EventLedger.forActor(worker.id, { limit: 10 })
            .find(entry => entry.id === record.id);
        assert(heard && heard.account && heard.account.firsthand === true);
    });
    test("mercy is a regular trait-influenced outcome", () => {
        const { senior, worker } = prepare();
        const original = setup.NPCBehaviour.dimension;
        let kind = [];
        try {
            for (const values of [[90, 10, 10], [10, 90, 80]]) {
                setup.NPCBehaviour.dimension = (_, key) => ({ compassion: values[0], dominance: values[1], vindictiveness: values[2] })[key] || 50;
                kind.push(Array.from({ length: 100 }, (_, i) => setup.PowerLevers.choose(senior, worker, i + 2,
                    { type: "professional" })).filter(x => x === "refusedDominance").length);
            }
        } finally { setup.NPCBehaviour.dimension = original; }
        assert(kind[0] > kind[1] + 20);
        assert(kind[1] > 10 && kind[1] < 90);
    });
    test("autonomy choices can generate more than loans, with bounded state", () => {
        const { senior, worker, ally } = prepare();
        const state = setup.NPCAutonomy.ensure();
        for (let d = 2; d <= 30; d++) {
            setup.WorldState.setClock(d, 10, 0);
            setup.NPCAutonomy.step(d);
        }
        const all = Object.values(setup.EventLedger.ensure().archive)
            .filter(r => r.source === "npcAutonomy");
        assert(all.length >= 4);
        assert(all.some(r => !["loan", "repayment"].includes(r.type)));
        assert(state.recentKinds.length <= 35);
        assert(setup.PowerLevers.state().pending.length <= setup.PowerLevers.MAX_PENDING);
        assert(setup.PowerLevers.state().bunks.length <= setup.PowerLevers.MAX_BUNKS);
        assert(!all.some(r => r.actorIds.includes("minor")));
    });
    test("day-30 casting remembers a private abuse after its detailed ledger expires", () => {
        const { senior, worker } = prepare();
        const record = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        assert(record && setup.NPCLife.hasTag(worker, "wagesWithheld"));
        setup.WorldState.setClock(32, 10, 0);
        setup.NPCAutonomy.prune(32);
        assert.equal(setup.EventLedger.findRecord(record.id), null);
        assert(setup.NPCLife.hasTag(worker, "wagesWithheld"));
        assert(setup.NarrativeCasting.motives(worker, "accuser", senior.id, 32)
            .some(motive => motive.id === "revenge"));
    });
    test("known harms and unpaid debts are never deleted by social history pruning", () => {
        const { senior, worker } = prepare();
        const pressure = setup.NPCAutonomy.perform(entry(senior, worker, "wagePressure", "professional"), 2);
        setup.WorldState.setClock(3, 10, 0);
        const answer = setup.NPCAutonomy.ask(worker, pressure.id);
        setup.ConversationProviders.observeRendered(worker, answer, answer.text);
        assert(setup.EventLedger.knows(pressure.id, "player"));
        // Another unobserved loan stays because its actual outstanding balance matters.
        const loan = setup.NPCAutonomy.perform(entry(senior, worker, "loan", null,
            { amount: 3 }), 3);
        assert(loan);
        assert.equal(setup.NPCLife.getStatus(worker, "indebted")?.eventId, loan.id);
        setup.WorldState.setClock(32, 10, 0);
        setup.NPCAutonomy.prune(32);
        assert(setup.EventLedger.findRecord(pressure.id));
        assert(setup.EventLedger.findRecord(loan.id));
        assert.equal(setup.NPCLife.getStatus(worker, "indebted")?.eventId, loan.id);
    });
    test("all public and speaker texts exist in four languages", () => {
        prepare();
        const kinds = ["serviceDemand", "wagePressure", "bedThreat", "secretThreat",
            "refusedDominance", "offerBunk", "offerProtection", "submitPressure", "resistPressure", "reportPressure"];
        for (const lang of ["fr", "en", "es", "hu"]) {
            for (const kind of kinds) for (const suffix of ["rumour", "account"]) {
                for (const role of suffix === "account" ? ["actor", "target"] : [""]) {
                    const key = suffix === "rumour" ? `npc.autonomy.rumour.${kind}`
                        : `npc.autonomy.account.${kind}.${role}`;
                    assert(typeof setup.translations[lang][key] === "string"
                        && setup.translations[lang][key].length > 25, `${lang}: ${key}`);
                }
            }
            assert(setup.translations[lang]["npc.power.offerHelp"]);
        }
    });
}
