export function registerRumourTests(h) {
    const { testAt, assert, fs, path, SRC, setup, reset, State, context, flattenDom } = h;

    testAt(150.1, "shared RumourSystem covers every district and limits the Gazette to its four sale points", () => {
        assert.equal(setup.Rumours.VERSION, 1);
        assert.deepEqual(Object.keys(setup.Rumours.DISTRICT_PROFILES).map(Number).sort((a, b) => a - b), [1,2,3,4,5,6,7,8,9,10,11,12,13]);
        assert.deepEqual(Array.from(setup.Rumours.GAZETTE_LOCATIONS), [2,4,10,13]);
        const files = [
            ["86-entrance-barracks/60-entrance-barracks-interface.js", 1], ["85-expedition-yard/60-expedition-yard-interface.js", 2],
            ["70-infirmary/60-infirmary-interface.js", 3], ["45-central-square/60-central-square-interface.js", 4],
            ["47-insect-works/60-insect-works-interface.js", 5], ["48-mycelium-works/60-mycelium-works-interface.js", 6],
            ["49-warehouses/60-warehouses-interface.js", 7], ["46-workshops/60-workshops-interface.js", 8],
            ["49-communal-restaurant/60-communal-restaurant-interface.js", 9], ["81-lower-district/60-lower-district-interface.js", 10],
            ["83-council-house/60-council-house-interface.js", 11], ["84-assembly-house/60-assembly-house-interface.js", 12],
            ["82-upper-district/60-upper-district-interface.js", 13]
        ];
        for (const [file, id] of files) {
            const text = fs.readFileSync(path.join(SRC, "javascript", file), "utf8");
            assert.match(text, new RegExp(`Rumours\\.renderDistrictPanel\\(wrapper, ${id}(?:, [^)]+)?\\)`), `District ${id} does not use shared rumours`);
        }
    });

    testAt(150.2, "legacy district rumour prose is removed and Patient Root aftermaths use the shared channel", () => {
        const central = fs.readFileSync(path.join(SRC, "javascript/45-central-square/00-central-square-texts-en.js"), "utf8");
        const restaurant = fs.readFileSync(path.join(SRC, "javascript/49-communal-restaurant/00-communal-restaurant-texts-en.js"), "utf8");
        const yard = fs.readFileSync(path.join(SRC, "javascript/85-expedition-yard/00-expedition-yard-texts-en.js"), "utf8");
        const assemblyEvents = fs.readFileSync(path.join(SRC, "javascript/84-assembly-house/50-assembly-house-events.js"), "utf8");
        assert.doesNotMatch(central, /"central\.rumour\.(?:\d+|marekTrainProject)"/);
        assert.doesNotMatch(restaurant, /"restaurant\.rumour\.\d+"/);
        assert.doesNotMatch(yard, /"expedition\.result\.returnRumour\.\d+"/);
        assert.doesNotMatch(assemblyEvents, /id:\s*"patient_root_aftermath_rumor"/);
        assert(Object.keys(setup.translations.en).filter(key => key.startsWith("rumour.background.")).length >= 30);
    });

    testAt(150.3, "district lenses materially change which facts are favoured without changing the underlying fact", () => {
        reset({ npcPopulation: [] });
        const expedition = { id: "test:expedition", importance: 8, topics: ["expedition", "exterior"], day: setup.Rumours.day(), expiresDay: setup.Rumours.day() + 8, scope: "bastion", locations: [], valence: 0 };
        const crime = { id: "test:crime", importance: 8, topics: ["crime", "drugs"], day: setup.Rumours.day(), expiresDay: setup.Rumours.day() + 8, scope: "bastion", locations: [], valence: 0 };
        assert(setup.Rumours.streetScore(expedition, 2) > setup.Rumours.streetScore(expedition, 9), "Expedition Yard should favour expedition news over restaurant tables");
        assert(setup.Rumours.streetScore(crime, 10) > setup.Rumours.streetScore(crime, 13), "Lower District should favour crime/drug talk over Upper District");
    });

    testAt(150.4, "long-story outcomes and completed context events publish persistent central facts", () => {
        reset({ npcPopulation: [] });
        setup.LongStoryArcs.flag("fourSurvivors", "leaderDestituted");
        let facts = setup.Rumours.ensure().facts;
        assert(facts.some(entry => entry.id === "story:fourSurvivors:leaderDestituted" && entry.importance === 9));
        setup.ContextEvents.finish({ instanceId: "rumour-test-event", eventId: "story_hum_stops", family: "story", actorIds: [] }, "heard", {});
        facts = setup.Rumours.ensure().facts;
        assert(facts.some(entry => entry.id.startsWith("context:rumour-test-event:") && entry.key === "rumour.event.humStopped"));
    });

    testAt(150.5, "the Gazette charges one token, creates no inventory item and returns three to five important current entries", () => {
        reset({ money: 10, inventory: [{ id: "test-item", quantity: 1 }], npcPopulation: [] });
        const beforeInventory = JSON.parse(JSON.stringify(setup.Economy.inventory()));
        const result = setup.Rumours.buyGazette(4);
        assert.equal(result.ok, true);
        assert.equal(setup.Economy.tokens(), 9);
        assert(result.entries.length >= 3 && result.entries.length <= 5);
        assert.deepEqual(setup.Economy.inventory(), beforeInventory, "Gazette must never become an inventory object");
        assert(result.entries.every(entry => typeof entry.key === "string" && entry.key.startsWith("rumour.")));
    });

    testAt(150.51, "buying today's Gazette hides the purchase at every district and never charges a second time", () => {
        reset({ day: 7, hour: 12, minute: 0, money: 10, npcPopulation: [] });
        const venues = [2, 4, 10, 13];
        assert(venues.every(id => setup.Rumours.canBuyGazette(id)));
        const first = setup.Rumours.buyGazette(4);
        assert.equal(first.ok, true);
        assert.equal(first.day, 7);
        assert.equal(setup.Rumours.ensure().lastGazettePurchaseDay, 7);
        const after = setup.Economy.tokens();
        const clock = setup.WorldState.absoluteMinute();
        assert(venues.every(id => !setup.Rumours.canBuyGazette(id)), "All sales points must hide the same issue");
        for (const id of venues) {
            const repeated = setup.Rumours.buyGazette(id);
            assert.equal(repeated.ok, false);
            assert.equal(repeated.reason, "already");
        }
        assert.equal(setup.Economy.tokens(), after, "A rejected repeat purchase must not debit money");
        assert.equal(setup.WorldState.absoluteMinute(), clock, "A rejected repeat purchase must not advance time");
        setup.WorldState.setClock(8, 9, 0);
        assert(venues.every(id => setup.Rumours.canBuyGazette(id)), "A new day must unlock all sales points");
        const next = setup.Rumours.buyGazette(13);
        assert.equal(next.ok, true);
        assert.equal(next.day, 8);
        assert.equal(setup.Rumours.ensure().lastGazettePurchaseDay, 8);
    });

    testAt(150.52, "Gazette preserves the purchased edition across midnight and leaves old saves eligible", () => {
        reset({ day: 12, hour: 23, minute: 45, money: 10, npcPopulation: [] });
        const state = setup.Rumours.ensure();
        delete state.lastGazettePurchaseDay; // Save created before v0.3.3
        assert.equal(setup.Rumours.canBuyGazette(2), true);
        const bought = setup.Rumours.buyGazette(2);
        assert.equal(bought.ok, true);
        assert.equal(bought.day, 12);
        assert.equal(setup.Rumours.ensure().lastGazetteDay, 12);
        assert.equal(setup.WorldState.currentDay(), 13);
        assert.equal(setup.Rumours.canBuyGazette(4), true, "The new calendar day has a fresh issue");
        assert.equal(setup.Rumours.buyGazette(4).day, 13);
    });

    testAt(150.53, "Gazette's four sale buttons use the shared purchase guard and disappear after purchase", () => {
        const ui = fs.readFileSync(path.join(SRC, "javascript/41-rumours/30-rumours-interface.js"), "utf8");
        assert.match(ui, /if \(setup\.Rumours\.canBuyGazette\(id\)\)/);
        assert.match(ui, /if \(purchase\.ok && purchaseButton\) purchaseButton\.remove\(\)/);
    });

    testAt(150.6, "rumour knowledge remembers source, repetition and age instead of permanent numeric district IDs", () => {
        reset({ npcPopulation: [] });
        const fact = setup.Rumours.publishFact({ id: "test:knowledge", key: "rumour.generic.event", importance: 6, duration: 5, topics: ["social"] });
        setup.Rumours.recordKnowledge(fact, "street", "street");
        setup.Rumours.recordKnowledge(fact, "gazette", "official");
        const known = setup.Rumours.knowledge("test:knowledge");
        assert.equal(known.timesHeard, 2);
        assert.deepEqual(Array.from(known.sources).sort(), ["gazette", "street"]);
        assert(known.firstHeardDay >= 1 && known.lastHeardDay >= known.firstHeardDay);
        assert.deepEqual(Array.from(known.versionsHeard).sort(), ["official", "street"]);
    });

    testAt(150.7, "Burner pressure feeds central rumours and an actually scheduled assault forces an in-world warning", () => {
        reset({ day: 9, hour: 12, minute: 0, locationId: 2, location: "expeditionYard", npcPopulation: [] });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.burners.initialized = true;
        state.burners.tension = 91;
        state.burners.attackTriggered = false;
        state.burners.attackScheduledAbsolute = setup.ExpeditionYard.currentAbsoluteMinute() + 900;

        const population = setup.NPC.ensurePopulation();
        const person = population.find(candidate => candidate && Number(candidate.age) >= 18);
        assert(person, "Burner warning test needs one adult resident");
        population.forEach(candidate => { if (candidate && candidate.state) candidate.state.currentLocation = candidate.id === person.id ? 2 : 10; });

        const candidates = setup.Rumours.burnerCandidates();
        const warning = candidates.find(candidate => candidate.key === "rumour.burners.attackImminent.street");
        assert(warning, "Scheduled Burner assault must become a central rumour fact candidate");
        assert.equal(warning.importance, 10);
        assert.equal(warning.gazetteKey, "rumour.burners.attackImminent.gazette");

        const chatter = setup.ExpeditionYard.burnerChatterCandidate();
        assert(chatter && chatter.kind === "imminent", "Scheduled assault must outrank ordinary Burner chatter");
        const definition = setup.ContextEvents.definition("burner_world_chatter");
        assert(definition && typeof definition.forceTrigger === "function");
        assert.equal(definition.forceTrigger(), true, "The next eligible idle public opportunity must bypass the ordinary 5% event roll");
    });

    testAt(150.71, "Burner chatter Continue closes its locked scene and records the outcome once", () => {
        reset({ day: 15, hour: 8, minute: 15, locationId: 8, npcPopulation: [] });
        State.passage = "BastionWorkshops";
        const person = setup.NPC.ensurePopulation().find(p => p && p.alive !== false && Number(p.age) >= 18);
        assert(person);
        const instance = { instanceId: "qa-burner-chatter-382", eventId: "burner_world_chatter",
            family: "burner_world_pressure", personId: person.id, actorIds: [person.id],
            chatterKind: "imminent", marker: "qa:382", hours: 15 };
        const definition = setup.ContextEvents.definition(instance.eventId);
        setup.ContextEvents.ensure().activeEvent = instance;
        const original = { openScene: setup.ContextEvents.openScene, close: setup.GameModal.close,
            refresh: setup.Navigation.refresh, guard: setup.DistrictUI._timedActionUntil248 };
        const scenes = []; let closes = 0, refreshes = 0;
        setup.ContextEvents.openScene = (title, render) => {
            const content = context.document.createElement("div");
            render(content); scenes.push(content);
        };
        setup.GameModal.close = opts => { assert.equal(opts.silent, true); closes++; };
        setup.Navigation.refresh = passage => { assert.equal(passage, "BastionWorkshops"); refreshes++; };
        setup.DistrictUI._timedActionUntil248 = 0;
        try {
            // Two renderings emulate a detached, stale callback after a reload.
            definition.open(instance); definition.open(instance);
            const buttons = scenes.map(scene => flattenDom(scene).find(node => node.tagName === "BUTTON"));
            assert(buttons.every(Boolean));
            const time = setup.WorldState.absoluteMinute(), cash = setup.Economy.tokens();
            buttons[1].click();
            assert.equal(closes, 1, "Continue must close the locked overlay");
            assert.equal(refreshes, 1, "The current passage must be redrawn and committed");
            assert.equal(setup.ContextEvents.ensure().activeEvent, null);
            assert.equal(setup.ContextEvents.ensure().pendingEvent, null);
            assert.equal(setup.ContextEvents.fact("burnerChatter:qa:382", false), true);
            buttons[1].click(); buttons[0].click();
            assert.equal(closes, 1, "A duplicate or stale handler must not close another overlay");
            assert.equal(refreshes, 1);
            const outcomes = setup.ContextEvents.ensure().history.filter(x => x.instanceId === instance.instanceId);
            assert.equal(outcomes.length, 1); assert.equal(outcomes[0].outcome, "heard");
            assert.equal(setup.EventLedger.ensure().records.filter(x => x.id === `scene:${instance.instanceId}`).length, 1);
            assert.equal(setup.WorldState.absoluteMinute(), time);
            assert.equal(setup.Economy.tokens(), cash);
        } finally {
            setup.ContextEvents.openScene = original.openScene;
            setup.GameModal.close = original.close;
            setup.Navigation.refresh = original.refresh;
            setup.DistrictUI._timedActionUntil248 = original.guard;
        }
    });
}
