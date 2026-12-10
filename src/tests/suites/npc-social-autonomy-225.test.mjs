/* Autonomy, real residents, conserved wallets, knowledge and long memory. */
export function registerNpcSocialAutonomy225Tests(h) {
    const { testAt, assert, resetExpeditionWorld, setup, State } = h;
    let order = 3660;
    const test = (name, fn) => testAt(order++, `v225 autonomy: ${name}`, fn);
    const make = (id, age = 35) => ({
        id, firstName: id, lastName: "Resident", age, alive: true, isMinor: age < 18,
        occupation: "repairer", workLocation: 6, homeLocation: 10,
        sex: "male", appearance: { height: "average", bodyMass: "average", hairColor: "brown", hairLength: "short", distinguishingFeature: "none" },
        socialLinks: [], personality: { empathy: 65, honesty: 60, ambition: 40,
            courage: 50, jealousy: 50, suspicion: 40, aggression: 45, discipline: 55, sociability: 55 },
        playerRelation: {}, knowledge: { nameLevel: 0, occupationLevel: 0 },
        state: { currentLocation: 6, activity: "working", mood: "neutral" }
    });
    const prepare = (day = 2, children = false) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, money: 120, locationId: 4 });
        const residents = setup.NPCState.population();
        residents.splice(0, 4, make("alice"), make("bob"), make("celia"), make("kid", children ? 15 : 35));
        const [a, b, c, kid] = residents;
        const link = (p, q, opts = {}) => p.socialLinks.push({ targetId: q.id,
            roles: ["coworker"], affinity: 40, trust: 35, respect: 10,
            resentment: 0, fear: 0, secret: false, ...opts });
        link(a, b); link(b, a); link(b, c); link(c, b);
        link(a, kid); link(kid, a);
        for (const person of State.variables.npcPopulation) {
            const profile = setup.NPCEconomy.profile(person);
            profile.wallet = 8;
        }
        a.socialActionProfile.wallet = 35;
        b.socialActionProfile.wallet = 1;
        c.socialActionProfile.wallet = 32;
        kid.socialActionProfile.wallet = 1;
        return { a, b, c, kid };
    };
    const entry = (actor, target, kind, amount = 0) => ({ actor, target, kind, amount,
        link: setup.NPC.getLink(actor, target.id), score: 100 });
    const money = people => people.reduce((sum, p) => sum + setup.NPCAutonomy.wallet(p), 0);

    test("module is registered once after population and economy hooks", () => {
        prepare();
        const hook = setup.WorldTimeHooks.list().filter(hook => hook.id === "npcSocialAutonomy");
        assert.equal(hook.length, 1);
        assert.equal(hook[0].priority, 23);
        assert.equal(setup.NPCAutonomy.MAX_PER_DAY, 3);
    });
    test("loan transfers real money and records a durable pair debt", () => {
        const { a, b } = prepare();
        const before = money([a, b]);
        const record = setup.NPCAutonomy.perform(entry(a, b, "loan", 3), 2);
        assert(record && !setup.EventLedger.knows(record.id, "player"));
        assert.equal(money([a, b]), before);
        assert.equal(setup.NPCAutonomy.wallet(a), 32);
        assert.equal(setup.NPCAutonomy.wallet(b), 4);
        assert.equal(setup.NPCLife.getStatus(b, "indebted").toId, a.id);
        assert.equal(setup.NPCLife.getStatus(b, "indebted").amount, 3);
        assert(setup.NPCLife.hasTag(a.id, "lentMoney"));
        assert.equal(setup.EventLedger.forActor(b.id).length, 0);
        assert.equal(setup.NPCAutonomy.perform(entry(a, b, "loan", 3), 2), null);
        assert.equal(money([a, b]), before);
    });
    test("free aid moves money but creates no debt", () => {
        const { a, b } = prepare();
        const before = money([a, b]);
        const trust = setup.NPC.getLink(b, a.id).trust;
        const record = setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2);
        assert(record);
        assert.equal(money([a, b]), before);
        assert.equal(setup.NPCLife.getStatus(b, "indebted"), null);
        assert.equal(setup.NPC.getLink(b, a.id).trust, trust + 6);
        assert(setup.NPCLife.hasTag(b.id, "helped"));
    });
    test("refusal keeps cash but leaves real resentment", () => {
        const { a, b } = prepare();
        const before = money([a, b]);
        const resentment = setup.NPC.getLink(b, a.id).resentment;
        assert(setup.NPCAutonomy.perform(entry(a, b, "refusal"), 2));
        assert.equal(money([a, b]), before);
        assert.equal(setup.NPC.getLink(b, a.id).resentment, resentment + 7);
        assert(setup.NPCLife.hasTag(b.id, "refusedHelp"));
        assert(setup.NPCLife.hasTag(a.id, "deniedHelp"));
    });
    test("quarrel and reconciliation alter both original links", () => {
        const { a, b } = prepare();
        const trust = setup.NPC.getLink(a, b.id).trust;
        assert(setup.NPCAutonomy.perform(entry(a, b, "quarrel"), 2));
        assert(setup.NPCAutonomy.perform(entry(a, b, "reconcile"), 3));
        assert.equal(setup.NPC.getLink(a, b.id).trust, trust);
        assert(setup.NPCLife.hasTag(a.id, "quarreled"));
        assert(setup.NPCLife.hasTag(b.id, "reconciled"));
    });
    test("real repayments settle partial then full debts without new tokens", () => {
        const { a, b } = prepare();
        assert(setup.NPCLife.createDebt(b.id, a.id, 5, "original-debt"));
        b.socialActionProfile.wallet = 15;
        a.socialActionProfile.wallet = 15;
        const before = money([a, b]);
        assert(setup.NPCAutonomy.perform(entry(b, a, "repayment", 3), 2));
        assert.equal(setup.NPCLife.getStatus(b, "indebted").amount, 2);
        assert.equal(money([a, b]), before);
        assert(setup.NPCAutonomy.perform(entry(b, a, "repayment", 2), 3));
        assert.equal(setup.NPCLife.getStatus(b, "indebted"), null);
        assert.equal(money([a, b]), before);
    });
    test("no token creation or overflow at wallet cap", () => {
        const { a, b } = prepare();
        b.socialActionProfile.wallet = setup.NPCEconomy.MAX_WALLET - 1;
        const initial = money([a, b]);
        assert(setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2));
        assert.equal(money([a, b]), initial);
        assert.equal(setup.NPCAutonomy.wallet(b), setup.NPCEconomy.MAX_WALLET);
        assert.equal(setup.NPCAutonomy.wallet(a), 34);
    });
    test("only real adult pairs may act", () => {
        const { a, kid } = prepare(2, true);
        assert.equal(setup.NPCAutonomy.links(a).some(link => link.targetId === kid.id), false);
        assert.equal(setup.NPCAutonomy.perform(entry(a, kid, "aid", 2), 2), null);
        assert.equal(setup.EventLedger.forActor(kid.id, { internal: true }).length, 0);
    });
    test("hidden events do not reveal names or notebook histories", () => {
        const { a, b } = prepare();
        const record = setup.NPCAutonomy.perform(entry(a, b, "loan", 3), 2);
        assert(record);
        assert.equal(setup.EventLedger.ensure().records.some(item => item.id === record.id), false);
        const archived = setup.EventLedger.findRecord(record.id);
        assert(archived && !('impacts' in archived) && Array.isArray(archived.npcFacts));
        assert(!setup.NPC.isNameKnown(a));
        assert(!setup.NPC.isNameKnown(b));
        assert(!setup.EventLedger.knows(record.id, "player"));
        assert(!setup.NPCLife.knownFacts(b).length);
    });
    test("rumour hearing gives only an explicitly marked second-hand belief", () => {
        const { a, b } = prepare();
        const record = setup.NPCAutonomy.perform(entry(a, b, "loan", 3), 2);
        const gossip = setup.Rumours.ensure().facts.find(item => item.values && item.values.eventId === record.id);
        if (!gossip) setup.NPCAutonomy.publish(entry(a, b, "quarrel"), record, 2);
        const news = setup.Rumours.ensure().facts.find(item => item.values && item.values.eventId === record.id);
        if (news) assert.equal(setup.EventLedger.has(`rumour:${news.id}`), false,
            "unheard background whispers should not permanently enter the ledger");
        // `hearRumour` is the same path called by the real listening UI.
        const candidate = news || { source: "npcAutonomy", values: { actorId: a.id, targetId: b.id, eventId: record.id,
            actor: setup.NPCAutonomy.fullName(a), target: setup.NPCAutonomy.fullName(b), amount: 3 } };
        assert(setup.SocialFabric.hearRumour(candidate));
        assert(setup.EventLedger.knows(record.id, "player"));
        assert.equal(setup.EventLedger.forActor(a.id)[0].account.firsthand, false);
        assert.equal(setup.EventLedger.forActor(a.id)[0].account.reliability, "rumoured");
        assert.equal(setup.EventLedger.forActor(a.id)[0].truth, undefined);
        assert(setup.NPC.isNameKnown(a) && setup.NPC.isNameKnown(b));
    });
    test("rumour publication stays private until the listening action records it", () => {
        const { a, b } = prepare();
        const record = setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2);
        const gossip = setup.Rumours.ensure().facts.find(item => item.values?.eventId === record.id)
            || setup.Rumours.publishFact({
                id: `social:${record.id}`, source: "npcAutonomy", day: 2,
                key: "npc.autonomy.rumour.aid", recordPublication: false,
                values: { eventId: record.id, actorId: a.id, targetId: b.id,
                    actor: a.firstName, target: b.firstName, amount: 2 }
            });
        assert.equal(setup.EventLedger.has(`rumour:${gossip.id}`), false);
        assert.equal(setup.EventLedger.knows(record.id, "player"), false);
        setup.Rumours.recordKnowledge(gossip, "street", "street");
        assert.equal(setup.EventLedger.knows(`rumour:${gossip.id}`, "player"), true);
        assert.equal(setup.EventLedger.knows(record.id, "player"), true);
        assert.equal(setup.EventLedger.forActor(a.id)[0].account.firsthand, false);
    });
    test("a person can explain a rumour themselves, changing hearsay to first-hand", () => {
        const { a, b } = prepare();
        const record = setup.NPCAutonomy.perform(entry(a, b, "refusal"), 2);
        assert(setup.SocialFabric.hearRumour({ source: "npcAutonomy", values: { actorId: a.id, targetId: b.id,
            eventId: record.id, actor: setup.NPCAutonomy.fullName(a), target: setup.NPCAutonomy.fullName(b) } }));
        const provider = setup.ConversationProviders.list().find(item => item.id === "npc-social-autonomy");
        const available = provider.actionGroups(a).flatMap(group => group.actions || [])
            .filter(action => action.id.startsWith("npcAutonomy:ask:"));
        assert.equal(available.length, 1);
        // A conversation is paid at modal close, never during the response.
        // A premature time tick could move the speaker and hide their words.
        const previousAdvance = setup.GameTime.advance;
        let said;
        try {
            setup.GameTime.advance = () => { throw new Error("The answer must not advance time inside an open conversation"); };
            said = provider.resolveAction(a, available[0].id);
        } finally { setup.GameTime.advance = previousAdvance; }
        assert(typeof said.text === "string" && said.text.length > 30);
        // The response must actually be drawn before becoming a first-hand account.
        assert.equal(setup.EventLedger.forActor(a.id)[0].account.firsthand, false);
        setup.ConversationProviders.observeRendered(a, said, said.text);
        const observed = setup.EventLedger.forActor(a.id)[0];
        assert.equal(observed.account.firsthand, true);
        assert.equal(observed.account.sourceId, a.id);
        assert.equal(provider.actionGroups(a).flatMap(group => group.actions || [])
            .filter(action => action.id.startsWith("npcAutonomy:ask:")).length, 0);
    });
    test("someone uninvolved cannot claim a private account", () => {
        const { a, b, c } = prepare();
        const record = setup.NPCAutonomy.perform(entry(a, b, "quarrel"), 2);
        assert.equal(setup.NPCAutonomy.ask(c, record.id).text, setup.NPCAutonomy.text("unavailable"));
        assert.equal(setup.EventLedger.knows(record.id, "player"), false);
    });
    test("daily hook is idempotent even after a save-format-v3 clone", () => {
        prepare(2);
        const state = setup.NPCAutonomy.ensure();
        state.lastDay = 1;
        const first = setup.SocialFabric.runProducer("npcSocialAutonomy");
        assert(first >= 0 && first <= 3);
        const length = setup.EventLedger.ensure().nextSerial;
        assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"), 0);
        assert.equal(setup.EventLedger.ensure().nextSerial, length);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"), 0);
        assert.equal(setup.EventLedger.ensure().nextSerial, length);
    });
    test("one living cast may not act twice in the same pulse", () => {
        prepare(2);
        const recordsBefore = setup.EventLedger.ensure().nextSerial;
        const count = setup.NPCAutonomy.step(2);
        assert(count >= 0 && count <= 3);
        const journal = setup.EventLedger.ensure();
        const records = [...journal.records, ...Object.values(journal.archive)]
            .filter(r => r.source === "npcAutonomy");
        assert(records.length <= 3);
        assert.equal(new Set(records.flatMap(r => r.actorIds)).size, records.length * 2);
        assert(setup.EventLedger.ensure().nextSerial >= recordsBefore + records.length);
    });
    test("a pair's cooldown and recency are limited rather than growing forever", () => {
        const { a, b, c, kid } = prepare(2);
        // 90-day stress test of the autonomy layer, not the 130-person
        // economic/full NPC movement layer tested elsewhere.
        State.variables.npcPopulation = [a, b, c, kid];
        const state = setup.NPCAutonomy.ensure();
        state.recentPairs.push({ key: setup.NPCAutonomy.pairKey(a.id, b.id), day: 2 });
        assert(!setup.NPCAutonomy.pairAvailable(state, a, b, 5));
        assert(setup.NPCAutonomy.pairAvailable(state, a, b, 10));
        for (let day = 10; day <= 90; day++) {
            setup.WorldState.setClock(day, 10, 0);
            setup.NPCAutonomy.step(day);
        }
        assert(state.recentPairs.length <= 60);
        assert(state.recentPairs.every(item => item.day >= 83));
    });
    test("a known deed survives day 30 and old save cloning", () => {
        const { a, b } = prepare(2);
        const record = setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2);
        assert(setup.SocialFabric.hearRumour({ source: "npcAutonomy", values: { actorId: a.id,
            targetId: b.id, eventId: record.id, actor: setup.NPCAutonomy.fullName(a), target: setup.NPCAutonomy.fullName(b) } }));
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(30, 8, 0);
        assert(setup.NPCLife.hasTag(a.id, "helpedOther"));
        assert(setup.EventLedger.forActor(a.id).some(item => item.id === record.id));
        assert.equal(setup.EventLedger.forActor(a.id).find(item => item.id === record.id).account.firsthand, false);
    });
    test("unheard stories expire after their bounded private-memory window without losing biographical traces", () => {
        const { a, b } = prepare(2);
        const record = setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2);
        setup.WorldState.setClock(40, 9, 0);
        assert.equal(setup.NPCAutonomy.prune(40), 1);
        assert.equal(setup.EventLedger.findRecord(record.id), null);
        assert.equal(setup.EventLedger.has(record.id), false);
        assert.equal(setup.NPCLife.hasTag(b.id, "helped"), true);
        assert.equal(setup.NPC.getLink(b, a.id).trust > 10, true);
    });
    test("the player remembers a disclosed act beyond day ninety", () => {
        const { a, b } = prepare(2);
        const record = setup.NPCAutonomy.perform(entry(a, b, "aid", 2), 2);
        assert(setup.SocialFabric.hearRumour({ source: "npcAutonomy", values: {
            actorId: a.id, targetId: b.id, eventId: record.id, actor: a.firstName, target: b.firstName
        } }));
        setup.WorldState.setClock(95, 9, 0);
        assert.equal(setup.NPCAutonomy.prune(95), 0);
        assert(setup.EventLedger.knows(record.id, "player"));
        assert(setup.EventLedger.forActor(a.id).some(item => item.id === record.id));
    });
    test("an unpaid private loan retains its origin until it is repaid", () => {
        const { a, b } = prepare(2);
        const record = setup.NPCAutonomy.perform(entry(a, b, "loan", 3), 2);
        setup.WorldState.setClock(45, 9, 0);
        assert.equal(setup.NPCAutonomy.prune(45), 0);
        assert(setup.EventLedger.findRecord(record.id));
        setup.NPCState.setStatus(b, "indebted", { clear: true });
        assert.equal(setup.NPCAutonomy.prune(45), 1);
        assert.equal(setup.EventLedger.findRecord(record.id), null);
    });
    test("no retroactive 60-day burst when upgrading a v3 save", () => {
        prepare(60);
        assert.equal(setup.SocialFabric.runProducer("npcSocialAutonomy"), 0);
        assert.equal(setup.NPCAutonomy.ensure().lastDay, 60);
        setup.WorldState.setClock(61, 10, 0);
        assert(setup.SocialFabric.runProducer("npcSocialAutonomy") <= 3);
    });
    test("four languages cover every disclosed personal account and rumour", () => {
        prepare();
        for (const lang of ["fr", "en", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["ask", "unavailable", ...setup.NPCAutonomy.TYPES.flatMap(kind =>
                [`rumour.${kind}`, `account.${kind}.actor`, `account.${kind}.target`])]) {
                assert.equal(typeof dict[`npc.autonomy.${key}`], "string", `${lang}/${key}`);
            }
            for (const tag of ["lentMoney", "helpedOther", "deniedHelp", "quarreled", "reconciled", "repaidDebt"])
                assert.equal(typeof setup.NPCLife.COPY[lang][tag], "string", `${lang}/${tag}`);
        }
    });
}
