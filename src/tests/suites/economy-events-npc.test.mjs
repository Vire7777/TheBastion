export function registerEconomyEventsNpcTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;

    testAt(44, "seven-day base economy preserves career guarantees and casual offer variety", () => {
        reset();
        const grade = setup.CentralSquare.MARKET_GRADES[0];
        assert(grade.salary > 0);
        assert(grade.ration >= 1);
        const sevenDayPay = grade.salary * 7;
        const sevenDayRations = grade.ration * 7;
        assert(sevenDayPay >= 7);
        assert(sevenDayRations >= 7);
        State.variables.inventory = Array.from({ length: setup.Inventory.capacity() }, (_, index) => `capacity-test-${index}`);
        State.variables.foodRations = 0;
        const beforeCount = setup.Inventory.count();
        assert.equal(setup.Careers.grantRations(1), 1);
        assert.equal(State.variables.foodRations, 1);
        assert.equal(setup.Inventory.count(), beforeCount + 1);

        for (let day = 1; day <= 7; day += 1) {
            State.variables.day = day;
            const offers = setup.CasualWork.offerIds(1, Object.keys(setup.EntranceBarracks.CASUAL_JOBS));
            assert(offers.length >= 0 && offers.length <= 2);
            assert.equal(offers.length, new Set(offers).size);
        }
    });
    testAt(44.1, "dirty economy generates persistent daily supply pressure across all economic sectors", () => {
        reset({ day: 4, hour: 8, minute: 0, bastionStatus: "newArrival" });
        const first = JSON.parse(JSON.stringify(setup.EconomicPressure.daily()));
        assert.equal(first.day, 4);
        for (const sector of setup.EconomicPressure.SECTORS) {
            assert(setup.EconomicPressure.SEVERITIES.includes(first.sectors[sector]), `Invalid scarcity state for ${sector}`);
        }
        assert(Object.values(first.sectors).some(value => value !== "normal"), "At least one supply chain must be strained each day");
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        assert.deepEqual(JSON.parse(JSON.stringify(setup.EconomicPressure.daily())), first, "A reload must preserve the day's economic pressure");
        const ordinary = setup.EconomicPressure.priceMultiplier("food", 4, { ignoreNewArrival: true });
        const outsider = setup.EconomicPressure.priceMultiplier("food", 4);
        assert(outsider >= ordinary * 1.14, "A new arrival must face a material outsider markup rather than a token surcharge");
    });

    testAt(44.15, "arrival seniority reuses existing reputations for credibility, exploitation and scapegoat pressure", () => {
        reset({ day: 2, hour: 9, minute: 0, bastionArrivalDay: 1, bastionStatus: "provisionalResident", districtReputation: { 7: 0 }, bastionReputation: 0 });
        const freshFactor = setup.Reputation.context.newcomerFactor();
        const freshTargeting = setup.Reputation.context.newcomerTargeting(7);
        const freshScapegoat = setup.Reputation.context.scapegoatChance(null, 7, { baseChance: 18 });
        const freshMarkup = setup.EconomicPressure.priceMultiplier("food", 7, { ignoreNewArrival: false });
        assert(freshFactor > 0.95, "Administrative residence must not erase recent-arrival context");
        assert(freshTargeting > 0.90, "A socially unknown recent arrival remains an attractive target");

        State.variables.day = 61;
        const establishedFactor = setup.Reputation.context.newcomerFactor();
        const establishedScapegoat = setup.Reputation.context.scapegoatChance(null, 7, { baseChance: 18 });
        const establishedMarkup = setup.EconomicPressure.priceMultiplier("food", 7, { ignoreNewArrival: false });
        assert(establishedFactor < freshFactor * 0.35, "Time in the Bastion should reduce the newcomer bias without creating a new reputation");
        assert(establishedScapegoat < freshScapegoat, "Seniority should make an otherwise identical player less convenient to blame");
        assert(establishedMarkup < freshMarkup, "Economic newcomer exploitation should fade with seniority");

        State.variables.day = 2;
        State.variables.districtReputation = { 7: 70 };
        State.variables.bastionReputation = 35;
        const protectedTargeting = setup.Reputation.context.newcomerTargeting(7);
        const protectedScapegoat = setup.Reputation.context.scapegoatChance(null, 7, { baseChance: 18 });
        assert(protectedTargeting < freshTargeting * 0.55, "Strong existing reputations should protect even a very recent arrival");
        assert(protectedScapegoat < freshScapegoat, "The shared scapegoat calculation must respect district and Bastion reputation");

        State.variables.districtReputation = { 7: -45 };
        State.variables.bastionReputation = -20;
        const exposedTargeting = setup.Reputation.context.newcomerTargeting(7);
        assert(exposedTargeting > freshTargeting, "Bad public standing should compound recent-arrival vulnerability");
    });

    testAt(44.2, "essential market credit creates a persistent payable debt instead of free supplies", () => {
        reset({ day: 2, hour: 9, minute: 0, money: 0, bastionStatus: "resident", districtReputation: { 4: 0 } });
        const market = setup.CentralSquare.ensure();
        market.stock.foodRation = Math.max(2, Number(market.stock.foodRation) || 0);
        const beforeFood = setup.Economy.supply("foodRations");
        assert.equal(setup.CentralSquare.canBuyItemOnCredit("foodRation"), true);
        assert.equal(setup.CentralSquare.buyItemOnCredit("foodRation"), true);
        assert.equal(setup.Economy.supply("foodRations"), beforeFood + 1);
        const debts = setup.EconomicPressure.debts();
        assert.equal(debts.length, 1);
        assert.equal(debts[0].creditorId, "centralMarket");
        assert(debts[0].amount > 0 && debts[0].fee >= 1);
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        assert.equal(setup.EconomicPressure.debts()[0].amount, debts[0].amount);
    });

    testAt(44.3, "ordinary debts can be paid and overdue debts add pressure without ending the run", () => {
        reset({ day: 3, hour: 8, minute: 0, money: 20, districtReputation: { 9: 0 }, bastionReputation: 0 });
        const now = setup.WorldState.absoluteMinute();
        const debt = setup.EconomicPressure.addDebt({
            creditorId: "communalRestaurant", creditorKey: "economy.creditor.communalRestaurant", locationId: 9,
            principal: 5, fee: 1, dueMinute: now + 60, reasonKey: "economy.debt.reason.mealCredit"
        });
        assert.equal(debt.amount, 6);
        assert.equal(setup.EconomicPressure.payDebt(debt.id, 2), 2);
        assert.equal(setup.Economy.tokens(), 18);
        const remaining = setup.EconomicPressure.debts()[0];
        assert.equal(remaining.amount, 4);
        setAbsoluteMinute(now + 61, 9);
        setup.EconomicPressure.processOverdueDebts();
        const overdue = setup.EconomicPressure.debts()[0];
        assert.equal(overdue.status, "overdue");
        assert.equal(overdue.amount, 5, "The first overdue processing adds one late token");
        assert.equal(setup.Reputation.district.get(9), -2);
        assert.equal(setup.Reputation.bastion.get(), -1);
        assert.equal(Boolean(setup.Survival.ensure().dead), false);
        assert.equal(Boolean(setup.Survival.ensure().expelled), false);
        assert.equal(setup.EconomicPressure.canTakeCredit("communalRestaurant", 9, 1), false, "An overdue creditor stops extending credit");
    });

    testAt(44.4, "wage settlement can withhold tokens or substitute food/water without stacking both penalties on one shift", () => {
        const originalChance = setup.RNG.chance;
        const originalInt = setup.RNG.int;
        const originalPick = setup.RNG.pick;
        try {
            reset({ day: 5, hour: 17, minute: 0, money: 0, foodRations: 0, waterFlasks: 0, bastionStatus: "newArrival", districtReputation: { 7: -12 } });
            setup.RNG.chance = () => true;
            setup.RNG.int = (minimum) => minimum;
            setup.RNG.pick = values => values[0];
            const withheld = setup.EconomicPressure.settleWage(10, { locationId: 7, grade: 0, standing: -10, rations: 1 });
            assert.equal(withheld.nominal, 10);
            assert.equal(withheld.withheld, 2, "A predatory employer may target a new arrival with a heavier deduction");
            assert.equal(withheld.substituted, 0, "A wage deduction must not stack with an in-kind substitution on the same shift");
            assert.equal(withheld.pay, 8);
            assert.equal(setup.Economy.tokens(), 8);
            assert.equal(withheld.ration, 1);
            assert.equal(withheld.dirty, true);
            assert(setup.EconomicPressure.settlementText(withheld).length > 20);

            reset({ day: 5, hour: 17, minute: 0, money: 0, foodRations: 0, waterFlasks: 0, bastionStatus: "resident", districtReputation: { 7: 0 } });
            let chanceCall = 0;
            setup.RNG.chance = () => (++chanceCall === 1 ? false : true);
            const mixed = setup.EconomicPressure.settleWage(10, { locationId: 7, grade: 0, standing: 0, rations: 1 });
            assert.equal(mixed.withheld, 0);
            assert.equal(mixed.substituted, 1);
            assert.equal(mixed.pay, 9);
            assert.equal(setup.Economy.tokens(), 9);
            assert.equal(mixed.ration, 2, "One normal ration plus one token substituted in kind");
            assert.equal(mixed.dirty, true);
        } finally {
            setup.RNG.chance = originalChance;
            setup.RNG.int = originalInt;
            setup.RNG.pick = originalPick;
        }
    });

    testAt(44.5, "regular career pay and essential prices are routed through the shared dirty-economy layer", () => {
        const careerFiles = [
            "45-central-square/40-central-square-career.js", "46-workshops/40-workshops-career.js",
            "47-insect-works/40-insect-works-career.js", "48-mycelium-works/40-mycelium-works-career.js",
            "49-communal-restaurant/40-communal-restaurant-career.js", "49-warehouses/40-warehouses-career.js",
            "70-infirmary/40-infirmary-career.js", "86-entrance-barracks/40-entrance-barracks-career.js"
        ];
        for (const relative of careerFiles) {
            const text = fs.readFileSync(path.join(JAVASCRIPT, relative), "utf8");
            assert(text.includes("EconomicPressure.settleWage"), `Missing dirty wage routing in ${relative}`);
        }
        for (const relative of [
            "45-central-square/30-central-square-economy.js", "49-communal-restaurant/30-communal-restaurant-economy.js",
            "70-infirmary/30-infirmary-economy.js", "46-workshops/30-workshops-economy.js",
            "49-warehouses/30-warehouses-economy.js", "80-housing/12-housing-economy.js"
        ]) {
            const text = fs.readFileSync(path.join(JAVASCRIPT, relative), "utf8");
            assert(text.includes("EconomicPressure.price"), `Missing scarcity pricing in ${relative}`);
        }
    });

    testAt(44.6, "NPC behavioural profiles are stable, bounded and individualized", () => {
        reset({ day: 6, hour: 11, minute: 0, locationId: 4, location: "centralSquare" });
        const adults = setup.NPC.ensurePopulation().filter(person => Number(person.age) >= 18).slice(0, 3);
        assert.equal(adults.length, 3);
        const snapshots = adults.map(person => JSON.parse(JSON.stringify(setup.NPCBehaviour.ensure(person))));
        for (const profile of snapshots) {
            assert.equal(profile.version, 1);
            assert.equal(profile.motivations.length, 3);
            assert.equal(new Set(profile.motivations).size, 3);
            for (const id of setup.NPCBehaviour.DIMENSIONS) {
                assert(Number.isFinite(profile.dimensions[id]));
                assert(profile.dimensions[id] >= 0 && profile.dimensions[id] <= 100, `${id} must remain on the 0-100 scale`);
            }
        }
        assert(snapshots.some((profile, index) => index > 0 && JSON.stringify(profile.dimensions) !== JSON.stringify(snapshots[0].dimensions)), "Procedural residents should not all receive the same behavioural profile");
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        const restored = setup.NPC.personById(adults[0].id);
        assert.deepEqual(JSON.parse(JSON.stringify(setup.NPCBehaviour.ensure(restored))), snapshots[0], "Behavioural identity must survive save/reload serialization");
    });

    testAt(44.65, "NPC motivations materially bias help, exploitation and grudges", () => {
        reset({ day: 6, hour: 11, minute: 0, money: 1, hunger: 70, thirst: 20, locationId: 4, location: "centralSquare", bastionStatus: "newArrival" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 30;
        relation.affinity = 10;
        relation.trust = 10;
        person.behaviourProfile = {
            version: 1,
            dimensions: { opportunism: 55, loyalty: 55, vindictiveness: 55, riskTolerance: 55, dominance: 55, compassion: 55 },
            motivations: ["duty", "affection", "family"]
        };
        const helpful = setup.NPCBehaviour.aidScore(person);
        const exploitWithoutMoney = setup.NPCBehaviour.exploitationScore(person);
        person.behaviourProfile.motivations = ["money", "power", "status"];
        const exploitDriven = setup.NPCBehaviour.exploitationScore(person);
        const aidWithoutCareMotives = setup.NPCBehaviour.aidScore(person);
        assert(helpful > aidWithoutCareMotives, "Care-oriented motives must increase the likelihood of helping");
        assert(exploitDriven > exploitWithoutMoney, "Money/power/status motives must increase exploitative pressure");
        setup.NPCMemory.record(person, { source: "test", type: "insult", valence: -1, weight: 7, tags: ["hostility"] });
        const powerGrudge = setup.NPCBehaviour.grudgeScore(person);
        person.behaviourProfile.motivations = ["security", "curiosity", "duty"];
        assert(powerGrudge > setup.NPCBehaviour.grudgeScore(person), "Power/status motives must make a grudge more salient");
    });

    testAt(44.7, "NPC social memory stores significant detected interactions without omniscience or save bloat", () => {
        reset({ day: 4, hour: 13, minute: 0, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        assert(person);
        const relation = setup.Reputation.individual.ensure(person);
        const before = Object.assign({}, relation);
        relation.affinity -= 5;
        setup.NPCMemory.notePlayerAction(person, "insult", before, relation);
        assert.equal(setup.NPCMemory.strongest(person, -1).type, "insult");

        const unchanged = Object.assign({}, relation);
        const hidden = setup.NPCMemory.notePlayerAction(person, "pickpocket", unchanged, Object.assign({}, unchanged));
        assert.equal(hidden, null, "An undetected successful pickpocket must not become supernatural NPC knowledge");
        const caught = Object.assign({}, unchanged, { trust: Number(unchanged.trust) - 10, resentment: Number(unchanged.resentment) + 5 });
        assert(setup.NPCMemory.notePlayerAction(person, "pickpocket", unchanged, caught));

        for (let index = 0; index < 20; index += 1) {
            State.variables.day = 5 + index;
            setup.NPCMemory.record(person, { source: `test:${index}`, type: `test-${index}`, valence: index % 2 ? 1 : -1, weight: 1 + (index % 10), tags: ["test"] });
        }
        assert(setup.NPCMemory.ensure(person).entries.length <= setup.NPCMemory.LIMIT, "Meaningful memory must remain capped");
    });

    testAt(44.75, "real gifts enter persistent NPC memory in both directions", () => {
        reset({ day: 7, hour: 12, minute: 0, money: 10, foodRations: 2, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.affinity = 35;
        relation.trust = 20;
        setup.Economy.setSupply("foodRations", 2);
        person.occupation = "cook";
        const originalScore = setup.InteractionResolution.score;
        setup.InteractionResolution.score = () => ({ total: 10 });
        setup.SocialActions.resolveGift(person, "food");
        setup.InteractionResolution.score = originalScore;
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "gift"), "An accepted player gift must become a remembered act");
        setup.SocialActions.giveNpcGiftToPlayer(person);
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "npcGift"), "NPC generosity must also become part of shared history");
    });

    testAt(44.8, "favours create a persistent social obligation that can be honoured or burned", () => {
        reset({ day: 8, hour: 10, minute: 0, locationId: 7, location: "warehouses" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 25;
        assert.equal(setup.NPCMemory.addFavorOwed(person, 1, "testFavor"), 1);
        const initiative = setup.NPCInitiatives.typeFor(person);
        assert(initiative && initiative.type === "callFavor", "An owed favour should become an actionable NPC motive");
        assert.equal(setup.NPCMemory.settleFavor(person, 1, true), 0);
        assert.equal(setup.NPCMemory.strongest(person, 1).type, "favorHonoured");
        setup.NPCMemory.addFavorOwed(person, 1, "testFavorTwo");
        assert.equal(setup.NPCMemory.settleFavor(person, 1, false), 0);
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "favorRefused"));
    });

    testAt(44.9, "private NPC loans reuse dirty-economy debts and repayment returns money plus social trust to the creditor", () => {
        reset({ day: 3, hour: 12, minute: 0, money: 10, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        setup.NPC.revealPublicName(person);
        const profile = setup.SocialActions.ensureProfile(person);
        profile.wallet = 3;
        const relation = setup.Reputation.individual.ensure(person);
        const trustBefore = Number(relation.trust) || 0;
        const debt = setup.EconomicPressure.addDebt({
            creditorId: `npc:${person.id}`,
            creditorKey: "economy.creditor.person",
            creditorPersonId: person.id,
            creditorName: `${person.firstName} ${person.lastName}`,
            locationId: 4,
            principal: 4,
            fee: 1,
            reasonKey: "economy.debt.reason.npcLoan"
        });
        assert.equal(setup.EconomicPressure.creditorLabel(debt), `${person.firstName} ${person.lastName}`);
        assert.equal(setup.EconomicPressure.payDebt(debt.id), 5);
        assert.equal(setup.EconomicPressure.debtById(debt.id), null);
        assert.equal(profile.wallet, 8, "Tokens repaid to a resident must return to that resident's wallet");
        assert((Number(relation.trust) || 0) > trustBefore);
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "debtRepaid"));
    });

    testAt(44.95, "spontaneous NPC initiatives prioritize obligations, vulnerability and personal history", () => {
        reset({ day: 10, hour: 14, minute: 0, money: 0, hunger: 72, thirst: 35, locationId: 4, location: "centralSquare", bastionStatus: "newArrival" });
        const population = setup.NPC.ensurePopulation();
        const person = population.find(candidate => Number(candidate.age) >= 18);
        population.forEach(candidate => {
            if (!candidate.state) candidate.state = {};
            candidate.state.currentLocation = candidate.id === person.id ? 4 : 10;
        });
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 35;
        relation.affinity = 25;
        relation.trust = 25;
        person.behaviourProfile = {
            version: 1,
            dimensions: { opportunism: 20, loyalty: 85, vindictiveness: 15, riskTolerance: 40, dominance: 25, compassion: 92 },
            motivations: ["affection", "duty", "security"]
        };
        setup.NPCMemory.ensure(person).lastSpontaneousDay = null;
        let choice = setup.NPCInitiatives.bestCandidate(4);
        assert(choice && choice.person.id === person.id);
        assert.equal(choice.initiative.type, "aid", "A compassionate familiar resident should react to obvious vulnerability with aid");

        setup.NPCMemory.addFavorOwed(person, 1, "priorityTest");
        assert.equal(setup.NPCInitiatives.typeFor(person).type, "callFavor", "An existing social obligation must outrank optional help");
        setup.NPCMemory.settleFavor(person, 1, true);
        const debt = setup.EconomicPressure.addDebt({
            creditorId: `npc:${person.id}`, creditorKey: "economy.creditor.person", creditorPersonId: person.id,
            creditorName: `${person.firstName} ${person.lastName}`, locationId: 4, principal: 2, fee: 0,
            dueMinute: setup.WorldState.absoluteMinute() + 60, reasonKey: "economy.debt.reason.npcLoan"
        });
        assert.equal(setup.NPCInitiatives.typeFor(person).type, "debtDemand", "A debt due within twelve hours must become the resident's first concern");
        assert(setup.ContextEvents.definition("npc_spontaneous_approach"));
        setup.NPCInitiatives.markOpened(person, "debtDemand");
        assert.equal(setup.NPCInitiatives.personAvailable(person), true, "A resident must remain eligible after an approach; there is no hard personal cooldown");
        setup.NPCInitiatives.markOpened(person, "debtDemand");
        assert.equal(setup.NPCInitiatives.ensure().count, 2, "Multiple spontaneous NPC initiatives may occur on the same day");
        assert.equal(setup.EconomicPressure.debtById(debt.id).id, debt.id);
    });

    testAt(44.96, "NPC pseudo-economy derives a plausible financial band from work, status and household burden", () => {
        reset({ day: 4, hour: 12, minute: 0, locationId: 4, location: "centralSquare" });
        const population = setup.NPC.ensurePopulation();
        const adult = population.find(person => Number(person.age) >= 30);
        const minor = population.find(person => Number(person.age) < 18);
        adult.occupation = "adviser";
        adult.homeLocation = 13;
        adult.socialLinks = Array.isArray(adult.socialLinks) ? adult.socialLinks.filter(link => !link.roles.includes("parent")) : [];
        const withoutDependent = setup.NPCEconomy.target(adult);
        if (minor) adult.socialLinks.push({ targetId: minor.id, roles: ["parent"] });
        const withDependent = setup.NPCEconomy.target(adult);
        assert(withoutDependent.center >= 20, "A high-tier Upper District occupation should have a materially higher cash target");
        if (minor) assert(withDependent.center < withoutDependent.center, "Supporting a minor should lower disposable personal wealth");
        assert(withDependent.minimum < withDependent.maximum);
        assert(withDependent.reserve >= 1 && withDependent.reserve <= withDependent.maximum);
    });

    testAt(44.97, "NPC cash drifts slowly toward its band without erasing robbery or large gifts", () => {
        reset({ day: 6, hour: 9, minute: 0, locationId: 8, location: "workshops" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 25);
        person.occupation = "blacksmith";
        person.homeLocation = 10;
        const profile = setup.SocialActions.ensureProfile(person);
        const economy = setup.NPCEconomy.ensure(person);
        profile.wallet = 0;
        economy.lastProcessedDay = 6;
        const target = setup.NPCEconomy.target(person);
        assert.equal(setup.NPCEconomy.cashStatus(person), "broke");
        setup.NPCEconomy.processPersonDay(person, 7);
        assert(profile.wallet >= 1 && profile.wallet <= setup.NPCEconomy.MAX_DAILY_CASH_DRIFT, "An employed ruined resident should recover only gradually");
        assert(profile.wallet < target.minimum, "One day must not magically restore a robbed resident to normal wealth");

        profile.wallet = target.maximum + 30;
        economy.lastProcessedDay = 7;
        const before = profile.wallet;
        setup.NPCEconomy.processPersonDay(person, 8);
        assert(before - profile.wallet >= 1 && before - profile.wallet <= setup.NPCEconomy.MAX_DAILY_CASH_DRIFT, "Excess wealth should decay slowly rather than reset to the target");
        assert(profile.wallet > target.maximum, "A large player gift must remain economically visible after one day");
    });

    testAt(44.98, "NPC food and water gifts consume real spare stocks and player gifts replenish them", () => {
        reset({ day: 9, hour: 11, minute: 0, foodRations: 0, waterFlasks: 0, locationId: 9, location: "communalRestaurant" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const economy = setup.NPCEconomy.ensure(person);
        economy.foodStock = 1;
        economy.waterStock = 1;
        const foodBefore = setup.Economy.supply("foodRations");
        assert.equal(setup.NPCInitiatives.grantNeed(person, "food", 2), 1);
        assert.equal(setup.Economy.supply("foodRations"), foodBefore + 1);
        assert.equal(setup.NPCEconomy.stock(person, "food"), 0, "Food given to the player must leave the resident's spare stock");
        setup.SocialActions.transferGiftToNpc(person, { id: "food", value: 5 });
        assert.equal(setup.NPCEconomy.stock(person, "food"), 1, "Food gifted by the player should become an actual resident resource");
    });

    testAt(44.99, "NPC loans respect personal reserves and poverty changes social behaviour", () => {
        reset({ day: 10, hour: 13, minute: 0, money: 0, hunger: 70, locationId: 4, location: "centralSquare", bastionStatus: "newArrival" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        person.occupation = "vendor";
        const profile = setup.SocialActions.ensureProfile(person);
        const target = setup.NPCEconomy.target(person);
        profile.wallet = target.reserve;
        const poorAid = setup.NPCBehaviour.aidScore(person);
        const poorExploit = setup.NPCBehaviour.exploitationScore(person);
        assert.equal(setup.NPCEconomy.cashStatus(person), target.reserve < target.minimum ? "broke" : setup.NPCEconomy.statusFrom(target.reserve, target));
        assert.equal(setup.NPCEconomy.loanCapacity(person), 0, "A resident at their protected reserve must not lend it away");

        profile.wallet = target.maximum + 8;
        const flushAid = setup.NPCBehaviour.aidScore(person);
        const flushExploit = setup.NPCBehaviour.exploitationScore(person);
        assert.equal(setup.NPCEconomy.cashStatus(person), "flush");
        assert(setup.NPCEconomy.loanCapacity(person) > 0);
        assert(flushAid > poorAid, "Having spare means should make generosity mechanically easier");
        assert(flushExploit < poorExploit, "Financial desperation should increase opportunistic pressure");
    });

    testAt(44.995, "NPC pseudo-economy is processed once per new world day and survives serialization", () => {
        reset({ day: 2, hour: 23, minute: 45, locationId: 4, location: "centralSquare", bastionMapSeen: true });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        person.occupation = "porter";
        const profile = setup.SocialActions.ensureProfile(person);
        const economy = setup.NPCEconomy.ensure(person);
        profile.wallet = 0;
        economy.lastProcessedDay = 2;
        const world = setup.NPCEconomy.worldState();
        world.lastProcessedDay = 2;
        world.initialized = true;
        setAbsoluteMinute(2 * 1440, 4);
        setup.NPCEconomy.onTimeStep();
        assert.equal(setup.NPCEconomy.worldState().lastProcessedDay, 3);
        assert.equal(setup.NPCEconomy.ensure(person).lastProcessedDay, 3);
        const after = profile.wallet;
        setup.NPCEconomy.onTimeStep();
        assert.equal(profile.wallet, after, "Repeated time hooks on the same day must not pay the resident twice");
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        const restored = setup.NPC.personById(person.id);
        assert.equal(setup.NPCEconomy.ensure(restored).lastProcessedDay, 3);
        assert.equal(setup.SocialActions.ensureProfile(restored).wallet, after);
        assert(setup.WorldTimeHooks.list().some(hook => hook.id === "npcPersonalEconomy"));
    });

    testAt(44.996, "NPC wealth cues are visible through underused economic skills rather than Observation", () => {
        reset({ day: 4, hour: 12, minute: 0, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const character = setup.CharacterCreation.ensureCharacter();
        character.skillAllocations = character.skillAllocations || {};
        for (const id of ["appraisal", "streetwise", "preservation", "crafting", "observation"]) character.skillAllocations[id] = 0;
        character.skillAllocations.appraisal = 5;
        character.skillAllocations.observation = 5;
        const profile = setup.SocialActions.ensureProfile(person);
        profile.wallet = 0;
        const poor = setup.NPCEconomy.financialSign(person);
        assert(poor && poor.status === "broke");
        assert.equal(poor.skill, "appraisal", "Observation must not be used by the new economic-reading layer");
        assert.equal(poor.key, "npc.economy.sign.broke.appraisal");
        profile.wallet = setup.NPCEconomy.target(person).maximum + 20;
        const rich = setup.NPCEconomy.financialSign(person);
        assert(rich && rich.status === "flush");
        const worldSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world", "10-world-system.js"), "utf8");
        const conversationSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world", "11-world-conversation-ui.js"), "utf8");
        assert(worldSource.includes("NPCEconomy.financialSign"));
        assert(conversationSource.includes("NPCEconomy.financialSign"));
    });

    testAt(44.997, "active sabotage creates real temporary economic pressure on affected NPC workers", () => {
        reset({ day: 5, hour: 10, minute: 0, locationId: 8, location: "workshops", bastionMapSeen: true });
        setup.Sabotage.activate("forgeBellows", { source: "patientRoot", duration: 2, locationId: 8, severity: 1 });
        const population = setup.NPC.ensurePopulation().filter(candidate => Number(candidate.age) >= 18);
        const person = population.find(candidate => {
            candidate.workLocation = 8;
            return setup.NPCEconomy.externalPressureForDay(candidate, 5)?.cashDelta < 0;
        });
        assert(person, "At least one affected worker should deterministically lose earning power from a live sabotage effect");
        const economy = setup.NPCEconomy.ensure(person);
        const profile = setup.NPCEconomy.profile(person);
        profile.wallet = setup.NPCEconomy.target(person).center;
        economy.lastProcessedDay = 4;
        setup.NPCEconomy.processPersonDay(person, 5);
        const pressure = setup.NPCEconomy.recentExternalPressure(person, 0);
        assert(pressure && pressure.kind === "sabotage");
        assert.equal(pressure.effectId, "forgeBellows");
        assert.equal(pressure.source, "patientRoot", "Fanatic sabotage must remain connected to the downstream NPC hardship it causes");
    });

    testAt(44.998, "Burner tribute days can strip resources from individual residents and leave a story pressure marker", () => {
        reset({ day: 7, hour: 8, minute: 0, locationId: 2, location: "expeditionYard", bastionMapSeen: true });
        const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
        setup.ExpeditionYard.syncBurnerTributeSystem(yard);
        const population = setup.NPC.ensurePopulation().filter(candidate => Number(candidate.age) >= 18);
        const person = population.find(candidate => setup.NPCEconomy.burnerTributePressure(candidate, 7));
        assert(person, "A Burner levy should deterministically affect a meaningful subset of adult residents");
        const pressure = setup.NPCEconomy.burnerTributePressure(person, 7);
        assert.equal(pressure.kind, "burnerTribute");
        assert(pressure.cashDelta < 0 || pressure.foodLoss > 0 || pressure.waterLoss > 0);
        const economy = setup.NPCEconomy.ensure(person);
        economy.lastProcessedDay = 6;
        setup.NPCEconomy.processPersonDay(person, 7);
        assert.equal(setup.NPCEconomy.recentExternalPressure(person, 0)?.kind, "burnerTribute");
    });

    testAt(44.9985, "poor NPCs can ask the player for real resources and create a reciprocal social obligation", () => {
        reset({ day: 9, hour: 13, minute: 0, money: 10, foodRations: 2, waterFlasks: 1, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 20;
        relation.affinity = 5;
        const profile = setup.SocialActions.ensureProfile(person);
        profile.wallet = 0;
        const economy = setup.NPCEconomy.ensure(person);
        economy.lastHelpRequestDay = null;
        economy.foodStock = 1;
        economy.waterStock = 1;
        assert.equal(setup.NPCEconomy.canRequestHelp(person), true);
        assert.equal(setup.NPCInitiatives.typeFor(person).type, "requestHelp");
        const beforePlayer = setup.Economy.tokens();
        const beforeNpc = profile.wallet;
        const originalFinish = setup.NPCInitiatives.finish;
        setup.NPCInitiatives.finish = () => true;
        setup.NPCInitiatives.resolveRequestHelp({ initiativeType: "requestHelp", requestKind: "tokens", amount: 3 }, person, true);
        setup.NPCInitiatives.finish = originalFinish;
        assert.equal(setup.Economy.tokens(), beforePlayer - 3);
        assert.equal(profile.wallet, beforeNpc + 3);
        assert.equal(setup.NPCMemory.favorsFromNpc(person), 1);
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "playerHelpedNpc"));
    });

    testAt(44.9987, "NPCs can later repay player help with conserved resources or have the repayment waived", () => {
        reset({ day: 14, hour: 14, minute: 0, money: 1, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 30;
        const profile = setup.SocialActions.ensureProfile(person);
        const target = setup.NPCEconomy.target(person);
        profile.wallet = target.maximum + 10;
        setup.NPCMemory.addFavorFromNpc(person, 1, "testPlayerHelp");
        const initiative = setup.NPCInitiatives.typeFor(person);
        assert(initiative && initiative.type === "repayHelp");
        const before = setup.Economy.tokens();
        const originalFinish = setup.NPCInitiatives.finish;
        setup.NPCInitiatives.finish = () => true;
        setup.NPCInitiatives.resolveRepayHelp({ initiativeType: "repayHelp", aidKind: "tokens" }, person, "accept");
        assert(setup.Economy.tokens() > before);
        assert.equal(setup.NPCMemory.favorsFromNpc(person), 0);

        setup.NPCMemory.addFavorFromNpc(person, 1, "testWaiver");
        setup.NPCInitiatives.resolveRepayHelp({ initiativeType: "repayHelp", aidKind: "tokens" }, person, "waive");
        setup.NPCInitiatives.finish = originalFinish;
        assert.equal(setup.NPCMemory.favorsFromNpc(person), 0);
        assert(setup.NPCMemory.ensure(person).entries.some(entry => entry.type === "playerWaivedRepayment"));
    });

    testAt(44.9989, "economic-story guardrails stop repeated begging and stacked private loans", () => {
        reset({ day: 12, hour: 12, minute: 0, money: 0, locationId: 4, location: "centralSquare", bastionStatus: "newArrival" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const relation = setup.Reputation.individual.ensure(person);
        relation.familiarity = 30;
        relation.affinity = 15;
        const profile = setup.SocialActions.ensureProfile(person);
        profile.wallet = 0;
        const economy = setup.NPCEconomy.ensure(person);
        economy.lastHelpRequestDay = 10;
        assert.equal(setup.NPCEconomy.canRequestHelp(person), false, "A resident must not ask again inside the four-day request cooldown");
        economy.lastHelpRequestDay = 1;
        setup.NPCMemory.addFavorFromNpc(person, 2, "repeatHelpGuard");
        assert.equal(setup.NPCEconomy.canRequestHelp(person), false, "A resident already owing two favours must not keep farming player aid");

        setup.NPCMemory.ensure(person).favorsFromNpc = 0;
        profile.wallet = setup.NPCEconomy.target(person).maximum + 20;
        setup.EconomicPressure.addDebt({
            creditorId: `npc:${person.id}`, creditorPersonId: person.id, creditorName: `${person.firstName} ${person.lastName}`,
            locationId: 4, principal: 2, fee: 0, dueMinute: setup.WorldState.absoluteMinute() + 48 * 60,
            reasonKey: "economy.debt.reason.npcLoan"
        });
        assert.equal(setup.NPCInitiatives.debtsFor(person).length, 1);
        const result = setup.NPCInitiatives.typeFor(person);
        assert(!result || result.type !== "loanOffer", "A resident must never stack a second private loan while the first is still open");
    });

    testAt(44.999, "Burner tributes are announced three to seven days ahead and use tension at the actual announcement", () => {
        reset({ day: 1, hour: 8, minute: 0, locationId: 2, location: "expeditionYard", bastionMapSeen: true });
        const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
        yard.burners.tension = 82;
        const tribute = setup.ExpeditionYard.ensureBurnerTributeState(yard);
        setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, 21);
        assert(tribute.announcementLead >= 3 && tribute.announcementLead <= 7);
        assert.equal(tribute.initialDemand, null, "The demand must not exist publicly before its announcement day");
        setup.ExpeditionYard.processBurnerDay(yard, tribute.announcementDay - 1);
        assert.equal(tribute.initialDemand, null);
        setup.ExpeditionYard.processBurnerDay(yard, tribute.announcementDay);
        assert(tribute.initialDemand && tribute.currentDemand);
        assert.equal(tribute.tensionAtAnnouncement, 82);
        assert.deepEqual(tribute.initialDemand, setup.ExpeditionYard.generateBurnerDemand(21, 82));
        assert(setup.ExpeditionYard.burnerDemandHumanCount(tribute.initialDemand) >= 2);
    });

    testAt(44.9991, "late Burner revisions occur only in the final two days, strongly favour increases and allow rare favourable decreases", () => {
        let highRevision = null;
        for (let dueDay = 7; dueDay <= 700 && !highRevision; dueDay += 1) {
            const demand = setup.ExpeditionYard.generateBurnerDemand(dueDay, 90);
            highRevision = setup.ExpeditionYard.generateBurnerRevisionPlan(dueDay, 90, demand);
        }
        assert(highRevision, "High tension should produce at least one deterministic late revision in a broad scan");
        assert.equal(highRevision.direction, "increase");
        const highDue = (() => {
            for (let dueDay = 7; dueDay <= 700; dueDay += 1) {
                const plan = setup.ExpeditionYard.generateBurnerRevisionPlan(dueDay, 90, setup.ExpeditionYard.generateBurnerDemand(dueDay, 90));
                if (plan) return { dueDay, plan };
            }
            return null;
        })();
        assert(highDue && [1, 2].includes(highDue.dueDay - highDue.plan.day));
        assert(setup.ExpeditionYard.burnerDemandMagnitude(highDue.plan.after) >= setup.ExpeditionYard.burnerDemandMagnitude(setup.ExpeditionYard.generateBurnerDemand(highDue.dueDay, 90)));

        let favorableDecrease = null;
        for (let dueDay = 7; dueDay <= 2500 && !favorableDecrease; dueDay += 1) {
            const demand = setup.ExpeditionYard.generateBurnerDemand(dueDay, 10);
            const plan = setup.ExpeditionYard.generateBurnerRevisionPlan(dueDay, 10, demand);
            if (plan && plan.direction === "decrease") favorableDecrease = { dueDay, demand, plan };
        }
        assert(favorableDecrease, "Good relations should still permit a rare late reduction in a broad deterministic scan");
        assert([1, 2].includes(favorableDecrease.dueDay - favorableDecrease.plan.day));
        assert(setup.ExpeditionYard.burnerDemandMagnitude(favorableDecrease.plan.after) <= setup.ExpeditionYard.burnerDemandMagnitude(favorableDecrease.demand));
    });

    testAt(44.9992, "Burner extraction and gifts push Bastion prices and real market availability in opposite directions", () => {
        const findQuietDay = sector => {
            for (let day = 1; day <= 90; day += 1) if (setup.EconomicPressure.baseScoreFor(sector, day) === 0) return day;
            return 1;
        };
        const day = findQuietDay("food");
        reset({ day, hour: 9, minute: 0, locationId: 4, location: "centralSquare", bastionStatus: "resident" });
        const econ = setup.EconomicPressure.ensure();
        econ.influences = [];
        econ.daily.day = 0;
        const normalPrice = setup.EconomicPressure.price(10, "food", 0, { ignoreNewArrival: true });
        const normalAvailability = setup.EconomicPressure.adjustAvailability(10, "food");
        setup.ExpeditionYard.applyBurnerTributePressure(day, {
            children: 6, youngWomen: 4, youngMen: 3, adultWorkers: 3, olderAdults: 1,
            food: 30, water: 15, medicine: 4, fuel: 12, tools: 4, materials: 8
        });
        const badPrice = setup.EconomicPressure.price(10, "food", 0, { ignoreNewArrival: true });
        const badAvailability = setup.EconomicPressure.adjustAvailability(10, "food");
        assert(badPrice > normalPrice);
        assert(badAvailability < normalAvailability);

        econ.influences = [];
        econ.daily.day = 0;
        setup.ExpeditionYard.applyBurnerGiftPressure(day, { food: 40, rondes: 12, water: 12, medicine: 4, fuel: 18, tools: 4, materials: 8 }, "distribution");
        const goodPrice = setup.EconomicPressure.price(10, "food", 0, { ignoreNewArrival: true });
        const goodAvailability = setup.EconomicPressure.adjustAvailability(10, "food");
        assert(goodPrice < normalPrice);
        assert(goodAvailability > normalAvailability);
    });

    testAt(44.9993, "medical and meal availability visibly follow Bastion pressure instead of prices alone", () => {
        const quietDay = (() => {
            for (let day = 1; day <= 120; day += 1) {
                if (setup.EconomicPressure.baseScoreFor("medicine", day) === 0 && setup.EconomicPressure.baseScoreFor("food", day) === 0) return day;
            }
            return 1;
        })();
        reset({ day: quietDay, hour: 10, minute: 0, locationId: 3, location: "infirmary", bastionStatus: "resident" });
        const econ = setup.EconomicPressure.ensure();
        econ.influences = [];
        econ.daily.day = 0;
        const infirmary = setup.InfirmaryDistrict.ensure();
        infirmary.dailyDay = 0;
        setup.InfirmaryDistrict.resetDaily(infirmary);
        const baselineSupply = infirmary.supplyLevel;

        econ.influences = [];
        econ.daily.day = 0;
        setup.EconomicPressure.addInfluence({ id: "test-medical-crisis", startDay: quietDay, durationDays: 3, impacts: { medicine: 3 } });
        infirmary.dailyDay = 0;
        setup.InfirmaryDistrict.resetDaily(infirmary);
        assert(infirmary.supplyLevel <= baselineSupply, "Medical crisis must never improve infirmary supplies");

        const countMeals = pressure => {
            econ.influences = [];
            econ.daily.day = 0;
            if (pressure) setup.EconomicPressure.addInfluence({ id: `test-food-${pressure}`, startDay: quietDay, durationDays: 3, impacts: { food: pressure } });
            const counts = { thin: 0, ordinary: 0, thick: 0, ronde: 0, spoiled: 0 };
            for (let seed = 1; seed <= 300; seed += 1) counts[setup.CommunalRestaurant.pickWeightedMeal(seed)] += 1;
            return counts;
        };
        const scarce = countMeals(3);
        const abundant = countMeals(-2);
        assert((scarce.thin + scarce.spoiled) > (abundant.thin + abundant.spoiled));
        assert((abundant.thick + abundant.ronde) > (scarce.thick + scarce.ronde));
    });

    testAt(44.9994, "social pressure from the wider Bastion reduces NPC aid and raises survival-minded exploitation", () => {
        const quietDay = (() => {
            for (let day = 1; day <= 90; day += 1) if (setup.EconomicPressure.baseScoreFor("social", day) === 0) return day;
            return 1;
        })();
        reset({ day: quietDay, hour: 12, minute: 0, money: 5, locationId: 4, location: "centralSquare" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const econ = setup.EconomicPressure.ensure();
        econ.influences = [];
        econ.daily.day = 0;
        const aidNormal = setup.NPCBehaviour.aidScore(person);
        const exploitNormal = setup.NPCBehaviour.exploitationScore(person);
        setup.EconomicPressure.addInfluence({ id: "test-social-crisis", startDay: quietDay, durationDays: 4, impacts: { social: 3 } });
        const aidCrisis = setup.NPCBehaviour.aidScore(person);
        const exploitCrisis = setup.NPCBehaviour.exploitationScore(person);
        assert(aidCrisis < aidNormal);
        assert(exploitCrisis > exploitNormal);

        econ.influences = [];
        econ.daily.day = 0;
        setup.EconomicPressure.addInfluence({ id: "test-social-relief", startDay: quietDay, durationDays: 4, impacts: { social: -2 } });
        assert(setup.NPCBehaviour.aidScore(person) > aidNormal);
        assert(setup.NPCBehaviour.exploitationScore(person) < exploitNormal);
    });

    testAt(44.9995, "food and social hardship can make clandestine drugs more available while Burner generosity reverses the pressure", () => {
        const quietDay = (() => {
            for (let day = 1; day <= 120; day += 1) {
                if (["food", "social", "drugs"].every(sector => setup.EconomicPressure.baseScoreFor(sector, day) === 0)) return day;
            }
            return 1;
        })();
        reset({ day: quietDay, hour: 21, minute: 0, locationId: 10, location: "lowerDistrict" });
        const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
        const econ = setup.EconomicPressure.ensure();
        econ.influences = [];
        econ.daily.day = 0;
        const baseStock = setup.Clandestine.dailyStock(person, "streetDealers");
        const originalStock = setup.Clandestine.availableStock(person, "streetDealers");
        setup.EconomicPressure.addInfluence({ id: "test-survival-drugs", startDay: quietDay, durationDays: 4, impacts: { food: 3, social: 2 } });
        assert(setup.EconomicPressure.score("drugs") < 0, "Hunger and social stress shift supply in the clandestine network");
        // v105: pressure cannot retroactively replenish a delivered shipment.
        assert.equal(setup.Clandestine.availableStock(person, "streetDealers"), originalStock);
        // Compare a *new* shipment assigned under identical seed but under stress.
        delete setup.Clandestine.ensure().supplierLots[person.id].streetDealers;
        const stressedStock = setup.Clandestine.dailyStock(person, "streetDealers");
        assert(stressedStock > baseStock, "New supply responds to pressure rather than changing inventory each day");

        econ.influences = [];
        econ.daily.day = 0;
        setup.ExpeditionYard.applyBurnerGiftPressure(quietDay, { food: 45, rondes: 12, water: 12, medicine: 4, fuel: 18, tools: 4, materials: 8 }, "distribution");
        assert(setup.EconomicPressure.score("food") < 0);
        assert(setup.EconomicPressure.score("social") < 0);
    });

    testAt(44.9996, "Burner tension raises average tribute severity, suppresses generosity and world pressure fades instead of snapping off", () => {
        assert.equal(setup.ExpeditionYard.LEVY_INTERVAL, 7);
        let lowTotal = 0;
        let highTotal = 0;
        let samples = 0;
        for (let dueDay = 7; dueDay <= 350; dueDay += 7) {
            lowTotal += setup.ExpeditionYard.burnerDemandMagnitude(setup.ExpeditionYard.generateBurnerDemand(dueDay, 10));
            highTotal += setup.ExpeditionYard.burnerDemandMagnitude(setup.ExpeditionYard.generateBurnerDemand(dueDay, 90));
            samples += 1;
        }
        assert(samples >= 40);
        assert(highTotal / samples > lowTotal / samples, "Bad relations must raise the average tribute burden without making every single week deterministic");
        assert(setup.ExpeditionYard.burnerGiftChance(10, false) > setup.ExpeditionYard.burnerGiftChance(90, false));
        assert(setup.ExpeditionYard.burnerGiftChance(10, true) > setup.ExpeditionYard.burnerGiftChance(90, true));

        const influence = { impacts: { food: 3 }, startDay: 10, durationDays: 8 };
        const first = setup.EconomicPressure.influenceImpact(influence, "food", 10);
        const middle = setup.EconomicPressure.influenceImpact(influence, "food", 14);
        const late = setup.EconomicPressure.influenceImpact(influence, "food", 17);
        const gone = setup.EconomicPressure.influenceImpact(influence, "food", 18);
        assert(first > middle && middle >= late && late > 0);
        assert.equal(gone, 0);
    });

    testAt(44.9997, "Burner pressure is processed before the economy while expedition calendar sync keeps its historical post-economy order", () => {
        const hooks = setup.WorldTimeHooks.list();
        const byId = id => hooks.find(hook => hook.id === id);
        assert.equal(byId("burnerEconomy").priority, 35);
        assert.equal(byId("dirtyEconomy").priority, 30);
        assert.equal(byId("npcPersonalEconomy").priority, 25);
        assert.equal(byId("expeditionYard").priority, 20);
        assert(byId("burnerEconomy").priority > byId("dirtyEconomy").priority);
        assert(byId("dirtyEconomy").priority > byId("npcPersonalEconomy").priority);
        assert(byId("npcPersonalEconomy").priority > byId("expeditionYard").priority);
    });

    testAt(45, "casual work has no global or district daily quota", () => {
        reset({ day: 3, hour: 8, minute: 0 });
        const tasks = [
            [1, "gate-a"], [1, "gate-b"], [2, "yard-a"], [3, "infirmary-a"],
            [4, "market-a"], [5, "insect-a"], [7, "warehouse-a"], [8, "forge-a"],
            [9, "restaurant-a"], [10, "lower-a"], [13, "upper-a"]
        ];
        for (const [locationId, jobId] of tasks) {
            assert.equal(setup.CasualWork.claimRevealed(locationId, jobId), true);
        }
        assert.equal(setup.CasualWork.acceptedCount(), tasks.length);
        assert.equal(setup.CasualWork.claimRevealed(8, "forge-a"), false, "The same concrete task remains single-use");
        assert.equal(setup.CasualWork.claimRevealed(8, "forge-b"), true, "Another task in the same district remains available");

        const source = sourceText(JAVASCRIPT, ".js");
        assert(!source.includes("MAX_ACCEPTED_PER_DAY"));
        assert(!source.includes("dailyLimitReached"));
        assert(!source.includes("smallJobLastDay"));
        assert(!source.includes("casualLastDay"));
    });
    testAt(46, "idle contextual-event opportunities use a fixed 5% independent roll", () => {
        reset({ locationId: 10, location: "lowerDistrict", day: 5, hour: 20, minute: 0, bastionMapSeen: true });

        for (const source of ["time", "travel", "wait", "sleep", "training"]) {
            assert.equal(setup.ContextEvents.currentChance({ source }), 5, `Public event chance must stay fixed at 5% for ${source}`);
        }

        const state = setup.ContextEvents.ensure();
        state.misses = 12;
        state.recentMultiplier = 0.12;
        assert.equal(setup.ContextEvents.currentChance({ source: "travel" }), 5, "Legacy cadence fields must not affect the trigger chance");
        setup.ContextEvents.ensure();
        assert(!Object.prototype.hasOwnProperty.call(state, "misses"));
        assert(!Object.prototype.hasOwnProperty.call(state, "recentMultiplier"));

        setup.ContextEvents.finish({
            instanceId: "cadence-test",
            eventId: "lower_found_money",
            family: "lower_street_find",
            actorIds: []
        }, "test", {});

        assert.equal(setup.ContextEvents.currentChance({ source: "travel" }), 5, "A recent event must not reduce the next trigger chance");
        assert.equal(setup.ContextEvents.ensure().recentEvents[0], "lower_found_money");
        assert.equal(setup.ContextEvents.ensure().recentFamilies[0], "lower_street_find");

        assert.equal(setup.ContextEvents.currentChance({ source: "travel" }), 5, "A miss must not create a pity-timer increase");

        const originalChance = setup.RNG.chance;
        let capturedChance = null;
        try {
            setup.RNG.chance = (chance, stream) => {
                if (stream === "context-event-trigger") capturedChance = chance;
                return false;
            };
            setup.ContextEvents.checkNow({ source: "travel", locationId: 10, passage: "BastionLowerDistrict" });
        } finally {
            setup.RNG.chance = originalChance;
        }
        assert.equal(capturedChance, 5, "The actual public-event RNG roll must always receive exactly 5%");

        const cat = setup.ContextEvents.definition("lower_hungry_cat");
        assert.equal(cat.repeatPolicy, "once");
        setup.ContextEvents.ensure().completedUnique.lower_hungry_cat = true;
        assert.equal(setup.ContextEvents.matchesTrigger(cat, { source: "travel", locationId: 10, passage: "BastionLowerDistrict" }), false);
    });

    testAt(46.25, "spontaneous events use idle opportunities with independent rolls and no hard pacing cap", () => {
        reset({ locationId: 10, location: "lowerDistrict", day: 5, hour: 20, minute: 0, bastionMapSeen: true });
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "travel" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "wait" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "ambient" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "time" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "training" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "sleep" }), true);
        assert.equal(setup.ContextEvents.isOpenOpportunity({ source: "investigation" }), true);

        const originalChance = setup.RNG.chance;
        let rolls = 0;
        try {
            setup.RNG.chance = (_chance, stream) => { if (stream === "context-event-trigger") rolls += 1; return false; };
            assert.equal(setup.ContextEvents.checkNow({ source: "time", locationId: 10, passage: "BastionLowerDistrict" }), null);
            assert.equal(setup.ContextEvents.checkNow({ source: "training", locationId: 10, passage: "BastionLowerDistrict" }), null);
            assert.equal(rolls, 2, "Each completed timed action may receive one public-event roll");
            setup.ContextEvents.checkNow({ source: "ambient", spontaneousOpportunity: true, locationId: 10, passage: "BastionLowerDistrict" });
            assert.equal(rolls, 3, "Ambient completion remains an independent eligible opportunity");
            setup.ContextEvents.checkNow({ source: "work", suppressEvents: true, locationId: 10, passage: "BastionLowerDistrict" });
            assert.equal(rolls, 3, "An unfinished sub-step cannot trigger another roll");
        } finally {
            setup.RNG.chance = originalChance;
        }

        const state = setup.ContextEvents.ensure();
        setup.ContextEvents.markOpened();
        assert.equal(state.eventCount, 1);
        assert.equal(setup.ContextEvents.pacingAllows(), true, "A second spontaneous event may open immediately after the first");
        for (let index = 0; index < 8; index += 1) setup.ContextEvents.markOpened();
        assert.equal(state.eventCount, 9);
        assert.equal(setup.ContextEvents.pacingAllows(), true, "There is no daily cap on spontaneous events");
    });

    testAt(46.35, "structured scenes and the infirmary admission sequence block spontaneous events instead of queueing them", () => {
        reset({ locationId: 3, location: "infirmary", day: 2, hour: 10, minute: 0, bastionMapSeen: true });
        State.passage = "BastionInfirmaryArrival";
        setup.WorldState.set("infirmaryStage", "waiting");
        assert.equal(setup.ContextEvents.canCheck({ source: "travel", locationId: 3, passage: "BastionInfirmaryArrival" }), false);
        setup.WorldState.set("infirmaryStage", "finished");

        const originalBlockingModal = setup.ContextEvents.hasBlockingModal;
        try {
            setup.ContextEvents.hasBlockingModal = () => true;
            assert.equal(setup.ContextEvents.canCheck({ source: "travel", locationId: 3, passage: "BastionInfirmaryArrival" }), false, "A dialogue or structured modal must block Marek and every other spontaneous event");
            setup.ContextEvents.ensure().pendingEvent = { instanceId: "queued-test", eventId: "marek_searches_for_station", family: "marek_train", context: { source: "travel", locationId: 3, passage: "BastionInfirmaryArrival" } };
            assert.equal(setup.ContextEvents.openPending(), false);
            assert(setup.ContextEvents.ensure().pendingEvent,
                "An event already selected stays pending until the blocking modal closes; no second roll");
        } finally {
            setup.ContextEvents.hasBlockingModal = originalBlockingModal;
        }
    });

    testAt(47, "contextual event type selection is persisted independently of other gameplay channels", () => {
        reset({ locationId: 10, location: "lowerDistrict", day: 5, hour: 20, minute: 0, bastionMapSeen: true });
        const definitions = [
            { id: "persistent-a", family: "persistent-a", weight: 1 },
            { id: "persistent-b", family: "persistent-b", weight: 1 }
        ];
        const initialState = JSON.parse(JSON.stringify(State.variables));
        const originalVolatileNext = setup.RNG.volatileNext;
        try {
            setup.RNG.volatileNext = () => { throw new Error("contextual event selection cannot use volatile RNG"); };
            const firstOrder = setup.ContextEvents.weightedOrder(definitions, { source: "travel", locationId: 10 });
            const usedCounters = JSON.parse(JSON.stringify(setup.RNG.ensure().counters));
            assert.equal(usedCounters["context-event-selection"], 2);
            assert.equal(usedCounters["context-event-trigger"], undefined);
            assert.equal(usedCounters.identifiers, undefined);

            State.variables = JSON.parse(JSON.stringify(initialState));
            const secondOrder = setup.ContextEvents.weightedOrder(definitions, { source: "travel", locationId: 10 });
            assert.deepEqual(secondOrder.map(item => item.id), firstOrder.map(item => item.id),
                "Loading the same saved state must replay the identical event order");
            assert.equal(setup.RNG.ensure().counters["context-event-selection"], 2);
        } finally {
            setup.RNG.volatileNext = originalVolatileNext;
        }
    });
    testAt(47.5, "contextual event registry rejects duplicates and malformed definitions without changing cadence semantics", () => {
        const id = "test_registry_guard";
        delete setup.ContextEvents.REGISTRY[id];
        try {
            const registered = setup.ContextEvents.register({
                id, family: "test_registry", repeatPolicy: "repeatable", difficultyTone: "neutral",
                weight: 2, trigger: { locationIds: [10], sources: ["travel"] }, open() {}
            });
            assert.equal(registered.id, id);
            assert.deepEqual(Array.from(registered.trigger.locationIds), [10]);
            assert.deepEqual(Array.from(registered.trigger.sources), ["travel"]);
            assert.equal(registered.trigger.passages, undefined);
            assert.throws(() => setup.ContextEvents.register({ id, open() {} }), /already registered/);
            assert.throws(() => setup.ContextEvents.register({ id: "Bad Event", open() {} }), /Invalid contextual event id/);
            assert.throws(() => setup.ContextEvents.register({ id: "bad_repeat", repeatPolicy: "daily", open() {} }), /Invalid repeatPolicy/);
            assert.throws(() => setup.ContextEvents.register({ id: "bad_trigger", trigger: { locationIds: 10 }, open() {} }), /locationIds must be an array/);
            assert.throws(() => setup.ContextEvents.register({ id: "bad_passages", trigger: { passages: "BastionLowerDistrict" }, open() {} }), /passages must be an array/);
            assert.throws(() => setup.ContextEvents.register({ id: "bad_weight", weight: -1, open() {} }), /Invalid weight/);
        } finally {
            delete setup.ContextEvents.REGISTRY[id];
        }
    });
    testAt(47.6, "contextual events are scoped to the exact passage instead of leaking from a parent district", () => {
        reset({ locationId: 10, location: "lowerDistrict", day: 5, hour: 20, minute: 0, bastionMapSeen: true });
        const extortion = setup.ContextEvents.definition("lower_extortion");
        assert(extortion);
        assert.equal(setup.ContextEvents.matchesTrigger(extortion, { source: "time", locationId: 10, passage: "BastionLowerDistrict" }), true);
        assert.equal(setup.ContextEvents.matchesTrigger(extortion, { source: "time", locationId: 10, passage: "BastionHome" }), false, "A Lower District street event must never fire inside the player's home");
        assert.equal(setup.ContextEvents.matchesTrigger(extortion, { source: "time", locationId: 10, passage: "BastionLowerBar" }), false, "A Lower District street event must never fire inside the bar");
        assert.equal(setup.ContextEvents.matchesTrigger(extortion, { source: "time", locationId: 10, passage: "BastionLowerRestaurant" }), false, "A Lower District street event must never fire inside the clandestine restaurant");

        const insectSpill = setup.ContextEvents.definition("insect_brood_crate_spill");
        assert.equal(setup.ContextEvents.matchesTrigger(insectSpill, { source: "time", locationId: 5, passage: "BastionInsectWorks" }), true);
        assert.equal(setup.ContextEvents.matchesTrigger(insectSpill, { source: "time", locationId: 5, passage: "BastionInsectFightPit" }), false, "The Insect Works accident must not leak into the fight pit");
    });
    testAt(48, "lower-district event casting uses present persistent NPCs with compatible traits", () => {
        reset({ locationId: 10, location: "lowerDistrict", day: 5, hour: 20, minute: 0, bastionMapSeen: true });
        const population = setup.NPC.generatePopulation();
        setup.NPC.updateAllLocations();

        for (const trait of ["xenophobic", "racist", "abusive", "domineering", "sadistic"]) {
            assert(setup.NPC.TRAITS.includes(trait), `Missing NPC trait: ${trait}`);
        }

        const group = setup.LowerDistrict.castExtortionGroup();
        assert(group && group.length === 3, "The extortion event needs three compatible adults");
        for (const person of group) {
            assert.equal(setup.NPC.personById(person.id), person, "Event actors must be persistent population members");
            assert(person.alive && person.age >= 18 && !person.isMinor);
            assert.equal(Number(person.state.currentLocation), 10, "Event actors must actually be in the Lower District");
            assert(setup.LowerDistrict.hasExtortionTrait(person), "Every racketeer needs a compatible trait");
        }

        setup.ContextEvents.startThread("lowerExtortion", { actorIds: group.map(person => person.id), encounters: 1 });
        assert.deepEqual(
            setup.LowerDistrict.extortionGroupFromThread().map(person => person.id),
            group.map(person => person.id),
            "A continuing extortion thread must reuse the same people when they are present"
        );

        const assault = setup.LowerDistrict.castChildAssault();
        assert(assault && assault.aggressors.length === 3);
        assert(assault.victim.isMinor && assault.aggressors.every(person => person.isMinor));
        assert.equal(assault.parent.sex, "male", "The planned continuation requires the victim's father");
        assert(population.includes(assault.parent) && population.includes(assault.victim));

        const oldWoman = setup.LowerDistrict.castOldWoman();
        assert(oldWoman && oldWoman.sex === "female" && oldWoman.age >= 55);
        assert.equal(Number(oldWoman.state.currentLocation), 10);
        assert.equal(setup.NPC.personNoun({ age: 16, sex: "female" }), "girl");
        assert.equal(setup.NPC.personNoun({ age: 16, sex: "male" }), "boy");
    });
    testAt(49, "lower-district fight feedback is derived when explicit feedback is omitted", () => {
        const previousShowResult = setup.ContextEvents.showResult;
        let captured = null;
        setup.ContextEvents.showResult = (_instance, options) => { captured = options; };
        try {
            setup.LowerDistrict.finishContextEvent(
                { instanceId: "regression-extortion-fight" },
                "lower.context.extortion.result.fight.failure.loss",
                { item: "Gourde d’eau" },
                "fight:failure",
                "bad",
                { result: "failure", loss: "Gourde d’eau" }
            );
        } finally {
            setup.ContextEvents.showResult = previousShowResult;
        }
        assert.ok(captured);
        assert.equal(captured.feedback, setup.t("lower.context.extortion.feedback.fight.failure"));
        assert.equal(captured.feedbackTone, "bad");
        assert.match(captured.text, /Gourde|water|agua|kulacs/i);
    });
    testAt(50, "contextual event choices display diegetic success or failure feedback", () => {
        const lowerSource = fs.readFileSync(path.join(JAVASCRIPT, "81-lower-district/50-lower-district-events.js"), "utf8");
        const engineSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/35-context-events-system.js"), "utf8");
        const css = fs.readFileSync(path.join(STYLES, "81-lower-district/20-lower-context-events.css"), "utf8");
        assert(engineSource.includes("context-event-result-feedback"));
        assert(css.includes(".context-event-result-feedback.is-good"));
        assert(css.includes(".context-event-result-feedback.is-bad"));
        assert(/\.context-event-result-feedback\s*\{[\s\S]*?font-weight:\s*(?:400|normal)\s*;/.test(css));
        for (const key of [
            "lower.context.extortion.feedback.fight.success",
            "lower.context.extortion.feedback.fight.failure",
            "lower.context.extortion.feedback.intimidate.failure",
            "lower.context.extortion.feedback.persuade.failure",
            "lower.context.money.feedback.explain.success",
            "lower.context.money.feedback.explain.failure",
            "lower.context.children.feedback.intervened",
            "lower.context.cat.feedback.fed"
        ]) {
            const dynamicExtortion = key.includes("extortion.feedback.intimidate") || key.includes("extortion.feedback.persuade");
            const dynamicMoney = key.includes("money.feedback.explain") || key.includes("money.feedback.intimidate");
            assert(
                lowerSource.includes(key)
                || (dynamicExtortion && lowerSource.includes("lower.context.extortion.feedback.${mode}"))
                || (dynamicMoney && lowerSource.includes("lower.context.money.feedback.${choice}")),
                `Feedback route is not used: ${key}`
            );
            for (const language of ["en", "fr", "es", "hu"]) {
                assert(setup.translations[language][key], `Missing ${language} feedback: ${key}`);
            }
        }
        // Feedback is prose: validate distinct outcomes without freezing a sentence.
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const mode of ["fight", "persuade", "intimidate"]) {
                const prefix = `lower.context.extortion.feedback.${mode}`;
                assert.notEqual(
                    setup.translations[language][`${prefix}.success`],
                    setup.translations[language][`${prefix}.failure`],
                    `Success and failure feedback must differ: ${language}:${mode}`
                );
            }
        }
    });

    testAt(50.9, "Hum shifts create temporary physical pressure without turning the Hum into a deterministic forecast", () => {
        reset({ day: 5, hour: 9, minute: 0, stress: 20, locationId: 4, location: "centralSquare", bastionMapSeen: true });
        const before = setup.PlayerState.stress();
        const state = setup.HumActivity.applyShift("silence");
        assert.equal(state.mode, "silence");
        assert.equal(state.untilMinute, setup.WorldState.absoluteMinute() + 180);
        assert.equal(setup.PlayerState.stress(), before + 5);
        assert.equal(setup.HumActivity.myceliumRiskDelta(), 5);
        setup.WorldState.advanceClock(180);
        assert.equal(setup.HumActivity.mode(), "steady");
        assert.equal(setup.HumActivity.myceliumRiskDelta(), 0);
    });

    testAt(51, "lower-district contextual catalog contains street hostility, four other encounters and a persistent continuation", () => {
        const ids = [
            "lower_extortion",
            "lower_found_money",
            "lower_children_beating",
            "lower_children_parent_followup",
            "lower_hungry_cat",
            "lower_street_provocation"
        ];
        for (const id of ids) assert(setup.ContextEvents.definition(id), `Missing contextual event: ${id}`);
        assert(setup.ContextEvents.definition("bastion-hum-shift"), "The Hum must be able to shift as a spontaneous world event");

        reset({ locationId: 10, location: "lowerDistrict", day: 8, hour: 20, minute: 0, bastionMapSeen: true });
        const population = setup.NPC.generatePopulation();
        setup.NPC.updateAllLocations();
        const assault = setup.LowerDistrict.castChildAssault();
        assert(assault);
        setup.ContextEvents.startThread("lowerBeatenChild", {
            victimId: assault.victim.id,
            parentId: assault.parent.id,
            aggressorIds: assault.aggressors.map(person => person.id),
            reaction: "grateful",
            dueDay: 10
        });
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        assert.equal(setup.ContextEvents.thread("lowerBeatenChild").parentId, assault.parent.id);
        State.variables.day = 10;
        const followup = setup.ContextEvents.definition("lower_children_parent_followup");
        assert.equal(setup.ContextEvents.matchesTrigger(followup, { source: "travel", locationId: 10, passage: "BastionLowerDistrict" }), true);
        const instance = setup.ContextEvents.createInstance(followup, { source: "travel", locationId: 10, passage: "BastionLowerDistrict" });
        assert.equal(instance.parentId, assault.parent.id);
        assert.equal(instance.victimId, assault.victim.id);
    });
    testAt(52, "all infirmary observations activate persistent subjects without runtime errors", () => {
        reset({
            mapSeen: true,
            locationId: 3,
            infirmaryObservationSubjects: {}
        });
        const population = setup.NPC.generatePopulation();
        assert(population.length > 0);

        const observationIds = Object.keys(setup.NPC.OBSERVATION_PROFILES).map(Number);
        assert(observationIds.includes(22), "Regression coverage must include observation 22");

        for (const observationId of observationIds) {
            const selected = setup.NPC.activateInfirmaryObservation(observationId);
            assert(Array.isArray(selected), `Observation ${observationId} must return a subject list`);
            const stored = setup.WorldState.ensureObject("infirmaryObservationSubjects", {})[observationId];
            assert.deepEqual(selected, stored, `Observation ${observationId} must return its persisted subjects`);
            for (const personId of selected) {
                const person = setup.NPC.personById(personId);
                assert(person, `Observation ${observationId} must reference a persistent NPC`);
                assert.equal(person.state.currentLocation, 3);
            }
        }
    });
    testAt(53, "NPC schedules include sleep and meals without physiological need gauges", () => {
        reset({ hour: 2, minute: 0 });
        const population = setup.NPC.generatePopulation();
        setup.NPC.updateAllLocations();
        assert(population.some(person => person.alive && person.state.activity === "sleeping"));
        State.variables.hour = 12;
        State.variables.minute = 30;
        setup.NPC.updateAllLocations();
        assert(population.some(person => person.alive && person.state.activity === "eating"));
        for (const person of population) {
            assert(!Object.hasOwn(person.state, "hunger"));
            assert(!Object.hasOwn(person.state, "thirst"));
            assert(!Object.hasOwn(person.state, "fatigue"));
        }
    });
    testAt(54, "NPC death marks the resident dead and releases assigned housing", () => {
        reset({ councilHouse: { housing: { releasedProperties: [] } } });
        const population = setup.NPC.generatePopulation();
        const person = population[0];
        person.housingPropertyId = "lower-17";
        setup.NPCState.markDead(person, "test");
        assert.equal(person.alive, false);
        assert.equal(person.death.cause, "test");
        assert(State.variables.councilHouse.housing.releasedProperties.some(entry => entry.id === "lower-17"));
    });
    testAt(55, "an active sabotage mission survives save and reload", () => {
        reset({ day: 4, hour: 23, minute: 30 });
        const state = setup.AssemblyHouse.ensure();
        state.secret.initiated = true;
        state.secret.orders.active = { id: "forgeBellows", status: "active", acceptedDay: 4, attempts: 1 };
        const serialized = JSON.stringify(State.variables);
        State.variables = JSON.parse(serialized);
        const restored = setup.AssemblyHouse.ensure().secret.orders.active;
        assert.equal(restored.id, "forgeBellows");
        assert.equal(restored.status, "active");
        assert.equal(restored.acceptedDay, 4);
        assert.equal(restored.attempts, 1);
        assert.equal(restored.earliestDay, 4);
        assert.equal(restored.deadlineDay, 7);
        assert.deepEqual(JSON.parse(JSON.stringify(restored.preparations)), {});
        assert.equal(restored.methodId, null);
    });
    testAt(56, "history is limited to one committed moment and refreshes use the navigation service", () => {
        const navigationSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/02-navigation.js"), "utf8");
        assert(!/Config\.history\s*=/.test(navigationSource), "Config.history is read-only in SugarCube and must not be reassigned");
        assert.equal(runtime.context.Config.history.maxStates, 1);
        assert.equal(runtime.context.Config.history.controls, false);
        reset();
        runtime.engineCalls.length = 0;
        setup.Navigation.refresh("AutomatedTest", { closeModal: false, updateSidebar: false });
        assert.deepEqual(runtime.engineCalls, [{ title: "AutomatedTest", noHistory: false }]);

        const sources = sourceText(JAVASCRIPT, ".js");
        assert(!/Engine\.play\(\s*State\.passage\s*\)/.test(sources));
        assert((sources.match(/setup\.Navigation\.refresh\(/g) || []).length >= 20);
    });
    testAt(57, "persistent journals are bounded without trimming active gameplay queues", () => {
        const old = Array.from({ length: 100 }, (_, index) => ({ index }));
        const activeHearings = Array.from({ length: 5 }, (_, index) => ({ id: `active-${index}`, status: "summoned" }));
        const decidedHearings = Array.from({ length: 60 }, (_, index) => ({ id: `decided-${index}`, status: "decided" }));
        const variables = reset({
            districtReputationHistory: old.slice(),
            bastionReputationHistory: old.slice(),
            councilHouse: {
                complaints: old.slice(),
                deathRecords: old.slice(),
                hearings: decidedHearings.concat(activeHearings),
                sanctions: old.slice(),
                housing: { transactions: old.slice(), releasedProperties: old.slice(), listings: [] }
            },
            npcPopulation: [{
                id: "journal-test",
                interactionProfile: {
                    receivedGifts: old.slice(),
                    memory: { giftsFromPlayer: old.slice() }
                }
            }]
        });
        setup.Journal.trimVariables(variables);
        assert.equal(variables.districtReputationHistory.length, setup.Journal.LIMITS.reputation);
        assert.equal(variables.bastionReputationHistory.length, setup.Journal.LIMITS.reputation);
        assert.equal(variables.councilHouse.complaints.length, setup.Journal.LIMITS.councilComplaints);
        assert.equal(variables.councilHouse.deathRecords.length, setup.Journal.LIMITS.councilDeaths);
        assert(variables.councilHouse.hearings.length <= setup.Journal.LIMITS.councilHearings);
        for (const hearing of activeHearings) assert(variables.councilHouse.hearings.some(entry => entry.id === hearing.id));
        assert.equal(variables.councilHouse.housing.transactions.length, setup.Journal.LIMITS.councilTransactions);
        assert.equal(variables.npcPopulation[0].interactionProfile.receivedGifts.length, setup.Journal.LIMITS.npcReceivedGifts);
        assert.equal(variables.npcPopulation[0].interactionProfile.memory.giftsFromPlayer.length, setup.Journal.LIMITS.npcGiftMemory);
        assert.equal(variables.councilHouse.sanctions.length, 100);
        assert.equal(variables.councilHouse.housing.releasedProperties.length, 100);
    });
    testAt(58, "systemic sabotage changes production, prices, risks, closures and investigations", () => {
        reset({ day: 10, hour: 9, minute: 0, money: 100 });

        const forge = setup.Sabotage.activate("forgeBellows", { source: "test", duration: 3 });
        assert.equal(forge.untilDay, 13);
        assert.equal(setup.Sabotage.closed("workshops:forge"), true);
        assert(setup.Sabotage.price(10, "workshopOrders") > 10);
        assert(setup.Sabotage.pay(10, "workshops") < 10);
        assert(setup.Sabotage.risk(5, "workshops") > 5);
        assert.equal(setup.CouncilHouse.ensure().investigations.sabotage.active, true);

        reset({ day: 10, hour: 9, minute: 0, money: 100 });
        setup.Sabotage.activate("insectMash", { source: "test", duration: 3 });
        assert(setup.Sabotage.price(2, "insectRations") > 2);
        assert(setup.Sabotage.quota(3, "insectRations") < 3);
        assert(setup.Sabotage.foodRisk(2, "restaurantMeals") > 2);

        reset({ day: 10, hour: 9, minute: 0, money: 100 });
        setup.Sabotage.activate("cutterBrake", { source: "test", duration: 3 });
        assert.equal(setup.Sabotage.closed("mycelium:cutter"), true);
        assert(setup.InfirmaryDistrict.treatmentPrice("deep") > setup.Reputation.district.buyPrice(7, 3));

        reset({ day: 10, hour: 9, minute: 0, money: 100 });
        setup.Sabotage.activate("warehouseSpores", { source: "test", duration: 3 });
        assert(setup.Warehouses.requisitionPrice(Object.keys(setup.Warehouses.REQUISITIONS)[0]) > 0);
        assert(setup.Warehouses.requisitionQuota() <= 1);

        reset({ day: 10, hour: 12, minute: 0, money: 100 });
        setup.Sabotage.activate("kitchenGrinder", { source: "test", duration: 3 });
        assert.equal(setup.CommunalRestaurant.isOpen(), false);
        assert(setup.CommunalRestaurant.mealPrice() >= 2);
        State.variables.day = 11;
        assert.equal(setup.Sabotage.closed("restaurant:service"), false);

        reset({ day: 10, hour: 9, minute: 0, money: 100 });
        setup.Sabotage.activate("archiveRoster", { source: "test", duration: 3 });
        assert.equal(setup.Sabotage.closed("council:archives"), true);
        assert(setup.CouncilHouse.permitFee("upperPass") > setup.CouncilHouse.PERMIT_DEFINITIONS.upperPass.fee);
        assert(setup.Sabotage.difficulty(8, "councilPermits") > 8);

        State.variables.day = 13;
        assert.equal(setup.Sabotage.isActive("archiveRoster"), false);
        assert(State.variables.sabotageEffects.history.some(entry => entry.id === "archiveRoster" && entry.status === "expired"));
    });
    testAt(59, "all district state and description entry points execute from a post-prologue state", () => {
        const districts = [
            ["CentralSquare", "currentOpenDescription"],
            ["Workshops", "currentDescription"],
            ["InsectWorks", "currentDescription"],
            ["MyceliumWorks", "currentDescription"],
            ["CommunalRestaurant", "currentDescription"],
            ["Warehouses", "currentDescription"],
            ["InfirmaryDistrict", "currentDescription"],
            ["LowerDistrict", "currentDescription"],
            ["UpperDistrict", "currentDescription"],
            ["CouncilHouse", "currentDescription"],
            ["AssemblyHouse", "currentDescription"],
            ["ExpeditionYard", "currentDescription"],
            ["EntranceBarracks", "currentDescription"]
        ];

        for (const [namespace, descriptionMethod] of districts) {
            reset({
                day: 3, hour: 12, minute: 0,
                bastionMapSeen: true,
                infirmaryAssessmentComplete: true,
                infirmaryStage: "finished",
                housing: "assigned",
                bastionStatus: "resident",
                playerHousing: { assigned: true, type: "shared", locationId: 10 },
                npcPopulation: []
            });
            setup.NPC.ensurePopulation();
            const district = setup[namespace];
            assert(district, `Missing district namespace: ${namespace}`);
            assert.equal(typeof district.ensure, "function", `${namespace}.ensure is missing`);
            assert.equal(typeof district.prepareVisit, "function", `${namespace}.prepareVisit is missing`);
            assert.equal(typeof district[descriptionMethod], "function", `${namespace}.${descriptionMethod} is missing`);
            assert.doesNotThrow(() => district.ensure(), `${namespace}.ensure failed`);
            assert.doesNotThrow(() => district.prepareVisit(), `${namespace}.prepareVisit failed`);
            const description = district[descriptionMethod]();
            assert(description !== undefined && description !== null, `${namespace} returned no description`);
        }
    });
    testAt(148, "entry-level day labor pays work water in kind without inflating its cash wage", () => {
        reset({ waterFlasks: 0 });
        const grade = setup.CentralSquare.MARKET_GRADES[0];
        assert.equal(grade.id, "dayLaborer");
        assert.equal(grade.salary, 6, "the entry wage covers the day without the water it pays in kind (balance v0.3.93)");
        assert.equal(grade.ration, 1);
        assert.equal(grade.water, 2, "heavy hot labor must cover its own basic work hydration");

        State.variables.inventory = Array.from({ length: setup.Inventory.capacity() }, (_, index) => `water-capacity-${index}`);
        const before = setup.Inventory.count();
        assert.equal(setup.Careers.grantWater(grade.water), 2);
        assert.equal(setup.Economy.supply("waterFlasks"), 2);
        assert.equal(setup.Inventory.count(), before + 2, "in-kind career water must not vanish at the carry cap");
    });

    testAt(154, "completed barracks training requests one separate public-event opportunity", () => {
        reset({ day: 4, hour: 15, minute: 0, money: 50 });
        const originalSchedule = setup.ContextEvents.scheduleCheck;
        const originalInjury = setup.Survival.maybeWorkInjury;
        let scheduled = 0;
        setup.ContextEvents.scheduleCheck = () => { scheduled += 1; };
        setup.Survival.maybeWorkInjury = () => null;
        try {
            assert.equal(setup.Learning.train("combat"), true);
            assert.equal(scheduled, 1, "A completed training activity receives exactly one 5% public-event opportunity");
        } finally {
            setup.ContextEvents.scheduleCheck = originalSchedule;
            setup.Survival.maybeWorkInjury = originalInjury;
        }
    });

    testAt(155, "the training collision is a public post-training event with a persistent adult opponent", () => {
        reset({ day: 4, hour: 16, minute: 0, locationId: 1, bastionMapSeen: true, npcPopulation: [] });
        const population = setup.NPC.ensurePopulation();
        population.forEach(person => {
            person.state.currentLocation = Number(person.age) >= 18 ? 1 : 10;
            person.state.currentVenue = null;
            person.state.illness = null;
            person.state.injury = null;
        });
        const definition = setup.ContextEvents.definition("barracks_training_bump");
        assert(definition, "training collision must be registered");
        assert.equal(setup.ContextEvents.matchesTrigger(definition, { source: "travel", locationId: 1, passage: "BarracksTrainingRoom" }), false);
        assert.equal(setup.ContextEvents.matchesTrigger(definition, { source: "training", locationId: 1, passage: "BarracksTrainingRoom" }), true);
        const instance = setup.ContextEvents.createInstance(definition, { source: "training", locationId: 1, passage: "BarracksTrainingRoom" });
        assert(instance && instance.opponentId, "event must store a persistent opponent id");
        const opponent = setup.NPC.personById(instance.opponentId);
        assert(opponent && opponent.alive);
        assert(Number(opponent.age) >= 18, "the brawl event may never cast a minor");
        assert.equal(Number(opponent.state.currentLocation), 1);
    });

    testAt(156, "the global fight timing is skill-aware and the three-token offer is an exact fifty-fifty branch", () => {
        reset({ day: 4, hour: 16, minute: 0, locationId: 1, money: 10, bastionMapSeen: true, npcPopulation: [] });
        const population = setup.NPC.ensurePopulation();
        const opponent = population.find(person => Number(person.age) >= 18);
        opponent.state.currentLocation = 1;
        opponent.state.currentVenue = null;
        const session = setup.FightMinigame.createSession({ opponent, context: "test" });
        session.playerStats = { strength: 0, agility: 0, endurance: 0, combat: 0, observation: 0 };
        const noviceStrike = setup.FightMinigame.actionConfig(session, "strike");
        const noviceDodge = setup.FightMinigame.actionConfig(session, "dodge");
        const noviceBlock = setup.FightMinigame.actionConfig(session, "block");
        assert.equal(noviceStrike.mastery, 0);
        assert(Math.abs(noviceStrike.green - 1.25) < 0.001, "combat 0 must start with an extremely narrow green window");
        assert(Math.abs(noviceStrike.yellow - 2.50) < 0.001, "combat 0 must start with an extremely narrow yellow window");
        assert(Math.abs(noviceDodge.green - 1.25) < 0.001, "agility 0 must make dodging equally unforgiving");
        assert(Math.abs(noviceBlock.green - 1.25) < 0.001, "combat/endurance 0 must make blocking equally unforgiving");

        session.playerStats = { strength: 0, agility: 0, endurance: 0, combat: 5, observation: 0 };
        const masterStrike = setup.FightMinigame.actionConfig(session, "strike");
        assert.equal(masterStrike.mastery, 5);
        assert(Math.abs(masterStrike.green - noviceStrike.green * 5) < 0.001, "combat 5 must make the strike green window exactly five times the novice width");
        assert(Math.abs(masterStrike.yellow - noviceStrike.yellow * 5) < 0.001, "combat 5 must make the strike yellow window exactly five times the novice width");

        session.playerStats = { strength: 0, agility: 5, endurance: 0, combat: 0, observation: 0 };
        const masterDodge = setup.FightMinigame.actionConfig(session, "dodge");
        assert.equal(masterDodge.mastery, 5);
        assert(Math.abs(masterDodge.green - noviceDodge.green * 5) < 0.001, "agility 5 must make the dodge green window exactly five times the novice width");

        const strike = noviceStrike;
        const block = noviceBlock;
        assert(strike.traversalMs >= 900 && strike.traversalMs <= 1300, "a normal strike cursor must cross the bar in roughly one second");
        assert(block.traversalMs > strike.traversalMs, "blocking must move more slowly than striking");
        assert(block.traversalMs <= 1500, "blocking must remain brisk rather than returning to the slow prototype");
        assert.equal(setup.FightMinigame.RESULT_HOLD_MS, 1500, "the clicked position must remain visible for 1.5 seconds");
        const originalIntForTarget = setup.RNG.int;
        setup.RNG.int = (minimum, maximum, channel) => String(channel).startsWith("fight-timing-target-") ? 68 : originalIntForTarget(minimum, maximum, channel);
        try {
            const target = setup.FightMinigame.rollTargetCenter(session, "strike");
            assert.equal(target, 68, "the timing target must be rolled instead of being permanently centred");
            strike.targetCenter = target;
            assert.equal(setup.FightMinigame.timingGrade(68, strike), "excellent");
            assert.equal(setup.FightMinigame.timingGrade(50, strike), "bad", "the old fixed centre must not remain an automatic success");
            assert(target >= 26 && target <= 74, "timing targets must stay away from unfair bar edges");
        } finally {
            setup.RNG.int = originalIntForTarget;
        }

        const instance = { eventId: "barracks_training_bump", opponentId: opponent.id, actorIds: [opponent.id] };
        const originalChance = setup.RNG.chance;
        const originalShowResult = setup.ContextEvents.showResult;
        const originalStart = setup.FightMinigame.start;
        setup.ContextEvents.showResult = () => true;
        try {
            setup.RNG.chance = value => Number(value) === 50;
            assert.equal(setup.EntranceBarracks.payTrainingBump(instance), true);
            assert.equal(setup.Economy.tokens(), 7, "accepted offer must cost exactly three tokens");

            setup.Economy.setTokens(10);
            let fightOptions = null;
            setup.RNG.chance = () => false;
            setup.FightMinigame.start = options => { fightOptions = options; return options; };
            assert.equal(setup.EntranceBarracks.payTrainingBump(instance), true);
            assert.equal(setup.Economy.tokens(), 10, "an offended opponent must not take the offered tokens");
            assert(fightOptions && fightOptions.openingDisadvantage, "offence must immediately start the fight with the opponent acting first");
        } finally {
            setup.RNG.chance = originalChance;
            setup.ContextEvents.showResult = originalShowResult;
            setup.FightMinigame.start = originalStart;
            setup.ContextEvents.setResolving(false);
        }
    });

    testAt(157, "sidebar fight test launches the global minigame without requiring the random training event", () => {
        reset({ bastionMapSeen: true, inventoryUnlocked: true });
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const worldSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/10-world-system.js"), "utf8");
        assert(debugSource.includes("setup.FightMinigame.startTestFight"));
        assert(debugSource.includes("setup.Debug.enabled()"), "the debug tool menu must be gated by active debug mode");
        assert(!worldSource.includes("sidebar-test-fight-button"), "the old standalone test-fight sidebar button must be removed");
        const originalPresentAt = setup.NPC.presentAt;
        const originalStart = setup.FightMinigame.start;
        const adult = {
            id: "test_fighter_adult",
            firstName: "Marek",
            lastName: "Test",
            age: 31,
            alive: true,
            occupation: "guard",
            appearance: { musculature: "developed", bodyMass: "average" },
            personality: { aggression: 60, courage: 60, discipline: 50 },
            traits: [],
            state: {}
        };
        let received = null;
        setup.NPC.presentAt = () => [adult];
        setup.FightMinigame.start = options => {
            received = options;
            return { test: true, options };
        };
        setup.FightMinigame._session = null;
        const originalDebug = context.settings.soupirDebug;
        try {
            context.settings.soupirDebug = false;
            assert.equal(setup.FightMinigame.startTestFight(), null, "test fights must not launch while debug mode is disabled");
            assert.equal(received, null, "debug-disabled test fights must not reach the global fight engine");

            context.settings.soupirDebug = true;
            const result = setup.FightMinigame.startTestFight();
            assert(result && result.test);
            assert.equal(received.opponent, adult);
            assert.equal(received.context, "sidebarTest");
            assert.equal(received.stakes, "test");
            assert.equal(received.maxExchanges, 6);
            assert.equal(typeof received.onFinish, "function");
        } finally {
            setup.NPC.presentAt = originalPresentAt;
            setup.FightMinigame.start = originalStart;
            setup.FightMinigame._session = null;
            context.settings.soupirDebug = originalDebug;
        }
    });


    testAt(159, "underground fight club invitation uses the public fight victories from both districts", () => {
        reset({ locationId: 1, day: 3, hour: 18, minute: 0, money: 10, bastionMapSeen: true, npcPopulation: [] });
        const population = setup.NPC.ensurePopulation();
        const opponent = population.find(person => person && person.alive && Number(person.age) >= 18);
        opponent.state.currentLocation = 1;
        const originalOffer = setup.FightClub.openInvitationAfterContextFight;
        const offers = [];
        setup.FightClub.openInvitationAfterContextFight = options => { offers.push(options); return true; };
        try {
            const barracksInstance = { eventId: "barracks_training_bump", opponentId: opponent.id, actorIds: [opponent.id] };
            setup.EntranceBarracks.resolveTrainingBumpFight(barracksInstance, { outcome: "win", injury: null });
            assert.equal(offers.length, 1);
            assert.equal(offers[0].sourceDistrictId, 1);

            setup.WorldState.setLocationId(10);
            opponent.state.currentLocation = 10;
            const lowerInstance = { eventId: "lower_street_provocation", actorIds: [opponent.id] };
            setup.LowerDistrict.resolveStreetProvocationFight(lowerInstance, { outcome: "mercy", injury: null });
            assert.equal(offers.length, 2);
            assert.equal(offers[1].sourceDistrictId, 10);
        } finally {
            setup.FightClub.openInvitationAfterContextFight = originalOffer;
        }
    });

    testAt(160, "fight club meetings open only twice weekly between 21:00 and 22:00", () => {
        reset({ locationId: 1, day: 3, hour: 20, minute: 59, money: 10, bastionMapSeen: true });
        setup.FightClub.acceptInvitation(10, null);
        assert.equal(setup.FightClub.inEntryWindow(3, 20 * 60 + 59), false);
        assert.equal(setup.FightClub.inEntryWindow(3, 21 * 60), true);
        assert.equal(setup.FightClub.inEntryWindow(3, 22 * 60), true);
        assert.equal(setup.FightClub.inEntryWindow(3, 22 * 60 + 1), false);
        assert.equal(setup.FightClub.inEntryWindow(4, 21 * 60 + 30), false);
        assert.equal(setup.FightClub.nextMeetingDay(3, 20 * 60), 3);
        assert.equal(setup.FightClub.nextMeetingDay(3, 22 * 60 + 1), 6);
        assert.equal(setup.FightClub.nextMeetingDay(4, 12 * 60), 6);
        assert.equal(setup.FightClub.isMeetingDay(6), true);
        assert.equal(setup.FightClub.isMeetingDay(10), true);
        assert.equal(setup.FightClub.isMeetingDay(5), false);
    });

    testAt(161, "fight club winning bets pay even money and spectator nights can be consumed only once", () => {
        reset({ locationId: 1, day: 3, hour: 22, minute: 0, money: 10, bastionMapSeen: true, npcPopulation: [] });
        setup.FightClub.acceptInvitation(1, null);
        assert.equal(setup.FightClub.takeBet(3), true);
        assert.equal(setup.Economy.tokens(), 7);
        assert.equal(setup.FightClub.settleBet(3, "win"), 6);
        assert.equal(setup.Economy.tokens(), 13, "a winning three-token stake must produce three tokens of net profit");

        const fighters = setup.FightClub.fighterCandidates(3).slice(0, 2);
        assert.equal(fighters.length, 2);
        const originalShow = setup.FightClub.showNightResult;
        setup.FightClub.showNightResult = () => true;
        try {
            const first = setup.FightClub.resolveSpectatorMatch(fighters, [], fighters[0].id, 0);
            assert(first && first.winner);
            assert.equal(setup.FightClub.ensure().lastEventDay, 3);
            assert.equal(setup.FightClub.resolveSpectatorMatch(fighters, [], fighters[0].id, 0), false, "a second match on the same night must be rejected");
        } finally {
            setup.FightClub.showNightResult = originalShow;
        }
    });

    testAt(162, "fight club victories build crowd and sponsor-district reputation", () => {
        reset({ locationId: 1, day: 3, hour: 22, minute: 0, money: 10, bastionMapSeen: true, npcPopulation: [] });
        setup.FightClub.acceptInvitation(1, null);
        const people = setup.FightClub.fighterCandidates(3);
        const opponent = people[0];
        const audience = people.slice(1, 4);
        const districtBefore = setup.Reputation.district.get(1);
        const respectBefore = setup.Reputation.individual.get(audience[0], "respect");
        const result = setup.FightClub.recordPlayerMatch({ outcome: "win" }, opponent, audience, 0);
        assert.equal(result.won, true);
        assert.equal(setup.FightClub.ensure().playerWins, 1);
        assert.equal(setup.Reputation.district.get(1), districtBefore + 1);
        assert.equal(setup.Reputation.individual.get(audience[0], "respect"), respectBefore + 2);
    });

    testAt(163, "five personal fight-club matches grant a one-time district and Bastion reputation milestone", () => {
        reset({ locationId: 10, day: 3, hour: 22, minute: 0, money: 0, bastionMapSeen: true });
        setup.FightClub.acceptInvitation(10, null);
        const districtBefore = setup.Reputation.district.get(10);
        const bastionBefore = setup.Reputation.bastion.get();
        for (let index = 0; index < 4; index += 1) {
            const result = setup.FightClub.recordPlayerMatch({ outcome: "loss" }, null, [], 0);
            assert.equal(result.milestone, false);
        }
        const fifth = setup.FightClub.recordPlayerMatch({ outcome: "loss" }, null, [], 0);
        assert.equal(fifth.milestone, true);
        assert.equal(setup.Reputation.district.get(10), districtBefore + 5);
        assert.equal(setup.Reputation.bastion.get(), bastionBefore + 2);
        setup.FightClub.recordPlayerMatch({ outcome: "loss" }, null, [], 0);
        assert.equal(setup.Reputation.district.get(10), districtBefore + 5, "the five-match milestone must not be awarded twice");
        assert.equal(setup.Reputation.bastion.get(), bastionBefore + 2);
    });


    testAt(164, "secret expedition peddler defines ten distinct useful Old-World relics", () => {
        reset({ locationId: 2, day: 3, hour: 12, minute: 0, money: 500, npcPopulation: [] });
        const ids = setup.ExpeditionYard.PEDDLER_RELIC_IDS;
        assert.equal(ids.length, 10);
        assert.equal(new Set(ids).size, 10);
        ids.forEach(id => {
            assert(setup.Items.get(id), `${id} must be registered as an item`);
            assert(setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue > 0);
            assert(setup.ExpeditionYard.PEDDLER_RELICS[id].askingPrice > setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue * 2, `${id} must be sold at an outrageous opening price`);
        });
        assert.equal(setup.ContextEvents.definition("expedition_secret_relic_peddler").trigger.locationIds[0], 2);
    });

    testAt(165, "appraisal reveals the peddler relic value while persuasion alone can never bargain below real value", () => {
        reset({ locationId: 2, day: 3, hour: 12, minute: 0, money: 500, npcPopulation: [] });
        const character = setup.CharacterCreation.ensureCharacter();
        character.skillAllocations.appraisal = 0;
        character.skillAllocations.persuasion = 5;
        const id = "peddlerPocketTorch";
        const instance = { relicId: id, actorIds: [], currentPrice: 180, initialPrice: 180, haggleRounds: 0, appraisalLevel: 0 };
        assert.equal(setup.ExpeditionYard.peddlerMinimumPrice(instance), Math.ceil(setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue * 1.4));
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ outcome: "exceptional", success: true, chance: 95, roll: 1 });
        try {
            for (let i = 0; i < 3; i += 1) setup.ExpeditionYard.peddlerHaggle(instance);
            assert(instance.currentPrice > setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue, "persuasion without appraisal must still overpay");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
        character.skillAllocations.appraisal = 5;
        const appraisal = setup.ExpeditionYard.peddlerAppraise(instance);
        assert.equal(appraisal.level, 5);
        assert.equal(appraisal.values.value, setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue);
        assert.equal(setup.ExpeditionYard.peddlerMinimumPrice(instance), setup.ExpeditionYard.PEDDLER_RELICS[id].trueValue);
    });

    testAt(166, "buying a peddler relic adds the real item initializes charges and unlocks the level-five manual", () => {
        reset({ locationId: 2, day: 3, hour: 12, minute: 0, money: 1000, npcPopulation: [] });
        let instance = { relicId: "peddlerIrritantSpray", actorIds: [], currentPrice: 100, initialPrice: 260, haggleRounds: 0, appraisalLevel: 5 };
        let result = setup.ExpeditionYard.buyPeddlerRelic(instance);
        assert.equal(result.ok, true);
        assert(setup.Economy.inventory().includes("peddlerIrritantSpray"));
        assert.equal(setup.OldWorldRelics.charges("peddlerIrritantSpray"), 3);
        instance = { relicId: "peddlerSurvivalManual", actorIds: [], currentPrice: 120, initialPrice: 310, haggleRounds: 0, appraisalLevel: 5 };
        result = setup.ExpeditionYard.buyPeddlerRelic(instance);
        assert.equal(result.ok, true);
        assert(setup.Economy.inventory().includes("peddlerSurvivalManual"));
        assert.equal(Boolean(setup.Learning.ensure().books.owned.survival5), true);
    });

    testAt(167, "carried peddler relics grant bonuses; equipped compass no longer grants extra passive points", () => {
        reset({ locationId: 2, day: 3, hour: 12, minute: 0, money: 0, fatigue: 50, stress: 50 });
        ["peddlerCompass", "peddlerMultitool", "peddlerThermometer", "peddlerStormLighter", "peddlerPocketTorch", "peddlerStaticOrb", "peddlerThermalBlanket", "peddlerHandCrank"].forEach(id => {
            setup.Inventory.addItem(id, { silent: true });
            setup.OldWorldRelics.initialize(id);
        });
        assert.equal(setup.OldWorldRelics.skillBonus("navigation"), 0, "compass should not add a passive extra point");
        assert.equal(setup.Inventory.equip("peddlerCompass"), true);
        assert.equal(setup.CharacterCreation.effectiveSkillValue("navigation") - setup.CharacterCreation.skillValue("navigation"), 2, "compass needs the active-tool slot");
        assert.equal(setup.InteractionResolution.playerSkill("navigation") - setup.CharacterCreation.skillValue("navigation"), 2, "compass does not double-count in social resolution");
        assert.equal(setup.OldWorldRelics.skillBonus("crafting"), 1);
        assert.equal(setup.OldWorldRelics.skillBonus("medicine"), 1);
        assert.equal(setup.OldWorldRelics.skillBonus("fireHandling"), 1);
        assert.equal(setup.OldWorldRelics.skillBonus("observation"), 0);
        assert.equal(setup.OldWorldRelics.activateTorch(), true);
        assert.equal(setup.OldWorldRelics.skillBonus("observation"), 1);
        assert.equal(setup.OldWorldRelics.activateStaticOrb(), true);
        assert.equal(setup.OldWorldRelics.skillBonus("persuasion"), 1);
        const fatigueBefore = setup.PlayerState.fatigue();
        const stressBefore = setup.PlayerState.stress();
        assert.equal(setup.OldWorldRelics.useThermalBlanket(), true);
        assert(setup.PlayerState.fatigue() <= fatigueBefore - 8);
        assert(setup.PlayerState.stress() <= stressBefore - 4);
        setup.OldWorldRelics.state("peddlerPocketTorch").charges = 1;
        assert.equal(setup.OldWorldRelics.rechargeDevice(), true);
        assert(setup.OldWorldRelics.charges("peddlerPocketTorch") > 1);
    });

    testAt(168, "the ancient irritant spray provides exactly three special fight uses", () => {
        reset({ locationId: 10, day: 3, hour: 12, minute: 0, npcPopulation: [] });
        setup.Inventory.addItem("peddlerIrritantSpray", { silent: true });
        setup.OldWorldRelics.initialize("peddlerIrritantSpray");
        const opponent = setup.NPC.ensurePopulation().find(person => person && person.alive && Number(person.age) >= 18);
        assert(opponent);
        const originalRender = setup.FightMinigame.renderChoices;
        const originalYield = setup.FightMinigame.shouldYield;
        setup.FightMinigame.renderChoices = () => true;
        setup.FightMinigame.shouldYield = () => false;
        try {
            setup.FightMinigame._session = setup.FightMinigame.createSession({ opponent, context: "testRelicSpray", maxExchanges: 8 });
            assert.equal(setup.FightMinigame.useIrritantSpray(), true);
            assert.equal(setup.FightMinigame.useIrritantSpray(), true);
            assert.equal(setup.FightMinigame.useIrritantSpray(), true);
            assert.equal(setup.OldWorldRelics.charges("peddlerIrritantSpray"), 0);
            assert.equal(setup.FightMinigame.useIrritantSpray(), false);
        } finally {
            setup.FightMinigame._session = null;
            setup.FightMinigame.renderChoices = originalRender;
            setup.FightMinigame.shouldYield = originalYield;
        }
    });

    testAt(169, "the secret relic peddler appears at most once per day and rotates through unbought offers", () => {
        resetExpeditionWorld({ locationId: 2, day: 3, hour: 12, minute: 0, money: 500 });
        assert.equal(setup.ExpeditionYard.peddlerEligible(), true);
        const first = setup.ExpeditionYard.createPeddlerOffer();
        assert(first && setup.ExpeditionYard.PEDDLER_RELICS[first.relicId]);
        assert.equal(setup.ExpeditionYard.peddlerEligible(), false);
        const firstId = first.relicId;
        setup.WorldState.setClock(4, 12, 0);
        const second = setup.ExpeditionYard.createPeddlerOffer();
        assert(second && setup.ExpeditionYard.PEDDLER_RELICS[second.relicId]);
        assert.notEqual(second.relicId, firstId, "unseen relics should be offered before repeats");
    });


    testAt(170, "insect-works brood spill exposes shovel containment through works experience or Survival knowledge", () => {
        reset({ locationId: 5, day: 3, hour: 12, minute: 0, npcPopulation: [] });
        const definition = setup.ContextEvents.definition("insect_brood_crate_spill");
        assert(definition, "the insect spill public event must be registered");
        assert.equal(definition.trigger.locationIds[0], 5);
        const state = setup.InsectWorks.ensure();
        assert.equal(setup.InsectWorks.hasSpillContainmentKnowledge(), false);
        state.casualJobsCompleted = 1;
        assert.equal(setup.InsectWorks.hasSpillContainmentKnowledge(), true, "prior work in the insect works should reveal the shovel method");
        state.casualJobsCompleted = 0;
        State.variables.character.skillAllocations.survival = 1;
        assert.equal(setup.InsectWorks.hasSpillContainmentKnowledge(), true, "Survival knowledge should reveal the shovel method");
    });

    testAt(171, "insect-works spill help improves worker relations while shovel containment also raises district reputation", () => {
        reset({ locationId: 5, day: 3, hour: 12, minute: 0, npcPopulation: [] });
        const workers = setup.InsectWorks.spillWorkers();
        assert(workers.length >= 2);
        const instance = {
            instanceId: "spill-test-hand",
            eventId: "insect_brood_crate_spill",
            family: "insect_works_accident",
            actorIds: workers.map(person => person.id)
        };
        setup.ContextEvents.ensure().activeEvent = instance;
        const relationBefore = workers.map(person => ({
            familiarity: Number(person.playerRelation.familiarity) || 0,
            affinity: Number(person.playerRelation.affinity) || 0,
            respect: Number(person.playerRelation.respect) || 0
        }));
        const originalInjury = setup.Survival.maybeWorkInjury;
        const originalShowResult = setup.ContextEvents.showResult;
        setup.Survival.maybeWorkInjury = () => null;
        setup.ContextEvents.showResult = (eventInstance, options) => {
            setup.ContextEvents.finish(eventInstance, options.outcome, options.details);
            return true;
        };
        try {
            assert.equal(setup.InsectWorks.helpSpillByHand(instance), true);
        } finally {
            setup.Survival.maybeWorkInjury = originalInjury;
            setup.ContextEvents.showResult = originalShowResult;
        }
        workers.slice(0, 3).forEach((person, index) => {
            assert((Number(person.playerRelation.familiarity) || 0) >= relationBefore[index].familiarity + 2);
            assert((Number(person.playerRelation.affinity) || 0) >= relationBefore[index].affinity + 1);
            assert((Number(person.playerRelation.respect) || 0) >= relationBefore[index].respect + 1);
        });

        reset({ locationId: 5, day: 3, hour: 12, minute: 0, npcPopulation: [] });
        const shovelWorkers = setup.InsectWorks.spillWorkers();
        const shovelInstance = {
            instanceId: "spill-test-shovel",
            eventId: "insect_brood_crate_spill",
            family: "insect_works_accident",
            actorIds: shovelWorkers.map(person => person.id)
        };
        setup.ContextEvents.ensure().activeEvent = shovelInstance;
        setup.InsectWorks.ensure().casualJobsCompleted = 1;
        const shovelRelationBefore = shovelWorkers.map(person => ({
            familiarity: Number(person.playerRelation.familiarity) || 0,
            affinity: Number(person.playerRelation.affinity) || 0,
            trust: Number(person.playerRelation.trust) || 0,
            respect: Number(person.playerRelation.respect) || 0
        }));
        const districtBefore = setup.Reputation.district.get(5);
        const originalShowResultShovel = setup.ContextEvents.showResult;
        setup.ContextEvents.showResult = (eventInstance, options) => {
            setup.ContextEvents.finish(eventInstance, options.outcome, options.details);
            return true;
        };
        try {
            assert.equal(setup.InsectWorks.helpSpillWithShovel(shovelInstance), true);
        } finally {
            setup.ContextEvents.showResult = originalShowResultShovel;
        }
        assert.equal(setup.Reputation.district.get(5), districtBefore + 1);
        shovelWorkers.forEach((person, index) => {
            assert((Number(person.playerRelation.familiarity) || 0) >= shovelRelationBefore[index].familiarity + 3);
            assert((Number(person.playerRelation.affinity) || 0) >= shovelRelationBefore[index].affinity + 2);
            assert((Number(person.playerRelation.trust) || 0) >= shovelRelationBefore[index].trust + 1);
            assert((Number(person.playerRelation.respect) || 0) >= shovelRelationBefore[index].respect + 2);
        });
    });


    testAt(172, "Assembly House nervous-priest event supports all four public cults with three doctrine questions each", () => {
        const definition = setup.ContextEvents.definition("assembly_nervous_young_priest");
        assert(definition, "the nervous young priest public event must be registered");
        assert.equal(JSON.stringify(definition.trigger.locationIds), JSON.stringify([12]));

        setup.AssemblyHouse.ASSEMBLIES.forEach((cultId, index) => {
            reset({ locationId: 12, day: index + 1, hour: 19, minute: 0, npcPopulation: [], bastionMapSeen: true });
            setup.NPC.ensurePopulation();
            setup.NPC.updateAllLocations();
            assert.equal(setup.AssemblyHouse.currentAssembly(), cultId);
            const candidates = setup.AssemblyHouse.youngSermonPriests(cultId);
            assert(candidates.length > 0, `${cultId} should have a young service participant available to carry the priest role`);
            const instance = setup.AssemblyHouse.createYoungSermonInstance();
            assert(instance);
            assert.equal(instance.assemblyId, cultId);
            const actor = setup.AssemblyHouse.sermonHelperActor(instance);
            assert(actor && Number(actor.age) >= 18 && Number(actor.age) <= 32);
            assert.equal(setup.NPC.ensureCultAffiliation(actor), cultId);
            const quiz = setup.AssemblyHouse.sermonHelpQuiz(cultId);
            assert.equal(quiz.length, 3);
            quiz.forEach(question => {
                assert.equal(question.answers.length, 3);
                assert(question.answers.includes(question.correct));
                assert.equal(question.answers.filter(answer => answer === question.correct).length, 1);
            });
        });
    });

    testAt(173, "three correct sermon assists make the young priest at least friendly and raise Assembly House reputation", () => {
        reset({ locationId: 12, day: 1, hour: 19, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        const instance = setup.AssemblyHouse.createYoungSermonInstance();
        assert(instance);
        const priest = setup.AssemblyHouse.sermonHelperActor(instance);
        assert(priest);
        const relation = setup.Reputation.individual.ensure(priest);
        relation.familiarity = 0;
        relation.affinity = 0;
        relation.trust = 0;
        relation.respect = 0;
        instance.correctAnswers = 3;
        const districtBefore = setup.Reputation.district.get(12);
        const originalShowResult = setup.ContextEvents.showResult;
        setup.ContextEvents.showResult = () => true;
        try {
            assert.equal(setup.AssemblyHouse.resolveYoungPriestSermon(instance), true);
        } finally {
            setup.ContextEvents.showResult = originalShowResult;
        }
        assert(["friendly", "friend", "closeFriend"].includes(setup.NPC.playerRelationKey(priest)));
        assert.equal(setup.Reputation.district.get(12), districtBefore + 2);
    });

    testAt(174, "mixed sermon help is neutral while repeated errors damage the priest relationship and district reputation", () => {
        reset({ locationId: 12, day: 1, hour: 19, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        let instance = setup.AssemblyHouse.createYoungSermonInstance();
        assert(instance);
        let priest = setup.AssemblyHouse.sermonHelperActor(instance);
        const neutralBefore = { ...setup.Reputation.individual.ensure(priest) };
        const districtNeutralBefore = setup.Reputation.district.get(12);
        instance.correctAnswers = 2;
        const originalShowResult = setup.ContextEvents.showResult;
        setup.ContextEvents.showResult = () => true;
        try {
            assert.equal(setup.AssemblyHouse.resolveYoungPriestSermon(instance), true);
        } finally {
            setup.ContextEvents.showResult = originalShowResult;
        }
        assert.equal(JSON.stringify(setup.Reputation.individual.ensure(priest)), JSON.stringify(neutralBefore));
        assert.equal(setup.Reputation.district.get(12), districtNeutralBefore);

        reset({ locationId: 12, day: 1, hour: 19, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        instance = setup.AssemblyHouse.createYoungSermonInstance();
        priest = setup.AssemblyHouse.sermonHelperActor(instance);
        const badBefore = { ...setup.Reputation.individual.ensure(priest) };
        const districtBadBefore = setup.Reputation.district.get(12);
        instance.correctAnswers = 1;
        setup.ContextEvents.showResult = () => true;
        try {
            assert.equal(setup.AssemblyHouse.resolveYoungPriestSermon(instance), true);
        } finally {
            setup.ContextEvents.showResult = originalShowResult;
        }
        const badAfter = setup.Reputation.individual.ensure(priest);
        assert(badAfter.affinity < badBefore.affinity);
        assert(badAfter.trust < badBefore.trust);
        assert(badAfter.respect < badBefore.respect);
        assert.equal(setup.Reputation.district.get(12), districtBadBefore - 2);
    });

    testAt(175, "Marek station thread registers one persistent encounter for each of the thirteen districts", () => {
        reset({ locationId: 1, day: 3, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        const definition = setup.ContextEvents.definition("marek_searches_for_station");
        assert(definition, "Marek's station public event must be registered");
        assert.equal(JSON.stringify(definition.trigger.locationIds), JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]));
        const marek = setup.MarekTrain.resident();
        assert(marek && marek.specialRole === "lostMarek");
        const first = setup.MarekTrain.createInstance({ locationId: 1 });
        assert(first && first.firstEncounter === true);
        assert.equal(setup.MarekTrain.recordResponse(first, "kind").thread.answers.kind, 1);
        assert.equal(setup.MarekTrain.isEligible({ locationId: 1 }), false);
        assert.equal(setup.MarekTrain.isEligible({ locationId: 2 }), true);
        const second = setup.MarekTrain.createInstance({ locationId: 2 });
        assert(second && second.firstEncounter === false);
    });

    testAt(180, "Marek is addressed familiarly by first name from the second station encounter onward", () => {
        reset({ locationId: 1, day: 3, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        const first = setup.MarekTrain.createInstance({ locationId: 1 });
        assert(first && first.firstEncounter === true);
        assert.equal(first.encounterNumber, 1);
        assert.equal(setup.MarekTrain.familiarIntroKey(first), null);
        const marek = setup.MarekTrain.actor(first);
        assert(marek);
        setup.MarekTrain.recordResponse(first, "leave");
        setup.NPC.revealPublicName(marek);

        const second = setup.MarekTrain.createInstance({ locationId: 2 });
        assert(second && second.firstEncounter === false);
        assert.equal(second.encounterNumber, 2);
        assert.equal(setup.MarekTrain.personLabel(second), marek.firstName);
        assert.equal(setup.MarekTrain.familiarIntroKey(second), "marek.train.familiarIntro.0");
        setup.MarekTrain.recordResponse(second, "leave");

        const third = setup.MarekTrain.createInstance({ locationId: 3 });
        assert(third && third.firstEncounter === false);
        assert.equal(third.encounterNumber, 3);
        assert.equal(setup.MarekTrain.familiarIntroKey(third), "marek.train.familiarIntro.1");
    });

    testAt(176, "thirteen kind station replies trigger Marek's railway project only after all thirteen unique districts", () => {
        reset({ locationId: 1, day: 7, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.MarekTrain.LOCATION_IDS.forEach((locationId, index) => {
            const instance = setup.MarekTrain.createInstance({ locationId });
            assert(instance, `district ${locationId} should still have an unseen Marek encounter`);
            const result = setup.MarekTrain.recordResponse(instance, "kind");
            assert(result);
            assert.equal(result.perfect, index === 12);
        });
        const thread = setup.MarekTrain.ensureThread();
        assert.equal(thread.answers.kind, 13);
        assert.equal(thread.total, 13);
        assert.equal(thread.status, "closed");
        assert.equal(thread.outcome, "trainProject");
        const project = setup.ContextEvents.fact("marekTrainProject", null);
        assert(project && project.source === "thirteenKindReplies");
        assert.equal(project.day, 7);
    });

    testAt(177, "any non-kind station reply prevents the perfect thirteen-reply railway ending", () => {
        reset({ locationId: 1, day: 7, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.MarekTrain.LOCATION_IDS.forEach((locationId, index) => {
            const instance = setup.MarekTrain.createInstance({ locationId });
            assert(instance);
            setup.MarekTrain.recordResponse(instance, index === 4 ? "lie" : "kind");
        });
        const thread = setup.MarekTrain.ensureThread();
        assert.equal(thread.answers.kind, 12);
        assert.equal(thread.answers.lie, 1);
        assert.equal(thread.status, "closed");
        assert.equal(thread.outcome, "completed");
        assert.equal(setup.ContextEvents.fact("marekTrainProject", null), null);
    });

    testAt(178, "a witness can defend Marek after a cruel reply and cost district reputation", () => {
        reset({ locationId: 4, day: 3, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        const instance = setup.MarekTrain.createInstance({ locationId: 4 });
        assert(instance);
        const marek = setup.MarekTrain.actor(instance);
        const witness = setup.NPC.ensurePopulation().find(person => person && person.alive && Number(person.age) >= 18 && person.id !== marek.id);
        assert(witness);
        witness.state.currentLocation = 4;
        witness.state.currentVenue = null;
        const before = setup.Reputation.district.get(4);
        const originalNext = setup.RNG.next;
        const originalPick = setup.RNG.pick;
        const originalShowResult = setup.ContextEvents.showResult;
        setup.RNG.next = () => 0;
        setup.RNG.pick = values => values[0];
        setup.ContextEvents.showResult = (eventInstance, options) => {
            setup.ContextEvents.finish(eventInstance, options.outcome, options.details);
            return true;
        };
        try {
            assert.equal(setup.MarekTrain.resolve(instance, "cruel"), true);
        } finally {
            setup.RNG.next = originalNext;
            setup.RNG.pick = originalPick;
            setup.ContextEvents.showResult = originalShowResult;
        }
        assert.equal(setup.Reputation.district.get(4), before - 1);
    });

    testAt(179, "Marek's railway-project gossip enters the shared rumour system only from the following day", () => {
        reset({ locationId: 4, day: 8, hour: 12, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.ContextEvents.setFact("marekTrainProject", { day: 8, marekId: "test" });
        assert.equal(setup.Rumours.marekCandidates().length, 0);
        setup.WorldState.setClock(9, 12, 0);
        const candidates = setup.Rumours.marekCandidates();
        assert.equal(candidates.length, 1);
        assert.equal(candidates[0].key, "rumour.world.marekTrain");
        assert(candidates[0].locations.includes(4));
    });

    testAt(181, "fresh Bastions generate 180 residents without Marek consuming a minimum occupation or another special role", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        const population = setup.NPC.ensurePopulation();
        assert.equal(population.length, 180);
        const children = population.filter(person => person && Number(person.age) < 13);
        const adolescents = population.filter(person => person && Number(person.age) >= 13 && Number(person.age) < 18);
        assert.equal(children.length,30);
        assert.equal(adolescents.length,20);
        const marek = population.find(person => person && person.specialRole === "lostMarek");
        const guard = population.find(person => person && person.specialRole === "admissionGuard");
        const receptionist = population.find(person => person && person.specialRole === "infirmaryReceptionist");
        assert(marek && guard && receptionist);
        assert.equal(marek.occupation, "unemployed");
        assert.notEqual(marek.id, guard.id);
        assert.notEqual(marek.id, receptionist.id);
        Object.entries(setup.NPC.MINIMUM_OCCUPATIONS).forEach(([occupationId, minimum]) => {
            const count = population.filter(person => person && person.alive !== false && Number(person.age) >= 18 && person.occupation === occupationId).length;
            assert(count >= minimum, `${occupationId} fell below its minimum: ${count}/${minimum}`);
        });
    });

    testAt(181.5, "the admission guard keeps the exact first name introduced during the prologue", () => {
        reset({ npcPopulation: [], bastionMapSeen: true, admissionGuardName: "Miro" });
        const population = setup.NPC.ensurePopulation();
        const guard = population.find(person => person && person.specialRole === "admissionGuard");
        assert(guard, "Fresh Bastion must contain the admission guard as a persistent resident");
        assert.equal(guard.firstName, "Miro", "The resident guard must use the name spoken during admission");

        guard.firstName = "Samo";
        const usedNames = new Set(population.map(person => `${person.firstName} ${person.lastName}`));
        setup.NPC.ensureAdmissionGuardResident(population, usedNames);
        assert.equal(guard.firstName, "Miro", "Existing mismatched guard data must be repaired from PlayerState");
    });

    testAt(182, "a historical 100-resident population migrates to 180 preserving identities", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        const hundred = setup.NPC.generatePreExpansionPopulation();
        const snapshot = JSON.parse(JSON.stringify(hundred));
        setup.NPCState.setPopulation(JSON.parse(JSON.stringify(snapshot)));
        setup.NPCState.set("npcPopulationVersion", setup.NPC.PREVIOUS_POPULATION_VERSION);
        const expanded = setup.NPC.ensurePopulation();
        assert.equal(expanded.length, 180);
        snapshot.forEach(before => {
            const after = expanded.find(person => person.id === before.id);
            assert(after, `Missing preserved resident ${before.id}`);
            assert.equal(after.firstName, before.firstName);
            assert.equal(after.lastName, before.lastName);
            assert.equal(after.age, before.age);
            // The underworld may recruit a willing adult as an escort; that
            // change is recorded and is not a migration loss.
            if (!after.state?.underworldWorkTransition073) assert.equal(after.occupation, before.occupation);
            assert.equal(after.partnerId, before.partnerId);
        });
        assert.equal(setup.NPCState.get("npcPopulationVersion", 0), setup.NPC.VERSION);
    });

    testAt(183, "migration repairs a missing admission guard without reusing Marek", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        const hundred = setup.NPC.generatePreExpansionPopulation();
        const marek = hundred.find(person => person.specialRole === "lostMarek");
        const guard = hundred.find(person => person.specialRole === "admissionGuard");
        assert(marek && guard && marek.id !== guard.id);
        guard.specialRole = null;
        setup.NPCState.setPopulation(hundred);
        setup.NPCState.set("npcPopulationVersion", setup.NPC.PREVIOUS_POPULATION_VERSION);
        const expanded = setup.NPC.ensurePopulation();
        const repairedMarek = expanded.find(person => person.specialRole === "lostMarek");
        const repairedGuard = expanded.find(person => person.specialRole === "admissionGuard");
        assert(repairedMarek && repairedGuard);
        assert.notEqual(repairedMarek.id, repairedGuard.id);
        assert.equal(repairedGuard.occupation, "guard");
    });

    testAt(184, "the hidden fungal cell keeps a fixed roster across repeated Assembly House ensure calls", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        const state = setup.AssemblyHouse.ensure();
        const initial = state.secret.fanaticNpcIds.slice();
        const size = state.secret.fanaticRosterSize;
        assert(size >= 5 && size <= 8);
        assert.equal(initial.length, size);
        for (let index = 0; index < 25; index += 1) {
            setup.AssemblyHouse.ensure();
            assert.equal(state.secret.fanaticNpcIds.length, size);
            assert.deepEqual(state.secret.fanaticNpcIds, initial);
        }
    });

    testAt(185, "the 100-to-130 migration preserves the complete historical residents and unrelated utility RNG", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        const hundred = setup.NPC.generatePreExpansionPopulation();
        setup.NPCState.setPopulation(hundred);
        setup.NPCState.set("npcPopulationVersion", setup.NPC.PREVIOUS_POPULATION_VERSION);
        setup.NPCState.set("npcPopulationGenerated", true);
        setup.NPC.initializeResidents(hundred);

        const historicalSnapshot = hundred.map(person => JSON.parse(JSON.stringify(person)));
        const rng = setup.RNG.ensure();
        const utilityCounterBefore = Number(rng.counters["utils-random-int"] || 0);
        const expanded = setup.NPC.ensurePopulation();

        assert.equal(expanded.length, setup.NPC.POPULATION_SIZE);
        for (let index = 0; index < setup.NPC.PREVIOUS_POPULATION_SIZE; index += 1) {
            const original = historicalSnapshot[index];
            const migrated = JSON.parse(JSON.stringify(expanded[index]));
            // v0.2.003 reconciles household family identifiers based on genuine
            // parent, child and spouse links. All other fields and every
            // historical social link must remain bit-for-bit unchanged.
            delete original.familyId;
            delete migrated.familyId;
            // v0.3.94: the face may change (an upper-district adult gets an
            // upper-district portrait) and the visible appearance follows it.
            const portrait = setup.NPCPortraits.byId(migrated.portraitId);
            if (portrait) for (const [field, value] of Object.entries(portrait.appearance))
                if (value) assert.equal(migrated.appearance[field], value, `resident ${index} ${field} follows the portrait`);
            for (const person of [original, migrated]) { delete person.portraitId; delete person.appearance; }
            // An underworld job offer (accepted or declined) is recorded on the
            // resident; a recorded, voluntary recruitment is the only other change.
            if (migrated.state?.underworldWorkChoice091 && !original.state?.underworldWorkChoice091)
                delete migrated.state.underworldWorkChoice091;
            // A recorded, voluntary underworld recruitment is the only other change allowed.
            if (migrated.state?.underworldWorkTransition073) {
                assert.equal(migrated.state.underworldWorkTransition073.voluntary, true);
                for (const person of [original, migrated]) {
                    delete person.occupation; delete person.workLocation; delete person.state; delete person.knowledge;
                }
            }
            assert.deepEqual(migrated, original,
                `Population migration changed historical resident ${index} beyond familyId and face`);
        }
        assert.equal(
            Number(setup.RNG.ensure().counters["utils-random-int"] || 0),
            utilityCounterBefore,
            "Adding the thirty reserve residents must not advance the shared utility RNG stream"
        );
    });


    testAt(186, "Marek remains a standalone resident with no cult, fanaticism, drugs, clandestine network, mentor or fight-club role", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        const population = setup.NPC.ensurePopulation();
        const marek = population.find(person => person && person.specialRole === "lostMarek");
        assert(marek);

        /* Reproduce stale v0.1.76 data, then ensure every subsystem repairs it. */
        marek.cultAffiliation = "circle";
        marek.hiddenAffiliations = { fungalFanatic: true };
        marek.drugProfile = {
            version: setup.Drugs.NPC_PROFILE_VERSION,
            eligible: true,
            stance: "ritual",
            use: "dependent",
            dependence: 95,
            supplyNetworks: ["streetDealers", "ritualCircle"],
            hypocrisy: true
        };

        const assembly = setup.AssemblyHouse.ensure();
        assert.equal(marek.cultAffiliation, null);
        assert.equal(Boolean(marek.hiddenAffiliations && marek.hiddenAffiliations.fungalFanatic), false);
        assert.equal(assembly.secret.fanaticNpcIds.includes(marek.id), false);

        const profile = setup.Drugs.ensureNPCProfile(marek);
        assert.equal(profile.eligible, false);
        assert.equal(profile.use, "none");
        assert.equal(profile.dependence, 0);
        assert.equal(profile.supplyNetworks.length, 0);
        assert.equal(profile.hypocrisy, false);

        const clandestine = setup.Clandestine.ensure();
        clandestine.knownSuppliers[marek.id] = { networks: ["streetDealers"] };
        clandestine.networks.streetDealers.contactIds.push(marek.id);
        setup.Clandestine.ensure();
        assert.equal(Boolean(clandestine.knownSuppliers[marek.id]), false);
        assert.equal(clandestine.networks.streetDealers.contactIds.includes(marek.id), false);
        assert.equal(setup.Clandestine.knownSupplier(marek, "streetDealers", "test"), null);

        const mentorAssignments = setup.Mentors.ensureAssignments();
        assert.equal(Object.values(mentorAssignments).some(entry => entry.personId === marek.id), false);
        assert.equal(setup.FightClub.inviterCandidates(10, []).some(person => person.id === marek.id), false);
        assert.equal(setup.FightClub.fighterCandidates(1).some(person => person.id === marek.id), false);
        assert.equal(setup.NPC.shouldAttendInsectPit(marek, 1140, false), false);
        assert.equal(setup.NPC.shouldAttendPublicAssembly(marek, 1140), false);
    });


    testAt(187, "the Patient Root acts autonomously even when the player never joins the cell", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(10, 12, 0);
        const state = setup.AssemblyHouse.ensure();
        state.secret.initiated = false;
        const originalTarget = setup.AssemblyHouse.pickFanaticTarget;
        const originalActor = setup.AssemblyHouse.pickFanaticActor;
        const originalUnitFrom = setup.RNG.unitFrom;
        try {
            setup.AssemblyHouse.pickFanaticTarget = () => "waterCistern";
            setup.AssemblyHouse.pickFanaticActor = actors => actors[0];
            setup.RNG.unitFrom = key => String(key).includes(":success:") ? 0 : 0.99;
            const record = setup.AssemblyHouse.runAutonomousFanaticOperation(state, 10);
            assert(record && record.success);
            assert.equal(state.secret.initiated, false);
            const effect = setup.Sabotage.get("waterCistern");
            assert(effect);
            assert.equal(effect.source, "patientRootAutonomous");
            const pressure = setup.EconomicPressure.ensure();
            assert(pressure.influenceHistory.some(entry => entry.source === "patientRootAutonomous" && entry.id.includes("waterCistern")));
        } finally {
            setup.AssemblyHouse.pickFanaticTarget = originalTarget;
            setup.AssemblyHouse.pickFanaticActor = originalActor;
            setup.RNG.unitFrom = originalUnitFrom;
        }
    });

    testAt(188, "a failed discovered Patient Root operation can compromise a real cell member and reduce active capacity", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(12, 12, 0);
        const state = setup.AssemblyHouse.ensure();
        const rosterSize = state.secret.fanaticRosterSize;
        const originalTarget = setup.AssemblyHouse.pickFanaticTarget;
        const originalActor = setup.AssemblyHouse.pickFanaticActor;
        const originalUnitFrom = setup.RNG.unitFrom;
        try {
            setup.AssemblyHouse.pickFanaticTarget = () => "forgeBellows";
            setup.AssemblyHouse.pickFanaticActor = actors => actors[0];
            setup.RNG.unitFrom = key => {
                const text = String(key);
                if (text.includes(":success:")) return 0.99;
                if (text.includes(":detect:") || text.includes(":caught:")) return 0;
                return 0.5;
            };
            const record = setup.AssemblyHouse.runAutonomousFanaticOperation(state, 12);
            assert(record && !record.success && record.discovered && record.caught);
            assert(Number(state.secret.autonomy.compromised[record.actorId]) > 12);
            const actor = setup.NPC.personById(record.actorId);
            assert(actor && actor.hiddenAffiliations && actor.hiddenAffiliations.fungalFanatic);
            assert(setup.AssemblyHouse.ensureFanaticMembers(state).length <= rosterSize - 1);
        } finally {
            setup.AssemblyHouse.pickFanaticTarget = originalTarget;
            setup.AssemblyHouse.pickFanaticActor = originalActor;
            setup.RNG.unitFrom = originalUnitFrom;
        }
    });

    testAt(189, "new Patient Root sabotage targets have real systemic consequences", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.WorldState.setClock(8, 12, 0);
        setup.Sabotage.activate("waterCistern", { source: "test", duration: 3 });
        setup.Sabotage.activate("gateRoster", { source: "test", duration: 3 });
        setup.Sabotage.activate("libraryCollection", { source: "test", duration: 3 });
        setup.Sabotage.activate("convoyStores", { source: "test", duration: 3 });
        assert(setup.EconomicPressure.activeInfluenceScore("water", 8) > 0);
        assert.equal(setup.Sabotage.difficulty(10, "entranceBarracks"), 12);
        assert.equal(setup.Sabotage.pay(10, "entranceBarracks"), 8);
        assert.equal(setup.Sabotage.closed("council:library"), true);
        assert(setup.Sabotage.expeditionPenalty() >= 13);
    });

    testAt(190, "sabotaging Burner tribute preparation worsens diplomacy without rewriting the visible demand", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(9, 12, 0);
        const tribute = setup.ExpeditionYard.currentBurnerTribute();
        if (!tribute.initialDemand) setup.ExpeditionYard.announceBurnerTribute(tribute, setup.ExpeditionYard.burnerTension());
        const beforeDemand = JSON.stringify(tribute.currentDemand);
        const beforeTension = setup.ExpeditionYard.burnerTension();
        const actor = setup.AssemblyHouse.fanaticActorCandidates(setup.AssemblyHouse.ensure(), 9)[0];
        assert(actor);
        setup.AssemblyHouse.applyAutonomousFanaticSuccess("burnerTributePrep", actor, 9, 2);
        assert(setup.ExpeditionYard.burnerTension() > beforeTension);
        assert.equal(JSON.stringify(tribute.currentDemand), beforeDemand);
    });

    testAt(191, "Patient Root rumours expose only incidents that became public", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.WorldState.setClock(15, 12, 0);
        const autonomy = setup.AssemblyHouse.fanaticAutonomy();
        autonomy.history = [
            { id: "hidden", day: 15, targetId: "waterCistern", publicKnown: false },
            { id: "public", day: 15, targetId: "gateRoster", publicKnown: true, success: true, caught: false }
        ];
        autonomy.rumorMarkers = {};
        assert.equal(setup.AssemblyHouse.recentPublicFanaticIncident(4).id, "public");
        autonomy.rumorMarkers.public = true;
        assert.equal(setup.AssemblyHouse.recentPublicFanaticIncident(4), null);
    });

    testAt(192, "every autonomous Patient Root target is also a player order backed by a shared sabotage definition", () => {
        const targets = setup.AssemblyHouse.FANATIC_AUTONOMY_TARGETS;
        assert.equal(new Set(targets).size, targets.length);
        assert.equal(targets.length, 13);
        targets.forEach(id => {
            assert(setup.AssemblyHouse.FANATIC_ORDERS[id], "Missing fanatic order " + id);
            assert(setup.Sabotage.definition(id), "Missing sabotage definition " + id);
        });
    });

    testAt(192.1, "Patient Root autonomy is weekly-biased with a four-day absolute minimum between attempts", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(10, 12, 0);
        const autonomy = setup.AssemblyHouse.fanaticAutonomy();
        autonomy.serial = 0;
        autonomy.heat = 0;
        autonomy.compromised = {};
        const originalUnitFrom = setup.RNG.unitFrom;
        try {
            setup.RNG.unitFrom = () => 0.5;
            assert.equal(setup.AssemblyHouse.fanaticScheduleNext(autonomy, 10, 6), 17, "Normal strong-cell cadence should be about one week");
            setup.RNG.unitFrom = () => 0;
            assert.equal(setup.AssemblyHouse.fanaticScheduleNext(autonomy, 10, 6), 14, "A rare rapid opportunity may occur after four days, never sooner");
            autonomy.heat = 60;
            assert.equal(setup.AssemblyHouse.fanaticScheduleNext(autonomy, 10, 6), 18, "A hot cell should slow down rather than accelerate");
        } finally {
            setup.RNG.unitFrom = originalUnitFrom;
        }
    });

    testAt(192.2, "thirty days of autonomous Patient Root activity stay near weekly cadence and never exceed two attempts in seven days", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        const state = setup.AssemblyHouse.ensure();
        state.secret.autonomy.lastProcessedDay = 0;
        state.secret.autonomy.lastActionDay = 0;
        state.secret.autonomy.nextActionDay = 0;
        state.secret.autonomy.serial = 0;
        state.secret.autonomy.heat = 0;
        state.secret.autonomy.history = [];
        state.secret.autonomy.compromised = {};
        for (let day = 1; day <= 30; day += 1) {
            setup.WorldState.setClock(day, 12, 0);
            setup.AssemblyHouse.processFanaticAutonomyDay(state, day);
        }
        const days = state.secret.autonomy.history.map(entry => Number(entry.day));
        assert(days.length >= 3 && days.length <= 6, `Expected roughly weekly activity over 30 days, got ${days.length} attempts on days ${days.join(",")}`);
        for (let start = 1; start <= 30; start += 1) {
            const count = days.filter(day => day >= start && day <= start + 6).length;
            assert(count <= 2, `More than two Patient Root attempts fell inside days ${start}-${start + 6}: ${days.join(",")}`);
        }
    });


    testAt(192.3, "Patient Root player orders use a real giver, contextual briefing and a bounded operational window", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(10, 23, 30);
        const state = setup.AssemblyHouse.ensure();
        state.secret.initiated = true;
        state.secret.cellTrust = 60;
        state.secret.autonomy.lastActionDay = 0;
        state.secret.autonomy.nextActionDay = 10;
        state.secret.autonomy.history = [];
        assert.equal(setup.AssemblyHouse.requestOrder(), true);
        const pending = state.secret.orders.pending;
        assert(pending && pending.id && pending.giverId);
        const giver = setup.NPC.personById(pending.giverId);
        assert(giver && giver.alive && Number(giver.age) >= 18);
        assert.equal(setup.AssemblyHouse.isFanaticMember(giver), true);
        assert(["routine", "abundance", "pressure", "tribute", "security"].includes(pending.briefingKey));
        assert.equal(setup.AssemblyHouse.acceptPendingOrder(), true);
        const active = state.secret.orders.active;
        const mission = setup.WorldState.tasks().find(task => task.id === setup.AssemblyHouse.fanaticTaskId(active));
        assert(mission && mission.status === "active", "Accepting a genuine clandestine order creates a task");
        assert.equal(mission.deadline.day, active.deadlineDay);
        assert(setup.Chronicle.entries().some(entry => entry.id === `${mission.id}:accepted`), "The private briefing enters the chronicle");
        assert.equal(active.giverId, giver.id);
        assert(active.deadlineDay - active.acceptedDay >= 2 && active.deadlineDay - active.acceptedDay <= 5);
        const before = state.secret.autonomy.history.length;
        assert.equal(setup.AssemblyHouse.processFanaticAutonomyDay(state, 10), null, "An accepted player operation must reserve the cell's weekly slot");
        assert.equal(state.secret.autonomy.history.length, before);
    });

    testAt(192.4, "Patient Root preparations and sabotage methods materially resolve a player operation and postpone autonomous activity", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(14, 12, 0);
        const state = setup.AssemblyHouse.ensure();
        state.secret.initiated = true;
        state.secret.cellTrust = 50;
        state.secret.orders.active = {
            id: "waterCistern", status: "active", acceptedDay: 14, earliestDay: 14, deadlineDay: 17,
            giverId: state.secret.fanaticNpcIds[0], attempts: 0, preparations: {}, methodId: null,
            successBonus: 0, detectionModifier: 0, outcome: null, discovered: false, partial: false
        };
        state.secret.autonomy.playerOrderReserved = true;
        const originalSkill = setup.AssemblyHouse.skill;
        const originalInt = setup.RNG.int;
        const originalNext = setup.RNG.next;
        const originalModifier = setup.Difficulty.rollModifier;
        try {
            setup.AssemblyHouse.skill = () => 5;
            setup.RNG.int = () => 10;
            setup.RNG.next = () => 0.99;
            setup.Difficulty.rollModifier = () => 0;
            assert.equal(setup.AssemblyHouse.prepareOrder("watchRoutine", "AutomatedTest", true), true);
            assert(state.secret.orders.active.successBonus > 0);
            assert(state.secret.orders.active.detectionModifier < 0);
            assert.equal(setup.AssemblyHouse.selectOrderMethod("weakenValve", "AutomatedTest"), true);
            assert.equal(setup.AssemblyHouse.performSabotage(7, "AutomatedTest", true), true);
            const active = state.secret.orders.active;
            assert.equal(active.status, "completed");
            assert.equal(active.outcome, "success");
            assert.equal(active.discovered, false);
            const effect = setup.Sabotage.get("waterCistern");
            assert(effect && effect.source === "patientRootPlayer");
            const operationDay = Number(active.resolvedDay);
            assert.equal(state.secret.autonomy.lastActionDay, operationDay);
            assert(state.secret.autonomy.nextActionDay >= operationDay + 6, "Player sabotage must consume the cell's operation slot instead of stacking with autonomous sabotage");
            const mission = setup.WorldState.tasks().find(task => task.id === setup.AssemblyHouse.fanaticTaskId(active));
            assert(mission && mission.status === "active" && mission.locationId === setup.AssemblyHouse.LOCATION_ID,
                "After the attempt, the task asks for a report at the clandestine cell");
            assert(setup.Chronicle.entries().some(entry => entry.id === `${mission.id}:field-success`));
            setup.WorldState.setClock(operationDay, 23, 30);
            setup.WorldState.setLocationId(setup.AssemblyHouse.LOCATION_ID);
            assert.equal(setup.AssemblyHouse.reportOrder(), true);
            assert.equal(mission.status, "completed", "The task is complete only after the actual report");
            assert(setup.Chronicle.entries().some(entry => entry.id === `${mission.id}:reported-success`));
        } finally {
            setup.AssemblyHouse.skill = originalSkill;
            setup.RNG.int = originalInt;
            setup.RNG.next = originalNext;
            setup.Difficulty.rollModifier = originalModifier;
        }
    });

    testAt(192.5, "a failed discovered player sabotage opens an immediate Council investigation without creating fake damage", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(18, 12, 0);
        const state = setup.AssemblyHouse.ensure();
        state.secret.initiated = true;
        state.secret.orders.active = {
            id: "waterCistern", status: "active", acceptedDay: 18, earliestDay: 18, deadlineDay: 21,
            giverId: state.secret.fanaticNpcIds[0], attempts: 0, preparations: {}, methodId: "weakenValve",
            successBonus: 0, detectionModifier: 0, outcome: null, discovered: false, partial: false
        };
        state.secret.autonomy.playerOrderReserved = true;
        const originalSkill = setup.AssemblyHouse.skill;
        const originalInt = setup.RNG.int;
        const originalNext = setup.RNG.next;
        const originalModifier = setup.Difficulty.rollModifier;
        try {
            setup.AssemblyHouse.skill = () => 0;
            setup.RNG.int = () => 1;
            setup.RNG.next = () => 0;
            setup.Difficulty.rollModifier = () => 0;
            assert.equal(setup.AssemblyHouse.performSabotage(7, "AutomatedTest", true), true);
            const active = state.secret.orders.active;
            assert.equal(active.status, "failed");
            assert.equal(active.outcome, "failed");
            assert.equal(active.discovered, true);
            assert.equal(setup.Sabotage.get("waterCistern"), null, "A failed sabotage must not create damage that never happened");
            const council = setup.CouncilHouse.ensure();
            const incident = council.investigations.sabotage.incidents.at(-1);
            assert(incident && incident.targetId === "waterCistern" && incident.outcome === "failedAttempt");
            const caseRecord = setup.CouncilHouse.currentCases().find(entry => entry.templateId === "cutPipes" && entry.status === "open");
            assert(caseRecord, "A discovered failed attempt must become playable work in the investigations office immediately");
            assert(caseRecord.incidentIds.includes(incident.id));
        } finally {
            setup.AssemblyHouse.skill = originalSkill;
            setup.RNG.int = originalInt;
            setup.RNG.next = originalNext;
            setup.Difficulty.rollModifier = originalModifier;
        }
    });

    testAt(192.6, "autonomous Patient Root operations can partially succeed and still feed the investigations office when discovered", () => {
        reset({ npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        setup.WorldState.setClock(22, 12, 0);
        const state = setup.AssemblyHouse.ensure();
        const originalTarget = setup.AssemblyHouse.pickFanaticTarget;
        const originalActor = setup.AssemblyHouse.pickFanaticActor;
        const originalAccess = setup.AssemblyHouse.fanaticAccessScore;
        const originalUnitFrom = setup.RNG.unitFrom;
        try {
            setup.AssemblyHouse.pickFanaticTarget = () => "waterCistern";
            setup.AssemblyHouse.pickFanaticActor = actors => actors[0];
            setup.AssemblyHouse.fanaticAccessScore = () => 0;
            setup.RNG.unitFrom = key => {
                const text = String(key);
                if (text.includes(":success:")) return 0.64;
                if (text.includes(":detect:")) return 0;
                if (text.includes(":caught:")) return 0.99;
                return 0.5;
            };
            const record = setup.AssemblyHouse.runAutonomousFanaticOperation(state, 22);
            assert(record && !record.success && record.partial && record.discovered && !record.caught);
            const effect = setup.Sabotage.get("waterCistern");
            assert(effect && effect.severity === 1);
            const council = setup.CouncilHouse.ensure();
            assert(council.investigations.sabotage.incidents.some(entry => entry.targetId === "waterCistern" && entry.outcome === "partial"));
            assert(setup.CouncilHouse.currentCases().some(entry => entry.templateId === "cutPipes" && entry.status === "open"));
        } finally {
            setup.AssemblyHouse.pickFanaticTarget = originalTarget;
            setup.AssemblyHouse.pickFanaticActor = originalActor;
            setup.AssemblyHouse.fanaticAccessScore = originalAccess;
            setup.RNG.unitFrom = originalUnitFrom;
        }
    });


    testAt(159.71, "Entrance/Barracks daily stories stay local while shared everyday stories can occur once anywhere", () => {
        const entranceIds = [
            "barracks_bench_scrap", "barracks_spilled_bucket", "barracks_guard_provocation",
            "barracks_soup_scrapings", "barracks_hold_this", "barracks_mattress_sale", "barracks_desperate_sister", "barracks_dormitory_smell"
        ];
        for (const id of entranceIds) {
            const definition = setup.ContextEvents.definition(id);
            assert(definition, `Missing Entrance/Barracks daily event: ${id}`);
            assert.deepEqual(Array.from(definition.trigger.locationIds), [1], `${id} must stay local to Entrance/Barracks`);
            assert.equal(definition.repeatPolicy, id === "barracks_dormitory_smell" ? "repeatable" : "once");
        }
        const allLocations = Array.from({ length: 13 }, (_, index) => index + 1);
        for (const id of ["everyday_clandestine_gambling", "everyday_stupid_contest", "everyday_debt_argument"]) {
            const definition = setup.ContextEvents.definition(id);
            assert(definition, `Missing shared everyday event: ${id}`);
            assert.deepEqual(Array.from(definition.trigger.locationIds), allLocations, `${id} must be able to happen in any district`);
            assert.equal(definition.repeatPolicy, "once", `${id} should happen only once somewhere in a run`);
        }
    });

    testAt(159.72, "the buried barracks corpse starts one persistent serial-killer clue without duplicating it", () => {
        reset({ day: 9, hour: 13, minute: 0 });
        const first = setup.EntranceBarracksDaily.recordSerialClue();
        const second = setup.EntranceBarracksDaily.recordSerialClue();
        assert.equal(first, second);
        assert.equal(first.status, "active");
        assert.equal(first.bodies, 1, "rediscovering the same body must not count a second victim");
        assert.equal(first.clues.filter(clue => clue.id === "braided_wick_cord").length, 1);
        assert.equal(first.clues[0].locationId, 1);

        reset({ day: 9, hour: 13, minute: 0 });
        setup.ContextEvents.startThread("serial_killer", { stage: 1, clues: [{ id: "future_other_district_clue", locationId: 4, day: 8 }], bodies: 1, status: "active" });
        assert.equal(setup.ContextEvents.definition("barracks_dormitory_smell").isEligible({ locationId: 1 }), true,
            "a serial-killer clue discovered elsewhere must not suppress the buried Barracks body");
    });

    testAt(159.73, "a sadistic resident can deliberately plant contraband and trigger the later search thread", () => {
        reset({ day: 5, hour: 11, minute: 0 });
        const owner = { id: "test-sadist", age: 32, alive: true, traits: ["sadistic"], playerRelation: {} };
        const thread = setup.EntranceBarracksDaily.createPackageThread(owner);
        assert(thread && thread.status === "active");
        assert.equal(thread.trap, true);
        assert.equal(thread.contents, "stolenSeal", "a sadistic setup should never secretly be harmless");
        assert.equal(thread.held, true);
        setAbsoluteMinute(thread.availableAt, 1);
        assert.equal(setup.ContextEvents.definition("barracks_package_search").isEligible({ locationId: 1 }), true,
            "the planted contraband must become eligible for a later search rather than resolving immediately");
    });

    testAt(159.74, "a usable Barracks mattress changes real housing bedding rather than acting as flavour text", () => {
        reset({
            day: 4, hour: 16, minute: 0, housing: "assigned",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }
        });
        const housing = setup.Housing.ensure();
        housing.levels.bedding = 1;
        housing.durability.bedding = 40;
        setup.EntranceBarracksDaily.applyMattressEffect("good");
        assert.equal(housing.levels.bedding, 2);
        assert(housing.durability.bedding >= 72);
        const beforeStress = setup.PlayerState.stress();
        const beforeDurability = housing.durability.bedding;
        setup.EntranceBarracksDaily.applyMattressEffect("infested");
        assert(housing.durability.bedding < beforeDurability);
        assert(setup.PlayerState.stress() > beforeStress);
    });

    testAt(159.75, "gambling bystanders decide individually whether to join a cheating accusation based on their relation to the player", () => {
        const originalChance = setup.RNG.chance;
        const seen = [];
        try {
            setup.RNG.chance = chance => { seen.push(chance); return false; };
            const people = [
                { id: "accuser", playerRelation: { affinity: 0, trust: 0, respect: 0 } },
                { id: "friend", playerRelation: { affinity: 40, trust: 30, respect: 20 } },
                { id: "stranger", playerRelation: { affinity: 0, trust: 0, respect: 0 } }
            ];
            const hostile = setup.EverydayEvents.hostileGamblers(people);
            assert.deepEqual(hostile.map(person => person.id), ["accuser"], "the principal accuser always confronts the player even when bystanders stay out");
            assert.equal(seen.length, 2);
            assert(seen[0] < seen[1], "a friend must be materially less likely than a stranger to join the group beating");
        } finally {
            setup.RNG.chance = originalChance;
        }
    });


    testAt(159.76, "the serial-killer arc contains one unique corpse and clue for each of the thirteen districts", () => {
        reset({ day: 2, hour: 10, minute: 0, npcPopulation: [] });
        const defs = Object.entries(setup.SerialKiller.BODIES);
        assert.equal(defs.length, 13);
        assert.deepEqual(defs.map(([, def]) => Number(def.locationId)).sort((a, b) => a - b), Array.from({ length: 13 }, (_, index) => index + 1));
        assert.equal(new Set(defs.map(([, def]) => def.clueId)).size, 13);
        for (const [id, def] of defs) {
            if (id !== "barracks" && id !== "insectArena") assert(setup.ContextEvents.definition(def.eventId), `Missing corpse event for ${id}`);
        }
    });

    testAt(159.77, "serial-killer discoveries are separated by two to four days and can happen in any remaining district", () => {
        reset({ day: 3, hour: 9, minute: 0, npcPopulation: [] });
        const thread = setup.SerialKiller.ensure();
        thread.nextMurderDay = 3;
        assert.equal(setup.SerialKiller.canBodyAppear("central"), true);
        setup.SerialKiller.recordBody("central");
        assert.equal(setup.SerialKiller.canBodyAppear("warehouses"), false, "a second corpse must not appear on the same day");
        assert(thread.nextMurderDay >= 5 && thread.nextMurderDay <= 7);
        setAbsoluteMinute((thread.nextMurderDay - 1) * 1440 + 600, 7);
        assert.equal(setup.SerialKiller.canBodyAppear("warehouses"), true);
    });

    testAt(159.78, "the murderer is a persistent adult Last Flame cleric opposed to mycelium water", () => {
        reset({ day: 1, hour: 9, minute: 0, npcPopulation: [] });
        const thread = setup.SerialKiller.ensure();
        const killer = setup.SerialKiller.ensureKiller(thread);
        assert(killer);
        assert(Number(killer.age) >= 18);
        assert(["priest", "preacher"].includes(killer.occupation));
        assert.equal(killer.cultAffiliation, "lastFlame");
        assert.equal(killer.drugProfile.stance, "opposed");
        assert.equal(killer.drugProfile.use, "none");
        assert.equal(killer.id, thread.killerNpcId);
    });

    testAt(159.79, "all thirteen corpse clues unlock a deduction that points to the same persistent killer", () => {
        reset({ day: 1, hour: 8, minute: 0, npcPopulation: [] });
        const thread = setup.SerialKiller.ensure();
        let day = 1;
        for (const id of setup.SerialKiller.BODY_KEYS) {
            setup.WorldState.setClock(day, 8, 0);
            thread.nextMurderDay = day;
            setup.SerialKiller.recordBody(id);
            day += 2;
        }
        assert.equal(thread.bodyIds.length, 13);
        assert.equal(thread.clues.length, 13);
        assert.equal(new Set(thread.clues.map(clue => clue.id)).size, 13);
        assert.equal(setup.SerialKiller.canDeduce(), true);
        assert(setup.SerialKiller.person(thread.killerNpcId));
    });

    testAt(159.785, "the desperate woman at the gate is a local one-shot event with an adult outsider and layered lie checks", () => {
        reset({ day: 6, hour: 10, minute: 0, npcPopulation: [] });
        setup.NPC.ensurePopulation();
        const definition = setup.ContextEvents.definition("barracks_desperate_sister");
        assert(definition, "Missing desperate outsider gate event");
        assert.deepEqual(Array.from(definition.trigger.locationIds), [1]);
        assert.equal(definition.repeatPolicy, "once");

        const guard = setup.NPCState.population().find(person => person && person.specialRole === "admissionGuard")
            || setup.NPCState.population().find(person => person && person.occupation === "guard");
        assert(guard, "The generated Bastion must contain a gate guard for the event");
        const instance = setup.EntranceBarracksDaily.createGateSisterInstance();
        assert(instance);
        assert.equal(instance.guardId, guard.id);
        assert(instance.womanAge >= 18 && instance.womanAge <= 24, "the desperate newcomer must always be an adult");
        assert(setup.EntranceBarracksDaily.GATE_SISTER_ORIGINS.some(origin => origin.id === instance.originId));
        assert.notEqual(instance.womanName, instance.decoyName);

        const character = setup.PlayerState.character();
        character.publicBackground = setup.EntranceBarracksDaily.gateSisterOrigin(instance).backgroundId;
        assert.equal(setup.EntranceBarracksDaily.gateSisterOriginScore(instance, "same"), 4,
            "matching the player's declared origin to the woman's real visual origin should be strong evidence without another generic persuasion roll");

        instance.storyScore = -2;
        const weak = setup.EntranceBarracksDaily.gateSisterFinalChance(instance, guard);
        instance.storyScore = 5;
        const strong = setup.EntranceBarracksDaily.gateSisterFinalChance(instance, guard);
        assert(strong > weak, "coherent answers must materially improve the chance that the guard believes the sibling story");

        const thread = setup.EntranceBarracksDaily.recordGateSisterOutcome(instance, "admitted");
        assert.equal(thread.status, "closed");
        assert.equal(thread.outcome, "admitted");
        assert.equal(thread.womanName, instance.womanName);
        assert.equal(thread.originId, instance.originId);
        assert.equal(thread.enteredBastion, true);
        assert.equal(thread.playerHelpedAtGate, true);
        assert.equal(thread.playerRefusedAtGate, false);
        assert.equal(thread.gratitude, 3);
        assert.equal(thread.resentment, 0);
        assert.equal(thread.history[0].choice, "admitted");
    });

    testAt(159.786, "refuting the desperate woman's lie persists as a distinct branch for later encounters", () => {
        reset({ day: 6, hour: 10, minute: 0, npcPopulation: [] });
        setup.NPC.ensurePopulation();
        const instance = setup.EntranceBarracksDaily.createGateSisterInstance();
        assert(instance);
        const thread = setup.EntranceBarracksDaily.recordGateSisterOutcome(instance, "denied");
        assert.equal(thread.outcome, "denied");
        assert.equal(thread.enteredBastion, false);
        assert.equal(thread.playerHelpedAtGate, false);
        assert.equal(thread.playerRefusedAtGate, true);
        assert.equal(thread.lieCaughtAtGate, false);
        assert.equal(thread.gratitude, 0);
        assert.equal(thread.resentment, 2);
        assert.equal(thread.history[0].choice, "denied");

        setup.EntranceBarracksDaily.updateGateSisterStory({
            eventId: "future-test",
            choice: "helpedLater",
            gratitude: 1,
            favor: 2,
            trouble: 1,
            encounter: 1,
            enteredBastion: true,
            stage: 2
        });
        assert.equal(thread.enteredBastion, true);
        assert.equal(thread.stage, 2);
        assert.equal(thread.encounters, 2);
        assert.equal(thread.gratitude, 1);
        assert.equal(thread.favorBalance, 2);
        assert.equal(thread.troubleBalance, 1);
        assert.equal(thread.history.at(-1).eventId, "future-test");
    });

    testAt(159.795, "the Expedition Yard corpse cancels every scheduled departure for that day only", () => {
        resetExpeditionWorld({ day: 12, hour: 5, minute: 0 });
        const state = setup.ExpeditionYard.ensure();
        setup.ExpeditionYard.ensureCalendar(state);
        const today = state.expeditionCalendar.expeditions.filter(entry => entry.status === "scheduled" && Number(entry.day) === 12);
        if (!today.length) {
            state.expeditionCalendar.expeditions.push({ id: "serial-test-exp", manifestId: "scavenging", day: 12, minute: 420, estimatedHours: 3, maxCrew: 3, crewIds: [], status: "scheduled", playerEnrolled: false });
        }
        const cancelled = setup.SerialKiller.cancelExpeditionsToday();
        assert(cancelled >= 1);
        assert(state.expeditionCalendar.expeditions.filter(entry => Number(entry.day) === 12).every(entry => entry.status !== "scheduled"));
        assert.equal(setup.SerialKiller.isVenueClosed("expeditionYard"), true);
    });


    testAt(159.81, "the twelve selected this content pass stories are one-shot events in their intended districts", () => {
        const expected = {
            story_missing_crate: [7],
            story_newcomer_price: [4],
            story_bag_emptied: [1],
            story_soup_floor: [9],
            story_three_tokens: [10],
            story_foreman_favor: [7],
            story_clear_water: [6],
            story_not_even_there: [1, 3, 4, 5, 6, 7, 8, 9, 11],
            story_verrier_object: [3],
            story_ignifere_forge: [8],
            story_hum_stops: [4, 12],
            story_next_newcomer: [1]
        };
        for (const [id, locations] of Object.entries(expected)) {
            const definition = setup.ContextEvents.definition(id);
            assert(definition, `Missing selected story event: ${id}`);
            assert.equal(definition.repeatPolicy, "once", `${id} must happen at most once per run`);
            assert.deepEqual(Array.from(definition.trigger.locationIds).map(Number).sort((a, b) => a - b), locations.slice().sort((a, b) => a - b));
        }
    });

    testAt(159.82, "newcomer-targeted stories fade while the later newcomer-at-the-gate story waits for player seniority", () => {
        reset({ day: 2, hour: 10, minute: 0, bastionArrivalDay: 1, bastionStatus: "provisionalResident" });
        const originalAdults = setup.StoryEvents.adults;
        const originalVendor = setup.StoryEvents.presentVendor;
        try {
            const adults = [
                { id: "test-adult-a", age: 30, alive: true, isMinor: false, occupation: "vendor" },
                { id: "test-adult-b", age: 35, alive: true, isMinor: false, occupation: "guard" }
            ];
            setup.StoryEvents.adults = () => adults;
            setup.StoryEvents.presentVendor = () => adults[0];
            assert.equal(setup.ContextEvents.definition("story_newcomer_price").isEligible({ locationId: 4 }), true,
                "a socially exposed recent arrival should be eligible for the newcomer markup story");
            assert.equal(setup.ContextEvents.definition("story_next_newcomer").isEligible({ locationId: 1 }), false,
                "the mirror scene with a later newcomer must not happen immediately after arrival");
            State.variables.day = 45;
            assert.equal(setup.ContextEvents.definition("story_newcomer_price").isEligible({ locationId: 4 }), false,
                "explicit newcomer exploitation should fade after the early-arrival period");
            assert.equal(setup.ContextEvents.definition("story_next_newcomer").isEligible({ locationId: 1 }), true,
                "after two weeks the player can encounter someone newer than themselves");
        } finally {
            setup.StoryEvents.adults = originalAdults;
            setup.StoryEvents.presentVendor = originalVendor;
        }
    });

    testAt(159.83, "accepting the warehouse foreman's corrupt favor explicitly improves his relation to the player", () => {
        reset({ day: 8, hour: 14, minute: 0 });
        const foreman = { id: "test-foreman-favor", age: 43, alive: true, isMinor: false, occupation: "foreman", playerRelation: {} };
        const originalPerson = setup.StoryEvents.person;
        const originalName = setup.StoryEvents.name;
        const originalOpenScene = setup.ContextEvents.openScene;
        const originalParagraph = setup.ContextEvents.paragraph;
        const originalActions = setup.StoryEvents.actions;
        const originalAddButton = setup.ContextEvents.addButton;
        const originalFinish = setup.StoryEvents.finish;
        const originalActive = setup.Careers.active;
        const originalChangeRelation = setup.SocialActions.changeRelation;
        const handlers = [];
        let capturedRelation = null;
        try {
            setup.StoryEvents.person = () => foreman;
            setup.StoryEvents.name = () => "Foreman Test";
            setup.ContextEvents.openScene = (_title, render) => render({ appendChild() {} });
            setup.ContextEvents.paragraph = () => null;
            setup.StoryEvents.actions = () => ({});
            setup.ContextEvents.addButton = (_container, label, handler) => { handlers.push({ label, handler }); return null; };
            setup.StoryEvents.finish = () => true;
            setup.Careers.active = () => null;
            setup.SocialActions.changeRelation = (person, changes) => { capturedRelation = { person, changes: Object.assign({}, changes) }; return changes; };
            setup.StoryEvents.openForemanFavor({ actorIds: [foreman.id] });
            assert(handlers.length >= 1, "the corrupt favor must expose an acceptance choice");
            const accept = handlers.find(entry => entry.label === setup.t("story.foremanFavor.choice.accept"));
            assert(accept, "the acceptance choice is labelled as such");
            accept.handler();
            assert(capturedRelation && capturedRelation.person === foreman);
            assert(capturedRelation.changes.affinity > 0, "acceptance must make the foreman like the player more");
            assert(capturedRelation.changes.trust > 0, "acceptance must increase the foreman's trust");
            assert(capturedRelation.changes.respect > 0, "acceptance must increase the foreman's respect");
            assert(capturedRelation.changes.familiarity > 0, "acceptance must make the relationship more familiar");
        } finally {
            setup.StoryEvents.person = originalPerson;
            setup.StoryEvents.name = originalName;
            setup.ContextEvents.openScene = originalOpenScene;
            setup.ContextEvents.paragraph = originalParagraph;
            setup.StoryEvents.actions = originalActions;
            setup.ContextEvents.addButton = originalAddButton;
            setup.StoryEvents.finish = originalFinish;
            setup.Careers.active = originalActive;
            setup.SocialActions.changeRelation = originalChangeRelation;
        }
    });

    testAt(159.84, "the Presses offer only a mouthful of mycelium water and the sample applies a fractional drug exposure", () => {
        reset({ day: 5, hour: 12, minute: 0 });
        setup.PlayerState.setHunger(60);
        setup.PlayerState.setStress(50);
        setup.PlayerState.setFatigue(40);
        const record = setup.Drugs.substanceState("myceliumWater");
        const beforeDoses = Number(record.totalDoses) || 0;
        const beforeInventory = typeof setup.Drugs.inventoryDoseCount === "function" ? setup.Drugs.inventoryDoseCount() : 0;
        const result = setup.StoryEvents.sampleMyceliumWater();
        assert(result);
        assert.equal(Number(record.totalDoses), beforeDoses + 0.25, "a shared swig must count as only a quarter dose");
        assert.equal(record.activeQuality, "clean");
        assert.equal(record.activeIntensity, 22);
        assert(setup.PlayerState.hunger() < 53, "the mouthful should materially reduce hunger even after normal time metabolism");
        assert(setup.PlayerState.stress() < 44, "the mouthful should materially reduce stress");
        assert(setup.PlayerState.fatigue() < 35, "the mouthful should materially reduce fatigue");
        if (typeof setup.Drugs.inventoryDoseCount === "function") assert.equal(setup.Drugs.inventoryDoseCount(), beforeInventory,
            "accepting a swig from someone else's bottle must not add or consume a bottle in the player's inventory");
    });

    testAt(159.85, "the Verrier relic and forge Ignifere scenes preserve the SOUPIR canon", () => {
        const relicIds = setup.StoryEvents.relicIds();
        assert(relicIds.length > 0, "the Verrier scene needs the same old-world relic pool used by the Expedition Yard");
        for (const id of relicIds) assert(setup.ExpeditionYard.RELICS[id], `Unknown expedition relic in Verrier pool: ${id}`);
        const sources = sourceText(JAVASCRIPT, ".js");
        assert(sources.includes('const relicId = ids.length ? ids[setup.RNG.int(0, ids.length - 1, "verrier-relic")]'),
            "the Verrier event must draw a real old-world Expedition Yard relic");
        const ignifereLead = setup.t("story.ignifereForge.lead");
        assert(/lizard|lézard|lagarto|gyík/i.test(ignifereLead), "the Ignifere must be described as a small lizard/reptile rather than a heat-producing creature");
        assert(/heat|chaleur|calor|hő/i.test(ignifereLead), "forge heat must be what increases the Ignifere's speed and reactions");
        assert(/bite|mors|mord|harap/i.test(ignifereLead), "the cutting bite must remain central to the Ignifere danger");
    });


    testAt(159.86, "the three approved consequence arcs register as choice-first one-shot events", () => {
        const expected = {
            arc_locker47: [7],
            arc_locker47_market: [4],
            arc_locker47_owner: [10],
            arc_small_debt: [4],
            arc_small_debt_repay: [4, 10],
            arc_small_debt_shark: [10],
            arc_ignifere_forge_followup: [8]
        };
        for (const [id, locations] of Object.entries(expected)) {
            const definition = setup.ContextEvents.definition(id);
            assert(definition, `Missing consequence-arc event: ${id}`);
            assert.equal(definition.repeatPolicy, "once", `${id} must resolve at most once per run`);
            assert.deepEqual(Array.from(definition.trigger.locationIds).map(Number).sort((a, b) => a - b), locations.slice().sort((a, b) => a - b));
        }
    });

    testAt(159.87, "Locker 47 unlocks its Market and owner consequences independently after participation", () => {
        reset({ day: 10, hour: 10, minute: 0, npcPopulation: [] });
        const people = setup.NPC.ensurePopulation().filter(p => p.alive && !p.isMinor && p.age >= 18);
        const [thief, vendor, owner] = people;
        assert(thief && vendor && owner);
        setup.StoryArcs.startLocker47(thief, false, owner.id);
        const thread = setup.ContextEvents.thread("locker47");
        assert(thread && thread.participated);
        State.variables.day = 12;
        const originalVendor = setup.StoryEvents.presentVendor;
        const originalAdults = setup.StoryEvents.adults;
        try {
            setup.StoryEvents.presentVendor = () => vendor;
            setup.StoryEvents.adults = locationId => Number(locationId) === 10 ? [owner] : [vendor];
            const market = setup.ContextEvents.definition("arc_locker47_market");
            const ownerEvent = setup.ContextEvents.definition("arc_locker47_owner");
            assert.equal(market.isEligible({ locationId: 4 }), true);
            assert.equal(ownerEvent.isEligible({ locationId: 10 }), true,
                "the owner branch must not wait for the Market branch");
            thread.marketDone = true;
            assert.equal(ownerEvent.isEligible({ locationId: 10 }), true,
                "the owner branch must still be available after the Market branch");
            thread.marketDone = false;
            thread.ownerDone = true;
            assert.equal(market.isEligible({ locationId: 4 }), true,
                "the Market branch must still be available after the owner branch");
        } finally {
            setup.StoryEvents.presentVendor = originalVendor;
            setup.StoryEvents.adults = originalAdults;
        }
    });

    testAt(159.88, "the small loan chooses repayment or loan-shark collection, never both", () => {
        reset({ day: 6, hour: 12, minute: 0, npcPopulation: [] });
        const borrower = setup.NPC.ensurePopulation().find(p => p.alive && !p.isMinor && p.age >= 18);
        assert(borrower);
        borrower.playerRelation = { ...(borrower.playerRelation || {}), familiarity: 20 };
        setup.StoryArcs.startSmallDebt(borrower, 5, 5);
        const thread = setup.ContextEvents.thread("smallDebt");
        assert(["repay", "shark"].includes(thread.branch));
        State.variables.day = 13;
        const originalAdults = setup.StoryEvents.adults;
        try {
            setup.StoryEvents.adults = () => [{ id: "test-shark", age: 40, alive: true, isMinor: false, playerRelation: {} }];
            const repay = setup.ContextEvents.definition("arc_small_debt_repay");
            const shark = setup.ContextEvents.definition("arc_small_debt_shark");
            if (thread.branch === "repay") {
                assert.equal(repay.isEligible({ locationId: 4 }), true);
                assert.equal(shark.isEligible({ locationId: 10 }), false);
            } else {
                assert.equal(shark.isEligible({ locationId: 10 }), true);
                assert.equal(repay.isEligible({ locationId: 4 }), false);
            }
        } finally {
            setup.StoryEvents.adults = originalAdults;
        }
    });

    testAt(159.89, "running from the false-guarantor collector costs more than simply paying eight", () => {
        reset({ day: 20, hour: 15, minute: 0 });
        setup.Economy.setTokens(8);
        const direct = setup.StoryArcs.takeCost(8, { creditorId: "direct-test", locationId: 10 });
        assert.equal(direct.paid + direct.unpaid, 8);
        assert.equal(setup.EconomicPressure.totalDebt(), 0);
        setup.Economy.setTokens(8);
        const escaped = setup.StoryArcs.takeCost(12, { creditorId: "escape-test", locationId: 10, fee: 0 });
        assert.equal(escaped.paid + escaped.unpaid, 12);
        assert(escaped.due > direct.due, "fleeing must impose a larger total loss than paying the claim");
        assert(setup.EconomicPressure.totalDebt() >= 4, "the unpaid escape cost must persist as a real debt");
    });

    testAt(159.90, "the first Forge Ignifere attack arms a delayed investigation-and-resolution follow-up", () => {
        reset({ day: 3, hour: 11, minute: 0 });
        const first = setup.ContextEvents.definition("story_ignifere_forge");
        assert(first && typeof first.onFinish === "function");
        first.onFinish({ eventId: "story_ignifere_forge" }, { outcome: "cool_success" });
        const thread = setup.ContextEvents.thread("ignifereForgeArc");
        assert(thread && thread.status === "active");
        assert.equal(thread.eligibleDay, 5);
        const follow = setup.ContextEvents.definition("arc_ignifere_forge_followup");
        assert.equal(follow.isEligible({ locationId: 8 }), false, "the infestation should not recur immediately");
        State.variables.day = 5;
        assert.equal(follow.isEligible({ locationId: 8 }), true);
        const lead = setup.t("arc.ignifereFollowup.opening.lead");
        assert(/heat|chaleur|calor|meleg/i.test(lead), "ambient Forge heat must remain the source of Ignifere speed/reactivity");
        assert(!/produce heat|produit de la chaleur|produce calor|termel hot/i.test(lead), "Igniferes must never be described as generating heat");
    });

    testAt(44.99975, "legacy workplace incidents bind to real persistent NPCs and change those relationships", () => {
        const originalResolve = setup.InteractionResolution.resolve;
        let capturedActor = null;
        setup.InteractionResolution.resolve = (person) => {
            capturedActor = person;
            return { success: true, outcome: "success", total: 10, chance: 80, roll: 20 };
        };
        try {
            const checkRelationRise = (actor, before, label) => {
                assert(actor && setup.NPC.personById(actor.id) === actor, `${label} incident actor must be the real persistent NPC object`);
                const after = setup.Reputation.individual.ensure(actor);
                assert(after.familiarity > before.familiarity || after.trust > before.trust || after.respect > before.respect, `${label} incident must modify the actor's real relationship`);
            };

            reset({ day: 8, hour: 12, minute: 0, locationId: 8, npcPopulation: [] });
            const workshopActor = setup.Workshops.incidentActor("injuredWorker");
            assert(workshopActor);
            const workshopBefore = { ...setup.Reputation.individual.ensure(workshopActor) };
            capturedActor = null;
            setup.Workshops.resolveIncident("injuredWorker", "treat");
            assert.equal(capturedActor, workshopActor, "Workshop resolution must use the actor chosen when the incident was created");
            checkRelationRise(workshopActor, workshopBefore, "Workshop");
            assert.equal(setup.Workshops.ensure().lastIncidentActorId, workshopActor.id);

            reset({ day: 8, hour: 12, minute: 0, locationId: 6, npcPopulation: [] });
            const myceliumActor = setup.MyceliumWorks.incidentActor("injuredWorker");
            assert(myceliumActor);
            const myceliumBefore = { ...setup.Reputation.individual.ensure(myceliumActor) };
            capturedActor = null;
            setup.MyceliumWorks.resolveIncident("injuredWorker", "treat");
            assert.equal(capturedActor, myceliumActor, "Mycelium incident must resolve against the same persistent worker");
            checkRelationRise(myceliumActor, myceliumBefore, "Mycelium");

            reset({ day: 8, hour: 12, minute: 0, locationId: 7, npcPopulation: [] });
            const warehouseState = setup.Warehouses.ensure();
            const warehouseActor = setup.Warehouses.incidentActor(warehouseState);
            assert(warehouseActor && warehouseState.incidentActorId === warehouseActor.id);
            const warehouseBefore = { ...setup.Reputation.individual.ensure(warehouseActor) };
            const warehouseChoice = Object.keys(setup.Warehouses.INCIDENTS[warehouseState.incidentId].choices)[0];
            capturedActor = null;
            setup.Warehouses.resolveIncident(warehouseState.incidentId, warehouseChoice);
            assert.equal(capturedActor, warehouseActor, "Warehouse daily incident must keep its assigned resident");
            checkRelationRise(warehouseActor, warehouseBefore, "Warehouse");

            reset({ day: 8, hour: 12, minute: 0, locationId: 9, npcPopulation: [] });
            const restaurantState = setup.CommunalRestaurant.ensure();
            const restaurantActor = setup.CommunalRestaurant.incidentActor(restaurantState);
            assert(restaurantActor && restaurantState.incidentActorId === restaurantActor.id);
            const restaurantBefore = { ...setup.Reputation.individual.ensure(restaurantActor) };
            const restaurantChoice = Object.keys(setup.CommunalRestaurant.INCIDENTS[restaurantState.incidentId].choices)[0];
            capturedActor = null;
            setup.CommunalRestaurant.resolveIncident(restaurantState.incidentId, restaurantChoice);
            assert.equal(capturedActor, restaurantActor, "Restaurant daily incident must resolve with its persistent worker or diner");
            checkRelationRise(restaurantActor, restaurantBefore, "Restaurant");

            reset({ day: 8, hour: 12, minute: 0, locationId: 3, npcPopulation: [], infirmaryStage: "finished", infirmaryAssessmentComplete: true });
            const infirmaryState = setup.InfirmaryDistrict.ensure();
            infirmaryState.activeCareer = "care";
            infirmaryState.careCareer.grade = 0;
            infirmaryState.incidentId = "collapsedPatient";
            infirmaryState.incidentScheduled = true;
            infirmaryState.incidentStartMinute = 0;
            infirmaryState.incidentEndMinute = 1439;
            infirmaryState.incidentStatus = "active";
            infirmaryState.incidentResolved = false;
            infirmaryState.incidentOutcomeApplied = false;
            const infirmaryActor = setup.InfirmaryDistrict.pickIncidentActor("collapsedPatient", 8);
            assert(infirmaryActor);
            infirmaryState.incidentActorId = infirmaryActor.id;
            const infirmaryBefore = { ...setup.Reputation.individual.ensure(infirmaryActor) };
            capturedActor = null;
            setup.InfirmaryDistrict.resolveIncident("collapsedPatient", "stabilize");
            assert.equal(capturedActor, infirmaryActor, "Infirmary incident must act on the same persistent patient");
            checkRelationRise(infirmaryActor, infirmaryBefore, "Infirmary");

            const infirmaryKnowledge = setup.NPC.ensureKnowledge(infirmaryActor);
            infirmaryKnowledge.nameLevel = 0;
            infirmaryKnowledge.name = false;
            const incidentTitle = setup.Careers.incidentActorTitle("Incident", infirmaryActor);
            assert(incidentTitle.includes(infirmaryActor.firstName), "Incident UI should expose the persistent actor's actual first name instead of a physical-description placeholder");
            assert.equal(Number(setup.NPC.ensureKnowledge(infirmaryActor).nameLevel), 1, "Meeting an incident actor should persist their first name in NPC knowledge");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });

    testAt(44.99976, "barracks daily incidents keep one persistent foreground resident for the whole day", () => {
        reset({ day: 8, hour: 12, minute: 0, locationId: 1, npcPopulation: [] });
        const state = setup.EntranceBarracks.ensure();
        const incidentId = setup.EntranceBarracks.dailyIncident();
        const actor = setup.EntranceBarracks.dailyIncidentActor(incidentId, state);
        assert(actor, "Barracks daily incident must bind to a real adult resident");
        assert.equal(setup.NPC.personById(actor.id), actor, "Barracks incident actor must be the persistent population object");
        assert.equal(state.incidentActorId, actor.id);
        assert.equal(state.incidentActorIncidentId, incidentId);
        assert.equal(state.incidentActorDay, 8);
        assert.equal(setup.EntranceBarracks.dailyIncidentActor(incidentId, state), actor, "Repeated rendering on the same day must not recast the scene");
        assert(setup.EntranceBarracks.dailyIncidentLabel(state).includes(setup.World.personName(actor)), "The district summary must expose the resident instead of an anonymous guard");

        const before = { ...setup.Reputation.individual.ensure(actor) };
        setup.EntranceBarracks.observeIncident();
        const after = setup.Reputation.individual.ensure(actor);
        assert(after.familiarity > before.familiarity, "Watching the incident should at least make the same face more familiar");
        assert.equal(state.lastIncidentActorId, actor.id, "The observed incident should retain the resident id for later continuity");
        assert.equal(state.lastResult.values.person, setup.World.personName(actor), "Incident copy must name the bound resident");
    });

    testAt(44.99977, "the insect brood spill surfaces its persistent carrier and stores social memory", () => {
        reset({ day: 8, hour: 12, minute: 0, locationId: 5, npcPopulation: [] });
        const workers = setup.InsectWorks.spillWorkers();
        assert(workers.length >= 2, "Brood spill requires multiple persistent insect workers");
        const instance = { id: "test-brood-spill", definitionId: "insect_brood_crate_spill", actorIds: workers.map(person => person.id) };
        const carrier = setup.InsectWorks.spillCarrier(instance);
        assert(carrier && setup.NPC.personById(carrier.id) === carrier, "The carrier must be the actual persistent resident object");
        assert.equal(setup.InsectWorks.spillActorName(instance), setup.World.personName(carrier));

        const before = { ...setup.Reputation.individual.ensure(carrier) };
        const originalShowResult = setup.ContextEvents.showResult;
        let captured = null;
        setup.ContextEvents.showResult = (eventInstance, options) => { captured = { eventInstance, options }; return true; };
        try {
            setup.InsectWorks.ignoreSpill(instance);
        } finally {
            setup.ContextEvents.showResult = originalShowResult;
        }
        const after = setup.Reputation.individual.ensure(carrier);
        assert(after.familiarity > before.familiarity && after.affinity < before.affinity, "Ignoring a named worker's accident must alter that resident's real relationship");
        const memory = setup.NPCMemory.ensure(carrier);
        assert(memory.entries.some(entry => entry.type === "playerIgnoredBroodSpill" && entry.source === "insectWorks:broodSpill"), "The carrier should remember that the player walked away");
        assert(captured && captured.options.title.includes(setup.World.personName(carrier)), "The result UI must display the persistent carrier's identity");
        assert.equal(captured.options.details.carrier, setup.World.personName(carrier));
    });

    testAt(44.99978, "housing home incidents keep persistent residents and a recurring racket crew", () => {
        reset({ day: 8, hour: 21, minute: 0, locationId: 10, location: "lowerDistrict", npcPopulation: [] });
        const housing = setup.Housing.ensure();
        housing.assigned = true;
        housing.type = "private";
        setup.Housing.ensureExpansion(housing);

        const intruderEvent = setup.Housing.bindHomeEventActors({ type: "intrusion", day: 8, resolved: false }, housing);
        const intruder = setup.Housing.homeEventActor(intruderEvent);
        assert(intruder && setup.NPC.personById(intruder.id) === intruder, "A home intruder must be a real persistent adult resident");
        assert.equal(intruderEvent.actorId, intruder.id);
        assert.equal(setup.Housing.homeEventActor(intruderEvent), intruder, "Re-reading the event must keep the same intruder");

        const firstRacket = setup.Housing.bindHomeEventActors({ type: "racket", day: 8, resolved: false }, housing);
        const firstCrew = firstRacket.actorIds.slice();
        assert.equal(firstCrew.length, 3, "The racket should bind a small persistent crew");
        assert.equal(new Set(firstCrew).size, 3, "Racket members must be distinct residents");
        firstCrew.forEach(id => {
            const person = setup.NPC.personById(id);
            assert(person && Number(person.age) >= 18 && person.alive !== false, "Every racket member must be a living persistent adult");
            assert.notEqual(id, housing.roommateId, "A roommate must not be silently recast as a racketeer");
            assert.notEqual(id, housing.landlordId, "A landlord must not be silently recast as a racketeer");
        });
        const secondRacket = setup.Housing.bindHomeEventActors({ type: "racket", day: 12, resolved: false }, housing);
        assert.deepEqual(secondRacket.actorIds, firstCrew, "Later racket visits should reuse the same surviving crew");

        housing.homeEvent = secondRacket;
        const before = firstCrew.map(id => ({ id, relation: { ...setup.Reputation.individual.ensure(setup.NPC.personById(id)) } }));
        setup.Housing.resolveHomeEvent("ignore");
        before.forEach(entry => {
            const person = setup.NPC.personById(entry.id);
            const relation = setup.Reputation.individual.ensure(person);
            assert(relation.familiarity > entry.relation.familiarity && relation.affinity < entry.relation.affinity, "Ignoring the racket must alter each crew member's real relationship");
            assert(setup.NPCMemory.ensure(person).entries.some(memory => memory.type === "playerIgnoredRacket" && memory.source === "housing:racket"), "Each racketeer should remember the player's refusal");
        });
    });

}
