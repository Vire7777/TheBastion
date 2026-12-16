export function registerSexWorkTests(h) {
    const { testAt, assert, setup, State, reset } = h;

    testAt(151.1, "Lower District street sex work is an ungraded high-variance side job with long sessions", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        assert(SW && typeof SW.start === "function");
        assert.deepEqual(Array.from(SW.SEARCH_DURATIONS), [60, 75, 90, 105, 120]);
        assert.equal(SW.ensure().completedMeetings, 0);
        const sourceCareerIds = Object.keys(setup.LowerDistrict.CAREERS || {});
        assert(!sourceCareerIds.includes("sexWork") && !sourceCareerIds.includes("escort"), "Tapiner must not become a graded career");
    });

    testAt(151.2, "sex-work solicitation uses Persuasion as charisma plus Streetwise, appearance and a former-worker bonus", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const character = setup.CharacterCreation.ensureCharacter();
        character.occupation = "escort";
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p));
        assert(person);
        const original = setup.InteractionResolution.resolve;
        let captured = null;
        setup.InteractionResolution.resolve = (_person, options) => { captured = options; return { success: true, outcome: "success", total: 1, chance: 75, roll: 20 }; };
        try { SW.attractionResolution(person); } finally { setup.InteractionResolution.resolve = original; }
        assert.equal(captured.skills.persuasion, 5);
        assert.equal(captured.skills.streetwise, 2);
        assert.equal(captured.includeAppearance, true);
        assert(captured.baseModifier >= 5 && captured.baseModifier <= 8, "Former sex workers should have a meaningful but non-deterministic solicitation bonus");
    });

    testAt(151.3, "street-work clients are adults only and persistent profiles carry payment danger and budget traits", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const population = setup.NPC.ensurePopulation();
        const adult = population.find(p => SW.isAdultPerson(p));
        assert(adult && Number(adult.age) >= 18);
        assert.equal(SW.isAdultPerson({ age: 17, alive: true, sexualContentEligible: true }), false);
        const first = SW.profileFor(adult);
        const second = SW.profileFor(adult);
        assert.equal(first, second, "A returning client must keep the same hidden behavioural profile");
        assert(first.budget >= 8 && first.budget <= 41, "v0.3.94 prices are 1.7 times the old 5 to 24 tokens");
        assert(["upfront", "split", "after"].includes(first.paymentStyle));
        assert(Number.isFinite(first.scamRisk) && Number.isFinite(first.violenceRisk));
    });

    testAt(151.35, "a sex-work client is named on first direct contact and stays identifiable on later meetings", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p) && p.firstName && p.lastName);
        assert(person);
        const knowledge = setup.NPC.ensureKnowledge(person);
        knowledge.nameLevel = 0;
        knowledge.name = false;
        const label = SW.clientName(person);
        assert.equal(label, person.firstName, "Sex-work UI must show the actual client's first name rather than a generic physical description");
        assert.equal(Number(setup.NPC.ensureKnowledge(person).nameLevel), 1, "The client name must remain learned after the encounter");
        assert.equal(SW.clientName(person), person.firstName, "A returning client should keep the same visible identity");
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/55-lower-district-sex-work.js"), "utf8");
        assert.match(source, /SW\.clientName\(person\);\n    state\.clientsFound/, "Successful solicitation must reveal the persistent client's name before the approach modal opens");
    });

    testAt(151.4, "v0.3.94 street-work gross prices are high, paid for by much greater risks", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const adults = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p)).slice(0, 100);
        const budgets = adults.map(p => SW.profileFor(p).budget);
        const average = budgets.reduce((sum, value) => sum + value, 0) / budgets.length;
        assert(average >= 19 && average <= 31, `Unexpected average client budget ${average}`);
        assert(average > 5 * 3, "Gross client budget should clearly beat three normal entry shifts before failed searches, scams and risk");
        assert(average < 5 * 7, "Street work must not become an absurdly dominant guaranteed income source");
    });

    testAt(151.5, "unprotected transactional intimacy can create persistent STI and pregnancy risks while coercion stays outside IntimacyCore", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const character = setup.CharacterCreation.ensureCharacter();
        character.sex = "female";
        const male = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p) && p.sex === "male");
        assert(male);
        const profile = SW.profileFor(male);
        profile.stiCarrier = true;
        const originalRandom = setup.Utils.randomInt;
        const rolls = [1, 4, 2, 99, 1, 14]; // STI succeeds; onset values; withdrawal fails; conception succeeds; detection day.
        setup.Utils.randomInt = (min, max) => rolls.length ? Math.max(min, Math.min(max, rolls.shift())) : min;
        try { SW.applySexualHealthRisk(male, { coerced: false, rounds: 3 }); } finally { setup.Utils.randomInt = originalRandom; }
        const health = SW.ensure().health;
        assert(health.sti && health.sti.status === "incubating");
        assert(health.pregnancy && health.pregnancy.status === "possible");
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/55-lower-district-sex-work.js"), "utf8");
        assert.match(source, /return SW\.openDanger\("boundary"\)/);
        assert.match(source, /sexual assault, not the agreement|agression sexuelle|sexWorkAssault/);
    });

    testAt(151.6, "sex-work localisation is complete in EN FR ES HU", () => {
        const keys = Object.keys(setup.translations.en).filter(key => key.startsWith("lower.sexwork.") || key === "lower.action.sexwork");
        assert(keys.length >= 70);
        for (const language of ["fr", "es", "hu"]) {
            for (const key of keys) {
                assert.equal(typeof setup.translations[language][key], "string", `${language} missing ${key}`);
                const en = setup.translations.en[key];
                const loc = setup.translations[language][key];
                const ep = [...en.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(m => m[1]).sort();
                const lp = [...loc.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(m => m[1]).sort();
                assert.deepEqual(lp, ep, `${language} placeholder mismatch for ${key}`);
            }
        }
    });
    testAt(151.7, "street-work clients are real persistent NPCs and meeting quality changes their actual relationship", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p));
        assert(person);
        assert.equal(setup.NPC.personById(person.id), person, "Sex-work client must be the real persistent NPC object");

        const originalResolve = setup.InteractionResolution.resolve;
        let captured = null;
        setup.InteractionResolution.resolve = (_person, options) => { captured = options; return { success: true, outcome: "success", total: 1, chance: 75, roll: 20 }; };
        try { SW.attractionResolution(person); } finally { setup.InteractionResolution.resolve = originalResolve; }
        assert.equal(captured.includeRelation, true, "The client's existing relationship must affect whether they choose the player again");

        const excellent = SW.relationshipDeltaForMeeting("intimacy", { satisfaction: 92, sexOccurred: true }, true, 0);
        const poor = SW.relationshipDeltaForMeeting("intimacy", { satisfaction: 18, sexOccurred: true }, false, 0);
        const forcedPayment = SW.relationshipDeltaForMeeting("paymentFightWon", { satisfaction: 90, sexOccurred: true }, true, 0);
        assert(excellent.affinity >= 6 && excellent.trust >= 3 && excellent.attraction >= 3, "A very good meeting must substantially improve the real relationship");
        assert(poor.affinity <= -5 && poor.trust <= -5 && poor.resentment >= 5, "A bad meeting must damage the real relationship");
        assert(forcedPayment.affinity < 0 && forcedPayment.trust < 0 && forcedPayment.resentment > 0, "Forcing a client to pay by fighting must never be treated as a positive relationship outcome");

        const before = { ...setup.Reputation.individual.ensure(person) };
        setup.Reputation.individual.change(person, excellent);
        const after = setup.Reputation.individual.ensure(person);
        assert(after.affinity > before.affinity && after.trust > before.trust, "Relationship changes must land on the persistent NPC itself");
    });

    testAt(151.8, "street work warns before risky timed steps and a collapse clears the active client session", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p));
        assert(person);
        const state = SW.ensure();
        state.current = { clientId: person.id, price: 10, paid: 0, satisfaction: 0, sexOccurred: false };
        SW.profileFor(person);

        const originalPerform = setup.Survival.performActivity;
        const originalFinalize = setup.Survival.finalizeInterruptedActivity;
        let finalized = null;
        setup.Survival.performActivity = () => ({ plannedMinutes: 15, completedMinutes: 7, interrupted: true, reason: "fatigue" });
        setup.Survival.finalizeInterruptedActivity = (result, details) => { finalized = { result, details }; return false; };
        try {
            const result = SW.advance(15, "sexWorkHaggle");
            assert.equal(result.interrupted, true);
            assert.equal(SW.ensure().current, null, "Collapse must not leave a ghost client session blocking Tapiner after recovery");
            assert(finalized && finalized.details.showPay === false);
            assert.equal(SW.profileFor(person).lastOutcome, "collapse");
        } finally {
            setup.Survival.performActivity = originalPerform;
            setup.Survival.finalizeInterruptedActivity = originalFinalize;
        }
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/55-lower-district-sex-work.js"), "utf8");
        assert.match(source, /confirmRiskyStep\(15, "sexWorkHaggle"/);
        assert.match(source, /confirmRiskyStep\(duration, "sexWorkSearch"/);
    });

    testAt(151.9, "former sex workers retain an edge without repeat-haggle or guaranteed conversation-only income", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const character = setup.CharacterCreation.ensureCharacter();
        character.occupation = "escort";
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p));
        assert(person);
        const profile = SW.profileFor(person);
        profile.conversationOnly = false;
        const state = SW.ensure();
        state.current = {
            clientId: person.id, price: Math.max(2, profile.openingOffer), originalOffer: profile.openingOffer, paymentTerm: "upfront",
            paid: 0, tip: 0, satisfaction: 0, readLevel: 0, negotiated: true, readAsked: false, upstairs: true,
            sexOccurred: false, conversationOnly: false, talkTried: false, dismissTried: false, outcome: null
        };
        assert.equal(SW.hagglePrice(true), false, "A client can only be haggled once per approach");

        const originalResolve = setup.InteractionResolution.resolve;
        const originalAdvance = SW.advance;
        const originalRoom = SW.openPrivateRoom;
        const originalSettle = SW.settleMeeting;
        let settled = 0;
        SW.advance = () => ({ interrupted: false, elapsedMinutes: 60 });
        SW.openPrivateRoom = () => true;
        SW.settleMeeting = () => { settled += 1; return true; };
        try {
            setup.InteractionResolution.resolve = () => ({ success: true, outcome: "success" });
            SW.tryConversationOnly(true, 60);
            assert.equal(settled, 0, "Ordinary clients must not be dismissible with conversation on a normal success, even for a former sex worker");
            state.current.talkTried = false;
            setup.InteractionResolution.resolve = () => ({ success: true, outcome: "exceptional" });
            SW.tryConversationOnly(true, 60);
            assert.equal(settled, 1, "An exceptional professional read may still turn an ordinary paid meeting into conversation only");
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            SW.advance = originalAdvance;
            SW.openPrivateRoom = originalRoom;
            SW.settleMeeting = originalSettle;
        }
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/55-lower-district-sex-work.js"), "utf8");
        assert.match(source, /disabled: Boolean\(session\.negotiated\)/);
        assert.match(source, /difficulty: profile\.conversationOnly \? 13 : 34/);
        assert.match(source, /SW\.formerSexWorker\(\) \? 5 : 0/);
    });

    testAt(151.95, "the clandestine bar no longer duplicates a stale local patron list beside the global People tab", () => {
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/60-lower-district-interface.js"), "utf8");
        assert(!source.includes("renderPeopleCards"), "Bar patrons should not be rendered as a second stale conversation list");
        assert(source.includes('setup.LowerDistrict.renderBar = function (content)'));
    });

    const withDay = (value, fn) => {
        const original = setup.WorldState.currentDay;
        const box = { day: value };
        setup.WorldState.currentDay = () => box.day;
        try { return fn(box); } finally { setup.WorldState.currentDay = original; }
    };

    testAt(153.1, "v0.3.94 street reputation grows with good meetings, opens the rented room and wears the worker down", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const state = SW.ensure();
        const career = SW.career();
        assert.equal(career.tier, 0);
        assert.equal(SW.tier().id, "street");
        withDay(5, () => {
            for (let index = 0; index < 11; index += 1) {
                state.completedMeetings += 1;
                SW.afterSession("intimacy", { satisfaction: 80, sexOccurred: true, paid: 10, tip: 0 }, { satisfied: true });
            }
        });
        assert.equal(career.standing, 22, "Eleven very good meetings give two reputation points each");
        assert.equal(SW.tier().id, "room", "Reputation 20 and ten meetings open the rented room");
        assert.equal(career.wear, 44, "Each meeting with sex adds four points of wear");
        assert(career.notices.some(notice => notice.kind === "tier" && notice.tier === "room"));
        assert.equal(SW.standingDelta("refused", {}, { countMeeting: false }), 0, "A refused approach is not a meeting");
        assert.equal(SW.standingDelta("unpaid", { satisfaction: 20 }, { satisfied: false }), -2);
        assert.equal(SW.standingDelta("assaulted", {}, { satisfied: false }), 0, "Being assaulted must never cost the victim reputation");
        assert.equal(SW.wearDelta("assaulted", {}, {}), 12);

        // The chosen clientele also needs two regular clients: reputation alone is not enough.
        career.standing = 60; state.completedMeetings = 45;
        SW.checkTierUp();
        assert.equal(SW.tier().id, "room", "Without regular clients the chosen clientele stays closed");

        career.wear = 55;
        assert.equal(SW.wearPenalty(), 3);
        career.wear = 85;
        assert.equal(SW.wearPenalty(), 6);
        withDay(10, box => {
            career.lastProcessedDay = 9; career.meetingsToday = 0;
            SW.dailyStanding();
            assert.equal(career.wear, 77, "A day without clients lets the body recover a little");
            assert.equal(career.standing, 59, "A day without clients lets the street forget a little");
            box.day = 11; career.meetingsToday = 3;
            SW.dailyStanding();
            assert.equal(career.wear, 75, "A working day recovers much less");
        });
    });

    testAt(153.2, "the rented room costs a fee per client and makes violence and theft rarer", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const career = SW.career();
        career.tier = 1; career.useRoom = true;
        setup.Economy.setTokens(10);
        const session = SW.prepareSession({});
        assert.equal(session.inRoom, true);
        assert.equal(setup.Economy.tokens(), 10 - SW.ROOM_FEE);
        SW.ensure().current = session;
        assert.equal(SW.dangerFactor(), 0.6);
        assert.equal(SW.theftFactor(), 0.5);
        setup.Economy.setTokens(1);
        assert.equal(SW.prepareSession({}).inRoom, false, "Without the fee the player works the street");
        SW.ensure().current = null;
        career.tier = 0;
        setup.Economy.setTokens(10);
        assert.equal(SW.prepareSession({}).inRoom, false, "The room is not available before the reputation allows it");
    });

    testAt(153.3, "a known worker is approached by the Underworld, who then takes a share of every client", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const career = SW.career();
        career.protection.pending = true;
        let opened = 0;
        const original = SW.openProtectionDemand;
        SW.openProtectionDemand = () => { opened += 1; return true; };
        try {
            const attempts = SW.ensure().attempts;
            SW.start(true, 60);
            assert.equal(opened, 1, "The demand must be answered before working again");
            assert.equal(SW.ensure().attempts, attempts, "No client search happens while the demand is pending");
        } finally { SW.openProtectionDemand = original; }

        assert.equal(SW.answerProtection("pay"), true);
        assert.equal(career.protection.status, "paying");
        assert.equal(career.protection.pending, false);
        setup.Economy.setTokens(20);
        const society = setup.UnderworldSociety && setup.UnderworldSociety.state ? setup.UnderworldSociety.state() : null;
        const treasury = society ? Number(society.treasury) || 0 : 0;
        const cut = SW.takeProtectionCut({ paid: 12, tip: 0 });
        assert.equal(cut, 3, "A quarter of a 12-token client goes to the network");
        assert.equal(setup.Economy.tokens(), 17);
        if (society) assert.equal(Number(society.treasury), treasury + 3, "The share lands in the network's treasury");
        assert.equal(SW.dangerFactor(), 0.7, "Paying the network makes violent clients more careful");
        assert.equal(SW.stopPayingProtection(), true);
        assert.equal(career.protection.status, "refused");
    });

    testAt(153.4, "refusing the network brings harassment, then a beating, then a new demand", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const career = SW.career();
        career.protection.status = "refused";
        const original = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try {
            setup.Economy.setTokens(30);
            const first = SW.harassIfRefused({ paid: 10, tip: 0 });
            assert.equal(first.key, "harassed");
            assert.equal(first.loss, 5);
            SW.harassIfRefused({ paid: 10, tip: 0 });
            const third = SW.harassIfRefused({ paid: 10, tip: 0 });
            assert.equal(third.key, "beating");
            assert.equal(career.protection.status, "none");
            assert.equal(career.protection.pending, true, "After the beating, the network asks again");
        } finally { setup.Utils.randomInt = original; }
    });

    testAt(153.5, "regular clients can be received by appointment, and a possessive one can be cut off for good", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const person = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p) && p.alive !== false);
        assert(person);
        // Start from a neutral first impression: some residents distrust the player on sight.
        person.playerRelation = { ...person.playerRelation, affinity: 0, trust: 0 };
        const profile = SW.profileFor(person);
        profile.satisfiedMeetings = 3;
        setup.Reputation.individual.change(person, { affinity: 30 });
        assert(SW.isRegularProfile(profile), "Three satisfied meetings and real affinity make a regular");
        assert.equal(SW.canReceive(profile), false, "Appointments need at least the rented room");
        const career = SW.career();
        career.tier = 1;
        setup.Economy.setTokens(10);
        const originalAdvance = SW.advance;
        const originalTerms = SW.openPaymentTerms;
        let terms = 0;
        SW.advance = () => ({ interrupted: false, elapsedMinutes: 30 });
        SW.openPaymentTerms = () => { terms += 1; return true; };
        try {
            assert.equal(SW.receiveRegular(person.id, true), true);
            const session = SW.ensure().current;
            assert(session && session.regular && session.inRoom && session.upstairs);
            assert.equal(terms, 1, "A regular goes straight to the terms, without searching the street");
            assert.equal(setup.Economy.tokens(), 10 - SW.ROOM_FEE);
            assert.equal(SW.canReceive(profile), false, "One appointment per client per day");

            SW.ensure().current = null;
            profile.lastAppointmentDay = 0;
            profile.possessive = true;
            let jealous = 0;
            const originalJealousy = SW.openJealousy;
            SW.openJealousy = () => { jealous += 1; return true; };
            try { SW.receiveRegular(person.id, true); } finally { SW.openJealousy = originalJealousy; }
            assert.equal(jealous, 1, "A possessive regular confronts the worker first");
            const originalDanger = SW.rollDanger;
            SW.rollDanger = () => false;
            try { SW.cutOffRegular(); } finally { SW.rollDanger = originalDanger; }
            assert.equal(profile.banned, true);
            assert.equal(SW.isRegularProfile(profile), false);
            assert(!SW.clientCandidates().some(candidate => candidate.id === person.id), "A banned client is never offered again on the street");
        } finally {
            SW.advance = originalAdvance;
            SW.openPaymentTerms = originalTerms;
        }
    });

    testAt(153.6, "a house brings a daily share from its workers, costs upkeep and closes when it cannot be paid", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const career = SW.career();
        setup.Economy.setTokens(100);
        assert.equal(SW.canOpenHouse(), false, "Only a worker with the highest reputation can open a house");
        career.tier = 3;
        assert.equal(SW.canOpenHouse(), true);
        const originalStatus = SW.openStatus;
        SW.openStatus = () => true;
        try { assert.equal(SW.openHouse(), true); } finally { SW.openStatus = originalStatus; }
        assert.equal(setup.Economy.tokens(), 100 - SW.HOUSE_OPENING_COST);
        const worker = setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p) && p.alive !== false);
        worker.playerRelation = { ...worker.playerRelation, affinity: 0, trust: 0 };
        career.house.workers.push({ personId: worker.id, joinedDay: 1, restUntil: 0 });
        const original = setup.Utils.randomInt;
        setup.Utils.randomInt = (min, max) => max === 100 ? 100 : min;
        try {
            const before = setup.Economy.tokens();
            withDay(4, () => SW.houseDay());
            assert.equal(setup.Economy.tokens(), before - SW.HOUSE_UPKEEP + 2, "Upkeep is paid and the worker brings a share");
            setup.Economy.setTokens(1);
            withDay(5, () => SW.houseDay());
            assert.equal(career.house.open, false, "A house whose upkeep cannot be paid closes");
            assert(career.notices.some(notice => notice.kind === "houseClosed"));
        } finally { setup.Utils.randomInt = original; }
    });

    testAt(153.7, "every street-reputation text exists in the four languages", () => {
        const keys = Object.keys(setup.translations.en).filter(key => (key.startsWith("lower.sexwork.standing.") && !["lower.sexwork.standing.notice.houseTaken", "lower.sexwork.standing.notice.guardAssault"].includes(key)) || key === "lower.sexwork.danger.jealousy");
        assert(keys.length >= 50, "Unexpectedly few street-reputation texts: " + keys.length);
        const fs = h.fs, path = h.path;
        for (const language of ["fr", "es", "hu"]) {
            const source = fs.readFileSync(path.join(h.SRC, "javascript/81-lower-district/57-sex-work-standing-copy-" + language + ".js"), "utf8");
            for (const key of keys) assert(source.includes(JSON.stringify(key)), language + " is missing " + key);
        }
        const used = fs.readFileSync(path.join(h.SRC, "javascript/81-lower-district/56-lower-district-sex-work-standing.js"), "utf8")
            .match(/"lower\.sexwork\.standing\.[a-zA-Z.]+(?=")/g).map(text => text.slice(1));
        for (const key of used) assert(keys.includes(key), "Text used but missing: " + key);
    });

    const freshPerson = SW => setup.NPC.ensurePopulation().find(p => SW.isAdultPerson(p) && p.alive !== false);

    testAt(154.1, "v0.3.94 client prices are raised once and clients are more violent", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const person = freshPerson(SW);
        const profile = SW.profileFor(person);
        assert.equal(profile.priced394, true);
        const budget = profile.budget;
        assert.equal(SW.profileFor(person).budget, budget, "Prices must not be raised twice");
        assert(profile.violenceRisk >= 6 && profile.violenceRisk <= 45);
    });

    testAt(154.2, "a venereal disease stops the work, is treated by the infirmary's deep care and stays contagious for a few days", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const health = SW.ensure().health;
        health.sti = { status: "symptomatic", type: "chlamydia", symptomDay: 1 };
        assert.equal(SW.contagious(), true);
        let sick = 0;
        const originalSick = SW.openSickChoice;
        SW.openSickChoice = () => { sick += 1; return true; };
        try { SW.start(true, 60); } finally { SW.openSickChoice = originalSick; }
        assert.equal(sick, 1, "Symptoms must be faced before working");

        const ID = setup.InfirmaryDistrict;
        const originals = { isOpen: ID.isOpen, perform: ID.perform };
        ID.isOpen = () => true;
        ID.perform = () => ({ interrupted: false, completedMinutes: 90, elapsedMinutes: 90 });
        setup.Economy.setTokens(50);
        try {
            assert.equal(ID.canReceiveTreatment("deep"), true, "Deep care must accept a worker whose only problem is the disease");
            ID.receiveTreatment("deep", true);
        } finally { Object.assign(ID, originals); }
        assert.equal(health.sti.status, "treated");
        assert.equal(SW.contagious(), true, "Treatment does not make the worker safe at once");
        const original = setup.WorldState.currentDay;
        setup.WorldState.currentDay = () => Number(health.sti.clearDay);
        try { SW.dailySti(); assert.equal(health.sti.status, "cleared"); assert.equal(SW.contagious(), false); }
        finally { setup.WorldState.currentDay = original; }
    });

    testAt(154.3, "meetings can bring back a blaming client, an angry partner and a theft accusation", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const population = setup.NPC.ensurePopulation();
        const client = population.find(p => SW.isAdultPerson(p) && p.alive !== false && p.partnerId && ["married", "partnered"].includes(p.relationshipStatus)
            && SW.isAdultPerson(setup.NPC.personById(p.partnerId)));
        assert(client, "The population should contain a partnered adult");
        SW.ensure().health.sti = { status: "incubating", type: "syphilis" };
        const district = setup.Reputation.district.get(10);
        const original = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try {
            SW.afterSessionRisks("intimacy", { clientId: client.id, sexOccurred: true, paid: 20, tip: 0 }, { satisfied: true });
        } finally { setup.Utils.randomInt = original; }
        const kinds = SW.riskState().troubles.map(t => t.kind).sort();
        assert.equal(JSON.stringify(kinds), JSON.stringify(["partner", "stiBlame", "theftAccusation"]));
        assert.equal(SW.riskState().troubles.find(t => t.kind === "stiBlame").real, true);
        assert.equal(SW.riskState().troubles.find(t => t.kind === "partner").personId, client.partnerId);
        assert.equal(setup.Reputation.district.get(10), district + 1, "Satisfied clients make the worker known in the Lower District");
    });

    testAt(154.4, "troubles resolve with real costs: fines and bans, a free service, an apology", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const who = freshPerson(SW);
        const risks = SW.riskState();
        setup.Economy.setTokens(30);
        SW.addTrouble("raid", who.id, 1);
        SW.answerTrouble(0, "accept");
        assert.equal(setup.Economy.tokens(), 25);
        assert(risks.bannedUntil > setup.WorldState.currentDay());
        assert.equal(SW.workBlock().key, "banned");
        let opened = 0;
        const originalStart = SW.start;
        assert.equal(SW.start(true, 60), false, "A banned worker cannot search for clients");
        risks.bannedUntil = 0;
        const wear = SW.career().wear;
        SW.addTrouble("raid", who.id, 1);
        SW.answerTrouble(0, "favour");
        assert.equal(SW.career().wear, wear + 8, "A free service avoids the ban but wears the worker down");
        assert.equal(SW.workBlock(), null);
        SW.addTrouble("stiBlame", who.id, 1, { real: false });
        SW.answerTrouble(0, "apologize");
        assert.equal(setup.Economy.tokens(), 17);
        assert.equal(risks.troubles.length, 0);
        void opened; void originalStart;
    });

    testAt(154.5, "an agile and devious worker can rob a client in the room, which makes an accusation likely", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const client = freshPerson(SW);
        SW.profileFor(client);
        const session = { clientId: client.id, upstairs: true, paid: 10, tip: 0, price: 10, satisfaction: 0 };
        SW.ensure().current = session;
        const originalSkill = SW.playerSkill;
        SW.playerSkill = () => 1;
        assert.equal(SW.canSteal(session), false, "Clumsy hands cannot even try");
        SW.playerSkill = () => 3;
        assert.equal(SW.canSteal(session), true);
        const originalResolve = setup.InteractionResolution.resolve;
        const originalRoom = SW.openPrivateRoom;
        setup.InteractionResolution.resolve = () => ({ success: true, outcome: "success" });
        SW.openPrivateRoom = () => true;
        setup.Economy.setTokens(0);
        try { SW.tryStealFromClient(); } finally {
            setup.InteractionResolution.resolve = originalResolve; SW.openPrivateRoom = originalRoom; SW.playerSkill = originalSkill;
        }
        assert(setup.Economy.tokens() >= 4 && session.playerStole === true);
        assert.equal(SW.canSteal(session), false, "Only one attempt per meeting");
        const original = setup.Utils.randomInt;
        setup.Utils.randomInt = (min, max) => (max === 100 ? 40 : min);
        try { SW.afterSessionRisks("intimacy", session, { satisfied: true }); } finally { setup.Utils.randomInt = original; }
        assert(SW.riskState().troubles.some(t => t.kind === "theftAccusation" && t.real), "A real theft is usually noticed");
        SW.ensure().current = null;
    });

    testAt(154.6, "the Underworld offers a cheap house early, takes its share and takes it back if the worker stops paying", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const career = SW.career();
        career.standing = 55;
        SW.ensure().completedMeetings = 36;
        const original = SW.regulars;
        SW.regulars = () => [{}, {}];
        try { assert.equal(SW.houseOfferEligible(), true); SW.dailyRisks(); } finally { SW.regulars = original; }
        assert.equal(SW.riskState().houseOffer.pending, true);
        setup.Economy.setTokens(40);
        SW.answerHouseOffer(true);
        assert.equal(setup.Economy.tokens(), 40 - SW.MAFIA_HOUSE_COST);
        assert.equal(career.house.open, true);
        assert.equal(career.house.mafia, true);
        if (!SW.underworldInsider()) {
            assert.equal(career.protection.status, "paying");
            assert.equal(career.protection.rate, SW.MAFIA_HOUSE_SHARE);
        }
        setup.Economy.setTokens(100);
        assert.equal(SW.mafiaHouseCut(10), 2);
        SW.stopPayingProtection();
        assert.equal(career.house.open, false, "The network takes its house back");
    });

    testAt(154.7, "every street-risk text exists in the four languages", () => {
        const keys = Object.keys(setup.translations.en).filter(key => key.startsWith("lower.sexwork.trouble.") || key === "lower.sexwork.danger.caughtStealing" || key === "lower.sexwork.standing.notice.houseTaken" || key === "lower.sexwork.standing.notice.guardAssault");
        assert(keys.length >= 70, "Unexpectedly few texts: " + keys.length);
        for (const language of ["fr", "es", "hu"]) {
            const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/59-sex-work-risks-copy-" + language + ".js"), "utf8");
            for (const key of keys) assert(source.includes(JSON.stringify(key)), language + " is missing " + key);
        }
        const SW = setup.LowerDistrict.SexWork;
        for (const kind of ["stiBlame", "partner", "theftAccusation", "raid", "guardDemand", "guardAssault"]) {
            for (const part of ["title", "lead", ...SW.troubleChoices({ kind })]) assert(keys.includes("lower.sexwork.trouble." + kind + "." + part), "missing " + kind + "." + part);
        }
        for (const block of ["banned", "resting", "injured"]) assert(keys.includes("lower.sexwork.trouble.block." + block));
    });

    testAt(155.1, "partners of married people can accuse a known worker of an affair that never happened", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        SW.career().standing = 30;
        const original = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try { SW.maybeFalsePartnerAccusation(); } finally { setup.Utils.randomInt = original; }
        const trouble = SW.riskState().troubles.find(t => t.kind === "partner");
        assert(trouble, "A false accusation should be queued");
        assert.equal(trouble.real, false);
        const accused = setup.NPC.personById(trouble.clientId);
        assert.equal(accused.partnerId, trouble.personId);
        assert(!SW.ensure().clientProfiles[accused.id] || !SW.ensure().clientProfiles[accused.id].satisfiedMeetings, "The accused must never have been a client");
        assert(setup.translations.en["lower.sexwork.trouble.partner.leadFalse"]);
    });

    testAt(155.2, "guards who are given what they demand come back more numerous until it ends in a group assault", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const risks = SW.riskState();
        let index = SW.guardVisit();
        assert.equal(risks.troubles[index].kind, "guardDemand");
        assert.equal(risks.troubles[index].guardIds.length, 2);
        const firstGuards = risks.troubles[index].guardIds.map(id => setup.NPC.personById(id)).filter(Boolean);
        SW.answerTrouble(index, "comply");
        assert.equal(risks.guardEscalation, 1);
        firstGuards.filter(g => Number(g.age) >= 18).forEach(g => assert(setup.SocialAftermath.entries(g).some(e => e.scene === "sexWorkGuards" && e.kind === "leverage"), "the guards hold it over the player"));
        assert(risks.guardNextDay > setup.WorldState.currentDay(), "They announce they will come back");
        index = SW.guardVisit();
        assert.equal(risks.troubles[index].guardIds.length, 3, "More guards the second time");
        SW.answerTrouble(index, "comply");
        assert.equal(risks.guardEscalation, 2);
        index = SW.guardVisit();
        assert.equal(risks.troubles[index].kind, "guardAssault");
        assert.equal(risks.troubles[index].guardIds.length, 4);
        assert.deepEqual([...SW.troubleChoices(risks.troubles[index])], ["resist", "endure"]);
        const wear = SW.career().wear;
        SW.answerTrouble(index, "endure");
        assert.equal(risks.guardEscalation, 0);
        assert.equal(risks.guardAssaults, 1);
        assert(risks.restUntil >= setup.WorldState.currentDay() + 6);
        assert.equal(SW.career().wear, Math.min(100, wear + 25));
        assert.equal(SW.workBlock().key, "resting");
    });

    testAt(155.3, "refusing the guards or paying them off does not escalate", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const risks = SW.riskState();
        setup.Economy.setTokens(40);
        let index = SW.guardVisit();
        assert.equal(SW.guardBribe(risks.troubles[index]), 16);
        SW.answerTrouble(index, "bribe");
        assert.equal(setup.Economy.tokens(), 24);
        assert.equal(risks.guardEscalation, 0);
        const original = setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve = () => ({ success: false, outcome: "failure" });
        try { index = SW.guardVisit(); SW.answerTrouble(index, "refuse"); } finally { setup.InteractionResolution.resolve = original; }
        assert.equal(risks.guardEscalation, 0);
        assert.equal(SW.workBlock().key, "banned", "A failed refusal ends in a beating and a ban");
    });

    testAt(155.4, "Hard is harsher than Medium for street work: lower prices, more risk, more carriers", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const previous = h.context.settings.soupirDifficulty;
        try {
            h.context.settings.soupirDifficulty = "medium";
            const medium = { bonus: SW.priceBonus(), hardship: SW.hardship(), raid: SW.raidChance() };
            h.context.settings.soupirDifficulty = "hard";
            const hard = { bonus: SW.priceBonus(), hardship: SW.hardship(), raid: SW.raidChance() };
            assert.equal(medium.bonus - hard.bonus, 3);
            assert(hard.hardship > medium.hardship);
            assert(hard.raid > medium.raid);
        } finally { h.context.settings.soupirDifficulty = previous; }
        const carriers = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p)).slice(0, 200).map(p => SW.profileFor(p)).filter(p => p.stiCarrier).length;
        assert(carriers >= 18, "About 17% of clients should now carry a disease, got " + carriers + " of 200");
    });

}
