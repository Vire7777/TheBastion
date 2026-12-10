export function registerLongStoryArcTests(h) {
    const { testAt, assert, fs, path, SRC, setup, State, context, reset, resetExpeditionWorld } = h;
    const source = () => fs.readFileSync(path.join(SRC, "javascript/40-world/39-long-story-arcs.js"), "utf8");

    testAt(149.01, "dead worker wage choices render real names in every language", () => {
        reset({ npcPopulation: [] });
        const [family, creditor] = setup.NPC.ensurePopulation().filter(p => p.alive && p.age >= 18);
        const originalOpen = setup.ContextEvents.openScene;
        const originalButton = setup.ContextEvents.addButton;
        const originalTranslate = setup.t;
        try {
            setup.ContextEvents.openScene = (title, render) => render(context.document.createElement("div"));
            for (const language of ["en", "fr", "es", "hu"]) {
                const labels = [];
                setup.t = (key, values = {}) => String(setup.translations[language][key] || key).replace(/\{(\w+)\}/g, (match, field) => values[field] === undefined ? match : values[field]);
                setup.ContextEvents.addButton = (container, label) => labels.push(label);
                setup.LongStoryArcs.openDeadWageDecision({}, family, creditor, false);
                assert(labels[0].includes(family.firstName));
                assert(labels[1].includes(creditor.firstName));
                labels.forEach(label => assert(!/\{\w+\}/.test(label), label));
            }
        } finally {
            setup.ContextEvents.openScene = originalOpen;
            setup.ContextEvents.addButton = originalButton;
            setup.t = originalTranslate;
        }
    });
    testAt(149.1, "long story arcs register the eight approved Witcher-like stories and their continuations", () => {
        const expected = [
            "long_flour_sacks", "long_flour_sacks_news", "long_infirmary_debt",
            "long_condemned_housing", "long_condemned_housing_followup", "long_dead_worker_wage",
            "long_hard_expedition_seat", "long_hard_expedition_after", "long_barracks_prisoner",
            "long_dying_wants_out", "long_dying_wants_out_after"
        ];
        for (const id of expected) assert(setup.ContextEvents.definition(id), `Missing long event ${id}`);
        assert(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.fourSurvivors, "The grade-2 Four Survivors investigation must exist");
        assert.equal(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.fourSurvivors.minGrade, 2);
    });

    testAt(149.2, "Four Survivors can sacrifice public hope when the expedition leader is exposed", () => {
        reset({ npcPopulation: [] });
        const population = setup.NPC.ensurePopulation();
        const leader = population.find(person => person && !person.isMinor && Number(person.age) >= 28);
        const derek = population.find(person => person && person.id !== leader.id && !person.isMinor && Number(person.age) >= 22);
        assert(leader && derek);
        setup.ContextEvents.setFact("bastionHope", 12);
        const def = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.fourSurvivors;
        def.onConclusion({ actors: { leaderId: leader.id, derekId: derek.id } }, "chargeLeader");
        assert.equal(leader.state.expeditionCommandDestituted, true);
        assert.equal(setup.ContextEvents.fact("bastionHope"), 6);
        assert.equal(setup.ContextEvents.fact("futureRumor.fourSurvivors"), "leaderDestituted");
        const councilSource = fs.readFileSync(path.join(SRC, "javascript/83-council-house/55-council-house-investigation-system.js"), "utf8");
        assert.match(councilSource, /definition\.onActorsBuilt/);
        assert.match(councilSource, /definition\.onConclusion/);
    });

    testAt(149.3, "warehouse diversion and condemned housing keep delayed consequence threads", () => {
        reset({ npcPopulation: [] });
        const population = setup.NPC.ensurePopulation().filter(person => person && !person.isMinor && Number(person.age) >= 18);
        const supervisor = population[0], resident = population[1];
        const day = setup.LongStoryArcs.day();
        const flour = setup.LongStoryArcs.startFlourThread(supervisor, 0, true);
        assert.equal(flour.eligibleDay, day + 2);
        setup.ContextEvents.closeThread("flourSacks", "test");
        const housing = setup.LongStoryArcs.startHousingThread(supervisor, resident, "stayed");
        assert(housing.eligibleDay >= day + 5 && housing.eligibleDay <= day + 9);
        assert([true, false].includes(housing.worsens));
    });

    testAt(149.4, "the bought expedition seat creates a real scheduled high-risk expedition", () => {
        resetExpeditionWorld({ day: 8, hour: 10, minute: 0 });
        const entry = setup.LongStoryArcs.ensureHardSeatExpedition();
        assert(entry);
        assert.equal(entry.risk, "high");
        assert.equal(entry.status, "scheduled");
        assert.equal(entry.storyHardSeat, true);
        assert.equal(entry.day, 9);
        assert.match(source(), /entry\.playerEnrolled = true/);
        assert.match(source(), /ensurePlayerTask\(entry\)/);
    });

    testAt(149.5, "guard prisoner and dying patient choices persist facts for future world consequences", () => {
        reset({ npcPopulation: [] });
        const population = setup.NPC.ensurePopulation().filter(person => person && !person.isMinor && Number(person.age) >= 18);
        const patient = population[0], family = population[1];
        const thread = setup.LongStoryArcs.startDyingThread(patient, family, "legal");
        assert(["possessions", "clothes", "message"].includes(thread.outcome));
        assert(thread.eligibleDay >= setup.LongStoryArcs.day() + 6);
        const s = source();
        assert.match(s, /futureRumor\./);
        assert.match(s, /prisonerCache/);
        assert.match(s, /myceliumBreach/);
        assert.match(s, /rondeRisk: true/);
    });

    testAt(149.6, "all new long-story prose exists in English French Spanish and Hungarian", () => {
        const prefixes = ["council.investigator.advanced.fourSurvivors.", "long.flour.", "long.infirmaryDebt.", "long.condemned.", "long.deadWage.", "long.hardSeat.", "long.prisoner.", "long.dying.", "long.priceSilence.", "long.badBatch.", "long.badBatchAfter.", "long.wrongDoor.", "long.wrongDoorAfter."];
        for (const language of ["fr", "es", "hu"]) {
            for (const [key, english] of Object.entries(setup.translations.en)) {
                if (!prefixes.some(prefix => key.startsWith(prefix))) continue;
                assert.equal(typeof setup.translations[language][key], "string", `${language} missing ${key}`);
                assert(setup.translations[language][key].length > 0, `${language} empty ${key}`);
                // A translator may legitimately repeat a placeholder to make
                // a scene sound natural. Compare variable *names*, not their frequency.
                const placeholders = [...new Set([...english.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(match => match[1]))].sort();
                const localized = [...new Set([...setup.translations[language][key].matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(match => match[1]))].sort();
                assert.deepEqual(localized, placeholders, `${language} placeholder mismatch for ${key}`);
            }
        }
    });
    testAt(149.61, "narrative typography retains accents and diacritics in French Spanish and Hungarian", () => {
        const translations = setup.translations;
        const samples = {
            fr: ["arc.locker47.lead", "long.priceSilence.lead", "insect.context.spill.shovelHint"],
            es: ["arc.locker47.result.help_success", "long.priceSilence.lead"],
            hu: ["arc.locker47.lead", "long.priceSilence.truth.title", "rumour.story.priceSilence.reported"]
        };
        const diacritics = {
            fr: /[\u00e0\u00e2\u00e7\u00e9\u00e8\u00ea\u00eb\u00ee\u00ef\u00f4\u00f9\u00fb\u00fc\u00ff]/iu,
            es: /[\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc\u00f1]/iu,
            hu: /[\u00e1\u00e9\u00ed\u00f3\u00f6\u0151\u00fa\u00fc\u0171]/iu
        };
        // These approved vocabulary samples retain their word-level accent checks.
        // v152 replaces the removed French wording and changes Spanish sentence case.
        assert.match(translations.fr["arc.locker47.lead"], /Entrep\u00f4ts.*cl\u00e9.*num\u00e9ro/);
        assert.match(translations.fr["long.priceSilence.lead"], /\u00c0 l.?Infirmerie/);
        assert.match(translations.fr["insect.context.spill.shovelHint"], /port\u00e9e.*s\u00fbr/);
        assert.match(translations.es["arc.locker47.result.help_success"], /herramientas.*raci\u00f3n.*peque\u00f1as/iu);
        assert.match(translations.es["long.priceSilence.lead"], /Enfermer\u00eda/);
        assert.match(translations.hu["arc.locker47.lead"], /Rakt\u00e1rakban.*v\u00e9kony.*szersz\u00e1mmal/);
        assert.match(translations.hu["long.priceSilence.truth.title"], /H\u00daSBA \u00cdRT AD\u00d3SS\u00c1G/);
        assert.match(translations.hu["rumour.story.priceSilence.reported"], /p\u00e9nzk\u00f6lcs\u00f6nz\u0151t/);
        for (const [language, keys] of Object.entries(samples)) {
            for (const key of keys) {
                const text = translations[language][key];
                const label = `${language}:${key}`;
                assert.equal(typeof text, "string", `${label} missing`);
                assert(text.trim().length > 0, `${label} empty`);
                assert.equal(text, text.normalize("NFC"), `${label} is not NFC`);
                assert.match(text, diacritics[language], `${label} lost its diacritics`);
                assert.doesNotMatch(text, /\uFFFD|[\u0080-\u009F]|(?:\u00C2|\u00C3)[\u0080-\u00BF]/u, `${label} has corrupted encoding`);
            }
        }
    });

    testAt(149.62, "restored narrative localization keeps all arc keys and formatting placeholders", () => {
        const arcPrefixes = ["arc.locker47.", "arc.smallDebt.", "arc.ignifereFollowup."];
        const englishKeys = Object.keys(setup.translations.en)
            .filter(key => arcPrefixes.some(prefix => key.startsWith(prefix)));
        assert(englishKeys.length >= 90, `Missing story-arc translations: found ${englishKeys.length}`);
        for (const language of ["fr", "es", "hu"]) {
            for (const key of englishKeys) {
                const source = setup.translations.en[key];
                const text = setup.translations[language][key];
                assert.equal(typeof text, "string", `${language} missing ${key}`);
                assert(text.length, `${language} has an empty ${key}`);
                const fields = value => [...value.matchAll(/\{([A-Za-z0-9_]+)\}/g)]
                    .map(match => match[1]).sort();
                assert.deepEqual(fields(text), fields(source), `${language} placeholder mismatch in ${key}`);
            }
        }
    });

    testAt(149.7, "three additional Witcher-like consequence stories are registered with the required career gates", () => {
        for (const id of ["long_price_of_silence", "long_bad_tool_batch", "long_bad_tool_batch_after", "long_wrong_door", "long_wrong_door_after"]) {
            assert(setup.ContextEvents.definition(id), `Missing consequence event ${id}`);
        }
        const price = setup.ContextEvents.definition("long_price_of_silence");
        const batch = setup.ContextEvents.definition("long_bad_tool_batch");
        assert.match(String(price.isEligible), /isInfirmaryWorker/);
        assert.match(String(batch.isEligible), /isForgeWorker/);
    });

    testAt(149.8, "reporting the Lower District lender makes that real NPC unavailable until a persistent return day", () => {
        reset({ npcPopulation: [] });
        const lender = setup.NPC.ensurePopulation().find(person => person && !person.isMinor && Number(person.age) >= 18);
        assert(lender);
        const result = setup.LongStoryArcs.startSilenceLenderRemoval(lender);
        assert(result.days >= 6 && result.days <= 10);
        assert.equal(lender.state.storyUnavailableUntilDay, result.untilDay);
        assert.equal(setup.NPC.isStoryUnavailable(lender), true);
        const scheduleSource = fs.readFileSync(path.join(SRC, "javascript/50-npc/20-npc-schedule-system.js"), "utf8");
        const initiativeSource = fs.readFileSync(path.join(SRC, "javascript/50-npc/44-npc-initiative-events.js"), "utf8");
        assert.match(scheduleSource, /isStoryUnavailable/);
        assert.match(initiativeSource, /isStoryUnavailable/);
    });

    testAt(149.9, "the bad Forge batch and wrong-door cache create delayed consequence threads instead of passive observations", () => {
        reset({ npcPopulation: [] });
        const adults = setup.NPC.ensurePopulation().filter(person => person && !person.isMinor && Number(person.age) >= 18);
        assert(adults.length >= 3);
        const day = setup.LongStoryArcs.day();
        const batch = setup.LongStoryArcs.startBadBatchThread(adults[0], "test", 100);
        assert(batch && batch.eligibleDay >= day + 4 && batch.eligibleDay <= day + 9);
        setup.ContextEvents.closeThread("badBatch", "test");
        const door = setup.LongStoryArcs.startWrongDoorThread(adults[0], adults[1], "cacheProtected");
        assert(door && door.eligibleDay >= day + 4 && door.eligibleDay <= day + 8);
        assert.equal(door.cacheOutcome, "cacheProtected");
    });

    testAt(149.10, "new consequences publish through the centralized rumour and Gazette registry in all four languages", () => {
        for (const group of ["priceSilence", "badBatch", "badBatchAfter", "wrongDoor", "wrongDoorAfter"]) {
            assert(setup.Rumours.STORY_OUTCOMES[group], `Missing centralized rumour group ${group}`);
        }
        const keys = [
            "rumour.story.priceSilence.reported", "rumour.gazette.priceSilence.reported",
            "rumour.story.badBatchAfter.severe", "rumour.gazette.badBatchAfter.severe",
            "rumour.story.wrongDoor.confiscated", "rumour.gazette.wrongDoor.confiscated"
        ];
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const key of keys) assert.equal(typeof setup.translations[language][key], "string", `${language} missing ${key}`);
        }
    });

    testAt(149.11, "Upper District long stories register four contextual arcs plus delayed consequences", () => {
        const expected = [
            "upper_mycelium_wall", "upper_mycelium_wall_follow", "upper_empty_room", "upper_empty_room_return",
            "upper_private_dinner", "upper_private_dinner_announcement", "upper_notable_son"
        ];
        for (const id of expected) assert(setup.ContextEvents.definition(id), `Missing Upper District story event ${id}`);
        const room = setup.ContextEvents.definition("upper_empty_room");
        const dinner = setup.ContextEvents.definition("upper_private_dinner");
        assert.equal(room.weight, 4, "Rare Upper District room must remain a low-weight opportunity");
        assert.match(String(dinner.isEligible), /isPermanentResident/, "Private dinner must require genuine Upper District residency");
    });

    testAt(149.12, "rare Upper District room creates a comfortable weekly rental and true permanent residency", () => {
        reset({ npcPopulation: [] });
        const landlord = setup.NPC.ensurePopulation().find(person => person && !person.isMinor && Number(person.age) >= 30);
        assert(landlord);
        const housing = setup.UpperStories.configureEmptyRoom(landlord);
        assert.equal(housing.locationId, 13);
        assert.equal(housing.tenure, "rented");
        assert.equal(housing.source, "upperRareRoom");
        assert.equal(housing.billing.rate, 16);
        assert.equal(housing.billing.periodDays, 7);
        assert(housing.condition >= 75 && housing.comfort >= 70 && housing.privacy >= 80);
        assert.equal(setup.UpperDistrict.isPermanentResident(), true);
        assert.equal(setup.UpperDistrict.accessKey(), "resident");
    });

    testAt(149.13, "the accused servant is a grade-3 multi-location field investigation with a morally split truth", () => {
        const def = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.upperServantTheft;
        assert(def, "Missing Upper District servant investigation");
        assert.equal(def.minGrade, 3);
        assert.equal(def.mode, "field");
        assert.equal(def.unique, true);
        assert(def.minActionsToConclude >= 5);
        assert.deepEqual(Array.from(def.scenes, scene => Number(scene.locationId)).sort((a,b) => a-b), [4, 10, 13]);
        assert.deepEqual(Array.from(def.witnesses, w => String(w.role)).sort(), ["fence", "owner", "recipient", "relative", "servant"]);
        assert.deepEqual(Array.from(Object.keys(def.conclusions)).sort(), ["chargeRelative", "chargeServant", "exposeBoth", "quietRestitution"]);
        assert(def.contradictions.some(item => item.id === "wrongTheft"));
    });

    testAt(149.14, "private dinner branches encode the requested cross-district reputational and favour consequences", () => {
        const storySource = fs.readFileSync(path.join(SRC, "javascript/40-world/41-upper-district-story-events.js"), "utf8");
        assert.match(storySource, /US\.rep\(US\.LOC\.lower, 5, "upperDinnerWarnPoor"\)/);
        assert.match(storySource, /US\.rep\(US\.LOC\.upper, -4, "upperDinnerWarnPoor"\)/);
        assert.match(storySource, /US\.rep\(US\.LOC\.lower, -3, "upperDinnerProfit"\)/);
        assert.match(storySource, /US\.rep\(US\.LOC\.council, 5, "upperDinnerReported"\)/);
        assert.match(storySource, /US\.rep\(US\.LOC\.upper, -5, "upperDinnerReported"\)/);
        assert.match(storySource, /US\.favor\(buyer, "upperDinnerInformation"\)/);
        assert.match(storySource, /setup\.Economy\.credit\(16\)/, "Profiting before the announcement must have a delayed payoff");
    });

    testAt(149.15, "all Upper District story and servant-investigation prose is complete in EN FR ES HU", () => {
        const prefixes = ["upper.story.", "upper.rumour.", "upper.gazette.", "council.investigator.advanced.upperServantTheft."];
        const englishKeys = Object.keys(setup.translations.en).filter(key => prefixes.some(prefix => key.startsWith(prefix)));
        assert(englishKeys.length >= 120, `Expected a substantial Upper District story localisation set, found ${englishKeys.length}`);
        for (const language of ["fr", "es", "hu"]) {
            for (const key of englishKeys) {
                const english = setup.translations.en[key];
                const localized = setup.translations[language][key];
                assert.equal(typeof localized, "string", `${language} missing ${key}`);
                assert(localized.length > 0, `${language} empty ${key}`);
                const enPlaceholders = [...english.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(match => match[1]).sort();
                const locPlaceholders = [...localized.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(match => match[1]).sort();
                assert.deepEqual(locPlaceholders, enPlaceholders, `${language} placeholder mismatch for ${key}`);
                if (english.length >= 80) assert(localized.length >= english.length * 0.72, `${language} suspiciously short translation for ${key}`);
            }
        }
        for (const language of ["en", "fr", "es", "hu"]) {
            assert.equal(typeof setup.translations[language]["upper.access.resident"], "string");
            assert.equal(typeof setup.translations[language]["upper.residence.rented"], "string");
        }
    });

}
