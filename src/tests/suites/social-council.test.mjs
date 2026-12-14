export function registerSocialCouncilTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult
    } = h;


    testAt(122.01, "routine investigation pays 20 plus 10 for a fully supported conclusion, once only", () => {
        for (const correct of [false, true]) {
            reset({ infirmaryAssessmentComplete: true, money: 0 });
            const council = setup.CouncilHouse.ensure();
            council.inspectorCareer.grade = 1;
            const [templateId, definition] = Object.entries(setup.CouncilHouse.CASE_TEMPLATES)
                .find(([, d]) => d.culprit && d.resolutions.some(id => id !== d.culprit));
            const record = { id: "payment-regression", templateId, status: "open", progress: 3, required: 3, sessions: 3, stepIndex: 3,
                choices: definition.steps.map(step => ({ step: step.id, option: step.options[0].id, evidence: 1 })) };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            const choice = correct ? definition.culprit : definition.resolutions.find(id => id !== definition.culprit);
            const reason = setup.CouncilHouse.CASE_HYPOTHESES[templateId].correct[definition.culprit];
            const advance = setup.GameTime.advance;
            setup.GameTime.advance = () => {};
            try {
                assert.equal(setup.CouncilHouse.resolveCase(record.id, choice, reason), true);
                assert.equal(setup.Economy.tokens(), correct ? 30 : 20);
                assert.equal(setup.CouncilHouse.resolveCase(record.id, choice, reason), false);
                assert.equal(setup.Economy.tokens(), correct ? 30 : 20);
            } finally { setup.GameTime.advance = advance; }
        }
    });
    testAt(122.011, "premature accusations remain possible but never produce a free weekly wage", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        const record = { id: "snap-report", templateId: "openedDispatch", status: "open", progress: 0,
            required: 3, stepIndex: 0, sessions: 0, actors: {}, choices: [] };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        assert.equal(setup.CouncilHouse.caseCanReport(record), true);
        assert.deepEqual(Array.from(setup.CouncilHouse.caseSuspects(record)), ["courier", "adviser"]);
        const advance = setup.GameTime.advance;
        setup.GameTime.advance = () => {};
        try {
            assert.equal(setup.CouncilHouse.resolveCase(record.id, "clerk", "registryCopy"), false, "Unseen suspects cannot be accused through a crafted action");
            assert.equal(setup.CouncilHouse.resolveCase(record.id, "courier", "courierTampering"), true);
            assert.equal(setup.Economy.tokens(), 0);
            assert.equal(record.completionPay, 0);
            assert.equal(record.status, "closed");
        } finally { setup.GameTime.advance = advance; }
    });
    testAt(122.0115, "four distinct unsuccessful checks across two areas still deserve base pay", () => {
        const record = { templateId: "openedDispatch", status: "open", choices: [
            { step: "seal", option: "wax", evidence: 0 }, { step: "seal", option: "message", evidence: 0 },
            { step: "route", option: "timeline", evidence: 0 }, { step: "route", option: "stops", evidence: 0 }
        ] };
        assert.equal(setup.CouncilHouse.caseReportEligibleForPay(record), true);
        record.choices.pop();
        assert.equal(setup.CouncilHouse.caseReportEligibleForPay(record), false);
    });
    testAt(122.012, "evidence unlocks a new suspect without revealing the correct explanation", () => {
        reset({ infirmaryAssessmentComplete: true });
        const record = { templateId: "openedDispatch", status: "open", choices: [] };
        const hypotheses = setup.CouncilHouse.CASE_HYPOTHESES[record.templateId];
        assert.equal(setup.CouncilHouse.caseSuspects(record).includes("clerk"), false);
        record.choices.push({ step: "seal", option: "wax", evidence: 1 });
        assert.equal(setup.CouncilHouse.caseSuspects(record).includes("clerk"), true);
        assert.equal(hypotheses.reasons.length, 3);
        assert.equal(hypotheses.correct.clerk, "registryCopy");
        assert(setup.CouncilHouse.caseSuspects(record).includes("registryAide"), "An additional plausible suspect must appear alongside the newly implicated clerk");
        const rations = { templateId: "phantomRations", choices: [] };
        assert(setup.CouncilHouse.caseSuspects(rations).includes("clerk"), "In some cases the responsible person is already visible before the work begins");
        assert(!setup.CouncilHouse.caseSuspects(rations).includes("porter"), "Later arrivals are not automatically responsible");
    });
    testAt(122.013, "different methods and areas replace grinding the same check", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        const record = { id: "methods-regression", templateId: "openedDispatch", week: setup.CouncilHouse.caseWeek(),
            status: "open", progress: 0, required: 3, stepIndex: 0, sessions: 0, actors: {}, choices: [] };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        let duration = 0;
        setup.InteractionResolution.resolve = () => ({ outcome: "failure", success: false, chance: 15, roll: 90 });
        setup.Survival.performActivity = minutes => {
            duration = minutes;
            return { plannedMinutes: minutes, completedMinutes: minutes, interrupted: false };
        };
        setup.Survival.activityCompletionRatio = () => 1;
        try {
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "wax", false, "seal"), true);
            assert.equal(duration, 60);
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "wax", false, "seal"), false);
            assert.equal(setup.CouncilHouse.caseAvailableMethods(record, "seal").length, 2);
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "hand", false, "copy"), true);
            assert.equal(setup.CouncilHouse.caseAreaStatus(record, "copy"), "inconclusive");
            assert.equal(record.choices.length, 2);
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
        }
    });
    testAt(122.014, "failed skill checks never reveal authoritative names in the lead notes", () => {
        reset({ infirmaryAssessmentComplete: true });
        const record = { templateId: "openedDispatch", choices: [{ step: "route", option: "stops", outcome: "failure", evidence: 0 }] };
        const findings = setup.CouncilHouse.caseFindings(record);
        assert.equal(findings.length, 1);
        assert.equal(findings[0].recorded, false);
        assert(!findings[0].text.toLowerCase().includes("clerk"));
    });
    testAt(122.0145, "every failed strong method gives a distinct localized observation per area", () => {
        let areas = 0;
        const langs = ["en", "fr", "es", "hu"];
        for (const [templateId, definition] of Object.entries(setup.CouncilHouse.CASE_TEMPLATES)) {
            for (const step of definition.steps) {
                areas += 1;
                const key = `council.investigator.case.${templateId}.lead.${step.id}`;
                for (const lang of langs) {
                    const narrative = (setup.translations[lang] || {})[key];
                    assert(narrative && narrative.length >= 65, `${lang} is missing a concrete inconclusive lead: ${key}`);
                }
                const record = { templateId, choices: step.options.filter(option => option.evidence > 0)
                    .map(option => ({ step: step.id, option: option.id, outcome: 'failure', evidence: 0 })) };
                if (record.choices.length > 1) {
                    const findings = setup.CouncilHouse.caseFindings(record);
                    assert.equal(findings.length, 1, "The same weak clue must not fill the notebook repeatedly");
                }
            }
        }
        assert.equal(areas, 24);
    });
    testAt(122.015, "every routine hypothesis is translated and a wrong motive lowers the result", () => {
        const locales = ["fr", "en", "es", "hu"];
        for (const [templateId, hypotheses] of Object.entries(setup.CouncilHouse.CASE_HYPOTHESES)) {
            assert.equal(hypotheses.reasons.length, 3);
            const definition = setup.CouncilHouse.CASE_TEMPLATES[templateId];
            assert(definition && definition.resolutions.length >= 2);
            Object.entries(hypotheses.correct).forEach(([suspect, reason]) => {
                assert(definition.resolutions.includes(suspect));
                assert(hypotheses.reasons.includes(reason));
            });
            for (const reason of hypotheses.reasons) for (const locale of locales) {
                assert((setup.translations[locale] || {})[`council.investigator.case.reason.${reason}`]);
            }
        }
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure(); council.inspectorCareer.grade = 1;
        const record = { id: "bad-motive", templateId: "openedDispatch", status: "open", progress: 2,
            choices: [{ step: "seal", option: "wax", evidence: 1 }, { step: "route", option: "stops", evidence: 1 }] };
        council.caseBoard.week = setup.CouncilHouse.caseWeek(); council.caseBoard.cases = [record];
        const advance = setup.GameTime.advance; setup.GameTime.advance = () => {};
        try {
            assert.equal(setup.CouncilHouse.resolveCase(record.id, "clerk", "adviserOrder"), true);
            assert.equal(record.status, "closed");
            assert.equal(record.reason, "adviserOrder");
            assert.equal(setup.Economy.tokens(), 20);
        } finally { setup.GameTime.advance = advance; }
    });
    testAt(122.02, "restaurant diners and public council board reveal persistent names", () => {
        reset({ npcPopulation: [] });
        const people = setup.NPC.ensurePopulation().filter(p => p.alive && p.age >= 18).slice(0, 3);
        people.forEach(p => { p.knowledge = { name: false, nameLevel: 0 }; });
        const names = setup.CommunalRestaurant.tableNames(people);
        people.forEach(p => assert(names.includes(p.firstName)));
        const open = setup.GameModal.open;
        setup.GameModal.open = (title, render) => render(context.document.createElement("div"));
        try {
            setup.CouncilHouse.openPoliticsBoard();
            setup.CouncilHouse.councilMembers().forEach(p => assert.equal(setup.NPC.ensureKnowledge(p).nameLevel, 2));
        } finally { setup.GameModal.open = open; }
    });

    testAt(111, "social gains and penalties use symmetric anti-farming caps while work consequences always apply", () => {
        reset({ day: 5, hour: 12, minute: 0 });
        const person = {
            id: "social-cap-person", age: 34, isMinor: false, occupation: "worker", personality: {}, traits: [],
            state: { currentLocation: 4, activity: "resting", mood: "neutral" },
            playerRelation: { familiarity: 0, affinity: 0, trust: 0, respect: 0, fear: 0, attraction: 0, romance: 0, resentment: 0 }
        };
        const first = setup.NPC.beginConversation(person);
        setup.SocialActions.modifyRelation(person, { familiarity: 20, affinity: 20, trust: 20, respect: 20 });
        assert.equal(person.playerRelation.familiarity, 8);
        assert.equal(person.playerRelation.affinity, 6);
        assert.equal(person.playerRelation.trust, 4);
        assert.equal(person.playerRelation.respect, 4);
        setup.SocialActions.modifyRelation(person, { trust: 20 });
        assert.equal(person.playerRelation.trust, 4, "The same conversation cannot farm trust upward");
        setup.SocialActions.modifyRelation(person, { trust: -50 });
        assert.equal(person.playerRelation.trust, 0, "A conversation cannot drain more trust than it could gain");
        setup.SocialActions.modifyRelation(person, { trust: -20 });
        assert.equal(person.playerRelation.trust, 0, "The same conversation cannot farm trust downward");

        setup.WorldState.setMinute(1);
        const later = setup.NPC.currentConversationSession(person);
        assert.equal(later.serial, first.serial + 1, "Time advancing must create a fresh social session automatically");
        setup.SocialActions.modifyRelation(person, { trust: 20 });
        assert.equal(person.playerRelation.trust, 2, "The daily positive cap still applies across sessions");
        setup.SocialActions.modifyRelation(person, { trust: -20 });
        assert.equal(person.playerRelation.trust, 0, "The daily negative cap mirrors the positive cap");

        setup.SocialActions.changeWorkRelation(person, { familiarity: 5, trust: 3, respect: 3 });
        assert.equal(person.playerRelation.trust, 1, "A successful shift must improve trust even after social caps are exhausted");
        assert.equal(person.playerRelation.respect, 5, "Professional respect gains must remain meaningful but progress slowly");
        setup.SocialActions.changeWorkRelation(person, { familiarity: 4, trust: -2, respect: -2 });
        assert.equal(person.playerRelation.trust, 0, "A bad shift must still reduce trust independently of conversation caps");
        assert.equal(person.playerRelation.respect, 4);
    });

    testAt(111.01, "professional feedback is bounded while real work keeps daily variance and uncapped relation consequences", () => {
        reset({ day: 5, hour: 8, minute: 0 });
        const positive = {
            id: "professional-positive", age: 40, isMinor: false, occupation: "worker", personality: {}, traits: [],
            state: { currentLocation: 4, activity: "working", mood: "neutral" },
            playerRelation: { familiarity: 100, affinity: 100, trust: 100, respect: 100, fear: 0, attraction: 0, romance: 0, resentment: 0 }
        };
        const negative = {
            id: "professional-negative", age: 40, isMinor: false, occupation: "worker", personality: {}, traits: [],
            state: { currentLocation: 4, activity: "working", mood: "neutral" },
            playerRelation: { familiarity: 0, affinity: -100, trust: -100, respect: -100, fear: 0, attraction: 0, romance: 0, resentment: 100 }
        };

        assert.equal(setup.InteractionResolution.relationModifier(positive, "workShift", { context: "work" }), 8);
        assert.equal(setup.InteractionResolution.relationModifier(negative, "workShift", { context: "work" }), -8);
        assert(setup.InteractionResolution.relationModifier(positive, "talk", { context: "social" }) > 15,
            "Social interactions should retain the full relationship signal");
        // v0.3.93: the work bound went from 15 to 8 (career viability benchmarks).
        assert.equal(setup.InteractionResolution.professionalStandingModifier({ context: "work", professionalStanding: 100 }), 10);
        assert.equal(setup.InteractionResolution.professionalStandingModifier({ context: "work", professionalStanding: -100 }), -10);

        const originalRandomVariation = setup.InteractionResolution.randomVariation;
        let seenRange = null;
        try {
            setup.InteractionResolution.randomVariation = range => {
                seenRange = range;
                return 0;
            };
            setup.InteractionResolution.score(null, {
                action: "regressionWorkShift",
                context: "work",
                professionalStanding: 0,
                randomRange: 5,
                includeRelation: false,
                includeAppearance: false,
                includeReputation: false,
                includeLocalReputation: false,
                includeCondition: false,
                includePersonality: false,
                includeTraits: false,
                skills: null
            });
        } finally {
            setup.InteractionResolution.randomVariation = originalRandomVariation;
        }
        assert.equal(seenRange, 8, "A real professional check configured below +/-8 must receive at least +/-8 daily variance");

        positive.playerRelation.trust = 0;
        positive.playerRelation.respect = 0;
        setup.SocialActions.changeWorkRelation(positive, { trust: 4, respect: 3 });
        assert.equal(positive.playerRelation.trust, 2, "Exceptional work should move trust by two points, not four");
        assert.equal(positive.playerRelation.respect, 1, "Ordinary professional gains of up to three points should compress to one");
        setup.SocialActions.changeWorkRelation(positive, { trust: -4, respect: -2 });
        assert.equal(positive.playerRelation.trust, 0, "A professional disaster should still be able to reverse previous gains");
        assert.equal(positive.playerRelation.respect, 0);
    });
    testAt(112, "district and Bastion reputations clamp, journal changes and move commerce in the expected direction", () => {
        reset({ districtReputation: {}, districtReputationHistory: [], bastionReputation: 0, bastionReputationHistory: [] });
        setup.Reputation.district.set(4, -500, "regression-low");
        const badBuy = setup.Reputation.district.buyPrice(100, 4);
        const badSell = setup.Reputation.district.sellMultiplier(4);
        assert.equal(setup.Reputation.district.get(4), -100);
        setup.Reputation.district.set(4, 500, "regression-high");
        const goodBuy = setup.Reputation.district.buyPrice(100, 4);
        const goodSell = setup.Reputation.district.sellMultiplier(4);
        assert.equal(setup.Reputation.district.get(4), 100);
        assert(goodBuy < badBuy);
        assert(goodSell > badSell);
        assert(State.variables.districtReputationHistory.length >= 2);

        setup.Reputation.bastion.set(-500, "regression-bastion-low");
        assert.equal(setup.Reputation.bastion.get(), -100);
        assert.equal(setup.Reputation.bastion.band(), "notorious");
        setup.Reputation.bastion.set(500, "regression-bastion-high");
        assert.equal(setup.Reputation.bastion.get(), 100);
        assert.equal(setup.Reputation.bastion.band(), "respected");
        assert(State.variables.bastionReputationHistory.length >= 2);
    });
    testAt(113, "reopening a conversation at the same moment preserves its session while time creates a new one", () => {
        reset({ day: 2, hour: 11, minute: 20 });
        const person = { id: "conversation-session-person", age: 30, isMinor: false, occupation: "worker", personality: {}, traits: [], state: { mood: "neutral" } };
        const first = setup.NPC.beginConversation(person);
        setup.SocialActions.markUsed(person, "friendlyGesture");
        const reopened = setup.NPC.beginConversation(person);
        assert.equal(reopened.serial, first.serial);
        assert.equal(setup.SocialActions.wasUsed(person, "friendlyGesture"), true);
        setup.WorldState.setMinute(21);
        const later = setup.NPC.beginConversation(person);
        assert.equal(later.serial, first.serial + 1);
        assert.equal(setup.SocialActions.wasUsed(person, "friendlyGesture"), false);
    });
    testAt(113.05, "conversation time scales with how much the player actually does", () => {
        reset({ day: 2, hour: 11, minute: 0 });
        const person = { id: "conversation-duration-person", age: 30, isMinor: false, occupation: "worker", personality: {}, traits: [], state: { mood: "neutral" } };
        setup.NPC.beginConversation(person);
        ["askName", "askWork", "compliment"].forEach(action => setup.NPC.noteConversationAction(person, action));
        assert.equal(setup.NPC.conversationDuration(person), 30);
        const before = setup.WorldState.absoluteMinute();
        setup.NPC.finishConversation(person);
        assert.equal(setup.WorldState.absoluteMinute(), before + 30);

        setup.NPC.beginConversation(person);
        ["askName", "askWork", "compliment", "joke", "personalQuestion", "flirt"].forEach(action => setup.NPC.noteConversationAction(person, action));
        assert.equal(setup.NPC.conversationDuration(person), 45);
    });

    testAt(113.075, "empathetic conversation follow-up has localized copy and uses Empathy instead of Intimidation", () => {
        reset();
        const originalPlayerSkillValue = setup.NPC.playerSkillValue;
        setup.NPC.playerSkillValue = skillId => ({ empathy: 2, deception: 1, intimidation: 0, persuasion: 0, composure: 1 }[skillId] || 0);
        const methods = Array.from(setup.NPC.availableConversationMethods());
        setup.NPC.playerSkillValue = originalPlayerSkillValue;
        assert(methods.some(method => method.id === "empathy" && method.value === 2));
        for (const language of ["en", "fr", "es", "hu"]) {
            const value = setup.translations[language]["conversation.convince.empathy"];
            assert.equal(typeof value, "string", `${language} is missing conversation.convince.empathy`);
            assert(value.includes("{value}"), `${language} empathy label must expose the skill value`);
        }

        const originalScore = setup.InteractionResolution.score;
        let captured = null;
        setup.InteractionResolution.score = (_person, options) => { captured = options; return { total: 17 }; };
        try {
            assert.equal(setup.NPC.convincingMethodScore({ personality: {} }, "name", "empathy", 6), 17);
        } finally {
            setup.InteractionResolution.score = originalScore;
        }
        assert.equal(captured.action, "persuade");
        assert.equal(captured.skills.empathy, 7);
        assert.equal(captured.skills.composure, 2);
        assert.equal(captured.skills.intimidation, undefined);
    });

    testAt(113.1, "voluntary social actions cannot be repeated on the same person for three in-game hours", () => {
        reset({ day: 2, hour: 11, minute: 20, bastionMapSeen: true, locationId: 4 });
        const person = {
            id: "conversation-cooldown-person", age: 30, isMinor: false, occupation: "worker", personality: {}, traits: [],
            state: { currentLocation: 4, currentVenue: null, activity: "resting", mood: "neutral" },
            playerRelation: { familiarity: 20, affinity: 20, trust: 20, respect: 10, fear: 0, attraction: 0, romance: 0, resentment: 0 }
        };
        setup.NPC.beginConversation(person);
        const originalTestScore = setup.SocialActions.testScore;
        setup.SocialActions.testScore = () => ({ success: true, chance: 95, roll: 1 });
        try {
            setup.SocialActions.resolveAction(person, "compliment");
        } finally {
            setup.SocialActions.testScore = originalTestScore;
        }
        assert.equal(setup.SocialActions.actionCooldownRemaining(person, "compliment"), 180);
        assert.equal(setup.SocialActions.actionAvailable(person, setup.SocialActions.actionDefinition("compliment"), {}), false);
        assert.equal(setup.SocialActions.actionAvailable(person, setup.SocialActions.actionDefinition("joke"), { relation: person.playerRelation, profile: setup.SocialActions.ensureProfile(person) }), true, "A different social action remains possible in the same conversation");

        setup.NPC.finishConversation(person);
        setup.NPC.beginConversation(person);
        const reopenedIds = setup.SocialActions.availableConversationActions(person).flatMap(group => group.actions.map(action => action.id));
        assert.equal(reopenedIds.includes("compliment"), false, "Closing and reopening the conversation after fifteen minutes must not reset the cooldown");
        setup.WorldState.advanceClock(164);
        assert.equal(setup.SocialActions.actionCooldownRemaining(person, "compliment"), 1);
        setup.WorldState.advanceClock(1);
        const afterThreeHours = setup.SocialActions.availableConversationActions(person).flatMap(group => group.actions.map(action => action.id));
        assert(afterThreeHours.includes("compliment"), "The action becomes available again exactly three hours after it was used");
    });
    testAt(113.2, "successful date proposals launch immediately only for impulsive off-duty adults", () => {
        reset({ day: 3, hour: 18, minute: 0, bastionMapSeen: true, locationId: 4 });
        const person = {
            id: "romance-direct-person", firstName: "Riva", lastName: "Kovac", age: 29, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "unemployed", workLocation: null, shift: null,
            personality: { aggression: 85, sociability: 82, courage: 80, suspicion: 20, discipline: 30, empathy: 45, honesty: 50, ambition: 55, jealousy: 40 },
            traits: ["reckless", "hotTempered", "sociable"], socialLinks: [],
            state: { currentLocation: 4, currentVenue: null, activity: "socialising", mood: "neutral" },
            playerRelation: { familiarity: 40, affinity: 45, trust: 35, respect: 10, fear: 0, attraction: 40, romance: 25, resentment: 0 },
            behaviourProfile: { version: 1, dimensions: { opportunism: 40, loyalty: 40, vindictiveness: 55, riskTolerance: 88, dominance: 82, compassion: 45 }, motivations: ["affection", "curiosity", "status"] }
        };
        const result = setup.RomanceDates.resolveSuccessfulProposal(person);
        assert.equal(result.launchIntimacy, true);
        assert.equal(result.profileId, "rough");
        assert.equal(setup.RomanceDates.appointment(person), null, "An immediate encounter must not create a calendar task");

        person.shift = [1020, 1260];
        person.workLocation = 4;
        assert.equal(setup.RomanceDates.canStartImmediately(person), false, "An impulsive person cannot launch the direct branch while on shift");
        person.shift = null;
        person.workLocation = null;
        person.state.activity = "working";
        assert.equal(setup.RomanceDates.canStartImmediately(person), false, "Explicit work activity must also block the direct branch outside a nominal shift");
        person.state.activity = "secretAssembly";
        assert.equal(setup.RomanceDates.canStartImmediately(person), false, "A secret meeting must block the direct branch even for an impulsive person");
    });

    testAt(113.3, "romantic date proposals create a real fifteen-minute-grid appointment and task", () => {
        reset({ day: 3, hour: 12, minute: 0, bastionMapSeen: true, locationId: 4, tasks: [] });
        const person = {
            id: "romance-planned-person", firstName: "Mara", lastName: "Varga", age: 31, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "clerk", workLocation: 11, shift: [420, 900],
            personality: { aggression: 20, sociability: 55, courage: 45, suspicion: 45, discipline: 75, empathy: 82, honesty: 70, ambition: 45, jealousy: 30 },
            traits: ["romantic", "patient", "kind"], socialLinks: [],
            state: { currentLocation: 11, currentVenue: null, activity: "working", mood: "neutral" },
            playerRelation: { familiarity: 45, affinity: 50, trust: 45, respect: 15, fear: 0, attraction: 38, romance: 35, resentment: 0 },
            behaviourProfile: { version: 1, dimensions: { opportunism: 20, loyalty: 75, vindictiveness: 15, riskTolerance: 30, dominance: 25, compassion: 85 }, motivations: ["affection", "duty", "security"] }
        };
        const result = setup.RomanceDates.resolveSuccessfulProposal(person);
        const appointment = setup.RomanceDates.appointment(person);
        assert.equal(Boolean(result.launchIntimacy), false);
        assert(appointment && appointment.status === "scheduled");
        assert.equal(appointment.scheduledAbsolute % 15, 0);
        assert.equal(appointment.windowStartAbsolute, appointment.scheduledAbsolute - 60);
        assert(["BastionCentralSquare", "BastionCommunalRestaurant", "BastionLowerRestaurant", "BastionLowerBar"].includes(appointment.passage));
        const task = setup.WorldState.tasks().find(entry => entry.id === appointment.taskId);
        assert(task && task.status === "active");
        assert.equal(task.descriptionValues.place, appointment.place);
        assert.equal(task.descriptionValues.time, `${String(appointment.hour).padStart(2, "0")}:${String(appointment.minute).padStart(2, "0")}`);
        assert.equal(setup.RomanceDates.hasPending(person), true);
        for (let minute = appointment.windowStartAbsolute; minute < appointment.scheduledAbsolute + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES; minute += 15) {
            assert.equal(setup.RomanceDates.scheduledCommitmentAt(person, minute), false, `The scheduled rendezvous must remain inside real free time at ${minute}`);
        }
    });

    testAt(113.35, "future rendezvous reject work, worship, secret meetings and the whole arrival-to-intimacy window", () => {
        reset({ day: 3, hour: 12, minute: 0, bastionMapSeen: true, locationId: 4, tasks: [] });
        const person = {
            id: "romance-schedule-commitments", firstName: "Sena", lastName: "Drav", age: 34, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "worker", workLocation: 8, shift: [1020, 1110],
            personality: { aggression: 80, sociability: 78, discipline: 40 }, traits: ["reckless", "hotTempered"], socialLinks: [],
            hiddenAffiliations: { fungalFanatic: true },
            state: { currentLocation: 8, currentVenue: null, activity: "working", mood: "neutral", illness: null, injury: null },
            playerRelation: { familiarity: 40, affinity: 45, trust: 35, respect: 10, fear: 0, attraction: 40, romance: 25, resentment: 0 },
            behaviourProfile: { version: 1, dimensions: { opportunism: 40, loyalty: 40, vindictiveness: 40, riskTolerance: 88, dominance: 82, compassion: 45 }, motivations: ["affection"] }
        };
        assert.equal(setup.RomanceDates.canStartImmediately(person), false, "An impulsive resident who is working must receive a later rendezvous instead");
        const result = setup.RomanceDates.resolveSuccessfulProposal(person);
        const appointment = setup.RomanceDates.appointment(person);
        assert.equal(Boolean(result.launchIntimacy), false);
        assert(appointment && appointment.status === "scheduled", "The occupied impulsive resident must still offer a later appointment");
        for (let minute = appointment.windowStartAbsolute; minute < appointment.scheduledAbsolute + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES; minute += 15) {
            assert.equal(setup.RomanceDates.scheduledCommitmentAt(person, minute), false, "No work, worship, secret gathering, sleep, meal or other hard commitment may overlap a rendezvous window");
        }

        const shiftOverlap = ((3 - 1) * 1440) + 1080;
        assert.equal(setup.RomanceDates.slotAvailableForPerson(person, shiftOverlap), false, "A date whose one-hour early-arrival window overlaps the end of a shift must be rejected");

        person.shift = null;
        person.workLocation = null;
        let secretAbsolute = null;
        for (let day = 3; day <= 8 && secretAbsolute === null; day += 1) {
            for (const minuteOfDay of [1380, 1395, 1410, 1425, 0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165]) {
                const absolute = ((day - 1) * 1440) + minuteOfDay;
                if (setup.NPC.isDuring(minuteOfDay, 1380, 180)
                    && (setup.NPC.slotValueForDay(person, day, minuteOfDay, "secretAssembly") % 100) < 72) {
                    secretAbsolute = absolute;
                    break;
                }
            }
        }
        assert.notEqual(secretAbsolute, null, "The deterministic test resident should have a secret-cell slot in the search horizon");
        assert.equal(setup.RomanceDates.scheduledCommitmentAt(person, secretAbsolute), true, "A secret organisation gathering is not free romantic time");

        person.hiddenAffiliations.fungalFanatic = false;
        let worshipAbsolute = null;
        for (let day = 3; day <= 10 && worshipAbsolute === null; day += 1) {
            person.cultAffiliation = setup.NPC.currentAssemblyCult(day);
            if (setup.NPC.shouldAttendPublicAssembly(person, 1200, day, { ignoreCurrentLocation: true })) {
                worshipAbsolute = ((day - 1) * 1440) + 1200;
            }
        }
        assert.notEqual(worshipAbsolute, null, "The deterministic test resident should have a public worship slot in the search horizon");
        assert.equal(setup.RomanceDates.scheduledCommitmentAt(person, worshipAbsolute), true, "Public worship is not free romantic time");
    });

    testAt(113.4, "scheduled rendezvous are available only in the exact passage from one hour before until the stated time", () => {
        reset({ day: 4, hour: 18, minute: 0, bastionMapSeen: true, locationId: 4, tasks: [] });
        const person = {
            id: "romance-window-person", firstName: "Ivo", lastName: "Dalen", age: 33, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "vendor", workLocation: 4, shift: [420, 1080],
            personality: {}, traits: ["romantic"], socialLinks: [],
            state: { currentLocation: 4, currentVenue: null, activity: "resting", mood: "neutral" },
            playerRelation: { familiarity: 40, affinity: 45, trust: 40, respect: 10, fear: 0, attraction: 35, romance: 30, resentment: 0 }
        };
        setup.SocialActions.ensureProfile(person).memory.romanceDate = {
            version: 1, personId: person.id, status: "scheduled", scheduledAbsolute: setup.WorldState.absoluteMinute() + 60,
            windowStartAbsolute: setup.WorldState.absoluteMinute(), locationId: 10, passage: "BastionLowerBar", venueId: "lowerBar",
            day: 4, hour: 19, minute: 0, place: "Bar", taskId: "romance-window-task", profileId: "gentle"
        };
        State.passage = "BastionLowerDistrict";
        const originalOpen = setup.RomanceDates.openIntimacy;
        const originalPersonById = setup.NPC.personById;
        setup.NPC.personById = id => id === person.id ? person : originalPersonById(id);
        setup.RomanceDates.openIntimacy = () => true;
        try {
            assert.equal(setup.RomanceDates.startScheduledMeeting(person.id), false, "The parent district must not count as the nested bar");
            State.passage = "BastionLowerBar";
            assert.equal(setup.RomanceDates.currentWindow(setup.RomanceDates.appointment(person)), true);
            assert.equal(setup.RomanceDates.startScheduledMeeting(person.id), true);
        } finally {
            setup.RomanceDates.openIntimacy = originalOpen;
            setup.NPC.personById = originalPersonById;
        }
        setAbsoluteMinute(setup.RomanceDates.appointment(person).scheduledAbsolute + 15, 10);
        assert.equal(setup.RomanceDates.currentWindow(setup.RomanceDates.appointment(person)), false, "The meeting option closes after the exact appointment time");
    });

    testAt(113.5, "runtime intimacy refuses ineligible participants and date venues expose the rendezvous action", () => {
        reset({ day: 2, hour: 18, minute: 0 });
        const minor = { id: "romance-minor", age: 17, romanceEligible: false, sexualContentEligible: false };
        const originalPersonById = setup.NPC.personById;
        setup.NPC.personById = id => id === minor.id ? minor : originalPersonById(id);
        try {
            assert.equal(setup.RomanceDates.openIntimacy(minor.id), false);
        } finally {
            setup.NPC.personById = originalPersonById;
        }
        assert.equal(setup.RomanceDates.ensureEncounterDefinition(), true);
        const definition = setup.InteractiveEncounter.get(setup.RomanceDates.ENCOUNTER_ID);
        const state = setup.InteractiveEncounter.create(definition, { personId: "missing", source: "immediate", profileId: "mixed" });
        assert(setup.InteractiveEncounter.actions(definition, state).some(action => action.id === "runtimeStop"), "Runtime intimacy must always expose an explicit stop action");
        for (const file of [
            "35-central-square/00-central-square.twee",
            "36-communal-restaurant/00-communal-restaurant.twee",
            "50-housing/30-lower-venues.twee"
        ]) {
            const text = fs.readFileSync(path.join(PASSAGES, file), "utf8");
            assert(text.includes("<<romancedateaction>>"), `${file} must render scheduled rendezvous actions`);
        }
    });

    testAt(113.6, "missed romantic rendezvous fail the calendar task once and carry relationship consequences", () => {
        reset({ day: 5, hour: 18, minute: 0, tasks: [], npcPopulation: [] });
        const person = setup.NPC.ensurePopulation().find(entry => entry && entry.alive !== false && Number(entry.age) >= 18 && entry.romanceEligible && entry.sexualContentEligible);
        assert(person, "A generated adult romance-eligible resident is required");
        person.playerRelation = { familiarity: 40, affinity: 30, trust: 25, respect: 10, fear: 0, attraction: 25, romance: 20, resentment: 0 };
        const scheduled = setup.WorldState.absoluteMinute() + 60;
        setup.SocialActions.ensureProfile(person).memory.romanceDate = {
            version: 1, personId: person.id, status: "scheduled", scheduledAbsolute: scheduled,
            windowStartAbsolute: scheduled - 60, locationId: 4, passage: "BastionCentralSquare",
            day: 5, hour: 19, minute: 0, place: "Square", taskId: "romance-missed-task", profileId: "mixed"
        };
        setup.WorldState.tasks().push({ id: "romance-missed-task", status: "active", deadline: { day: 5, hour: 19, minute: 0 } });
        setAbsoluteMinute(scheduled + 15, 4);
        setup.RomanceDates.onTimeStep();
        assert.equal(setup.RomanceDates.appointment(person).status, "missed");
        assert.equal(setup.WorldState.tasks().find(task => task.id === "romance-missed-task").status, "failed");
        assert(person.playerRelation.affinity < 30 && person.playerRelation.romance < 20);
        const after = { ...person.playerRelation };
        setup.RomanceDates.onTimeStep();
        assert.deepEqual(person.playerRelation, after, "A missed appointment must not apply its penalty twice");
    });

    testAt(113.7, "romantic encounter resolution completes scheduled tasks and advances only fifteen-minute-grid time", () => {
        reset({ day: 6, hour: 20, minute: 0, tasks: [] });
        const person = {
            id: "romance-finalize-person", firstName: "Ari", lastName: "Sol", age: 30, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "worker", personality: {}, traits: [], socialLinks: [],
            state: { currentLocation: 4, currentVenue: null, activity: "resting", mood: "neutral" },
            playerRelation: { familiarity: 40, affinity: 30, trust: 30, respect: 10, fear: 0, attraction: 30, romance: 25, resentment: 0 }
        };
        const now = setup.WorldState.absoluteMinute();
        setup.SocialActions.ensureProfile(person).memory.romanceDate = {
            version: 1, personId: person.id, status: "inProgress", scheduledAbsolute: now, windowStartAbsolute: now - 60,
            locationId: 4, passage: "BastionCentralSquare", day: 6, hour: 20, minute: 0, place: "Square",
            taskId: "romance-finalize-task", profileId: "mixed"
        };
        setup.WorldState.tasks().push({ id: "romance-finalize-task", status: "active", deadline: { day: 6, hour: 20, minute: 0 } });
        const originalPersonById = setup.NPC.personById;
        setup.NPC.personById = id => id === person.id ? person : originalPersonById(id);
        try {
            const scheduledState = { personId: person.id, source: "scheduled", ending: "sharedClimax" };
            assert.equal(setup.RomanceDates.finalizeEncounter(scheduledState), true);
            assert.equal(setup.WorldState.absoluteMinute(), now + 90);
            assert.equal(setup.RomanceDates.appointment(person).status, "completed");
            assert.equal(setup.WorldState.tasks().find(task => task.id === "romance-finalize-task").status, "completed");
            const afterScheduled = setup.WorldState.absoluteMinute();
            const immediateState = { personId: person.id, source: "immediate", ending: "stop" };
            assert.equal(setup.RomanceDates.finalizeEncounter(immediateState), true);
            assert.equal(setup.WorldState.absoluteMinute(), afterScheduled + 60);
            assert.equal(setup.WorldState.absoluteMinute() % 15, 0);
            assert.equal(setup.NPCDesires.ensure(person).lastIntimacyAbsolute, setup.WorldState.absoluteMinute(), "Completed intimacy must satisfy the resident's hidden sexual need at the end of the encounter");
        } finally {
            setup.NPC.personById = originalPersonById;
        }
    });

    testAt(113.8, "successful date fallback dialogue no longer promises that time and place will be decided later", () => {
        const forbidden = [
            "A time and place can be settled later.",
            "Le moment et le lieu pourront être décidés plus tard.",
            "Podréis acordar más tarde una hora y un lugar.",
            "Az időpontot és a helyet később is egyeztethetitek."
        ];
        const sources = [10, 11, 12, 13].map(index => fs.readFileSync(path.join(JAVASCRIPT, `60-social/${index}-social-dialogue-${index === 10 ? "en" : index === 11 ? "fr" : index === 12 ? "es" : "hu"}.js`), "utf8"));
        forbidden.forEach(phrase => sources.forEach(source => assert.equal(source.includes(phrase), false)));
    });

    testAt(113.85, "adult NPC desire can initiate sex or romance while inhibition suppresses shy approaches", () => {
        reset({ day: 7, hour: 14, minute: 0, bastionMapSeen: true, locationId: 4, tasks: [] });
        const makePerson = (id, traits, relation, dimensions) => ({
            id, firstName: id, lastName: "Test", age: 30, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "unemployed", workLocation: null, shift: null,
            personality: { aggression: 50, sociability: 50, courage: 50, suspicion: 40, discipline: 45, empathy: 55, honesty: 50, ambition: 45, jealousy: 40 },
            traits: traits.slice(), socialLinks: [],
            state: { currentLocation: 4, currentVenue: null, activity: "socialising", mood: "neutral" },
            playerRelation: Object.assign({ familiarity: 0, affinity: 0, trust: 0, respect: 0, fear: 0, attraction: 0, romance: 0, resentment: 0 }, relation),
            behaviourProfile: { version: 1, dimensions: Object.assign({ opportunism: 40, loyalty: 45, vindictiveness: 35, riskTolerance: 50, dominance: 50, compassion: 55 }, dimensions), motivations: ["affection", "curiosity", "status"] }
        });
        const originalAppearance = setup.NPC.playerAppearanceScore;
        setup.NPC.playerAppearanceScore = () => 20;
        try {
            const direct = makePerson("desire-direct", ["reckless", "hotTempered", "domineering", "sociable"], { familiarity: 1, affinity: 5 }, { riskTolerance: 95, dominance: 96 });
            direct.personality.aggression = 90;
            direct.personality.sociability = 90;
            direct.personality.courage = 90;
            direct.personality.discipline = 15;
            direct.desireProfile = {
                version: 1, sexualDrive: 98, noveltySeeking: 95, inhibition: 5, attachmentNeed: 30,
                sexCompulsion: true, compulsionPotential: 95, lastIntimacyAbsolute: 0, lastSatisfactionAbsolute: 0,
                lastSexualApproachAbsolute: null, lastRomanticApproachAbsolute: null
            };
            const directMetrics = setup.NPCDesires.sexualApproachMetrics(direct);
            assert.equal(directMetrics.eligible, true);
            assert.equal(directMetrics.strangerEligible, true, "A sexually compulsive adult may approach a barely-known player when physical attraction is high");
            assert(directMetrics.chance >= 70, "Dominance, impulsiveness, craving and physical attraction should make a blunt approach likely");

            let directInitiative = null;
            for (let day = 7; day <= 20 && !directInitiative; day += 1) {
                setAbsoluteMinute((day - 1) * 1440 + 14 * 60, 4);
                directInitiative = setup.NPCDesires.initiativeFor(direct);
            }
            assert(directInitiative && directInitiative.type === "sexualApproach", "A strong enough adult desire must be able to generate a spontaneous sexual invitation");

            const shy = makePerson("desire-shy", ["quiet", "cautious", "anxious"], { familiarity: 35, affinity: 35, attraction: 35 }, { riskTolerance: 35, dominance: 20 });
            shy.personality.sociability = 18;
            shy.personality.courage = 25;
            shy.personality.discipline = 80;
            shy.desireProfile = {
                version: 1, sexualDrive: 98, noveltySeeking: 35, inhibition: 95, attachmentNeed: 65,
                sexCompulsion: false, compulsionPotential: 55, lastIntimacyAbsolute: 0, lastSatisfactionAbsolute: 0,
                lastSexualApproachAbsolute: null, lastRomanticApproachAbsolute: null
            };
            const shyMetrics = setup.NPCDesires.sexualApproachMetrics(shy);
            assert(shyMetrics.chance < directMetrics.chance / 2, "Strong desire must not erase the behavioural brake of a shy/cautious person");

            const loving = makePerson("desire-loving", ["romantic", "kind", "patient"], { familiarity: 65, affinity: 72, trust: 60, attraction: 35, romance: 78 }, { riskTolerance: 28, dominance: 24, loyalty: 82, compassion: 90 });
            loving.personality.empathy = 90;
            loving.personality.discipline = 72;
            loving.desireProfile = {
                version: 1, sexualDrive: 10, noveltySeeking: 18, inhibition: 50, attachmentNeed: 96,
                sexCompulsion: false, compulsionPotential: 20, lastIntimacyAbsolute: setup.WorldState.absoluteMinute(), lastSatisfactionAbsolute: setup.WorldState.absoluteMinute(),
                lastSexualApproachAbsolute: null, lastRomanticApproachAbsolute: null
            };
            const loveMetrics = setup.NPCDesires.romanticApproachMetrics(loving);
            assert.equal(loveMetrics.eligible, true);
            assert(loveMetrics.chance >= 35, "A resident who is strongly attached to the player should sometimes seek them out on their own");
            let romanticInitiative = null;
            for (let day = 7; day <= 28 && (!romanticInitiative || romanticInitiative.type !== "romanticApproach"); day += 1) {
                setAbsoluteMinute((day - 1) * 1440 + 14 * 60, 4);
                loving.desireProfile.lastSatisfactionAbsolute = setup.WorldState.absoluteMinute();
                romanticInitiative = setup.NPCDesires.initiativeFor(loving);
            }
            assert(romanticInitiative && romanticInitiative.type === "romanticApproach");

            const minor = makePerson("desire-minor", ["reckless"], { familiarity: 50, affinity: 50 }, { riskTolerance: 90, dominance: 90 });
            minor.age = 17;
            minor.isMinor = true;
            minor.sexualContentEligible = false;
            assert.equal(setup.NPCDesires.ensure(minor), null, "The autonomous desire system must never create sexual content for a minor");

            const hiddenAtVenue = makePerson("desire-hidden", ["reckless"], { familiarity: 30, affinity: 30 }, { riskTolerance: 80, dominance: 80 });
            hiddenAtVenue.state.currentVenue = "fungalCell";
            assert.equal(setup.NPCInitiatives.matchesExactPublicPlace(hiddenAtVenue, 4, "BastionCentralSquare"), false, "A resident inside a nested/private venue must not approach the player from its parent district");
        } finally {
            setup.NPC.playerAppearanceScore = originalAppearance;
        }
    });

    testAt(113.9, "rejection reactions depend on temperament and coercion never launches the consensual intimacy scene", () => {
        reset({ day: 9, hour: 22, minute: 0, bastionMapSeen: true, locationId: 10, tasks: [] });
        const makePerson = (id, traits, relation, dimensions, personality) => ({
            id, firstName: id, lastName: "Test", age: 31, isMinor: false,
            romanceEligible: true, sexualContentEligible: true, occupation: "unemployed", workLocation: null, shift: null,
            personality: Object.assign({ aggression: 50, sociability: 55, courage: 55, suspicion: 35, discipline: 45, empathy: 50, honesty: 45, ambition: 50, jealousy: 50 }, personality),
            traits: traits.slice(), socialLinks: [],
            knowledge: { name: true, nameLevel: 2, occupation: false, occupationLevel: 1, family: false, traits: [] },
            state: { currentLocation: 10, currentVenue: null, activity: "socialising", mood: "neutral" },
            playerRelation: Object.assign({ familiarity: 25, affinity: 20, trust: 10, respect: 0, fear: 0, attraction: 35, romance: 10, resentment: 0 }, relation),
            behaviourProfile: { version: 1, dimensions: Object.assign({ opportunism: 45, loyalty: 35, vindictiveness: 45, riskTolerance: 55, dominance: 50, compassion: 50 }, dimensions), motivations: ["power", "curiosity", "status"] }
        });

        const aggressive = makePerson(
            "coercive-aggressive",
            ["reckless", "hotTempered", "domineering", "manipulative", "resentful"],
            { familiarity: 55, affinity: 15 },
            { opportunism: 85, vindictiveness: 92, riskTolerance: 95, dominance: 96, compassion: 12 },
            { aggression: 94, courage: 92, discipline: 12, empathy: 12, jealousy: 82 }
        );
        aggressive.desireProfile = {
            version: 1, sexualDrive: 99, noveltySeeking: 96, inhibition: 4, attachmentNeed: 20,
            sexCompulsion: true, compulsionPotential: 98, lastIntimacyAbsolute: 0, lastSatisfactionAbsolute: 0,
            lastSexualApproachAbsolute: null, lastRomanticApproachAbsolute: null
        };
        const aggressiveMetrics = setup.NPCDesires.refusalReactionMetrics(aggressive, "sexualApproach");
        assert.equal(aggressiveMetrics.eligible, true);
        assert(aggressiveMetrics.chance >= 70, "A dominant, vindictive, sexually compulsive hot-tempered resident should have a high chance to reject the player's boundary");
        assert(["force", "blackmail", "manipulation", "intimidation", "retaliation"].includes(aggressiveMetrics.kind));

        const gentle = makePerson(
            "coercive-gentle",
            ["quiet", "cautious", "patient", "kind"],
            { familiarity: 60, affinity: 70, trust: 60 },
            { opportunism: 10, vindictiveness: 5, riskTolerance: 20, dominance: 12, compassion: 96 },
            { aggression: 8, courage: 35, discipline: 90, empathy: 96, jealousy: 20 }
        );
        gentle.desireProfile = {
            version: 1, sexualDrive: 90, noveltySeeking: 20, inhibition: 95, attachmentNeed: 85,
            sexCompulsion: false, compulsionPotential: 35, lastIntimacyAbsolute: 0, lastSatisfactionAbsolute: 0,
            lastSexualApproachAbsolute: null, lastRomanticApproachAbsolute: null
        };
        const gentleMetrics = setup.NPCDesires.refusalReactionMetrics(gentle, "sexualApproach");
        assert(gentleMetrics.chance < aggressiveMetrics.chance / 4, "High desire alone must not make a shy, empathetic resident coercive");

        const minor = makePerson("coercive-minor", ["hotTempered"], {}, { dominance: 100, vindictiveness: 100 }, { aggression: 100 });
        minor.age = 17;
        minor.isMinor = true;
        minor.sexualContentEligible = false;
        assert.equal(setup.NPCDesires.refusalReactionMetrics(minor, "sexualApproach").eligible, false);

        const originalReaction = setup.NPCDesires.refusalReaction;
        const originalOpenCoercion = setup.NPCInitiatives.openCoerciveRefusal;
        let opened = null;
        setup.NPCDesires.refusalReaction = () => ({ coercive: true, kind: "blackmail", score: 88, chance: 80 });
        setup.NPCInitiatives.openCoerciveRefusal = (instance, person, reaction) => {
            opened = { instance, person, reaction };
            return "coercion-opened";
        };
        try {
            const result = setup.NPCInitiatives.resolveDesireApproach({ initiativeType: "sexualApproach" }, aggressive, "decline");
            assert.equal(result, "coercion-opened");
            assert(opened && opened.reaction.kind === "blackmail", "A coercive resident must enter a second refusal confrontation instead of the generic polite-decline result");
        } finally {
            setup.NPCDesires.refusalReaction = originalReaction;
            setup.NPCInitiatives.openCoerciveRefusal = originalOpenCoercion;
        }

        const originalFinish = setup.NPCInitiatives.finish;
        const originalOpenIntimacy = setup.RomanceDates.openIntimacy;
        let intimacyCalls = 0;
        setup.NPCInitiatives.finish = () => true;
        setup.RomanceDates.openIntimacy = () => { intimacyCalls += 1; return true; };
        try {
            const before = setup.WorldState.absoluteMinute();
            setup.PlayerState.setStress(10);
            const profile = setup.NPCDesires.ensure(aggressive);
            profile.lastIntimacyAbsolute = Math.max(1, before - 300);
            profile.lastSatisfactionAbsolute = 0;
            const intimacyBefore = profile.lastIntimacyAbsolute;
            setup.NPCInitiatives.resolveCoerciveRefusal({ initiativeType: "sexualApproach" }, aggressive, { kind: "blackmail", score: 88 }, "yield");
            assert.equal(setup.WorldState.absoluteMinute(), before + 60, "Yielding under pressure still uses the fifteen-minute world-time grid");
            assert.equal(setup.PlayerState.stress(), 24);
            assert.equal(intimacyCalls, 0, "Coerced compliance must never enter the consensual interactive intimacy tool");
            assert.equal(profile.lastIntimacyAbsolute, intimacyBefore, "Coercion must not be recorded as mutual intimacy");
            assert.equal(profile.lastSatisfactionAbsolute, setup.WorldState.absoluteMinute(), "The coercive resident's craving may be satisfied without rewriting the event as consensual intimacy");
            assert(setup.NPCMemory.ensure(aggressive).entries.some(entry => entry.type === "playerYieldedToCoercion"));
        } finally {
            setup.NPCInitiatives.finish = originalFinish;
            setup.RomanceDates.openIntimacy = originalOpenIntimacy;
        }

        const grudgeBefore = setup.NPCBehaviour.grudgeScore(aggressive);
        setup.NPCInitiatives.recordCoerciveDefiance(aggressive, { kind: "retaliation" }, 10);
        setup.Reputation.individual.change(aggressive, { resentment: 20 });
        assert(setup.NPCBehaviour.grudgeScore(aggressive) > grudgeBefore, "Holding a boundary against a vindictive resident must feed the existing grudge/retaliation system");
    });

    testAt(114, "temporary and invited Upper District access expires exactly with world time", () => {
        reset({ day: 3, hour: 10, minute: 0, playerHousing: { assigned: false, type: "none", locationId: 10 } });
        assert.equal(setup.UpperDistrict.hasAccess(), false);
        setup.UpperDistrict.grantTemporaryAccess("regression", 30);
        assert.equal(setup.UpperDistrict.hasTemporaryAccess(), true);
        assert.equal(setup.UpperDistrict.hasAccess(), true);
        setup.WorldState.advanceClock(30);
        assert.equal(setup.UpperDistrict.hasTemporaryAccess(), false, "Access expires at the exact expiry minute");
        setup.UpperDistrict.grantInvitation({ id: "resident-x" }, 2);
        assert.equal(setup.UpperDistrict.hasInvitation(), true);
        setup.WorldState.advanceClock((2 * 1440) - 1);
        assert.equal(setup.UpperDistrict.hasInvitation(), true);
        setup.WorldState.advanceClock(1);
        assert.equal(setup.UpperDistrict.hasInvitation(), false);
    });
    testAt(115, "Council permits respect expiration and feed Upper District access without stale privileges", () => {
        reset({ day: 6, hour: 8, minute: 0, playerHousing: { assigned: false, type: "none", locationId: 10 } });
        const council = setup.CouncilHouse.ensure();
        const now = setup.CouncilHouse.absoluteMinute();
        council.permits.upperPass = { granted: true, issuedDay: 6, expiresAt: now + 60 };
        council.permits.archives = { granted: true, issuedDay: 6, expiresAt: 0 };
        assert.equal(setup.CouncilHouse.hasValidPermit("upperPass"), true);
        assert.equal(setup.CouncilHouse.hasValidPermit("archives"), true);
        assert.equal(setup.UpperDistrict.hasAccess(), true);
        setup.WorldState.advanceClock(60);
        assert.equal(setup.CouncilHouse.hasValidPermit("upperPass"), false);
        assert.equal(setup.UpperDistrict.hasAccess(), false);
        assert.equal(setup.CouncilHouse.hasValidPermit("archives"), true, "Permanent permits must not expire");
    });
    testAt(116, "obsolete trade permit is removed from Council definitions and migrated out of old saves", () => {
        reset();
        assert.equal(Object.prototype.hasOwnProperty.call(setup.CouncilHouse.PERMIT_DEFINITIONS, "tradePermit"), false);
        const council = setup.CouncilHouse.ensure();
        council.permits.tradePermit = { granted: true, issuedDay: 1, expiresAt: 999999 };
        assert.equal(Object.prototype.hasOwnProperty.call(setup.CouncilHouse.ensure().permits, "tradePermit"), false, "Legacy trade permits must be purged during state migration");
        for (const file of [
            "00-council-house-texts-en.js",
            "01-council-house-texts-fr.js",
            "02-council-house-texts-es.js",
            "03-council-house-texts-hu.js"
        ]) {
            const source = fs.readFileSync(path.join(JAVASCRIPT, "83-council-house", file), "utf8");
            assert.equal(source.includes("council.permit.tradePermit"), false, `${file} must not retain the removed permit`);
        }
    });
    testAt(117, "Council investigation work is locked until the player is hired as an inspector", () => {
        reset({ infirmaryAssessmentComplete: true });
        const cases = setup.CouncilHouse.currentCases();
        assert(cases.length >= 1 && cases.length <= 4);
        assert.equal(setup.CouncilHouse.inspectorGrade(), -1);
        assert.equal(setup.CouncilHouse.workCase(cases[0].id), false, "Visitors must never be able to work an active case");
        assert.equal(setup.CouncilHouse.ensure().lastResult.key, "council.investigator.case.notEmployed");
    });
    testAt(118, "inspector recruitment checks criminal history before the practical interview", () => {
        reset({ infirmaryAssessmentComplete: true });
        State.variables.character.occupation = "smuggler";
        assert.equal(setup.CouncilHouse.canApplyInspector().reason, "criminalOccupation");

        reset({ infirmaryAssessmentComplete: true });
        State.variables.character.publicBackground = "bandit";
        assert.equal(setup.CouncilHouse.canApplyInspector().reason, "banditBackground");

        reset({ infirmaryAssessmentComplete: true });
        const council = setup.CouncilHouse.ensure();
        council.sanctions.push({ id: "regression-sanction", type: "fine", amount: 3, issuedDay: 1 });
        assert.equal(setup.CouncilHouse.canApplyInspector().reason, "sanctions");
    });
    testAt(119, "a clean applicant can pass the four-question inspector interview and enter grade one", () => {
        reset({ infirmaryAssessmentComplete: true });
        State.variables.character.occupation = "scavenger";
        State.variables.character.publicBackground = "underclass";
        const originalResolve = setup.InteractionResolution.resolve;
        const originalOpen = setup.CouncilHouse.openInspectorInterview;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        setup.CouncilHouse.openInspectorInterview = () => true;
        try {
            assert.equal(setup.CouncilHouse.beginInspectorInterview(), true);
            for (const option of ["compare", "separate", "routes", "timeline"]) {
                setup.CouncilHouse.answerInspectorInterview(option);
            }
            const career = setup.CouncilHouse.inspectorCareer();
            assert.equal(career.grade, 1);
            assert.equal(career.application.status, "accepted");
            assert.equal(setup.WorldState.employment(), "councilInspector1");
            assert.equal(setup.Careers.active().district, "councilHouse");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.CouncilHouse.openInspectorInterview = originalOpen;
        }
    });
    testAt(120, "inspector grades grant the requested library archive and Upper District privileges", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0, playerHousing: { assigned: false, type: "none", locationId: 10 } });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        council.inspectorCareer.lastBorrowDay = -9999;
        assert.equal(setup.CouncilHouse.inspectorCanBorrow(), true);
        const bookId = setup.Learning.availableBookIds().find(id => !setup.Learning.ownsBook(id));
        assert(bookId);
        assert.equal(setup.Learning.borrowBook(bookId), true);
        assert.equal(setup.Learning.isBorrowedBook(bookId), true);
        assert.equal(setup.Learning.ensure().books.borrowed[bookId].dueDay, 15);
        assert.equal(setup.CouncilHouse.inspectorCanBorrow(), false);
        setup.WorldState.setDay(15);
        setup.Learning.ensure();
        assert.equal(setup.Learning.isBorrowedBook(bookId), false, "The fourteen-day loan must expire from inventory");
        assert.equal(setup.CouncilHouse.inspectorCanBorrow(), true, "A new free loan becomes available after fourteen days");

        council.inspectorCareer.grade = 2;
        assert.equal(setup.CouncilHouse.archiveAccessLevel(), 1, "Grade two intentionally grants no archive privilege");
        council.inspectorCareer.grade = 3;
        assert.equal(setup.CouncilHouse.archiveAccessLevel(), 2);
        council.inspectorCareer.grade = 4;
        assert.equal(setup.CouncilHouse.archiveAccessLevel(), 3);
        assert.equal(setup.CouncilHouse.hasPermanentUpperAccess(), true);
        assert.equal(setup.UpperDistrict.hasAccess(), true);
        assert.equal(setup.UpperDistrict.accessKey(), "inspector");
    });
    testAt(121, "weekly investigation boards contain one to four hidden-difficulty cases and rotate with the week", () => {
        reset({ infirmaryAssessmentComplete: true });
        const first = setup.CouncilHouse.currentCases().map(item => ({ id: item.id, templateId: item.templateId }));
        assert(first.length >= 1 && first.length <= 4);
        assert(first.every(item => !Object.prototype.hasOwnProperty.call(item, "difficulty")), "Case records shown to UI must not expose difficulty");
        setup.WorldState.setDay(8);
        const second = setup.CouncilHouse.currentCases();
        assert(second.length >= 1 && second.length <= 4);
        assert(second.every(item => item.id.startsWith("case-1-")));
        assert(setup.CouncilHouse.ensure().caseBoard.history.length >= first.length, "Previous weekly cases must leave the active board");
    });
    testAt(122, "case sessions pay the daily allowance once, defer the case fee and grant normal work learning even when the investigation roll fails", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        setup.CouncilHouse.syncInspectorEmployment();
        const caseRecord = setup.CouncilHouse.currentCases()[0];
        const step = setup.CouncilHouse.caseStep(caseRecord);
        const option = step.options[0];
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        const originalGrantWork = setup.Learning.grantWork;
        let learnedSkills = null;
        setup.InteractionResolution.resolve = () => ({ outcome: "failure", success: false, chance: 30, roll: 90 });
        setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
        setup.Survival.activityCompletionRatio = () => 1;
        setup.Learning.grantWork = skills => {
            learnedSkills = Array.from(skills);
            return { source: "work", entries: [] };
        };
        try {
            const beforeTokens = setup.Economy.tokens();
            const beforeShifts = council.inspectorCareer.shifts;
            assert.equal(setup.CouncilHouse.resolveCaseChoice(caseRecord.id, option.id), true);
            assert.equal(council.inspectorCareer.shifts, beforeShifts + 1);
            // Balance v0.3.93: the first session of the day pays the daily allowance, only once.
            const allowance = setup.CouncilHouse.caseWorkPay();
            assert(allowance > 0);
            assert.equal(setup.Economy.tokens(), beforeTokens + allowance);
            setup.CouncilHouse.resolveCaseChoice(caseRecord.id, option.id);
            assert.equal(setup.Economy.tokens(), beforeTokens + allowance, "the allowance is paid once per day");
            assert.deepEqual(learnedSkills.sort(), Object.keys(option.skills).sort(), "Failed casework must still use the same work-learning mechanic as other jobs");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
            setup.Learning.grantWork = originalGrantWork;
        }
    });
    testAt(122.1, "every grade-one investigation option has a localized narrative finding", () => {
        const languages = ["en", "fr", "es", "hu"];
        let count = 0;
        for (const [templateId, definition] of Object.entries(setup.CouncilHouse.CASE_TEMPLATES)) {
            for (const step of definition.steps || []) {
                for (const option of step.options || []) {
                    count += 1;
                    const key = `council.investigator.case.${templateId}.finding.${step.id}.${option.id}`;
                    for (const language of languages) {
                        const table = setup.translations[language] || {};
                        assert.equal(typeof table[key], "string", `${language} missing ${key}`);
                        assert(table[key].trim().length >= 24, `${language} finding is too thin for ${key}`);
                    }
                }
            }
        }
        assert.equal(count, 72, "The eight routine cases should expose a concrete finding for all 72 investigation choices");
    });
    testAt(122.2, "grade-one casework stores readable findings and carries them into the case notebook", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        setup.CouncilHouse.syncInspectorEmployment();
        const record = {
            id: "routine-finding-regression", templateId: "missingTools", week: setup.CouncilHouse.caseWeek(), status: "open",
            progress: 0, required: 3, stepIndex: 0, sessions: 0, result: null, actors: {}, choices: []
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
        setup.Survival.activityCompletionRatio = () => 1;
        try {
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "marks"), true);
            assert.equal(record.choices.length, 1);
            assert.equal(record.choices[0].findingKey, "council.investigator.case.missingTools.finding.workbench.marks");
            const findings = setup.CouncilHouse.caseFindings(record);
            assert.equal(findings.length, 1);
            assert.equal(findings[0].recorded, true);
            assert(findings[0].text.includes("proper key"), "A successful search must explain what the investigator actually found");
            assert(setup.t(council.lastResult.key, council.lastResult.values || {}).includes(findings[0].text), "The immediate work result must surface the same finding shown in the notebook");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
        }
    });
    testAt(122.3, "failed grade-one checks still leave an explicit weak lead instead of an empty XP-only result", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        setup.CouncilHouse.syncInspectorEmployment();
        const record = {
            id: "routine-weak-finding-regression", templateId: "missingTools", week: setup.CouncilHouse.caseWeek(), status: "open",
            progress: 0, required: 3, stepIndex: 0, sessions: 0, result: null, actors: {}, choices: []
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        setup.InteractionResolution.resolve = () => ({ outcome: "failure", success: false, chance: 30, roll: 90 });
        setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
        setup.Survival.activityCompletionRatio = () => 1;
        try {
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "foreman"), true);
            const findings = setup.CouncilHouse.caseFindings(record);
            assert.equal(findings.length, 1);
            assert.equal(findings[0].recorded, false);
            assert(findings[0].text.length > 30);
            assert.equal(record.progress, 0, "A failed zero-evidence option must remain an unconfirmed lead rather than recorded evidence");
            assert(setup.t(council.lastResult.key, council.lastResult.values || {}).includes(findings[0].text));
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
        }
    });
    testAt(122.4, "grade-one case notes are rendered on the dossier and repeated before the final conclusion", () => {
        reset({ infirmaryAssessmentComplete: true });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        const record = {
            id: "routine-note-ui-regression", templateId: "phantomRations", week: setup.CouncilHouse.caseWeek(), status: "open",
            progress: 4, required: 4, stepIndex: 0, sessions: 1, result: null, actors: {},
            choices: [{ step: "seals", option: "compare", outcome: "success", evidence: 1 }, { step: "queue", option: "watch", outcome: "success", evidence: 1 }, { step: "ledger", option: "signatures", outcome: "success", evidence: 2 }]
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const expected = setup.CouncilHouse.caseFindingText(record, "ledger", "signatures");
        const host = context.document.createElement("div");
        assert.equal(setup.CouncilHouse.appendRoutineCaseFindings(host, record), true);
        const rendered = flattenDom(host).map(node => String(node.textContent || "")).join(" ");
        assert(rendered.includes(expected), "The dossier card must display the concrete clue text");
        assert(rendered.includes(setup.t("council.investigator.case.findings.recorded")));

        const originalOpen = setup.GameModal.open;
        let modalText = "";
        setup.GameModal.open = (_title, renderContent) => {
            const content = context.document.createElement("div");
            renderContent(content);
            modalText = flattenDom(content).map(node => String(node.textContent || "")).join(" ");
            return content;
        };
        try {
            assert.equal(setup.CouncilHouse.openCaseResolution(record.id), true);
            assert(modalText.includes(expected), "The final suspect choice must be preceded by the accumulated investigation notes");
            assert(modalText.includes(setup.t("council.investigator.case.phantomRations.resolution.prompt")));
        } finally {
            setup.GameModal.open = originalOpen;
        }
    });
    testAt(122.5, "a preliminary report is allowed but the notebook tracks unexplored areas separately", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        const record = {
            id: "routine-coverage-regression", templateId: "openedDispatch", week: setup.CouncilHouse.caseWeek(), status: "open",
            progress: 3, required: 3, stepIndex: 2, sessions: 2, result: null, actors: {},
            choices: [
                { step: "seal", option: "wax", outcome: "exceptional", evidence: 2 },
                { step: "route", option: "stops", outcome: "success", evidence: 1 }
            ]
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        assert.equal(setup.CouncilHouse.caseReadyToConclude(record), false);
        assert.equal(setup.CouncilHouse.caseCanReport(record), true);
        const originalOpen = setup.GameModal.open;
        let modalText = "";
        setup.GameModal.open = (_title, renderContent) => {
            const content = context.document.createElement("div");
            renderContent(content);
            modalText = flattenDom(content).map(node => String(node.textContent || "")).join(" ");
            return content;
        };
        try {
            assert.equal(setup.CouncilHouse.openCaseResolution(record.id), true);
            assert(modalText.includes(setup.t("council.investigator.case.findings.toCheck", {
                area: setup.t("council.investigator.case.openedDispatch.step.copy")
            })));
        } finally { setup.GameModal.open = originalOpen; }
        record.choices.push({ step: "copy", option: "hand", outcome: "success", evidence: 1 });
        assert.equal(setup.CouncilHouse.caseReadyToConclude(record), true);
    });
    testAt(122.55, "routine evidence cannot be inflated by exceptional rolls or weak methods", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        setup.CouncilHouse.syncInspectorEmployment();
        const record = { id: "routine-evidence-weight-regression", templateId: "openedDispatch", week: setup.CouncilHouse.caseWeek(), status: "open", progress: 0, required: 3, stepIndex: 0, sessions: 0, result: null, actors: {}, choices: [] };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        setup.InteractionResolution.resolve = () => ({ outcome: "exceptional", success: true, chance: 90, roll: 1 });
        setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
        setup.Survival.activityCompletionRatio = () => 1;
        try {
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "wax"), true);
            assert.equal(record.progress, 1, "An exceptional useful search must still record only one proof");
            assert.equal(setup.CouncilHouse.resolveCaseChoice(record.id, "guess"), true);
            assert.equal(record.progress, 1, "A method marked as zero evidence must stay non-probative even on an exceptional roll");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
        }
    });
    testAt(122.6, "opened-dispatch clues distinguish the clerk from both courier and adviser before the verdict", () => {
        const record = { templateId: "openedDispatch", actors: {} };
        const wax = setup.CouncilHouse.caseFindingText(record, "seal", "wax");
        const stops = setup.CouncilHouse.caseFindingText(record, "route", "stops");
        const hand = setup.CouncilHouse.caseFindingText(record, "copy", "hand");
        assert(wax.toLowerCase().includes("clerk"), "The seal examination must positively connect the clerk to the method");
        assert(stops.toLowerCase().includes("only") && stops.toLowerCase().includes("clerk"), "The route must isolate the clerk's unwitnessed access");
        assert(hand.toLowerCase().includes("clerk"), "The copied handwriting must identify the clerk's hand");
    });
    testAt(122.7, "skill XP remains functional but work and action results never disclose what increased", () => {
        const report = { source: "work", entries: [{ skillId: "streetwise", gainedXp: 2, levelUps: [] }, { skillId: "persuasion", gainedXp: 2, levelUps: [] }] };
        assert.equal(setup.Learning.reportText(report), "");
        const state = { lastResult: { key: "council.investigator.case.progress", values: { caseName: "X", pay: 5, progress: 1, required: 3, finding: "Y" }, tone: "neutral" } };
        const before = JSON.stringify(state.lastResult);
        assert.equal(setup.Learning.decorateResult(state, report), false);
        assert.equal(JSON.stringify(state.lastResult), before, "Learning feedback must stay invisible while XP is granted underneath");
    });
    testAt(122.8, "hidden skill XP is absent from result messages and from the character dossier", () => {
        const learningSource = fs.readFileSync(path.join(JAVASCRIPT, "20-character/15-learning-system.js"), "utf8");
        const uiSource = fs.readFileSync(path.join(JAVASCRIPT, "20-character/20-character-ui.js"), "utf8");
        assert(!learningSource.includes("setup.Learning.progressText"));
        assert(!learningSource.includes("learning.gain.summary"));
        assert(!uiSource.includes("record-skill-progress"));
        assert(!uiSource.includes("skill.xp > 0"), "A level-zero skill must not become visible just because hidden XP changed");
    });
    testAt(123, "the apple dispute has different social consequences without declaring one account automatically invalid", () => {
        const prepare = () => {
            reset({ infirmaryAssessmentComplete: true, money: 0, districtReputation: {} });
            const council = setup.CouncilHouse.ensure();
            council.inspectorCareer.grade = 1;
            const adults = setup.NPC.ensurePopulation().filter(person => person && person.alive !== false && Number(person.age) >= 18);
            assert(adults.length >= 2);
            const record = {
                id: "case-apple-regression", templateId: "appleCounter", week: setup.CouncilHouse.caseWeek(), status: "open",
                progress: 3, required: 3, stepIndex: 0, sessions: 0, result: null,
                actors: { merchantId: adults[0].id, womanId: adults[1].id }, choices: [{ step: "statements", option: "separate", outcome: "success", evidence: 1 }, { step: "counter", option: "stock", outcome: "success", evidence: 1 }, { step: "rationChit", option: "inspect", outcome: "success", evidence: 1 }]
            };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            return { council, record, merchant: adults[0], woman: adults[1] };
        };

        let contextCase = prepare();
        const beforeMerchantTokens = setup.Economy.tokens();
        assert.equal(setup.CouncilHouse.resolveCase(contextCase.record.id, "merchant", "realTheft"), true);
        assert.equal(contextCase.record.status, "solved");
        assert.equal(setup.Economy.tokens(), beforeMerchantTokens + 30 + 4);
        assert.equal(setup.Reputation.district.get(10), -2);

        contextCase = prepare();
        const beforeTrust = Number(contextCase.woman.playerRelation.trust) || 0;
        assert.equal(setup.CouncilHouse.resolveCase(contextCase.record.id, "woman", "falseAccusation"), true);
        assert.equal(contextCase.record.status, "solved");
        assert.equal(setup.Reputation.district.get(10), 6);
        assert(Number(contextCase.woman.playerRelation.trust) > beforeTrust, "Supporting the young woman must substantially improve her relation");
    });
    testAt(124, "an active sabotage investigation forces a relevant cut-pipe case onto the weekly board", () => {
        reset({ infirmaryAssessmentComplete: true });
        const council = setup.CouncilHouse.ensure();
        council.investigations.sabotage.active = true;
        council.caseBoard.week = -1;
        council.caseBoard.cases = [];
        const cases = setup.CouncilHouse.ensureWeeklyCases(council);
        assert(cases.some(caseRecord => caseRecord.templateId === "cutPipes"));
    });
    testAt(124.15, "accepting an inspector promotion replaces the old case board with cases for the new grade", () => {
        reset({ infirmaryAssessmentComplete: true, bastionMapSeen: true });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        council.caseBoard.week = -1;
        council.caseBoard.cases = [];
        const oldCases = setup.CouncilHouse.ensureWeeklyCases(council).slice();
        const oldIds = oldCases.map(entry => entry.id);
        assert(oldIds.length > 0);
        council.inspectorCareer.pendingPromotion = 2;
        assert.equal(setup.CouncilHouse.acceptInspectorPromotion(), true);
        assert.equal(council.inspectorCareer.grade, 2);
        assert(council.caseBoard.cases.length > 0);
        assert(council.caseBoard.cases.every(entry => !oldIds.includes(entry.id)), "No grade-one board entry may remain visible after promotion");
        const advanced = council.caseBoard.cases.find(entry => entry.advanced);
        assert(advanced, "The replacement board must immediately contain a grade-two authored investigation");
        assert.equal(Number(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[advanced.templateId].minGrade), 2);
        assert(council.caseBoard.history.some(entry => oldIds.includes(entry.id) && entry.status === "supersededByPromotion"), "Old open cases are archived instead of remaining on the active board");
    });
    testAt(124.1, "investigation career escalates from grade-one desk work to grade-specific advanced cases", () => {
        reset({ infirmaryAssessmentComplete: true });
        let council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 1;
        council.caseBoard.week = -1;
        council.caseBoard.cases = [];
        let cases = setup.CouncilHouse.ensureWeeklyCases(council);
        assert(cases.length >= 1);
        assert(cases.every(entry => !entry.advanced && setup.CouncilHouse.CASE_TEMPLATES[entry.templateId]), "Grade one must remain routine desk work");

        reset({ infirmaryAssessmentComplete: true });
        council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 2;
        council.caseBoard.week = -1;
        council.caseBoard.cases = [];
        cases = setup.CouncilHouse.ensureWeeklyCases(council);
        const gradeTwo = cases.find(entry => entry.advanced);
        assert(gradeTwo, "Grade two must introduce a station investigation");
        assert.equal(gradeTwo.mode, "station");
        assert.equal(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[gradeTwo.templateId].minGrade, 2);
        assert(Object.values(gradeTwo.actors).filter(Boolean).length >= 3, "Advanced cases must use real residents rather than abstract witnesses");

        const gradeTwoPool = Array.from(setup.CouncilHouse.advancedCasePoolForGrade(2, council));
        assert.deepEqual(gradeTwoPool.slice().sort(), ["borrowedMedicine", "falseRationSeal", "forgedWorkPass", "fourSurvivors", "spoiledPaste"].sort());
        assert(gradeTwoPool.every(id => setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[id].mode === "station"));

        reset({ infirmaryAssessmentComplete: true });
        council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 3;
        const gradeThreePool = Array.from(setup.CouncilHouse.advancedCasePoolForGrade(3, council));
        assert.deepEqual(gradeThreePool.slice().sort(), ["voilardHunt", "silentAlarm", "blackenedKnife", "emptyCrate", "upperServantTheft"].sort(), "A fresh grade-three inspector should have five authored field cases");
        assert(gradeThreePool.every(id => setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[id].mode === "field"));
        council.advancedInvestigation.seenTemplates = ["voilardHunt"];
        assert.equal(setup.CouncilHouse.advancedCasePoolForGrade(3, council).includes("voilardHunt"), false, "A completed authored case should not repeat before the grade pool is exhausted");
        council.advancedInvestigation.seenTemplates = ["voilardHunt", "silentAlarm", "blackenedKnife", "emptyCrate", "upperServantTheft"];
        assert.equal(setup.CouncilHouse.advancedCasePoolForGrade(3, council).length, 5, "Once every grade-three case has been seen, the authored cycle may restart");
        council.advancedInvestigation.seenTemplates = [];
        council.inspectorCareer.grade = 4;
        const gradeFourPool = Array.from(setup.CouncilHouse.advancedCasePoolForGrade(4, council));
        assert.deepEqual(gradeFourPool.slice().sort(), ["burnerLedger", "tributeReserve", "sweetSleep", "closedWard"].sort(), "A fresh senior inspector should have four authored field cases");
        assert(gradeFourPool.every(id => setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[id].mode === "field"));
    });

    testAt(124.18, "people named in investigation files become fully known and station interviews use their official identity", () => {
        reset({ infirmaryAssessmentComplete: true, bastionMapSeen: true });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 2;
        const templateId = "forgedWorkPass";
        const actors = setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek());
        const record = {
            id: "investigation-identity-regression", templateId, week: setup.CouncilHouse.caseWeek(), status: "open",
            advanced: true, mode: "station", minGrade: 2, actors, evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0
        };
        const people = Object.entries(actors)
            .filter(([key, id]) => key.endsWith("Id") && id && !["incidentId", "incidentTargetId", "incidentLocationId"].includes(key))
            .map(([, id]) => setup.CouncilHouse.casePerson(id));
        assert(people.length >= 3);
        for (const person of people) {
            assert.equal(setup.NPC.isFullNameKnown(person), true, "The investigation file must reveal the resident's full name");
            assert.equal(setup.NPC.isOccupationKnown(person), true, "The investigation file must reveal the resident's occupation");
            assert.equal(setup.World.personName(person), `${person.firstName} ${person.lastName}`);
        }

        const clerk = setup.CouncilHouse.casePerson(actors.clerkId);
        const knowledge = setup.NPC.ensureKnowledge(clerk);
        knowledge.nameLevel = 0;
        knowledge.name = false;
        knowledge.occupationLevel = 0;
        knowledge.occupation = false;
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        setup.CouncilHouse.ensureWeeklyCases(council);
        assert.equal(setup.NPC.isFullNameKnown(clerk), false, "Passive loading of a case must not leak a witness identity");
        assert.equal(setup.NPC.isOccupationKnown(clerk), false);
        assert.equal(setup.CouncilHouse.advancedCaseValues(record).clerk, `${clerk.firstName} ${clerk.lastName}`);
        assert.equal(setup.NPC.isFullNameKnown(clerk), true, "Opening the actual case file reveals its named witnesses");
        assert.equal(setup.NPC.isOccupationKnown(clerk), true);

        setup.WorldState.setLocationId(setup.CouncilHouse.LOCATION_ID);
        setup.CouncilHouse.summonStationWitnesses(record);
        const originalOpen = setup.GameModal.open;
        let modalTitle = "";
        let modalText = "";
        setup.GameModal.open = (title, renderContent) => {
            modalTitle = String(title || "");
            const content = context.document.createElement("div");
            renderContent(content);
            modalText = flattenDom(content).map(node => String(node.textContent || "")).join(" ");
            return content;
        };
        try {
            assert.equal(setup.CouncilHouse.openStationWitness(record.id, "clerk"), true);
            const fullName = `${clerk.firstName} ${clerk.lastName}`;
            assert(modalTitle.includes(fullName), "The interrogation title must use the resident's official name, never an anonymous physical description");
            assert(modalText.includes(fullName));
            assert(modalText.includes(setup.t("council.investigator.advanced.officialIdentity", { name: fullName })));
            assert.equal(modalTitle.includes(setup.NPC.physicalDescription(clerk, true)), false);
        } finally {
            setup.GameModal.open = originalOpen;
        }

        const routineActors = setup.CouncilHouse.buildCaseActors("appleCounter", setup.CouncilHouse.caseWeek());
        const routineRecord = { actors:routineActors };
        const firstRoutinePerson = setup.CouncilHouse.casePerson(Object.values(routineActors).find(Boolean));
        assert.equal(setup.NPC.isFullNameKnown(firstRoutinePerson), false, "Building an undisplayed grade-one case must not reveal its actors");
        setup.CouncilHouse.caseValues(routineRecord);
        for (const id of Object.values(routineActors).filter(Boolean)) {
            const person = setup.CouncilHouse.casePerson(id);
            assert.equal(setup.NPC.isFullNameKnown(person), true, "Opening a grade-one file must reveal the resident's name");
        }
    });

    testAt(124.19, "advanced investigation questioning respects the fifteen-minute time grid", () => {
        reset({ infirmaryAssessmentComplete: true });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 2;
        const templateId = "borrowedMedicine";
        const record = {
            id: "advanced-question-duration-regression", templateId, week: setup.CouncilHouse.caseWeek(), status: "open",
            advanced: true, mode: "station", minGrade: 2,
            actors: setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek()),
            evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0, openedDay: setup.WorldState.currentDay()
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        setup.WorldState.setLocationId(setup.CouncilHouse.LOCATION_ID);
        setup.CouncilHouse.summonStationWitnesses(record);
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        try {
            const before = setup.CouncilHouse.absoluteMinute();
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, "porter", "shift"));
            assert.equal(setup.CouncilHouse.absoluteMinute() - before, 30, "One investigation question must take exactly thirty minutes");
            for (const definition of Object.values(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES || {})) {
                for (const scene of definition.scenes || []) {
                    assert.equal(Number(scene.minutes) % 15, 0, `Field scene ${definition.id || "unknown"}:${scene.id} must respect the fifteen-minute time grid`);
                }
            }
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });

    testAt(124.2, "grade-two station inquiries let the player choose question order and file a plausible wrong conclusion before delayed fallout", () => {
        reset({ infirmaryAssessmentComplete: true, money: 0 });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 2;
        council.inspectorCareer.standing = 10;
        const templateId = "borrowedMedicine";
        const record = {
            id: "advanced-station-regression", templateId, week: setup.CouncilHouse.caseWeek(), status: "open",
            advanced: true, mode: "station", minGrade: 2,
            actors: setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek()),
            evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0, openedDay: setup.WorldState.currentDay()
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        setup.WorldState.setLocationId(setup.CouncilHouse.LOCATION_ID);
        const definition = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId];
        const summoned = setup.CouncilHouse.summonStationWitnesses(record);
        assert(summoned.length >= 3);
        const firstSummoned = setup.CouncilHouse.casePerson(summoned[0]);
        assert(setup.NPC.presentAt(11, { includePrivate: true }).some(person => person.id === firstSummoned.id), "Grade-two witnesses must physically count as present at the investigation office while summoned");
        const porter = definition.witnesses.find(entry => entry.role === "porter");
        const medic = definition.witnesses.find(entry => entry.role === "medic");
        assert.equal(setup.CouncilHouse.advancedQuestionAvailable(record, medic, medic.questions.find(q => q.id === "parcel")), false, "A follow-up must stay locked until its prerequisite is learned");
        const originalResolve = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        try {
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, "porter", "shift"));
            assert(record.evidence.includes("porterSawParcel"));
            assert.equal(setup.CouncilHouse.advancedQuestionAvailable(record, medic, medic.questions.find(q => q.id === "parcel")), true);
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, "medic", "count"));
            assert.equal(setup.CouncilHouse.canConcludeAdvancedCase(record), true, "The player must be allowed to conclude before uncovering every clue");
            const standingBefore = council.inspectorCareer.standing;
            assert.equal(setup.CouncilHouse.resolveAdvancedConclusion(record.id, "accusePorter"), true);
            assert.equal(record.status, "closed");
            assert.equal(Number(firstSummoned.state.investigationSummonedUntil) || 0, 0, "Closing a station inquiry must release summoned witnesses back to their normal schedules");
            assert.equal(council.inspectorCareer.standing, standingBefore + 1, "The report itself must not immediately reveal a wrong conclusion through its full penalty");
            assert.equal(council.lastResult.key, "council.investigator.advanced.reportFiled");
            const effect = council.advancedInvestigation.afterEffects.find(entry => entry.caseId === record.id);
            assert(effect && effect.truth === "wrong" && effect.kind === "supervisorRebuke");
            setup.WorldState.setClock(effect.dueDay, 9, 0);
            setup.WorldState.setLocationId(11);
            assert.equal(setup.CouncilHouse.pendingInvestigationAfterEffect(11).id, effect.id);
            setup.CouncilHouse.applyInvestigationAfterEffect(effect);
            assert(council.inspectorCareer.standing < standingBefore, "The professional penalty must arrive later, after the office discovers the mistake");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
        }
    });

    testAt(124.3, "grade-three Voilard case uses a missing real resident, field scenes and a superficially convincing wrong suspect", () => {
        reset({ infirmaryAssessmentComplete: true, playerHousing: { assigned: true, type: "room", locationId: 10, durability: { door: 100, windows: 100, walls: 100 } } });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 3;
        const templateId = "voilardHunt";
        const record = {
            id: "voilard-field-regression", templateId, week: setup.CouncilHouse.caseWeek(), status: "open",
            advanced: true, mode: "field", minGrade: 3,
            actors: setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek()),
            evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0, openedDay: setup.WorldState.currentDay()
        };
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [record];
        const victim = setup.CouncilHouse.casePerson(record.actors.victimId);
        const partner = setup.CouncilHouse.casePerson(record.actors.huntingPartnerId);
        assert(victim && !victim.state.investigationMissing, "Generating an unseen weekly file must not remove its victim");
        assert(setup.CouncilHouse.activateAdvancedCase(record), "Opening the file starts the reported disappearance");
        assert(victim.state.investigationMissing, "The missing hunter must disappear from ordinary schedule visibility after the file is opened");
        assert(partner && Number(partner.age) >= 18);
        const trapScene = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.voilardHunt.scenes.find(entry => entry.id === "trapLine");
        assert.equal(setup.CouncilHouse.inspectAdvancedScene(record.id, "trapLine"), false, "A field scene cannot be searched from the wrong district");
        setup.WorldState.setLocationId(trapScene.locationId);
        const originalResolve = setup.InteractionResolution.resolve;
        const originalActivity = setup.Survival.performActivity;
        const originalRatio = setup.Survival.activityCompletionRatio;
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
        setup.Survival.activityCompletionRatio = () => 1;
        try {
            assert(setup.CouncilHouse.inspectAdvancedScene(record.id, "trapLine", true));
            assert(record.evidence.includes("fightMarksOutside"));
            partner.state.currentLocation = 10;
            partner.state.currentVenue = null;
            assert.equal(setup.CouncilHouse.askAdvancedQuestion(record.id, "huntingPartner", "hunt"), null, "A field witness cannot be interviewed from another district");
            setup.WorldState.setLocationId(10);
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, "huntingPartner", "hunt"));
            const gateGuard = setup.CouncilHouse.casePerson(record.actors.gateGuardId);
            assert(gateGuard && gateGuard.state);
            gateGuard.state.currentLocation = 1;
            gateGuard.state.currentVenue = null;
            setup.WorldState.setLocationId(1);
            // A historical expedition may have taken this guard away after the
            // case was generated. Return him for this interrogation fixture.
            delete gateGuard.state.expeditionAwayId;
            assert(setup.CouncilHouse.askAdvancedQuestion(record.id, "gateGuard", "sack"));
            assert.equal(setup.CouncilHouse.canConcludeAdvancedCase(record), true);
            assert.equal(setup.CouncilHouse.resolveAdvancedConclusion(record.id, "accuseHuntingPartner"), true, "The case must permit the convincing superficial accusation before the deeper domestic-violence truth is found");
            const effect = council.advancedInvestigation.afterEffects.find(entry => entry.caseId === record.id && entry.kind === "retaliation");
            assert(effect && effect.truth === "wrong" && effect.vandalism === true && effect.actorId === partner.id);
            assert.equal(victim.alive, false, "Once the disappearance is closed, the victim is formally recorded dead");
            const housing = setup.Housing.ensure();
            const beforeDoor = housing.durability.door;
            assert.equal(setup.CouncilHouse.damageHousingForRetaliation(), true);
            assert(housing.durability.door < beforeDoor, "A serious mistaken accusation can later follow the investigator home");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            setup.Survival.performActivity = originalActivity;
            setup.Survival.activityCompletionRatio = originalRatio;
        }
    });

    testAt(124.4, "grade-three discovered sabotage becomes a real field investigation tied to the actual incident", () => {
        reset({ infirmaryAssessmentComplete: true });
        const council = setup.CouncilHouse.ensure();
        council.inspectorCareer.grade = 3;
        council.caseBoard.week = setup.CouncilHouse.caseWeek();
        council.caseBoard.cases = [];
        const incident = { id: "sabotage-incident-regression", targetId: "waterCistern", locationId: 6, outcome: "failedAttempt", discovered: true, day: setup.WorldState.currentDay() };
        const record = setup.CouncilHouse.ensureSabotageCase(council, incident);
        assert(record && record.templateId === "sabotageTrail" && record.advanced);
        assert.equal(record.actors.incidentId, incident.id);
        assert.equal(record.actors.incidentLocationId, 6);
        const scene = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.sabotageTrail.scenes.find(entry => entry.id === "scene");
        assert.equal(setup.CouncilHouse.advancedSceneLocation(record, scene), 6);
        assert.equal(record.mode, "field");
    });

    testAt(124.5, "advanced investigation translations cover every authored question, answer, clue, contradiction, scene and conclusion", () => {
        const required = new Set([
            "council.investigator.advanced.notes", "council.investigator.advanced.noEvidence",
            "council.investigator.advanced.officialIdentity",
            "council.investigator.advanced.conclusionWarning", "council.investigator.advanced.reportFiled",
            "council.investigator.aftermath.supervisorRebuke.text", "council.investigator.aftermath.retaliation.text"
        ]);
        for (const [templateId, definition] of Object.entries(setup.CouncilHouse.ADVANCED_CASE_TEMPLATES)) {
            required.add(`council.investigator.advanced.${templateId}.name`);
            required.add(`council.investigator.advanced.${templateId}.summary`);
            for (const witness of definition.witnesses || []) {
                required.add(`council.investigator.advanced.${templateId}.witness.${witness.role}`);
                for (const question of witness.questions || []) {
                    required.add(`council.investigator.advanced.${templateId}.question.${witness.role}.${question.id}`);
                    required.add(`council.investigator.advanced.${templateId}.answer.${witness.role}.${question.id}`);
                }
            }
            for (const item of definition.contradictions || []) required.add(`council.investigator.advanced.${templateId}.contradiction.${item.id}`);
            for (const scene of definition.scenes || []) required.add(`council.investigator.advanced.${templateId}.scene.${scene.id}`);
            for (const conclusionId of Object.keys(definition.conclusions || {})) required.add(`council.investigator.advanced.${templateId}.conclusion.${conclusionId}`);
            const evidenceIds = new Set();
            for (const witness of definition.witnesses || []) for (const question of witness.questions || []) for (const id of [...(question.reveals || []), ...(question.failureReveals || [])]) evidenceIds.add(id);
            for (const scene of definition.scenes || []) for (const id of [...(scene.reveals || []), ...(scene.failureReveals || [])]) evidenceIds.add(id);
            for (const id of evidenceIds) required.add(`council.investigator.advanced.${templateId}.evidence.${id}`);
        }
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const key of required) assert.equal(typeof setup.translations[language][key], "string", `Missing ${language} advanced investigation translation: ${key}`);
        }
    });

    testAt(124.6, "new authored investigations include reversals, false leads and cases with no individual culprit", () => {
        const forged = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.forgedWorkPass;
        assert.equal(forged.conclusions.accuseCourier.truth, "wrong");
        assert.equal(forged.conclusions.chargeClerk.truth, "correct");
        assert(forged.contradictions.some(item => item.id === "courierMeansMissing"));

        const knife = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.blackenedKnife;
        assert.equal(knife.conclusions.accuseBlacksmith.truth, "wrong");
        assert.equal(knife.conclusions.accuseOrderly.truth, "correct");
        assert(knife.contradictions.some(item => item.id === "blacksmithFramed"));

        const sleep = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.sweetSleep;
        assert.equal(sleep.conclusions.accusePreacher.truth, "wrong");
        assert.equal(sleep.conclusions.exposeOfficial.truth, "correct");
        assert(sleep.contradictions.some(item => item.id === "mangeDouceFalse"));
        assert(sleep.scenes.find(scene => scene.id === "assembly").reveals.includes("noYellowMass"));

        const ward = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.closedWard;
        assert.equal(ward.conclusions.recordSystemFailure.truth, "nuancedTruth");
        assert(["blameMedic", "blameClerk", "blamePartner"].every(id => ward.conclusions[id].truth === "wrong"));
        const paste = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.spoiledPaste;
        assert.equal(paste.conclusions.noIndividualCulprit.truth, "nuancedTruth");
        assert.equal(paste.conclusions.recordContaminatedWater.truth, "correct");
        assert(paste.contradictions.some(item => item.id === "authorUnknown"), "The drugged-water case must establish that the perpetrator cannot be identified");
        assert(paste.witnesses.find(item => item.role === "server").questions.some(question => question.id === "access" && question.reveals.includes("accessUntraceable")));
        const legacyPaste = { templateId: "spoiledPaste", evidence: ["emergencyWaterUsed", "noPoisonPattern"] };
        setup.CouncilHouse.normalizeAdvancedCaseRecord(legacyPaste);
        assert.deepEqual(legacyPaste.evidence.sort(), ["myceliumWaterExposure", "potableWaterSource"].sort(), "v0.1.105 in-progress evidence should migrate to the corrected canon");
        assert(setup.Canon.entry("world.myceliumWater").summary.includes("not potable water"));
    });

    testAt(125, "Assembly clues are unique, source-tracked and recompute secret progress", () => {
        reset({ bastionMapSeen: false });
        const state = setup.AssemblyHouse.ensure();
        const [first, second] = setup.AssemblyHouse.CLUE_ORDER;
        assert.equal(state.secret.clueProgress, 0);
        assert.equal(setup.AssemblyHouse.discoverClue(first, "regression:first", true), true);
        assert.equal(setup.AssemblyHouse.discoverClue(first, "regression:duplicate", true), false);
        assert.equal(setup.AssemblyHouse.discoverClue(second, "regression:second", true), true);
        assert.equal(state.secret.clueProgress, 2);
        assert.equal(state.secret.clueSources[first], "regression:first");
        assert.equal(Object.values(state.secret.clues).filter(Boolean).length, 2);
    });
    testAt(126, "representative cross-system progression survives JSON save-and-load replacement", () => {
        reset({ money: 44, districtReputation: {}, bastionReputation: 0, playerHousing: null });
        setup.Learning.grantXp("medicine", 17, { source: "event" });
        setup.Learning.grantKnowledge(["crocheuseBasics"]);
        setup.Reputation.district.change(3, 12, "regression-save");
        const housing = setup.Housing.ensure();
        housing.assigned = true;
        housing.levels.storage = 1;
        housing.storedItems.push("toolRoll");
        setup.AssemblyHouse.ensure();
        setup.AssemblyHouse.discoverClue(setup.AssemblyHouse.CLUE_ORDER[0], "regression-save", true);
        const snapshot = JSON.parse(JSON.stringify(State.variables));

        State.variables = snapshot;
        assert.equal(setup.Learning.experience("medicine"), 17);
        assert.equal(setup.Learning.hasKnowledge("crocheuseBasics"), true);
        assert.equal(setup.Reputation.district.get(3), 12);
        assert.deepEqual(Array.from(setup.Housing.ensure().storedItems), ["toolRoll"]);
        assert.equal(setup.AssemblyHouse.ensure().secret.clueProgress, 1);
    });
    testAt(127, "all localized leaf strings are non-empty in every supported language", () => {
        const visit = (value, pathParts, language) => {
            if (typeof value === "string") {
                assert(value.trim().length > 0, `Empty ${language} translation at ${pathParts.join(".")}`);
                return;
            }
            if (Array.isArray(value)) {
                value.forEach((entry, index) => visit(entry, pathParts.concat(index), language));
                return;
            }
            if (value && typeof value === "object") {
                Object.entries(value).forEach(([key, entry]) => visit(entry, pathParts.concat(key), language));
            }
        };
        for (const language of ["en", "fr", "es", "hu"]) visit(setup.translations[language], [], language);
    });
    testAt(128, "literal Engine.play destinations declared in JavaScript resolve to real passages", () => {
        const { passages } = passageIndex();
        const missing = [];
        for (const file of walk(JAVASCRIPT, ".js")) {
            const text = fs.readFileSync(file, "utf8");
            const pattern = /Engine\.play\(\s*["']([^"']+)["']/g;
            let match;
            while ((match = pattern.exec(text))) {
                if (!passages.has(match[1])) missing.push(`${path.relative(JAVASCRIPT, file)} -> ${match[1]}`);
            }
        }
        assert.deepEqual(missing, []);
    });
    testAt(129, "conversation provider registry rejects duplicate ids and preserves deterministic priority order", () => {
        const original = setup.ConversationProviders._providers.slice();
        try {
            setup.ConversationProviders._providers = [];
            setup.ConversationProviders.register({ id: "z-low", priority: 1 });
            setup.ConversationProviders.register({ id: "b-high", priority: 10 });
            setup.ConversationProviders.register({ id: "a-high", priority: 10 });
            assert.deepEqual(setup.ConversationProviders.list().map(provider => provider.id), ["a-high", "b-high", "z-low"]);
            assert.throws(() => setup.ConversationProviders.register({ id: "a-high" }), /already registered/);
            assert.throws(() => setup.ConversationProviders.register({ id: "" }), /non-empty id/);
        } finally {
            setup.ConversationProviders._providers = original;
        }
    });
    testAt(130, "career provider registry remains unique and active career discovery cannot return two jobs at once", () => {
        reset();
        const ids = setup.Careers.providers.map(provider => provider.id);
        assert.equal(ids.length, new Set(ids).size, "Career provider ids must be unique");
        const active = setup.Careers.providers.map(provider => ({ provider, value: provider.getActive() })).filter(entry => entry.value);
        assert(active.length <= 1, `Multiple simultaneous active careers detected: ${active.map(entry => entry.provider.id).join(", ")}`);
        setup.Careers.providers.forEach(provider => {
            assert.equal(typeof provider.getActive, "function");
            const value = provider.getActive();
            if (value) assert(Number(value.locationId) >= 1 && Number(value.locationId) <= 13, `Invalid active career location for ${provider.id}`);
        });
        assert.equal(setup.Careers.canAcceptNewEmployment(), true, "an unemployed player must be eligible for one stable career");
        setup.WorldState.setEmployment("centralMarket0");
        assert.equal(setup.Careers.canAcceptNewEmployment(), false, "a public employment id must block a second stable career even before district state is queried");
        setup.WorldState.setEmployment("none");
    });    testAt(129.5, "social actions register resolution and conversation visibility instead of hard-coded central branches", () => {
        const expected = [
            "compliment", "friendlyGesture", "hug", "flirt", "date", "kiss", "joke",
            "badJoke", "insult", "spit", "intimidate", "extort", "scam", "rumor", "pickpocket"
        ];
        assert.deepEqual(Array.from(setup.SocialActions.registeredActions()), [...expected].sort());
        expected.forEach(id => {
            const definition = setup.SocialActions.actionDefinition(id);
            assert(definition && definition.group && definition.labelKey, `Missing presentation metadata for ${id}`);
            assert.equal(typeof definition.handler, "function", `Missing handler for ${id}`);
        });
        const gift = setup.SocialActions.actionDefinition("gift");
        assert(gift && gift.special === "gift" && gift.group === "conversation.category.common");

        const dispatcher = fs.readFileSync(path.join(JAVASCRIPT, "60-social/20-social-actions-system.js"), "utf8");
        const resolverStart = dispatcher.indexOf("setup.SocialActions.resolveAction = function");
        const resolverEnd = dispatcher.indexOf("setup.SocialActions.giveNpcGiftToPlayer", resolverStart);
        const resolverSource = dispatcher.slice(resolverStart, resolverEnd);
        assert(resolverSource.includes("resolveRegisteredAction"));
        assert(!/if \(actionId ===/.test(resolverSource), "Social action resolver still contains action-specific branches");
        for (const id of expected) {
            assert(!dispatcher.includes(`id: "${id}"`), `Central social system still owns visibility metadata for ${id}`);
        }

        reset({ npcPopulation: [] });
        const person = setup.NPC.ensurePopulation().find(entry => entry && entry.alive && Number(entry.age) >= 18);
        assert(person);
        const originalHandlers = setup.SocialActions._actionHandlers;
        const originalDefinitions = setup.SocialActions._actionDefinitions;
        setup.SocialActions._actionHandlers = Object.assign(Object.create(null), originalHandlers);
        setup.SocialActions._actionDefinitions = Object.assign(Object.create(null), originalDefinitions);
        try {
            setup.SocialActions.registerAction("testExtension", (target, context) => ({ text: `${target.id}:${context.actionId}` }), {
                group: "conversation.category.common", groupOrder: 10, order: 999,
                labelKey: "social.compliment", cssClass: "is-friendly", isAvailable: () => true
            });
            const resolution = setup.SocialActions.resolveRegisteredAction(person, "testExtension", {});
            assert.equal(resolution.handled, true);
            assert.equal(resolution.result.text, `${person.id}:testExtension`);
            const actions = setup.SocialActions.availableConversationActions(person).flatMap(group => group.actions);
            assert(actions.some(action => action.id === "testExtension"), "Feature-registered social action must appear without editing the central system");
            assert.throws(() => setup.SocialActions.registerAction("testExtension", () => ({})), /already registered/);
        } finally {
            setup.SocialActions._actionHandlers = originalHandlers;
            setup.SocialActions._actionDefinitions = originalDefinitions;
        }
    });

    testAt(196, "Council initially chooses seven persistent adult councillors and excludes Marek", () => {
        reset({ npcPopulation: [] });
        const population = setup.NPC.ensurePopulation();
        const marek = population.find(person => person && person.specialRole === "lostMarek");
        const politics = setup.CouncilHouse.ensurePolitics();
        assert.equal(politics.councilIds.length, 7);
        assert.equal(new Set(politics.councilIds).size, 7);
        assert(!politics.councilIds.includes(marek.id));
        politics.councilIds.forEach(id => {
            const person = setup.NPC.personById(id);
            assert(person && person.alive !== false && Number(person.age) >= 18);
            assert.equal(person.councilRole, "councillor");
        });
    });

    testAt(197, "Council politics exposes eight three-position policy axes and a weekly proposal", () => {
        reset({ npcPopulation: [], day: 2, hour: 10, minute: 0 });
        setup.NPC.ensurePopulation();
        const politics = setup.CouncilHouse.ensurePolitics();
        assert.equal(Object.keys(setup.CouncilHouse.POLICY_AXES).length, 8);
        Object.entries(setup.CouncilHouse.POLICY_AXES).forEach(([axis, definition]) => {
            assert.equal(definition.positions.length, 3, `${axis} must expose exactly three policy positions`);
            assert([-1, 0, 1].includes(Number(politics.laws[axis])));
        });
        assert(politics.proposal && politics.proposal.status === "debate");
        assert(Object.prototype.hasOwnProperty.call(setup.CouncilHouse.POLICY_AXES, politics.proposal.axis));
        assert([-1, 0, 1].includes(Number(politics.proposal.target)));
    });

    testAt(198, "public Council speeches are Oratory-led while private lobbying is Persuasion-led", () => {
        const source = fs.readFileSync(path.join(JAVASCRIPT, "83-council-house/50-council-house-events.js"), "utf8");
        const speechStart = source.indexOf("setup.CouncilHouse.makePublicSpeech = function");
        const lobbyStart = source.indexOf("setup.CouncilHouse.lobbyCouncillor = function");
        const speechSource = source.slice(speechStart, lobbyStart);
        const bribeStart = source.indexOf("setup.CouncilHouse.bribeCouncillor = function", lobbyStart);
        const lobbySource = source.slice(lobbyStart, bribeStart);
        assert(speechSource.includes("skills: { oratory: 7, learning: 2, willpower: 1 }"));
        assert(!speechSource.includes("persuasion:"), "Public speeches must not quietly use Persuasion as their primary political skill");
        assert(lobbySource.includes("skills: { persuasion: 6, oratory: 2, learning: 2 }"));
    });

    testAt(199, "strong direct influence can swing all seven councillors but the formal vote still records each person", () => {
        reset({ npcPopulation: [], day: 3, hour: 10, minute: 0 });
        setup.NPC.ensurePopulation();
        const politics = setup.CouncilHouse.ensurePolitics();
        const proposal = politics.proposal;
        proposal.publicBase = -18;
        proposal.publicPressure = -30;
        politics.councilIds.forEach(id => { proposal.lobby[id] = 200; });
        setup.CouncilHouse.resolvePoliticalVote(politics);
        assert.equal(proposal.status, "resolved");
        assert.equal(proposal.votes.length, 7);
        assert.equal(proposal.votes.filter(vote => vote.yes).length, 7);
        assert.equal(proposal.result, "passed");
        assert.equal(politics.laws[proposal.axis], proposal.target);
    });

    testAt(200, "all eight Council policy axes expose live gameplay consequences", () => {
        reset({ npcPopulation: [] });
        setup.NPC.ensurePopulation();
        const politics = setup.CouncilHouse.ensurePolitics();
        politics.laws.justice = -1;
        politics.laws.resources = -1;
        politics.laws.commerce = -1;
        politics.laws.borders = -1;
        politics.laws.burners = -1;
        politics.laws.labor = -1;
        politics.laws.expeditions = -1;
        politics.laws.contraband = -1;
        assert.equal(setup.CouncilHouse.policyHearingDifficultyDelta(), 2);
        assert.equal(setup.CouncilHouse.policySanctionMultiplier(), 1.5);
        assert.equal(setup.CouncilHouse.policyMealPriceDelta(), 1);
        assert.equal(setup.CouncilHouse.policyTradeBuyMultiplier(), 1.10);
        assert.equal(setup.CouncilHouse.policyTradeSellMultiplier(), 0.90);
        assert.equal(setup.CouncilHouse.policyBorderPosition(), "closed");
        assert.equal(setup.CouncilHouse.policyBurnerDefianceModifier(), -2);
        assert.equal(setup.CouncilHouse.policyLaborRiskDelta(), 2);
        assert.equal(setup.CouncilHouse.policyExpeditionDifficultyDelta(), -1);
        assert.equal(setup.CouncilHouse.policyContrabandPriceMultiplier(), 1.20);
        assert.equal(setup.CouncilHouse.policyContrabandEnforcementDelta(), 3);
        politics.laws.justice = 1;
        politics.laws.resources = 1;
        politics.laws.commerce = 1;
        politics.laws.borders = 1;
        politics.laws.burners = 1;
        politics.laws.labor = 1;
        politics.laws.expeditions = 1;
        politics.laws.contraband = 1;
        assert.equal(setup.CouncilHouse.policyHearingDifficultyDelta(), -2);
        assert.equal(setup.CouncilHouse.policySanctionMultiplier(), 0.70);
        assert.equal(setup.CouncilHouse.policyMealPriceDelta(), -1);
        assert.equal(setup.CouncilHouse.policyTradeBuyMultiplier(), 0.95);
        assert.equal(setup.CouncilHouse.policyTradeSellMultiplier(), 1.05);
        assert.equal(setup.CouncilHouse.policyBorderPosition(), "open");
        assert.equal(setup.CouncilHouse.policyBurnerDefianceModifier(), 2);
        assert.equal(setup.CouncilHouse.policyLaborRiskDelta(), -2);
        assert.equal(setup.CouncilHouse.policyExpeditionDifficultyDelta(), 1);
        assert.equal(setup.CouncilHouse.policyContrabandPriceMultiplier(), 0.90);
        assert.equal(setup.CouncilHouse.policyContrabandEnforcementDelta(), -1.5);
    });

    testAt(202, "border policy visibly changes the admissions yard without silently changing the fixed population", () => {
        reset({ npcPopulation: [], day: 4, hour: 10, minute: 0 });
        const population = setup.NPC.ensurePopulation();
        const count = population.length;
        const politics = setup.CouncilHouse.ensurePolitics();
        politics.laws.borders = -1;
        setup.EntranceBarracks.observeAdmissions();
        assert.equal(setup.EntranceBarracks.ensure().lastResult.key, "barracks.result.admissions.policy.closed");
        assert.equal(setup.NPC.ensurePopulation().length, count);
        politics.laws.borders = 1;
        setup.EntranceBarracks.observeAdmissions();
        assert.equal(setup.EntranceBarracks.ensure().lastResult.key, "barracks.result.admissions.policy.open");
        assert.equal(setup.NPC.ensurePopulation().length, count);
    });

    testAt(201, "Council conducts ninety-day reviews without a new election", () => {
        reset({ npcPopulation: [], day: 1, hour: 9, minute: 0 });
        setup.NPC.ensurePopulation();
        const politics = setup.CouncilHouse.ensurePolitics();
        const firstMembers = politics.councilIds.slice();
        const occupations = Object.fromEntries(firstMembers.map(id => [id, setup.NPC.personById(id).occupation]));
        setup.WorldState.setClock(91, 9, 0);
        const reviewed = setup.CouncilHouse.ensurePolitics();
        assert.deepEqual(reviewed.councilIds, firstMembers);
        assert.equal(reviewed.reviewHistory.length, 1);
        assert.equal(reviewed.reviewHistory[0].day, 91);
        for (const id of reviewed.councilIds) {
            const person = setup.NPC.personById(id);
            assert.equal(person.councilRole, "councillor");
            assert.equal(person.occupation, occupations[id]);
        }
    });

    testAt(202.31, "v103 complaint register cannot farm reputation or repeat an undifferentiated report", () => {
        reset({ day: 6, hour: 7, minute: 0, money: 100 });
        const C = setup.CouncilHouse;
        const refresh = C.refresh;
        C.refresh = () => null;
        const advance = setup.GameTime.advance;
        setup.GameTime.advance = () => {};
        try {
            const before = setup.Reputation.district.get(11);
            assert.equal(C.fileComplaint("theft"), true);
            for (let i = 0; i < 20; i++) assert.equal(C.fileComplaint("theft"), false);
            assert.equal(C.ensure().complaints.length, 1);
            assert.equal(C.ensure().complaints[0].evidenceStatus, "unverified");
            assert.equal(setup.Reputation.district.get(11), before);
            assert.equal(C.fileComplaint("other"), false);
            assert.equal(C.fileComplaint("sabotage"), true);
            assert.equal(C.ensure().complaints.length, 2);
            assert.equal(setup.Reputation.district.get(11), before);
            setup.WorldState.setClock(7, 7, 0);
            assert.equal(C.fileComplaint("theft"), true, "A new day can contain a genuinely new incident");
            assert.equal(C.ensure().complaints.length, 3);
            assert.equal(setup.Reputation.district.get(11), before);
        } finally { C.refresh = refresh; setup.GameTime.advance = advance; }
    });

    testAt(202.32, "v103 successful appeal refunds only money debited and reverses measured penalties", () => {
        reset({ day: 12, hour: 9, minute: 0, money: 5 });
        const C = setup.CouncilHouse, state = C.ensure();
        const refresh = C.refresh;
        const advance = setup.GameTime.advance;
        const resolution = setup.InteractionResolution.resolve;
        C.refresh = () => null;
        setup.GameTime.advance = () => {};
        let outcome = "disaster";
        setup.InteractionResolution.resolve = () => ({ success: outcome === "success", outcome });
        try {
            state.permits.upperPass = { expiresAt: 999, issuedDay: 1 };
            const suspicion = state.suspicion;
            const reputation = setup.Reputation.district.get(11);
            state.hearings.push({ id: "v103-hearing", status: "summoned", charge: "propertyDispute" });
            assert.equal(C.attendHearing("v103-hearing", true), true);
            assert.equal(state.sanctions.length, 1);
            assert.equal(state.sanctions[0].amount, 18);
            assert.equal(state.sanctions[0].paidAmount, 5);
            assert.equal(state.sanctions[0].unpaidAmount, 13);
            assert.equal(setup.Economy.tokens(), 0);
            assert.equal(state.permits.upperPass.expiresAt, 1);
            outcome = "success";
            C.requestAppeal();
            assert.equal(setup.Economy.tokens(), 5);
            assert.equal(state.sanctions.length, 0);
            assert.equal(state.appealHistory.at(-1).refundedAmount, 5);
            assert.equal(state.suspicion, suspicion);
            assert.equal(setup.Reputation.district.get(11), reputation);
            assert.equal(state.permits.upperPass.expiresAt, 999);
            assert.equal(state.hearings.at(-1).appealDecision, "overturned");
            C.requestAppeal();
            assert.equal(setup.Economy.tokens(), 5, "A second appeal cannot refund twice");
        } finally { C.refresh = refresh; setup.GameTime.advance = advance; setup.InteractionResolution.resolve = resolution; }
    });

    testAt(202.33, "v103 legacy sanctions cannot mint unsupported refunds; appeals keep a trace", () => {
        reset({ day: 12, hour: 9, minute: 0, money: 30 });
        const C = setup.CouncilHouse, state = C.ensure();
        const refresh = C.refresh, advance = setup.GameTime.advance, resolution = setup.InteractionResolution.resolve;
        C.refresh = () => null;
        setup.GameTime.advance = () => {};
        setup.InteractionResolution.resolve = () => ({ success: true, outcome: "success" });
        try {
            state.sanctions.push({ id: "legacy-case", hearingId: "legacy-hearing", type: "fine", amount: 18, issuedDay: 5 });
            C.requestAppeal();
            assert.equal(setup.Economy.tokens(), 30);
            assert.equal(state.appealHistory.length, 1);
            assert.equal(state.appealHistory[0].refundedAmount, 0);
            assert.equal(state.sanctions.length, 0);
            const snapshot = JSON.parse(JSON.stringify(state.appealHistory));
            assert.equal(snapshot[0].appealDecision, "overturned");
            assert.equal(snapshot[0].id, "legacy-case");
        } finally { C.refresh = refresh; setup.GameTime.advance = advance; setup.InteractionResolution.resolve = resolution; }
    });

    testAt(202.34, "v103 judicial register and partial fine texts are translated in all four languages", () => {
        for (const language of ["en", "fr", "es", "hu"]) {
            for (const key of ["council.registers.result.complaintDuplicate", "council.hearings.result.appealRefunded",
                "council.hearings.result.fine.partial", "council.hearings.result.fineAndRestriction.partial"]) {
                assert((setup.translations[language] || {})[key], `${language}: ${key}`);
            }
        }
    });

    testAt(202.35, "v103 Council hardship cannot release a wage hold that never existed", () => {
        reset({ day: 19, hour: 8, minute: 0, npcPopulation: [] });
        const H = setup.CouncilHardship;
        const worker = setup.NPC.ensurePopulation().find(p => Number(p.age) >= 21
            && p.alive !== false && p.occupation !== "unemployed"
            && setup.CouncilHouse.isCouncilEligible(p));
        assert(worker);
        worker.state = worker.state || {};
        delete worker.state.socialWageDockUntil;
        worker.state.burnerIncomeShockUntil = 25;
        assert.equal(H.evidence(worker, "labor"), true, "The household's income loss is still recognised");
        assert.equal(H.relief("labor", [worker.id]).length, 0, "There is no wage hold to end");
        assert.equal(worker.state.socialWageDockUntil, undefined);
        worker.state.socialWageDockUntil = 23;
        const relief = H.relief("labor", [worker.id]);
        assert.equal(relief.length, 1);
        assert.equal(relief[0].priorUntil, 23);
        assert.equal(worker.state.socialWageDockUntil, 18);
        assert.equal(H.relief("labor", [worker.id]).length, 0, "A single hold may not be released twice");
    });

    testAt(202.36, "v103 overdue unanswered guard summons suspend all new underworld contracts", () => {
        reset({ day: 30, hour: 10, minute: 0, npcPopulation: [] });
        const U = setup.UnderworldCareer, C = setup.UnderworldConsequences;
        const record = { id:"guard090:case:100", status:"summons", suspectId:"player",
            locationId:10, day:21, summonsDay:24, interviews:[{identified:true},{identified:true}] };
        C.guardCases091().push(record);
        const originalMessage = U.message;
        let message = null;
        U.message = key => { message = key; };
        try {
            assert.equal(U.startMission("courier"), false);
            assert.equal(message, "guard091.contractsSuspended");
            message = null;
            assert.equal(U.startMission("hit"), false);
            assert.equal(message, "guard091.contractsSuspended");
        } finally { U.message = originalMessage; }
        for (const lang of ["fr", "en", "es", "hu"])
            assert(setup.translations[lang]["guard091.contractsSuspended"]);
    });

    testAt(202.37, "v103 publicly posted Council notices reach rumours without omniscient player knowledge", () => {
        reset({ day: 11, hour: 10, minute: 0, npcPopulation: [], bastionMapSeen: true });
        setup.NPC.ensurePopulation();
        const C = setup.CouncilHouse;
        const created = C.publicNotice103("example-public-vacancy", "vacancy", null, 7, 18);
        assert.equal(created, true);
        const notice = setup.Rumours.ensure().facts.find(f => f.id === "council-public103:example-public-vacancy");
        assert(notice);
        assert.equal(notice.gazetteVisibility, 1);
        assert.equal(notice.expiresDay, 18);
        assert.equal(notice.key, "council.notice103.vacancy");
        assert.equal(setup.EventLedger.knows("rumour:" + notice.id, "player"), false,
            "Public publication must not act as an unseen personal revelation");
        for (const lang of ["en", "fr", "es", "hu"])
            assert(setup.translations[lang]["council.notice103.vacancy"]);
    });

    testAt(202.38, "v103 genuine Council seat vacancy creates a seven-day public announcement", () => {
        reset({ day: 14, hour: 9, minute: 0, npcPopulation: [], bastionMapSeen: true });
        const C = setup.CouncilHouse;
        const politics = C.ensurePolitics();
        assert.equal(politics.councilIds.length, 7);
        const departed = politics.councilIds.pop();
        const former = setup.NPC.personById(departed);
        former.alive = false;
        setup.CouncilSuccession.reconcile(politics);
        assert.equal(politics.vacancy094.status, "open");
        assert.equal(politics.vacancy094.decisionDay, 21);
        const notice = setup.Rumours.ensure().facts.find(f=>f.id ===
            `council-public103:${politics.vacancy094.id}`);
        assert(notice && notice.gazetteVisibility === 1);
        assert.equal(politics.councilIds.length, 6);
    });

    testAt(202.39, "v103 player proposal never carries the NPC sponsor into public voting records", () => {
        reset({ day: 3, hour: 10, minute: 0, locationId: 11, npcPopulation: [], bastionMapSeen: true });
        const C = setup.CouncilHouse, politics = C.ensurePolitics();
        politics.councilIds.pop();
        politics.playerCouncilSeat = { sinceDay: 1, via: "test" };
        const proposal = politics.proposal;
        assert(proposal && proposal.status === "debate");
        const axis = Object.keys(C.POLICY_AXES).find(a=>a!==proposal.axis);
        const target = Number(politics.laws[axis]) === 0 ? 1 : 0;
        const advance = setup.GameTime.advance;
        setup.GameTime.advance = () => {};
        try {
            assert.equal(setup.CouncilMandate.propose(axis, target), true);
            assert.equal(politics.proposal.playerProposed, true);
            assert.equal(politics.proposal.sponsorId098, undefined);
            assert.equal(politics.proposal.motive098, undefined);
            assert.equal(politics.proposal.crisisId098, undefined);
            assert(politics.proposal.id.startsWith("player-proposal095:"));
        } finally { setup.GameTime.advance = advance; }
    });

    testAt(202.40, "v103 three-hour Hum silence and neutral follow-up lines remain accurate in four languages", () => {
        const terms = { en:"three hours", fr:"trois heures", es:"tres horas", hu:"háromórás" };
        for (const lang of ["en", "fr", "es", "hu"]) {
            assert(setup.translations[lang]["rumour.gazette.humStopped"].includes(terms[lang]));
            const adult = [1,2].map(i => setup.translations[lang][`social060.noNewsAdult.v${i}`]);
            assert(adult.every(Boolean));
            assert(adult.every(line => !/what comes next|va suivre|pas encore|ocurrirá|mi történik ezután/i.test(line)));
        }
    });


    testAt(202.41, "v103 Council bribes conserve tokens between the player and the actual councillor", () => {
        reset({ day: 6, hour: 10, minute: 0, money: 30, locationId: 11, npcPopulation: [] });
        const C = setup.CouncilHouse, politics = C.ensurePolitics();
        const proposal = politics.proposal;
        assert(proposal && proposal.status === "debate");
        const [first, second, third] = politics.councilIds.slice(0, 3).map(id => setup.NPC.personById(id));
        const originalHash = setup.Utils.stringHash;
        const originalAdvance = setup.GameTime.advance;
        setup.Utils.stringHash = () => 0;
        setup.GameTime.advance = () => {};
        try {
            first.personality.honesty = 10;
            first.personality.ambition = 90;
            setup.NPCEconomy.profile(first).wallet = 17;
            assert.equal(C.bribeCouncillor(first.id, "support", 8), true);
            assert.equal(setup.Economy.tokens(), 22);
            assert.equal(setup.NPCEconomy.profile(first).wallet, 25);
            assert.equal(C.bribeCouncillor(first.id, "support", 8), false);
            assert.equal(setup.Economy.tokens(), 22);
            assert.equal(setup.NPCEconomy.profile(first).wallet, 25);

            second.personality.honesty = 95;
            second.personality.ambition = 20;
            setup.NPCEconomy.profile(second).wallet = 11;
            assert.equal(C.bribeCouncillor(second.id, "support", 8), false);
            assert.equal(setup.Economy.tokens(), 22, "A refused offer stays in the player's pocket");
            assert.equal(setup.NPCEconomy.profile(second).wallet, 11);

            third.personality.honesty = 10;
            third.personality.ambition = 90;
            setup.NPCEconomy.profile(third).wallet = 248;
            assert.equal(C.bribeCouncillor(third.id, "support", 8), false);
            assert.equal(setup.Economy.tokens(), 22, "No overflow creates or destroys coins");
            assert.equal(setup.NPCEconomy.profile(third).wallet, 248);
        } finally {
            setup.Utils.stringHash = originalHash;
            setup.GameTime.advance = originalAdvance;
        }
    });


    testAt(202.42, "v103 civic desk has no phantom listening-gift lookup and clarifies its archive", () => {
        const src = fs.readFileSync(path.join(JAVASCRIPT, "83-council-house", "51-council-civic-career.js"), "utf8");
        assert(src.includes('if (kind !== "listen") resultValues.gift'),
            "Listening must not request an undefined council.civic.gift.listen translation key");
        for (const lang of ["fr", "en", "es", "hu"]) {
            assert(setup.translations[lang]["council.civic.noVisitor"]);
            assert(!/personne n.est inventé|no imaginary resident|no se inventa|a játék nem talál ki/i
                .test(setup.translations[lang]["council.civic.noVisitor"]));
        }
    });

    testAt(202.43, "v103 civic housing, labor, water and food issues read grammatically in all locales", () => {
        for (const lang of ["fr", "en", "es", "hu"]) {
            const table = setup.translations[lang];
            for (const kind of ["housing", "labor", "water", "food"]) {
                const name = table[`council.affairs093.kind.${kind}`];
                assert(name, `${lang}: ${kind} must be localized`);
                const label = table["council.affairs093.crisis"]
                    .replace("{kind}",name).replace("{count}","3").replace("{day}","12");
                assert(label.includes(name));
                assert(!/\{(kind|count|day)\}/.test(label));
                assert(!/manquent de précarité|de eau potable|shortage of housing precarity/i.test(label));
            }
        }
        assert(setup.translations.fr["council.civic.hall.description"].includes("Vous"));
        assert(!setup.translations.fr["council.civic.joined"].includes("ta proposition"));
    });

    testAt(202.44, "v103 a sitting Council chair does not vote themselves out unanimously", () => {
        reset({ day: 35, hour: 11, minute: 0, locationId: 11, npcPopulation: [], money: 30,
            bastionMapSeen: true, infirmaryAssessmentComplete: true });
        const C = setup.CouncilHouse, A = setup.CouncilLeadership, p = C.ensurePolitics();
        p.councilIds.pop();
        p.playerCouncilSeat = { sinceDay: 30, via: "test" };
        const incumbent = p.councilIds[0];
        p.chairId = incumbent;
        const civic = setup.CouncilCivic.state();
        civic.actions = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, kind: "food", personId: "demo" }));
        civic.sponsorId = p.councilIds[1];
        for (const id of p.councilIds) {
            const member = setup.NPC.personById(id);
            member.playerRelation = { trust: 95, respect: 95 };
        }
        assert.equal(A.beginVote(p,"playerChallenge","player"), true);
        setup.WorldState.setClock(38, 11, 0);
        assert.equal(A.resolve(p), true);
        const ballots = A.state(p).vote.ballots;
        assert.equal(ballots.find(b => b.voterId === incumbent).choiceId, incumbent);
        assert(ballots.length >= 6);
        assert(!ballots.every(b => b.choiceId === "player"));
    });


    testAt(202.45, "v103 a murder fine funds actual family compensation and guard treasury, never a judge's purse", () => {
        reset({ day: 40, hour: 10, minute: 0, money: 100, npcPopulation: [], bastionMapSeen: true });
        const C = setup.UnderworldConsequences;
        const population = setup.NPC.ensurePopulation();
        const victim = population.find(p => Number(p.age) >= 21 && p.alive !== false);
        assert(victim);
        const council = setup.CouncilHouse.ensurePolitics();
        const judge = population.find(p => p.alive !== false && Number(p.age) >= 18
            && (p.councilRole || ["official", "secretary"].includes(p.occupation)));
        assert(judge);
        const judgeBefore = setup.SocialActions.ensureProfile(judge).wallet;
        const item = { id: "fine-transfer-103", status: "awaitingVerdict", day: 30,
            statementDay: 35, response: "admit", suspectId: "player", victimId: victim.id,
            locationId: 10, interviews: [], defenseSucceeded: false };
        C.guardCases091().push(item);
        const moneyBefore = setup.Economy.tokens();
        assert(C.advanceGuard091()>0);
        assert.equal(item.status,"convicted");
        assert.equal(item.finePaid, Math.min(20,moneyBefore));
        assert.equal(setup.Economy.tokens(),moneyBefore-item.finePaid);
        assert.equal(setup.SocialActions.ensureProfile(judge).wallet,judgeBefore);
        assert.equal(item.guardFundContribution+item.fineRestitution,item.finePaid);
        const funds=setup.WorldState.section("underworldGuardInquiry090").guardTreasury;
        assert.equal(funds,item.guardFundContribution);
        assert(funds>=10);
        for(const lang of ["fr", "en", "es", "hu"])
            assert(setup.translations[lang]["guard091.guilty"].includes("{fine}"));
    });


    testAt(202.46, "v104 civic sponsorship explains concrete refusal reasons in every language", () => {
        for (const lang of ["fr","en","es","hu"]) {
            const tr=setup.translations[lang];
            for(const key of ["council.civic.register.limit", "council.civic.vacancy.mentor",
                "council.civic.vacancy.general", "council.civic.letter.refused.unavailable",
                "council.civic.letter.refused.service", "council.civic.letter.refused.confidence"])
                assert(typeof tr[key] === "string" && tr[key].length>25, `${lang} missing ${key}`);
            assert(tr["council.civic.letter.refused.service"].includes("{name}"));
            assert(tr["council.civic.vacancy.general"].includes("{date}"));
        }
        assert(setup.translations.fr["council.civic.letter.refused.service"].includes("vous"));
    });

    testAt(202.47, "v104 a request for sponsorship cites missing service or missing trust, without a free seat", () => {
        resetExpeditionWorld({day:16,hour:11,minute:0,locationId:11, money:45,
            infirmaryAssessmentComplete:true, bastionMapSeen:true});
        const V=setup.CouncilCivic, p=setup.CouncilHouse.ensurePolitics();
        const member=setup.NPC.personById(p.councilIds[0]);
        assert(member);
        const old=setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
        try {
            const s=V.state(); s.joinedDay=2; s.actions=[];
            s.pendingSponsorId=member.id;s.sponsorReplyDay=14;
            assert.equal(V.readReply(),false);
            assert.equal(s.lastResultKey,"council.civic.letter.refused.service");
            s.pendingSponsorId=member.id; s.sponsorReplyDay=14;
            s.actions=[{day:12,kind:"food",personId:member.id},{day:13,kind:"listen",personId:member.id}];
            const prior=member.playerRelation;
            const priorPersonality=member.personality;
            member.playerRelation={...prior,trust:-20,respect:-20};
            member.personality={...priorPersonality,empathy:10};
            assert.equal(V.readReply(),false);
            assert.equal(s.lastResultKey,"council.civic.letter.refused.confidence");
            assert.equal(s.sponsorId,null);
            member.playerRelation=prior;member.personality=priorPersonality;
        } finally {setup.GameTime.advance=old;}
    });

    testAt(202.48, "v104 no Council debate influences councillors who did not witness it", () => {
        const member={id:"witness",personality:{empathy:90,discipline:10}};
        const S=setup.CouncilCampaign;
        const vac={candidatePlayer:true,debates097:[{topic:"solidarity",witnessIds:["witness"]}]};
        assert.equal(S.modifier(member,vac),3);
        assert.equal(S.modifier({id:"absent",personality:member.personality},vac),0);
        assert.equal(S.modifier(member,{candidatePlayer:true,debates097:[{topic:"solidarity"}]}),0,
            "Old save with no verified witness cannot confer hearsay support");
    });

    testAt(202.49, "v104 vulnerable witness help can earn a signed endorsement after a genuine earlier deed", () => {
        resetExpeditionWorld({day:15,hour:11,minute:0,locationId:11,money:60,
            infirmaryAssessmentComplete:true,bastionMapSeen:true});
        const V=setup.CouncilCivic, A=setup.CouncilCrisis, C=setup.CouncilHouse;
        const p=C.ensurePolitics(),civic=V.state();civic.joinedDay=2;
        const person=setup.NPC.ensurePopulation().find(n=>n.alive!==false && Number(n.age)>=18 && !p.councilIds.includes(n.id));
        assert(person);
        person.state.currentLocation=C.LOCATION_ID;
        person.playerRelation={...person.playerRelation,trust:6,respect:5};
        civic.actions=[{day:10,kind:"help",personId:person.id}];
        const original=setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:30});
        try{
            assert(A.canAsk(person.id));
            assert.equal(A.ask(person.id),true);
            assert(A.supporters().some(x=>x.id===person.id));
        }finally{setup.GameTime.advance=original;}
    });

    testAt(202.50, "v104 equal-need real Council visitors rotate deterministically each day", () => {
        resetExpeditionWorld({day:5,hour:11,minute:0,locationId:11,money:65,
            infirmaryAssessmentComplete:true,bastionMapSeen:true});
        const V=setup.CouncilCivic,C=setup.CouncilHouse,p=C.ensurePolitics();
        const adults=setup.NPC.ensurePopulation().filter(n=>n.alive!==false && Number(n.age)>=18
            && !p.councilIds.includes(n.id)).slice(0,4);
        assert.equal(adults.length,4);
        const originalStock=setup.NPCEconomy.stock, originalCash=setup.NPCEconomy.cashStatus;
        setup.NPCEconomy.stock=()=>1; setup.NPCEconomy.cashStatus=()=>"stable";
        try {
            for(const person of setup.NPC.ensurePopulation())if(person?.state)
                person.state.currentLocation=adults.includes(person)?C.LOCATION_ID:4;
            const ids=()=>V.visitors().map(n=>n.id);
            const one=ids(); assert.equal(one.length,4);
            setup.WorldState.setClock(6,11,0);
            const two=ids(); assert.equal(two.length,4);
            assert.notEqual(one[0],two[0]);
            assert.equal(new Set(two).size,4);
            assert.equal(ids().join("|"),two.join("|"),"Same-day roster must remain stable");
        }finally{setup.NPCEconomy.stock=originalStock; setup.NPCEconomy.cashStatus=originalCash;}
    });

    testAt(202.51, "v104 family disappearance remains a possible confidence after day 100 but cannot loop forever", () => {
        resetExpeditionWorld({day:101,hour:11,minute:0,locationId:11,money:65,
            infirmaryAssessmentComplete:true,bastionMapSeen:true});
        const pop=setup.NPC.ensurePopulation();
        const person=pop.find(n=>Number(n.age)>=21 && n.alive!==false);
        const missing=pop.find(n=>n.id!==person.id && Number(n.age)>=18 && n.alive!==false);
        assert(person&&missing);
        person.state.burnerLosses=[{day:2,personId:missing.id,memberRole:"sibling",child:false}];
        person.playerRelation={...person.playerRelation,familiarity:8,trust:20};
        const B=setup.BurnerPopulation;
        assert.equal(B.recentRelativeLoss(person).personId,missing.id);
        const key=`${person.id}:${missing.id}`;
        B.state().familyVoicesSeen[key]={day:70,count:2};
        assert.equal(B.familyQuestion(person).length,1);
        B.state().familyVoicesSeen[key]={day:70,count:3};
        assert.equal(B.familyQuestion(person).length,0);
        assert(!B.familyReply(person,"burner200:askFamily")._burner200Family);
    });

    testAt(202.52, "v104 grave firsthand accounts outweigh work gossip without creating knowledge", () => {
        const R=setup.ResidentStories;
        assert(R.testimonyPriority091({type:"adultBondAfterSelection"})>
            R.testimonyPriority091({type:"adultOccupationChange073"}));
        assert(R.testimonyPriority091({type:"familyStrain073"})>
            R.testimonyPriority091({type:"injuredWorker"}));
        assert.equal(R.testimonyPriority091({type:"injuredWorker"}),1);
    });

    testAt(202.53, "v104 spoken political domains are grammar-ready across four languages", () => {
        for(const lang of ["fr","en","es","hu"]){
            const table=setup.translations[lang];
            for(const axis of ["justice","resources","commerce","borders","burners","labor","expeditions","contraband"])
                assert(table[`council.politics.spokenAxis.${axis}`],`${lang}: ${axis}`);
            assert(table["council.politics099.councillor.compassionate.oppose"].includes("{axis}"));
        }
        const phrase=setup.translations.fr["council.politics099.councillor.compassionate.oppose"]
            .replace("{name}","Mira").replace("{axis}",setup.translations.fr["council.politics.spokenAxis.resources"]);
        assert(phrase.includes("Sur les rations et les réserves"));
        assert(!phrase.includes("Sur Rations et réserves"));
    });

    testAt(202.54, "v104 French political messages use vous and abandon programming meta-language", () => {
        for(const key of ["council.succession094.member", "council.succession094.registered",
            "council.succession094.criteria", "council.mandate095.explain",
            "council.diplomacy097.agreement.decline", "council.campaign097.intro"]){
            const line=setup.translations.fr[key];assert(line, key);
            assert(!/\b(?:tu|ton|ta|tes|toi|te)\b/i.test(line),`${key}: ${line}`);
        }
        for(const lang of ["fr","en","es","hu"]){
            const line=setup.translations[lang]["council.campaign097.intro"];
            assert(!/artificiel|artificial|arte de magia|varázsütésre/i.test(line));
        }
        assert(setup.translations.en["npc.description.unknown"].startsWith("A {person},"));
    });


    testAt(202.55, "v104 resident testimony voices no longer recite numeric days", () => {
        for(const lang of ["fr","en","es","hu"]){
            const tr=setup.translations[lang];
            for(const key of ["npc.voices.deed.rationTheft.actor", "npc.voices.deed.rankChallenge.target",
                "npc.voices.deed.recoveryStrain.actor", "npc.voices.deed.sanctionAftermath.target",
                "npc.voices.spontaneous.chain3", "story248.bio.day"]){
                const line=tr[key]; assert(typeof line==="string" && line.length>5,`${lang} ${key}`);
                assert(!/\{(?:day|firstDay|middleDay|lastDay)\}/.test(line),`${lang} ${key} still speaks game days`);
            }
        }
    });

    testAt(202.56, "v104 voiced continuity has natural time references but notebook chronology remains", () => {
        for(const lang of ["fr","en","es","hu"]){
            const tr=setup.translations[lang];
            for(const key of ["npc.continuity.account.theftConfrontation.actor",
                "npc.continuity.account.rankConcession.actor",
                "npc.autonomy.account.wagePressure.actor.repeat"]){
                const line=tr[key];assert(line,`${lang}: ${key}`);
                assert(!/\{(?:originDay|priorDay)\}/.test(line),`${lang}: ${key} should speak naturally`);
            }
            assert(tr["npc.voices.chronicle.link"].includes("{firstDay}"),`${lang}: exact dates belong in journal`);
        }
    });

}
