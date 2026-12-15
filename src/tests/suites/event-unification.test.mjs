export function registerEventUnificationTests(h) {
    const { testAt, assert, setup, reset, State } = h;
    let order = 810;
    const test = (name, fn) => testAt(order++, `event unification: ${name}`, fn);
    const districts = [
        "CentralSquare", "Workshops", "InsectWorks", "MyceliumWorks",
        "CommunalRestaurant", "Warehouses", "InfirmaryDistrict", "LowerDistrict",
        "UpperDistrict", "CouncilHouse", "AssemblyHouse", "ExpeditionYard",
        "EntranceBarracks", "Learning"
    ];

    test("every district presenter shares the same event outcome pipeline", () => {
        reset({ day: 8, locationId: 8 });
        for (const name of districts) {
            const old = setup.EventLedger.ensure().records.length;
            assert.equal(typeof setup[name].setResult, "function", `${name} must expose setResult`);
            setup[name].setResult("workshops.result.incident.urgentOrder.help.success", {}, "good");
            const state = setup[name].ensure();
            setup.EventLedger.observeResult(state.lastResult);
            const recent = setup.EventLedger.ensure().records.slice(old);
            const observed = recent.filter(r => r.source === "districtResult" &&
                r.eventId === "workshops.result.incident.urgentOrder.help.success");
            assert.equal(observed.length, 1, `${name}: outcome must not be duplicated`);
            const record = observed[0];
            assert(recent.length >= 1, `${name}: outcome must produce a record`);
            assert.equal(record.source, "districtResult", name);
            assert.equal(record.eventId, "workshops.result.incident.urgentOrder.help.success", name);
            assert.equal(record.knownTo.includes("player"), true);
            assert.equal(record.truth.reportedOutcomeKey, record.eventId);
        }
    });

    test("old stories use the same chronicle decision rule as new arcs", () => {
        reset({ day: 6, locationId: 9 });
        const old = { instanceId: "old-event", eventId: "restaurant_old_mishap", family: "restaurant", context: { locationId: 9 } };
        const text = { title: "Un bol renversé", text: "Le contremaître accuse le nouveau.", outcome: "blamed" };
        const result = setup.EventLedger.contextResult(old, text, { repeatPolicy: "repeatable" }, null, true);
        assert(result.player && result.player.title === text.title);
        assert.equal(setup.Chronicle.entries().length, 1);
        assert.equal(setup.Chronicle.entries()[0].text, text.text);
        const ambient = setup.EventLedger.contextResult({ instanceId: "mist", eventId: "weather_mist", family: "weather" },
            { title: "Brume", text: "La brume glisse." }, { repeatPolicy: "repeatable" }, null, true);
        assert.equal(ambient.player, null);
        assert.equal(setup.Chronicle.entries().length, 1);
        assert.equal(setup.EventLedger.forObserver("player").length, 2);
    });

    test("district incidents are kept in the same personal chronicle", () => {
        reset({ day: 13, hour: 21, locationId: 7 });
        setup.Warehouses.setResult("warehouses.result.incident.scapegoated", { person: "Yana" }, "bad");
        setup.EventLedger.observeResult(setup.Warehouses.ensure().lastResult);
        const record = setup.EventLedger.ensure().records.at(-1);
        const story = setup.Chronicle.entries().at(-1);
        assert.equal(record.source, "districtResult");
        assert.equal(record.locationId, 7);
        assert.equal(record.family, "Warehouses");
        assert.equal(story.text, setup.t("warehouses.result.incident.scapegoated", { person: "Yana" }));
        assert.equal(story.textKey, "warehouses.result.incident.scapegoated");
        assert.equal(story.day, 13);
    });

    test("two separate decisions in the same scene family remain distinct", () => {
        reset({ locationId: 8 });
        const key = "workshops.result.incident.injuredWorker.treat.success";
        setup.Workshops.setResult(key, { person: "Mara" }, "good");
        setup.EventLedger.observeResult(setup.Workshops.ensure().lastResult);
        setup.Workshops.setResult(key, { person: "Jonas" }, "good");
        setup.EventLedger.observeResult(setup.Workshops.ensure().lastResult);
        const entries = setup.EventLedger.ensure().records.filter(item => item.eventId === key);
        assert.equal(entries.length, 2);
        assert.notEqual(entries[0].id, entries[1].id);
        assert.equal(setup.Chronicle.entries().length, 2);
    });

    test("mundane actions use the event bus without crowding the chronicle", () => {
        reset({ locationId: 4 });
        setup.CentralSquare.setResult("central.result.market.closed", {}, "neutral");
        setup.EventLedger.observeResult(setup.CentralSquare.ensure().lastResult);
        setup.CentralSquare.setResult("central.result.market.closed", {}, "neutral");
        setup.EventLedger.observeResult(setup.CentralSquare.ensure().lastResult);
        const records = setup.EventLedger.ensure().records;
        assert.equal(records.length, 2);
        assert.equal(setup.Chronicle.entries().length, 0);
        assert.equal(Object.keys(setup.EventLedger.ensure().processed).length, 0, "routine UI results must not leak permanent dedup keys");
    });

    test("housing home events preserve real witnesses, never infer hidden culprits", () => {
        reset({ locationId: 10 });
        const housing = { lastResult: { key: "housing.event.racket.ignored", tone: "bad" } };
        const event = { day: 10, type: "racket", resolved: true, actorIds: ["one", "two"] };
        setup.Housing.publishHomeEvent(housing, event, "ignore");
        setup.EventLedger.observeResult(housing.lastResult);
        const result = setup.EventLedger.ensure().records.at(-1);
        assert.equal(result.source, "districtResult");
        assert.equal(result.threadId, "housing:10:racket");
        assert(setup.EventLedger.knows(result.id, "npc:one"));
        assert(setup.EventLedger.knows(result.id, "npc:two"));
        assert(!setup.EventLedger.knows(result.id, "npc:other"));
        assert.equal(setup.Chronicle.entries().length, 1);
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes('"culprit"'));
    });

    test("overwritten results cannot leave false recollections", () => {
        reset();
        // Generating the residents may already record their own choices.
        setup.NPC.ensurePopulation();
        const base = setup.EventLedger.ensure().records.length;
        setup.Workshops.setResult("workshops.result.incident.injuredWorker.treat.success", { person: "Yana" }, "good");
        const unseen = setup.Workshops.ensure().lastResult;
        setup.Workshops.setResult("workshops.result.market.closed", {}, "neutral");
        const visible = setup.Workshops.ensure().lastResult;
        setup.EventLedger.observeResult(visible);
        assert.equal(setup.Chronicle.entries().length, 0);
        assert.equal(setup.EventLedger.ensure().records.length, base + 1);
        setup.EventLedger.observeResult(visible);
        assert.equal(setup.EventLedger.ensure().records.length, base + 1, "rendering again must be idempotent");
        assert.notEqual(unseen, visible);
    });

    test("only known visible text enters a personal account", () => {
        reset();
        setup.EventLedger.presentResult("InfirmaryDistrict", {
            key: "infirmary.district.result.incident.test", values: { person: "Nina" }, tone: "bad"
        }, { actorIds: ["secret-id"], chronicle: true });
        const entry = setup.EventLedger.ensure().records.at(-1);
        assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("secret-id"));
        assert.equal(entry.actorIds[0], "secret-id");
        assert.equal(setup.Chronicle.entries().length, 0, "missing translations must never become fake journal text");
    });


    test("legacy housing and economy results enter via the shared UI presenter", () => {
        reset({ locationId: 10 });
        const state = { lastResult: { key: "housing.event.racket.ignored", tone: "bad" } };
        const content = h.context.document.createElement("section");
        setup.DistrictUI.renderResult(content, state);
        assert.equal(content.children.length, 1);
        assert.equal(setup.EventLedger.ensure().records.length, 1);
        assert.equal(setup.Chronicle.entries().length, 1);
        setup.DistrictUI.renderResult(content, state);
        assert.equal(setup.EventLedger.ensure().records.length, 1, "re-render must not replay consequence");
    });

    test("specialist conversation results use the same ledger as old incidents", () => {
        reset({ day: 4, locationId: 8 });
        const reply = setup.EventLedger.prepareConversationResult("olderProvider", "npc-7", "council:accusation", {
            text: "Il t'accuse de vol devant les autres.", mode: "consequence"
        });
        assert.equal(setup.EventLedger.ensure().records.length, 0);
        assert.equal(setup.Chronicle.entries().length, 0);
        const event = setup.EventLedger.observeConversationResult(reply, reply.text);
        assert.equal(event.source, "conversation");
        assert.equal(event.actorIds[0], "npc-7");
        assert.equal(event.eventId, "olderProvider:council:accusation");
        assert.equal(setup.EventLedger.knows(event.id, "npc:npc-7"), true);
        assert.equal(setup.Chronicle.entries().length, 1);
        assert.equal(setup.Chronicle.entries()[0].text, reply.text);
        setup.EventLedger.observeConversationResult(reply, reply.text);
        assert.equal(setup.EventLedger.ensure().records.length, 1);
    });

    test("conversation staged but never displayed creates no false public fact", () => {
        reset({ day: 10 });
        const unseen = setup.EventLedger.prepareConversationResult("olderProvider", "npc-7", "blackmail:confession", {
            text: "Je t'ai dénoncé à la garde.", chronicle: true
        });
        const shown = setup.EventLedger.prepareConversationResult("olderProvider", "npc-7", "smallTalk", {
            text: "Il hoche la tête.", chronicle: false
        });
        assert.equal(setup.EventLedger.observeConversationResult(shown, "Un autre texte"), null);
        assert.equal(setup.EventLedger.observeConversationResult(shown, shown.text).source, "conversation");
        assert.equal(setup.EventLedger.ensure().records.length, 1);
        assert.equal(setup.Chronicle.entries().length, 0);
        assert(unseen._eventLedgerConversation && !unseen._eventLedgerConversation.observed);
    });

    test("conversation provider decorations preserve staging and idempotence", () => {
        reset();
        setup.NPC.ensurePopulation();
        const base = setup.EventLedger.ensure().records.length;
        const provider = {
            id: "audit-clone-provider", priority: -100,
            decorateResult(_person, result) { return { text: result.text, mode: result.mode }; }
        };
        setup.ConversationProviders.register(provider);
        try {
            const original = setup.EventLedger.prepareConversationResult(provider.id, "npc-8", "blackmail:refuse", {
                text: "Je refuse ton chantage.", mode: "conversation"
            });
            const decorated = setup.ConversationProviders.decorateResult({ id: "npc-8" }, original, {});
            assert(decorated._eventLedgerConversation);
            setup.EventLedger.observeConversationResult(decorated, decorated.text);
            const again = setup.ConversationProviders.decorateResult({ id: "npc-8" }, original, {});
            setup.EventLedger.observeConversationResult(again, again.text);
            assert.equal(setup.EventLedger.ensure().records.length, base + 1);
            assert.equal(setup.Chronicle.entries().length, 1);
        } finally {
            const index = setup.ConversationProviders._providers.findIndex(item => item.id === provider.id);
            if (index >= 0) setup.ConversationProviders._providers.splice(index, 1);
        }
    });

    test("every registered legacy event source routes via a visible result or ContextEvents", () => {
        const route = /(?:\.setResult\s*\(|ContextEvents\.|EventLedger\.prepareResult\s*\(|EventLedger\.emit\s*\(|Housing\.publishHomeEvent\s*\()/;
        const root = h.path.join(h.JAVASCRIPT);
        const sourceFiles = h.walk(root, ".js").filter(file => /(?:^|[\/])(?:\d+-)?[^\/]*events\.js$/.test(file));
        assert(sourceFiles.length >= 20, `Expected legacy event families, got ${sourceFiles.length}`);
        for (const file of sourceFiles) {
            const content = h.fs.readFileSync(file, "utf8");
            assert(route.test(content), `Event family without common route: ${file}`);
        }
    });
    test("old district scenes retain actual cast and witness knowledge", () => {
        const cases = [
            ["Workshops", "activeIncidentActorId", "activeIncidentId", "workshops.result.incident.injuredWorker.treat.success"],
            ["MyceliumWorks", "activeIncidentActorId", "activeIncidentId", "mycelium.result.incident.harmedWorker.help.success"],
            ["Warehouses", "incidentActorId", "incidentId", "warehouses.result.incident.scapegoated"],
            ["CommunalRestaurant", "incidentActorId", "incidentId", "restaurant.result.incident.spoiledVat.clean.success"],
            ["EntranceBarracks", "incidentActorId", "incidentActorIncidentId", "barracks.result.incident.woundedReturn"]
        ];
        for (const [section, actorField, incidentField, key] of cases) {
            reset({ day: 12, locationId: 8 });
            const state = setup[section].ensure();
            state[actorField] = "cast-member-18";
            state[incidentField] = "known-incident";
            setup[section].setResult(key, { person: "Lena" }, "bad");
            setup.EventLedger.observeResult(state.lastResult);
            const record = setup.EventLedger.ensure().records.at(-1);
            assert.equal(record.actorIds[0], "cast-member-18", section);
            assert.equal(record.knownTo.includes("npc:cast-member-18"), true, section);
            assert(record.threadId.includes("known-incident"), section);
            assert(!JSON.stringify(setup.EventLedger.forObserver("player")).includes("cast-member-18"));
        }
    });
}
