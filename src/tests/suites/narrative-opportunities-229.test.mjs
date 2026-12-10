/* v229 — a known rumour is a lead, never proof. Four languages, 3 knowledge
 * levels, actual wallets and acts, false allegations and independent endings. */
export function registerNarrativeOpportunities229Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let index = 3890;
    const test = (name, fn) => testAt(index++, `v229 opportunities: ${name}`, fn);
    const make = (id, occupation = "myceliumWorker", age = 36) => ({
        id, firstName: id, lastName: "Resident", age, isMinor: age < 18, alive: true,
        workLocation: 6, homeLocation: 10, occupation, sex: "female", shift: [420, 960],
        appearance: { height: "average", bodyMass: "average", hairColor: "brown",
            hairLength: "short", distinguishingFeature: "none" },
        personality: { empathy: 60, honesty: 60, ambition: 45, courage: 55, sociability: 50 },
        state: { currentLocation: 6, activity: "working" },
        socialLinks: [], playerRelation: { trust: 20 }, knowledge: { nameLevel: 0, occupationLevel: 0 }
    });
    const link = (a, b) => { a.socialLinks.push({ targetId: b.id, roles: ["coworker"], trust: 28,
        affinity: 18, resentment: 0, fear: 0, respect: 18, secret: false }); };
    const prepare = (day = 2) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, locationId: 6, money: 100,
            fatigue: 0, hunger: 0, thirst: 0 });
        const residents = State.variables.npcPopulation;
        residents.splice(0, residents.length, make("boss", "chemist"), make("victim"),
            make("ally"), make("child", "apprentice", 14));
        for (const p of residents) setup.NPCEconomy.profile(p).wallet = 20;
        link(residents[0], residents[1]); link(residents[1], residents[0]);
        link(residents[2], residents[1]); link(residents[1], residents[2]);
        return { boss: residents[0], victim: residents[1], ally: residents[2], child: residents[3] };
    };
    const create = (kind = "wagePressure", falseClaim = false) => {
        const { boss, victim, ally, child } = prepare();
        if (kind === "serviceDemand") setup.NPCLife.createDebt(victim.id, boss.id, 13, "loan:opportunity");
        const old = setup.NPCAutonomy.random;
        try { setup.NPCAutonomy.random = () => 0;
            const record = setup.NPCAutonomy.perform({ actor: boss, target: victim,
                kind: falseClaim ? "refusedDominance" : kind,
                leverage: kind === "wagePressure" ? "professional" : "economic",
                link: setup.NPC.getLink(boss, victim.id) }, 2);
            assert(record && record.id);
            const rumour = setup.Rumours.activePublishedFacts().find(x => x.id === `social:${record.id}`);
            assert(rumour);
            setup.WorldState.setClock(3, 10, 0);
            return { boss, victim, ally, child, record, rumour };
        } finally { setup.NPCAutonomy.random = old; }
    };
    const hear = scene => setup.Rumours.recordKnowledge(scene.rumour, "passing", "street");
    const withoutTime = callback => {
        const original = setup.GameTime.advance;
        let spent = 0;
        try { setup.GameTime.advance = minutes => { spent += minutes; }; callback(); }
        finally { setup.GameTime.advance = original; }
        return spent;
    };
    const withRoll = (value, callback) => {
        const original = setup.NarrativeOpportunities.roll;
        try { setup.NarrativeOpportunities.roll = () => value; return callback(); }
        finally { setup.NarrativeOpportunities.roll = original; }
    };

    test("none of an unheard adult incident is visible as an opportunity", () => {
        const { record } = create();
        assert(!setup.EventLedger.knows(record.id, "player"));
        assert.equal(setup.NarrativeOpportunities.caseFor(record.id), null);
        assert.equal(setup.NarrativeOpportunities.known(true).length, 0);
    });
    test("rumour yields a lead, not a confession or an objective verdict", () => {
        const scene = create(); hear(scene);
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert(item && item.actionable && item.level === 1);
        assert.equal(item.verified, null);
        assert(item.claimText.includes("boss") && item.claimText.includes("victim"));
        assert.equal(setup.EventLedger.findRecord(scene.record.id).perceptions.player.firsthand, false);
        assert.deepEqual(Array.from(setup.NarrativeOpportunities.available(item)), ["report"]);
    });
    test("the people notebook never reveals private biography tags from a rumour", () => {
        const scene = create(); hear(scene);
        assert(!setup.NPCLife.knownFacts(scene.victim).some(x => x.tag === "wagesWithheld"));
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        assert(!setup.NPCLife.knownFacts(scene.victim).some(x => x.tag === "wagesWithheld"));
        withoutTime(() => withRoll(0, () => setup.NarrativeOpportunities.act(scene.record.id, "inspect")));
        assert(setup.NPCLife.knownFacts(scene.victim).some(x => x.tag === "wagesWithheld"));
        const malicious = create("wagePressure", true); hear(malicious);
        assert(!setup.NPCLife.knownFacts(malicious.victim).some(x => x.tag === "spared"));
    });
    test("a rumour known in a v228 save remains actionable without claimKind", () => {
        const scene = create(); hear(scene);
        const knowledge = setup.Rumours.knowledge(`social:${scene.record.id}`);
        delete knowledge.lastValues.claimKind; // Old saves contain the translated public key.
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert(item && item.kind === "wagePressure" && item.level === 1);
        assert.deepEqual(Array.from(setup.NarrativeOpportunities.available(item)), ["report"]);
    });
    test("direct participant's answer raises knowledge, not certainty", () => {
        const scene = create(); hear(scene);
        const response = withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        assert(response.text.includes("victim"));
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert.equal(item.level, 2);
        assert.equal(item.verified, null);
        assert.equal(item.statement.speakerId, scene.victim.id);
        assert(!setup.NarrativeOpportunities.available(item, scene.victim.id).length);
    });
    test("only involved adults may testify; never conjure a witness", () => {
        const scene = create(); hear(scene);
        assert.equal(setup.NarrativeOpportunities.available(setup.NarrativeOpportunities.caseFor(scene.record.id), scene.ally.id).length, 0);
        assert.equal(setup.NarrativeOpportunities.firsthand(scene.record.id, scene.child.id).text,
            setup.t("npc.opportunity.unavailable"));
    });
    test("false gossip about someone who showed restraint is possible", () => {
        const scene = create("wagePressure", true); hear(scene);
        assert.equal(scene.record.type, "refusedDominance");
        assert.equal(scene.rumour.values.claimKind, "wagePressure");
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert.equal(item.kind, "wagePressure");
        assert.equal(item.level, 1);
        assert(!item.claimText.includes("refused"));
    });
    test("verification can contradict a malicious allegation", () => {
        const scene = create("wagePressure", true); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        const spent = withoutTime(() => withRoll(0, () => assert.equal(
            setup.NarrativeOpportunities.act(scene.record.id, "inspect"), setup.t("npc.opportunity.result.contradicts"))));
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert.equal(spent, 45);
        assert.equal(item.level, 3);
        assert.equal(item.verified, "contradicts");
        assert(!setup.NarrativeOpportunities.available(item).includes("help"));
    });
    test("a failed inspection never turns into false evidence", () => {
        const scene = create(); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        withoutTime(() => withRoll(0.99, () => setup.NarrativeOpportunities.act(scene.record.id, "inspect")));
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).verified, "inconclusive");
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).level, 2);
    });
    test("help uses real tokens, never ends pressure, and cannot be farmed", () => {
        const scene = create(); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        const before = setup.Economy.tokens(), recipient = setup.NPCAutonomy.wallet(scene.victim);
        let result;
        const charged = withoutTime(() => { result = setup.NarrativeOpportunities.act(scene.record.id, "help"); });
        assert.equal(charged, 15, "handing over funds must cost real game time");
        assert(result.includes("6"));
        assert.equal(setup.Economy.tokens(), before - 6);
        assert.equal(setup.NPCAutonomy.wallet(scene.victim), recipient + 6);
        assert.equal(setup.NarrativeOpportunities.act(scene.record.id, "help"), setup.t("npc.opportunity.unavailable"));
        assert(setup.NarrativeOpportunities.existingPressure(setup.NarrativeOpportunities.caseFor(scene.record.id)));
    });
    test("adult supervisor can be extorted for silence without minting tokens", () => {
        const scene = create(); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        assert(setup.NarrativeOpportunities.available(setup.NarrativeOpportunities.caseFor(scene.record.id)).includes("silence"));
        const money = setup.Economy.tokens(), purse = setup.NPCAutonomy.wallet(scene.boss);
        const spent = withoutTime(() => withRoll(0, () => {
            assert(setup.NarrativeOpportunities.act(scene.record.id, "silence").includes("3"));
        }));
        assert.equal(spent, 30);
        assert.equal(setup.Economy.tokens(), money + 3);
        assert.equal(setup.NPCAutonomy.wallet(scene.boss), purse - 3);
        assert(setup.NarrativeOpportunities.existingPressure(setup.NarrativeOpportunities.caseFor(scene.record.id)));
        assert.equal(setup.NarrativeOpportunities.act(scene.record.id, "silence"), setup.t("npc.opportunity.unavailable"));
    });
    test("contradictory records reduce the chance of Council punishment", () => {
        const scene = create("wagePressure", true); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        withoutTime(() => withRoll(0, () => setup.NarrativeOpportunities.act(scene.record.id, "inspect")));
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).verified, "contradicts");
        withoutTime(() => withRoll(0.20, () => setup.NarrativeOpportunities.act(scene.record.id, "report")));
        assert.equal(setup.NarrativeOpportunities.decision(scene.record.id).outcome, "dismissed");
    });
    test("a promise to protect is never magical wage restitution", () => {
        const scene = create();
        const account = setup.NPCAutonomy.ask(scene.victim, scene.record.id);
        setup.ConversationProviders.observeRendered(scene.victim, account, account.text);
        const result = setup.PowerLevers.intervene(scene.victim, scene.record.id);
        assert(result.text && result.text.includes("promise"));
        const pending = setup.PowerLevers.state().pending.find(x => x.id === scene.record.id);
        assert(pending && pending.playerPledged && !pending.resolved);
        assert(scene.victim.state.socialWageDockUntil >= 3);
    });
    test("a rumour-only accusation can be rejected", () => {
        const scene = create(); hear(scene);
        const cost = withoutTime(() => withRoll(0.99, () => {
            const result = setup.NarrativeOpportunities.act(scene.record.id, "report");
            assert(result.includes("aside"));
        }));
        assert.equal(cost, 45);
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).outcome, "dismissed");
    });
    test("a rumour-only accusation can unjustly sanction an innocent", () => {
        const scene = create("wagePressure", true); hear(scene);
        const previous = setup.Economy.tokens();
        withoutTime(() => withRoll(0, () => setup.NarrativeOpportunities.act(scene.record.id, "report")));
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert.equal(item.outcome, "wronglyUpheld");
        assert(setup.NPCLife.getStatus(scene.boss, "sanctioned"));
        assert.equal(setup.Economy.tokens(), previous);
        assert.equal(setup.NarrativeOpportunities.act(scene.record.id, "report"), setup.t("npc.opportunity.unavailable"));
    });
    test("a substantiated complaint can end pressure without minting money", () => {
        const scene = create(); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        const before = setup.NPCAutonomy.wallet(scene.boss) + setup.NPCAutonomy.wallet(scene.victim);
        withoutTime(() => withRoll(0, () => setup.NarrativeOpportunities.act(scene.record.id, "report")));
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).outcome, "upheld");
        assert(setup.NPCLife.getStatus(scene.boss, "sanctioned"));
        assert.equal(setup.NPCAutonomy.wallet(scene.boss) + setup.NPCAutonomy.wallet(scene.victim), before);
        assert(!setup.NarrativeOpportunities.existingPressure(setup.NarrativeOpportunities.caseFor(scene.record.id)));
    });
    test("economic blackmail only works when there is a real open debt", () => {
        const scene = create("serviceDemand"); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        const before = setup.NPCAutonomy.wallet(scene.boss), wallet = setup.Economy.tokens();
        withoutTime(() => withRoll(0, () => setup.NarrativeOpportunities.act(scene.record.id, "bargain")));
        assert.equal(setup.NPCAutonomy.wallet(scene.boss), before - 3);
        assert.equal(setup.Economy.tokens(), wallet + 3);
        assert.equal(setup.NarrativeOpportunities.act(scene.record.id, "bargain"), setup.t("npc.opportunity.unavailable"));
    });
    test("unattended pressure resolves through adult initiative; outcome remains gossip", () => {
        const scene = create();
        setup.WorldState.setClock(9, 9, 0);
        const count = withRoll(0, () => setup.NarrativeOpportunities.onDay());
        assert.equal(count, 1);
        // The pressure receipt may already have been compacted; the closure
        // marker must survive and prevent the incident being reopened.
        assert.equal(setup.NarrativeOpportunities.decision(scene.record.id).outcome, "resistPressure");
        const rumour = setup.Rumours.activePublishedFacts().find(x => x.id === `opportunity:end:${scene.record.id}`);
        assert(rumour && rumour.source === "opportunityOutcome");
        assert.equal(setup.NarrativeOpportunities.onDay(), 0);
        assert(!setup.Rumours.knowledge(rumour.id));
        assert(setup.ResidentEchoes.local(6).some(x => x.id === rumour.id));
        setup.Rumours.recordKnowledge(rumour, "passing", "street");
        assert(setup.Rumours.knowledge(rumour.id));
    });
    test("the actor's motive stays private in the player's notebook", () => {
        const scene = create(); hear(scene);
        const item = setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert(!item.claimText.includes("professional"));
        assert.equal(item.level, 1);
        assert.equal(setup.EventLedger.forActor(scene.boss.id, { limit: 10 })[0].account.firsthand, false);
    });
    test("decisions survive JSON roundtrip, even 30 days after the incident", () => {
        const scene = create(); hear(scene);
        withRoll(0, () => setup.NarrativeOpportunities.firsthand(scene.record.id, scene.victim.id));
        assert.equal(withoutTime(() => setup.NarrativeOpportunities.act(scene.record.id, "help")), 15);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(32, 10, 0);
        assert.equal(setup.NarrativeOpportunities.decision(scene.record.id).choice, "help");
        assert(setup.NPCLife.hasTag(scene.victim.id, "wagesWithheld"));
    });
    test("no more than four actionable notebook affairs", () => {
        create();
        const scene = prepare(3);
        const people = State.variables.npcPopulation;
        for (let i = 0; i < 7; i++) {
            const event = setup.EventLedger.emit({ id: `npc-autonomy:lead-${i}`,
                source: "npcAutonomy", type: "wagePressure", actorIds: [scene.boss.id, scene.victim.id],
                truth: { actorId: scene.boss.id, targetId: scene.victim.id }, knownTo: [] });
            setup.Rumours.publishFact({ id: `social:${event.id}`, source: "npcAutonomy",
                key: "npc.autonomy.rumour.wagePressure", values: {
                    actor: "boss", target: "victim", claimKind: "wagePressure",
                    actorId: scene.boss.id, targetId: scene.victim.id, eventId: event.id },
                locations: [6], recordPublication: false });
            setup.Rumours.recordKnowledge(setup.Rumours.activePublishedFacts().find(x => x.id === `social:${event.id}`), "street", "street");
        }
        assert.equal(setup.NarrativeOpportunities.known(true).length, 4);
        assert(!people.some(p => p.age < 18 && setup.NarrativeOpportunities.known().some(x => x.actorId === p.id)));
    });
    test("all four languages have unique localized intervention labels", () => {
        prepare();
        for (const lang of ["fr", "en", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["title", "activeCases", "action.question", "action.report", "action.help", "action.silence", "result.silence",
                "statement.evasive", "result.upheld", "ending.reportPressure"]) {
                assert(typeof dict[`npc.opportunity.${key}`] === "string" && dict[`npc.opportunity.${key}`].length > 12);
            }
        }
    });
}
