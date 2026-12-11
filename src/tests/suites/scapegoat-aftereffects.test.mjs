/* SOUPIR: The Bastion — witness bias, public speech and delayed social cost. */
export function registerScapegoatAftereffects224Tests(h) {
    const { testAt, assert, resetExpeditionWorld, setup, State, flattenDom } = h;
    let order = 3620;
    const test = (name, fn) => testAt(order++, `v224 witnesses: ${name}`, fn);
    const person = (id, age, work, home) => ({
        id, firstName: id, lastName: "Resident", age, alive: true, isMinor: age < 18,
        occupation: "repairer", workLocation: work, homeLocation: home,
        sex: "male", socialLinks: [], playerRelation: {},
        knowledge: { nameLevel: 1, occupationLevel: 0 },
        state: { currentLocation: work, activity: "working", mood: "neutral" }
    });
    const fixture = (day = 1) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, money: 100, locationId: 4,
            hunger: 0, thirst: 0, fatigue: 0 });
        const all = setup.NPCState.population();
        Object.assign(all[0], person("workerA", 32, 6, 10));
        Object.assign(all[1], person("workerB", 44, 6, 6));
        Object.assign(all[2], person("workerC", 55, 8, 6));
        Object.assign(all[3], person("workerD", 17, 6, 6));
        return all;
    };
    const make = (key = "witness-test") => {
        const record = setup.Scapegoat.openIncident({ id: key, kind: "myceliumCollapse", locationId: 6 });
        assert(record);
        record.accusedId = "workerA";
        record.alternateId = "workerC";
        record.witnessId = "workerB";
        record.witnessHeard = false;
        record.witnessDecision = null;
        record.pressure = 18;
        return record;
    };
    const setTie = (value) => {
        const witness = setup.Scapegoat.person("workerB");
        witness.socialLinks = [{ targetId: "workerA", roles: ["coworker"],
            trust: value, affinity: value, resentment: value < 0 ? -value : 0,
            fear: 0 }];
    };

    test("casting uses an existing adult associated with the site or suspect", () => {
        fixture();
        const record = setup.Scapegoat.openIncident({ id: "test:casting", locationId: 6 });
        const witness = setup.Scapegoat.witnessPerson(record);
        assert(witness && setup.NPCLife.adult(witness));
        assert.notEqual(witness.id, record.accusedId);
        assert.notEqual(witness.id, record.alternateId);
        assert(witness.workLocation === 6 || witness.homeLocation === 6 ||
            Boolean(setup.NPC.getLink(witness, record.accusedId)));
    });
    test("children cannot become witnesses even when they are the only available people", () => {
        fixture();
        State.variables.npcPopulation = [person("one", 30, 6, 6),
            person("two", 36, 6, 6), person("kid", 14, 6, 6)];
        const record = { id: "case", incidentId: "case", locationId: 6,
            accusedId: "one", alternateId: "two" };
        setup.Scapegoat.ensureWitness(record);
        assert.equal(record.witnessId, null);
        assert.equal(record.witnessHeard, false);
    });
    test("the witness position reads old social bonds, not a random confession", () => {
        fixture(); const record = make();
        setTie(70);
        assert.equal(setup.Scapegoat.witnessDisposition(record), "protect");
        setTie(-65);
        assert.equal(setup.Scapegoat.witnessDisposition(record), "accuse");
        setTie(0);
        assert.equal(setup.Scapegoat.witnessDisposition(record), "uncertain");
    });
    test("hearing snapshots an adult statement without claiming to know the culprit", () => {
        fixture(); const record = make(); setTie(70);
        assert.equal(setup.Scapegoat.hearWitness(record.id), true);
        assert.equal(record.witnessHeard, true);
        assert.equal(record.witnessAccount, "protect");
        assert.equal(setup.Scapegoat.hearWitness(record.id), false);
        assert.equal(setup.EventLedger.findRecord(`${record.id}:witness`).truth.guilt, "unproven");
        assert(setup.EventLedger.knows(`${record.id}:witness`, "player"));
        assert(setup.NPCLife.hasTag("workerB", "witnessed"));
        setTie(-70);
        assert.equal(record.witnessAccount, "protect");
    });
    test("an off-site acquaintance cannot pretend to have seen the press accident", () => {
        fixture(); const record = make(); setTie(70);
        const witness = setup.Scapegoat.person("workerB");
        witness.workLocation = 12;
        witness.homeLocation = 13;
        assert(setup.Scapegoat.hearWitness(record.id));
        assert.equal(record.witnessAtSite, false);
        assert.equal(record.witnessAccount, "protect");
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert.equal(setup.Scapegoat.witnessPressure(record), -4);
        const text = setup.Scapegoat.text("after.account.hearsay.protect",
            { name: setup.World.personName(witness) });
        assert(text.includes("wasn't") || text.includes("n'étais"));
    });
    test("living near the presses is not itself eyewitness testimony", () => {
        fixture(); const record = make(); setTie(70);
        const witness = setup.Scapegoat.person("workerB");
        witness.workLocation = 12;
        witness.homeLocation = 6;
        assert(setup.Scapegoat.hearWitness(record.id));
        assert.equal(record.witnessAtSite, false);
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert.equal(setup.Scapegoat.witnessPressure(record), -4);
    });
    test("statement cannot be filed or suppressed before speaking or more than once", () => {
        fixture(); const record = make();
        assert.equal(setup.Scapegoat.decideWitness(record.id, "file"), false);
        assert(setup.Scapegoat.hearWitness(record.id));
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert.equal(setup.Scapegoat.decideWitness(record.id, "withhold"), false);
        assert.equal(setup.EventLedger.findRecord(`${record.id}:statementChoice`).truth.decision, "file");
    });
    test("filing protective testimony changes the verdict, while silence does not", () => {
        fixture(); const withTestimony = make(); setTie(70);
        assert(setup.Scapegoat.hearWitness(withTestimony.id));
        assert(setup.Scapegoat.decideWitness(withTestimony.id, "file"));
        assert.equal(setup.Scapegoat.witnessPressure(withTestimony), -10);
        assert(setup.Scapegoat.settle(withTestimony.id));
        assert.equal(withTestimony.result, "marked");
        fixture(); const without = make("without-filing"); setTie(70);
        assert(setup.Scapegoat.hearWitness(without.id));
        assert(setup.Scapegoat.decideWitness(without.id, "withhold"));
        assert.equal(setup.Scapegoat.witnessPressure(without), 0);
        assert(setup.Scapegoat.settle(without.id));
        assert.equal(without.result, "punished");
    });
    test("a hostile statement may increase pressure but is never evidence of guilt", () => {
        fixture(); const record = make(); setTie(-70);
        assert(setup.Scapegoat.hearWitness(record.id));
        assert.equal(record.witnessAccount, "accuse");
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert.equal(setup.Scapegoat.witnessPressure(record), 7);
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(setup.EventLedger.findRecord(`${record.id}:verdict`).truth.culpability, "unproven");
    });
    test("a statement about the first suspect cannot convict a different person after redirect", () => {
        fixture(); const record = make(); setTie(-70);
        assert(setup.Scapegoat.hearWitness(record.id));
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert(setup.Scapegoat.choose(record.id, "redirect"));
        assert.equal(setup.Scapegoat.witnessPressure(record), 0);
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.finalAccusedId, "workerC");
        assert.equal(setup.NPC.getLink(setup.Scapegoat.person("workerC"), "workerB"), null);
    });
    test("a public statement alters a lasting link between two real residents", () => {
        fixture(); const record = make(); setTie(-70);
        const victim = setup.Scapegoat.person("workerA");
        assert(setup.Scapegoat.hearWitness(record.id));
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert(setup.Scapegoat.settle(record.id));
        const link = setup.NPC.getLink(victim, "workerB");
        assert(link && link.resentment >= 13 && link.trust <= -9);
    });
    test("a hostile witness faces a delayed counterpressure from the accused", () => {
        fixture(4); const record = make(); setTie(-70);
        assert(setup.Scapegoat.hearWitness(record.id));
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert(setup.Scapegoat.settle(record.id));
        assert(record.witnessFallout && !record.witnessFallout.done);
        const witness = setup.Scapegoat.person("workerB");
        const before = setup.NPC.getLink(witness, "workerA").fear || 0;
        setup.WorldState.setClock(record.witnessFallout.dueDay, 9, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 1);
        assert.equal(setup.NPC.getLink(witness, "workerA").fear, before + 8);
        assert.equal(setup.EventLedger.knows(`${record.id}:witness-fallout`, "player"), false);
        assert(setup.Rumours.ensure().facts.some(f => f.id === `${record.id}:witness-fallout-rumour`));
        assert.equal(setup.EventLedger.findRecord(`${record.id}:witness-fallout`).truth.guilt, "unproven");
        assert.equal(setup.Scapegoat.advanceAftermath(), 0);
    });
    test("diverted blame cannot also trigger threats against the original witness", () => {
        fixture(5); const record = make(); setTie(-70);
        assert(setup.Scapegoat.hearWitness(record.id));
        assert(setup.Scapegoat.decideWitness(record.id, "file"));
        assert(setup.Scapegoat.choose(record.id, "redirect"));
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.witnessFallout, undefined);
    });
    test("a public attacker retaliates days later with a bounded reputational cost", () => {
        fixture(3); const record = make();
        assert(setup.Scapegoat.choose(record.id, "endorse"));
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.aftershock.kind, "reprisal");
        const before = setup.Reputation.district.get(4);
        setup.WorldState.setClock(record.aftershock.dueDay - 1, 10, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 0);
        setup.WorldState.setClock(record.aftershock.dueDay, 10, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 1);
        assert.equal(setup.Scapegoat.advanceAftermath(), 0);
        assert.equal(setup.Reputation.district.get(4), before - 2);
        assert(setup.NPCLife.hasTag("workerA", "retaliated"));
        assert(setup.Rumours.ensure().facts.some(f => f.id === `${record.id}:aftershock-rumour`));
    });
    test("an honest defence can result in a finite gift paid from the resident's own wallet", () => {
        fixture(3); const record = make(); record.pressure = 10;
        const profile = setup.SocialActions.ensureProfile(setup.Scapegoat.person("workerA"));
        profile.wallet = 12;
        assert(setup.Scapegoat.choose(record.id, "defend"));
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.aftershock.kind, "solidarity");
        const initial = setup.Economy.tokens();
        setup.WorldState.setClock(record.aftershock.dueDay, 10, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 1);
        assert.equal(setup.Economy.tokens(), initial + 2);
        assert.equal(profile.wallet, 10);
        assert.equal(setup.Scapegoat.advanceAftermath(), 0);
        assert(setup.NPCLife.hasTag("workerA", "defended"));
    });
    test("an impoverished defender offers standing rather than creating free tokens", () => {
        fixture(3); const record = make(); record.pressure = 10;
        const profile = setup.SocialActions.ensureProfile(setup.Scapegoat.person("workerA"));
        profile.wallet = 0;
        assert(setup.Scapegoat.choose(record.id, "defend"));
        assert(setup.Scapegoat.settle(record.id));
        const before = setup.Reputation.district.get(4), money = setup.Economy.tokens();
        setup.WorldState.setClock(record.aftershock.dueDay, 10, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 1);
        assert.equal(setup.Reputation.district.get(4), before + 1);
        assert.equal(setup.Economy.tokens(), money);
    });
    test("silence does not fabricate blame or gratitude towards an uninvolved bystander", () => {
        fixture(3); const record = make(); record.pressure = 80;
        assert(setup.Scapegoat.choose(record.id, "silent"));
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.aftershock.kind, null);
        setup.WorldState.setClock(record.aftershock.dueDay, 10, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 0);
        assert(!setup.NPCLife.hasTag("workerA", "defended"));
        assert(!setup.NPCLife.hasTag("workerA", "retaliated"));
    });
    test("at day thirty the same adult has a distinct conversation and responds only once", () => {
        fixture(1); const record = make(); record.pressure = 80;
        assert(setup.Scapegoat.choose(record.id, "endorse"));
        assert(setup.Scapegoat.settle(record.id));
        setup.WorldState.setClock(record.aftershock.dueDay, 11, 0);
        assert.equal(setup.Scapegoat.advanceAftermath(), 1);
        // The added personal reaction survives save-format v3 JSON cloning.
        State.variables = JSON.parse(JSON.stringify(State.variables));
        setup.WorldState.setClock(30, 9, 0);
        const victim = setup.Scapegoat.person("workerA");
        const echo = setup.Scapegoat.personalEcho(victim);
        assert(echo && echo.aftershock.kind === "reprisal");
        const lines = setup.ConversationProviders.openingAddons(victim);
        assert(lines.some(line => line.includes(setup.World.personName(victim))));
        const actions = setup.ConversationProviders.actionGroups(victim)
            .flatMap(group => group.actions || []).filter(action => action.id.startsWith("scapegoatEcho:"));
        assert.equal(actions.length, 2);
        const once = setup.ConversationProviders.resolveAction(victim, actions[0].id);
        assert.equal(once.handled, true);
        assert.equal(setup.Scapegoat.caseById(record.id).echoChoice, "face");
        assert.equal(setup.ConversationProviders.actionGroups(victim).flatMap(g => g.actions || [])
            .filter(a => a.id.startsWith("scapegoatEcho:")).length, 0);
        assert.equal(setup.Scapegoat.answerEcho(victim, record.id, "evade").text,
            setup.Scapegoat.text("after.noEcho"));
    });
    test("cannot confront a bystander, a minor or someone else's history", () => {
        fixture(); const record = make();
        assert.equal(setup.ConversationProviders.actionGroups(setup.Scapegoat.person("workerC"))
            .filter(group => (group.actions || []).some(action => action.id.startsWith("scapegoatEcho:"))).length, 0);
        assert.equal(setup.Scapegoat.answerEcho(setup.Scapegoat.person("workerD"), record.id, "face").text,
            setup.Scapegoat.text("after.noEcho"));
    });
    test("new buttons exist in the board, and all copy is available in four languages", () => {
        fixture(); const record = make();
        const surface = h.context.document.createElement("div");
        setup.Scapegoat.renderDistrictAction(surface);
        assert(flattenDom(surface).some(node => String(node.textContent || "").includes(setup.Scapegoat.text("action"))));
        for (const lang of ["fr", "en", "es", "hu"]) {
            const dict = setup.translations[lang];
            for (const key of ["witnessLead", "hear", "account.protect", "account.accuse",
                "account.uncertain", "account.hearsay.protect", "account.hearsay.accuse",
                "account.hearsay.uncertain", "file", "withhold", "recorded", "aftermath.reprisal",
                "meeting.solidarity", "meeting.reprisal", "reply.face.reprisal",
                "reply.evade.cold", "rumour.reprisal", "rumour.solidarity", "witnessRumour"])
                assert.equal(typeof dict[`scapegoat.after.${key}`], "string", `${lang}/${key}`);
        }
    });
}
