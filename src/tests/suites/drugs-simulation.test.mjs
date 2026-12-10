export function registerDrugsSimulationTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationMortality, validateSimulationResult
    } = h;

    testAt(131, "drug registry makes mycelium water a real consumable while clandestine networks remain independent", () => {
        reset({ inventory: [] });
        assert(setup.Drugs && setup.Clandestine);
        assert.equal(setup.Items.get("myceliumWaterFlask").consumable, true);
        assert.equal(setup.Drugs.SUBSTANCES.myceliumWater.itemId, "myceliumWaterFlask");
        const networkIds = Object.keys(setup.Clandestine.NETWORK_DEFINITIONS);
        assert.deepEqual(networkIds.sort(), ["infirmaryLeak", "lowerBar", "officialProtection", "pressDiversion", "ritualCircle", "streetDealers"].sort());
        setup.Clandestine.discoverNetwork("pressDiversion", "test", null);
        assert.equal(setup.Clandestine.network("pressDiversion").discovered, true);
        assert.equal(setup.Clandestine.network("streetDealers").discovered, false, "Discovering one clandestine chain must not reveal the others");
        assert.equal(setup.Clandestine.network("infirmaryLeak").discovered, false);
    });
    testAt(132, "NPC drug profiles are adult-only and generate users, opponents, ritualists and suppliers", () => {
        reset();
        const population = setup.Drugs.ensureNPCProfiles();
        const minors = population.filter(person => Number(person.age) < 18);
        const adults = population.filter(person => Number(person.age) >= 18);
        assert(minors.length > 0 && adults.length > 0);
        minors.forEach(person => {
            const profile = setup.Drugs.ensureNPCProfile(person);
            assert.equal(profile.eligible, false);
            assert.equal(profile.use, "none");
            assert.equal(profile.dependence, 0);
            assert.deepEqual(Array.from(profile.supplyNetworks), []);
        });
        const profiles = adults.map(person => setup.Drugs.ensureNPCProfile(person));
        assert(profiles.some(profile => profile.use === "dependent" || profile.use === "coping"), "The adult population should contain problematic use");
        assert(profiles.some(profile => profile.stance === "opposed"), "The population should contain anti-drug adults");
        assert(profiles.some(profile => profile.stance === "ritual"), "The population should contain ritual-use beliefs");
        assert(profiles.some(profile => profile.supplyNetworks.length > 0), "The population should contain clandestine suppliers");
        assert(population.filter(person => person.occupation === "dealer" && person.age >= 18).every(person => setup.Drugs.ensureNPCProfile(person).supplyNetworks.includes("streetDealers")));
    });
    testAt(133, "mycelium-water consumption uses a carried dose and builds tolerance and dependence", () => {
        reset({ inventory: ["myceliumWaterFlask"], stress: 60, hunger: 60, fatigue: 10, health: 100, bastionMapSeen: false });
        setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "pressDiversion", sellerId: "npc_test" });
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            const beforeMinute = setup.WorldState.absoluteMinute();
            const result = setup.Drugs.consumeMyceliumWater();
            assert(result && result.outcome === "relief");
            assert.equal(setup.Drugs.inventoryDoseCount(), 0);
            assert.equal(setup.WorldState.absoluteMinute(), beforeMinute + 15);
            const record = setup.Drugs.substanceState();
            assert.equal(record.totalDoses, 1);
            assert(record.tolerance > 0);
            assert(record.dependence > 0);
            assert(record.activeIntensity > 0);
            assert(setup.PlayerState.stress() < 60);
            assert(setup.PlayerState.hunger() < 60, "The current drug effect may suppress appetite, but mycelium water must not be treated as potable water or hydration");
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });
    testAt(134, "dependence can turn into withdrawal after time without reducing values outside valid bounds", () => {
        reset({ day: 2, hour: 10, minute: 0, stress: 25, fatigue: 20, health: 100 });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 20, dependence: 72, tolerance: 35, craving: 79, activeIntensity: 0, lastDoseMinute: 0 });
        setup.Drugs.onTimeStep(60);
        assert.equal(record.withdrawalLevel, 3);
        assert(record.craving >= 80 && record.craving <= 100);
        assert(setup.PlayerState.stress() > 25);
        assert(setup.PlayerState.fatigue() > 20);
        assert(setup.PlayerState.health() >= 0 && setup.PlayerState.health() <= 100);
    });
    testAt(135, "mycelium-water boosts and withdrawal feed the shared effective-skill layer without changing permanent progression", () => {
        reset();
        const record = setup.Drugs.substanceState();
        const base = setup.CharacterCreation.skillValue("strength");
        Object.assign(record, { totalDoses: 8, activeIntensity: 60, activeSkillModifiers: { strength: 1 }, dependence: 0, craving: 0, withdrawalLevel: 0 });
        assert.equal(setup.CharacterCreation.skillValue("strength"), base, "Drug effects must never alter the permanent skill level");
        assert.equal(setup.CharacterCreation.effectiveSkillValue("strength"), Math.min(5, base + 1));
        assert.equal(setup.Survival.activitySkillValue("strength"), Math.min(5, base + 1));
        Object.assign(record, { activeIntensity: 0, activeSkillModifiers: {}, dependence: 70, craving: 90, withdrawalLevel: 3 });
        assert.equal(setup.CharacterCreation.effectiveSkillValue("strength"), Math.max(0, base - 1));
        assert.equal(setup.Drugs.interactionModifier("work"), 0, "Skill and condition systems now carry drug effects without a second generic penalty");
    });
    testAt(136, "known adult suppliers can sell doses, extend credit by relationship and persist network debt", () => {
        reset({ money: 100, inventory: [] });
        const supplier = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18 && setup.Clandestine.isSupplier(person) && !setup.MyceliumWorks.isFence(person));
        assert(supplier, "Expected at least one drug supplier outside the mycelium fence network");
        const networkId = setup.Clandestine.supplierNetworks(supplier)[0];
        setup.Clandestine.discoverNetwork(networkId, "test", supplier);
        const originalRandomInt = setup.Utils.randomInt;
        setup.Utils.randomInt = () => 100;
        try {
            const beforeTokens = setup.Economy.tokens();
            const paid = setup.Clandestine.purchaseDose(supplier, { networkId });
            assert(paid && paid.mode === "drugTrade");
            assert.equal(setup.Drugs.inventoryDoseCount(), 1);
            assert(setup.Economy.tokens() < beforeTokens);
            assert.equal(setup.Drugs.ensure().carriedLots.length, 1);
            assert.equal(setup.Drugs.ensure().carriedLots[0].sourceNetwork, networkId);

            supplier.playerRelation.familiarity = 80;
            supplier.playerRelation.affinity = 45;
            supplier.playerRelation.trust = 45;
            supplier.playerRelation.respect = 30;
            setup.WorldState.setDay(setup.WorldState.currentDay() + 1);
            setup.Economy.setTokens(0);
            const credited = setup.Clandestine.purchaseDose(supplier, { networkId, credit: true });
            assert(credited && credited.mode === "drugTrade");
            assert(setup.Clandestine.network(networkId).debt > 0);
            assert.equal(setup.Drugs.inventoryDoseCount(), 2);
        } finally {
            setup.Utils.randomInt = originalRandomInt;
        }
    });
    testAt(137, "clandestine suppliers have finite deterministic shipments that persist across a new day", () => {
        reset({ money: 500, inventory: [] });
        const supplier = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18 && setup.Clandestine.isSupplier(person) && !setup.MyceliumWorks.isFence(person));
        assert(supplier);
        const networkId = setup.Clandestine.supplierNetworks(supplier)[0];
        setup.Clandestine.discoverNetwork(networkId, "stock-test", supplier);
        const initialStock = setup.Clandestine.availableStock(supplier, networkId);
        assert(initialStock >= 1 && initialStock <= 5);
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            for (let index = 0; index < initialStock; index += 1) {
                const result = setup.Clandestine.purchaseDose(supplier, { networkId });
                assert(result && result.mode === "drugTrade");
            }
            assert.equal(setup.Clandestine.availableStock(supplier, networkId), 0);
            const soldOut = setup.Clandestine.purchaseDose(supplier, { networkId });
            assert.equal(soldOut.text, setup.t("drugs.trade.soldOut"));
            const oldShipment = setup.Clandestine.supplierShipment(supplier, networkId).arrivalDay;
            setup.WorldState.setDay(setup.WorldState.currentDay() + 1);
            assert.equal(setup.Clandestine.availableStock(supplier, networkId), 0,
                "Midnight cannot conjure another dealer delivery");
            setup.WorldState.setDay(oldShipment + 15);
            assert(setup.Clandestine.supplierShipment(supplier, networkId).arrivalDay > oldShipment,
                "A later documented delivery can replenish the dealer");
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });
    testAt(138, "drug conversation actions stay hidden until a supplier is discovered", () => {
        reset({ inventory: [] });
        const supplier = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18 && setup.Clandestine.isSupplier(person) && !setup.MyceliumWorks.isFence(person));
        assert(supplier);
        assert.equal(setup.Clandestine.isKnownSupplier(supplier), false);
        assert.equal(setup.Clandestine.conversationActionGroups(supplier).some(group => group.actions.some(action => action.id === "drugTrade:open")), false);
        const networkId = setup.Clandestine.supplierNetworks(supplier)[0];
        setup.Clandestine.discoverNetwork(networkId, "test", supplier);
        assert.equal(setup.Clandestine.conversationActionGroups(supplier).some(group => group.actions.some(action => action.id === "drugTrade:open")), true);
    });
    testAt(139, "desperate dependent adults can beg for a carried dose without ever involving minors", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18);
        assert(adult);
        adult.drugProfile.use = "dependent";
        adult.drugProfile.dependence = 95;
        const originalHash = setup.Utils.stringHash;
        setup.Utils.stringHash = value => String(value).includes(":craving") ? 45 : originalHash(value);
        try {
            assert.equal(setup.Drugs.isDesperateNPC(adult), true);
            const groups = setup.Clandestine.conversationActionGroups(adult);
            assert(groups.some(group => group.actions.some(action => action.id === "drugTrade:give")));
            const before = setup.Drugs.inventoryDoseCount();
            setup.Clandestine.giveDoseToNPC(adult, false);
            assert.equal(setup.Drugs.inventoryDoseCount(), before - 1);
            const minor = setup.Drugs.ensureNPCProfiles().find(person => person.age < 18);
            minor.drugProfile.use = "dependent";
            minor.drugProfile.dependence = 100;
            assert.equal(setup.Drugs.isDesperateNPC(minor), false);
            assert.deepEqual(Array.from(setup.Clandestine.conversationActionGroups(minor)), []);
        } finally {
            setup.Utils.stringHash = originalHash;
        }
    });
    testAt(140, "severe adult withdrawal is visible in conversation even when the player carries no dose", () => {
        reset({ inventory: [] });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18);
        assert(adult);
        adult.drugProfile.use = "dependent";
        adult.drugProfile.dependence = 95;
        adult.drugProfile.lastVisibleDay = 0;
        const originalHash = setup.Utils.stringHash;
        setup.Utils.stringHash = value => String(value).includes(":craving") ? 45 : originalHash(value);
        try {
            assert.equal(setup.Drugs.isDesperateNPC(adult), true);
            const disclosure = setup.Clandestine.conversationDisclosure(adult);
            assert.equal(disclosure, setup.t("drugs.addict.visibleWithdrawal"));
            assert.equal(setup.Clandestine.conversationDisclosure(adult), "", "Visible withdrawal should not spam every re-render of the same day");
        } finally {
            setup.Utils.stringHash = originalHash;
        }
    });
    testAt(141, "existing mycelium fences and relevant clues feed the new press-diversion network", () => {
        reset();
        const fence = setup.MyceliumWorks.fences()[0];
        assert(fence);
        setup.MyceliumWorks.knowFence(fence, "test", null, true);
        assert.equal(setup.Clandestine.network("pressDiversion").discovered, true);
        assert.equal(setup.Clandestine.isKnownSupplier(fence), true);
        reset();
        setup.MyceliumWorks.revealClue("waterDiversion");
        assert.equal(setup.Clandestine.network("pressDiversion").discovered, true);
    });
    testAt(142, "world time hooks compose survival and drug progression without setup collisions", () => {
        const ids = setup.WorldTimeHooks.list().map(hook => hook.id);
        assert(ids.includes("survival"));
        assert(ids.includes("drugs"));
        assert.equal(ids.length, new Set(ids).size);
        assert.throws(() => setup.WorldTimeHooks.register("drugs", () => {}), /already registered/);
    });
    testAt(143, "drug and clandestine progression survives JSON save-and-load replacement", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "concentrated", sourceNetwork: "infirmaryLeak", sellerId: "npc_save" });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 5, dependence: 31, tolerance: 12, craving: 44, activeIntensity: 38, activeSkillModifiers: { medicine: 1 }, activeQuality: "clean", activeDecayPer15: 4, lastDoseMinute: 100 });
        setup.Clandestine.discoverNetwork("infirmaryLeak", "save-test", null);
        setup.Clandestine.network("infirmaryLeak").debt = 11;
        setup.Clandestine.network("infirmaryLeak").heat = 19;
        const snapshot = JSON.parse(JSON.stringify(State.variables));
        State.variables = snapshot;
        assert.equal(setup.Drugs.substanceState().dependence, 31);
        assert.equal(setup.Drugs.substanceState().activeSkillModifiers.medicine, 1);
        assert.equal(setup.Drugs.substanceState().activeQuality, "clean");
        assert.equal(setup.Drugs.ensure().carriedLots[0].quality, "concentrated");
        assert.equal(setup.Clandestine.network("infirmaryLeak").discovered, true);
        assert.equal(setup.Clandestine.network("infirmaryLeak").debt, 11);
        assert.equal(setup.Clandestine.network("infirmaryLeak").heat, 19);
    });
    testAt(144, "simulation summaries count reading hours once and reject impossible end-state values", () => {
        const base = {
            days: 30, difficulty: "medium", profile: "established", run: 1,
            startingTokens: 10, shifts: 20, promotions: 1, trainingSessions: 3, readingHours: 4,
            socialActions: 5, collapses: 0, deaths: 0,
            end: {
                day: 31, tokens: 12, supplies: { foodRations: 2, waterFlasks: 3 },
                needs: { health: 90, hunger: 20, thirst: 20, fatigue: 30, stress: 25 }, injuries: 0,
                career: { grade: 2, shifts: 20, standing: 10 }, ownedBooks: 1,
                skillLevels: { medicine: 2 }, skillXp: { medicine: 15 }, learningStateKeys: []
            }
        };
        assert.equal(validateSimulationResult(base), true);
        const summary = summarizeSimulationResults([base, { ...base, run: 2, readingHours: 2 }]);
        assert.equal(summary["30:medium:established"].meanReadingHours, 3, "Reading hours must not be accumulated twice");
        const invalid = JSON.parse(JSON.stringify(base));
        invalid.end.needs.health = 140;
        assert.throws(() => validateSimulationResult(invalid), /outside 0\.\.100/);
    });
    testAt(315, "drug events expose ten entry stories, one retaliation and one player-withdrawal crisis without changing the global five-percent cadence", () => {
        reset({ bastionMapSeen: true });
        assert(setup.DrugEvents && Array.isArray(setup.DrugEvents.EVENT_IDS));
        assert.equal(setup.DrugEvents.EVENT_IDS.length, 12);
        assert.equal(new Set(setup.DrugEvents.EVENT_IDS).size, 12);
        assert(setup.DrugEvents.EVENT_IDS.includes("drug_debt_retaliation"));
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE, 5, "Adding drug stories must increase variety, not spontaneous-event frequency");
        setup.DrugEvents.EVENT_IDS.forEach(id => {
            const definition = setup.ContextEvents.definition(id);
            assert(definition, `Missing drug contextual event: ${id}`);
            assert.equal(typeof definition.open, "function");
        });
    });

    testAt(316, "every clandestine drug route has at least one adult systemic supplier in every generated Bastion", () => {
        reset();
        const population = setup.Drugs.ensureNPCProfiles();
        Object.keys(setup.Clandestine.NETWORK_DEFINITIONS).forEach(networkId => {
            const suppliers = population.filter(person => Number(person.age) >= 18
                && setup.Drugs.ensureNPCProfile(person).supplyNetworks.includes(networkId));
            assert(suppliers.length > 0, `Expected an adult supplier for ${networkId}`);
            suppliers.forEach(person => assert(Number(person.age) >= 18 && !person.isMinor));
        });
    });

    testAt(317, "drug event helpers can put a tracked dose in the inventory and debt collection remains systemic", () => {
        reset({ inventory: [], money: 12 });
        assert.equal(setup.DrugEvents.grantDose("adulterated", "streetDealers", null), true);
        assert.equal(setup.Drugs.inventoryDoseCount(), 1);
        assert.equal(setup.Drugs.ensure().carriedLots.length, 1);
        assert.equal(setup.Drugs.ensure().carriedLots[0].quality, "diluted");
        assert.equal(setup.Drugs.ensure().carriedLots[0].contaminated, true);
        assert.equal(setup.Drugs.ensure().carriedLots[0].sourceNetwork, "streetDealers");
        setup.Clandestine.discoverNetwork("streetDealers", "test", null);
        setup.Clandestine.network("streetDealers").debt = 9;
        const debts = setup.DrugEvents.debts();
        assert.equal(debts[0].id, "streetDealers");
        assert.equal(debts[0].network.debt, 9);
        const paid = setup.Clandestine.repayDebt("streetDealers", 5);
        assert.equal(paid, 5);
        assert.equal(setup.Clandestine.network("streetDealers").debt, 4);
    });

    testAt(318, "refusing a drug debt starts a real fight and winning schedules a delayed retaliation", () => {
        reset({ bastionMapSeen: true, money: 0 });
        setup.Clandestine.discoverNetwork("streetDealers", "test", null);
        const network = setup.Clandestine.network("streetDealers");
        network.debt = 12;
        const collector = setup.DrugEvents.collectionActor("streetDealers", 10);
        assert(collector && Number(collector.age) >= 18);
        const instance = { eventId: "drug_debt_collection", family: "drug_debt", networkId: "streetDealers", debt: 12, actorIds: [collector.id] };
        const originalStart = setup.FightMinigame.start;
        const originalShowResult = setup.ContextEvents.showResult;
        let fightOptions = null;
        setup.FightMinigame.start = options => { fightOptions = options; return options; };
        setup.ContextEvents.showResult = () => true;
        try {
            assert.equal(setup.DrugEvents.startDebtCollectionFight(instance), true);
            assert(fightOptions && fightOptions.opponent === collector);
            assert.equal(fightOptions.context, "drugDebtCollection");
            assert.equal(typeof fightOptions.onFinish, "function");
            fightOptions.onFinish({ outcome: "win", session: { opponent: collector } });
            const thread = setup.ContextEvents.thread(setup.DrugEvents.retaliationThreadId("streetDealers"));
            assert(thread && thread.status === "active");
            assert.equal(thread.networkId, "streetDealers");
            assert.equal(thread.actorIds.length, 3, "The creditor must return with two additional adults");
            assert(Number(thread.readyMinute) >= setup.WorldState.absoluteMinute() + 360);
            assert(Number(thread.readyMinute) <= setup.WorldState.absoluteMinute() + 1440);
        } finally {
            setup.FightMinigame.start = originalStart;
            setup.ContextEvents.showResult = originalShowResult;
        }
    });

    testAt(319, "the debt retaliation is a genuinely harder three-person FightMinigame encounter", () => {
        reset({ bastionMapSeen: true });
        const collector = setup.DrugEvents.collectionActor("streetDealers", 10);
        assert(collector);
        const thread = setup.DrugEvents.scheduleDebtRetaliation("streetDealers", collector);
        assert(thread && thread.actorIds.length === 3);
        assert.equal(setup.DrugEvents.pendingDebtRetaliation(), null, "Retaliation must not happen immediately after the threat");
        setAbsoluteMinute(thread.readyMinute);
        const pending = setup.DrugEvents.pendingDebtRetaliation();
        assert(pending && pending.networkId === "streetDealers");
        const people = setup.DrugEvents.retaliationPeople(pending);
        assert.equal(people.length, 3);
        const single = setup.FightMinigame.createSession({ opponent: people[0], context: "testSingle" });
        const group = setup.FightMinigame.createSession({ opponents: people, opponentName: "three collectors", context: "testGroup", openingDisadvantage: true, maxExchanges: 8 });
        assert.equal(group.groupSize, 3);
        assert.equal(group.opponents.length, 3);
        assert(group.opponentMaxCondition > single.opponentMaxCondition, "Three opponents must have a larger shared condition pool");
        const groupDamage = setup.FightMinigame.opponentDamage(group, "good", "strike");
        const singleDamage = setup.FightMinigame.opponentDamage(single, "good", "strike");
        assert(groupDamage > singleDamage, "Being surrounded must increase incoming damage rather than only changing the prose");
        assert.equal(group.maxExchanges, 8);
    });

    testAt(320, "carrying mycelium water exposes a general adult sale action while minors remain excluded", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18);
        const minor = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) < 18);
        assert(adult && minor);
        assert(setup.Clandestine.conversationActionGroups(adult).some(group => group.actions.some(action => action.id === "drugTrade:sellOffer")));
        assert.deepEqual(Array.from(setup.Clandestine.conversationActionGroups(minor)), []);
    });

    testAt(321, "an accepted player drug sale transfers a tracked flask for tokens and bargaining uses the shared resolver", () => {
        reset({ inventory: ["myceliumWaterFlask"], money: 0 });
        setup.Drugs.registerCarriedDose({ quality: "concentrated", sourceNetwork: "pressDiversion" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18);
        assert(adult);
        const before = setup.Economy.tokens();
        const sale = setup.Clandestine.completePlayerSale(adult, 9);
        assert(sale && setup.Drugs.inventoryDoseCount() === 0);
        assert.equal(setup.Economy.tokens(), before + 9);
        assert.equal(setup.Clandestine.ensure().playerSales, 1);
        assert(setup.Clandestine.ensure().playerHeat > 0);

        reset({ inventory: ["myceliumWaterFlask"], money: 0 });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = (_person, options) => {
            assert.equal(options.action, "haggle");
            assert(options.skills.persuasion && options.skills.appraisal && options.skills.commerce);
            return { outcome: "success", success: true };
        };
        try {
            // v105: bargaining cannot offer more money than this real adult owns.
            setup.NPCEconomy.profile(adult).wallet=30;
            const bargain = setup.Clandestine.bargainPlayerSale(adult, 6, "street");
            assert.equal(bargain.mode, "drugSaleOffer");
            assert(bargain.sale.price > 6);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });

    testAt(322, "drug-sale blackmail can demand a free flask and denunciation creates persistent enforcement heat", () => {
        reset({ inventory: ["myceliumWaterFlask"], money: 0 });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adults = setup.Drugs.ensureNPCProfiles().filter(person => Number(person.age) >= 18);
        const civilian = adults.find(person => !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(civilian);
        const beforeDistrict = setup.Reputation.district.get(setup.WorldState.locationId());
        const reported = setup.Clandestine.reportPlayerSaleAttempt(civilian);
        assert(reported && setup.Clandestine.ensure().denunciations === 1);
        assert(setup.Clandestine.ensure().playerHeat >= 17);
        assert(setup.Reputation.district.get(setup.WorldState.locationId()) < beforeDistrict);
        assert.equal(setup.Drugs.inventoryDoseCount(), 1, "A civilian report should not magically confiscate the flask");

        const before = setup.Drugs.inventoryDoseCount();
        const context = { conversationResult: { mode: "drugSaleBlackmail", sale: { qualityId: "street" } } };
        const given = setup.Clandestine.resolveConversationAction(civilian, "blackmailGive", context);
        assert(given && setup.Drugs.inventoryDoseCount() === before - 1);
    });

    testAt(323, "pure mycelium water strongly suppresses needs and grants four temporary effective skill levels", () => {
        reset({ inventory: ["myceliumWaterFlask"], stress: 75, hunger: 75, fatigue: 75, bastionMapSeen: false });
        setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "pressDiversion" });
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            const permanentBefore = Object.fromEntries(setup.CharacterCreation.data.skills.map(skill => [skill.id, setup.CharacterCreation.skillValue(skill.id)]));
            const result = setup.Drugs.consumeMyceliumWater();
            assert.equal(result.quality, "clean");
            const boosted = Object.entries(result.skillModifiers);
            assert.equal(boosted.length, 4);
            boosted.forEach(([id, modifier]) => {
                assert.equal(modifier, 1);
                assert(permanentBefore[id] < 5);
                assert.equal(setup.CharacterCreation.skillValue(id), permanentBefore[id]);
                assert.equal(setup.CharacterCreation.effectiveSkillValue(id), permanentBefore[id] + 1);
            });
            assert(setup.PlayerState.hunger() < 40);
            assert(setup.PlayerState.stress() < 50);
            assert(setup.PlayerState.fatigue() < 50);
            assert(setup.Drugs.substanceState().dependence >= 3, "Pure water should build dependence quickly");
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });

    testAt(324, "the three public water qualities increase potency and risk while contamination stays a hidden batch hazard", () => {
        const substance = setup.Drugs.SUBSTANCES.myceliumWater;
        const qualities = substance.qualities;
        assert.deepEqual(Array.from(substance.qualityOrder), ["diluted", "clean", "concentrated"]);
        assert.equal(Object.keys(qualities).length, 3);
        assert.equal(qualities.diluted.skillBoosts, 2);
        assert.equal(qualities.clean.skillBoosts, 4);
        assert.equal(qualities.concentrated.skillBoosts, 5);
        assert(qualities.diluted.dependence < qualities.clean.dependence);
        assert(qualities.clean.dependence < qualities.concentrated.dependence);
        assert(qualities.concentrated.hungerRelief > qualities.clean.hungerRelief);
        assert(qualities.concentrated.comedownFatiguePerHour > qualities.clean.comedownFatiguePerHour);
        assert(qualities.concentrated.adverse > qualities.clean.adverse);
        assert.equal(setup.Drugs.normalizeQuality("street"), "diluted");
        assert.equal(setup.Drugs.normalizeQuality("adulterated"), "diluted");
    });

    testAt(325, "the active skill boost ends before a fatigue-heavy comedown while permanent skills remain unchanged", () => {
        reset({ inventory: ["myceliumWaterFlask"], fatigue: 70, stress: 50, hunger: 50, bastionMapSeen: false });
        setup.Drugs.registerCarriedDose({ quality: "clean" });
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            const result = setup.Drugs.consumeMyceliumWater();
            const boostedId = Object.keys(result.skillModifiers)[0];
            const permanent = setup.CharacterCreation.skillValue(boostedId);
            assert.equal(setup.CharacterCreation.effectiveSkillValue(boostedId), permanent + 1);
            const fatigueAfterDose = setup.PlayerState.fatigue();
            setup.GameTime.advance(300, { source: "drugComedownTest" });
            const record = setup.Drugs.substanceState();
            assert.equal(record.activeIntensity, 0);
            assert.equal(Object.keys(record.activeSkillModifiers || {}).length, 0);
            assert.equal(setup.CharacterCreation.effectiveSkillValue(boostedId), permanent);
            assert(Number(record.comedownUntilMinute) > setup.WorldState.absoluteMinute(), "Pure-water comedown should still be active shortly after the boost ends");
            assert(setup.PlayerState.fatigue() > fatigueAfterDose, "Fatigue should climb again during the comedown");
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });

    testAt(326, "withdrawal lowers every effective player skill by one until another dose is taken, never below zero", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 30, dependence: 75, craving: 90, activeIntensity: 0, activeSkillModifiers: {}, withdrawalLevel: 3 });
        setup.CharacterCreation.data.skills.forEach(skill => {
            const base = setup.CharacterCreation.skillValue(skill.id);
            assert.equal(setup.CharacterCreation.effectiveSkillValue(skill.id), Math.max(0, base - 1), `Withdrawal mismatch for ${skill.id}`);
        });
        setup.Economy.inventory().push("myceliumWaterFlask");
        setup.Drugs.registerCarriedDose({ quality: "diluted" });
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            setup.Drugs.consumeMyceliumWater();
            assert.equal(record.withdrawalLevel, 0);
            setup.CharacterCreation.data.skills.forEach(skill => {
                assert(setup.CharacterCreation.effectiveSkillValue(skill.id) >= setup.CharacterCreation.skillValue(skill.id));
            });
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });

    testAt(327, "adulterated water is true roulette: needs can improve or worsen independently and skills can rise or fall", () => {
        const originalRandomInt = setup.Utils.randomInt;
        const values = [50, 20, 70, 12, 90, 3];
        setup.Utils.randomInt = (min, max) => {
            const value = values.shift();
            return value === undefined ? min : Math.max(min, Math.min(max, value));
        };
        try {
            assert.equal(setup.Drugs.rouletteNeedDelta(), -20);
            assert.equal(setup.Drugs.rouletteNeedDelta(), 12);
            assert.equal(setup.Drugs.rouletteNeedDelta(), 3);
        } finally {
            setup.Utils.randomInt = originalRandomInt;
        }
        const originalSigns = setup.Utils.randomInt;
        const signs = [40, 90];
        setup.Utils.randomInt = () => signs.shift() ?? 40;
        try {
            const modifiers = setup.Drugs.pickSkillModifiers(2, "roulette");
            assert.equal(Object.keys(modifiers).length, 2);
            assert(Object.values(modifiers).includes(1));
            assert(Object.values(modifiers).includes(-1));
        } finally {
            setup.Utils.randomInt = originalSigns;
        }
    });

    testAt(328, "multiple carried qualities stay individually identifiable and the selected inventory flask is the one consumed", () => {
        reset({ inventory: ["myceliumWaterFlask", "foodRation", "myceliumWaterFlask"], bastionMapSeen: false });
        setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "pressDiversion" });
        setup.Drugs.registerCarriedDose({ quality: "adulterated", sourceNetwork: "streetDealers" });
        assert.equal(setup.Drugs.inventoryLot(0).quality, "clean");
        assert.equal(setup.Drugs.inventoryLot(2).quality, "diluted");
        assert.equal(setup.Drugs.inventoryLot(2).contaminated, true);
        const originalAdverseChance = setup.Difficulty.adverseChance;
        setup.Difficulty.adverseChance = () => 0;
        try {
            const result = setup.Drugs.consumeMyceliumWater({ lotIndex: 1 });
            assert.equal(result.quality, "diluted");
            assert.equal(setup.Drugs.inventoryDoseCount(), 1);
            assert.equal(setup.Drugs.ensure().carriedLots.length, 1);
            assert.equal(setup.Drugs.ensure().carriedLots[0].quality, "clean");
        } finally {
            setup.Difficulty.adverseChance = originalAdverseChance;
        }
    });

    testAt(149, "simulation mortality thresholds fail a release cohort instead of only reporting deaths", () => {
        const base = {
            days: 30, difficulty: "medium", profile: "newcomer", run: 1,
            startingTokens: 12,
            startingCharacter: {
                age: 28, sex: "female", occupation: "drifter", background: "beyondWalls",
                publicBackground: "beyondWalls", traits: [], ageBurdens: [],
                traitPointsRemaining: 6, skillPointsRemaining: 0,
                skillLevels: { survival: 1 }, creationComplete: true
            },
            shifts: 10, promotions: 0, trainingSessions: 0, readingHours: 0,
            socialActions: 0, collapses: 2, deaths: 1,
            end: {
                day: 12, tokens: 1, supplies: { foodRations: 0, waterFlasks: 0 },
                needs: { health: 80, hunger: 90, thirst: 100, fatigue: 70, stress: 30 }, injuries: 0,
                career: { grade: 0, shifts: 10, standing: 2 }, ownedBooks: 0,
                expeditions: { scheduled: 0, active: 0, reports: 0, invalidCrewAssignments: 0 },
                skillLevels: {}, skillXp: {}, learningStateKeys: []
            }
        };
        assert.throws(() => validateSimulationMortality([base], { maxDeathRate: 0 }), /death rate/);
        const survivor = JSON.parse(JSON.stringify(base));
        survivor.run = 2;
        survivor.deaths = 0;
        assert.equal(validateSimulationMortality([survivor], { maxDeathRate: 0 }), true);
        const summary = summarizeSimulationResults([base, survivor]);
        assert.equal(summary["30:medium:newcomer"].deathRate, 0.5);
    });


    testAt(329, "mycelium-water withdrawal naturally ends within ten days and clears the global skill penalty", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 12, dependence: 92, craving: 70, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        assert.equal(setup.Drugs.withdrawalDurationDays(92), 10);
        assert.equal(record.withdrawalLevel, 3);
        const base = setup.CharacterCreation.skillValue("observation");
        assert.equal(setup.CharacterCreation.effectiveSkillValue("observation"), Math.max(0, base - 1));
        setAbsoluteMinute(Number(record.withdrawalEndMinute) + 15);
        setup.Drugs.onTimeStep(10 * 1440 + 15);
        assert.equal(record.withdrawalLevel, 0);
        assert.equal(record.dependence, 0);
        assert.equal(setup.CharacterCreation.effectiveSkillValue("observation"), base);
    });

    testAt(330, "withdrawal severity objectively improves during abstinence", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 10, dependence: 72, craving: 70, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        const startDependence = record.dependence;
        setAbsoluteMinute(setup.WorldState.absoluteMinute() + 4 * 1440);
        setup.Drugs.onTimeStep(4 * 1440);
        assert(record.dependence < startDependence);
        assert(setup.Drugs.withdrawalProgress(record) > 0.35);
        assert(record.withdrawalLevel <= 2);
    });

    testAt(331, "acute withdrawal crisis stacks a second temporary skill penalty", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 10, dependence: 65, craving: 70, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        const base = setup.CharacterCreation.skillValue("observation");
        const crisis = setup.Drugs.applyWithdrawalCrisis("work", { skills: ["observation"] });
        assert(crisis);
        assert.equal(setup.CharacterCreation.effectiveSkillValue("observation"), Math.max(0, base - 2));
        setup.Drugs.onTimeStep(crisis.duration + 15);
        assert.equal(setup.CharacterCreation.effectiveSkillValue("observation"), Math.max(0, base - 1));
    });

    testAt(332, "withdrawal crises use distinct symptom profiles with temporary context-appropriate skill penalties", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 12, dependence: 70, craving: 75, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        const crisis = setup.Drugs.applyWithdrawalCrisis("ambient", { profile: "tremor" });
        assert.equal(crisis.profile, "tremor");
        assert(crisis.duration >= 120 && crisis.duration <= 240);
        assert(crisis.skills.length >= 1);
        assert(crisis.skills.every(id => setup.Drugs.WITHDRAWAL_CRISIS_PROFILES.tremor.skills.includes(id)));
        assert.equal(record.acuteWithdrawalProfile, "tremor");
    });

    testAt(333, "acute withdrawal profiles can add stress fatigue hunger thirst and small health consequences", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 16, dependence: 85, craving: 80, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        const before = { stress: setup.PlayerState.stress(), fatigue: setup.PlayerState.fatigue(), hunger: setup.PlayerState.hunger(), thirst: setup.PlayerState.thirst(), health: setup.PlayerState.health() };
        const crisis = setup.Drugs.applyWithdrawalCrisis("ambient", { profile: "nausea" });
        assert(crisis.effects.stress > 0 && crisis.effects.fatigue > 0 && crisis.effects.hunger > 0 && crisis.effects.thirst > 0);
        assert(setup.PlayerState.stress() > before.stress);
        assert(setup.PlayerState.fatigue() > before.fatigue);
        assert(setup.PlayerState.hunger() > before.hunger);
        assert(setup.PlayerState.thirst() > before.thirst);
        assert(setup.PlayerState.health() <= before.health);
    });

    testAt(334, "work withdrawal crises select symptoms that can penalize skills actually used by the job", () => {
        reset({ inventory: [] });
        const record = setup.Drugs.substanceState();
        Object.assign(record, { totalDoses: 10, dependence: 62, craving: 70, activeIntensity: 0, lastDoseMinute: setup.WorldState.absoluteMinute() - 1440 });
        setup.Drugs.startWithdrawalCourse(record, setup.WorldState.absoluteMinute());
        const crisis = setup.Drugs.applyWithdrawalCrisis("work", { profile: "vision", skills: ["observation", "navigation"] });
        assert(crisis.skills.length >= 1);
        assert(crisis.skills.every(id => ["observation", "navigation"].includes(id)));
        const base = setup.CharacterCreation.skillValue(crisis.skills[0]);
        assert.equal(setup.CharacterCreation.effectiveSkillValue(crisis.skills[0]), Math.max(0, base - 2));
        setAbsoluteMinute(setup.WorldState.absoluteMinute() + crisis.duration + 15);
        setup.Drugs.onTimeStep(crisis.duration + 15);
        assert.equal(record.acuteWithdrawalProfile, null);
        assert.equal(setup.CharacterCreation.effectiveSkillValue(crisis.skills[0]), Math.max(0, base - 1));
    });


    testAt(335, "mycelium water appears in the gift menu by real quality and an accepted gift transfers the selected lot", () => {
        reset({ inventory: ["myceliumWaterFlask", "myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "clean", sourceNetwork: "pressDiversion" });
        setup.Drugs.registerCarriedDose({ quality: "adulterated", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18);
        assert(adult);
        const gifts = setup.SocialActions.availableGifts(adult);
        assert(gifts.some(gift => gift.id === "drugWater:clean"));
        assert(gifts.some(gift => gift.id === "drugWater:diluted"));
        const originalReaction = setup.Clandestine.playerDrugGiftReaction;
        setup.Clandestine.playerDrugGiftReaction = () => "accept";
        try {
            const beforeRelation = setup.Reputation.individual.score(adult);
            const result = setup.SocialActions.resolveGift(adult, "drugWater:clean");
            assert(result && setup.Drugs.inventoryDoseCount() === 1);
            assert.equal(setup.Drugs.ensure().carriedLots.length, 1);
            assert.equal(setup.Drugs.ensure().carriedLots[0].quality, "diluted", "Giving pure water must consume the selected pure lot rather than an arbitrary flask");
            assert.equal(setup.Drugs.ensure().carriedLots[0].contaminated, true);
            assert(setup.Drugs.ensureNPCProfile(adult).receivedGiftLots.some(entry => entry.quality === "clean"));
            assert(setup.Reputation.individual.score(adult) > beforeRelation);
        } finally {
            setup.Clandestine.playerDrugGiftReaction = originalReaction;
        }
    });

    testAt(335.1, "v338: both strong spirits carry ten persistent pours and a bottle costs nine bar glasses", () => {
        for (const [id, drinkId] of [["strongSpiritFlask", "strongSpirit"], ["whiteDeathRakiaFlask", "whiteDeathRakia"]]) {
            reset({ inventory: [], money: 300, health: 100, hunger: 35, thirst: 20, fatigue: 10, stress: 30 });
            const glassPrice = setup.LowerDistrict.localPrice(setup.LowerDistrict.BAR_DRINKS[drinkId].price);
            assert.equal(setup.LowerDistrict.bottlePrice(drinkId), 9 * glassPrice);
            assert.equal(setup.LowerDistrict.buyBarBottle(drinkId), true);
            const ix = setup.Economy.inventory().indexOf(id);
            assert(ix >= 0);
            assert.equal(setup.SpiritBottles.portionsAt(ix), 10);
            assert.equal(setup.SpiritBottles.isSealedAt(ix), true);
            const spent = setup.LowerDistrict.bottlePrice(drinkId);
            assert(spent < glassPrice * 10);
            const consumed = setup.Inventory.consumeProvision(id, ix);
            assert.equal(consumed, true);
            assert.equal(setup.SpiritBottles.portionsAt(ix), 9);
            assert.equal(setup.SpiritBottles.isSealedAt(ix), false);
            assert.equal(setup.Economy.inventory()[ix], id);
            const snapshot = JSON.parse(JSON.stringify(State.variables));
            State.variables = snapshot;
            assert.equal(setup.SpiritBottles.portionsAt(ix), 9);
            const beforeCount = setup.Economy.inventory().length;
            for (let shot = 0; shot < 9; shot++) assert.equal(setup.Inventory.consumeProvision(id, setup.Economy.inventory().indexOf(id)), true);
            assert.equal(setup.Economy.inventory().length, beforeCount - 1);
        }
    });

    testAt(335.2, "v338: a partially consumed bottle cannot be gifted, but a separate sealed copy can", () => {
        reset({ inventory: ["strongSpiritFlask", "strongSpiritFlask", "foodRation"] });
        assert.equal(setup.SpiritBottles.sealedCount("strongSpiritFlask"), 2);
        setup.Inventory.consumeProvision("strongSpiritFlask", 0);
        assert.equal(setup.SpiritBottles.portionsAt(0), 9);
        assert.equal(setup.SpiritBottles.portionsAt(1), 10);
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18);
        adult.alcoholHabit = "dependent";
        const gift = setup.SocialActions.availableGifts(adult).find(g => g.id === "strongSpiritFlask");
        assert(gift && gift.count === 1);
        assert(setup.SocialActions.giftScore(adult, setup.SocialActions.giftDefinition("strongSpiritFlask")) >= 6);
        assert.equal(setup.SocialActions.consumeGift("strongSpiritFlask"), true);
        assert.equal(setup.SpiritBottles.sealedCount("strongSpiritFlask"), 0);
        assert.equal(setup.SpiritBottles.portionsAt(0), 9);
        assert(!setup.SocialActions.availableGifts(adult).some(g => g.id === "strongSpiritFlask"));
        assert.equal(setup.SocialActions.consumeGift("strongSpiritFlask"), false);
    });

    testAt(335.3, "v338: healthy adults reject alcohol, while dependent adults welcome expensive sealed bottles", () => {
        reset({ inventory: ["whiteDeathRakiaFlask", "mushroomBeerFlask"] });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18);
        const gift = setup.SocialActions.giftDefinition("whiteDeathRakiaFlask");
        assert(gift);
        adult.alcoholHabit = "healthy";
        assert(setup.SocialActions.giftScore(adult, gift) < -2);
        adult.alcoholHabit = "dependent";
        assert(setup.SocialActions.giftScore(adult, gift) >= 10);
        adult.alcoholHabit = "ordinary";
        assert(setup.SocialActions.giftScore(adult, gift) >= 2);
        const child = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) < 18);
        assert(child);
        assert(!setup.SocialActions.availableGifts(child).some(g => ["mushroomBeerFlask", "whiteDeathRakiaFlask"].includes(g.id)));
    });

    testAt(335.4, "v338: older street/adulterated water saves become diluted with hidden contamination preserved", () => {
        reset({ inventory: ["myceliumWaterFlask", "myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "clean" });
        setup.Drugs.registerCarriedDose({ quality: "adulterated" });
        const state = setup.Drugs.ensure();
        state.carriedLots[0].quality = "street";
        state.carriedLots[1].quality = "adulterated";
        delete state.carriedLots[1].contaminated;
        State.variables = JSON.parse(JSON.stringify(State.variables));
        const restored = setup.Drugs.ensure();
        assert.deepEqual(restored.carriedLots.map(lot => lot.quality), ["diluted", "diluted"]);
        assert.equal(restored.carriedLots[0].contaminated, false);
        assert.equal(restored.carriedLots[1].contaminated, true);
        assert.equal(setup.Drugs.SUBSTANCES.myceliumWater.qualityOrder.length, 3);
    });

    testAt(336, "anti-drug gift reactions can escalate into a denunciation confrontation with four distinct responses", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(adult);
        const profile = setup.Drugs.ensureNPCProfile(adult);
        profile.stance = "opposed";
        profile.use = "none";
        profile.hypocrisy = false;
        const originalReaction = setup.Clandestine.playerDrugGiftReaction;
        setup.Clandestine.playerDrugGiftReaction = () => "report";
        try {
            const threat = setup.SocialActions.resolveGift(adult, "drugWater:street");
            assert.equal(threat.mode, "drugGiftReportThreat");
            assert.equal(setup.Drugs.inventoryDoseCount(), 1, "Threatening to report must not consume the offered flask before the player chooses a response");
            const mode = setup.ConversationProviders.mode(adult, threat, {});
            const ids = mode.groups.flatMap(group => group.actions.map(action => action.id));
            assert(ids.includes("drugTrade:giftThreatIntimidate"));
            assert(ids.includes("drugTrade:giftThreatApologize"));
            assert(ids.includes("drugTrade:giftThreatPlayDumb"));
            assert(ids.includes("drugTrade:giftThreatFight"));
        } finally {
            setup.Clandestine.playerDrugGiftReaction = originalReaction;
        }
    });

    testAt(337, "drug-gift intimidation and playing dumb use their intended social resolution while apology can rely on an existing strong relationship", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(adult);
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = (_person, options) => {
            if (options.debugLabel === "silence drug gift report") assert(options.skills.intimidation >= 6);
            if (options.debugLabel === "play dumb about drug gift") assert(options.skills.persuasion >= 6);
            return { outcome: "success", success: true };
        };
        try {
            const beforeReports = setup.Clandestine.ensure().denunciations;
            setup.Clandestine.resolveDrugGiftIntimidation(adult, "street");
            setup.Clandestine.resolveDrugGiftPlayDumb(adult, "street");
            assert.equal(setup.Clandestine.ensure().denunciations, beforeReports);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }

        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const friend = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(friend);
        Object.assign(setup.Reputation.individual.ensure(friend), { familiarity: 70, affinity: 70, trust: 70, respect: 40, resentment: 0 });
        const beforeReports = setup.Clandestine.ensure().denunciations;
        const apology = setup.Clandestine.resolveDrugGiftApology(friend, "street");
        assert(apology && setup.Clandestine.ensure().denunciations === beforeReports, "A genuinely strong relationship should be able to save the player without a skill check");
    });

    testAt(338, "beating a would-be drug informant launches the real fight minigame; victory buys silence while defeat leads to a report", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adult = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(adult);
        const launch = setup.Clandestine.launchDrugGiftSilencingFight(adult, "street");
        assert.equal(launch.launchFight, true);
        assert.equal(launch.fight.opponent.id, adult.id);
        assert.equal(launch.fight.context, "drugGiftSilencing");
        const beforeReports = setup.Clandestine.ensure().denunciations;
        setup.Clandestine.resolveDrugGiftSilencingFight(adult, "street", { outcome: "win" });
        assert.equal(setup.Clandestine.ensure().denunciations, beforeReports);
        assert(setup.Reputation.individual.ensure(adult).fear > 0);

        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const target = setup.Drugs.ensureNPCProfiles().find(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        const reportsBeforeLoss = setup.Clandestine.ensure().denunciations;
        setup.Clandestine.resolveDrugGiftSilencingFight(target, "street", { outcome: "loss" });
        assert.equal(setup.Clandestine.ensure().denunciations, reportsBeforeLoss + 1);
        assert.equal(setup.Drugs.inventoryDoseCount(), 1, "A civilian who escapes to report the player should not magically confiscate the flask");
    });


    testAt(339, "drug-gift baseline reactions distinguish dependent users, anti-drug residents and relationship protection", () => {
        reset({ inventory: ["myceliumWaterFlask"] });
        setup.Drugs.registerCarriedDose({ quality: "street", sourceNetwork: "streetDealers" });
        const adults = setup.Drugs.ensureNPCProfiles().filter(person => Number(person.age) >= 18 && !["guard", "official", "adviser", "clerk"].includes(person.occupation));
        assert(adults.length >= 2);
        const user = adults[0];
        const opponent = adults[1];
        Object.assign(setup.Drugs.ensureNPCProfile(user), { use: "dependent", dependence: 80, stance: "neutral", hypocrisy: false });
        Object.assign(setup.Reputation.individual.ensure(user), { familiarity: 50, affinity: 50, trust: 45, respect: 20, resentment: 0 });
        Object.assign(setup.Drugs.ensureNPCProfile(opponent), { use: "none", dependence: 0, stance: "opposed", hypocrisy: false });
        Object.assign(setup.Reputation.individual.ensure(opponent), { familiarity: 0, affinity: -30, trust: -25, respect: -10, resentment: 20 });
        const originalRandomInt = setup.Utils.randomInt;
        try {
            setup.Utils.randomInt = (min) => min;
            assert.equal(setup.Clandestine.playerDrugGiftReaction(user), "accept", "A dependent friend should readily accept a desired dose");
            assert.equal(setup.Clandestine.playerDrugGiftReaction(opponent), "warning", "The first anti-drug response band must be refusal/warning rather than accidental acceptance");
            setup.Utils.randomInt = (_min, max) => max;
            assert.equal(setup.Clandestine.playerDrugGiftReaction(opponent), "report", "A hostile anti-drug resident must be capable of choosing denunciation");
            Object.assign(setup.Reputation.individual.ensure(opponent), { familiarity: 80, affinity: 70, trust: 70, respect: 45, resentment: 0 });
            setup.Utils.randomInt = (min) => min;
            assert.equal(setup.Clandestine.playerDrugGiftReaction(opponent), "warning", "Strong affinity should protect the player from immediate denunciation while preserving the NPC's anti-drug stance");
        } finally {
            setup.Utils.randomInt = originalRandomInt;
        }
    });

}
