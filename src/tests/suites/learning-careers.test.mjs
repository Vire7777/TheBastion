import { prepareForShift } from "../career-shift-safety.mjs";
export function registerLearningCareersTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;

    testAt(19.99, "a legal Drifter can invest all starting points into Strength 5 and Endurance 5", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        const character = setup.CharacterCreation.ensureCharacter();
        character.age = 38;
        character.occupation = "drifter";
        character.background = "underclass";
        character.publicBackground = "underclass";
        character.musculature = "powerful";
        character.bodyMass = "average";
        character.traits = ["slowRecovery"];
        character.ageBurdens = ["slowRecovery"];
        character.skillAllocations = {};
        character.skillAdvances = {};
        assert.equal(setup.CharacterCreation.occupationSkillPoints(), 10);
        for (let index = 0; index < 5; index += 1) assert.equal(setup.CharacterCreation.addSkillPoint("strength"), true);
        for (let index = 0; index < 5; index += 1) assert.equal(setup.CharacterCreation.addSkillPoint("endurance"), true);
        assert.equal(setup.CharacterCreation.skillValue("strength"), 5);
        assert.equal(setup.CharacterCreation.skillValue("endurance"), 5);
        assert.equal(setup.CharacterCreation.skillPointsRemaining(), 0);
    });

    testAt(15, "the Council library gives every non-training skill one random book and seven skills a second level", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        const allSkills = setup.CharacterCreation.data.skills.map(skill => skill.id);
        assert.equal(allSkills.length, 32, "the game should still expose 32 skills in total");
        assert.deepEqual(Array.from(setup.Learning.TRAINING_SKILLS), ["strength", "endurance", "agility", "combat", "stealth"]);
        assert.equal(setup.CharacterCreation.data.skills.find(skill => skill.id === "stealth").category, "physical", "stealth now belongs with the five barracks-training skills");

        const bookSkills = Object.values(setup.Learning.BOOK_SERIES).map(series => series.skill);
        assert.equal(bookSkills.length, 27, "the 32 skills minus the five barracks-training skills must leave 27 book-learnable skills");
        assert.equal(new Set(bookSkills).size, 27, "each book series must correspond to one unique skill");
        assert.deepEqual(
            Array.from(new Set(allSkills.filter(skill => !setup.Learning.TRAINING_SKILLS.includes(skill)))).sort(),
            Array.from(new Set(bookSkills)).sort(),
            "every non-training skill must have a book series and no training skill may have one"
        );
        assert.equal(Object.keys(setup.Learning.BOOKS).length, 135, "27 series x 5 levels should exist in the full Council pool");

        const stock = setup.Learning.libraryStock();
        assert.equal(stock.length, 34);
        assert.equal(stock.length, setup.Learning.LIBRARY_STOCK_SIZE);
        assert.equal(new Set(stock).size, stock.length, "the visible library stock must not contain duplicate volumes");
        assert.deepEqual(Array.from(setup.Learning.libraryStock()), Array.from(stock), "the draw must remain stable while the day does not change");
        for (const id of stock) assert(setup.Learning.BOOKS[id], `unknown library book ${id}`);

        const bySeries = {};
        for (const id of stock) {
            const book = setup.Learning.BOOKS[id];
            bySeries[book.seriesId] = bySeries[book.seriesId] || [];
            bySeries[book.seriesId].push(book.level);
        }
        assert.equal(Object.keys(bySeries).length, 27, "all 27 book-learnable skills must be represented in every run");
        assert.equal(Object.values(bySeries).filter(levels => levels.length === 2).length, 7, "exactly seven skills must receive a second volume");
        assert.equal(Object.values(bySeries).filter(levels => levels.length === 1).length, 20, "the other twenty skills must have exactly one volume");
        for (const levels of Object.values(bySeries)) {
            assert(levels.length === 1 || levels.length === 2);
            assert.equal(new Set(levels).size, levels.length, "a skill's second book must be at a different level");
            assert(levels.every(level => level >= 1 && level <= 5));
        }
    });
    testAt(16, "owned books use dynamic 1h, 2h and 5h reading sessions based on time remaining", () => {
        reset({ day: 2, hour: 7, minute: 0, money: 40, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter() });
        const learning = setup.Learning.ensure();
        learning.libraryStock = ["mycology1", "mycology3"];

        assert.deepEqual(Array.from(setup.Learning.BOOK_READING_SESSIONS), [60, 120, 300]);
        assert.deepEqual(Array.from(setup.Learning.bookReadingOptions("mycology1")), [60, 120], "a two-hour book must only offer 1h and 2h");
        assert.deepEqual(Array.from(setup.Learning.bookReadingOptions("mycology3")), [60, 120, 300], "a six-hour book must offer the full 1h/2h/5h set");
        assert.equal(setup.Learning.readBook("mycology3", 60), false, "a shelf copy must not be readable before purchase");

        assert.equal(setup.Learning.buyBook("mycology3"), true);
        const book = setup.Learning.BOOKS.mycology3;
        assert.equal(book.level, 3);
        assert.equal(book.xpTotal, 60, "the hidden progression value of a level-3 volume (balance v0.3.93)");
        assert.equal(book.totalMinutes, 360);

        assert.equal(setup.Learning.readOwnedBook("mycology3", 300), true);
        assert.equal(setup.Learning.bookProgress("mycology3").minutesRead, 300);
        assert.equal(setup.Learning.bookProgress("mycology3").xpAwarded, 50);
        assert.deepEqual(Array.from(setup.Learning.bookReadingOptions("mycology3")), [60], "with one hour left, only the 1h action must remain");
        assert.equal(setup.Learning.hasKnowledge("cutBreath"), false, "knowledge unlocks only after finishing the volume");

        assert.equal(setup.Learning.readOwnedBook("mycology3", 60), true);
        assert.equal(setup.Learning.bookProgress("mycology3").minutesRead, 360);
        assert.equal(setup.Learning.bookProgress("mycology3").xpAwarded, 60);
        assert.equal(setup.Learning.bookProgress("mycology3").complete, true);
        assert.equal(setup.Learning.hasKnowledge("cutBreath"), true);
        assert.equal(setup.Learning.hasKnowledge("crocheuses"), true);
        assert.deepEqual(Array.from(setup.Learning.bookReadingOptions("mycology3")), []);
        assert.equal(setup.Learning.readOwnedBook("mycology3", 60), false, "a finished volume must not become an XP farm");
    });
    testAt(17, "the Council catalogue only sells books, hides book XP and moves reading controls to inventory", () => {
        reset({ day: 2, hour: 9, minute: 0, money: 40, character: setup.CharacterCreation.newCharacter() });
        const librarySource = setup.Learning.renderLibrary.toString();
        const inventorySource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/30-inventory-system.js"), "utf8");
        const housingSource = fs.readFileSync(path.join(JAVASCRIPT, "81-lower-district/60-lower-district-interface.js"), "utf8");
        assert.equal(librarySource.includes("readBook("), false, "the Council catalogue must not expose direct reading actions");
        assert.equal(librarySource.includes("readOwnedBook("), false, "owned copies must not be read from the Council catalogue");
        assert(librarySource.includes("buyBook(id)"), "the Council catalogue must still expose purchase actions");
        assert(inventorySource.includes("setup.Learning.renderOwnedBooks"), "owned book controls must be rendered inside the inventory");
        assert.equal(housingSource.includes("learning.homeBooks.action"), false, "the old housing-only reading shortcut must be removed");
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const key of ["learning.library.bookDetails", "learning.library.bookProgress", "learning.library.result.finished"]) {
                assert.equal(/\bXP\b/i.test(String(setup.translations[language][key] || "")), false, `${language}:${key} must not expose XP numbers for books`);
            }
        }
    });
    testAt(18, "career learning privileges depend on profession and exact grade instead of a uniform ladder", () => {
        const forge = setup.Careers.LEARNING_PROFILES["workshops:forge"];
        const courier = setup.Careers.LEARNING_PROFILES["central:courier"];
        const care = setup.Careers.LEARNING_PROFILES["infirmary:care"];
        const guard = setup.Careers.LEARNING_PROFILES["entranceBarracks:default"];
        assert(forge.perks.some(perk => perk.id === "forgeWater"));
        assert(!forge.perks.some(perk => perk.id === "trainingFree"), "forge workers must not inherit guard gym privileges");
        assert(courier.perks.some(perk => perk.id === "routeMaps"));
        assert(care.perks.some(perk => perk.id === "medicalTexts"));
        assert.deepEqual(Array.from(guard.perks.find(perk => perk.id === "trainingFree").grades), [0, 1, 2, 3]);
        for (const profile of Object.values(setup.Careers.LEARNING_PROFILES)) {
            assert.equal(Object.prototype.hasOwnProperty.call(profile, "mentors"), false, "career profiles must contain perks only; mentors belong to the hidden global mentor registry");
        }
        assert.equal(setup.Careers.requirementMet({ grade: 1, shifts: 4 }, { grades: [1], shifts: 4 }), true);
        assert.equal(setup.Careers.requirementMet({ grade: 2, shifts: 30 }, { grades: [1], shifts: 4 }), false, "promotion can remove a grade-specific privilege");
    });
    testAt(19, "every skill has one persistent hidden mentor and discovery is explicit", () => {
        reset({ character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        const registry = setup.Mentors.registry();
        const skillIds = setup.CharacterCreation.data.skills.map(skill => skill.id);
        assert.equal(registry.length, 32, "all 32 skills must have a mentor assignment");
        assert.deepEqual(Array.from(registry.map(entry => entry.skillId)).sort(), Array.from(skillIds).sort());
        const mentorPersonIds = registry.map(entry => String(entry.personId));
        assert.equal(new Set(mentorPersonIds).size, 32, "all 32 skills must have 32 different mentors");
        for (const personId of mentorPersonIds) {
            assert.equal(setup.Mentors.skillsForPerson(personId).length, 1, "a mentor resident must never teach more than one skill");
        }
        for (const entry of registry) {
            const person = setup.NPC.personById(entry.personId);
            assert(person, `mentor ${entry.skillId} must point to a persistent resident`);
            assert.equal(person.isMinor, false, `mentor ${entry.skillId} must be an adult`);
            assert(Number(person.age) >= 18, `mentor ${entry.skillId} must be at least 18`);
            assert.equal(setup.Mentors.isDiscovered(entry.skillId), false, `mentor ${entry.skillId} must begin hidden`);
        }

        const stealth = setup.Mentors.assignment("stealth");
        const stealthPerson = setup.Mentors.person("stealth");
        assert.equal(stealth.discoveryLocationId, 10);
        assert.equal(stealth.discoveryVenue, "bar", "the stealth mentor must be retrievable by future Lower District bar content");
        assert(["smuggler", "fence", "dealer", "escort", "server", "vendor", "courier", "scavenger", "unemployed"].includes(stealthPerson.occupation));
        assert(setup.Mentors.hiddenAt({ locationId: 10, venue: "bar" }).some(entry => entry.skillId === "stealth"));

        const forgeMentor = setup.Mentors.person("metalworking");
        assert.equal(forgeMentor.occupation, "blacksmith");
        assert.equal(forgeMentor.forgeSupervisor, true, "formal career skills should favour the senior worker when one exists");

        assert.equal(setup.NPC.isFullNameKnown(stealthPerson), false);
        assert.equal(setup.Mentors.knownName("stealth"), null, "the dossier must not leak a hidden mentor name");
        const discovery = setup.Mentors.discover("stealth", "automated-bar-rumour");
        assert(discovery && discovery.personId === stealthPerson.id);
        assert.equal(setup.Mentors.isDiscovered("stealth"), true);
        assert.equal(setup.NPC.isFullNameKnown(stealthPerson), true, "discovering a mentor by name should reveal that persistent NPC identity");
        assert.equal(setup.Mentors.knownName("stealth"), setup.World.personName(stealthPerson), "a discovered mentor name should be available to the dossier");
        assert.equal(setup.Mentors.known().length, 1, "discovering one mentor must not expose the rest of the registry");
    });
    testAt(20, "a hidden mentor reveals their role naturally when the relationship becomes friendly", () => {
        reset();
        setup.Mentors.ensureAssignments();
        const mentor = setup.Mentors.person("metalworking");
        assert(mentor, "metalworking mentor must exist");
        mentor.alive = true;
        mentor.playerRelation = { familiarity: 30, affinity: 14, trust: 10, respect: 10, fear: 0, resentment: 0 };

        assert.equal(setup.NPC.playerRelationKey(mentor), "neutral");
        assert.equal(setup.Mentors.isDiscovered("metalworking"), false);
        assert.equal(setup.Mentors.friendlyDisclosure(mentor), null, "a mentor must stay hidden before the friendly tier");

        mentor.playerRelation.affinity = 15;
        assert.equal(setup.NPC.playerRelationKey(mentor), "friendly");
        const disclosure = setup.Mentors.friendlyDisclosure(mentor);
        assert.equal(typeof disclosure, "string");
        assert(disclosure.includes(setup.Mentors.skillLabel("metalworking")), "the confidence should name the skill they can teach");
        assert.equal(setup.Mentors.isDiscovered("metalworking"), true, "the confidence must formally reveal the mentor");
        assert.equal(setup.Mentors.discovery("metalworking").source, "friendlyRelationship");
        assert.equal(setup.Mentors.hasConversationTraining(mentor), true, "the training question must become available immediately after the confidence");
        assert.equal(setup.Mentors.friendlyDisclosure(mentor), null, "the self-revelation must only happen once");
    });
    testAt(21, "exceptional outcomes never exceed the underlying success chance", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        const originalChance = setup.InteractionResolution.chanceFromScore;
        const originalRoll = setup.InteractionResolution.rollPercent;
        setup.InteractionResolution.chanceFromScore = () => 1;
        setup.InteractionResolution.rollPercent = () => 2;
        let result = setup.InteractionResolution.resolve(null, {});
        assert.notEqual(result.outcome, "exceptional", "a 2% roll cannot be exceptional when total success chance is only 1%");
        setup.InteractionResolution.rollPercent = () => 1;
        result = setup.InteractionResolution.resolve(null, {});
        assert.equal(result.outcome, "exceptional");
        assert.equal(result.chance, 1);
        setup.InteractionResolution.chanceFromScore = originalChance;
        setup.InteractionResolution.rollPercent = originalRoll;
    });
    testAt(22, "discovered mentors expose a training dialogue and negotiate price through relation and temperament", () => {
        reset({ day: 2, hour: 18, minute: 0, money: 40, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        setup.Mentors.ensureAssignments();
        const mentor = setup.Mentors.person("stealth");
        assert(mentor, "stealth mentor must exist");
        mentor.state.activity = "resting";
        mentor.state.mood = "neutral";
        setup.NPC.beginConversation(mentor);
        assert.equal(setup.Mentors.hasConversationTraining(mentor), false, "knowing the person is not enough to expose the training question");

        setup.Mentors.discover("stealth", "automated-dialogue-discovery");
        assert.equal(setup.Mentors.hasConversationTraining(mentor), true, "the training question appears only after mentor discovery");
        const request = setup.Mentors.resolveConversationAction(mentor, "request");
        assert.equal(request.mode, "mentorPitch");
        assert.equal(request.skillId, "stealth");
        assert.equal(request.text, setup.t("conversation.mentor.pitchPrompt"));

        mentor.playerRelation = { familiarity: 10, affinity: -18, trust: 0, respect: 0, fear: 0, resentment: 0 };
        mentor.personality = Object.assign({}, mentor.personality, { empathy: 22, ambition: 82, sociability: 50, suspicion: 45, aggression: 30 });
        mentor.traits = ["greedy", "selfish", "opportunistic"];
        const greedy = setup.Mentors.tendencies(mentor);
        assert(greedy.greed > greedy.altruism);
        const baseCost = Number(setup.Mentors.lesson("stealth").cost) || 0;
        const moneyCost = setup.Mentors.trainingPrice(mentor, "stealth", "money");
        assert(moneyCost > baseCost, "money-first negotiation should buy acceptance by offering a more lucrative lesson");
        assert(setup.Mentors.pitchModifier(mentor, "money") > setup.Mentors.pitchModifier(mentor, "learn"), "greedy mentors should favour the money argument");

        const originalTestScore = setup.SocialActions.testScore;
        setup.SocialActions.testScore = () => ({ success: true, chance: 95, roll: 1 });
        const offer = setup.Mentors.resolveTrainingPitch(mentor, "stealth", "money");
        assert.equal(offer.mode, "mentorOffer");
        assert.equal(offer.cost, moneyCost);
        const beforeXp = setup.Learning.experience("stealth");
        const beforeMoney = setup.Economy.tokens();
        const lessonResult = setup.Mentors.takeConversationLesson(mentor, "stealth", offer.cost);
        assert.equal(lessonResult.endConversation, true);
        assert(setup.Learning.experience("stealth") > beforeXp, "accepted mentor training must grant skill XP");
        assert.equal(setup.Economy.tokens(), beforeMoney - offer.cost, "the negotiated price must be the price actually paid");

        /* New conversation, same discovered mentor: altruistic personalities dislike
           having money presented as the only reason to teach. */
        setup.GameTime.advance(15);
        setup.NPC.beginConversation(mentor);
        /* This assertion is about temperament, not whether the mentor happened
           to enter a scheduled duty after time advanced. */
        mentor.state.activity = "resting";
        mentor.state.mood = "neutral";
        mentor.playerRelation = { familiarity: 20, affinity: 5, trust: 5, respect: 5, fear: 0, resentment: 0 };
        mentor.personality = Object.assign({}, mentor.personality, { empathy: 88, ambition: 20, sociability: 62, suspicion: 35, aggression: 20 });
        mentor.traits = ["generous", "kind", "empathetic", "patient"];
        assert(setup.Mentors.pitchModifier(mentor, "learn") > setup.Mentors.pitchModifier(mentor, "money"), "altruistic mentors should favour a sincere desire to learn");
        setup.SocialActions.testScore = () => ({ success: false, chance: 20, roll: 90 });
        const rebuke = setup.Mentors.resolveTrainingPitch(mentor, "stealth", "money");
        assert.equal(rebuke.text, setup.t("conversation.mentor.refusal.moneyAltruist"));

        setup.SocialActions.testScore = originalTestScore;
    });
    testAt(23, "guard gym access is free for all four grades and the combat mentor remains hidden until discovered", () => {
        reset({ money: 20, character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        const barracks = setup.EntranceBarracks.ensure();
        barracks.career.grade = 0;
        assert.equal(setup.Learning.trainingFee(), 0);
        barracks.career.grade = 1;
        assert.equal(setup.Learning.trainingFee(), 0);
        barracks.career.grade = 2;
        assert.equal(setup.Learning.trainingFee(), 0);
        barracks.career.grade = 3;
        assert.equal(setup.Learning.trainingFee(), 0);
        assert.deepEqual(Array.from(setup.EntranceBarracks.GRADES, grade => grade.pay), [5, 8, 11, 15]);
        for (let grade = 0; grade < 4; grade++) {
            barracks.career.grade = grade;
            assert(setup.Learning.availableTrainingSkills().includes("composure"));
            assert(setup.Learning.availableTrainingSkills().includes("survival"));
            assert.equal(setup.Learning.trainingFee(), 0);
        }
        barracks.career.grade = -1;
        assert(!setup.Learning.availableTrainingSkills().includes("composure"));
        assert.equal(setup.Learning.train("survival"), false);
        assert.equal(setup.Learning.trainingFee(), setup.Learning.TRAINING_FEE);

        setup.Mentors.ensureAssignments();
        const guard = setup.Mentors.person("combat");
        assert(guard && guard.occupation === "guard", "the combat mentor should be a persistent barracks guard");
        guard.playerRelation = { familiarity: 25, trust: 10, respect: 10, affinity: 20, fear: 0, resentment: 0 };
        assert.equal(setup.Mentors.isDiscovered("combat"), false, "a strong relationship alone must not expose a hidden mentor outside an authored conversation/reveal");

        setup.Mentors.discover("combat", "automated-coworker-rumour");
        assert.equal(setup.Mentors.isDiscovered("combat"), true);
        assert.equal(setup.Mentors.knownName("combat"), setup.World.personName(guard));
    });
    testAt(24, "forge career water privilege prevents thirst during work and leaves the worker fully hydrated", () => {
        reset({ day: 2, hour: 6, minute: 30, thirst: 78, hunger: 0, fatigue: 0, health: 100, money: 0, character: setup.CharacterCreation.newCharacter() });
        const workshops = setup.Workshops.ensure();
        workshops.activeCareer = "forge";
        workshops.forgeCareer.grade = 0;
        workshops.forgeCareer.shifts = 0;
        setup.Workshops.syncEmployment(workshops);
        assert.equal(setup.Careers.hasPerk("forgeWater"), true);
        assert.equal(setup.Careers.hasPerk("trainingFree"), false);

        setup.Survival.applyActivityCost(120, { intensity: "heavy", heat: "warm", freeWater: true });
        assert.equal(setup.PlayerState.thirst(), 0, "free-water activity should actively hydrate the worker instead of merely suppressing thirst gain");

        setup.PlayerState.setThirst(64);
        setup.Workshops.workShift("forge", true);
        assert.equal(setup.PlayerState.thirst(), 0, "a completed forge shift must always end with zero thirst");
    });
    testAt(25, "barracks training spends time and resources while granting repeat-limited skill XP", () => {
        reset({ day: 3, hour: 8, minute: 0, money: 20, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter() });
        const beforeMinute = (setup.WorldState.currentHour() * 60) + setup.WorldState.currentMinute();
        assert.equal(setup.Learning.trainingFee(), 4);
        assert.equal(setup.Learning.train("combat"), true);
        assert.equal(setup.Economy.tokens(), 16);
        assert(setup.Learning.experience("combat") > 0);
        assert.equal(setup.Learning.ensure().daily.trainingSessions, 1);
        const afterMinute = ((setup.WorldState.currentDay() - 1) * 1440) + (setup.WorldState.currentHour() * 60) + setup.WorldState.currentMinute();
        assert(afterMinute >= beforeMinute + setup.Learning.TRAINING_MINUTES);
        assert(setup.Learning.TRAINING_SKILLS.includes("stealth"), "stealth must be trainable in the barracks alongside the four original physical skills");
        assert.deepEqual(Array.from(setup.Learning.SOURCE_MULTIPLIERS.training), [1, 1, 1, 1, 1], "training XP must not taper at high skill levels; XP thresholds already provide the slowdown");
        const character = setup.CharacterCreation.ensureCharacter();
        character.skillAdvances.combat = 4;
        character.skillExperience.combat = 0;
        const highLevel = setup.Learning.grantXp("combat", 10, { source: "training" });
        assert.equal(highLevel.gainedXp, 10, "a level-four training award must keep its full XP value");
    });
    testAt(25.1, "guard professional drills award real XP, cost no tokens and share the daily limit", () => {
        reset({ day: 3, hour: 8, minute: 0, money: 20, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter() });
        setup.EntranceBarracks.ensure().career.grade = 0;
        for (const id of ["composure", "survival"]) {
            const before = setup.Learning.experience(id);
            assert.equal(setup.Learning.train(id), true);
            assert(setup.Learning.experience(id) > before);
        }
        assert.equal(setup.Economy.tokens(), 20);
        assert.equal(setup.Learning.ensure().daily.trainingSessions, 2);
    });
    testAt(26, "purchased book copies can be read from inventory while unowned shelf books cannot", () => {
        reset({ day: 4, hour: 18, minute: 0, money: 50, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter() });
        const available = setup.Learning.availableBookIds();
        const ownedId = available[0];
        const unownedId = available[1];
        assert(ownedId && unownedId);
        assert.equal(setup.Learning.buyBook(ownedId), true);
        assert.equal(setup.Learning.ownsBook(ownedId), true);
        assert(setup.Learning.ownedBookIds().includes(ownedId));
        const before = setup.Learning.bookProgress(ownedId).minutesRead;
        assert.equal(setup.Learning.readOwnedBook(ownedId, 60), true);
        assert(setup.Learning.bookProgress(ownedId).minutesRead > before, "inventory reading must advance the persistent reading progress");
        assert.equal(setup.Learning.ownsBook(unownedId), false);
        assert.equal(setup.Learning.readOwnedBook(unownedId, 60), false, "an unpurchased Council volume must not be readable from inventory");
    });
    testAt(27, "every permanent career shift is wired to slow skill learning", () => {
        const careerFiles = [
            "45-central-square/40-central-square-career.js",
            "46-workshops/40-workshops-career.js",
            "47-insect-works/40-insect-works-career.js",
            "48-mycelium-works/40-mycelium-works-career.js",
            "49-communal-restaurant/40-communal-restaurant-career.js",
            "49-warehouses/40-warehouses-career.js",
            "70-infirmary/40-infirmary-career.js",
            "86-entrance-barracks/40-entrance-barracks-career.js"
        ];
        for (const relative of careerFiles) {
            const text = fs.readFileSync(path.join(JAVASCRIPT, relative), "utf8");
            assert(text.includes("setup.Learning.grantWork"), `${relative} does not grant career learning XP`);
        }
    });
    testAt(28, "purchased Council books appear in possessions and expose selected reading controls", () => {
        reset({ day: 4, hour: 18, minute: 0, money: 50, fatigue: 0, hunger: 0, thirst: 0, health: 100, character: setup.CharacterCreation.newCharacter() });
        const bookId = setup.Learning.availableBookIds()[0];
        assert(bookId);
        assert.equal(setup.Learning.buyBook(bookId), true);

        const content = context.document.createElement("div");
        content.className = "soupir-modal-content";
        setup.Inventory.render(content);

        const classes = String(content.className).split(/\s+/);
        assert(classes.includes("soupir-modal-content"), "inventory rendering must preserve the modal scroll-content class");
        assert(classes.includes("inventory-screen"), "inventory rendering must add its own layout class without replacing modal behavior");

        const nodes = flattenDom(content);
        const possessions = nodes.find(node => String(node.className || "").split(/\s+/).includes("pilot-possessions"));
        assert(possessions, "possessions panel must exist");
        const bookTile = flattenDom(possessions).find(node => node.dataset?.book === bookId);
        assert(bookTile, "owned book must appear directly among possessions");
        assert(flattenDom(bookTile).some(node => node.textContent === setup.Learning.bookName(setup.Learning.BOOKS[bookId])));
        assert(!nodes.some(node => String(node.className || "").includes("inventory-books-section")), "no separate book panel");
        bookTile.children[0].click();
        const afterSelection = flattenDom(content);
        const main = afterSelection.find(node => node.className === "pilot-primary-action");
        assert(main && main.children.length === 1 && main.children[0].tagName === "BUTTON" && !main.children[0].disabled, "selected book must expose exactly one genuine reading action");
        assert(afterSelection.some(node => node.className === "pilot-action-choice"), "all available reading durations remain selectable");
    });

    testAt(29, "forge and insect promotion skills can be improved through work plus Council books or barracks training", () => {
        const bookSkills = new Set(Object.values(setup.Learning.BOOK_SERIES).map(series => series.skill));
        const trainingSkills = new Set(setup.Learning.TRAINING_SKILLS);
        const promotionSkills = new Set();
        for (let next = 1; next < setup.Workshops.FORGE_GRADES.length; next += 1) {
            Object.keys(setup.Workshops.promotionRequirements("forge", next).skills).forEach(id => promotionSkills.add(id));
        }
        Object.values(setup.InsectWorks.PROMOTIONS).forEach(requirements => {
            Object.keys(requirements.skills).forEach(id => promotionSkills.add(id));
        });
        promotionSkills.forEach(id => {
            assert(bookSkills.has(id) || trainingSkills.has(id), `${id} needs a real book or training path outside normal work practice`);
        });
        assert(bookSkills.has("mechanics"), "the new Forge tender responsibility must be learnable from a Council mechanics manual");
        assert(bookSkills.has("preservation") && bookSkills.has("cooking"), "Insect Works advancement skills must be supported by Council manuals");
        assert(trainingSkills.has("strength") && trainingSkills.has("endurance"), "physical promotion skills must remain trainable at the barracks");
    });

    testAt(29.1, "promotion skill gates use the skills practised by the current career grade", () => {
        const keys = value => Object.keys(value || {}).sort();
        const sorted = value => Array.from(value || []).sort();

        for (let next = 1; next < setup.CentralSquare.MARKET_GRADES.length; next += 1) {
            assert.deepEqual(keys(setup.CentralSquare.marketPromotionRequirements(next).skills), sorted(setup.CentralSquare.MARKET_GRADES[next - 1].skills), `market grade ${next - 1} must teach the promotion skills for grade ${next}`);
        }
        for (let next = 1; next < setup.CentralSquare.COURIER_GRADES.length; next += 1) {
            assert.deepEqual(keys(setup.CentralSquare.courierPromotionRequirements(next).skills), sorted(setup.CentralSquare.COURIER_GRADES[next - 1].skills), `courier grade ${next - 1} must teach the promotion skills for grade ${next}`);
        }
        for (const type of ["forge", "repair"]) {
            const grades = type === "forge" ? setup.Workshops.FORGE_GRADES : setup.Workshops.REPAIR_GRADES;
            for (let next = 1; next < grades.length; next += 1) {
                assert.deepEqual(keys(setup.Workshops.promotionRequirements(type, next).skills), sorted(grades[next - 1].skills), `${type} grade ${next - 1} promotion skills must match current work skills`);
            }
        }
        for (const type of ["press", "cutter"]) {
            const grades = type === "press" ? setup.MyceliumWorks.PRESS_GRADES : setup.MyceliumWorks.CUTTER_GRADES;
            for (let next = 1; next < grades.length; next += 1) {
                assert.deepEqual(keys(setup.MyceliumWorks.promotionRequirements(type, next).skills), sorted(grades[next - 1].skills), `${type} grade ${next - 1} promotion skills must match current work skills`);
            }
        }
        for (let next = 1; next < setup.InsectWorks.CAREER_GRADES.length; next += 1) {
            assert.deepEqual(keys(setup.InsectWorks.PROMOTIONS[next].skills), sorted(setup.InsectWorks.CAREER_GRADES[next - 1].skills), `insect grade ${next - 1} promotion skills must match current work skills`);
        }

        const restaurantSource = setup.CommunalRestaurant.promotionReady.toString();
        const warehouseSource = setup.Warehouses.promotionReady.toString();
        const infirmarySource = setup.InfirmaryDistrict.promotionReady.toString();
        for (const [label, source] of [["restaurant", restaurantSource], ["warehouses", warehouseSource], ["infirmary", infirmarySource]]) {
            assert(source.includes("data.grades[Number(data.career.grade)]"), `${label} promotion checks must read the current grade skills`);
            assert.equal(source.includes("data.grades[next].skills.every"), false, `${label} must not gate promotion with the future grade skills`);
        }
    });

    testAt(29.2, "career audit gates dangerous work on real market credit and actual resources", () => {
        const supply = { waterFlasks: 0, foodRations: 1 };
        let credits = 0;
        let workSafetyChecks = 0;
        const fakeSetup = {
            PlayerState: { hunger: () => 0, thirst: () => 0 },
            Economy: { supply: key => supply[key] || 0, tokens: () => 0 },
            World: { arrive: () => true },
            Inventory: { canAdd: () => true },
            CentralSquare: {
                LOCATION_ID: 4, prepareVisit: () => {}, marketIsOpen: () => true,
                dailyPrice: () => 3, ensure: () => ({ stock: { waterFlask: 8 } }),
                buyItem: () => false, canBuyItemOnCredit: id => id === "waterFlask",
                buyItemOnCredit: id => { if (id !== "waterFlask") return false; supply.waterFlasks++; credits++; return true; }
            },
            Survival: {
                consumeRation: () => false, drinkFlask: () => false,
                activityRiskAssessment: () => { workSafetyChecks++; return { reasons: supply.waterFlasks ? [] : ["dehydration"] }; }
            }
        };
        const adapter = { workSpec: () => ({ minutes: 240, options: { intensity: "high" } }) };
        assert.equal(prepareForShift(fakeSetup, adapter, { surplusRationsEatenForWater: 0 }), true);
        assert(credits > 0, "credit must come from the real market action");
        assert(workSafetyChecks >= 2, "the shift risk must be recalculated after provisioning");
        supply.waterFlasks = 0;
        fakeSetup.CentralSquare.buyItemOnCredit = () => false;
        assert.equal(prepareForShift(fakeSetup, adapter, { surplusRationsEatenForWater: 0 }), false,
            "the safety gate must refuse a still-dangerous shift");
    });

    testAt(29.3, "career audit prepares new-grade skills before accepting a promotion", () => {
        const audit = fs.readFileSync(path.join(SRC, "tests/career-balance-audit.mjs"), "utf8");
        assert(audit.includes("pendingSkills.length ? pendingSkills"), "smart development must prioritize the offered grade skills while a promotion is waiting");
        assert(audit.includes("promotionPrepared(setup, adapter)"), "career audit must assess whether the player is prepared for the new responsibilities");
        assert(audit.includes("Math.ceil(skills.length / 2)"), "career audit should accept a promotion after a reasonable preparation base instead of waiting for mastery");
        assert(audit.includes("acceptPreparedPromotion(setup, adapter)"), "career audit must not blindly auto-accept every promotion");
        assert(audit.includes("restaurant-stores"), "the permanent audit must include Restaurant Stores after the balance investigation");
    });

    testAt(29.4, "targeted career balance fixes preserve distinct risk-reward roles", () => {
        assert.deepEqual(Array.from(setup.Workshops.REPAIR_GRADES, grade => grade.salary), [5, 7, 9, 12, 16], "repair work should pay a modest technical premium without removing its accident risk");
        assert.equal(setup.Workshops.REPAIR_GRADES[0].activity.intensity, "light", "salvage sorting should not consume the same sustained effort as full repair-bench work");
        assert(setup.Careers.LEARNING_PROFILES["workshops:repair"].perks[0].grades.includes(0), "repair apprentices must be able to consult workshop manuals before accepting new responsibilities");
        assert(setup.Learning.PERK_BOOKS.workshopManuals.includes("mechanics2"), "workshop manuals must actually help an apprentice prepare Mechanics for repair work");

        assert.deepEqual(Array.from(setup.CommunalRestaurant.STORES_GRADES, grade => grade.salary), [7, 9, 11, 14, 18], "restaurant stores must pay a handling premium instead of being dominated by market labor");
        assert.deepEqual(Array.from(setup.CommunalRestaurant.STORES_GRADES, grade => grade.water || 0), [1, 1, 1, 1, 1], "stores shifts should provide one water flask while the market retains its stronger two-flask hydration perk");
        assert.deepEqual(Array.from(setup.CommunalRestaurant.STORES_GRADES, grade => grade.hazard.baseRisk), [4, 3, 4, 3, 2], "stores accident risk must remain real without recreating the medical-debt spiral");
        assert(setup.Careers.LEARNING_PROFILES["communalRestaurant:stores"].perks[0].grades.includes(0), "stores workers must be able to study preservation records from their entry grade");

        assert.deepEqual(Array.from(setup.InfirmaryDistrict.PHARMACY_GRADES, grade => grade.salary), [6, 7, 9, 12, 15], "pharmacy work should carry a small specialist wage premium over general ward labor");
        assert.deepEqual(Array.from(setup.InfirmaryDistrict.PHARMACY_GRADES[1].skills), ["pharmacology", "observation", "appraisal"], "remedy sorting should build on observation before introducing later pharmacy responsibilities");
        assert(setup.Careers.LEARNING_PROFILES["infirmary:pharmacy"].perks[0].grades.includes(0), "pharmacy entrants must have immediate access to restricted medical texts");
        const pharmacyCareerSource = setup.InfirmaryDistrict.workShift.toString();
        assert(pharmacyCareerSource.includes('baseRisk: type === "care" ? 5 : 1'), "pharmacy work should be physically safer than direct ward handling");
    });

    testAt(29.5, "kitchen, Ronde Cutter and advanced detective rewards preserve viable distinct careers", () => {
        assert.deepEqual(Array.from(setup.CommunalRestaurant.KITCHEN_GRADES, grade => grade.salary), [6, 8, 11, 14, 18], "kitchen wages should compensate sustained hot-shift work without overtaking technical high-risk careers");
        assert.deepEqual(Array.from(setup.CommunalRestaurant.KITCHEN_GRADES, grade => grade.water || 0), [1, 1, 1, 1, 1], "kitchen crews must receive water during hot shifts");
        assert.deepEqual(Array.from(setup.CommunalRestaurant.KITCHEN_GRADES[0].skills), ["endurance", "cooking"], "a Cook-Preserver should be able to use actual cooking experience in the entry kitchen grade");
        assert.equal(setup.CommunalRestaurant.KITCHEN_GRADES[0].hazard.baseRisk, 3, "dish washing remains accident-prone but should not rival knife-heavy higher grades");

        assert.equal(setup.MyceliumWorks.CUTTER_GRADES[0].salary, 6, "sorting aides need enough entry pay to survive while proving themselves");
        assert.equal(setup.MyceliumWorks.CUTTER_GRADES[0].hazard.baseRisk, 4, "sorting aides must be safer than actual Ronde cutters");
        assert.deepEqual(Array.from(setup.MyceliumWorks.CUTTER_GRADES, grade => grade.water || 0), [1, 1, 1, 1, 1], "Ronde crews need on-site water for long warm cutting shifts");
        const dislikedButTrusted = { playerRelation: { affinity: -34, trust: 43, respect: 50, familiarity: 92 } };
        assert.equal(setup.NPC.playerRelationKey(dislikedButTrusted), "hostile", "the legacy social label should still describe strong personal dislike");
        assert(setup.Careers.professionalRelationScore(dislikedButTrusted) > 30, "professional trust and respect must outweigh personal dislike for career advancement");
        assert.equal(setup.Careers.professionalRelationMeets(dislikedButTrusted, 25), true, "a supervisor may dislike the player personally while still recognizing professional value");
        const cutterRequirementsSource = setup.MyceliumWorks.requirementsMet.toString();
        assert(cutterRequirementsSource.includes("professionalRelationMeets"), "All mycelium-works promotions must use professional trust/respect rather than social hostility labels");

        assert.deepEqual({ ...setup.CouncilHouse.ADVANCED_CASE_COMPLETION_PAY }, { 2: 26, 3: 36, 4: 48 }, "advanced detective cases must compensate multi-hour and multi-day investigation work");
        const inspector = setup.CouncilHouse.inspectorCareer();
        for (const [grade, pay] of [[2, 26], [3, 36], [4, 48]]) {
            inspector.grade = grade;
            assert.equal(setup.CouncilHouse.advancedCaseCompletionPay(), pay, `detective grade ${grade} must receive its advanced case completion fee`);
        }
        assert(setup.CouncilHouse.resolveAdvancedConclusion.toString().includes("advancedCaseCompletionPay"), "advanced conclusions must actually credit the grade-scaled completion fee");
    });

    testAt(29.6, "career audits expose non-cash privileges instead of ranking work by tokens alone", () => {
        const audit = fs.readFileSync(path.join(SRC, "tests/career-balance-audit.mjs"), "utf8");
        const benefitsDoc = fs.readFileSync(path.join(SRC, "docs/current/CAREER-BENEFITS.md"), "utf8");
        assert(audit.includes("careerBenefits(setup)"), "career audit snapshots must expose the active perk profile");
        assert(audit.includes("localDiscountPct"), "career audit must report the active employee discount");
        assert(audit.includes("freeTrainingTokenValue"), "career audit must quantify the real 4-token fee avoided by free Guard training sessions");
        assert(audit.includes("careerRestrictedReadingSessions"), "career audit must record actual use of career-restricted learning material");
        assert(benefitsDoc.includes("3%, 5%, 7%, 9%, 10%"), "career benefit documentation must preserve the exact grade discount ladder");
        assert(benefitsDoc.includes("Free training") && benefitsDoc.includes("4-token"), "Guard free-training value must be documented explicitly");
        assert(benefitsDoc.includes("permanent Upper District access"), "Detective institutional access must be included without inventing a fake token value");
    });

    testAt(29.7, "Reasoning contributes to evidence analysis outside formal Council casework", () => {
        const serial = setup.SerialKiller;
        const capture = method => {
            const original = serial.openStandard;
            let config = null;
            serial.openStandard = (instance, district, options) => { config = { district, options }; };
            try { method({}); } finally { serial.openStandard = original; }
            return config;
        };
        for (const [district, method] of [
            ["upper", serial.openUpper],
            ["central", serial.openCentral],
            ["council", serial.openCouncil],
            ["assembly", serial.openAssembly]
        ]) {
            const captured = capture(method);
            assert.equal(captured.district, district);
            assert(captured.options.inspectSkills.includes("reasoning"), `${district} serial-killer evidence analysis should reward Reasoning`);
        }
    });

    testAt(29.8, "the Council library swaps one volume every two days and never takes a borrowed one", () => {
        reset({ day: 1, character: setup.CharacterCreation.newCharacter() });
        setup.Learning.ensure();
        const first = Array.from(setup.Learning.libraryStock());
        State.variables.day = 2;
        assert.deepEqual(Array.from(setup.Learning.libraryStock()), first, "nothing changes before two days have passed");

        const learning = setup.CharacterCreation.ensureCharacter().learning;
        learning.books = learning.books || { owned: {}, borrowed: {} };
        learning.books.borrowed = learning.books.borrowed || {};
        for (const id of first.slice(1)) learning.books.borrowed[id] = { day: 1 };
        State.variables.day = 3;
        const second = Array.from(setup.Learning.libraryStock());
        assert.equal(second.length, first.length, "the shelves keep the same number of volumes");
        assert.equal(second.includes(first[0]), false, "the only volume not on loan is the one that leaves");
        assert.equal(second.filter(id => !first.includes(id)).length, 1, "exactly one new volume arrives");
        assert.equal(new Set(second).size, second.length, "the arrival is a volume the library lacked");
        learning.books.borrowed = {};

        State.variables.day = 21;
        const later = Array.from(setup.Learning.libraryStock());
        assert.equal(learning.libraryRotation, 10, "a long absence catches up every missed swap");
        assert.equal(later.length, first.length);
        assert.deepEqual(Array.from(setup.Learning.libraryStock()), later, "reading the shelves twice on one day changes nothing");
    });

    testAt(29.9, "standard trades promote with one skill of the post one level short, never two", () => {
        const ready = (values, level) => setup.Careers.postSkillsReady(Object.keys(values), level, id => values[id]);
        assert.equal(ready({ a: 3, b: 3, c: 3 }, 3), true);
        assert.equal(ready({ a: 3, b: 3, c: 2 }, 3), true, "one skill may lag by one level");
        assert.equal(ready({ a: 3, b: 2, c: 2 }, 3), false, "two lagging skills still block the promotion");
        assert.equal(ready({ a: 3, b: 3, c: 1 }, 3), false, "a skill two levels short still blocks the promotion");
        assert.equal(ready({}, 2), true);
    });

}
