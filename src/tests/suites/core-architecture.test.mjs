export function registerCoreArchitectureTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult, loadAssetManifest
    } = h;

    testAt(1, "all declared JavaScript modules load", () => {
        assert.equal(validation.moduleSources.length, validation.manifest.modules.length);
        assert(Object.keys(setup).length > 20);
    });
    testAt(2, "state access is centralized and shared fields use semantic APIs", () => {
        const directStateViolations = [];
        const rawRootViolations = [];
        const directRecordPropertyViolations = [];
        const semanticGetterAssignmentViolations = [];
        const unmarkedRecordViolations = [];
        const rawDomainRoot = /setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.root\s*\(/;
        const directRecordProperty = /setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.record\(\)\s*(?:\.|\[)/;
        const semanticGetterAssignment = /setup\.(?:(?:Economy\.(?:tokens|inventory|supply))|(?:PlayerState\.(?:stress|fatigue|hunger|thirst|health|intoxication|character|injuries|stat))|(?:WorldState\.(?:currentDay|currentHour|currentMinute|locationId|locationKey|employment|bastionStatus|housingStatus|occupation|travelContext|tasks|hasSeenMap))|(?:NPCState\.population))\([^;\n]*?\)\s*(?:[+\-*/%]?=)(?![=>])/;
        for (const file of walk(JAVASCRIPT, ".js")) {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            const text = fs.readFileSync(file, "utf8");
            if (relative === "10-core/00-state-access.js") continue;
            if (/\bState\.variables\b/.test(text)) directStateViolations.push(relative);
            if (rawDomainRoot.test(text)) rawRootViolations.push(relative);
            if (directRecordProperty.test(text)) directRecordPropertyViolations.push(relative);
            if (semanticGetterAssignment.test(text)) semanticGetterAssignmentViolations.push(relative);
            text.split(/\r?\n/).forEach((line, index) => {
                if (/setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.record\(\)/.test(line)
                    && !/state-record:\s*ensure\b/.test(line)) {
                    unmarkedRecordViolations.push(`${relative}:${index + 1}`);
                }
            });
        }
        assert.deepEqual(directStateViolations, []);
        assert.deepEqual(rawRootViolations, []);
        assert.deepEqual(directRecordPropertyViolations, []);
        assert.deepEqual(semanticGetterAssignmentViolations, []);
        assert.deepEqual(unmarkedRecordViolations, []);
        for (const gateway of ["PlayerState", "WorldState", "Economy", "Reputation", "NPCState"]) {
            assert(setup[gateway], `Missing state gateway: ${gateway}`);
        }
        for (const api of [
            [setup.Economy, "pay"], [setup.Economy, "credit"],
            [setup.PlayerState, "changeStress"], [setup.WorldState, "setEmployment"],
            [setup.WorldState, "currentDay"], [setup.WorldState, "advanceClock"],
            [setup.Economy, "setInventory"], [setup.PlayerState, "setInjuries"],
            [setup.NPCState, "setPopulation"], [setup.NPCState, "setCondition"]
        ]) {
            assert.equal(typeof api[0][api[1]], "function", `Missing semantic state API: ${api[1]}`);
        }

        reset({ day: 7, money: 12, stress: 20, employment: "none" });
        const dynamicRecord = setup.WorldState.record();
        assert.equal(setup.WorldState.currentDay(), 7);
        assert.equal(setup.Economy.pay(5), true);
        assert.equal(setup.Economy.tokens(), 7);
        setup.Economy.credit(3);
        setup.PlayerState.changeStress(4);
        setup.WorldState.setEmployment("tester");
        assert.equal(State.variables.money, 10);
        assert.equal(State.variables.stress, 24);
        assert.equal(State.variables.employment, "tester");

        State.variables = baseVariables(setup, { day: 9 });
        assert.equal(dynamicRecord.day, 9, "The semantic record must follow SugarCube state replacement after load");
    });
    testAt(3, "semantic state mutations execute through their domain contracts", () => {
        reset({ money: 10, stress: 12, employment: "none", foodRations: 2 });

        assert.equal(setup.Economy.pay(4), true);
        assert.equal(setup.Economy.tokens(), 6);
        assert.equal(setup.Economy.credit(9), 15);
        assert.equal(setup.Economy.consumeSupply("foodRations", 1), true);
        assert.equal(setup.Economy.supply("foodRations"), 1);
        assert.equal(setup.Survival.adjustNeed("stress", 7), 19);

        const workshop = setup.Workshops.defaultState();
        workshop.activeCareer = "forge";
        workshop.forgeCareer.grade = 1;
        setup.Workshops.syncEmployment(workshop);
        assert.equal(setup.WorldState.employment(), "workshopForge1");

        workshop.activeCareer = null;
        workshop.forgeCareer.grade = -1;
        setup.Workshops.syncEmployment(workshop);
        assert.equal(setup.WorldState.employment(), "none");

        setup.WorldState.setClock(2, 23, 50);
        assert.equal(setup.WorldState.minuteOfDay(), 1430);
        assert.equal(setup.WorldState.absoluteMinute(), 2870);
        for (const minuteReader of [
            setup.CentralSquare.currentMinute, setup.Workshops.currentMinute, setup.InsectWorks.minute,
            setup.MyceliumWorks.currentMinute, setup.CommunalRestaurant.minute, setup.Warehouses.minute,
            setup.NPC.minuteOfDay, setup.FightClub.minuteOfDay, setup.InfirmaryDistrict.minute,
            setup.LowerDistrict.minuteOfDay, setup.UpperDistrict.minute, setup.AssemblyHouse.minuteOfDay,
            setup.ExpeditionYard.minuteOfDay, setup.EntranceBarracks.minuteOfDay
        ]) assert.equal(minuteReader(), setup.WorldState.minuteOfDay());
        for (const absoluteReader of [
            setup.Survival.absoluteMinute, setup.Workshops.absoluteMinute, setup.MyceliumWorks.absoluteMinute,
            setup.NPC.absoluteMinute, setup.UpperDistrict.absoluteMinute, setup.CouncilHouse.absoluteMinute,
            setup.CouncilHouse.politicalAbsoluteMinute
        ]) assert.equal(absoluteReader(), setup.WorldState.absoluteMinute());
        setup.WorldState.advanceClock(20);
        assert.deepEqual({ ...setup.WorldState.clock() }, { day: 3, hour: 0, minute: 10 });

        const inventoryView = setup.Inventory.ensureState();
        State.variables = baseVariables(setup, { money: 27, inventory: ["toolRoll"], foodRations: 3 });
        assert.equal(inventoryView.money, 27, "Inventory's semantic view must follow save replacement");
        assert.deepEqual(Array.from(inventoryView.inventory), ["toolRoll"]);
        assert.equal(inventoryView.foodRations, 3);
    });
    testAt(4, "shared utility defaults and career state factories do not share mutable references", () => {
        const defaults = { count: 2, nested: { values: [1, 2] } };
        const left = setup.Utils.ensureDefaults({}, defaults);
        const right = setup.Utils.ensureDefaults({}, defaults);
        left.nested.values.push(3);
        assert.deepEqual(Array.from(right.nested.values), [1, 2], "default state must be deep-cloned per consumer");
        assert.deepEqual(Array.from(defaults.nested.values), [1, 2], "ensureDefaults must never mutate its defaults template");

        const firstCareer = setup.Careers.createState();
        const secondCareer = setup.Careers.createState();
        firstCareer.teamIds.push("npc-a");
        assert.deepEqual(Array.from(secondCareer.teamIds), [], "career factories must not share mutable team arrays");
    });
    testAt(5, "career workforce selection is centralized across districts", () => {
        for (const district of [setup.Workshops, setup.MyceliumWorks, setup.CommunalRestaurant, setup.Warehouses, setup.InfirmaryDistrict]) {
            assert(district.workforce, "District career should expose a shared workforce adapter");
            assert.equal(district.supervisor, district.workforce.supervisor);
            assert.equal(district.allWorkers, district.workforce.allWorkers);
        }
        assert.equal(typeof setup.Careers.selectSupervisor, "function");
        assert.equal(typeof setup.Careers.resolveWorker, "function");
        assert.equal(typeof setup.Careers.createWorkforceHelpers, "function");

        reset();
        setup.NPC.ensurePopulation();
        const workshopSupervisor = setup.Workshops.supervisor("forge");
        const myceliumSupervisor = setup.MyceliumWorks.supervisor("press");
        assert(workshopSupervisor && workshopSupervisor.alive !== false);
        assert(myceliumSupervisor && myceliumSupervisor.alive !== false);
    });
    testAt(6, "district presentation primitives are shared instead of depending on Central Square", () => {
        assert(setup.DistrictUI);
        for (const method of ["addButton", "addInfoRow", "renderGroup", "renderActionGroup", "renderResult"]) {
            assert.equal(typeof setup.DistrictUI[method], "function", `Missing shared district UI primitive: ${method}`);
        }
        const crossDistrict = [];
        for (const file of walk(JAVASCRIPT, ".js")) {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            if (relative.startsWith("45-central-square/")) continue;
            const text = fs.readFileSync(file, "utf8");
            if (/setup\.CentralSquare\.(?:addButton|addInfoRow|renderActionGroup|renderResult)/.test(text)) crossDistrict.push(relative);
        }
        assert.deepEqual(crossDistrict, [], "unrelated districts must not borrow generic UI primitives from Central Square");

        const host = context.document.createElement("div");
        const group = setup.DistrictUI.renderGroup(host, "central.group.work", "central.group.work.description");
        assert(group.section && group.actions);
        assert.equal(host.children.includes(group.section), true);
        const disabled = setup.DistrictUI.addButton(group.actions, "Disabled", () => {}, { disabled: true, dangerous: true });
        assert.equal(disabled.disabled, true);
        assert(disabled.className.includes("is-dangerous"));
    });
    testAt(7, "career conversation and worker helpers centralize repeated district plumbing", () => {
        reset({ character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        const people = setup.NPC.ensurePopulation();
        const worker = people.find(person => person && person.alive && person.occupation);
        assert(worker, "persistent population should contain at least one living worker");
        const sameOccupation = setup.Careers.peopleByOccupation([worker.occupation]);
        assert(sameOccupation.some(person => person.id === worker.id));

        const session = setup.Careers.markWorkConversationTopicClosed(worker, "workTalk");
        assert(session && session.closedWorkTopics && session.closedWorkTopics.workTalk === true);
        const actions = setup.Careers.buildWorkConversationActions(worker, "worker");
        assert.equal(actions.some(action => action.id === "workTalk"), false, "closed work topics must be hidden by the shared action builder");
        assert(actions.some(action => action.id === "complain"));
    });
    testAt(8, "shared social and career helpers preserve generic cross-district semantics", () => {
        reset({ character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        // Choose an ordinary resident whose identity has not already been
        // publicly revealed by special-resident casting. The first generated
        // resident is not guaranteed to be anonymous after occupation changes.
        const person = setup.NPC.ensurePopulation().find(entry => entry && entry.alive
            && (Number(setup.NPC.ensureKnowledge(entry).nameLevel) || 0) === 0);
        assert(person, "the resident pool should contain an initially unknown person");
        const before = setup.NPC.ensureKnowledge(person);
        assert.equal(Number(before.nameLevel) || 0, 0);
        setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1, resentment: 4 });
        assert.equal(Number(person.playerRelation.familiarity), 2);
        assert.equal(Number(person.playerRelation.resentment), 4, "extended relation fields must survive the shared relation service");
        const publicIdentity = setup.NPC.revealPublicOccupation(person);
        assert(publicIdentity && publicIdentity.name && publicIdentity.job);
        assert.equal(setup.NPC.isOccupationKnown(person), true);

        assert.equal(setup.Careers.assessmentKey(-30), "terrible");
        assert.equal(setup.Careers.assessmentKey(10), "satisfactory");
        assert.equal(setup.Careers.requirementStandingKey(55), "excellent");
        assert(setup.Careers.relationRank("friendly") > setup.Careers.relationRank("neutral"));
    });
    testAt(8.1, "direct encounters reveal a persistent first name without magically disclosing a surname", () => {
        reset({ character: setup.CharacterCreation.newCharacter(), npcPopulation: [] });
        const person = setup.NPC.ensurePopulation().find(entry => entry && entry.alive && entry.firstName && entry.lastName);
        assert(person);
        const knowledge = setup.NPC.ensureKnowledge(person);
        knowledge.nameLevel = 0;
        knowledge.name = false;
        const before = setup.World.personName(person);
        const encountered = setup.World.encounterName(person);
        assert.equal(encountered, person.firstName, "A direct encounter should surface at least the NPC's first name");
        assert.equal(Number(setup.NPC.ensureKnowledge(person).nameLevel), 1, "The revealed first name must persist in NPC knowledge");
        assert.equal(setup.World.personName(person), person.firstName, "Later references should keep using the learned first name");
        assert.notEqual(before, `${person.firstName} ${person.lastName}`, "Unknown residents should still stay anonymous before a direct encounter");
        const full = setup.NPC.revealPublicName(person);
        assert.equal(full, `${person.firstName} ${person.lastName}`);
        assert.equal(setup.World.encounterName(person), full, "Encounter display must never downgrade an already known full name");

        const standardWork = fs.readFileSync(path.join(SRC, "javascript/40-world/26-standard-workplace-career.js"), "utf8");
        assert.match(standardWork, /title\.textContent = setup\.World\.encounterName\(person\)/, "Visible coworkers in standard career panels should be named");
    });

    testAt(9, "district modules do not depend on Central Square for generic shared services", () => {
        const violations = [];
        for (const file of walk(JAVASCRIPT, ".js")) {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            if (relative.startsWith("45-central-square/") || !/^\d{2}-/.test(relative)) continue;
            if (!["46-workshops/", "47-insect-works/", "48-mycelium-works/", "49-communal-restaurant/", "49-warehouses/", "70-infirmary/", "80-housing/", "81-lower-district/", "82-upper-district/", "83-council-house/", "84-assembly-house/", "85-expedition-yard/", "86-entrance-barracks/"].some(prefix => relative.startsWith(prefix))) continue;
            const text = fs.readFileSync(file, "utf8");
            if (/setup\.CentralSquare\./.test(text)) violations.push(relative);
        }
        assert.deepEqual(violations, [], "districts must use shared services instead of borrowing Central Square internals");
    });
    testAt(9.5, "Housing owns its economy and home events without cross-file ensure overrides", () => {
        const lowerDirectory = path.join(JAVASCRIPT, "81-lower-district");
        const housingAssignments = walk(lowerDirectory, ".js").flatMap(file => {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            const matches = fs.readFileSync(file, "utf8").match(/^setup\.Housing\.[A-Za-z0-9_]+\s*=\s*function/gm) || [];
            return matches.map(symbol => `${relative}: ${symbol}`);
        });
        assert.deepEqual(housingAssignments, [], "Lower District must not declare Housing-owned functions");
        const lowerText = walk(lowerDirectory, ".js").map(file => fs.readFileSync(file, "utf8")).join("\n");
        assert(!/^\s*"housing\./m.test(lowerText), "Housing translations must live in 80-housing, not Lower District text modules");
        assert(!lowerText.includes('Macro.add("housinghomepanel"'), "Housing macro must be owned by the Housing interface");
        const housingText = walk(path.join(JAVASCRIPT, "80-housing"), ".js").map(file => fs.readFileSync(file, "utf8")).join("\n");
        assert(!housingText.includes("lowerDistrictDescriptions"), "Lower District ambient descriptions must not live in Housing copy data");
        assert.equal(setup.LowerDistrict.descriptions().length, 20);
        assert(validation.manifest.allowedOverrides.every(entry => entry.symbol && entry.from && entry.to && entry.reason),
            "Every deliberate integration override must have an owner and reason");
        assert(!validation.manifest.allowedOverrides.some(entry => entry.symbol === "setup.Housing.ensure"),
            "Housing.ensure must not be overridden by a foreign district");
        assert(validation.manifest.modules.some(module => module.id === "housing.economy"));
        assert(validation.manifest.modules.some(module => module.id === "housing.events"));
        const housingSystem = fs.readFileSync(path.join(JAVASCRIPT, "80-housing/10-housing-system.js"), "utf8");
        const expansionState = fs.readFileSync(path.join(JAVASCRIPT, "80-housing/12-housing-expansion-state.js"), "utf8");
        assert(housingSystem.includes("setup.Housing.ensureExpansion"));
        assert(!expansionState.includes("_baseEnsureBeforeExpansion"));

        reset({ playerHousing: { assigned: true, type: "private", locationId: 10 } });
        const housing = setup.Housing.ensure();
        assert(housing.levels && housing.durability && housing.projects, "Housing.ensure must normalize expansion state directly");
    });
    testAt(10, "admission workflow mutates shared state through semantic services", () => {
        reset({
            day: 1, hour: 7, minute: 0, money: 0, inventory: [],
            foodRations: 0, waterFlasks: 0, inventoryUnlocked: false,
            admissionDecisionReceived: false, admissionSuppliesGranted: false,
            character: { ...setup.CharacterCreation.newCharacter(), occupation: "drifter" }
        });

        setup.Admission.prepare();

        assert.deepEqual({ ...setup.WorldState.clock() }, { day: 1, hour: 11, minute: 30 });
        assert.equal(setup.WorldState.locationKey(), "admission corridor");
        assert.equal(setup.Economy.tokens(), 12);
        assert.equal(setup.Economy.supply("foodRations"), 2);
        assert.equal(setup.Economy.supply("waterFlasks"), 1);
        assert.equal(setup.PlayerState.boolean("inventoryUnlocked", false), true);
        assert(setup.Economy.inventory().includes("sturdySatchel"));
        assert(setup.Economy.inventory().includes("insectBar"));

        setup.Admission.recordResponse("defiant");
        assert.equal(setup.PlayerState.get("admissionResponse"), "defiant");
        assert.equal(setup.PlayerState.number("guardAttitude", 0), -2);
    });
    testAt(10.1, "the first map displays a one-time localized welcome only for new campaigns", () => {
        const admissionPassages = fs.readFileSync(path.join(PASSAGES, "00-core/00-story.twee"), "utf8");
        assert(admissionPassages.includes("<<set $admissionWelcomeSeen = false>>"));
        assert.equal(passageIndex().passages.has("BastionFirstEntry"), true);
        assert.equal(typeof setup.Admission.shouldShowWelcome, "function");
        assert.equal(typeof setup.Admission.showWelcome, "function");

        reset({ admissionAccepted: false, admissionWelcomeSeen: false, bastionMapSeen: true });
        State.passage = "BastionFirstEntry";
        assert.equal(setup.Admission.shouldShowWelcome(), false, "Unaccepted arrivals have no access to the map guide");
        setup.PlayerState.set("admissionAccepted", true);
        assert.equal(setup.Admission.shouldShowWelcome(), true);
        State.passage = "BastionCentralSquare";
        assert.equal(setup.Admission.shouldShowWelcome(), false, "Other passages never show the guide");
        State.passage = "BastionFirstEntry";

        const originalOpen = setup.GameModal.open;
        let opened = null;
        try {
            setup.GameModal.open = (title, renderContent, className, onClose) => {
                const content = context.document.createElement("div");
                renderContent(content);
                opened = { title, content, className, onClose };
            };
            assert.equal(setup.Admission.showWelcome(), true);
            assert.equal(opened.className, "admission-welcome-modal");
            assert(opened.title.includes("Fer-Creux"), "The title uses the campaign's real bastion name");
            assert(opened.content.children.length >= 6);
            assert(opened.content.children.some(node => String(node.textContent).includes("SOUPIR: The Bastion")));
            assert(opened.content.children.some(node => String(node.textContent).includes("infirmary")));
            assert.equal(setup.PlayerState.boolean("admissionWelcomeSeen", false), false, "Opening is not the same as dismissing");
            opened.onClose();
            assert.equal(setup.PlayerState.boolean("admissionWelcomeSeen", false), true);
            assert.equal(setup.Admission.showWelcome(), false, "Dismissed guide must stay dismissed");
        } finally {
            setup.GameModal.open = originalOpen;
        }

        reset({ admissionAccepted: true, bastionMapSeen: true });
        State.passage = "BastionFirstEntry";
        assert.equal(setup.Admission.shouldShowWelcome(), false, "Older saves without the new flag must not be interrupted");
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const suffix of ["title", "lead", "world", "people", "choices", "firstStep", "continue"]) {
                const entry = setup.translations[language][`admission.welcome.${suffix}`];
                assert.equal(typeof entry, "string", `${language} missing welcome ${suffix}`);
                assert(entry.length >= 8, `${language} welcome ${suffix} must be readable`);
            }
        }
    });
    testAt(11, "all skill references point to declared skills", () => {
        const declared = new Set(setup.CharacterCreation.data.skills.map(skill => skill.id));
        const seen = new WeakSet();
        const invalid = [];
        const inspect = (value, objectPath, depth = 0) => {
            if (!value || typeof value !== "object" || seen.has(value) || depth > 14) return;
            seen.add(value);
            for (const [key, child] of Object.entries(value)) {
                if (key === "skills") {
                    const references = Array.isArray(child) ? child : (child && typeof child === "object" ? Object.keys(child) : []);
                    for (const skillId of references) {
                        if (typeof skillId === "string" && !declared.has(skillId)) invalid.push(`${objectPath}.skills:${skillId}`);
                    }
                }
                inspect(child, `${objectPath}.${key}`, depth + 1);
            }
        };
        inspect(setup, "setup");
        assert.deepEqual(invalid, []);
        assert.equal(declared.size, 32);
    });
    testAt(12, "occupations and backgrounds each grant six initial skill points", () => {
        const total = entry => Object.values(entry.skills || {}).reduce((sum, value) => sum + value, 0)
            + Number(entry.extraSkillPoints || 0);

        const occupationTotals = Object.fromEntries(
            setup.CharacterCreation.data.occupations.map(entry => [entry.id, total(entry)])
        );
        const backgroundTotals = Object.fromEntries(
            setup.CharacterCreation.data.backgrounds.map(entry => [entry.id, total(entry)])
        );

        assert.deepEqual(
            Object.entries(occupationTotals).filter(([, value]) => value !== 6),
            [],
            `Unbalanced occupations: ${JSON.stringify(occupationTotals)}`
        );
        assert.deepEqual(
            Object.entries(backgroundTotals).filter(([, value]) => value !== 6),
            [],
            `Unbalanced backgrounds: ${JSON.stringify(backgroundTotals)}`
        );
    });
    testAt(13, "character creation reports automatic bonuses above level five", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        setup.CharacterCreation.selectOccupation("myceliumHarvester");
        setup.CharacterCreation.selectBackground("fungalFanatic");

        assert.deepEqual(
            JSON.parse(JSON.stringify(setup.CharacterCreation.startingSkillOverflows())),
            [{ skillId: "mycology", value: 6, maximum: 5, lost: 1 }]
        );
        assert.equal(setup.CharacterCreation.skillValue("mycology"), 5);

        reset({ character: setup.CharacterCreation.newCharacter() });
        setup.CharacterCreation.selectOccupation("mechanic");
        setup.CharacterCreation.selectBackground("anotherBastion");
        assert.deepEqual(JSON.parse(JSON.stringify(setup.CharacterCreation.startingSkillOverflows())), []);

        const selected = setup.CharacterCreation.toggleTrait("inventive");
        assert.equal(selected.ok, true);
        assert.deepEqual(
            JSON.parse(JSON.stringify(setup.CharacterCreation.startingSkillOverflows())),
            []
        );

        setup.CharacterCreation.toggleTrait("inventive");
        assert.deepEqual(JSON.parse(JSON.stringify(setup.CharacterCreation.startingSkillOverflows())), []);
    });
    testAt(14, "work gives each involved skill an independent 1..5 XP award at every skill level", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        const character = setup.CharacterCreation.ensureCharacter();
        setup.Learning.ensure();
        assert.equal(setup.Learning.WORK_XP_MIN, 1);
        assert.equal(setup.Learning.WORK_XP_MAX, 5);
        assert.deepEqual(Array.from(setup.Learning.SOURCE_MULTIPLIERS.work), [1, 1, 1, 1, 1], "work must award the full roll at every skill level");

        const originalInt = setup.RNG.int;
        const rolls = [5, 2, 4];
        setup.RNG.int = (minimum, maximum, channel) => {
            assert.equal(minimum, 1);
            assert.equal(maximum, 5);
            assert(channel.startsWith("learning-work-xp-"));
            return rolls.shift();
        };
        try {
            const report = setup.Learning.grantWork(["combat", "endurance", "willpower"]);
            assert.deepEqual(Array.from(report.entries, entry => entry.rawXp), [5, 2, 4], "each work skill must receive its own independent roll");
            assert.deepEqual(Array.from(report.entries, entry => entry.gainedXp), [5, 2, 4], "levels 0 to 2 should receive the full 1..5 XP work roll");
        } finally {
            setup.RNG.int = originalInt;
        }

        reset({ character: setup.CharacterCreation.newCharacter() });
        const fresh = setup.CharacterCreation.ensureCharacter();
        setup.Learning.ensure();
        const savedInt = setup.RNG.int;
        setup.RNG.int = () => 5;
        try {
            for (let index = 0; index < 4; index += 1) setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 0, "even perfect work rolls cannot reach level 1 in fewer than five services");
            setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 1);
            assert.equal(fresh.skillAdvances.combat, 1);

            fresh.skillAdvances.combat = 1;
            fresh.skillExperience.combat = 0;
            for (let index = 0; index < 11; index += 1) setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 1, "level 2 must require at least twelve maximum-roll services from a clean level-1 bar");
            setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 2);

            fresh.skillAdvances.combat = 2;
            fresh.skillExperience.combat = 0;
            for (let index = 0; index < 27; index += 1) setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 2, "level 3 must require at least twenty-eight maximum-roll services from a clean level-2 bar");
            setup.Learning.grantWork(["combat"]);
            assert.equal(setup.CharacterCreation.skillValue("combat"), 3);

            fresh.skillAdvances.combat = 3;
            fresh.skillExperience.combat = 0;
            const high = setup.Learning.grantWork(["combat"]);
            assert.equal(high.entries[0].rawXp, 5);
            assert.equal(high.entries[0].gainedXp, 5, "work XP must not be reduced at level 3");
            fresh.skillAdvances.combat = 4;
            fresh.skillExperience.combat = 0;
            const expert = setup.Learning.grantWork(["combat"]);
            assert.equal(expert.entries[0].rawXp, 5);
            assert.equal(expert.entries[0].gainedXp, 5, "work XP must not be reduced at level 4");
        } finally {
            setup.RNG.int = savedInt;
        }
    });
    testAt(14.5, "every character trait declares a mechanical contract and representative effects reach gameplay", () => {
        reset({ character: setup.CharacterCreation.newCharacter() });
        const coverage = setup.TraitEffects.coverage();
        assert.equal(coverage.total, setup.CharacterCreation.data.traits.length);
        assert.deepEqual(Array.from(coverage.missing), [], "every selectable/acquired trait must be represented by TraitEffects");

        const character = setup.CharacterCreation.ensureCharacter();
        character.traits = ["keenEyes"];
        assert(setup.TraitEffects.interactionModifier({ skills: ["observation"], context: "social" }) > 0);
        assert(setup.TraitEffects.fightMasteryModifier("dodge") > 0);

        character.traits = ["oneArmed"];
        assert(setup.TraitEffects.interactionModifier({ skills: ["combat"], context: "physical" }) < 0);
        assert(setup.TraitEffects.workRiskModifier({ intensity: "heavy", usesTools: true, difficulty: 8 }) > 0);
        assert(setup.TraitEffects.fightMasteryModifier("strike") < 0);

        character.traits = ["inventive"];
        assert(setup.TraitEffects.learningMultiplier("crafting") > 1);
        character.traits = ["strongWilled"];
        assert(setup.TraitEffects.stressMultiplier() < 1);
        setup.PlayerState.setStress(0);
        setup.Survival.adjustNeed("stress", 10);
        assert(Math.abs(setup.PlayerState.stress() - 8.8) < 0.001, "Strong-Willed stress resistance must reach live Survival stress changes");
        assert(Math.abs(setup.TraitEffects.stressDelta(10) - 8.8) < 0.001);

        const costs = Object.fromEntries(setup.CharacterCreation.data.traits.map(trait => [trait.id, trait.cost]));
        assert.equal(costs.artisticMind, 4);
        assert.equal(costs.charismatic, 5);
        assert.equal(costs.resistant, 3);
        assert.equal(costs.heavySleeper, -1);
        assert.equal(costs.frailConstitution, -5);
    });

    testAt(14.6, "registered gender and stored pronoun choices are removed; biological sex remains the identity source", () => {
        const fresh = setup.CharacterCreation.newCharacter();
        assert.equal(Object.prototype.hasOwnProperty.call(fresh, "registeredGender"), false);
        assert.equal(Object.prototype.hasOwnProperty.call(fresh, "pronouns"), false);
        assert.equal(Object.prototype.hasOwnProperty.call(setup.CharacterCreation.data.options, "registry"), false);
        assert.equal(Object.prototype.hasOwnProperty.call(setup.CharacterCreation.data.options, "pronouns"), false);

        reset({ character: { ...fresh, sex: "female", registeredGender: "man", pronouns: "he", creationComplete: true } });
        const migrated = setup.CharacterCreation.ensureCharacter();
        assert.equal(migrated.sex, "female");
        assert.equal(Object.prototype.hasOwnProperty.call(migrated, "registeredGender"), false);
        assert.equal(Object.prototype.hasOwnProperty.call(migrated, "pronouns"), false);
    });

    testAt(14.7, "newcomer simulations use complete deterministic random legal characters", () => {
        const seed = { version: 1, seed: "newcomer-random-character-test", counters: {}, persistent: {} };
        reset({ rngState: JSON.parse(JSON.stringify(seed)), character: setup.CharacterCreation.newCharacter() });
        const first = setup.CharacterCreation.generateRandomCharacter();
        const firstSnapshot = {
            age: first.age,
            sex: first.sex,
            occupation: first.occupation,
            background: first.background,
            traits: [...first.traits],
            skills: Object.fromEntries(setup.CharacterCreation.data.skills.map(skill => [skill.id, setup.CharacterCreation.skillValue(skill.id)]))
        };
        assert(first.creationComplete, "Random archived identity must complete character creation");
        assert(first.age >= 18 && first.age <= 64);
        const occupation = setup.CharacterCreation.data.occupations.find(entry => entry.id === first.occupation);
        assert(occupation && !setup.CharacterCreation.occupationAgeLocked(occupation, first.age), "Random occupation must respect age restrictions");
        assert(setup.CharacterCreation.data.backgrounds.some(entry => entry.id === first.background), "Random character must have a valid background");
        assert.equal(setup.CharacterCreation.skillPointsRemaining(), 0, "Random character must allocate every starting skill point");
        assert(setup.CharacterCreation.traitPointsRemaining() >= 0, "Random character must respect the trait budget");
        assert(Object.values(firstSnapshot.skills).some(value => value > 0), "Random newcomer must not be the old all-zero skill placeholder");

        reset({ rngState: JSON.parse(JSON.stringify(seed)), character: setup.CharacterCreation.newCharacter() });
        const second = setup.CharacterCreation.generateRandomCharacter();
        const secondSnapshot = {
            age: second.age,
            sex: second.sex,
            occupation: second.occupation,
            background: second.background,
            traits: [...second.traits],
            skills: Object.fromEntries(setup.CharacterCreation.data.skills.map(skill => [skill.id, setup.CharacterCreation.skillValue(skill.id)]))
        };
        assert.deepEqual(secondSnapshot, firstSnapshot, "Seeded random newcomer generation must be reproducible");

        const simulationSource = fs.readFileSync(path.join(SRC, "tests", "long-run-simulation.mjs"), "utf8");
        assert(simulationSource.includes('if (profile === "newcomer")') && simulationSource.includes("setup.CharacterCreation.generateRandomCharacter()"), "Long-run newcomer profile must use the real random character generator");
        assert(simulationSource.includes("startingCharacter"), "Simulation output must expose the generated starting build for balance audits");
        assert(simulationSource.includes("const next = Number(career.pendingPromotion)"), "Long-run promotion bot must consume the live numeric pendingPromotion contract");
        assert(!simulationSource.includes("findIndex(entry => entry.id === career.pendingPromotion)"), "Long-run promotion bot must not compare numeric pendingPromotion values against string grade ids");
        assert(simulationSource.includes('`long-run:${profile}:${difficulty}:${runIndex}`'), "30/60/100 horizons must share the same deterministic cohort seed");
        assert(!simulationSource.includes('`long-run:${profile}:${difficulty}:${days}:${runIndex}`'), "Simulation horizon must not change the generated character/world seed");
    });

    testAt(14.75, "reference releases expose reproducible full-story and real-browser integration gates", () => {
        const storyBuild = path.join(SRC, "build", "build-story.mjs");
        const browserSmoke = path.join(SRC, "tests", "browser-smoke.mjs");
        const releaseGate = path.join(SRC, "tests", "reference-release-gate.mjs");
        for (const file of [storyBuild, browserSmoke, releaseGate]) assert(fs.existsSync(file), `Missing release integration tool: ${path.basename(file)}`);
        const buildSource = fs.readFileSync(storyBuild, "utf8");
        const smokeSource = fs.readFileSync(browserSmoke, "utf8");
        const gateSource = fs.readFileSync(releaseGate, "utf8");
        assert(buildSource.includes("build-javascript.mjs") && buildSource.includes("sugarcube-2"));
        assert(smokeSource.includes("remote-debugging-port") && smokeSource.includes("SugarCube.Scripting.evalJavaScript"));
        assert(smokeSource.includes("GameModal.open") && smokeSource.includes("setLanguage"));
        assert(gateSource.includes("build/build-story.mjs") && gateSource.includes("tests/browser-smoke.mjs"));
        assert(gateSource.includes("--require-integration"));
        assert(gateSource.includes('"30-day newcomer hard survival gate", "hard", "newcomer", "0"'), "Reference gate must include the canonical newcomer hard zero-death cohort");
    });

    testAt(14.9, "infirmary admission and district APIs have explicit non-overlapping identities", () => {
        const allSource = sourceText(JAVASCRIPT, ".js");
        assert(!/setup\.Infirmary\b/.test(allSource), "Legacy ambiguous setup.Infirmary namespace must remain removed");
        assert(setup.InfirmaryAdmission && typeof setup.InfirmaryAdmission.ensure === "function");
        assert(setup.InfirmaryDistrict && typeof setup.InfirmaryDistrict.ensure === "function");
    });
    testAt(14.95, "drug mechanics are split into focused substance, NPC, network, trade and conversation modules", () => {
        const folder = path.join(JAVASCRIPT, "52-drugs");
        const expected = [
            "10-drug-core.js", "11-drug-npc-profiles.js", "12-clandestine-networks.js",
            "13-clandestine-trade.js", "14-drug-effects.js", "15-clandestine-conversation.js"
        ];
        for (const file of expected) assert(fs.existsSync(path.join(folder, file)), `Missing split drug module ${file}`);
        assert(!fs.existsSync(path.join(folder, "10-drug-system.js")), "Monolithic drug system must stay removed");
    });

    testAt(14.96, "every district location constant matches the canonical world registry", () => {
        const districts = [
            [setup.EntranceBarracks, 1, "BastionEntranceDistrict"],
            [setup.ExpeditionYard, 2, "BastionExpeditionYard"],
            [setup.InfirmaryDistrict, 3, "BastionInfirmaryArrival"],
            [setup.CentralSquare, 4, "BastionCentralSquare"],
            [setup.InsectWorks, 5, "BastionInsectWorks"],
            [setup.MyceliumWorks, 6, "BastionMyceliumWorks"],
            [setup.Warehouses, 7, "BastionWarehouses"],
            [setup.Workshops, 8, "BastionWorkshopsForge"],
            [setup.CommunalRestaurant, 9, "BastionCommunalRestaurant"],
            [setup.LowerDistrict, 10, "BastionLowerDistrict"],
            [setup.CouncilHouse, 11, "BastionCouncilHouse"],
            [setup.AssemblyHouse, 12, "BastionAssemblyHouse"],
            [setup.UpperDistrict, 13, "BastionUpperDistrict"]
        ];
        for (const [district, id, passage] of districts) {
            assert.equal(district.LOCATION_ID, id, `${passage} exposes the wrong LOCATION_ID`);
            assert.equal(setup.World.locations[id].passage, passage, `${passage} is out of sync with World.locations`);
        }
        assert.equal(new Set(districts.map(([district]) => district.LOCATION_ID)).size, districts.length, "district LOCATION_ID values must be unique");
    });

    testAt(158, "inventory and district summary layout contracts match the shared two-pair presentation", () => {
        const inventoryJs = fs.readFileSync(path.join(JAVASCRIPT, "40-world/30-inventory-system.js"), "utf8");
        const inventoryCss = fs.readFileSync(path.join(STYLES, "40-world/30-inventory.css"), "utf8");
        const barracksJs = fs.readFileSync(path.join(JAVASCRIPT, "86-entrance-barracks/60-entrance-barracks-interface.js"), "utf8");
        const barracksCss = fs.readFileSync(path.join(STYLES, "86-entrance-barracks/00-entrance-barracks.css"), "utf8");
        const expeditionCss = fs.readFileSync(path.join(STYLES, "85-expedition-yard/00-expedition-yard.css"), "utf8");
        const upperCss = fs.readFileSync(path.join(STYLES, "82-upper-district/00-upper-district.css"), "utf8");

        assert(inventoryJs.includes('existingClasses.includes("inventory-screen")'), "inventory rendering must preserve soupir-modal-content instead of overwriting the modal class");
        assert(inventoryCss.includes(".inventory-modal .soupir-modal-content.inventory-screen"));
        assert(inventoryCss.includes("overflow-y: auto"), "inventory modal content must remain vertically scrollable");

        assert.equal((barracksJs.match(/setup\.DistrictUI\.addInfoRow\(summary/g) || []).length, 4, "the barracks summary must use the shared title-left/value-right rows");
        for (const [name, css] of [["barracks", barracksCss], ["expedition", expeditionCss], ["upper", upperCss]]) {
            assert(css.includes("grid-template-columns: repeat(2, minmax(0, 1fr))"), `${name} summary must show two title/value pairs per desktop row`);
            assert(css.includes("grid-template-columns: 1fr"), `${name} summary must collapse to one pair per row on narrow screens`);
        }
    });

    testAt(14.97, "retired compatibility APIs and stale method names stay removed", () => {
        const allSource = sourceText(JAVASCRIPT, ".js");
        const retiredDefinitions = [
            "setup.Debug.refreshConsoleButton", "setup.Debug.removeSidebarConsole", "setup.Debug.consoleButtonLabel",
            "setup.CentralSquare.openCareerApplication", "setup.CentralSquare.openNoticeBoard",
            "setup.CentralSquare.openMarketCareerModal", "setup.CentralSquare.openCourierCareerModal",
            "setup.CentralSquare.applyMarketCareer", "setup.CentralSquare.applyCourierCareer",
            "setup.ExpeditionYard.manifests", "setup.ExpeditionYard.MAX_DAILY_DEPARTURES",
            "setup.AssemblyHouse.activeOrder", "setup.InfirmaryDistrict.characterBackground",
            "setup.LowerDistrict.eventNames", "setup.ContextEvents.baseChance",
            "setup.CouncilHouse.CASES", "setup.EconomicPressure.SEVERITY_SCORES", "setup.NPCEconomy.STATUS",
            "setup.InfirmaryDistrict.applyCareer", "setup.Housing.doctorChoicePassage", "setup.Housing.completionParagraphs",
            "setup.Survival.inventoryHas", "setup.Survival.recordSleep", "setup.Survival.currentActivityRiskReasons",
            "setup.Survival.medicalDebtRemainingMinutes", "setup.NPC.conversationTraitModifier", "setup.NPC.conversationMoodModifier",
            "setup.ContextEvents.onMiss", "setup.Workshops.hasProtection", "setup.Workshops.applyInjury",
            "setup.MyceliumWorks.baseWorkModifier", "setup.MyceliumWorks.hasProtection", "setup.MyceliumWorks.applyInjury",
            "setup.Survival.performLegacyWorkActivity", "setup.Survival.performActivityWithFallback",
            "setup.FightMinigame.VERSION", "setup.Items.VERSION"
        ];
        for (const name of retiredDefinitions) {
            assert(!allSource.includes(`${name} =`), `${name} is a retired compatibility surface and must not be reintroduced accidentally`);
        }
        const staleCalls = [
            "setup.NPC.currentPeople(", "setup.Survival.changeStress(",
            "setup.GameUI.refreshSidebar(", "setup.Sabotage.target(", "setup.onWorldTimeStep"
        ];
        for (const call of staleCalls) assert(!allSource.includes(call), `Stale API call remains: ${call}`);
        assert.equal(typeof setup.Housing.openMaterialShop, "function");
        assert.equal(typeof setup.Housing.renderMaterialShop, "function");
        assert.equal(typeof setup.WorldTimeHooks.unregister, "function");
    });


    testAt(14.98, "housing shortcut stays removed, home management remains accessible and obsolete world-data stays removed", () => {
        const housingInterface = fs.readFileSync(path.join(JAVASCRIPT, "80-housing/13-housing-expansion-interface.js"), "utf8");
        const lowerInterface = fs.readFileSync(path.join(JAVASCRIPT, "81-lower-district/60-lower-district-interface.js"), "utf8");
        const manifest = fs.readFileSync(path.join(SRC, "build/javascript-manifest.json"), "utf8");

        // v0.3.71 deliberately removed Housing from the sidebar, not the home system.
        reset({ locationId: 8, bastionMapSeen: true, inventoryUnlocked: true });
        setup.Housing.assign("private");
        State.passage = "BastionWorkshopsForge";
        const sidebar = context.document.createElement("div");
        setup.GameUI.renderSidebar(sidebar);
        const links = flattenDom(sidebar).find(node => node.className === "sidebar-game-links");
        assert(links, "the sidebar shortcuts must render");
        const labels = flattenDom(links).filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        assert(labels.includes(setup.t("ui.game.inventory")), "existing sidebar shortcuts must remain");
        assert(!labels.includes(setup.t("ui.game.housing")), "Housing must not be reintroduced to the sidebar");
        assert(!labels.includes(setup.t("housing.panel.open")), "home management must not be offered remotely");
        assert(!setup.Housing.isAtHome());
        assert.equal(setup.Housing.startProject(Object.keys(setup.Housing.PROJECTS)[0]), false);
        setup.WorldState.setLocationId(10);
        State.passage = "BastionHome";
        const home = context.document.createElement("div");
        setup.Housing.renderHomePanel(home);
        assert(setup.Housing.isAtHome());
        assert(flattenDom(home).some(node => node.tagName === "BUTTON" && node.textContent === setup.t("housing.panel.open")), "home management must remain available inside the home");
        assert(!housingInterface.includes('housing.home.go'), "the housing modal must not offer a Go home shortcut");
        assert(!lowerInterface.includes('setup.t("housing.panel.open")'), "home management must not be offered from the Lower District panel");
        assert(!fs.existsSync(path.join(JAVASCRIPT, "40-world/00-world-data.js")), "the obsolete empty world-data module must stay removed");
        assert(!manifest.includes('world.world-data'), "the manifest must not retain the removed world-data module or dependency");
    });

    testAt(159, "all gameplay time respects the fifteen-minute grid", () => {
        const grid = setup.GameTime.WORLD_STEP_MINUTES;
        assert.equal(grid, 15);

        /* Loaded data registries are the main source of job/action durations.
           Inspect them recursively so a future district cannot quietly add a
           20/35/55-minute activity. */
        const seen = new Set();
        const badConfig = [];
        const isTimeKey = key => key === "duration" || key === "minutes" || key.endsWith("Minutes") || key.endsWith("_MINUTE") || key.endsWith("_MINUTES");
        const inspect = (value, label, depth = 0) => {
            if (!value || typeof value !== "object" || seen.has(value) || depth > 8) return;
            seen.add(value);
            if (Array.isArray(value)) {
                value.forEach((entry, index) => inspect(entry, `${label}[${index}]`, depth + 1));
                return;
            }
            for (const [key, entry] of Object.entries(value)) {
                const child = `${label}.${key}`;
                if (isTimeKey(key) && typeof entry === "number" && entry > 0 && entry % grid !== 0) badConfig.push(`${child}=${entry}`);
                if (entry && typeof entry === "object") inspect(entry, child, depth + 1);
            }
        };
        inspect(setup, "setup");
        assert.deepEqual(badConfig, [], `Off-grid loaded time configuration: ${badConfig.join(", ")}`);

        /* Literal calls are checked at source level. Dynamic calls are covered
           by their registries plus the runtime quantizer below. */
        const gameSource = sourceText(JAVASCRIPT, ".js");
        const literalPatterns = [
            /GameTime\.advance\s*\(\s*(\d+)/g,
            /\.(?:perform|advanceAction|performActivity)\s*\(\s*(\d+)/g
        ];
        const badCalls = [];
        for (const pattern of literalPatterns) {
            let match;
            while ((match = pattern.exec(gameSource))) {
                const minutes = Number(match[1]);
                if (minutes > 0 && minutes % grid !== 0) badCalls.push(minutes);
            }
        }
        assert.deepEqual(badCalls, [], `Literal gameplay duration is off-grid: ${badCalls.join(", ")}`);

        /* Player-facing labels must agree with the same rule. */
        const minuteLabel = /(?<!\d)(\d{1,4})\s*(?:min\b|minutes?\b|minutos?\b|perc\b)/gi;
        const badLabels = [];
        let labelMatch;
        while ((labelMatch = minuteLabel.exec(gameSource))) {
            const minutes = Number(labelMatch[1]);
            if (minutes > 0 && minutes % grid !== 0) badLabels.push(minutes);
        }
        assert.deepEqual(badLabels, [], `A player-facing time label is off-grid: ${badLabels.join(", ")}`);

        /* Calculated expedition durations and NPC timers also stay aligned. */
        for (const hours of [1, 2, 3, 4, 5, 6, 8, 10, 12, 18, 24]) {
            for (const outcome of ["exceptional", "success", "partial", "failure", "disaster"]) {
                const duration = setup.ExpeditionYard.durationForOutcome({ id: `grid-${hours}-${outcome}`, estimatedHours: hours }, outcome, 1031);
                assert.equal(duration % grid, 0, `Expedition duration ${hours}h/${outcome} is off-grid`);
            }
        }
        for (let index = 0; index < 40; index += 1) assert.equal(setup.NPC.moodDuration() % grid, 0, "NPC mood duration must stay on the time grid");
        for (let index = 0; index < 40; index += 1) assert.equal(setup.NPC.randomDurationMinutes(720, 4320) % grid, 0, "NPC condition duration must stay on the time grid");

        /* Central runtime guard: unforeseen durations are rounded upward, and
           old off-grid 0.1.x clocks migrate forward without time travel. */
        reset({ day: 3, hour: 13, minute: 0 });
        const before = setup.WorldState.absoluteMinute();
        const advanced = setup.GameTime.advance(20, { suppressEvents: true });
        assert.equal(advanced.requestedMinutes, 30);
        assert.equal(setup.WorldState.absoluteMinute() - before, 30);

        reset({ day: 3, hour: 13, minute: 25 });
        setup.WorldState.alignClockToTimeGrid(15);
        assert.equal(setup.WorldState.currentHour(), 13);
        assert.equal(setup.WorldState.currentMinute(), 30);

        reset({ day: 3, hour: 13, minute: 0 });
        const survival = setup.Survival.performActivity(20, { intensity: "light", heat: "normal" });
        assert.equal(survival.plannedMinutes, 30);
        assert.equal(survival.completedMinutes, 30);

        reset({ day: 3, hour: 13, minute: 0 });
        const infirmary = setup.InfirmaryDistrict.ensure();
        for (const waiting of [0, 1, 2, 3, 7, 13, 20]) {
            infirmary.patientsWaiting = waiting;
            assert.equal(setup.InfirmaryDistrict.estimatedWait() % grid, 0, `Infirmary wait for ${waiting} patients is off-grid`);
        }
    });

    testAt(353, "the v3 skill reset exposes exactly the redesigned thirty-two-skill roster", () => {
        const ids = setup.CharacterCreation.data.skills.map(skill => skill.id);
        assert.equal(ids.length, 32);
        for (const removed of ["foraging", "artisticVision"]) assert.equal(ids.includes(removed), false);
        for (const added of ["instinct", "empathy", "commerce", "reasoning", "mechanics", "composure"]) assert.equal(ids.includes(added), true);
    });

    testAt(354, "former sex-work experience accelerates consensual partner pleasure without changing permanent skills", () => {
        const run = occupation => {
            reset({ character: setup.CharacterCreation.newCharacter() });
            const character = setup.CharacterCreation.ensureCharacter();
            character.occupation = occupation;
            const beforeSkills = JSON.stringify(character.skills || {});
            const state = setup.IntimacyCore.createState("gentle");
            const before = state.pleasure;
            setup.IntimacyCore.applyChoice(state, "kissSlow");
            return { gain: state.pleasure - before, skills: JSON.stringify(character.skills || {}), beforeSkills };
        };
        const ordinary = run("drifter");
        const experienced = run("escort");
        assert(experienced.gain > ordinary.gain, "sex-work experience should make attentive partner pleasure rise faster");
        assert.equal(experienced.skills, experienced.beforeSkills, "intimacy experience must never grant or mutate permanent skills");
    });



    testAt(355, "skill checks keep physical labour distinct from combat expertise", () => {
        const barracks = fs.readFileSync(path.join(JAVASCRIPT, "86-entrance-barracks/10-entrance-barracks-data.js"), "utf8");
        assert.match(barracks, /carryBarricades[^\n]+skills:\s*\["strength",\s*"endurance"\]/);
        assert.doesNotMatch(barracks, /carryBarricades[^\n]+combat/);
        const insectEvents = fs.readFileSync(path.join(JAVASCRIPT, "47-insect-works/50-insect-works-events.js"), "utf8");
        assert.doesNotMatch(insectEvents, /insectCrateSpill[\s\S]{0,260}skills:\s*\[[^\]]*combat/);
    });

    testAt(356, "food preservation remains a food skill rather than a generic sanitation skill", () => {
        const infirmary = fs.readFileSync(path.join(JAVASCRIPT, "70-infirmary/10-infirmary-data.js"), "utf8");
        assert.doesNotMatch(infirmary, /preservation/);
        const assembly = fs.readFileSync(path.join(JAVASCRIPT, "84-assembly-house/10-assembly-house-data.js"), "utf8");
        assert.doesNotMatch(assembly, /libraryCollection[^\n]+preservation/);
    });

    testAt(357, "commerce checks represent bargaining without duplicate weighting", () => {
        const market = fs.readFileSync(path.join(JAVASCRIPT, "45-central-square/10-central-square-data.js"), "utf8");
        assert.doesNotMatch(market, /skills:\s*\["commerce",\s*"commerce"\]/);
        assert.match(market, /sell:[^\n]+skills:\s*\["commerce",\s*"persuasion",\s*"appraisal"\]/);
        const economy = fs.readFileSync(path.join(JAVASCRIPT, "45-central-square/30-central-square-economy.js"), "utf8");
        assert.match(economy, /haggle[\s\S]{0,500}commerce/);
    });

    testAt(358, "fire handling is not used merely for cold ash or ordinary washing", () => {
        const warehouse = fs.readFileSync(path.join(JAVASCRIPT, "49-warehouses/10-warehouses-data.js"), "utf8");
        assert.doesNotMatch(warehouse, /sweepAsh[^\n]+fireHandling/);
        const restaurant = fs.readFileSync(path.join(JAVASCRIPT, "49-communal-restaurant/10-communal-restaurant-data.js"), "utf8");
        assert.doesNotMatch(restaurant, /dishWasher[^\n]+fireHandling/);
        assert.doesNotMatch(restaurant, /washBowls[^\n]+fireHandling/);
    });

    testAt(359, "housing incidents use the expertise implied by the described action", () => {
        const housing = fs.readFileSync(path.join(JAVASCRIPT, "80-housing/14-housing-events.js"), "utf8");
        assert.match(housing, /leak:[^\n]+skills:\s*\["crafting",\s*"survival",\s*"observation"\]/);
        assert.doesNotMatch(housing, /leak:[^\n]+mechanics/);
        assert.match(housing, /roommate:[^\n]+skills:\s*\["persuasion",\s*"empathy",\s*"composure"\]/);
    });

    testAt(360, "expedition observation and route choices do not borrow combat for balance", () => {
        const expedition = fs.readFileSync(path.join(JAVASCRIPT, "85-expedition-yard/10-expedition-yard-data.js"), "utf8");
        assert.match(expedition, /watchPatrol[^\n]+navigation:\s*5[^\n]+observation:\s*4[^\n]+stealth:\s*3/);
        assert.doesNotMatch(expedition, /watchPatrol[^\n]+combat/);
    });


    testAt(361, "audio: all required OGGs are valid and settings + credits are localized", () => {
        const audio = setup.SceneAudio;
        assert(audio && typeof audio.sync === "function");
        const manifest = loadAssetManifest();
        const requiredAudio = new Set([
            "bourdon-vibration.ogg", "jail-cell.ogg", "assembly-cathedral.ogg",
            "rain-on-roof.ogg", "ash-storm-wind.ogg", "industrial-workshop.ogg",
            "insect-hatchery.ogg", "music-shadows.ogg", "music-cavern.ogg",
            "music-title.ogg", "music-ghost-piano.ogg", "music-empty-city.ogg",
            "music-insistent.ogg", "music-bleeding-out.ogg",
            "field-market.ogg", "field-square.ogg", "field-press.ogg",
            "field-barracks.ogg", "field-cough.ogg", "field-cough-2.ogg",
            "field-lower-bar.ogg", "field-refectory.ogg", "field-warehouses.ogg",
            "spot-writing.ogg", "spot-bar-brawl.ogg",
            "spot-council-paper.ogg",             "spot-casino-roulette.ogg",             "spot-restaurant-glass.ogg", 
            "spot-shop-bell.ogg",             "spot-hospital-drip-trolley.ogg",             "spot-library-shush.ogg", 
            "spot-council-gavel.ogg",             "spot-glass-bottles.ogg",             "spot-root-whispers.ogg", 
            "spot-lower-running.ogg",             "spot-council-footsteps.ogg",             "spot-lower-footsteps.ogg", 
            "spot-truck-idle.ogg",             "spot-lower-cart.ogg",             "field-upper-casino.ogg", 
            "music-healer-ritual.ogg",             "spot-junk-tools.ogg",             "spot-dealer-door.ogg", 
            "spot-hospital-cart.ogg",             "spot-insect-boxing.ogg",             "spot-door-latch.ogg", 
            "field-expedition-unloading.ogg", 
        ]);
        const optionalAudio = new Set([]);
        for (const name of requiredAudio) {
            const entry = manifest.assets.find(asset => asset.path === `audio/${name}`);
            assert(entry && entry.required, `Missing original field recording: ${name}`);
            const file = fs.readFileSync(path.join(SRC, "assets/audio", name));
            assert(file.length > 10000 && file.subarray(0, 4).toString("ascii") === "OggS", `${name} must be an OGG`);
        }
        for (const name of optionalAudio) {
            const entry = manifest.assets.find(asset => asset.path === `audio/${name}`);
            assert(entry && !entry.required, `Field recording must be optional until downloaded: ${name}`);
            const filePath = path.join(SRC, "assets/audio", name);
            if (fs.existsSync(filePath)) {
                const file = fs.readFileSync(filePath);
                assert(file.length > 2000 && file.subarray(0, 4).toString("ascii") === "OggS");
            }
        }
        const mapped = new Set(Object.values(audio.SOURCES).map(source => source.split("/").pop()));
        for (const name of [...requiredAudio,...optionalAudio]) assert(mapped.has(name),name);
        assert.equal(mapped.size,manifest.assets.filter(a=>a.kind==="audio").length);
        for (const lang of ["en", "fr", "es", "hu"]) {
            assert(audio.COPY[lang].ambience && audio.COPY[lang].music && audio.COPY[lang].credits);
            assert(audio.COPY[lang].low && audio.COPY[lang].off);
        }
        assert.equal(audio.CREDITS.length, manifest.assets.filter(a=>a.kind==="audio").length);
        assert(audio.CREDITS.some(entry => entry.author.includes("Krinkron")
            && entry.title.includes("Porte cachot") && entry.license === "CC BY 3.0"
            && entry.url.endsWith("/167071/")));
        assert(audio.CREDITS.some(entry => entry.author.includes("RavenWolfProds") && entry.license === "CC0"));
        assert(audio.CREDITS.some(entry => entry.author.includes("klankbeeld") && entry.license === "CC BY 4.0"));
        assert(audio.CREDITS.some(entry => entry.author.includes("Suso_Ramallo") && entry.license === "CC BY 4.0"));
        assert.equal(audio.CREDITS.filter(entry => entry.author === "Scott Buckley").length, 0);
        for (const composer of ["KiluaBoy", "yd", "Brandon Morris"]) {
            assert(audio.CREDITS.some(entry => entry.author.includes(composer) && entry.license === "CC0"),
                `OpenGameArt composer must be credited as CC0: ${composer}`);
        }
        assert(audio.CREDITS.some(entry => entry.title.includes("Tragic Ambient Main Menu") && entry.license === "CC0"));
    });

    testAt(362, "audio: hum, workshops, insects, weather, and music track scenes independently and can be muted", () => {
        const audio = setup.SceneAudio;
        const savedAudio = context.Audio;
        const savedAmbience = context.settings.soupirAmbienceVolume;
        const savedMusic = context.settings.soupirMusicVolume;
        const instances = [];
        class TestAudio {
            constructor(src) {
                this.src = src;
                this.paused = true;
                this.dataset = {};
                instances.push(this);
            }
            addEventListener() {}
            play() { this.paused = false; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = TestAudio;
            audio._tracks = {};
            audio._unlocked = true;
            audio._pausedForVisibility = false;
            context.settings.soupirAmbienceVolume = "low";
            context.settings.soupirMusicVolume = "low";
            reset({ bastionMapSeen: true });
            State.passage = "BastionFirstEntry";
            setup.BastionWeather.force("clear", 360, "audio-test");
            audio.sync();
            assert.equal(audio._tracks.hum.paused, false);
            assert.equal(audio._tracks.rain, undefined);
            State.passage = "BastionWorkshopsForge";
            setup.BastionWeather.force("rain", 300, "audio-test");
            audio.sync();
            assert.equal(audio._tracks.workshop.paused, false);
            assert.equal(audio._tracks.rain, undefined, "Rain must be inaudible inside the Forge");
            assert(audio._tracks.hum.volume < audio.BASE_VOLUME.hum);
            State.passage = "BastionInsectWorks";
            audio.sync();
            assert.equal(audio._tracks.workshop.paused, true);
            assert.equal(audio._tracks.insects.paused, false);
            State.passage = "BastionExpeditionYard";
            setup.BastionWeather.force("clear", 360, "audio-test");
            audio.setEventWeather("ash");
            assert.equal(audio._tracks.ash.paused, false);
            assert(audio._tracks.hum.volume < audio.BASE_VOLUME.hum);
            audio.setEventWeather(null);
            assert.equal(audio._tracks.ash.paused, true);
            audio.setEventWeather("rain");
            assert.equal(audio._tracks.rain.paused, false);
            audio.setEventWeather(null);
            State.passage = "AssemblyRootCell";
            audio.sync();
            assert.equal(audio._tracks.cavern.paused, false);
            context.settings.soupirMusicVolume = "off";
            audio.sync();
            assert.equal(audio._tracks.cavern.paused, true);
            context.settings.soupirAmbienceVolume = "off";
            audio.sync();
            assert.equal(audio._tracks.hum.paused, true);
            context.settings.soupirAmbienceVolume = "low";
            State.passage = "BastionBurnerFall";
            context.settings.soupirMusicVolume = "low";
            audio.sync();
            assert.equal(audio._tracks.shadows.paused, false);
            State.passage = "BastionDeath";
            audio.sync();
            assert(instances.every(sound => sound.paused), "Death screen must be silent");
            State.passage = "Intro";
            audio.sync();
            assert.equal(audio._tracks.intro.paused, false, "The title music starts after a user gesture");
            assert.equal(audio._tracks.hum.paused, true, "The title has no world Bourdon");
            context.settings.soupirMusicVolume = "off";
            audio.sync();
            assert.equal(audio._tracks.intro.paused, true, "The title respects the music setting");
        } finally {
            context.Audio = savedAudio;
            context.settings.soupirAmbienceVolume = savedAmbience;
            context.settings.soupirMusicVolume = savedMusic;
            audio._tracks = {};
            audio._eventWeather = null;
            audio._unlocked = false;
            audio._pausedForVisibility = false;
            reset();
        }
    });

    testAt(363, "weather: deterministic multi-hour simulation persists, allows scripted fronts, and never consumes RNG", () => {
        reset({ day: 2, hour: 7, minute: 0, bastionMapSeen: true });
        const weather = setup.BastionWeather;
        const start = weather.ensure();
        assert(weather.KINDS.includes(start.kind));
        assert(start.until - start.since >= 180 && start.until - start.since <= 480);
        const same = weather.current();
        assert.equal(weather.current(), same);
        const initialRng = JSON.stringify(setup.WorldState.get("rngState"));
        assert.equal(weather.force("rain", 180, "unit-test"), true);
        assert.equal(weather.current(), "rain");
        assert.equal(setup.WorldState.get("bastionWeather").source, "unit-test");
        const snapshot = JSON.parse(JSON.stringify(State.variables));
        State.variables = JSON.parse(JSON.stringify(snapshot));
        assert.equal(weather.current(), "rain", "Weather must survive save reload");
        assert.equal(JSON.stringify(setup.WorldState.get("rngState")), initialRng);
        setup.WorldState.advanceClock(165);
        assert.equal(weather.current(), "rain");
        setup.WorldState.advanceClock(15);
        assert(weather.KINDS.includes(weather.current()));
        assert.notEqual(setup.WorldState.get("bastionWeather").source, "unit-test");
        reset({ day: 1, hour: 12, bastionMapSeen: false });
        assert.equal(weather.ensure(), null, "Weather must not start before admission");
    });
    testAt(364, "weather: four localized labels, indoor/outdoor exposure, and event prerequisites", () => {
        reset({ day: 1, hour: 12, bastionMapSeen: true });
        const W = setup.BastionWeather;
        for (const lang of ["en", "fr", "es", "hu"]) {
            assert(W.COPY[lang].clear && W.COPY[lang].wind && W.COPY[lang].rain && W.COPY[lang].ash);
        }
        assert(W.isOutdoors("BastionFirstEntry"));
        assert(W.isOutdoors("BastionCentralSquare"));
        assert(W.isOutdoors("BastionLowerDistrict"));
        for (const indoors of ["BastionWorkshopsForge", "BastionInsectWorks", "BastionAssemblyHouse", "AssemblyRootCell", "BastionHome", "BastionInfirmaryArrival"]) {
            assert.equal(W.isOutdoors(indoors), false, `${indoors} must suppress weather audio`);
        }
        const rain = setup.ContextEvents.definition("weather_rain_awning");
        const ash = setup.ContextEvents.definition("weather_ash_shutters");
        const front = setup.ContextEvents.definition("weather_front_breaks");
        assert(rain && ash && front);
        State.passage = "BastionCentralSquare";
        W.force("rain", 180, "test");
        assert(rain.isEligible({ passage: State.passage }));
        assert.equal(ash.isEligible({ passage: State.passage }), false);
        assert.equal(front.isEligible({ passage: State.passage }), false);
        State.passage = "BastionWorkshopsForge";
        assert.equal(rain.isEligible({ passage: State.passage }), false);
        W.force("ash", 180, "test");
        State.passage = "BastionCentralSquare";
        assert(ash.isEligible({ passage: State.passage }));
        assert.equal(rain.isEligible({ passage: State.passage }), false);
        W.force("clear", 180, "test");
        assert(front.isEligible({ passage: State.passage }));
        reset();
    });
    testAt(365, "audio: prison and assembly scenes play; rain and wind stay outdoors", () => {
        const audio = setup.SceneAudio;
        const saved = context.Audio;
        const savedSetting = context.settings.soupirAmbienceVolume;
        class TestAudio {
            constructor(src) { this.src = src; this.paused = true; }
            addEventListener() {}
            play() { this.paused = false; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = TestAudio;
            context.settings.soupirAmbienceVolume = "normal";
            audio._tracks = {};
            audio._unlocked = true;
            reset({ bastionMapSeen: false });
            State.passage = "QuarantineCallGuard";
            audio.sync();
            assert.equal(audio._tracks.jail.paused, false);
            State.passage = "BastionFirstEntry";
            setup.WorldState.setMapSeen(true);
            setup.BastionWeather.force("rain", 200, "audio-exposure-test");
            audio.sync();
            assert.equal(audio._tracks.jail.paused, true);
            assert.equal(audio._tracks.rain.paused, false);
            State.passage = "BastionAssemblyHouse";
            audio.sync();
            assert.equal(audio._tracks.rain.paused, true);
            assert.equal(audio._tracks.assembly.paused, false);
            State.passage = "BastionWorkshopsForge";
            setup.BastionWeather.force("ash", 120, "audio-exposure-test");
            audio.sync();
            assert.equal(audio._tracks.ash, undefined);
            assert.equal(audio._tracks.assembly.paused, true);
            State.passage = "BastionLowerDistrict";
            audio.sync();
            assert.equal(audio._tracks.ash.paused, false);
        } finally {
            context.Audio = saved;
            context.settings.soupirAmbienceVolume = savedSetting;
            audio._tracks = {};
            audio._unlocked = false;
            reset();
        }
    });

    testAt(366, "audio: only recorded and context-relevant soundscapes are mapped to districts", () => {
        const A = setup.SceneAudio;
        const known = new Set(["insects", "workshop", "assembly", "market", "square", "press", "barracks", "lowerBar", "refectory", "lowerRestaurantLunch", "warehouses", "upperCasino"]);
        for (const key of Object.values(A.DISTRICT_KEYS)) {
            assert(known.has(key) && A.SOURCES[key], `Unexpected or missing real sound: ${key}`);
        }
        for (const [passage, key] of Object.entries({
            BastionInsectWorks: "insects", BastionWorkshopsForge: "workshop",
            BastionMyceliumWorks: "press", BarracksTrainingRoom: "barracks",
            BastionAssemblyHouse: "assembly", BastionEntranceDistrict: "barracks",
            BastionLowerBar: "lowerBar", BastionWarehouses: "warehouses",
            BastionCommunalRestaurant: "refectory", BastionLowerRestaurant: "lowerRestaurantLunch",
            BastionUpperGamingHouse: "upperCasino"
        })) {
            State.passage = passage;
            assert.equal(A.districtForScene(), key);
        }
        // No fake background noise: the correct absence of a field recording is silence + Hum.
        for (const passage of ["BastionCouncilHouse", "BastionInfirmaryArrival", "BastionUpperDistrict", "BastionHome", "BastionLowerDistrict"]) {
            State.passage = passage;
            assert.equal(A.districtForScene(), null, `${passage} must not have fabricated ambience`);
        }
        const original = setup.CentralSquare.marketIsOpen;
        try {
            setup.CentralSquare.marketIsOpen = () => true;
            State.passage = "BastionCentralSquare";
            assert.equal(A.districtForScene(), "market");
            setup.CentralSquare.marketIsOpen = () => false;
            assert.equal(A.districtForScene(), "square");
        } finally { setup.CentralSquare.marketIsOpen = original; }
        const generator = path.join(SRC, "build", "generate-original-audio.py");
        assert(!fs.existsSync(generator), "The rejected generic-audio generator must be removed");
        for (const name of ["music-intro.ogg", "music-ashes.ogg", "music-debts.ogg", "music-frail.ogg", "music-silence.ogg", "infirmary-cough.ogg", "district-market.ogg", "district-barracks.ogg"]) {
            assert(!fs.existsSync(path.join(SRC, "assets", "audio", name)), `Fake audio still bundled: ${name}`);
        }
        assert.notEqual(A.SOURCES.intro, A.SOURCES.shadows, "The title must have its own score");
        assert.equal(A.SOURCES.intro, "assets/audio/music-title.ogg");
        reset();
    });

    testAt(366.5, "audio: real venue recordings, sporadic Council writing and rare bar brawls", () => {
        const A = setup.SceneAudio;
        const previousAudio = context.Audio;
        const oldTimer = context.setTimeout;
        const oldClear = context.clearTimeout;
        const oldAmbience = context.settings.soupirAmbienceVolume;
        const oldMusic = context.settings.soupirMusicVolume;
        let nextTimerId = 1;
        const timers = new Map();
        class TestAudio {
            constructor(src) { this.src = src; this.paused = true; this.ended = false; this.currentTime = 0; this.listeners = {}; }
            addEventListener(name, fn) { this.listeners[name] = fn; }
            play() { this.paused = false; this.ended = false; return Promise.resolve(); }
            pause() { this.paused = true; }
            end() { this.paused = true; this.ended = true; this.listeners.ended?.(); }
        }
        const trigger = id => {
            assert(timers.has(id), `Missing expected timer ${id}`);
            const fn = timers.get(id);
            timers.delete(id);
            fn();
        };
        try {
            context.Audio = TestAudio;
            context.setTimeout = fn => { const id = nextTimerId++; timers.set(id, fn); return id; };
            context.clearTimeout = id => { timers.delete(id); };
            context.settings.soupirAmbienceVolume = "normal";
            context.settings.soupirMusicVolume = "off";
            A._tracks = {};
            A._unlocked = true;
            A._pausedForVisibility = false;
            A._writingCount = 0;
            A._barBrawlCount = 0;
            A._writingTimer = A._barBrawlTimer = null;
            A._writingPlaying = A._barBrawlPlaying = false;
            A._barBrawlVisitSpent = false;
            reset({ bastionMapSeen: true });
            for (const [passage, key] of [
                ["BastionCommunalRestaurant", "refectory"], ["BastionLowerRestaurant", "lowerRestaurantLunch"],
                ["BastionWarehouses", "warehouses"]
            ]) {
                State.passage = passage;
                A.sync();
                assert.equal(A._tracks[key].paused, false);
            }
            State.passage = "BastionLowerBar";
            A.sync();
            assert.equal(A._tracks.lowerBar.paused, false);
            const fightTimer = A._barBrawlTimer;
            assert(fightTimer !== null && timers.has(fightTimer));
            assert.equal(A._tracks.barBrawl, undefined, "A fight does not play immediately on entering");
            trigger(fightTimer);
            assert.equal(A._tracks.barBrawl.loop, false);
            assert.equal(A._tracks.barBrawl.paused, false, "The recording is a one-shot after a delay");
            assert.equal(A._barBrawlTimer, null, "A visit never automatically repeats the fight");
            A._tracks.barBrawl.end();
            assert.equal(A._barBrawlPlaying, false);
            State.passage = "BastionLowerDistrict";
            A.sync();
            assert.equal(A._tracks.lowerBar.paused, true);
            assert.equal(A._tracks.barBrawl.paused, true);
            assert.equal(A._barBrawlVisitSpent, false);
            State.passage = "CouncilRegistersOffice";
            A.sync();
            const originalPicker = A.pickAmbientSpot;
            A.pickAmbientSpot = () => "writing"; // test this recorder without relying on audio randomness
            const writingTimer = A._spotTimer;
            assert(writingTimer !== null && timers.has(writingTimer));
            assert.equal(A._tracks.writing, undefined);
            trigger(writingTimer);
            assert.equal(A._tracks.writing.loop, false);
            assert.equal(A._tracks.writing.paused, false);
            A._tracks.writing.end();
            assert(A._spotTimer !== null, "A later shared office gesture can be scheduled");
            State.passage = "BastionHome";
            A.sync();
            assert.equal(A._tracks.writing.paused, true);
            assert.equal(A._spotScene, "BastionHome");
            A.pickAmbientSpot = originalPicker;
            assert.equal(A._tracks.refectory.paused, true);
            assert.equal(A.districtForScene(), null, "Home is intentionally quiet apart from the Hum");
            State.passage = "BastionUpperDistrict";
            A.sync();
            assert.equal(A.districtForScene(), null, "Upper streets have no fabricated soundscape");
            context.settings.soupirAmbienceVolume = "off";
            State.passage = "BastionLowerBar";
            A.sync();
            assert.equal(A._barBrawlTimer, null, "Muted sounds do not schedule bar effects");
        } finally {
            A.cancelWriting();
            A.cancelBarBrawl();
            A.cancelCough();
            A._tracks = {};
            A._unlocked = false;
            context.Audio = previousAudio;
            context.setTimeout = oldTimer;
            context.clearTimeout = oldClear;
            context.settings.soupirAmbienceVolume = oldAmbience;
            context.settings.soupirMusicVolume = oldMusic;
            reset();
        }
    });

    testAt(367, "audio: infirmary cough is a one-shot and follows ambience and visibility", () => {
        const A = setup.SceneAudio;
        const prevAudio = context.Audio;
        const oldAmbience = context.settings.soupirAmbienceVolume;
        class TestAudio {
            constructor(src) { this.src = src; this.paused = true; this.ended = false; this.currentTime = 0; }
            addEventListener() {}
            play() { this.paused = false; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = TestAudio;
            A._tracks = {};
            A._unlocked = true;
            A._pausedForVisibility = false;
            context.settings.soupirAmbienceVolume = "low";
            reset({ bastionMapSeen: true });
            State.passage = "BastionInfirmaryArrival";
            A.sync();
            assert.equal(A._tracks.infirmary, undefined, "No fake infirmary drone may play");
            assert(A._spotTimer !== null, "Entering the infirmary schedules a gesture, including a cough");
            A.cancelAmbientSpot();
            const cough = A.createTrack("cough");
            const cough2 = A.createTrack("cough2");
            assert.equal(cough.loop, false, "The first cough is a one-shot");
            assert.equal(cough2.loop, false, "The alternate cough is a one-shot");
            assert.equal(cough.src, "assets/audio/field-cough.ogg");
            assert.equal(cough2.src, "assets/audio/field-cough-2.ogg");
            assert(A.isInfirmaryScene());
            for (const passage of ["InfirmaryQueueScene", "InfirmaryFinished", "BastionSurvivalRecovery"]) {
                State.passage = passage;
                assert(A.isInfirmaryScene(), `Coughs still apply during ${passage}`);
                A.sync();
                assert(A._spotTimer !== null, "The infirmary spot timer must remain active");
            }
            State.passage = "BastionCouncilHouse";
            A.sync();
            assert.equal(A._coughTimer, null, "No independent cough timers may survive outside the infirmary");
            assert.equal(A._spotScene, "BastionCouncilHouse");
            assert.equal(A._tracks.council, undefined, "No false Council soundscape may play");
            context.settings.soupirAmbienceVolume = "off";
            State.passage = "BastionInfirmaryArrival";
            A.sync();
            assert.equal(A._spotTimer, null, "Muted ambience must never schedule coughs");
        } finally {
            A.cancelCough();
            context.Audio = prevAudio;
            context.settings.soupirAmbienceVolume = oldAmbience;
            A._tracks = {};
            A._unlocked = false;
            reset();
        }
    });

    testAt(367.5, "audio: two genuine coughs use one scene scheduler and stop outside infirmary", () => {
        const A = setup.SceneAudio;
        const p = { Audio:context.Audio, setTimeout:context.setTimeout, clearTimeout:context.clearTimeout,
            amb:context.settings.soupirAmbienceVolume, picker:A.pickAmbientSpot };
        const callbacks = new Map(); let nextId = 1; let count = 0;
        class TimedAudio {
            constructor(src) { this.src=src;this.paused=true;this.ended=false;this.currentTime=0;this.listeners={}; }
            addEventListener(k,fn){this.listeners[k]=fn;}
            play(){this.paused=false;this.ended=false;return Promise.resolve();}
            pause(){this.paused=true;}
            end(){this.paused=true;this.ended=true;this.listeners.ended?.();}
        }
        const trigger=id=>{assert(callbacks.has(id),'Expected scene cue timer');const f=callbacks.get(id);callbacks.delete(id);f();};
        try {
            context.Audio=TimedAudio;
            context.setTimeout=fn=>{const id=nextId++;callbacks.set(id,fn);return id;};
            context.clearTimeout=id=>callbacks.delete(id);
            A.pickAmbientSpot=()=>++count===1?'cough':'cough2';
            A.cancelAmbientSpot();A._spotScene=null;A._tracks={};A._unlocked=true;A._pausedForVisibility=false;
            context.settings.soupirAmbienceVolume='normal';reset({bastionMapSeen:true});
            State.passage='BastionInfirmaryArrival';A.sync();
            trigger(A._spotTimer);
            assert.equal(A._spotKey,'cough');assert.equal(A._tracks.cough.loop,false);
            A._tracks.cough.end();
            trigger(A._spotTimer);
            assert.equal(A._spotKey,'cough2');assert.equal(A._tracks.cough2.loop,false);
            State.passage='BastionCentralSquare';A.sync();
            assert.equal(A._spotKey,null);assert.equal(A._spotTimer,null);
            assert(A._tracks.cough.paused && A._tracks.cough2.paused);
            assert.equal(A._coughTimer,null,'Independent cough timer must remain disabled');
        } finally {
            A.cancelAmbientSpot();A._spotScene=null;A._tracks={};A._unlocked=false;
            A.pickAmbientSpot=p.picker;
            context.Audio=p.Audio;context.setTimeout=p.setTimeout;context.clearTimeout=p.clearTimeout;
            context.settings.soupirAmbienceVolume=p.amb;reset();
        }
    });

    testAt(368, "audio: distinct title score and nonlooping cinematic interludes", () => {
        const A = setup.SceneAudio;
        const prevAudio = context.Audio;
        const prevMusic = context.settings.soupirMusicVolume;
        class TestAudio {
            constructor(src) { this.src = src; this.paused = true; this.ended = false; }
            addEventListener() {}
            play() { this.paused = false; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = TestAudio;
            A._tracks = {};
            A._unlocked = true;
            A._pausedForVisibility = false;
            context.settings.soupirMusicVolume = "normal";
            reset({ bastionMapSeen: false });
            State.passage = "Intro";
            A.sync();
            assert.equal(A._tracks.intro.paused, false);
            assert.equal(A._tracks.intro.src, "assets/audio/music-title.ogg");
            assert.equal(A._tracks.intro.loop, true);
            State.passage = "BastionFirstEntry";
            setup.WorldState.setMapSeen(true);
            A.resetInterlude();
            A.sync();
            assert.equal(A._tracks.intro.paused, true);
            const now = setup.WorldState.absoluteMinute();
            A._nextInterludeMinute = now;
            const interlude = A.musicForScene();
            assert(A.INTERLUDE_KEYS.includes(interlude), "A licensed one-shot piece is selected when due");
            A.sync();
            assert.equal(A._tracks[interlude].loop, false, "Interludes must not loop continuously");
            assert.equal(A._tracks[interlude].paused, false);
            assert.deepEqual(Array.from(A.INTERLUDE_KEYS), ["piano", "emptyCity", "insistent", "bleedingOut"]);
            State.passage = "BastionBurnerFall";
            assert.equal(A.musicForScene(), "shadows");
            State.passage = "AssemblyRootCell";
            assert.equal(A.musicForScene(), "cavern");
            context.settings.soupirMusicVolume = "off";
            A.sync();
            assert.equal(A._tracks.intro.paused, true);
        } finally {
            A.cancelCough();
            A.resetInterlude();
            A._tracks = {};
            A._unlocked = false;
            context.Audio = prevAudio;
            context.settings.soupirMusicVolume = prevMusic;
            reset();
        }
    });

    testAt(368.5, "audio: incidental music cools down and never consumes gameplay RNG", () => {
        const A = setup.SceneAudio;
        const previousAudio = context.Audio;
        const previousMusic = context.settings.soupirMusicVolume;
        class Track {
            constructor(src) { this.src = src; this.paused = true; this.ended = false; this.events = {}; }
            addEventListener(event, callback) { this.events[event] = callback; }
            play() { this.paused = false; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = Track;
            A._tracks = {};
            A._unlocked = true;
            A._pausedForVisibility = false;
            context.settings.soupirMusicVolume = "normal";
            A.resetInterlude();
            reset({ bastionMapSeen: true });
            State.passage = "BastionCentralSquare";
            const firstMinute = setup.WorldState.absoluteMinute();
            const beforeRng = JSON.stringify(setup.WorldState.get("rngState"));
            assert.equal(A.musicForScene(), null, "No soundtrack starts on entering the world");
            assert(A._nextInterludeMinute > firstMinute);
            A.sync();
            assert.equal(A._interludeKey, null);
            setup.WorldState.advanceClock(250);
            A.sync();
            const first = A._interludeKey;
            assert(A.INTERLUDE_KEYS.includes(first));
            assert.equal(A._tracks[first].paused, false);
            assert.equal(A._tracks[first].loop, false);
            A._tracks[first].ended = true;
            A._tracks[first].pause();
            A._tracks[first].events.ended();
            assert.equal(A._interludeKey, null);
            const next = A._nextInterludeMinute;
            assert(next > setup.WorldState.absoluteMinute(), "Finished scores are not instantly replaced");
            A.sync();
            assert.equal(A._interludeKey, null);
            assert.equal(JSON.stringify(setup.WorldState.get("rngState")), beforeRng);
            A._interludeSerial = 0;
            assert.equal(A.pickInterlude("BastionBurnerTribute", firstMinute), "insistent");
            assert.equal(A.pickInterlude("BastionCouncilInvestigations", firstMinute), "piano");
            assert.equal(A.pickInterlude("BastionLowerDistrict", firstMinute), "emptyCity");
            assert.equal(A.pickInterlude("BastionFuneral", firstMinute), "bleedingOut");
            A._interludeSerial = 3;
            assert.equal(A.pickInterlude("BastionCentralSquare", firstMinute - Math.floor(firstMinute % 1440)), "bleedingOut");
            for (const name of ["music-intervention.ogg", "music-decoherence.ogg", "music-balefire.ogg"]) {
                assert(!fs.existsSync(path.join(SRC, "assets/audio", name)), `${name} should be removed, not silently shipped`);
            }
            context.settings.soupirMusicVolume = "off";
            A.sync();
            assert.equal(A._interludeKey, null);
            assert.equal(A._tracks[first].paused, true);
        } finally {
            A.cancelCough();
            A.resetInterlude();
            A._tracks = {};
            A._unlocked = false;
            A._pausedForVisibility = false;
            context.settings.soupirMusicVolume = previousMusic;
            context.Audio = previousAudio;
            reset();
        }
    });

    testAt(369, "audio: intro theme plays without a button and respects autoplay restrictions", async () => {
        const passage = fs.readFileSync(path.join(PASSAGES, "10-prologue/00-intro.twee"), "utf8");
        const css = fs.readFileSync(path.join(STYLES, "00-core/80-audio-credits.css"), "utf8");
        assert(!passage.includes("intro-sound-action"), "The title should have no music button");
        assert(!passage.includes("listenIntro"), "The intro should not require a manual music action");
        assert(!css.includes("intro-sound-action"), "Remove styles for the retired button");
        const A = setup.SceneAudio;
        const previousAudio = context.Audio;
        const previousMusic = context.settings.soupirMusicVolume;
        let browserBlocksAutoplay = true;
        class TitleAudio {
            constructor(src) { this.src = src; this.paused = true; this.playCount = 0; }
            addEventListener() {}
            play() {
                this.playCount += 1;
                if (browserBlocksAutoplay) return Promise.reject(new Error("NotAllowedError"));
                this.paused = false;
                return Promise.resolve();
            }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = TitleAudio;
            A._tracks = {};
            A._unlocked = false;
            A._pausedForVisibility = false;
            reset();
            State.passage = "Intro";
            context.settings.soupirMusicVolume = "off";
            A.tryTitleAutoplay();
            assert.equal(A._tracks.intro, undefined, "A disabled music setting forbids autoplay");
            context.settings.soupirMusicVolume = "normal";
            A.tryTitleAutoplay();
            await Promise.resolve();
            assert.equal(A._unlocked, false, "A browser rejection does not unlock sound");
            assert.equal(A._tracks.intro.paused, true, "No audio plays before permission");
            browserBlocksAutoplay = false;
            A.unlockFromUserGesture();
            assert.equal(A._tracks.intro.paused, false, "The first interaction starts title music");
            A._tracks = {};
            A._unlocked = false;
            A.tryTitleAutoplay();
            await Promise.resolve();
            assert.equal(A._unlocked, true, "Permitted autoplay unlocks the title theme automatically");
            assert.equal(A._tracks.intro.paused, false);
            A._tracks = {};
            A._unlocked = false;
            State.passage = "Start";
            A.tryTitleAutoplay();
            assert.equal(A._tracks.intro, undefined, "No title music outside the title screen");
        } finally {
            A._tracks = {};
            A._unlocked = false;
            A._pausedForVisibility = false;
            context.Audio = previousAudio;
            context.settings.soupirMusicVolume = previousMusic;
            reset();
        }
    });

}
