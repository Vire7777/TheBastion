export function registerCareersRecruitmentTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;

    testAt(60, "central-square registered shifts block additional work on the same calendar day", () => {
        reset({
            day: 3, hour: 12, minute: 0, locationId: 4, location: "centralSquare",
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
        });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        const state = setup.CentralSquare.ensure();
        state.marketCareer.grade = 0;
        state.marketCareer.lastWorkedDay = 3;
        state.activeCareer = "market";
        state.lastCareer = "market";
        setup.CentralSquare.syncEmployment(state);

        const flatten = node => [node, ...((node && node.children) || []).flatMap(flatten)];
        const panelAtNoon = context.document.createElement("div");
        setup.CentralSquare.renderPanel(panelAtNoon);
        const workAtNoon = flatten(panelAtNoon)
            .filter(node => node.tagName === "BUTTON")
            .find(node => node.textContent === setup.t("central.action.workNow"));
        assert(workAtNoon, "The career work button should be rendered");
        assert.equal(workAtNoon.disabled, true, "A completed registered shift must block further paid career work that day");

        state.marketCareer.lastWorkedDay = 2;
        const panelAvailable = context.document.createElement("div");
        setup.CentralSquare.renderPanel(panelAvailable);
        const workAvailable = flatten(panelAvailable).filter(node => node.tagName === "BUTTON")
            .find(node => node.textContent === setup.t("central.action.workNow"));
        assert(workAvailable);
        assert.equal(workAvailable.disabled, false, "A worker who has not worked today may start a shift");

        setup.WorldState.setClock(3, 13, 1);
        const panelTooLate = context.document.createElement("div");
        setup.CentralSquare.renderPanel(panelTooLate);
        const workTooLate = flatten(panelTooLate)
            .filter(node => node.tagName === "BUTTON")
            .find(node => node.textContent === setup.t("central.action.workNow"));
        assert(workTooLate);
        assert.equal(workTooLate.disabled, true, "A shift must be disabled when it would finish after closing");
    });
    testAt(61, "district work-hour windows remain enforced independently of the daily career limit", () => {
        const base = {
            day: 3, hour: 12, minute: 0,
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
        };

        const cases = [
            ["workshops", 8, () => setup.Workshops.canFit(setup.Workshops.FORGE_GRADES[0].duration), 17, 0, 17, 1],
            ["insect works", 5, () => setup.InsectWorks.canFitShift(setup.InsectWorks.CAREER_GRADES[0].duration), 17, 0, 17, 1],
            ["mycelium works", 6, () => setup.MyceliumWorks.canFit(setup.MyceliumWorks.PRESS_GRADES[0].duration), 17, 0, 17, 1],
            ["warehouses", 7, () => setup.Warehouses.canFit(setup.Warehouses.HANDLING_GRADES[0].duration), 17, 0, 17, 1],
            ["communal restaurant", 9, () => setup.CommunalRestaurant.canFit(setup.CommunalRestaurant.KITCHEN_GRADES[0].duration), 15, 30, 15, 31],
            ["infirmary", 3, () => setup.InfirmaryDistrict.canFit(setup.InfirmaryDistrict.CARE_GRADES[0].duration), 17, 0, 17, 1]
        ];

        for (const [name, locationId, canFit, lastValidHour, lastValidMinute, invalidHour, invalidMinute] of cases) {
            reset(Object.assign({}, base, { locationId }));
            setup.NPC.ensurePopulation();
            assert.equal(canFit(), true, `${name} should allow another shift at noon`);
            setup.WorldState.setClock(3, lastValidHour, lastValidMinute);
            assert.equal(canFit(), true, `${name} should allow a shift ending exactly at closing`);
            setup.WorldState.setClock(3, invalidHour, invalidMinute);
            assert.equal(canFit(), false, `${name} should block a shift ending after closing`);
        }

        reset(Object.assign({}, base, { locationId: 1 }));
        const barracks = setup.EntranceBarracks.ensure();
        barracks.career.grade = 0;
        barracks.career.lastWorkedDay = 3;
        setup.WorldState.setClock(3, 15, 0);
        assert.equal(setup.EntranceBarracks.shiftAvailable(), true, "barracks should ignore the previous shift when another full shift fits");
        setup.WorldState.setClock(3, 15, 1);
        assert.equal(setup.EntranceBarracks.shiftAvailable(), false, "barracks should block a shift that would end after the gate work window");
    });
    testAt(62, "all paid registered careers share the daily-shift guard and disable their work controls", () => {
        const careers = [
            ["45-central-square/40-central-square-career.js", "45-central-square/60-central-square-interface.js"],
            ["46-workshops/40-workshops-career.js", "46-workshops/60-workshops-interface.js"],
            ["47-insect-works/40-insect-works-career.js", "47-insect-works/60-insect-works-interface.js"],
            ["48-mycelium-works/40-mycelium-works-career.js", "48-mycelium-works/60-mycelium-works-interface.js"],
            ["49-communal-restaurant/40-communal-restaurant-career.js", "49-communal-restaurant/60-communal-restaurant-interface.js"],
            ["49-warehouses/40-warehouses-career.js", "49-warehouses/60-warehouses-interface.js"],
            ["70-infirmary/40-infirmary-career.js", "70-infirmary/60-infirmary-interface.js"],
            ["86-entrance-barracks/40-entrance-barracks-career.js", "86-entrance-barracks/60-entrance-barracks-interface.js"]
        ];
        for (const [engine, ui] of careers) {
            const careerSource = fs.readFileSync(path.join(JAVASCRIPT, engine), "utf8");
            const uiSource = fs.readFileSync(path.join(JAVASCRIPT, ui), "utf8");
            assert(careerSource.includes("setup.Careers.blockRepeatedWork("), `${engine} has no direct-call guard`);
            assert(careerSource.includes("setup.Careers.markWorkToday("), `${engine} does not register worked day`);
            assert(uiSource.includes("setup.Careers.canWorkToday("), `${ui} leaves repeat work button enabled`);
        }
    });
    testAt(63, "workshop temporary jobs are discovered by observation and reset after closing", () => {
        reset({
            day: 3, hour: 10, minute: 0, locationId: 8, location: "workshops",
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
        });
        setup.NPC.ensurePopulation();
        const state = setup.Workshops.ensure();
        const discovery = state.smallJobDiscovery;
        assert(discovery.pool.length >= 1 && discovery.pool.length <= 3, "The workshops must contain one to three daily jobs");
        assert.deepEqual(Array.from(discovery.discovered), []);

        const flatten = node => [node, ...((node && node.children) || []).flatMap(flatten)];
        const hiddenPanel = context.document.createElement("div");
        setup.Workshops.renderPanel(hiddenPanel);
        const hiddenButton = flatten(hiddenPanel)
            .filter(node => node.tagName === "BUTTON")
            .find(node => node.textContent === setup.t("workshops.action.smallJobs"));
        assert(hiddenButton, "The temporary-work button should be rendered");
        assert.equal(hiddenButton.disabled, true, "Temporary work must remain locked before observation reveals a job");

        const firstJob = discovery.pool[0];
        assert.equal(setup.Workshops.discoverSmallJob(firstJob, "forge"), true);
        const revealedPanel = context.document.createElement("div");
        setup.Workshops.renderPanel(revealedPanel);
        const revealedButton = flatten(revealedPanel)
            .filter(node => node.tagName === "BUTTON")
            .find(node => node.textContent === setup.t("workshops.action.smallJobs"));
        assert.equal(revealedButton.disabled, false, "The button must unlock after a job is discovered");
        assert(setup.Workshops.availableDiscoveredSmallJobs().includes(firstJob));

        setup.WorldState.setClock(3, 22, 0);
        setup.Workshops.ensure();
        assert.deepEqual(Array.from(state.smallJobDiscovery.pool), [], "Workshop jobs must be cleared at closing");
        assert.deepEqual(Array.from(state.smallJobDiscovery.discovered), []);

        setup.WorldState.setClock(4, 6, 0);
        setup.Workshops.ensure();
        assert(state.smallJobDiscovery.pool.length >= 1 && state.smallJobDiscovery.pool.length <= 3, "A new daily pool must be generated the next day");
        assert.deepEqual(Array.from(state.smallJobDiscovery.discovered), []);
    });
    testAt(64, "central-square work is hidden until gossip or observation reveals it", () => {
        reset({
            day: 3, hour: 10, minute: 0, locationId: 4, location: "centralSquare",
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
        });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        const state = setup.CentralSquare.ensure();
        const discovery = state.employmentDiscovery;
        assert(discovery.smallJobPool.length >= 0 && discovery.smallJobPool.length <= 3);
        assert.deepEqual(Array.from(discovery.discoveredSmallJobs), []);

        const flatten = node => [node, ...((node && node.children) || []).flatMap(flatten)];
        const firstPanel = context.document.createElement("div");
        setup.CentralSquare.renderPanel(firstPanel);
        const firstLabels = flatten(firstPanel).filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        assert.equal(typeof setup.CentralSquare.openNoticeBoard, "undefined");
        assert(!firstLabels.includes(setup.t("central.action.applyMarket")));
        assert(!firstLabels.includes(setup.t("central.action.registerCourier")));

        discovery.smallJobPool = ["clean"];
        assert.equal(setup.CentralSquare.discoverSmallJob("clean", "observation"), true);
        const secondPanel = context.document.createElement("div");
        setup.CentralSquare.renderPanel(secondPanel);
        const secondNodes = flatten(secondPanel);
        const secondLabels = secondNodes.filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        const secondHeadings = secondNodes.filter(node => node.tagName === "H3").map(node => node.textContent);
        assert(secondHeadings.includes(setup.t("central.work.smallJobs.heading")));
        assert(secondLabels.includes(setup.CentralSquare.smallJobOfferLabel("clean")));
        assert(setup.CentralSquare.smallJobOfferLabel("clean").includes("2"));
        assert(!secondLabels.some(label => String(label).startsWith(setup.t("central.recruitment.offerHelp"))));

        setup.WorldState.setClock(3, 18, 0);
        setup.CentralSquare.ensure();
        assert.deepEqual(Array.from(setup.CentralSquare.availableDiscoveredSmallJobs()), []);
        assert.deepEqual(Array.from(setup.CentralSquare.ensure().employmentDiscovery.discoveredSmallJobs), []);
        const closedPanel = context.document.createElement("div");
        setup.CentralSquare.renderPanel(closedPanel);
        const closedNodes = flatten(closedPanel);
        assert(!closedNodes.filter(node => node.tagName === "H3").map(node => node.textContent)
            .includes(setup.t("central.work.smallJobs.heading")));
        assert(!closedNodes.filter(node => node.tagName === "BUTTON").map(node => node.textContent)
            .includes(setup.CentralSquare.smallJobOfferLabel("clean")));

        setup.WorldState.setClock(4, 10, 0);
        const nextDayDiscovery = setup.CentralSquare.ensure().employmentDiscovery;
        assert.equal(nextDayDiscovery.day, 4);
        assert(nextDayDiscovery.smallJobPool.length >= 0 && nextDayDiscovery.smallJobPool.length <= 3);
        assert.deepEqual(Array.from(nextDayDiscovery.discoveredSmallJobs), []);
    });
    testAt(65, "central-square observed career leads are clearly separated from casual jobs", () => {
        reset({
            day: 3, hour: 10, minute: 0, locationId: 4, location: "centralSquare",
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
        });
        setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        const employer = setup.CentralSquare.marketSupervisor();
        assert(employer);
        employer.state.currentLocation = 4;
        assert.equal(setup.CentralSquare.discoverCareerLead("market", "observation"), true);

        const flatten = node => [node, ...((node && node.children) || []).flatMap(flatten)];
        const panel = context.document.createElement("div");
        setup.CentralSquare.renderPanel(panel);
        const nodes = flatten(panel);
        const headings = nodes.filter(node => node.tagName === "H3").map(node => node.textContent);
        const labels = nodes.filter(node => node.tagName === "BUTTON").map(node => node.textContent);
        assert(headings.includes(setup.t("central.work.regularOpportunity.heading")));
        assert(!headings.includes(setup.t("central.work.smallJobs.heading")));
        assert(labels.includes(setup.t("central.recruitment.offerHelp")));
        assert(!labels.some(label => String(label).includes(setup.NPC.displayName(employer))));

        /* Regression v0.1.13: being in district 4 is not enough when the employer
           is inside a private or nested venue. The work button must stay visible
           but disabled, matching the conversation modal's visibility rule. */
        employer.state.currentVenue = "privateBackRoom";
        const hiddenPanel = context.document.createElement("div");
        setup.CentralSquare.renderPanel(hiddenPanel);
        const hiddenButtons = flatten(hiddenPanel).filter(node => node.tagName === "BUTTON");
        const offerButton = hiddenButtons.find(node => node.textContent === setup.t("central.recruitment.offerHelp"));
        assert(offerButton);
        assert.equal(offerButton.disabled, true);
        assert.equal(offerButton.title, setup.t("central.recruitment.personAbsent"));
    });
    testAt(66, "central-square recruitment reuses the global interaction resolver and only adds urgency and relevant past", () => {
        reset({
            day: 4, hour: 10, minute: 0, locationId: 4, location: "centralSquare",
            infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: [],
            character: {
                ...setup.CharacterCreation.newCharacter(),
                occupation: "fence",
                background: "underclass",
                publicBackground: "underclass",
                creationComplete: true
            }
        });
        const population = setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        const employer = setup.CentralSquare.marketSupervisor();
        const asker = population.find(person => person.alive && person.id !== employer.id);
        assert(employer && asker);
        employer.state.currentLocation = 4;
        asker.state.currentLocation = 4;

        assert.equal(setup.CentralSquare.discoverCareerLead("market", "rumour"), true);
        const lead = setup.CentralSquare.careerLead("market");
        lead.urgency = 5;
        assert.equal(setup.NPC.isFullNameKnown(employer), false);
        assert(setup.CentralSquare.recruitmentConversationActions(asker).some(action => action.id === "ask:market"));

        /* Regression v0.1.10: the rumour may be heard shortly before closing.
           Career information must remain askable after 18:00 even though the
           day's casual jobs have expired. */
        setup.WorldState.setClock(4, 18, 15);
        assert.equal(setup.CentralSquare.marketIsOpen(), false);
        assert(setup.CentralSquare.recruitmentConversationActions(asker).some(action => action.id === "ask:market"));

        const originalDisposition = setup.NPC.conversationDisposition;
        try {
            setup.NPC.conversationDisposition = () => 0;
            setup.CentralSquare.resolveRecruitmentConversation(asker, "ask:market");
        } finally {
            setup.NPC.conversationDisposition = originalDisposition;
        }
        assert.equal(lead.identified, true);
        assert.equal(setup.NPC.isFullNameKnown(employer), true);
        assert(setup.CentralSquare.recruitmentConversationActions(employer).some(action => action.id === "request:market"));

        const originalResolve = setup.InteractionResolution.resolve;
        let captured = null;
        try {
            setup.InteractionResolution.resolve = (_person, options) => {
                captured = options;
                return { outcome: "exceptional", success: true };
            };
            setup.CentralSquare.beginJobApplication("market", employer);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
        assert(captured);
        assert.equal(captured.context, "work");
        assert.equal(captured.baseModifier, 15, "Urgency 5, matched former trade 8 and relevant background 2 should be added");
        for (const duplicated of ["localReputation", "districtReputation", "appearance", "condition", "personality", "relation"]) {
            assert.equal(captured[duplicated], undefined, `Global interaction factor was duplicated: ${duplicated}`);
        }
        assert.equal(setup.CentralSquare.activeCareerType(), "market");
    });
    testAt(67, "central-square permanent job leads survive daily casual-work renewal and can be identified through any present person", () => {
        const prepare = () => {
            reset({
                day: 6, hour: 17, minute: 45, locationId: 4, location: "centralSquare",
                infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
                playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: []
            });
            const population = setup.NPC.ensurePopulation();
            setup.NPC.updateAllLocations();
            const marketEmployer = setup.CentralSquare.marketSupervisor();
            const courierEmployer = setup.CentralSquare.courierSupervisor();
            const stranger = population.find(person => person.alive
                && person.id !== marketEmployer.id
                && person.id !== courierEmployer.id);
            marketEmployer.state.currentLocation = 4;
            courierEmployer.state.currentLocation = 4;
            stranger.state.currentLocation = 4;
            assert.equal(setup.CentralSquare.discoverCareerLead("market", "rumour"), true);
            assert.equal(setup.CentralSquare.discoverCareerLead("courier", "rumour"), true);
            return { marketEmployer, courierEmployer, stranger };
        };

        let { marketEmployer, courierEmployer, stranger } = prepare();
        const marketLead = setup.CentralSquare.careerLead("market");
        const courierLead = setup.CentralSquare.careerLead("courier");
        const marketEmployerId = marketLead.employerId;
        const courierEmployerId = courierLead.employerId;
        const marketUrgency = marketLead.urgency;
        const courierUrgency = courierLead.urgency;
        const discovery = setup.CentralSquare.employmentDiscovery();
        discovery.smallJobPool = ["clean"];
        discovery.discoveredSmallJobs = ["clean"];
        discovery.smallJobSources = { clean: "rumour" };

        setup.WorldState.setClock(6, 18, 15);
        setup.CentralSquare.ensure();
        assert.deepEqual(Array.from(setup.CentralSquare.availableDiscoveredSmallJobs()), []);
        assert.deepEqual(Array.from(discovery.discoveredSmallJobs), []);
        assert.equal(marketLead.discovered, true);
        assert.equal(courierLead.discovered, true);
        assert.equal(marketLead.employerId, marketEmployerId);
        assert.equal(courierLead.employerId, courierEmployerId);

        setup.WorldState.setClock(7, 10, 0);
        setup.CentralSquare.ensure();
        assert.equal(marketLead.discovered, true);
        assert.equal(courierLead.discovered, true);
        assert.equal(marketLead.employerId, marketEmployerId);
        assert.equal(courierLead.employerId, courierEmployerId);
        assert.equal(marketLead.urgency, marketUrgency);
        assert.equal(courierLead.urgency, courierUrgency);
        assert.deepEqual(Array.from(discovery.discoveredSmallJobs), []);

        /* A rumour may be checked with any person on the square, including the
           employer before the player realizes who they are. */
        assert(setup.CentralSquare.recruitmentConversationActions(stranger).some(action => action.id === "ask:market"));
        assert(setup.CentralSquare.recruitmentConversationActions(marketEmployer).some(action => action.id === "ask:market"));

        const originalDisposition = setup.NPC.conversationDisposition;
        try {
            setup.NPC.conversationDisposition = () => 0;
            const result = setup.CentralSquare.resolveRecruitmentConversation(marketEmployer, "ask:market");
            assert.equal(result.text, setup.t("central.recruitment.employerSelfLocated", {
                name: setup.CentralSquare.fullName(marketEmployer)
            }));
        } finally {
            setup.NPC.conversationDisposition = originalDisposition;
        }
        assert.equal(marketLead.identified, true);
        assert.equal(setup.NPC.isFullNameKnown(marketEmployer), true);

        ({ marketEmployer, courierEmployer, stranger } = prepare());
        const secondLead = setup.CentralSquare.careerLead("market");
        marketEmployer.state.currentLocation = 3;
        const originalDispositionAgain = setup.NPC.conversationDisposition;
        try {
            setup.NPC.conversationDisposition = () => 0;
            setup.CentralSquare.resolveRecruitmentConversation(stranger, "ask:market");
        } finally {
            setup.NPC.conversationDisposition = originalDispositionAgain;
        }
        assert.equal(secondLead.identified, false, "An absent employer must not be identified");
    });
    testAt(68, "central-square employers can accept, doubt or refuse a discovered application", () => {
        const prepare = () => {
            reset({
                day: 5, hour: 10, minute: 0, locationId: 4, location: "centralSquare",
                infirmaryAssessmentComplete: true, housing: "assigned", bastionStatus: "resident",
                playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: [],
                character: {
                    ...setup.CharacterCreation.newCharacter(),
                    occupation: "smuggler",
                    background: "beyondWalls",
                    publicBackground: "beyondWalls",
                    creationComplete: true
                }
            });
            setup.NPC.ensurePopulation();
            setup.NPC.updateAllLocations();
            const employer = setup.CentralSquare.courierSupervisor();
            employer.state.currentLocation = 4;
            setup.CentralSquare.discoverCareerLead("courier", "observation");
            return employer;
        };

        let employer = prepare();
        let originalResolve = setup.InteractionResolution.resolve;
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: "partial", success: false });
            setup.CentralSquare.beginJobApplication("courier", employer);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
        assert.equal(setup.CentralSquare.careerLead("courier").applicationStage, "doubt");
        const followups = setup.CentralSquare.recruitmentConversationActions(employer).map(action => action.id);
        assert(followups.includes("answer:courier:persuade"));
        assert(followups.includes("answer:courier:past"));
        assert(followups.includes("answer:courier:trial"));

        originalResolve = setup.InteractionResolution.resolve;
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true });
            setup.CentralSquare.answerRecruitmentDoubt("courier", employer, "past");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
        assert.equal(setup.CentralSquare.activeCareerType(), "courier");

        employer = prepare();
        originalResolve = setup.InteractionResolution.resolve;
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: "failure", success: false });
            setup.CentralSquare.beginJobApplication("courier", employer);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
        assert.equal(setup.CentralSquare.careerLead("courier").applicationStage, "refused");
        assert.equal(setup.CentralSquare.careerLead("courier").refusalDay, 5);
    });
    testAt(91, "infirmary recruitment notices relevant former medical experience after casual work", () => {
        const careerText = fs.readFileSync(path.join(JAVASCRIPT, "70-infirmary/40-infirmary-career.js"), "utf8");
        const interfaceText = fs.readFileSync(path.join(JAVASCRIPT, "70-infirmary/60-infirmary-interface.js"), "utf8");
        assert(careerText.includes("25 + pastBonus * 4"));
        assert(careerText.includes("formerOccupationRecruitmentBonus(`infirmary:${type}`)"));
        assert(!interfaceText.includes("openApplication(\"care\")"));
        assert(!interfaceText.includes("openApplication(\"pharmacy\")"));

        reset({
            day: 2, hour: 10, minute: 0, employment: "none", infirmaryAssessmentComplete: true, hasSeenMap: true,
            character: { ...setup.CharacterCreation.newCharacter(), occupation: "medic", creationComplete: true }
        });
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("infirmary:care"), 12);
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("infirmary:pharmacy"), 9);
        const state = setup.InfirmaryDistrict.defaultState();
        State.variables.infirmaryDistrict = state;
        state.pendingRecruitment = { type: "care", recruiterId: null, jobId: "movePatient", day: 2 };
        assert.equal(setup.InfirmaryDistrict.acceptRecruitment("care"), true);
        assert.equal(setup.InfirmaryDistrict.ensure().careCareer.grade, 0);
        assert.equal(setup.InfirmaryDistrict.ensure().activeCareer, "care");
    });
    testAt(92, "warehouse recruitment requires a supervised trust trial before employment", () => {
        reset({ day: 3, hour: 8, minute: 0, locationId: 7, employment: "none", infirmaryAssessmentComplete: true });
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ success: true, outcome: "success" });
        try {
            const state = setup.Warehouses.ensure();
            assert.equal(state.handlingCareer.grade, -1);
            assert.equal(setup.Warehouses.applyCareer("handling"), true);
            assert.equal(setup.Warehouses.ensure().handlingCareer.grade, 0);
            assert.equal(setup.Warehouses.ensure().activeCareer, "handling");
            assert.equal(setup.Warehouses.trialAttemptedToday("handling"), true);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });
    testAt(93, "insect works recruitment is a practical daily trial rather than an interview", () => {
        reset({ day: 4, hour: 8, minute: 0, locationId: 5, employment: "none", infirmaryAssessmentComplete: true });
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ success: true, outcome: "success" });
        try {
            const state = setup.InsectWorks.ensure();
            const trial = setup.InsectWorks.careerTrial();
            assert(trial && trial.duration > 0);
            assert.equal(state.career.grade, -1);
            assert.equal(setup.InsectWorks.applyCareer(), true);
            assert.equal(setup.InsectWorks.ensure().career.grade, 0);
            assert.equal(setup.InsectWorks.ensure().careerTrial.attempted, true);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });
    testAt(94, "mycelium recruitment uses one observation action and knowledge-gated correct quiz answers", () => {
        const interfaceText = fs.readFileSync(path.join(JAVASCRIPT, "48-mycelium-works/60-mycelium-works-interface.js"), "utf8");
        assert(interfaceText.includes('setup.t("mycelium.action.observeWorks")'));
        assert(!interfaceText.includes('setup.t(`mycelium.action.observe.${sector}`)'));
        assert(!interfaceText.includes('openApplication("press")'));
        assert(!interfaceText.includes('openApplication("cutter")'));
        assert.equal(Object.keys(setup.MyceliumWorks.RECRUITMENT_QUESTIONS).length, 9);
        const originalSkill = setup.MyceliumWorks.skill;
        const originalHasIdentifier = setup.MyceliumWorks.hasCharacterIdentifier;
        try {
            setup.MyceliumWorks.skill = () => 0;
            setup.MyceliumWorks.hasCharacterIdentifier = () => false;
            assert.equal(setup.MyceliumWorks.correctAnswerUnlocked("bourdonCalm"), false);
            setup.MyceliumWorks.skill = id => id === "mycology" ? 2 : 0;
            assert.equal(setup.MyceliumWorks.correctAnswerUnlocked("bourdonCalm"), true);

            const gates = [
                ["bourdonCalm", { mycology: 2 }, []],
                ["crocheuses", { survival: 2, observation: 1 }, []],
                ["rondesUse", { mycology: 1, preservation: 1 }, []],
                ["mortBlanche", {}, ["circleMember"]],
                ["fire", { fireHandling: 2 }, ["formerBurner"]],
                ["cutBreath", {}, ["rondeCollector"]],
                ["rondePressure", { observation: 2, mechanics: 1 }, []],
                ["freshMaterial", { pharmacology: 1, preservation: 1 }, []],
                ["cutterSafety", { mycology: 2, willpower: 1 }, []]
            ];
            for (const [questionId, skills, identifiers] of gates) {
                setup.MyceliumWorks.skill = id => Number(skills[id]) || 0;
                setup.MyceliumWorks.hasCharacterIdentifier = (...ids) => ids.some(id => identifiers.includes(id));
                assert.equal(setup.MyceliumWorks.correctAnswerUnlocked(questionId), true, `approved gate should unlock ${questionId}`);
            }

            setup.MyceliumWorks.skill = () => 0;
            setup.MyceliumWorks.hasCharacterIdentifier = (...ids) => ids.includes("myceliumHarvester");
            for (const questionId of ["bourdonCalm", "rondesUse", "mortBlanche", "cutBreath", "freshMaterial", "cutterSafety"]) {
                assert.equal(setup.MyceliumWorks.correctAnswerUnlocked(questionId), true, `mycelium harvester should unlock ${questionId}`);
            }
            setup.MyceliumWorks.hasCharacterIdentifier = (...ids) => ids.includes("rondeCollector");
            for (const questionId of ["bourdonCalm", "crocheuses", "rondesUse", "cutBreath", "rondePressure", "cutterSafety"]) {
                assert.equal(setup.MyceliumWorks.correctAnswerUnlocked(questionId), true, `ronde collector should unlock ${questionId}`);
            }

            const questions = setup.MyceliumWorks.recruitmentQuestionIds("press");
            assert.equal(questions.length, 5);
            assert(questions.includes("freshMaterial"));
        } finally {
            setup.MyceliumWorks.skill = originalSkill;
            setup.MyceliumWorks.hasCharacterIdentifier = originalHasIdentifier;
        }
    });
    testAt(95, "barracks recruitment keeps direct rejection but requires a five-question judgement test before enlistment", () => {
        assert.equal(Object.keys(setup.EntranceBarracks.RECRUITMENT_QUESTIONS).length, 10);
        assert.equal(setup.EntranceBarracks.RECRUITMENT_QUESTION_COUNT, 5);
        assert.equal(setup.EntranceBarracks.RECRUITMENT_PASS_COUNT, 3);
        const questions = setup.EntranceBarracks.recruitmentQuestionIds();
        assert.equal(questions.length, 5);
        assert.equal(new Set(questions).size, 5);

        reset({
            day: 5, hour: 9, minute: 0, locationId: 1, employment: "none",
            bastionMapSeen: true, infirmaryAssessmentComplete: true, infirmaryStage: "finished",
            housing: "assigned", bastionStatus: "resident",
            playerHousing: { assigned: true, type: "shared", locationId: 10 }, npcPopulation: [],
            money: 100, foodRations: 5, rondePortions: 5, waterFlasks: 5, inventoryUnlocked: true
        });
        setup.PlayerState.character().age = 30;
        setup.NPC.ensurePopulation();
        let introOpened = 0;
        const originalRandomInt = setup.Utils.randomInt;
        const originalSkill = setup.EntranceBarracks.skill;
        const originalIntro = setup.EntranceBarracks.openRecruitmentIntro;
        try {
            setup.Utils.randomInt = () => 10;
            setup.EntranceBarracks.skill = id => id === "combat" ? 3 : 0;
            setup.EntranceBarracks.openRecruitmentIntro = () => { introOpened += 1; };
            assert.equal(setup.EntranceBarracks.applyForGuard(), true);
            assert.equal(introOpened, 1);
            assert.equal(setup.EntranceBarracks.ensure().career.grade, -1, "passing the initial screening must not enlist before the quiz");
            setup.Utils.randomInt = () => 1;
            setup.EntranceBarracks.skill = () => 0;
            assert.equal(setup.EntranceBarracks.applyForGuard(), false, "the sergeant must still be able to reject a candidate immediately");
            assert.equal(setup.EntranceBarracks.ensure().application.status, "rejected");
            assert.equal(setup.EntranceBarracks.ensure().lastResult.key, "barracks.result.application.screeningRejected");
            assert.equal(setup.EntranceBarracks.applicationReason(), "cooldown", "a rejected candidate cannot spam the screening again the same day");
            setup.WorldState.setDay(6);
            assert.equal(setup.EntranceBarracks.applicationReason(), null, "Guard screening must be available again the next day");
        } finally {
            setup.Utils.randomInt = originalRandomInt;
            setup.EntranceBarracks.skill = originalSkill;
            setup.EntranceBarracks.openRecruitmentIntro = originalIntro;
        }

        const originalModalOpen = setup.GameModal.open;
        setup.GameModal.open = () => null;
        reset({ day: 5, hour: 9, minute: 0, locationId: 1, employment: "none", infirmaryAssessmentComplete: true });
        setup.PlayerState.character().age = 30;
        setup.EntranceBarracks._recruitmentQuiz = {
            questions: ["burnersGate", "closingGate", "crocheuseTrace", "alertCrowd", "contaminatedArrival"],
            index: 0,
            correct: 3
        };
        assert.equal(setup.EntranceBarracks.finishRecruitmentQuiz(), true);
        assert.equal(setup.EntranceBarracks.ensure().career.grade, 0);
        assert.equal(setup.WorldState.employment(), "barracksGuard0");

        reset({ day: 6, hour: 9, minute: 0, locationId: 1, employment: "none", infirmaryAssessmentComplete: true });
        setup.PlayerState.character().age = 30;
        setup.EntranceBarracks._recruitmentQuiz = {
            questions: ["burnersGate", "closingGate", "crocheuseTrace", "alertCrowd", "contaminatedArrival"],
            index: 0,
            correct: 2
        };
        assert.equal(setup.EntranceBarracks.finishRecruitmentQuiz(), false);
        assert.equal(setup.EntranceBarracks.ensure().career.grade, -1);
        assert.equal(setup.EntranceBarracks.ensure().application.cooldownUntil, 7, "a failed Guard test may be retried the next day");
        setup.GameModal.open = originalModalOpen;

        const frText = fs.readFileSync(path.join(JAVASCRIPT, "86-entrance-barracks/01-entrance-barracks-texts-fr.js"), "utf8");
        assert.match(setup.translations.fr["barracks.recruitment.feedback.burnersGate"], /Br\u00fbleurs.*ne faisons pas le poids/s);
        assert.match(setup.translations.fr["barracks.recruitment.feedback.woundedOutside"], /Il continue d.appeler/);
        assert.match(setup.translations.fr["barracks.recruitment.feedback.woundedOutside"], /Le sergent s.interrompt/);
        assert(frText.includes("vous toise de bas en haut"));
        assert(frText.includes("gagner en muscle et en endurance"));
    });
    testAt(96, "former occupations favour related recruitment without becoming universal credentials", () => {
        reset({ character: { ...setup.CharacterCreation.newCharacter(), occupation: "blacksmith", creationComplete: true } });
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("workshops:forge"), 12);
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("workshops:repair"), 4);
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("infirmary:care"), 0);

        setup.PlayerState.character().occupation = "mechanic";
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("workshops:repair"), 12);
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("workshops:forge"), 4);

        setup.PlayerState.character().occupation = "cookPreserver";
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("communalRestaurant:kitchen"), 12);
        assert.equal(setup.Careers.formerOccupationRecruitmentBonus("councilHouse:inspector"), 0);
    });

    testAt(97, "NPC first impressions use occupational caste, direct affinity and personality instead of a universal prestige ladder", () => {
        reset({ character: { ...setup.CharacterCreation.newCharacter(), occupation: "dealer", creationComplete: true } });
        const neutral = { honesty: 50, empathy: 50, aggression: 50, ambition: 50, discipline: 50, courage: 50, sociability: 50 };
        const head = { occupation: "medic", personality: { ...neutral }, traits: [] };
        const underground = { occupation: "dealer", personality: { ...neutral }, traits: [] };
        const darkCook = { occupation: "cook", personality: { ...neutral, honesty: 20, empathy: 25, aggression: 75, ambition: 70 }, traits: ["opportunistic"] };
        const strictCook = { occupation: "cook", personality: { ...neutral, honesty: 80, empathy: 75, discipline: 85 }, traits: [] };

        const headScore = setup.NPC.playerOccupationImpressionModifier(head);
        const undergroundScore = setup.NPC.playerOccupationImpressionModifier(underground);
        assert(headScore < 0, "institutional medical staff should distrust a former dealer by default");
        assert(undergroundScore > 0, "underground workers should favour a former dealer");
        assert(undergroundScore > headScore);
        assert(setup.NPC.playerOccupationImpressionModifier(darkCook) > setup.NPC.playerOccupationImpressionModifier(strictCook),
            "a darker worker personality should be more receptive to an underworld former occupation");

        setup.PlayerState.character().occupation = "politicalAdviser";
        const adviser = { occupation: "adviser", personality: { ...neutral, honesty: 75, discipline: 80 }, traits: [] };
        const vendor = { occupation: "vendor", personality: { ...neutral }, traits: [] };
        assert(setup.NPC.playerOccupationImpressionModifier(adviser) > setup.NPC.playerOccupationImpressionModifier(vendor),
            "head professions should favour their own institutional rank over commercial workers");

        const upperServant = { occupation: "servant", workLocation: 13, personality: { ...neutral }, traits: [] };
        const lowerServant = { occupation: "servant", workLocation: 10, personality: { ...neutral }, traits: [] };
        assert(setup.NPC.playerOccupationImpressionModifier(upperServant) > setup.NPC.playerOccupationImpressionModifier(lowerServant),
            "the Upper District should culturally favour a former head profession more than the Lower District does");

        setup.PlayerState.character().occupation = "dealer";
        assert(setup.NPC.playerOccupationImpressionModifier(lowerServant) > setup.NPC.playerOccupationImpressionModifier(upperServant),
            "the Lower District should culturally tolerate an underworld past more than the Upper District does");
    });

    testAt(98, "career shifts use uncapped professional relation consequences instead of conversation budgets", () => {
        const files = [
            "45-central-square/40-central-square-career.js",
            "46-workshops/40-workshops-career.js",
            "47-insect-works/40-insect-works-career.js",
            "48-mycelium-works/40-mycelium-works-career.js",
            "49-warehouses/40-warehouses-career.js",
            "49-communal-restaurant/40-communal-restaurant-career.js",
            "70-infirmary/40-infirmary-career.js",
            "83-council-house/50-council-house-events.js"
        ];
        files.forEach(relative => {
            const text = fs.readFileSync(path.join(JAVASCRIPT, relative), "utf8");
            assert(text.includes("changeWorkRelation"), `${relative} must apply professional relation changes through changeWorkRelation`);
        });
        const insectText = fs.readFileSync(path.join(JAVASCRIPT, "47-insect-works/40-insect-works-career.js"), "utf8");
        assert(insectText.includes("exceptional: { familiarity: 5, trust: 4, respect: 4 }"), "Insect Works shifts must now reward good work socially");
        assert(insectText.includes("disaster: { familiarity: 5, affinity: -2, trust: -4, respect: -4 }"), "Insect Works shifts must also punish disastrous work socially");
    });

    testAt(99, "guard promotion no longer creates a hidden heavy-activity death trap and guard duty has real occupational hazards", () => {
        const grades = setup.EntranceBarracks.GRADES;
        assert.equal(grades[0].activity.intensity, "moderate");
        assert.equal(grades[1].activity.intensity, "moderate");
        assert.equal(grades[2].activity.intensity, "moderate", "patrol guard must not silently jump to heavy five-hour survival costs");
        assert.equal(grades[3].activity.intensity, "light", "watch sergeant is primarily a supervisory post, not sustained heavy labour");
        grades.forEach(grade => {
            assert.equal(Array.from(grade.skills).join(","), "combat,endurance,composure,survival");
            assert(Number(grade.hazard.baseRisk) > 0, `${grade.id} must retain a real occupational injury risk`);
        });
        const careerText = fs.readFileSync(path.join(JAVASCRIPT, "86-entrance-barracks/40-entrance-barracks-career.js"), "utf8");
        assert(careerText.includes("setup.Survival.maybeWorkInjury"), "guard shifts must resolve actual occupational injuries instead of being danger-free");
        assert(careerText.includes("grade.activity"), "guard survival cost must be data-driven per grade");
    });

    testAt(100, "forge and insect promotions are earned with the skills practised by the current grade and insect wages are higher", () => {
        for (let next = 1; next < setup.Workshops.FORGE_GRADES.length; next += 1) {
            const used = [...setup.Workshops.FORGE_GRADES[next - 1].skills].sort();
            const required = Object.keys(setup.Workshops.promotionRequirements("forge", next).skills).sort();
            assert.deepEqual(required, used, `forge promotion ${next} must evaluate the skills practised at grade ${next - 1}`);
        }
        for (let next = 1; next < setup.InsectWorks.CAREER_GRADES.length; next += 1) {
            const used = [...setup.InsectWorks.CAREER_GRADES[next - 1].skills].sort();
            const required = Object.keys(setup.InsectWorks.PROMOTIONS[next].skills).sort();
            assert.deepEqual(required, used, `insect promotion ${next} must evaluate the skills practised at grade ${next - 1}`);
        }
        assert.equal(Array.from(setup.InsectWorks.CAREER_GRADES, grade => grade.salary).join(","), "5,7,9,12");
    });

    // v0.3.88: the care salary and promotion gift contract is isolated from pharmacy.
    testAt(100.1, "v388 infirmary care salary scale without guaranteed provisions at every grade, pharmacy and forge unchanged", () => {
        const I = setup.InfirmaryDistrict;
        assert.equal(Array.from(I.CARE_GRADES, g => g.salary).join(","), "7,10,12,15,19");
        assert(I.CARE_GRADES.every(g => g.ration === 0 && g.water === 0));
        assert.equal(Array.from(I.PHARMACY_GRADES, g => g.salary).join(","), "6,7,9,12,15");
        assert(I.PHARMACY_GRADES.every(g => g.ration === 1 && !g.water));
        assert.equal(Array.from(setup.Workshops.FORGE_GRADES, g => g.salary).join(","), "6,8,12,14,18");
        assert.equal(Array.from(setup.CommunalRestaurant.KITCHEN_GRADES, g => g.salary).join(","), "6,8,11,14,18");
    });

    const v388Ready = (type, grade) => {
        reset({ day: 11, hour: 8, minute: 0, locationId: 3, bastionStatus: "resident",
            infirmaryAssessmentComplete: true, infirmaryStage: "finished", money: 100,
            health: 100, hunger: 0, thirst: 0, fatigue: 0, waterFlasks: 0, foodRations: 0,
            inventory: [], npcPopulation: [], employment: "none" });
        setup.NPC.ensurePopulation();
        const I = setup.InfirmaryDistrict;
        const state = I.ensure(); state.activeCareer = type;
        const career = I.careerData(type, state).career;
        career.grade = grade; career.lastWorkedDay = 0;
        I.syncEmployment(state);
        return { I, career };
    };
    const v388ControlledShift = (outcome, interrupted, run) => {
        const I = setup.InfirmaryDistrict, pressure = setup.EconomicPressure;
        const originals = [[I, "perform"], [I, "refresh"], [setup.InteractionResolution, "resolve"],
            [setup.Survival, "maybeWorkInjury"], [setup.Survival, "finalizeInterruptedActivity"],
            [pressure, "workAbuseChance"], [pressure, "workMixedChance"]].map(([obj, key]) => [obj, key, obj[key]]);
        try {
            I.perform = minutes => ({ plannedMinutes: minutes, completedMinutes: interrupted ? minutes / 2 : minutes, interrupted });
            I.refresh = () => {};
            setup.InteractionResolution.resolve = () => ({ outcome, success: ["success", "exceptional"].includes(outcome) });
            setup.Survival.maybeWorkInjury = () => null;
            setup.Survival.finalizeInterruptedActivity = () => false;
            pressure.workAbuseChance = () => 0;
            pressure.workMixedChance = () => 0;
            run();
        } finally { originals.forEach(([obj, key, original]) => { obj[key] = original; }); }
    };
    for (let grade = 0; grade < 5; grade++) testAt(100.2 + grade / 100, `v388 infirmary care grade ${grade + 1} pays cash without guaranteed provisions on every completed outcome`, () => {
        const pay = [7, 10, 12, 15, 19][grade];
        for (const [outcome, modifier] of [["exceptional", 2], ["success", 0], ["partial", 0], ["failure", -2], ["disaster", -3]]) {
            const { I, career } = v388Ready("care", grade);
            v388ControlledShift(outcome, false, () => {
                // Full bag: cash wages are independent of carrying capacity.
                State.variables.inventory = Array.from({ length: setup.Inventory.capacity() }, (_, i) => `capacity-fixture-${i}`);
                assert.equal(I.workShift("care", true), true);
                assert.equal(career.shifts, 1);
                assert.equal(setup.Economy.tokens(), 100 + pay + modifier);
                assert.equal(setup.Economy.supply("foodRations"), 0);
                assert.equal(setup.Economy.supply("waterFlasks"), 0);
                assert.equal(I.workShift("care", true), false);
                assert.equal(setup.Economy.tokens(), 100 + pay + modifier);
                assert.equal(setup.Economy.supply("waterFlasks"), 0);
            });
        }
    });
    testAt(100.3, "v388 infirmary pharmacy shift and interrupted care shift retain previous in-kind rules", () => {
        let { I, career } = v388Ready("pharmacy", 0);
        v388ControlledShift("success", false, () => {
            assert.equal(I.workShift("pharmacy", true), true);
            assert.equal(setup.Economy.tokens(), 106);
            assert.equal(setup.Economy.supply("foodRations"), 1);
            assert.equal(setup.Economy.supply("waterFlasks"), 0);
        });
        ({ I, career } = v388Ready("care", 0));
        v388ControlledShift("success", true, () => {
            assert.equal(I.workShift("care", true), false);
            assert.equal(career.shifts, 0);
            assert.equal(setup.Economy.tokens(), 103);
            assert.equal(setup.Economy.supply("foodRations"), 0);
            assert.equal(setup.Economy.supply("waterFlasks"), 0);
            assert.equal(setup.Careers.canWorkToday(career), false);
        });
    });
    testAt(100.4, "v388 infirmary care work card displays cash salary and staff benefits in all four languages", () => {
        const previous = context.settings.soupirLanguage;
        try {
            const { I } = v388Ready("care", 4);
            for (const [lang, language] of Object.entries(setup.languageDefinitions)) {
                context.settings.soupirLanguage = lang;
                const key = "infirmary.district.work.payValue";
                const expected = setup.t(key, { pay: 19 });
                assert(setup.translations[language.code][key]);
                const panel = context.document.createElement("div");
                I.renderWorkCareer(panel, "care");
                const flatten = node => [node, ...(node.children || []).flatMap(flatten)];
                assert(flatten(panel).some(n => n.textContent === expected));
                assert(!expected.includes("{"));
                for (const benefitKey of ["work.staffBenefitsValue", "work.promotionGiftValue"]) {
                    const value = setup.t(`infirmary.district.${benefitKey}`);
                    assert(flatten(panel).some(n => n.textContent === value));
                }
                const commonPanel = context.document.createElement("div");
                setup.Careers.renderBenefits(commonPanel, setup.Careers.active());
                assert(!flatten(commonPanel).some(n => n.textContent === setup.t("career.benefits.ration")));
                assert(flatten(commonPanel).some(n => n.textContent === setup.t("infirmary.district.work.localDiscountLocked", { shifts: 3 })));
                const pharmacyPanel = context.document.createElement("div");
                const state = I.ensure(); state.activeCareer = "pharmacy"; state.pharmacyCareer.grade = 0;
                setup.Careers.renderBenefits(pharmacyPanel, setup.Careers.active());
                assert(flatten(pharmacyPanel).some(n => n.textContent === setup.t("career.benefits.ration")));
                state.activeCareer = "care";
                const result = setup.t("infirmary.district.result.promotion.gift", { grade: "TEST" });
                assert(result.includes("TEST") && !result.includes("{"));
            }
        } finally { context.settings.soupirLanguage = previous; }
    });

    testAt(100.41, "v388 infirmary employee medical tariffs preserve dressings and halve deep care", () => {
        const { I, career } = v388Ready("care", 0);
        const state = I.ensure();
        const original = [setup.Reputation.district.buyPrice, setup.Sabotage.price, setup.EconomicPressure.price];
        try {
            setup.Reputation.district.buyPrice = base => base;
            setup.Sabotage.price = amount => amount;
            setup.EconomicPressure.price = amount => amount;
            state.supplyLevel = 2;
            for (const type of ["care", "pharmacy"]) {
                state.activeCareer = type;
                I.careerData(type, state).career.grade = 0;
                assert(I.hasMedicalStaffBenefits());
                assert.equal(I.treatmentPrice("assessment"), 0);
                assert.equal(I.treatmentPrice("dressing"), 1);
                assert.equal(I.treatmentPrice("deep"), 3);
                assert.equal(I.treatmentPrice("recovery"), 1);
                state.supplyLevel = 0;
                assert.equal(I.treatmentPrice("deep"), 4, "shortage cost precedes the half-price discount");
                state.supplyLevel = 2;
            }
            setup.EconomicPressure.price = amount => amount === 6 ? 9 : amount;
            assert.equal(I.treatmentPrice("deep"), 5);
            assert.equal(I.treatmentPrice("recovery"), 1);
            setup.EconomicPressure.price = amount => amount;
            state.activeCareer = null;
            assert(!I.hasMedicalStaffBenefits());
            assert.equal(I.treatmentPrice("dressing"), 2);
            assert.equal(I.treatmentPrice("deep"), 7);
            assert.equal(I.treatmentPrice("recovery"), 4);
            state.activeCareer = "care"; career.grade = -1;
            assert(!I.hasMedicalStaffBenefits(), "resigned staff lose the privilege");
        } finally {
            [setup.Reputation.district.buyPrice, setup.Sabotage.price, setup.EconomicPressure.price] = original;
        }
    });
    testAt(100.42, "v388 infirmary recovery bed actually charges one token and keeps daily limit", () => {
        const { I } = v388Ready("care", 0);
        const before = setup.Economy.tokens();
        assert(I.canReceiveTreatment("recovery"));
        assert(I.receiveTreatment("recovery", true));
        assert.equal(setup.Economy.tokens(), before - 1);
        assert(!I.canReceiveTreatment("recovery"));
        assert(!I.receiveTreatment("recovery", true));
        assert.equal(setup.Economy.tokens(), before - 1);
    });
    testAt(100.43, "v388 infirmary rescue charges are discounted at every tier and old invoices remain frozen", () => {
        const { I } = v388Ready("care", 0);
        for (const type of ["care", "pharmacy"]) {
            const state = I.ensure(); state.activeCareer = type; I.careerData(type, state).career.grade = 0;
            for (const day of [1,20,21,40,41,60,61,80,81,100,101,300]) {
                for (const n of [1,2]) {
                    const normal = setup.Survival.rescueDebtCharge(n, day, false);
                    assert.equal(setup.Survival.rescueDebtCharge(n, day), Math.round(normal * 0.70));
                }
            }
        }
        const state = I.ensure(); state.activeCareer = null;
        const normal = setup.Survival.chargeRescueDebt(1, 21);
        assert.equal(normal.lastCharge, 15);
        const due = normal.invoices[0].deadlineMinute;
        state.activeCareer = "care";
        assert.equal(setup.Survival.chargeRescueDebt(2, 21).lastCharge, 17);
        assert.equal(setup.Survival.medicalDebt().amount, 32);
        assert(setup.Survival.medicalDebt().invoices.some(invoice => invoice.amount === 15 && invoice.deadlineMinute === due));
        state.activeCareer = null;
        assert.equal(setup.Survival.medicalDebt().amount, 32);
    });
    testAt(100.44, "v388 infirmary rescue at midnight captures employment and world day before recovery", () => {
        const { I } = v388Ready("care", 0);
        setup.WorldState.setClock(20, 22, 0);
        const survival = setup.Survival.ensure({ skipRecovery: true });
        survival.pendingCollapse = "fatigue";
        assert(setup.Survival.resolveCollapse());
        assert(setup.WorldState.currentDay() >= 21);
        assert.equal(survival.medicalDebt.lastCharge, 7);
        assert.equal(survival.medicalDebt.invoices[0].amount, 7);
    });
    testAt(100.45, "v388 infirmary care awards exactly one real mycelium flask per new promotion", () => {
        const { I, career } = v388Ready("care", 0);
        const state = I.ensure();
        const count = () => setup.Economy.inventory().filter(id => id === "myceliumWaterFlask").length;
        assert.equal(count(), 0);
        assert(!I.acceptPromotion("care"));
        for (let grade = 1; grade <= 4; grade++) {
            career.pendingPromotion = grade;
            assert(I.acceptPromotion("care"));
            assert.equal(career.grade, grade);
            assert.equal(count(), grade);
            assert.equal(setup.Drugs.ensure().carriedLots.length, grade);
            assert.equal(state.lastResult.key, "infirmary.district.result.promotion.gift");
            assert(!I.acceptPromotion("care"));
            assert.equal(count(), grade);
        }
        assert.equal(Array.from(state.carePromotionGiftGrades).join(","), "1,2,3,4");
        const saved = JSON.parse(JSON.stringify(State.variables));
        State.variables = saved;
        const restored = I.ensure();
        restored.careCareer.grade = 0; restored.careCareer.pendingPromotion = 1;
        assert(I.acceptPromotion("care"));
        assert.equal(count(), 4, "rehiring cannot duplicate a previously awarded grade gift");
        assert.equal(setup.Economy.tokens(), 100);
        restored.activeCareer = "pharmacy"; restored.pharmacyCareer.grade = 0; restored.pharmacyCareer.pendingPromotion = 1;
        assert(I.acceptPromotion("pharmacy"));
        assert.equal(count(), 4, "pharmacy promotion is unchanged");
    });
    testAt(100.46, "v388 infirmary full bag promotion queues a single claimable gift that survives save reload", () => {
        const { I, career } = v388Ready("care", 0);
        State.variables.inventory = Array.from({ length: setup.Inventory.capacity() }, (_, i) => `capacity-fixture-${i}`);
        career.pendingPromotion = 1;
        assert(I.acceptPromotion("care"));
        assert.equal(career.grade, 1);
        assert.equal(I.ensure().lastResult.key, "infirmary.district.result.promotion.giftQueued");
        assert.equal(setup.Inventory.pendingAt("infirmary").length, 1);
        assert(!I.acceptPromotion("care"));
        State.variables = JSON.parse(JSON.stringify(State.variables));
        const reward = setup.Inventory.pendingAt("infirmary")[0];
        assert.equal(reward.itemId, "myceliumWaterFlask");
        assert(!setup.Inventory.claimPendingReward(reward.id, "infirmary"));
        State.variables.inventory.pop();
        assert(setup.Inventory.claimPendingReward(reward.id, "infirmary"));
        assert.equal(setup.Drugs.inventoryDoseCount(), 1);
        assert.equal(setup.Inventory.pendingAt("infirmary").length, 0);
        assert(!setup.Inventory.claimPendingReward(reward.id, "infirmary"));
        assert.equal(setup.Drugs.ensure().carriedLots.length, 1);
    });
}
