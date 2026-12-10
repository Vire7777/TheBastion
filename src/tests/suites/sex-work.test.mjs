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
        assert(first.budget >= 5 && first.budget <= 24);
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

    testAt(151.4, "street-work gross prices are deliberately around three ordinary entry-shift wages before failures and risk", () => {
        reset({ npcPopulation: [] });
        const SW = setup.LowerDistrict.SexWork;
        const adults = setup.NPC.ensurePopulation().filter(p => SW.isAdultPerson(p)).slice(0, 100);
        const budgets = adults.map(p => SW.profileFor(p).budget);
        const average = budgets.reduce((sum, value) => sum + value, 0) / budgets.length;
        assert(average >= 11 && average <= 18, `Unexpected average client budget ${average}`);
        assert(average > 5 * 2, "Gross client budget should clearly beat a normal five-hour entry wage before failed searches, scams and risk");
        assert(average < 5 * 4, "Street work must not become an absurdly dominant guaranteed income source");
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

}
