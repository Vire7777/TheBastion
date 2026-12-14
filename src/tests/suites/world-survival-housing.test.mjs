export function registerWorldSurvivalHousingTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;

    testAt(89, "nobr passages contain no trailing macro continuation that can leak as visible text", () => {
        const offenders = [];
        for (const file of walk(PASSAGES, ".twee")) {
            const text = fs.readFileSync(file, "utf8");
            const blocks = text.split(/(?=^::\s)/m);
            for (const block of blocks) {
                const header = block.match(/^::\s*([^\n]+)$/m);
                if (!header || !/\[nobr\]/i.test(header[1])) continue;
                block.split(/\r?\n/).forEach((line, index) => {
                    if (/>>\\\s*$/.test(line)) {
                        offenders.push(`${path.relative(PASSAGES, file)}:${index + 1}`);
                    }
                });
            }
        }
        assert.deepEqual(offenders, []);
    });
    testAt(90, "high-risk district actions do not dereference missing state", () => {
        const originalScheduleCheck = setup.ContextEvents.scheduleCheck;
        const originalBodyAppendChild = context.document.body.appendChild;
        setup.ContextEvents.scheduleCheck = () => {};
        context.document.body.appendChild = () => null;

        reset({ npcPopulation: [] });
        const populationSnapshot = JSON.parse(JSON.stringify(setup.NPC.ensurePopulation()));
        const prepare = locationId => {
            reset({
                day: 3, hour: 12, minute: 0, locationId,
                bastionMapSeen: true,
                infirmaryAssessmentComplete: true,
                infirmaryStage: "finished",
                housing: "assigned",
                bastionStatus: "resident",
                playerHousing: { assigned: true, type: "shared", locationId: 10 },
                npcPopulation: JSON.parse(JSON.stringify(populationSnapshot)),
                npcPopulationVersion: setup.NPC.VERSION,
                npcPopulationGenerated: true,
                money: 100,
                foodRations: 5,
                rondePortions: 5,
                waterFlasks: 5,
                inventoryUnlocked: true
            });
            setup.NPC.ensurePopulation();
        };

        const actions = [
            ["CentralSquare.haggle", setup.CentralSquare.LOCATION_ID, () => setup.CentralSquare.haggle()],
            ["CentralSquare.joinConversation", setup.CentralSquare.LOCATION_ID, () => setup.CentralSquare.joinConversation()],
            ["CentralSquare.performOnSquare", setup.CentralSquare.LOCATION_ID, () => setup.CentralSquare.performOnSquare()],
            ["CentralSquare.listenRumours", setup.CentralSquare.LOCATION_ID, () => setup.CentralSquare.listenRumours()],
            ["CentralSquare.observeSquare", setup.CentralSquare.LOCATION_ID, () => setup.CentralSquare.observeSquare()],
            ["Workshops.salvageSearch", setup.Workshops.LOCATION_ID, () => setup.Workshops.salvageSearch()],
            ["InsectWorks.salvage", setup.InsectWorks.LOCATION_ID, () => setup.InsectWorks.salvage()],
            ["MyceliumWorks.salvageSearch", setup.MyceliumWorks.LOCATION_ID, () => setup.MyceliumWorks.salvageSearch()],
            ["CommunalRestaurant.reserveNextMeal", setup.CommunalRestaurant.LOCATION_ID, () => setup.CommunalRestaurant.reserveNextMeal()],
            ["CommunalRestaurant.eatMeal", setup.CommunalRestaurant.LOCATION_ID, () => setup.CommunalRestaurant.eatMeal()],
            ["CommunalRestaurant.joinTable", setup.CommunalRestaurant.LOCATION_ID, () => setup.CommunalRestaurant.joinTable()],
            ["CommunalRestaurant.listenTables", setup.CommunalRestaurant.LOCATION_ID, () => setup.CommunalRestaurant.listenTables()],
            ["Warehouses.requestRestrictedAccess", setup.Warehouses.LOCATION_ID, () => setup.Warehouses.requestRestrictedAccess()],
            ["InfirmaryDistrict.assess", setup.InfirmaryDistrict.LOCATION_ID, () => setup.InfirmaryDistrict.assess()],
            ["LowerDistrict.explore", setup.LowerDistrict.LOCATION_ID, () => setup.LowerDistrict.explore()],
            ["LowerDistrict.publicConversation", setup.LowerDistrict.LOCATION_ID, () => setup.LowerDistrict.publicConversation()],
            ["UpperDistrict.tryProfessionalEntry", setup.UpperDistrict.LOCATION_ID, () => setup.UpperDistrict.tryProfessionalEntry()],
            ["UpperDistrict.tryMessageBluff", setup.UpperDistrict.LOCATION_ID, () => setup.UpperDistrict.tryMessageBluff()],
            ["UpperDistrict.enterGamingHouse", setup.UpperDistrict.LOCATION_ID, () => setup.UpperDistrict.enterGamingHouse()],
            ["UpperDistrict.buyGamingDrink", setup.UpperDistrict.LOCATION_ID, () => setup.UpperDistrict.buyGamingDrink()],
            ["CouncilHouse.registerDeath", setup.CouncilHouse.LOCATION_ID, () => setup.CouncilHouse.registerDeath()],
            ["CouncilHouse.requestAppeal", setup.CouncilHouse.LOCATION_ID, () => setup.CouncilHouse.requestAppeal()],
            ["AssemblyHouse.searchForWhispers", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.searchForWhispers()],
            ["AssemblyHouse.inspectServiceNiche", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.inspectServiceNiche()],
            ["AssemblyHouse.enterCell", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.enterCell()],
            ["AssemblyHouse.attendRootLitany", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.attendRootLitany()],
            ["AssemblyHouse.serveCell", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.serveCell()],
            ["AssemblyHouse.studyCell", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.studyCell()],
            ["AssemblyHouse.requestInitiation", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.requestInitiation()],
            ["AssemblyHouse.requestOrder", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.requestOrder()],
            ["AssemblyHouse.acceptPendingOrder", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.acceptPendingOrder()],
            ["AssemblyHouse.declinePendingOrder", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.declinePendingOrder()],
            ["AssemblyHouse.reportOrder", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.reportOrder()],
            ["AssemblyHouse.abandonOrder", setup.AssemblyHouse.LOCATION_ID, () => setup.AssemblyHouse.abandonOrder()],
            ["ExpeditionYard.refreshRelics", setup.ExpeditionYard.LOCATION_ID, () => setup.ExpeditionYard.refreshRelics()],
            ["ExpeditionYard.giveWater", setup.ExpeditionYard.LOCATION_ID, () => setup.ExpeditionYard.giveWater()],
            ["ExpeditionYard.listenToReturns", setup.ExpeditionYard.LOCATION_ID, () => setup.ExpeditionYard.listenToReturns()],
            ["ExpeditionYard.inspectLevy", setup.ExpeditionYard.LOCATION_ID, () => setup.ExpeditionYard.inspectLevy()],
            ["ExpeditionYard.questionLevyClerk", setup.ExpeditionYard.LOCATION_ID, () => setup.ExpeditionYard.questionLevyClerk()],
            ["EntranceBarracks.applyForGuard", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.applyForGuard()],
            ["EntranceBarracks.workShift", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.workShift()],
            ["EntranceBarracks.acceptPromotion", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.acceptPromotion()],
            ["EntranceBarracks.observeGate", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.observeGate()],
            ["EntranceBarracks.inspectDefences", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.inspectDefences()],
            ["EntranceBarracks.readRoster", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.readRoster()],
            ["EntranceBarracks.observeAdmissions", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.observeAdmissions()],
            ["EntranceBarracks.listenPatrolReport", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.listenPatrolReport()],
            ["EntranceBarracks.observeIncident", setup.EntranceBarracks.LOCATION_ID, () => setup.EntranceBarracks.observeIncident()]
        ];

        try {
            for (const [name, locationId, action] of actions) {
                prepare(locationId);
                assert.doesNotThrow(action, `${name} failed`);
            }
        } finally {
            setup.ContextEvents.scheduleCheck = originalScheduleCheck;
            if (originalBodyAppendChild === undefined) delete context.document.body.appendChild;
            else context.document.body.appendChild = originalBodyAppendChild;
        }
    });
    testAt(96, "conversation extensions are registered by feature modules instead of hard-coded in the world dispatcher", () => {
        const expected = [
            "assemblyRecruitment",
            "skillMentor",
            "insectKeeperDisclosure",
            "work",
            "centralSquareRecruitment",
            "myceliumFence",
            "upperDistrictInvitation",
            "drugTrade",
            "council-advanced-investigation",
            "living-stories-memory",
            "socialAftermath",
            "injured-worker-debt"
        ];
        const providers = setup.ConversationProviders.list();
        const ids = providers.map(provider => provider.id);
        assert.equal(new Set(ids).size, ids.length, "Conversation provider ids must be unique");
        // New feature modules may register additional providers; the original
        // contract requires that every foundational provider still exists.
        for (const required of expected) assert(ids.includes(required), `Missing provider: ${required}`);
        assert(providers.every(provider => typeof provider.priority === "number"));

        const worldSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/11-world-conversation-ui.js"), "utf8");
        for (const forbidden of [
            "recruitmentConversationActions",
            "resolveRecruitmentConversation",
            "fenceConversationActions",
            "resolveFenceConversation",
            "conversationDisclosure",
            "trustedKeeperDisclosure",
            "resolveConversationAction",
            "centralSquareRecruitment:",
            "myceliumFence:",
            "assemblyHouse:",
            "mentor:"
        ]) {
            assert(!worldSource.includes(forbidden), `World conversation dispatcher still knows feature-specific hook: ${forbidden}`);
        }
        for (const genericCall of ["ConversationProviders.initialResult", "ConversationProviders.openingAddons", "ConversationProviders.decorateResult", "ConversationProviders.actionGroups", "ConversationProviders.mode", "ConversationProviders.resolveAction"]) {
            assert(worldSource.includes(genericCall), `World dispatcher is missing generic provider hook: ${genericCall}`);
        }
    });
    testAt(97, "French, Spanish and Hungarian translations contain no copied English prose blocks", () => {
        const en = setup.translations.en;
        const sharedWords = new Set([
            "Beige", "Mentor", "Supervisor", "Neutral", "torso", "Torso", "Voilard"
        ]);
        const placeholderOnly = value => {
            const residue = String(value).replace(/\{[^}]+\}/g, "").trim();
            return !/[A-Za-z]{3}/.test(residue) || residue === "XP";
        };
        for (const language of ["es", "hu"]) {
            const copied = [];
            for (const [key, value] of Object.entries(setup.translations[language])) {
                if (typeof value !== "string" || value !== en[key]) continue;
                if (sharedWords.has(value) || placeholderOnly(value)) continue;
                // Creatures of the novels keep their French proper names (Verriers, Voilards…).
                if (/^encyclopedia\.creature\.[a-z_]+\.name$/.test(key)) continue;
                // The exact minute abbreviation is valid Spanish, not copied prose.
                if (language === "es" && key === "bastion.map.textNavigation.duration" && value === "{minutes} min") continue;
                if (!/[A-Za-z]{4}/.test(value)) continue;
                copied.push(`${key} = ${value}`);
            }
            assert.deepEqual(copied, [], `${language} still contains copied English prose`);
        }
        const copiedFrenchProse = [];
        for (const [key, value] of Object.entries(setup.translations.fr)) {
            if (typeof value !== "string" || value !== en[key]) continue;
            const residue = value.replace(/\{[^}]+\}/g, " ").replace(/\bXP\b/g, " ").trim();
            const words = residue.match(/[A-Za-zÀ-ÿ]{3,}/g) || [];
            if (residue.length >= 20 && words.length >= 3) copiedFrenchProse.push(`${key} = ${value}`);
        }
        assert.deepEqual(copiedFrenchProse, [], "fr still contains copied English prose blocks");
    });
    testAt(98, "all gameplay randomness uses the seeded RNG service", () => {
        const violations = [];
        for (const file of walk(JAVASCRIPT, ".js")) {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            const text = fs.readFileSync(file, "utf8");
            if (/\bMath\.random\s*\(/.test(text)) violations.push(relative);
        }
        assert.deepEqual(violations, []);
        reset();
        const first = setup.RNG.next("repeatable");
        reset();
        const second = setup.RNG.next("repeatable");
        assert.equal(first, second);
    });
    testAt(99, "every district uses the shared presentation components", () => {
        const passageText = sourceText(PASSAGES, ".twee");
        const jsText = sourceText(JAVASCRIPT, ".js");
        for (const className of ["district-shell", "district-intro", "district-panel", "district-actions", "district-result", "district-roster", "district-warning"]) {
            assert((passageText + jsText).includes(className), `Shared class is unused: ${className}`);
        }
        const sharedCss = fs.readFileSync(path.join(STYLES, "40-world/05-district-components.css"), "utf8");
        for (const className of ["district-shell", "district-intro", "district-panel", "district-actions", "district-result", "district-roster", "district-warning"]) {
            assert(sharedCss.includes(`.${className}`), `Shared CSS class is missing: ${className}`);
        }
    });
    testAt(100, "seeded RNG streams, daily rolls and persistent values are reproducible after reload", () => {
        const state = { version: 1, seed: "regression-seed", counters: {}, persistent: {} };
        reset({ rngState: setup.Utils.deepClone(state) });
        const first = [setup.RNG.next("alpha"), setup.RNG.next("alpha"), setup.RNG.next("beta")];
        const daily = setup.RNG.dailyInt(1, 1000, "daily-regression", 7);
        let produced = 0;
        const persisted = setup.RNG.persistent("stable-offer", () => { produced += 1; return { value: 42 }; });
        assert.equal(setup.RNG.persistent("stable-offer", () => { produced += 1; return { value: 99 }; }).value, 42);
        assert.equal(produced, 1);
        assert.equal(persisted.value, 42);

        State.variables = baseVariables(setup, { rngState: setup.Utils.deepClone(state) });
        const second = [setup.RNG.next("alpha"), setup.RNG.next("alpha"), setup.RNG.next("beta")];
        assert.deepEqual(second, first);
        assert.equal(setup.RNG.dailyInt(1, 1000, "daily-regression", 7), daily);
    });
    testAt(101, "world travel follows Bastion topology and records the route", () => {
        reset({ day: 2, hour: 23, minute: 50, locationId: 4, bastionMapSeen: false });
        const before = setup.WorldState.absoluteMinute();
        setup.World.travel(4);
        assert.equal(setup.WorldState.absoluteMinute(), before, "Staying in the same district must be free");
        let travel = setup.WorldState.travelContext();
        assert.equal(travel.changed, false);
        assert.equal(travel.fromId, 4);
        assert.equal(travel.toId, 4);

        setup.World.travel(5);
        assert.equal(setup.WorldState.absoluteMinute(), before + 15);
        assert.deepEqual({ ...setup.WorldState.clock() }, { day: 3, hour: 0, minute: 5 });
        assert.equal(setup.WorldState.locationId(), 5);
        travel = setup.WorldState.travelContext();
        assert.equal(travel.changed, true);
        assert.equal(travel.fromId, 4);
        assert.equal(travel.toId, 5);
        assert.equal(setup.World.travelMinutes(4, 5), 15, "Neighbouring districts remain a short walk");
        assert(setup.World.travelMinutes(6, 13) > 15, "Cross-Bastion travel must take materially longer than moving next door");
    });
    testAt(102, "initial tasks are idempotent and completion stores an exact timestamp", () => {
        reset({ day: 4, hour: 9, minute: 17, bastionMapSeen: false, tasks: [] });
        setup.Tasks.ensureInitialTask();
        setup.Tasks.ensureInitialTask();
        const tasks = setup.WorldState.tasks();
        assert.equal(tasks.filter(task => task.id === "reportInfirmary").length, 1);
        setup.Tasks.complete("reportInfirmary");
        const task = tasks.find(entry => entry.id === "reportInfirmary");
        assert.equal(task.status, "completed");
        assert.deepEqual({ ...task.completed }, { day: 4, hour: 9, minute: 17 });
        setup.Tasks.complete("reportInfirmary");
        assert.deepEqual({ ...task.completed }, { day: 4, hour: 9, minute: 17 }, "Completing twice must not rewrite history");
    });
    testAt(103, "survival consumption conserves supplies and clamps needs to valid bounds", () => {
        reset({ hunger: 4, thirst: 93, foodRations: 1, rondePortions: 1, waterFlasks: 1 });
        const originalPoison = setup.Survival.maybeFoodPoisoning;
        setup.Survival.maybeFoodPoisoning = () => false;
        try {
            assert.equal(setup.Survival.consumeRation(), true);
            assert.equal(setup.Economy.supply("foodRations"), 0);
            assert(setup.PlayerState.hunger() >= 0 && setup.PlayerState.hunger() <= 1, "Food must clamp hunger before the short consumption time-step is applied");
            assert(setup.PlayerState.thirst() <= 100);
            assert.equal(setup.Survival.drinkFlask(), true);
            assert.equal(setup.Economy.supply("waterFlasks"), 0);
            assert(setup.PlayerState.thirst() >= 0 && setup.PlayerState.thirst() <= 100);
            assert.equal(setup.Survival.consumeRation(), false, "Empty supplies cannot be consumed twice");
            setup.PlayerState.setHunger(2);
            assert.equal(setup.Survival.consumeRondePortion(), true);
            assert(setup.PlayerState.hunger() >= 0 && setup.PlayerState.hunger() <= 1);
        } finally {
            setup.Survival.maybeFoodPoisoning = originalPoison;
        }
    });
    testAt(103.1, "survival sidebar renders illness safely after food poisoning and respects expedition pause", () => {
        reset({ hunger: 20, thirst: 20, fatigue: 10, stress: 5, health: 100 });
        setup.Survival.startIllness("foodPoisoning", { severity: 20, remainingSleeps: 2, source: "ration" });

        const visible = context.document.createElement("div");
        assert.doesNotThrow(() => setup.Survival.renderSidebar(visible), "an active illness must never make <<gameui>> throw");
        const visibleText = flattenDom(visible).map(node => node.textContent || "").join(" ");
        assert(visibleText.includes(setup.t("survival.illness.sidebarLabel")), "the illness warning should be visible outside expeditions");

        setup.Survival.ensure({ skipRecovery: true }).expeditionNeedsPaused = true;
        const paused = context.document.createElement("div");
        assert.doesNotThrow(() => setup.Survival.renderSidebar(paused), "expedition-paused needs must still render the sidebar safely");
        const pausedText = flattenDom(paused).map(node => node.textContent || "").join(" ");
        assert(!pausedText.includes(setup.t("survival.illness.sidebarLabel")), "expedition pause should continue hiding the illness warning");
    });

    testAt(104, "long actions stop on the first fifteen-minute slice after a critical survival state", () => {
        reset({ day: 1, hour: 8, minute: 0, bastionMapSeen: false });
        setup.WorldTimeHooks.register("regression-critical-collapse", () => {
            setup.Survival.ensure({ skipRecovery: true }).pendingCollapse = "regression-critical";
        }, 1000);
        try {
            const result = setup.GameTime.advance(90, { source: "regression" });
            assert.equal(result.elapsedMinutes, 15);
            assert.equal(result.interrupted, true);
            assert.equal(setup.WorldState.currentHour(), 8);
            assert.equal(setup.WorldState.currentMinute(), 15);
        } finally {
            setup.WorldTimeHooks.unregister("regression-critical-collapse");
            setup.Survival.ensure({ skipRecovery: true }).pendingCollapse = null;
        }
    });
    testAt(105, "equipped carrying gear cannot be removed when that would overload the inventory", () => {
        reset({ inventory: ["backpack", ...Array.from({ length: 17 }, (_, index) => `load-${index}`)], equipment: {} });
        assert.equal(setup.Inventory.equip("backpack"), true);
        assert.equal(setup.Inventory.capacity(), 18);
        assert.equal(setup.Inventory.count(), 18);
        assert.equal(setup.Inventory.canUnequip("back" , { silent: true }), false);
        assert.equal(setup.Inventory.removeAt(0, { silent: true }), null, "The equipped backpack itself must be protected");
        for (let index = 0; index < 8; index += 1) setup.Inventory.removeAt(1, { silent: true });
        assert.equal(setup.Inventory.count(), 10);
        assert.equal(setup.Inventory.unequip("back"), true);
        assert.equal(setup.Inventory.capacity(), 10);
    });
    testAt(106, "full-inventory rewards queue at their source and can only be claimed there once space exists", () => {
        reset({ inventory: Array.from({ length: 10 }, (_, index) => `full-${index}`), equipment: {} });
        const outcome = setup.Inventory.grantReward("toolRoll", { locationKey: "workshops", source: "regression", silent: true });
        assert.equal(outcome.added, false);
        assert.equal(outcome.queued, true);
        assert.equal(setup.Inventory.pendingAt("workshops").length, 1);
        setup.Inventory.removeAt(0, { silent: true });
        assert.equal(setup.Inventory.claimPendingReward(outcome.reward.id, "central"), false);
        assert.equal(setup.Inventory.claimPendingReward(outcome.reward.id, "workshops"), true);
        assert(setup.Economy.inventory().includes("toolRoll"));
        assert.equal(setup.Inventory.pendingAt("workshops").length, 0);
    });
    testAt(107, "housing assignment updates residency and completes the infirmary task without requiring a roommate", () => {
        reset({ day: 2, hour: 14, minute: 0, tasks: [], bastionMapSeen: false });
        setup.Tasks.ensureInitialTask();
        const originalRoommate = setup.Housing.roommate;
        const originalPopulation = setup.Housing.population;
        setup.Housing.roommate = () => null;
        setup.Housing.population = () => [];
        try {
            setup.Housing.assign("private");
            const housing = setup.Housing.ensure();
            assert.equal(housing.assigned, true);
            assert.equal(housing.type, "private");
            assert.equal(housing.locationId, 10);
            assert.equal(setup.WorldState.housingStatus(), "private");
            assert.equal(setup.WorldState.bastionStatus(), "provisionalResident");
            assert.equal(setup.WorldState.tasks().find(task => task.id === "reportInfirmary").status, "completed");
        } finally {
            setup.Housing.roommate = originalRoommate;
            setup.Housing.population = originalPopulation;
        }
    });
    testAt(108, "finishing the infirmary housing choice keeps the completion screen and suppresses emergency auto-prompts", () => {
        reset({
            day: 2, hour: 14, minute: 0, locationId: 3, location: "infirmary",
            bastionMapSeen: true, infirmaryAssessmentComplete: false, infirmaryStage: "housingChoice",
            housing: "none", tasks: []
        });
        setup.Tasks.ensureInitialTask();
        const originalRoommate = setup.Housing.roommate;
        const originalPopulation = setup.Housing.population;
        setup.Housing.roommate = () => null;
        setup.Housing.population = () => [];
        try {
            setup.Housing.assign("private");
            assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete", "housing selection must lead to the explicit completion screen");
            assert.equal(setup.WorldState.boolean("infirmaryAssessmentComplete", false), true);
            assert.equal(setup.WorldState.hasSeenMap(), true);

            setup.InfirmaryAdmission.ensure();
            assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete", "Infirmary.ensure must not skip the completion screen");

            const district = setup.InfirmaryDistrict.ensure();
            assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete", "district state maintenance must not skip the completion screen");
            district.incidentScheduled = true;
            district.incidentId = Object.keys(setup.InfirmaryDistrict.INCIDENTS)[0];
            district.incidentStartMinute = 0;
            district.incidentEndMinute = 24 * 60;
            district.incidentStatus = "active";
            district.incidentResolved = false;
            district.incidentOutcomeApplied = false;
            district.incidentPromptedDay = 0;
            assert.equal(setup.InfirmaryDistrict.maybePromptIncident(district), false, "a ward emergency must never auto-open over the prologue completion screen");
            assert.equal(district.incidentPromptedDay, 0);
        } finally {
            setup.Housing.roommate = originalRoommate;
            setup.Housing.population = originalPopulation;
        }
    });
    testAt(109, "housing storage transfers items and supplies without duplication or loss", () => {
        reset({ inventory: ["toolRoll"], foodRations: 2, playerHousing: null });
        const housing = setup.Housing.ensure();
        housing.assigned = true;
        housing.type = "private";
        housing.locationId = 10;
        housing.expansionType = "private";
        housing.levels.storage = 1;
        const originalOpenStorage = setup.Housing.openStorage;
        setup.Housing.openStorage = () => {};
        try {
            assert.equal(setup.Housing.moveInventoryItem(0, "stored"), true);
            assert.equal(setup.Economy.inventory().length, 0);
            assert.deepEqual(Array.from(housing.storedItems), ["toolRoll"]);
            assert.equal(setup.Housing.moveSupplyToStorage("foodRations", "stored"), true);
            assert.equal(setup.Economy.supply("foodRations"), 1);
            assert.equal(housing.storedSupplies.foodRations, 1);
            assert.equal(setup.Housing.retrieveStoredItem(0, "stored"), true);
            assert(setup.Economy.inventory().includes("toolRoll"));
            assert.equal(setup.Housing.retrieveStoredSupply("foodRations", "stored"), true);
            assert.equal(setup.Economy.supply("foodRations"), 2);
            assert.equal(housing.storedSupplies.foodRations, 0);
        } finally {
            setup.Housing.openStorage = originalOpenStorage;
        }
    });
    testAt(110, "hidden housing tokens remain conserved across deposits and withdrawals", () => {
        reset({ money: 37, playerHousing: null });
        const housing = setup.Housing.ensure();
        housing.assigned = true;
        housing.levels.hideout = 1;
        const originalOpenStorage = setup.Housing.openStorage;
        setup.Housing.openStorage = () => {};
        try {
            assert.equal(setup.Housing.depositHiddenTokens(12), true);
            assert.equal(setup.Economy.tokens(), 25);
            assert.equal(housing.hiddenTokens, 12);
            assert.equal(setup.Housing.withdrawHiddenTokens(5), true);
            assert.equal(setup.Economy.tokens(), 30);
            assert.equal(housing.hiddenTokens, 7);
            assert.equal(setup.Economy.tokens() + housing.hiddenTokens, 37);
        } finally {
            setup.Housing.openStorage = originalOpenStorage;
        }
    });
    testAt(145, "infirmary incidents never resolve retroactively from the admission and housing sequence", () => {
        reset({
            day: 1, hour: 16, minute: 45, locationId: 3, location: "infirmary",
            bastionMapSeen: false, infirmaryAssessmentComplete: false, infirmaryStage: "housingChoice",
            housing: "none", tasks: [], playerHousing: null
        });
        setup.Tasks.ensureInitialTask();
        const originalRoommate = setup.Housing.roommate;
        const originalPopulation = setup.Housing.population;
        setup.Housing.roommate = () => null;
        setup.Housing.population = () => [];
        try {
            const beforeHousing = setup.InfirmaryDistrict.ensure();
            assert.equal(beforeHousing.dailyDay, 1);
            assert.equal(beforeHousing.incidentScheduled, false, "admission must not schedule a district emergency");
            assert.equal(beforeHousing.lastResult, null);

            setup.Housing.assign("private");
            const housing = setup.Housing.ensure();
            assert.equal(housing.assignedAt.day, 1);
            assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete");

            /* Seed the exact legacy v0.1.52 failure: day-one fever already expired
               unseen while the player was still completing admission. */
            const legacy = setup.InfirmaryDistrict.ensure();
            legacy.incidentScheduled = true;
            legacy.incidentId = "feverCluster";
            legacy.incidentStartMinute = 14 * 60 + 3;
            legacy.incidentEndMinute = 16 * 60 + 33;
            legacy.incidentStatus = "active";
            legacy.incidentResolved = false;
            legacy.incidentOutcomeApplied = false;
            legacy.incidentSeen = false;
            setup.InfirmaryDistrict.updateIncidentState(legacy);
            assert.equal(legacy.lastResult, null, "the completion screen must not resolve an unseen ward incident");

            /* A save made after v0.1.52 had already emitted the bad result must
               also self-heal when loaded on the housing-assignment day. */
            const expectedSupply = Math.abs(setup.Utils.stringHash("infirmary-supply:1")) % 3;
            const expectedPatients = 4 + (Math.abs(setup.Utils.stringHash("infirmary-patients:1")) % 13);
            legacy.incidentResolved = true;
            legacy.incidentOutcomeApplied = true;
            legacy.incidentStatus = "missed";
            legacy.supplyLevel = Math.max(0, expectedSupply - 1);
            legacy.patientsWaiting = expectedPatients + 5;
            legacy.incidentAftermathSupplyPenalty = 1;
            legacy.incidentAftermathPatientLoad = 5;
            legacy.incidentAftermathUntilDay = 2;
            legacy.lastResult = {
                key: "infirmary.district.result.incident.unattended.feverCluster",
                values: {},
                tone: "bad"
            };

            setup.WorldState.setMapSeen(true);
            setup.WorldState.set("infirmaryStage", "finished");
            const firstFreeVisit = setup.InfirmaryDistrict.ensure();
            assert.equal(firstFreeVisit.incidentScheduled, false, "the housing-assignment day must remain incident-free");
            assert.equal(firstFreeVisit.incidentId, null);
            assert.equal(firstFreeVisit.incidentStatus, "quiet");
            assert.equal(firstFreeVisit.lastResult, null, "entering the infirmary after getting housing must not show a missed emergency result");
            assert.equal(firstFreeVisit.supplyLevel, expectedSupply, "legacy admission-day incident supply damage must be rolled back");
            assert.equal(firstFreeVisit.patientsWaiting, expectedPatients, "legacy admission-day incident patient load must be rolled back");
            assert.equal(firstFreeVisit.incidentAftermathUntilDay, 0);

            /* Also cover a player who never revisits on day one and only loads
               the infirmary state on day two. */
            firstFreeVisit.dailyDay = 1;
            firstFreeVisit.incidentScheduled = true;
            firstFreeVisit.incidentId = "feverCluster";
            firstFreeVisit.incidentStartMinute = 14 * 60 + 3;
            firstFreeVisit.incidentEndMinute = 16 * 60 + 33;
            firstFreeVisit.incidentStatus = "missed";
            firstFreeVisit.incidentResolved = true;
            firstFreeVisit.incidentOutcomeApplied = true;
            firstFreeVisit.incidentSeen = false;
            firstFreeVisit.incidentAftermathSupplyPenalty = 1;
            firstFreeVisit.incidentAftermathPatientLoad = 5;
            firstFreeVisit.incidentAftermathUntilDay = 2;
            firstFreeVisit.lastResult = {
                key: "infirmary.district.result.incident.unattended.feverCluster",
                values: {},
                tone: "bad"
            };

            setup.WorldState.setClock(2, 14, 30);
            const nextDay = setup.InfirmaryDistrict.ensure();
            assert.notEqual(nextDay.lastResult && nextDay.lastResult.key, "infirmary.district.result.incident.unattended.feverCluster");
            assert.equal(nextDay.incidentAftermathSupplyPenalty, 0);
            assert.equal(nextDay.incidentAftermathPatientLoad, 0);
            assert.equal(nextDay.incidentScheduled, true, "normal ward incidents must resume on the next day");
            assert.equal(nextDay.incidentId, "acidBurn");
            assert.equal(setup.InfirmaryDistrict.incidentActive(nextDay), true);
        } finally {
            setup.Housing.roommate = originalRoommate;
            setup.Housing.population = originalPopulation;
        }
    });
    testAt(146, "infirmary emergencies are actionable only for infirmary employees", () => {
        reset({
            day: 3, hour: 14, minute: 30, locationId: 3, location: "infirmary",
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10, assignedAt: { day: 1, hour: 16, minute: 0 } },
            npcPopulation: []
        });
        const state = setup.InfirmaryDistrict.ensure();
        const seedActiveIncident = () => {
            state.incidentScheduled = true;
            state.incidentId = "feverCluster";
            state.incidentStartMinute = 0;
            state.incidentEndMinute = 24 * 60;
            state.incidentStatus = "active";
            state.incidentResolved = false;
            state.incidentOutcomeApplied = false;
            state.incidentSeen = false;
            state.incidentPromptedDay = 0;
            state.lastResult = null;
        };

        state.activeCareer = null;
        state.careCareer.grade = -1;
        state.pharmacyCareer.grade = -1;
        seedActiveIncident();
        assert.equal(setup.InfirmaryDistrict.canHandleIncidents(state), false);
        assert.equal(setup.InfirmaryDistrict.maybePromptIncident(state), false, "visitors must never receive the emergency prompt");
        assert.equal(state.incidentPromptedDay, 0);
        assert.equal(setup.InfirmaryDistrict.openIncident(), false, "visitors must not open the emergency decision modal");
        assert.equal(setup.InfirmaryDistrict.ignoreIncident(), false);
        assert.equal(setup.InfirmaryDistrict.exploitIncident(), false);
        assert.equal(setup.InfirmaryDistrict.resolveIncident("feverCluster", "isolate"), false);

        setup.InfirmaryDistrict.applyUnattendedIncident(state, { status: "missed" });
        assert.equal(state.lastResult, null, "a visitor must not receive a missed-career-emergency result");
        assert.equal(state.incidentOutcomeApplied, true, "the ward emergency still evolves in the world without the player");

        seedActiveIncident();
        state.activeCareer = "care";
        state.careCareer.grade = 0;
        assert.equal(setup.InfirmaryDistrict.canHandleIncidents(state), true);
        const originalOpen = setup.GameModal.open;
        let opened = 0;
        setup.GameModal.open = () => { opened += 1; };
        try {
            assert.equal(setup.InfirmaryDistrict.openIncident(), true, "an infirmary employee must be able to take charge of the emergency");
            assert.equal(opened, 1);
        } finally {
            setup.GameModal.open = originalOpen;
        }
    });


    testAt(147, "sleep suppresses fatigue-only collapse risk while leaving other critical needs active", () => {
        reset({ health: 100, hunger: 0, thirst: 0, fatigue: 100 });
        const state = setup.Survival.ensure();
        state.sleeping = true;
        assert.equal(setup.Survival.collapseRisk(), null, "a character already asleep must not collapse again from fatigue alone");

        setup.PlayerState.setThirst(100);
        const thirsty = setup.Survival.collapseRisk();
        assert(thirsty);
        assert.equal(thirsty.reason, "thirst", "sleep must not protect against dehydration or other critical conditions");

        setup.PlayerState.setThirst(0);
        state.sleeping = false;
        const awake = setup.Survival.collapseRisk();
        assert(awake);
        assert.equal(awake.reason, "fatigue");
    });


    testAt(147.25, "first infirmary rescue grants 72 hours while subsequent charges remain independent", () => {
        reset({ day: 2, hour: 8, minute: 0, money: 100, health: 100, hunger: 0, thirst: 0, fatigue: 0 });
        const first = setup.Survival.chargeRescueDebt(1);
        assert.equal(first.amount, 10);
        assert.equal(first.lastCharge, 10);
        const firstDeadline = first.deadlineMinute;
        assert.equal(firstDeadline - setup.Survival.absoluteMinute(), 72 * 60);

        assert.equal(setup.Survival.payMedicalDebt(5), 5);
        assert.equal(setup.Survival.medicalDebt().amount, 5);
        assert.equal(setup.Economy.tokens(), 95);

        setAbsoluteMinute(setup.Survival.absoluteMinute() + 60);
        const second = setup.Survival.chargeRescueDebt(2);
        assert.equal(second.amount, 20);
        assert.equal(second.lastCharge, 15);
        assert.equal(second.deadlineMinute, setup.Survival.absoluteMinute() + 48 * 60, "new rescue keeps its own earlier due date");
        assert.equal(second.invoices[1].deadlineMinute, firstDeadline, "the first rescue remains due after three days");
    });

    testAt(147.5, "unpaid infirmary debt expels the player when its deadline is reached", () => {
        reset({ day: 3, hour: 12, minute: 0, money: 0, health: 100, hunger: 0, thirst: 0, fatigue: 0 });
        const debt = setup.Survival.chargeRescueDebt(1);
        assert.equal(setup.Survival.resolveMedicalDebtDeadline(), false);
        setAbsoluteMinute(debt.deadlineMinute);
        assert.equal(setup.Survival.resolveMedicalDebtDeadline(), true);
        const state = setup.Survival.ensure({ skipRecovery: true });
        assert.equal(state.expelled, true);
        assert.equal(state.dead, false);
        assert.equal(runtime.engineCalls.at(-1)?.title, "BastionExpelled");
    });

    testAt(150, "long-action warnings project collapse risk and treat sleep differently from wakeful activity", () => {
        reset({ health: 100, hunger: 10, thirst: 78, fatigue: 94, character: setup.CharacterCreation.newCharacter() });
        const sleepRisk = setup.Survival.activityRiskAssessment(480, {
            intensity: "sedentary",
            heat: "normal",
            passiveOnly: true,
            sleeping: true
        });
        assert(sleepRisk.reasons.includes("thirst"), "eight hours of sleep must warn when passive thirst will enter collapse territory");
        assert(!sleepRisk.reasons.includes("fatigue"), "real sleep must not warn about fatigue because sleeping suppresses fatigue collapse risk");
        assert(sleepRisk.projected.thirst >= 87);

        reset({ health: 100, hunger: 30, thirst: 50, fatigue: 72, character: setup.CharacterCreation.newCharacter() });
        const workRisk = setup.Survival.activityRiskAssessment(300, {
            intensity: "heavy",
            heat: "warm",
            skills: ["strength", "endurance"]
        });
        assert(workRisk.reasons.includes("fatigue") || workRisk.reasons.includes("thirst"), "a long heavy shift must warn when its projected costs enter collapse territory");

        reset({ health: 100, hunger: 5, thirst: 5, fatigue: 5, character: setup.CharacterCreation.newCharacter() });
        assert.equal(setup.Survival.needsActivityWarning(60, { intensity: "sedentary", heat: "normal" }).length, 0, "safe short activities must not generate nuisance warnings");
    });

    testAt(151, "player-facing sleep reading and training requests all pass through the shared risky-activity confirmation", () => {
        reset({ health: 100, hunger: 0, thirst: 0, fatigue: 0, money: 50, character: setup.CharacterCreation.newCharacter() });
        const originalConfirm = setup.Survival.confirmRiskyActivity;
        const originalRest = setup.Housing.rest;
        const originalRead = setup.Learning.readOwnedBook;
        const originalTrain = setup.Learning.train;
        const calls = [];
        let restRuns = 0;
        let readRuns = 0;
        let trainRuns = 0;
        setup.Survival.confirmRiskyActivity = (minutes, options) => {
            calls.push({ minutes, options });
            return true;
        };
        setup.Housing.rest = () => { restRuns += 1; };
        setup.Learning.readOwnedBook = () => { readRuns += 1; return true; };
        setup.Learning.train = () => { trainRuns += 1; return true; };
        try {
            assert.equal(setup.Housing.requestRest(8), true);
            assert.equal(setup.Learning.requestReadOwnedBook("mycology3", 120), true);
            assert.equal(setup.Learning.requestTraining("combat"), true);
            assert.equal(restRuns, 0, "sleep must wait for confirmation before advancing time");
            assert.equal(readRuns, 0, "reading must wait for confirmation before advancing time");
            assert.equal(trainRuns, 0, "training must wait for confirmation or charging the fee");
            assert.equal(calls.length, 3);
            assert.equal(calls[0].minutes, 480);
            assert.equal(calls[0].options.sleeping, true);
            assert.equal(calls[1].minutes, 120);
            assert.equal(calls[2].minutes, setup.Learning.TRAINING_MINUTES);
        } finally {
            setup.Survival.confirmRiskyActivity = originalConfirm;
            setup.Housing.rest = originalRest;
            setup.Learning.readOwnedBook = originalRead;
            setup.Learning.train = originalTrain;
        }
    });

    testAt(147.5, "sleep prevents fatigue deprivation damage while hunger and thirst remain dangerous", () => {
        reset({ health: 100, hunger: 20, thirst: 20, fatigue: 100 });
        const state = setup.Survival.ensure({ skipRecovery: true });
        state.sleeping = true;
        state.expeditionNeedsPaused = false;
        const originalSchedule = setup.Survival.scheduleCriticalCheck;
        setup.Survival.scheduleCriticalCheck = () => {};
        try {
            setup.Survival.onTimeStep(60);
            assert.equal(setup.PlayerState.health(), 100, "fatigue alone must not damage health while actually sleeping");

            setup.PlayerState.setHealth(100);
            setup.PlayerState.setThirst(100);
            setup.Survival.onTimeStep(60);
            assert(setup.PlayerState.health() < 100, "sleep must not protect against critical thirst deprivation");
        } finally {
            setup.Survival.scheduleCriticalCheck = originalSchedule;
            state.sleeping = false;
        }
    });

    testAt(110.25, "housing material shops render every source and purchases conserve tokens, stock and materials", () => {
        reset({
            day: 6, hour: 11, minute: 0, locationId: 10,
            bastionMapSeen: true, infirmaryAssessmentComplete: true,
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 },
            money: 1000
        });
        const locationIds = { market: 4, workshops: 8, expedition: 2, black: 10 };
        for (const [source, locationId] of Object.entries(locationIds)) {
            assert.equal(setup.Housing.materialSourceLocationId(source), locationId);
            const material = Object.entries(setup.Housing.MATERIALS).find(([, definition]) => definition.sources.includes(source));
            assert(material, `No housing material is sold by ${source}`);
            const container = context.document.createElement("div");
            assert.doesNotThrow(() => setup.Housing.renderMaterialShop(container, source));
            const nodes = flattenDom(container);
            assert(nodes.some(node => String(node.className || "").includes("housing-material-card")), `${source} shop must render material cards`);
        }

        const [id] = Object.entries(setup.Housing.MATERIALS).find(([, definition]) => definition.sources.includes("market"));
        const stock = setup.Housing.sourceStock("market");
        stock[id] = 2;
        const beforeTokens = setup.Economy.tokens();
        const beforeOwned = setup.Housing.materialCount(id);
        const price = setup.Housing.materialPrice(id, "market");
        const originalOpen = setup.Housing.openMaterialShop;
        setup.Housing.openMaterialShop = () => true;
        try {
            assert.equal(setup.Housing.buyMaterial(id, "market"), true);
        } finally {
            setup.Housing.openMaterialShop = originalOpen;
        }
        assert.equal(setup.Economy.tokens(), beforeTokens - price);
        assert.equal(setup.Housing.materialCount(id), beforeOwned + 1);
        assert.equal(stock[id], 1);
    });

    testAt(110.35, "housing five-hour work survives the survival warning flow and applies time, materials and progress", () => {
        reset({
            day: 6, hour: 12, minute: 0, locationId: 10,
            bastionMapSeen: true, infirmaryAssessmentComplete: true,
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "private", locationId: 10 }
        });
        State.passage = "BastionHome";
        const housing = setup.Housing.ensure();
        housing.levels.kitchen = 1;
        housing.durability.kitchen = 68;
        housing.materials.metalPlates = 3;

        const originalConfirm = setup.Survival.confirmRiskyActivity;
        const originalResolve = setup.InteractionResolution.resolve;
        const originalOpenPanel = setup.Housing.openPanel;
        const originalInjury = setup.Survival.maybeWorkInjury;
        let pending = null;
        let panelRefreshes = 0;
        setup.Survival.confirmRiskyActivity = (_minutes, _options, continueAction) => {
            pending = continueAction;
            return true;
        };
        setup.InteractionResolution.resolve = (person, options) => {
            if (options && ["homeMaintenance", "homeConstruction"].includes(options.action)) {
                return { outcome: "success", success: true };
            }
            return originalResolve(person, options);
        };
        setup.Survival.maybeWorkInjury = () => null;
        setup.Housing.openPanel = () => { panelRefreshes += 1; return true; };
        try {
            const beforeMaintenanceMinutes = setup.WorldState.absoluteMinute();
            assert.equal(setup.Housing.requestMaintenance("kitchen", 5), true);
            assert.equal(typeof pending, "function", "the survival warning must own the pending housing action");
            assert.equal(setup.Housing.materialCount("metalPlates"), 3, "materials must not be consumed before the player confirms the warning");
            assert.equal(setup.WorldState.absoluteMinute(), beforeMaintenanceMinutes, "time must not advance before warning confirmation");
            assert.equal(housing.durability.kitchen, 68, "condition must not change before warning confirmation");
            assert.equal(panelRefreshes, 0, "the housing panel must not overwrite the survival warning modal");

            const continueMaintenance = pending;
            pending = null;
            continueMaintenance();
            assert.equal(setup.WorldState.absoluteMinute() - beforeMaintenanceMinutes, 300, "a confirmed five-hour maintenance session must advance five game hours");
            assert.equal(setup.Housing.materialCount("metalPlates"), 2, "kitchen maintenance must consume one metal plate");
            assert(housing.durability.kitchen > 68, "successful kitchen maintenance must improve its condition");
            assert.equal(housing.lastResult.values.before, 68);
            assert.equal(housing.lastResult.values.after, Math.round(housing.durability.kitchen));
            assert.equal(panelRefreshes, 1, "the housing panel must refresh only after the confirmed work is applied");

            /* Construction uses the same warning path. Materials are reserved
               when the project starts; the work session then advances time and
               persistent project progress. */
            housing.levels.kitchen = 0;
            housing.projects = {};
            housing.materials.planks = 3;
            housing.materials.metalPlates = 1;
            housing.materials.nails = 8;
            assert.equal(setup.Housing.startProject("kitchen:1"), true);
            assert.equal(setup.Housing.materialCount("metalPlates"), 0, "project materials must be reserved at project start");
            const beforeProjectMinutes = setup.WorldState.absoluteMinute();
            const beforeProjectProgress = housing.projects["kitchen:1"].progress;
            assert.equal(setup.Housing.requestProjectWork("kitchen:1", 5), true);
            assert.equal(typeof pending, "function");
            assert.equal(housing.projects["kitchen:1"].progress, beforeProjectProgress, "project progress must wait for warning confirmation");
            const continueProject = pending;
            pending = null;
            continueProject();
            assert.equal(setup.WorldState.absoluteMinute() - beforeProjectMinutes, 300, "confirmed construction must advance five game hours");
            assert(housing.projects["kitchen:1"].progress > beforeProjectProgress, "confirmed construction must persist project progress");
            assert.equal(panelRefreshes, 2);
        } finally {
            setup.Survival.confirmRiskyActivity = originalConfirm;
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.maybeWorkInjury = originalInjury;
            setup.Housing.openPanel = originalOpenPanel;
        }
    });

    testAt(110.36, "a disastrous five-hour housing maintenance session actually damages condition", () => {
        reset({
            day: 6, hour: 12, minute: 0, locationId: 10,
            bastionMapSeen: true, infirmaryAssessmentComplete: true,
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "private", locationId: 10 }
        });
        State.passage = "BastionHome";
        const housing = setup.Housing.ensure();
        housing.levels.kitchen = 1;
        housing.durability.kitchen = 68;
        housing.materials.metalPlates = 2;
        const originalResolve = setup.InteractionResolution.resolve;
        const originalInjury = setup.Survival.maybeWorkInjury;
        setup.InteractionResolution.resolve = (_person, options) => options && options.action === "homeMaintenance"
            ? { outcome: "disaster", success: false }
            : originalResolve(_person, options);
        setup.Survival.maybeWorkInjury = () => null;
        try {
            setup.Housing.maintain("kitchen", 5, true);
            assert(housing.durability.kitchen < 68, "a disaster result must not become a net improvement merely because the session lasted five hours");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.maybeWorkInjury = originalInjury;
        }
    });

    testAt(108.1, "official infirmary housing is weekly, the better shared room costs more, and the first week is free", () => {
        reset({ day: 2, hour: 14, minute: 0, money: 50, tasks: [], bastionMapSeen: true });
        setup.Tasks.ensureInitialTask();
        const originalRoommate = setup.Housing.roommate;
        const originalPopulation = setup.Housing.population;
        setup.Housing.roommate = () => null;
        setup.Housing.population = () => [];
        try {
            setup.Housing.assign("private");
            const housing = setup.Housing.ensure();
            assert.equal(setup.Housing.OFFICIAL_WEEKLY_RENT.shared > setup.Housing.OFFICIAL_WEEKLY_RENT.private, true);
            assert.equal(housing.billing.mode, "weekly");
            assert.equal(housing.billing.rate, 7);
            assert.equal(housing.billing.freeUntilDay, 8);
            assert.equal(housing.billing.nextDueDay, 9);
            assert.equal(setup.Economy.tokens(), 50, "the first official week must not be charged up front");
            setup.Housing.processBillingDay(housing, 9);
            assert.equal(setup.Economy.tokens(), 43, "the first weekly payment must be charged only after the free week");
            assert.equal(housing.billing.nextDueDay, 16);
        } finally {
            setup.Housing.roommate = originalRoommate;
            setup.Housing.population = originalPopulation;
        }
    });

    testAt(108.2, "a newcomer may refuse both infirmary rooms, finish admission homeless and keep the infirmary unlocked", () => {
        reset({
            day: 2, hour: 14, minute: 0, locationId: 3, money: 20, tasks: [],
            bastionMapSeen: true, infirmaryAssessmentComplete: false, infirmaryStage: "housingChoice", housing: "none"
        });
        setup.Tasks.ensureInitialTask();
        setup.Housing.declineOfficialHousing();
        const housing = setup.Housing.ensure();
        assert.equal(housing.assigned, false);
        assert.equal(housing.type, "none");
        assert.equal(setup.WorldState.housingStatus(), "none");
        assert.equal(setup.PlayerState.get("housingOfficialDeclined", false), true);
        assert.equal(setup.PlayerState.get("housingSearchNeeded", false), true);
        assert.equal(setup.WorldState.boolean("infirmaryAssessmentComplete", false), true);
        assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete");
        setup.InfirmaryAdmission.ensure();
        assert.equal(setup.WorldState.get("infirmaryStage", ""), "complete", "admission must not restart just because the player deliberately left without housing");
        assert.equal(setup.InfirmaryDistrict.available(), true, "the regular infirmary must remain available to an admitted homeless player");
        assert.equal(setup.WorldState.tasks().find(task => task.id === "reportInfirmary").status, "completed");
    });

    testAt(108.3, "lower-district hotels charge by the night and provide a materially better temporary room", () => {
        reset({
            day: 4, hour: 18, minute: 0, locationId: 10, money: 20,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "provisionalResident"
        });
        const state = setup.LowerDistrict.ensure();
        const definition = setup.LowerDistrict.LODGING_OFFERS.hotel;
        state.lodgingSearch = {
            day: 4,
            status: "pending",
            offer: {
                id: "hotel", actorId: null, createdDay: 4,
                type: definition.type, tenure: definition.tenure, billingMode: definition.billingMode,
                rate: definition.rate, periodDays: definition.periodDays, upfront: definition.upfront,
                condition: definition.condition, comfort: definition.comfort, privacy: definition.privacy,
                riskProfile: definition.riskProfile, serviceType: null, serviceMinutes: 0,
                levels: { ...definition.levels }
            }
        };
        assert.equal(setup.LowerDistrict.acceptLodgingOffer(), true);
        const housing = setup.Housing.ensure();
        assert.equal(housing.assigned, true);
        assert.equal(housing.type, "private");
        assert.equal(housing.tenure, "hotel");
        assert.equal(housing.billing.mode, "nightly");
        assert.equal(housing.billing.rate, 2);
        assert.equal(housing.billing.nextDueDay, 5);
        assert.equal(setup.Economy.tokens(), 18);
        assert((Number(housing.levels.bedding) || 0) >= 2, "the hotel must offer meaningfully better bedding than the ruined official private room");
    });

    testAt(108.4, "suspiciously cheap lower-district rooms expose the player to a dedicated racket event", () => {
        let eventDay = 1;
        for (; eventDay < 200; eventDay += 1) {
            if (setup.Utils.stringHash(`home-event:${eventDay}:private:cheapTrap`) % 100 < 16) break;
        }
        reset({
            day: eventDay, hour: 20, minute: 0, locationId: 10, money: 20,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "resident"
        });
        const definition = setup.LowerDistrict.LODGING_OFFERS.cheapRoom;
        assert.equal(definition.rate, 7);
        assert.equal(definition.condition, 55);
        assert.equal(definition.comfort, 45);
        assert.equal(definition.condition, 55, "the suspicious room should match the official shared room's basic condition");
        assert.equal(definition.comfort, 45, "the suspicious room should match the official shared room's comfort");
        const housing = setup.Housing.configureResidence({
            type: "private", tenure: "rented", source: "lowerDistrict", offerId: "cheapRoom",
            riskProfile: "cheapTrap", condition: definition.condition, comfort: definition.comfort,
            privacy: definition.privacy, levels: definition.levels,
            billing: { mode: "weekly", rate: definition.rate, periodDays: 7, nextDueDay: eventDay + 7 }
        });
        housing.lastHomeEventDay = 0;
        housing.homeEvent = null;
        // The first housing racket is now a persistent problem that begins
        // four days after the player's first lodging, not a random room roll.
        const caseState = setup.HousingRacket.ensure();
        assert.equal(caseState.firstHousingDay, eventDay);
        setup.WorldState.setClock(eventDay + 4, 20, 0);
        setup.Housing.maybeHomeEvent();
        assert(housing.homeEvent);
        assert.equal(housing.homeEvent.type, "racket");
        assert.equal(new Set(housing.homeEvent.actorIds).size, 3);
    });

    testAt(108.5, "service-for-room arrangements create a recurring obligation instead of a hidden token rent", () => {
        reset({
            day: 12, hour: 18, minute: 0, locationId: 10, money: 12,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "resident"
        });
        const housing = setup.Housing.configureResidence({
            type: "private", tenure: "service", source: "lowerDistrict", offerId: "serviceWork",
            riskProfile: "landlord", condition: 52, comfort: 44, privacy: 68,
            billing: { mode: "service", periodDays: 7, nextDueDay: 12, serviceType: "work", serviceMinutes: 120 }
        });
        setup.Housing.processBillingDay(housing, 12);
        assert.equal(housing.billing.serviceDue, true);
        housing.lastHomeEventDay = 0;
        housing.homeEvent = null;
        setup.Housing.maybeHomeEvent();
        assert.equal(housing.homeEvent.type, "service");
        const before = setup.Economy.tokens();
        setup.Housing.resolveHomeEvent("honor");
        assert.equal(housing.billing.serviceDue, false);
        assert.equal(setup.Economy.tokens(), before, "honouring a service contract must not secretly charge token rent");
        assert.equal(housing.homeEvent.resolved, true);
    });

    testAt(108.6, "a hotel remains temporary and lets the player keep searching for a longer-term room", () => {
        reset({
            day: 5, hour: 12, minute: 0, locationId: 10, money: 20,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "resident"
        });
        setup.Housing.configureResidence({
            type: "private", tenure: "hotel", source: "lowerDistrict", offerId: "hotel",
            riskProfile: "hotel", condition: 64, comfort: 60, privacy: 72,
            billing: { mode: "nightly", rate: 2, periodDays: 1, nextDueDay: 6 },
            levels: setup.LowerDistrict.LODGING_OFFERS.hotel.levels
        });
        const state = setup.LowerDistrict.ensure();
        state.lodgingSearch = { day: 4, status: "accepted", offer: null };
        const originalPick = setup.LowerDistrict.pickLodgingOfferId;
        const originalContact = setup.LowerDistrict.lodgingContact;
        setup.LowerDistrict.pickLodgingOfferId = () => "ordinaryRoom";
        setup.LowerDistrict.lodgingContact = () => null;
        try {
            const offer = setup.LowerDistrict.prepareLodgingOffer();
            assert(offer, "a hotel guest must still be allowed to ask for a permanent lodging lead");
            assert.equal(offer.id, "ordinaryRoom");
            assert.equal(setup.LowerDistrict.acceptLodgingOffer(), true);
            const housing = setup.Housing.ensure();
            assert.equal(housing.tenure, "rented");
            assert.equal(housing.offerId, "ordinaryRoom");
        } finally {
            setup.LowerDistrict.pickLodgingOfferId = originalPick;
            setup.LowerDistrict.lodgingContact = originalContact;
        }
    });

    testAt(108.65, "the upper-district hotel costs five tokens per night and creates a comfortable temporary home upstairs", () => {
        reset({
            day: 6, hour: 17, minute: 0, locationId: 13, money: 20,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "resident"
        });
        const state = setup.UpperDistrict.ensure();
        state.invitation.expiresAt = setup.UpperDistrict.absoluteMinute() + 1440;
        assert.equal(setup.UpperDistrict.HOTEL.rate, 5);
        assert.equal(setup.UpperDistrict.canUseHotel(), true);
        const before = setup.Economy.tokens();
        assert.equal(setup.UpperDistrict.rentHotelRoom(), true);
        const housing = setup.Housing.ensure();
        assert.equal(setup.Economy.tokens(), before - 5);
        assert.equal(housing.assigned, true);
        assert.equal(housing.tenure, "hotel");
        assert.equal(housing.source, "upperDistrict");
        assert.equal(housing.locationId, 13);
        assert.equal(housing.billing.mode, "nightly");
        assert.equal(housing.billing.rate, 5);
        assert.equal(housing.billing.nextDueDay, 7);
        assert(housing.condition > setup.LowerDistrict.LODGING_OFFERS.hotel.condition);
        assert(housing.comfort > setup.LowerDistrict.LODGING_OFFERS.hotel.comfort);
        state.invitation.expiresAt = 0;
        assert.equal(setup.UpperDistrict.hasInvitation(), false);
        assert.equal(setup.UpperDistrict.isHotelGuest(), true);
        assert.equal(setup.UpperDistrict.hasAccess(), true, "a paying upper-district hotel guest must not be locked out when the original invitation expires");
        assert.equal(setup.UpperDistrict.accessKey(), "hotel");
    });

    testAt(108.7, "lower-district lodging can be paid night by night with ordinary work instead of tokens", () => {
        reset({
            day: 7, hour: 17, minute: 0, locationId: 10, money: 9,
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "none", bastionStatus: "resident"
        });
        const definition = setup.LowerDistrict.LODGING_OFFERS.serviceNight;
        const state = setup.LowerDistrict.ensure();
        state.lodgingSearch = {
            day: 7,
            status: "pending",
            offer: {
                id: "serviceNight", actorId: null, createdDay: 7,
                type: definition.type, tenure: definition.tenure, billingMode: definition.billingMode,
                rate: definition.rate, periodDays: definition.periodDays, upfront: definition.upfront,
                condition: definition.condition, comfort: definition.comfort, privacy: definition.privacy,
                riskProfile: definition.riskProfile, serviceType: definition.serviceType,
                serviceMinutes: definition.serviceMinutes, levels: { ...definition.levels }
            }
        };
        const beforeTokens = setup.Economy.tokens();
        assert.equal(setup.LowerDistrict.acceptLodgingOffer(), true);
        const housing = setup.Housing.ensure();
        assert.equal(housing.billing.mode, "service");
        assert.equal(housing.billing.periodDays, 1);
        assert.equal(housing.billing.serviceType, "work");
        assert.equal(housing.billing.nextDueDay, 8);
        assert.equal(setup.Economy.tokens(), beforeTokens);
        setup.Housing.processBillingDay(housing, 8);
        assert.equal(housing.billing.serviceDue, true, "another night must require another service rather than silently becoming free");
    });

    testAt(110.5, "Patient Root public rumors select people through the live world-presence API", () => {
        reset({ day: 6, hour: 12, minute: 0, locationId: 13, bastionMapSeen: true });
        const originalRecent = setup.AssemblyHouse.recentPublicFanaticIncident;
        const originalPresentPeople = setup.World.presentPeople;
        setup.AssemblyHouse.recentPublicFanaticIncident = () => ({
            id: "rumor-regression", targetId: "rationStore", status: "resolved",
            caught: false, success: true
        });
        setup.World.presentPeople = () => [
            { id: "adult-rumor-witness", alive: true, age: 34 },
            { id: "minor-filtered", alive: true, age: 17 }
        ];
        try {
            const instance = setup.AssemblyHouse.createFanaticRumorInstance();
            assert(instance);
            assert.equal(instance.personId, "adult-rumor-witness");
            assert.equal(instance.incidentId, "rumor-regression");
        } finally {
            setup.AssemblyHouse.recentPublicFanaticIncident = originalRecent;
            setup.World.presentPeople = originalPresentPeople;
        }
    });


    testAt(110.3, "housing construction and maintenance are home-only while external cards stay informational", () => {
        reset({
            day: 6, hour: 12, minute: 0, locationId: 10,
            bastionMapSeen: true, infirmaryAssessmentComplete: true,
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "private", locationId: 10 }
        });
        const housing = setup.Housing.ensure();
        housing.durability.roof = 50;
        housing.materials.planks = 4;
        housing.materials.nails = 12;
        housing.materials.sealant = 3;

        State.passage = "BastionLowerDistrict";
        const outsideMaterials = { ...housing.materials };
        assert.equal(setup.Housing.isAtHome(), false);
        assert.equal(setup.Housing.startProject("roof:1"), false, "projects must not start outside the home");
        assert.equal(setup.Housing.maintain("roof", 2), false, "maintenance must not run outside the home");
        assert.equal(housing.projects["roof:1"], undefined);
        assert.deepEqual({ ...housing.materials }, outsideMaterials, "blocked home actions must consume no materials");

        const readOnlyCard = context.document.createElement("div");
        setup.Housing.renderTrackCard(readOnlyCard, "roof", { readOnly: true });
        const readOnlyLabels = flattenDom(readOnlyCard)
            .filter(node => node.tagName === "BUTTON")
            .map(node => node.textContent);
        assert(readOnlyLabels.includes(setup.t("housing.project.viewNext")), "external housing help must still expose the next improvement details");
        assert(!readOnlyLabels.includes(setup.t("housing.maintenance.action")), "external housing help must not expose repair or maintenance");

        State.passage = "BastionHome";
        assert.equal(setup.Housing.isAtHome(), true);
        const homeCard = context.document.createElement("div");
        setup.Housing.renderTrackCard(homeCard, "roof");
        const homeLabels = flattenDom(homeCard)
            .filter(node => node.tagName === "BUTTON")
            .map(node => node.textContent);
        assert(homeLabels.includes(setup.t("housing.maintenance.action")), "maintenance must remain available inside the home");
        assert.equal(setup.Housing.startProject("roof:1"), true, "projects must remain startable inside the home");
        assert(housing.projects["roof:1"], "starting a home project must create its persistent project record");
    });

}
