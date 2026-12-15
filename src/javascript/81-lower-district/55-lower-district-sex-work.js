"use strict";

/*
 * SOUPIR: The Bastion — street sex work in the Lower District.
 *
 * This is intentionally not a career. There are no grades, promotions or
 * guaranteed shifts (v0.3.94 adds a client reputation on top of it, see
 * 56-lower-district-sex-work-standing.js). It is a high-variance emergency income source whose
 * profitable outcomes require time, social checks and accepting meaningful
 * risks. All clients and participants are adults. Consensual intimacy reuses
 * the production IntimacyCore; coercive outcomes never enter that erotic
 * encounter and are resolved as danger/violence instead.
 */

setup.LowerDistrict.SexWork = setup.LowerDistrict.SexWork || {};
const SW = setup.LowerDistrict.SexWork;

SW.VERSION = 2;
SW.ENCOUNTER_ID = "lower.sexWork.intimacy";
SW.SEARCH_DURATIONS = Object.freeze([60, 75, 90, 105, 120]);
SW.CONVERSATION_DURATIONS = Object.freeze([45, 60, 75]);
SW.BASE_STI_CARRIER_PERCENT = 7;
SW.BASE_CONCEPTION_PERCENT = 12;

SW.defaultState = function () {
    return {
        version: SW.VERSION,
        attempts: 0,
        clientsFound: 0,
        completedMeetings: 0,
        consensualSexMeetings: 0,
        conversationOnlyMeetings: 0,
        failedSearches: 0,
        totalMinutes: 0,
        totalEarned: 0,
        totalLost: 0,
        current: null,
        clientProfiles: {},
        health: {
            sti: null,
            pregnancy: null,
            pregnanciesCaused: [],
            pendingNotice: null
        }
    };
};

SW.ensure = function () {
    const lower = setup.LowerDistrict.ensure();
    if (!lower.sexWork || typeof lower.sexWork !== "object") lower.sexWork = SW.defaultState();
    const state = lower.sexWork;
    const previousVersion = Math.max(1, Number(state.version) || 1);
    setup.Utils.ensureDefaults(state, SW.defaultState());
    // v1 could leave a client session behind when a survival collapse moved the
    // player to the infirmary. Discard that impossible in-progress session once.
    if (previousVersion < 2 && state.current) state.current = null;
    state.version = SW.VERSION;
    state.clientProfiles = state.clientProfiles && typeof state.clientProfiles === "object" ? state.clientProfiles : {};
    state.health = state.health && typeof state.health === "object" ? state.health : SW.defaultState().health;
    setup.Utils.ensureDefaults(state.health, SW.defaultState().health);
    state.health.pregnanciesCaused = Array.isArray(state.health.pregnanciesCaused) ? state.health.pregnanciesCaused : [];
    return state;
};

SW.formerSexWorker = function () {
    return setup.Careers && typeof setup.Careers.playerFormerOccupation === "function"
        ? setup.Careers.playerFormerOccupation() === "escort"
        : false;
};

SW.playerSkill = function (id) {
    if (setup.CharacterCreation && typeof setup.CharacterCreation.effectiveSkillValue === "function") {
        return Number(setup.CharacterCreation.effectiveSkillValue(id)) || 0;
    }
    return 0;
};

SW.playerCharacter = function () {
    return setup.PlayerState && typeof setup.PlayerState.character === "function" ? (setup.PlayerState.character() || {}) : {};
};

SW.isAdultPerson = function (person) {
    return setup.Utils.isAdult(person) && person.sexualContentEligible !== false;
};

SW.clientCandidates = function () {
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
    const population = setup.NPC.ensurePopulation().filter(SW.isAdultPerson);
    const present = population.filter(person => Number(person.state && person.state.currentLocation) === 10);
    const local = population.filter(person => Number(person.homeLocation) === 10);
    const source = present.length >= 4 ? present : Array.from(new Map([...present, ...local].map(person => [person.id, person])).values());
    return source.filter(person => {
        const relation = person.playerRelation || {};
        const known = SW.ensure().clientProfiles[person.id];
        if (known && known.banned) return false;
        return (Number(relation.affinity) || 0) > -80;
    });
};

SW.profileFor = function (person) {
    const state = SW.ensure();
    if (!person) return null;
    if (state.clientProfiles[person.id]) return state.clientProfiles[person.id];
    const personality = person.personality || {};
    const traits = new Set(Array.isArray(person.traits) ? person.traits : []);
    const occupation = setup.NPC && setup.NPC.OCCUPATIONS ? setup.NPC.OCCUPATIONS[person.occupation] : null;
    const tier = setup.Utils.clamp(Math.floor(Number(occupation && occupation.tier) || 1), 1, 4);
    const honesty = setup.Utils.clamp((Number(personality.honesty) || 50)
        + (traits.has("honest") ? 18 : 0) - (traits.has("manipulative") ? 16 : 0)
        - (traits.has("opportunistic") ? 10 : 0), 0, 100);
    const aggression = setup.Utils.clamp((Number(personality.aggression) || 50)
        + (traits.has("hotTempered") ? 12 : 0) + (traits.has("cruel") ? 14 : 0)
        + (traits.has("abusive") ? 20 : 0) + (traits.has("sadistic") ? 16 : 0), 0, 100);
    const respect = setup.Utils.clamp((Number(personality.empathy) || 50) * 0.55 + honesty * 0.35
        + (traits.has("kind") ? 12 : 0) + (traits.has("empathetic") ? 10 : 0)
        - (traits.has("domineering") ? 15 : 0) - (traits.has("abusive") ? 22 : 0), 0, 100);
    const generosity = setup.Utils.clamp(38 + ((Number(personality.empathy) || 50) - 50) * 0.25
        + (traits.has("generous") ? 28 : 0) - (traits.has("greedy") ? 24 : 0), 0, 100);
    const loneliness = setup.Utils.clamp(45 + (50 - (Number(personality.sociability) || 50)) * 0.45
        + (traits.has("quiet") ? 12 : 0) + (traits.has("romantic") ? 8 : 0) + (traits.has("anxious") ? 6 : 0), 0, 100);
    const budget = setup.Utils.clamp(6 + tier * 2 + setup.Utils.randomInt(0, 8)
        + (traits.has("generous") ? 3 : 0) - (traits.has("greedy") ? 2 : 0), 5, 24);
    const openingOffer = setup.Utils.clamp(budget - setup.Utils.randomInt(3, 8), 2, budget);
    const scamRisk = setup.Utils.clamp(10 + (55 - honesty) * 0.55 + (traits.has("opportunistic") ? 15 : 0)
        + (traits.has("manipulative") ? 14 : 0), 2, 70);
    const theftRisk = setup.Utils.clamp(3 + (45 - honesty) * 0.25 + (traits.has("opportunistic") ? 8 : 0)
        + (traits.has("greedy") ? 6 : 0), 1, 32);
    const violenceRisk = setup.Utils.clamp(2 + Math.max(0, aggression - 55) * 0.28 + Math.max(0, 45 - respect) * 0.22
        + (traits.has("abusive") ? 10 : 0) + (traits.has("sadistic") ? 8 : 0), 1, 36);
    const conversationOnly = setup.Utils.randomInt(1, 100) <= setup.Utils.clamp(10 + loneliness * 0.28 + (traits.has("romantic") ? 8 : 0), 8, 42);
    const paymentStyle = honesty >= 68 ? setup.Utils.pick(["upfront", "split", "split"]) : honesty <= 34 ? setup.Utils.pick(["after", "after", "split"]) : setup.Utils.pick(["upfront", "split", "after"]);
    const profileId = respect >= 67 ? "gentle" : aggression >= 68 ? "rough" : "mixed";
    const profile = {
        personId: person.id,
        budget,
        openingOffer,
        honesty,
        aggression,
        respect,
        generosity,
        loneliness,
        scamRisk,
        theftRisk,
        violenceRisk,
        conversationOnly,
        paymentStyle,
        profileId,
        stiCarrier: setup.Utils.randomInt(1, 100) <= SW.BASE_STI_CARRIER_PERCENT,
        meetings: 0,
        satisfiedMeetings: 0,
        lastOutcome: null,
        knownReadLevel: 0
    };
    state.clientProfiles[person.id] = profile;
    return profile;
};

SW.searchDuration = function () {
    // Professional experience improves conversion and judgement, not the clock.
    // Even an experienced worker still has to spend real time finding a client.
    return Math.max(60, setup.GameTime.quantizeMinutes(setup.Utils.pick(SW.SEARCH_DURATIONS), "nearest"));
};

SW.activityOptions = function (source) {
    const id = String(source || "sexWork");
    const intimate = ["sexWorkIntimacy", "sexWorkDanger"].includes(id);
    return {
        intensity: intimate ? "moderate" : "light",
        heat: "normal",
        eventSource: id,
        suppressEvents: true,
        skills: intimate ? ["composure", "endurance"] : ["persuasion", "streetwise"]
    };
};

SW.activityLabel = function () {
    return setup.t("lower.sexwork.activity.label");
};

SW.interruptForCollapse = function (activityResult) {
    const state = SW.ensure();
    const session = state.current;
    const person = SW.currentPerson();
    if (session && person) {
        setup.Reputation.individual.change(person, { familiarity: 2, affinity: -1, trust: -1 });
        const profile = SW.currentProfile();
        if (profile) profile.lastOutcome = "collapse";
    }
    state.current = null;
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    if (setup.Survival && typeof setup.Survival.finalizeInterruptedActivity === "function") {
        return setup.Survival.finalizeInterruptedActivity(activityResult, {
            label: SW.activityLabel(),
            pay: 0,
            showPay: false
        });
    }
    return false;
};

SW.advance = function (minutes, source) {
    const duration = setup.GameTime.quantizeMinutes(minutes, "ceil");
    if (duration <= 0) return { elapsedMinutes: 0, completedMinutes: 0, interrupted: false };
    const options = SW.activityOptions(source);
    const result = setup.Survival && typeof setup.Survival.performActivity === "function"
        ? setup.Survival.performActivity(duration, options)
        : setup.GameTime.advance(duration, { source: source || "sexWork", suppressEvents: true });
    const elapsed = Number(result && (result.completedMinutes ?? result.elapsedMinutes)) || 0;
    SW.ensure().totalMinutes += elapsed;
    if (result && result.interrupted) {
        SW.interruptForCollapse(result);
        return Object.assign({}, result, { elapsedMinutes: elapsed, interrupted: true });
    }
    return Object.assign({}, result || {}, { elapsedMinutes: elapsed, interrupted: false });
};

SW.restoreStage = function (stage) {
    if (!SW.ensure().current) return;
    if (stage === "approach") SW.openApproach();
    else if (stage === "payment") SW.openPaymentTerms();
    else if (stage === "room") SW.openPrivateRoom();
    else if (stage === "nonpayment") SW.openNonpayment(Boolean(SW.ensure().current && SW.ensure().current.paid > 0));
};

SW.confirmRiskyStep = function (minutes, source, continueAction, restoreStage) {
    if (!setup.Survival || typeof setup.Survival.needsActivityWarning !== "function") return false;
    const reasons = setup.Survival.needsActivityWarning(minutes, SW.activityOptions(source));
    return setup.Survival.showActivityWarningDialog(minutes, reasons, continueAction, {
        silentCancel: true,
        onCancel: restoreStage ? () => setTimeout(() => SW.restoreStage(restoreStage), 0) : null
    });
};

SW.attractionResolution = function (person) {
    const profile = SW.profileFor(person);
    const professional = (SW.formerSexWorker() ? 6 : 0) + (typeof SW.standingModifier === "function" ? SW.standingModifier() : 0);
    const repeatClient = Math.min(8, (Number(profile && profile.satisfiedMeetings) || 0) * 2);
    return setup.InteractionResolution.resolve(person, {
        action: "sexWorkSolicit",
        context: "social",
        locationId: 10,
        difficulty: 23,
        baseModifier: professional + repeatClient,
        includeRelation: true,
        includeAppearance: true,
        includeReputation: true,
        includeCondition: true,
        includePersonality: true,
        includeTraits: true,
        skills: { persuasion: 5, streetwise: 2 },
        randomRange: 8,
        threshold: 0,
        slope: 1.45
    });
};

SW.readClient = function (person, profile) {
    const professional = SW.formerSexWorker() ? 10 : 0;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkReadClient",
        context: "social",
        locationId: 10,
        difficulty: 18,
        baseModifier: professional + (typeof SW.readBonus === "function" ? SW.readBonus() : 0),
        includeRelation: false,
        includeAppearance: false,
        includeReputation: false,
        skills: { empathy: 4, observation: 3, streetwise: 3 },
        randomRange: 5,
        threshold: 0,
        slope: 1.5
    });
    const level = result.outcome === "exceptional" ? 3 : result.success ? 2 : result.outcome === "partial" ? 1 : 0;
    profile.knownReadLevel = Math.max(Number(profile.knownReadLevel) || 0, level);
    return level;
};

SW.readHint = function (profile) {
    const level = Number(profile && profile.knownReadLevel) || 0;
    if (level <= 0) return "";
    if (level >= 3) {
        if (profile.violenceRisk >= 18) return setup.t("lower.sexwork.read.danger");
        if (profile.scamRisk >= 30) return setup.t("lower.sexwork.read.scam");
        if (profile.conversationOnly) return setup.t("lower.sexwork.read.lonely");
        if (profile.budget >= profile.openingOffer + 5) return setup.t("lower.sexwork.read.money");
        return setup.t("lower.sexwork.read.clear");
    }
    if (level >= 2) {
        if (profile.violenceRisk >= 23 || profile.scamRisk >= 40) return setup.t("lower.sexwork.read.uneasy");
        if (profile.budget >= profile.openingOffer + 5) return setup.t("lower.sexwork.read.flexible");
        return setup.t("lower.sexwork.read.neutral");
    }
    return setup.t("lower.sexwork.read.vague");
};

SW.start = function (confirmed, plannedDuration) {
    if (!setup.Utils.isAdult(SW.playerCharacter())) return false;
    const state = SW.ensure();
    if (state.current) return false;
    // v0.3.94: a known worker cannot keep working until the Underworld has had its say.
    if (typeof SW.career === "function" && SW.career().protection.pending) return SW.openProtectionDemand();
    const baseDuration = SW.searchDuration();
    const duration = Number(plannedDuration) || (typeof SW.searchDurationFor === "function" ? SW.searchDurationFor(baseDuration) : baseDuration);
    if (!confirmed && SW.confirmRiskyStep(duration, "sexWorkSearch", () => SW.start(true, duration), null)) return false;
    const candidates = SW.clientCandidates();
    if (!candidates.length) {
        setup.LowerDistrict.setResult("lower.sexwork.result.noClients", {}, "neutral");
        setup.LowerDistrict.refresh();
        return false;
    }
    state.attempts += 1;
    const activity = SW.advance(duration, "sexWorkSearch");
    if (activity.interrupted) return false;
    const shuffled = setup.RNG.shuffle(candidates, "sex-work-candidates").slice(0, Math.min(6, candidates.length));
    const scored = shuffled.map(person => ({ person, resolution: SW.attractionResolution(person) }));
    scored.sort((a, b) => Number(b.resolution.total) - Number(a.resolution.total));
    const pick = scored[0];
    if (!pick || !pick.resolution.success) {
        state.failedSearches += 1;
        setup.LowerDistrict.setResult("lower.sexwork.result.none", { minutes: duration }, "neutral");
        setup.LowerDistrict.refresh();
        return false;
    }
    const person = pick.person;
    const profile = SW.profileFor(person);
    SW.clientName(person);
    state.clientsFound += 1;
    const priceBonus = typeof SW.priceBonus === "function" ? SW.priceBonus() : 0;
    const session = {
        clientId: person.id,
        startedDay: setup.WorldState.currentDay(),
        priceBonus,
        price: Math.min(profile.budget + priceBonus, profile.openingOffer + priceBonus + Math.min(3, Number(profile.satisfiedMeetings) || 0)),
        originalOffer: profile.openingOffer,
        paymentTerm: profile.paymentStyle,
        paid: 0,
        tip: 0,
        satisfaction: 0,
        readLevel: SW.readClient(person, profile),
        negotiated: false,
        readAsked: false,
        upstairs: false,
        sexOccurred: false,
        conversationOnly: false,
        talkTried: false,
        dismissTried: false,
        outcome: null
    };
    if (typeof SW.prepareSession === "function") SW.prepareSession(session);
    state.current = session;
    SW.openApproach();
    return true;
};

SW.currentPerson = function () {
    const session = SW.ensure().current;
    return session && setup.NPC && typeof setup.NPC.personById === "function" ? setup.NPC.personById(session.clientId) : null;
};

SW.clientName = function (person) {
    if (!person) return setup.t("ui.unknown");
    return setup.World && typeof setup.World.encounterName === "function"
        ? setup.World.encounterName(person)
        : setup.NPC.displayName(person);
};

SW.currentProfile = function () {
    const person = SW.currentPerson();
    return person ? SW.profileFor(person) : null;
};

SW.closeSession = function (outcome, options) {
    const state = SW.ensure();
    const session = state.current;
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    if (!session) return false;
    const settings = options || {};
    session.outcome = outcome;
    if (profile) {
        profile.meetings += settings.countMeeting === false ? 0 : 1;
        if (settings.satisfied) profile.satisfiedMeetings += 1;
        profile.lastOutcome = outcome;
    }
    if (settings.countMeeting !== false) state.completedMeetings += 1;
    if (settings.relationship && person) setup.Reputation.individual.change(person, settings.relationship);
    if (typeof SW.afterSession === "function") SW.afterSession(outcome, session, settings);
    state.current = null;
    if (settings.resultKey) setup.LowerDistrict.setResult(settings.resultKey, settings.values || {}, settings.tone || "neutral");
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.LowerDistrict.refresh();
    if (settings.countMeeting !== false && setup.ContextEvents)
        setup.ContextEvents.scheduleCheck({ source: "sexWork", completed: true, actionKey: `sexWork247:${session.id || session.serial || state.completedMeetings}` });
    return true;
};

SW.addEarnings = function (amount) {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    if (!value) return 0;
    setup.Economy.setTokens((Number(setup.Economy.tokens()) || 0) + value);
    SW.ensure().totalEarned += value;
    return value;
};

SW.takeLoss = function (amount) {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    const available = Math.max(0, Number(setup.Economy.tokens()) || 0);
    const lost = Math.min(value, available);
    if (lost > 0) setup.Economy.setTokens(available - lost);
    SW.ensure().totalLost += lost;
    return lost;
};

SW.payUpfront = function (amount) {
    const session = SW.ensure().current;
    if (!session) return 0;
    const remaining = Math.max(0, Number(session.price) - Number(session.paid));
    const paid = SW.addEarnings(Math.min(remaining, Math.max(0, Number(amount) || 0)));
    session.paid += paid;
    return paid;
};

SW.openApproach = function () {
    const session = SW.ensure().current;
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    if (!session || !person || !profile) return false;
    const name = SW.clientName(person);
    setup.GameModal.open(setup.t("lower.sexwork.approach.title"), content => {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t("lower.sexwork.approach.lead", { name, offer: session.price });
        content.appendChild(lead);
        const hint = SW.readHint(profile);
        if (hint) {
            const note = document.createElement("p");
            note.className = "infirmary-treatment-terms";
            note.textContent = hint;
            content.appendChild(note);
        }
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.approach.accept", { price: session.price }), SW.tryGoUp, { className: "is-highlighted" });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.approach.haggle"), SW.hagglePrice, { disabled: Boolean(session.negotiated) });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.approach.ask"), SW.askIntent, { disabled: Boolean(session.readAsked) });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.approach.refuse"), () => SW.closeSession("refused", {
            countMeeting: false, resultKey: "lower.sexwork.result.refused", values: { name }, tone: "neutral"
        }));
        content.appendChild(actions);
    }, "lower-sexwork-modal");
    return true;
};

SW.askIntent = function (confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session || session.readAsked) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkReadClient", () => SW.askIntent(true), "approach")) return false;
    session.readAsked = true;
    const activity = SW.advance(15, "sexWorkReadClient");
    if (activity.interrupted) return false;
    session.readLevel = Math.max(session.readLevel, SW.readClient(person, profile));
    SW.openApproach();
    return true;
};

SW.hagglePrice = function (confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session || session.negotiated) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkHaggle", () => SW.hagglePrice(true), "approach")) return false;
    session.negotiated = true;
    const activity = SW.advance(15, "sexWorkHaggle");
    if (activity.interrupted) return false;
    const professional = (SW.formerSexWorker() ? 4 : 0) - (typeof SW.wearPenalty === "function" ? SW.wearPenalty() : 0);
    const budget = Number(profile.budget) + (Number(session.priceBonus) || 0);
    const gap = Math.max(0, budget - Number(session.price));
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkHaggle",
        context: "social",
        locationId: 10,
        difficulty: 22 + Math.ceil(gap / 2),
        baseModifier: professional,
        includeRelation: false,
        includeAppearance: true,
        skills: { commerce: 5, persuasion: 4, deception: 2 },
        randomRange: 8,
        threshold: 0,
        slope: 1.45
    });
    if (result.outcome === "exceptional") session.price = Math.min(budget, session.price + Math.min(3, Math.max(1, gap)));
    else if (result.success) session.price = Math.min(budget, session.price + Math.min(2, Math.max(1, gap)));
    else if (result.outcome === "partial") session.price = Math.min(budget, session.price + (gap > 0 ? 1 : 0));
    else if (result.outcome === "failure") session.price = Math.max(2, session.price - 1);
    else {
        return SW.closeSession("haggleLost", { countMeeting: false, resultKey: "lower.sexwork.result.haggleLost", values: { name: SW.clientName(person) }, tone: "bad" });
    }
    SW.openApproach();
    return true;
};

SW.tryGoUp = function (confirmed) {
    const person = SW.currentPerson();
    const session = SW.ensure().current;
    if (!person || !session) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkApproach", () => SW.tryGoUp(true), "approach")) return false;
    const activity = SW.advance(15, "sexWorkApproach");
    if (activity.interrupted) return false;
    const professional = SW.formerSexWorker() ? 6 : 0;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkGoUpstairs",
        context: "social",
        locationId: 10,
        difficulty: 20,
        baseModifier: professional,
        includeRelation: true,
        includeAppearance: true,
        skills: { persuasion: 5, empathy: 3, deception: 2 },
        randomRange: 8,
        threshold: 0,
        slope: 1.4
    });
    if (!result.success) {
        return SW.closeSession("wouldNotGo", { countMeeting: false, resultKey: "lower.sexwork.result.wouldNotGo", values: { name: SW.clientName(person) }, tone: "neutral" });
    }
    session.upstairs = true;
    SW.openPaymentTerms();
    return true;
};

SW.paymentTermLabel = function (term) {
    return setup.t(`lower.sexwork.payment.term.${["upfront", "split", "after"].includes(term) ? term : "after"}`);
};

SW.openPaymentTerms = function () {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    setup.GameModal.open(setup.t("lower.sexwork.payment.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead";
        lead.textContent = setup.t("lower.sexwork.payment.lead", {
            name: SW.clientName(person), price: session.price, term: SW.paymentTermLabel(session.paymentTerm)
        });
        content.appendChild(lead);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.payment.accept"), SW.acceptPaymentTerms, { className: "is-highlighted" });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.payment.upfront"), SW.demandUpfront);
        if (session.paymentTerm === "after") setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.payment.split"), SW.demandSplit);
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.payment.leave"), () => SW.closeSession("paymentTermsRefused", {
            countMeeting: false, resultKey: "lower.sexwork.result.paymentLeave", values: { name: SW.clientName(person) }, tone: "neutral"
        }));
        content.appendChild(actions);
    }, "lower-sexwork-modal");
    return true;
};

SW.acceptPaymentTerms = function (confirmed) {
    const session = SW.ensure().current;
    if (!session) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkPaymentTerms", () => SW.acceptPaymentTerms(true), "payment")) return false;
    const activity = SW.advance(15, "sexWorkPaymentTerms");
    if (activity.interrupted) return false;
    if (session.paymentTerm === "upfront") SW.payUpfront(session.price);
    else if (session.paymentTerm === "split") SW.payUpfront(Math.ceil(session.price / 2));
    SW.openPrivateRoom();
    return true;
};

SW.demandPaymentChange = function (target, confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkPaymentDemand", () => SW.demandPaymentChange(target, true), "payment")) return false;
    const activity = SW.advance(15, "sexWorkPaymentDemand");
    if (activity.interrupted) return false;
    const professional = SW.formerSexWorker() ? 5 : 0;
    const difficulty = target === "upfront" ? 27 : 21;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkPaymentDemand", context: "social", locationId: 10,
        difficulty: difficulty + Math.round(profile.scamRisk / 10), baseModifier: professional,
        includeRelation: false, includeAppearance: false,
        skills: { commerce: 5, streetwise: 4, intimidation: 2, persuasion: 2 }, randomRange: 8, threshold: 0, slope: 1.35
    });
    if (result.success) {
        session.paymentTerm = target;
        if (target === "upfront") SW.payUpfront(session.price);
        else SW.payUpfront(Math.ceil(session.price / 2));
        return SW.openPrivateRoom();
    }
    if (result.outcome === "partial") {
        session.paymentTerm = "split";
        SW.payUpfront(Math.ceil(session.price / 2));
        return SW.openPrivateRoom();
    }
    if (result.outcome === "disaster" || profile.honesty < 25) {
        return SW.closeSession("paymentDemandLost", { countMeeting: false, resultKey: "lower.sexwork.result.paymentDemandLost", values: { name: SW.clientName(person) }, tone: "bad" });
    }
    session.paymentTerm = "after";
    return SW.openPrivateRoom();
};
SW.demandUpfront = function () { return SW.demandPaymentChange("upfront"); };
SW.demandSplit = function () { return SW.demandPaymentChange("split"); };

SW.openPrivateRoom = function () {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    setup.GameModal.open(setup.t("lower.sexwork.room.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead";
        lead.textContent = setup.t(profile.conversationOnly ? "lower.sexwork.room.lead.lonely" : "lower.sexwork.room.lead", {
            name: SW.clientName(person), paid: session.paid, price: session.price
        });
        content.appendChild(lead);
        const hint = SW.readHint(profile);
        if (hint) { const note = document.createElement("p"); note.className = "infirmary-treatment-terms"; note.textContent = hint; content.appendChild(note); }
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.room.talk"), SW.tryConversationOnly, { disabled: Boolean(session.talkTried) });
        if (session.paid > 0) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.room.dismiss"), SW.tryDismissPaidClient, { disabled: Boolean(session.dismissTried) });
        if (typeof SW.renderRoomExtras === "function") SW.renderRoomExtras(actions, session, profile);
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.room.intimacy"), SW.tryBeginIntimacy, { className: "is-highlighted" });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.room.leave"), SW.tryLeaveRoom);
        content.appendChild(actions);
    }, "lower-sexwork-modal");
    return true;
};

SW.tryConversationOnly = function (confirmed, plannedDuration) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session || session.talkTried) return false;
    const duration = Number(plannedDuration) || setup.Utils.pick(SW.CONVERSATION_DURATIONS);
    if (!confirmed && SW.confirmRiskyStep(duration, "sexWorkConversation", () => SW.tryConversationOnly(true, duration), "room")) return false;
    session.talkTried = true;
    const professional = SW.formerSexWorker() ? 6 : 0;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkConversationOnly", context: "social", locationId: 10,
        difficulty: profile.conversationOnly ? 13 : 34,
        baseModifier: professional + Math.round(profile.loneliness / 12),
        includeRelation: true, includeAppearance: true,
        skills: { empathy: 5, persuasion: 4, deception: 3 }, randomRange: 9, threshold: 0, slope: 1.35
    });
    const activity = SW.advance(duration, "sexWorkConversation");
    if (activity.interrupted) return false;
    const enoughForConversation = profile.conversationOnly
        ? ["exceptional", "success", "partial"].includes(result.outcome)
        : result.outcome === "exceptional";
    if (enoughForConversation) {
        session.conversationOnly = true;
        session.satisfaction = result.outcome === "exceptional" ? 88 : result.outcome === "success" ? 70 : 52;
        SW.ensure().conversationOnlyMeetings += 1;
        return SW.settleMeeting("conversation");
    }
    if (result.outcome === "disaster" && SW.rollDanger(profile, 1.25)) return SW.openDanger("conversationRefusal");
    setup.LowerDistrict.setResult("lower.sexwork.result.talkFailed", { name: SW.clientName(person) }, "neutral");
    return SW.openPrivateRoom();
};

SW.refundPaid = function (amount) {
    const session = SW.ensure().current;
    const refund = Math.min(Math.max(0, Math.floor(Number(amount) || 0)), Number(session && session.paid) || 0, Number(setup.Economy.tokens()) || 0);
    if (refund <= 0) return 0;
    setup.Economy.changeTokens(-refund);
    SW.ensure().totalEarned = Math.max(0, Number(SW.ensure().totalEarned) - refund);
    session.paid = Math.max(0, Number(session.paid) - refund);
    return refund;
};

SW.tryDismissPaidClient = function (confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session || session.dismissTried) return false;
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkDismiss", () => SW.tryDismissPaidClient(true), "room")) return false;
    session.dismissTried = true;
    const activity = SW.advance(15, "sexWorkDismiss");
    if (activity.interrupted) return false;
    const professional = SW.formerSexWorker() ? 5 : 0;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkDismissPaid", context: "social", locationId: 10,
        difficulty: 34, baseModifier: professional,
        includeRelation: true, includeAppearance: true,
        skills: { deception: 5, persuasion: 4, empathy: 2 }, randomRange: 9, threshold: 0, slope: 1.3
    });
    if (result.outcome === "exceptional") {
        session.satisfaction = 45;
        return SW.finishPaidMeeting("dismissed", true);
    }
    if (result.success) {
        const refund = SW.refundPaid(Math.ceil((Number(session.paid) || 0) / 2));
        session.satisfaction = 38;
        session.dismissRefund = refund;
        return SW.finishPaidMeeting("dismissed", true);
    }
    if (SW.rollDanger(profile, result.outcome === "disaster" ? 1.7 : 1.15)) return SW.openDanger("dismissFailed");
    session.satisfaction = 10;
    setup.LowerDistrict.setResult("lower.sexwork.result.dismissFailed", { name: SW.clientName(person) }, "bad");
    return SW.openPrivateRoom();
};

SW.tryLeaveRoom = function () {
    const profile = SW.currentProfile();
    if (!profile) return false;
    if (SW.rollDanger(profile, 1.2)) return SW.openDanger("leave");
    return SW.closeSession("left", { resultKey: "lower.sexwork.result.left", tone: "neutral", relationship: { familiarity: 1, affinity: -1 } });
};

SW.rollDanger = function (profile, multiplier) {
    const factor = typeof SW.dangerFactor === "function" ? SW.dangerFactor() : 1;
    const chance = setup.Utils.clamp(Math.round((Number(profile && profile.violenceRisk) || 0) * (Number(multiplier) || 1) * factor), 1, 65);
    return setup.Utils.randomInt(1, 100) <= (setup.Difficulty && typeof setup.Difficulty.adverseChance === "function" ? setup.Difficulty.adverseChance(chance) : chance);
};

SW.tryBeginIntimacy = function (confirmed) {
    const profile = SW.currentProfile();
    if (!profile) return false;
    // The exact scene length varies, but 90 minutes is the minimum sensible
    // warning horizon before committing to a private encounter.
    if (!confirmed && SW.confirmRiskyStep(90, "sexWorkIntimacy", () => SW.tryBeginIntimacy(true), "room")) return false;
    if (SW.rollDanger(profile, 0.8)) return SW.openDanger("boundary");
    return SW.openIntimacy();
};

SW.openDanger = function (reason) {
    const person = SW.currentPerson();
    const session = SW.ensure().current;
    if (!person || !session) return false;
    setup.GameModal.open(setup.t("lower.sexwork.danger.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead";
        lead.textContent = setup.t(`lower.sexwork.danger.${reason}`, { name: SW.clientName(person) });
        content.appendChild(lead);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.danger.deescalate"), () => SW.resolveDanger("deescalate"));
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.danger.escape"), () => SW.resolveDanger("escape"));
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.danger.fight"), () => SW.resolveDanger("fight"), { className: "is-danger" });
        content.appendChild(actions);
    }, "lower-sexwork-danger-modal");
    return true;
};

SW.resolveDanger = function (mode, confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    if (!person || !profile) return false;
    if (mode !== "fight" && !confirmed && SW.confirmRiskyStep(15, "sexWorkDanger", () => SW.resolveDanger(mode, true), null)) return false;
    const activity = SW.advance(15, "sexWorkDanger");
    if (activity.interrupted) return false;
    if (mode === "fight") return SW.startDangerFight(person);
    const settings = mode === "deescalate"
        ? { action: "sexWorkDeescalate", difficulty: 22 + Math.round(profile.aggression / 12), skills: { empathy: 4, persuasion: 4, composure: 4, intimidation: 2 } }
        : { action: "sexWorkEscape", difficulty: 20 + Math.round(profile.aggression / 15), skills: { agility: 5, instinct: 4, streetwise: 3, composure: 2 } };
    const professional = SW.formerSexWorker() ? 6 : 0;
    const result = setup.InteractionResolution.resolve(person, {
        ...settings, context: "physical", locationId: 10, baseModifier: professional,
        includeRelation: false, includeAppearance: false, includeReputation: false,
        randomRange: 7, threshold: 0, slope: 1.5
    });
    if (result.success) {
        setup.Reputation.individual.change(person, { familiarity: 3, affinity: -12, trust: -18, resentment: 10, fear: mode === "deescalate" ? 0 : 3 });
        return SW.closeSession(`danger_${mode}_escaped`, { resultKey: `lower.sexwork.result.danger.${mode}`, tone: "bad", countMeeting: true });
    }
    return SW.startDangerFight(person, true);
};

SW.startDangerFight = function (person, openingDisadvantage) {
    if (!setup.FightMinigame || typeof setup.FightMinigame.start !== "function") return SW.resolveAssaultLoss(person);
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.FightMinigame.start({
        opponent: person,
        opponents: [person],
        context: "sexWorkDanger",
        stakes: "escape",
        maxExchanges: 6,
        openingDisadvantage: Boolean(openingDisadvantage),
        onFinish(result) {
            if (result && result.outcome === "loss") SW.resolveAssaultLoss(person);
            else {
                setup.Reputation.individual.change(person, { familiarity: 3, affinity: -18, trust: -22, fear: 8, resentment: 12 });
                SW.closeSession("danger_fight_win", { resultKey: "lower.sexwork.result.danger.fightWin", tone: "bad", countMeeting: true });
            }
        }
    });
    return true;
};

SW.resolveAssaultLoss = function (person) {
    const session = SW.ensure().current;
    const profile = SW.currentProfile();
    if (!session || !profile) return false;
    setup.PlayerState.adjustStress(24);
    setup.PlayerState.setHealth(setup.Utils.clamp((Number(setup.PlayerState.health())) - 6, 0, 100));
    if (setup.Survival && typeof setup.Survival.addInjury === "function") {
        setup.Survival.addInjury(setup.Utils.pick(["bruise", "laceration"]), setup.Utils.randomInt(18, 34), { source: "sexWorkAssault", bodyPart: setup.Utils.pick(["torso", "arms", "legs"]) });
    }
    session.sexOccurred = true;
    session.assault = true;
    SW.applySexualHealthRisk(person, { coerced: true, rounds: 3, ending: "assault" });
    setup.Reputation.individual.change(person, { familiarity: 5, affinity: -35, trust: -45, fear: 12, resentment: 25 });
    return SW.closeSession("assaulted", {
        resultKey: "lower.sexwork.result.danger.assault", values: { name: SW.clientName(person) }, tone: "bad", countMeeting: true
    });
};

SW.filteredIntimacyActions = function (state) {
    return setup.IntimacyCore.filteredActions(state);
};

SW.endingKey = function (ending) {
    const map = { sharedClimax: "shared", lysaClimax: "partner", playerClimax: "player", selfishClimax: "selfish", painCollapse: "pain", lysaStops: "boundary", lysaEndsAngry: "angry", stop: "stop" };
    return map[String(ending || "")] || "stop";
};

SW.ensureEncounterDefinition = function () {
    if (SW._encounterReady) return true;
    if (!setup.InteractiveEncounter || !setup.IntimacyCore) return false;
    setup.InteractiveEncounter.register({
        id: SW.ENCOUNTER_ID,
        mode: "runtime",
        rngKey: "lower-sex-work-intimacy",
        initialStage: "opening",
        meters: { tension: { min: -100, max: 100 }, pleasure: { min: 0, max: 100 }, arousal: { min: 0, max: 100 }, pain: { min: 0, max: 100 }, playerPleasure: { min: 0, max: 100 } },
        createState(options) {
            const state = setup.IntimacyCore.createState(options && options.profileId);
            state.personId = String(options && options.personId || "");
            return state;
        },
        actions(state) { return SW.filteredIntimacyActions(state); },
        resolveAction(state, action) {
            if (action.runtimeStop) { state.ended = true; state.ending = "stop"; state.feedbackKey = "listening"; return { automatic: true, success: true }; }
            const previousRound = Number(state.round) || 0;
            setup.IntimacyCore.applyChoice(state, action.id);
            state.round = previousRound;
            return { automatic: true, success: true };
        },
        commit(state) {
            if (state._sexWorkFinalized) return;
            state._sexWorkFinalized = true;
            const person = setup.NPC.personById(state.personId);
            const session = SW.ensure().current;
            if (!person || !session) return;
            const duration = setup.Utils.clamp(60 + Math.max(0, Number(state.round) || 0) * 15, 60, 120);
            const activity = SW.advance(duration, "sexWorkIntimacy");
            if (activity.interrupted || !SW.ensure().current) return;
            session.sexOccurred = true;
            session.intimacyEnding = SW.endingKey(state.ending);
            session.satisfaction = setup.Utils.clamp(Math.round((Number(state.pleasure) || 0) * 0.72 + (100 - Math.abs(Number(state.tension) || 0)) * 0.18 - (Number(state.pain) || 0) * 0.18), 0, 100);
            SW.ensure().consensualSexMeetings += 1;
            SW.applySexualHealthRisk(person, state);
        },
        ui: {
            title(state) { const person = setup.NPC.personById(state.personId); return setup.t("lower.sexwork.intimacy.title", { name: person ? SW.clientName(person) : "" }); },
            note: () => setup.t("lower.sexwork.intimacy.note"),
            intro(state) { const person = setup.NPC.personById(state.personId); return [setup.t("lower.sexwork.intimacy.intro.1", { name: person ? SW.clientName(person) : "" }), setup.t("lower.sexwork.intimacy.intro.2")]; },
            stageText(state) { return setup.t(`romance.intimacy.stage.${setup.RomanceDates.genericStageKey(state.stage)}`); },
            feedbackText(state) { const key = setup.RomanceDates.feedbackKey(state.feedbackKey); return key ? setup.t(`romance.intimacy.feedback.${key}`) : ""; },
            prompt: () => setup.t("romance.intimacy.prompt"),
            actionLabel(action) { return action.runtimeStop ? setup.t("romance.intimacy.action.stop") : setup.t(`romance.intimacy.action.${action.tone || "balanced"}`); },
            sideHeader(state) { const person = setup.NPC.personById(state.personId); return person ? SW.clientName(person) : ""; },
            meters: [
                { key: "tension", type: "bipolar", label: () => setup.t("romance.intimacy.meter.tension"), status(value) { if (value >= 50) return setup.t("romance.intimacy.tension.stressed"); if (value <= -50) return setup.t("romance.intimacy.tension.restless"); return setup.t("romance.intimacy.tension.calm"); } },
                { key: "pleasure", label: () => setup.t("romance.intimacy.meter.partnerPleasure") },
                { key: "arousal", label: () => setup.t("romance.intimacy.meter.arousal") },
                { key: "pain", label: () => setup.t("romance.intimacy.meter.pain") },
                { key: "playerPleasure", label: () => setup.t("romance.intimacy.meter.playerPleasure") }
            ],
            endedTitle: () => setup.t("lower.sexwork.intimacy.ended"),
            endingText(state) { return setup.t(`lower.sexwork.intimacy.ending.${SW.endingKey(state.ending)}`); },
            closeLabel: () => setup.t("romance.intimacy.close"),
            visual: () => "assets/erotics/backgrounds/shadow_room_01.webp",
            visualClass: "interactive-encounter-visual intimacy-encounter-visual",
            modalClass: "romance-intimacy-modal"
        }
    });
    SW._encounterReady = true;
    return true;
};

SW.openIntimacy = function () {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const player = SW.playerCharacter();
    /* Never trust the clientId captured earlier in a potentially edited save. */
    if (!SW.isAdultPerson(person) || !setup.Utils.isAdult(player)
        || !profile || !SW.ensureEncounterDefinition()) return false;
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    const state = setup.InteractiveEncounter.create(SW.ENCOUNTER_ID, { mode: "runtime", personId: person.id, profileId: profile.profileId });
    setup.InteractiveEncounter.open(SW.ENCOUNTER_ID, {
        state, mode: "runtime",
        onClose() {
            if (!state._sexWorkFinalized) {
                state.ended = true;
                state.ending = state.ending || "stop";
                const definition = setup.InteractiveEncounter.get(SW.ENCOUNTER_ID);
                if (definition && typeof definition.commit === "function") definition.commit(state);
            }
            const run = () => SW.settleMeeting("intimacy");
            if (typeof setTimeout === "function") setTimeout(run, 0); else run();
        }
    });
    return true;
};

SW.meetingPayDecision = function (person, profile, session) {
    const remaining = Math.max(0, Number(session.price) - Number(session.paid));
    if (remaining <= 0) return { kind: "paid", amount: 0 };
    const satisfaction = Number(session.satisfaction) || 0;
    const refusalChance = setup.Utils.clamp(Math.round(profile.scamRisk * 0.72 + Math.max(0, 42 - satisfaction) * 0.45), 2, 82);
    if (setup.Utils.randomInt(1, 100) <= refusalChance) {
        const underpay = profile.honesty >= 35 && setup.Utils.randomInt(1, 100) <= 45;
        if (underpay) return { kind: "short", amount: Math.max(1, Math.floor(remaining / 2)) };
        return { kind: "refuse", amount: 0 };
    }
    let amount = remaining;
    if (satisfaction >= 78 && setup.Utils.randomInt(1, 100) <= setup.Utils.clamp(profile.generosity, 10, 80)) {
        amount += setup.Utils.randomInt(1, Math.max(1, Math.min(6, Math.ceil(profile.budget / 4))));
        return { kind: "bonus", amount };
    }
    return { kind: "paid", amount };
};

SW.settleMeeting = function (kind) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    const activity = SW.advance(15, "sexWorkSettlement");
    if (activity.interrupted) return false;
    const payment = SW.meetingPayDecision(person, profile, session);
    if (payment.kind === "refuse") return SW.openNonpayment();
    if (payment.amount > 0) {
        const remainingBefore = Math.max(0, Number(session.price) - Number(session.paid));
        const gained = SW.addEarnings(payment.amount);
        const contractPaid = Math.min(gained, remainingBefore);
        const bonus = Math.max(0, gained - remainingBefore);
        session.paid += contractPaid;
        session.tip = (Number(session.tip) || 0) + bonus;
    }
    if (payment.kind === "short") return SW.openShortPayment(payment.amount);
    return SW.finishPaidMeeting(payment.kind === "bonus" ? "bonus" : kind, true);
};

SW.openShortPayment = function () {
    const person = SW.currentPerson();
    const session = SW.ensure().current;
    if (!person || !session) return false;
    return SW.openNonpayment(true);
};

SW.openNonpayment = function (partial) {
    const person = SW.currentPerson();
    const session = SW.ensure().current;
    if (!person || !session) return false;
    setup.GameModal.open(setup.t("lower.sexwork.nonpay.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead";
        lead.textContent = setup.t(partial ? "lower.sexwork.nonpay.partial" : "lower.sexwork.nonpay.refuse", {
            name: SW.clientName(person), paid: session.paid, price: session.price
        });
        content.appendChild(lead);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.nonpay.persuade"), () => SW.recoverPayment("persuade"));
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.nonpay.threaten"), () => SW.recoverPayment("threaten"));
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.nonpay.fight"), () => SW.recoverPayment("fight"), { className: "is-danger" });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.nonpay.leave"), () => SW.finishPaidMeeting("unpaid", false));
        content.appendChild(actions);
    }, "lower-sexwork-modal");
    return true;
};

SW.recoverPayment = function (mode, confirmed) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    if (mode === "fight") return SW.startPaymentFight(person);
    if (!confirmed && SW.confirmRiskyStep(15, "sexWorkRecoverPayment", () => SW.recoverPayment(mode, true), "nonpayment")) return false;
    const activity = SW.advance(15, "sexWorkRecoverPayment");
    if (activity.interrupted) return false;
    const result = setup.InteractionResolution.resolve(person, {
        action: mode === "persuade" ? "sexWorkCollectPersuade" : "sexWorkCollectThreaten",
        context: "social", locationId: 10,
        difficulty: mode === "persuade" ? 22 + Math.round(profile.scamRisk / 16) : 20 + Math.round((100 - profile.aggression) / 18),
        baseModifier: SW.formerSexWorker() ? 4 : 0,
        includeRelation: false, includeAppearance: false,
        skills: mode === "persuade" ? { persuasion: 5, commerce: 4, deception: 2 } : { intimidation: 5, composure: 3, streetwise: 2 },
        randomRange: 7, threshold: 0, slope: 1.5
    });
    if (result.success) {
        const remaining = Math.max(0, Number(session.price) - Number(session.paid));
        SW.addEarnings(remaining); session.paid += remaining;
        return SW.finishPaidMeeting(`recovered_${mode}`, true);
    }
    if (mode === "threaten" && (result.outcome === "disaster" || SW.rollDanger(profile, 1.1))) return SW.startPaymentFight(person);
    return SW.finishPaidMeeting(`unpaid_${mode}`, false);
};

SW.startPaymentFight = function (person) {
    if (!setup.FightMinigame || typeof setup.FightMinigame.start !== "function") return SW.finishPaidMeeting("unpaid_fight", false);
    if (setup.GameModal && typeof setup.GameModal.close === "function") setup.GameModal.close({ silent: true });
    setup.FightMinigame.start({ opponent: person, opponents: [person], context: "sexWorkPayment", stakes: "payment", maxExchanges: 6,
        onFinish(result) {
            const session = SW.ensure().current;
            if (!session) return;
            if (result && result.outcome !== "loss") {
                const remaining = Math.max(0, Number(session.price) - Number(session.paid));
                SW.addEarnings(remaining); session.paid += remaining;
                SW.finishPaidMeeting("paymentFightWon", true);
            } else SW.finishPaidMeeting("paymentFightLost", false);
        }
    });
    return true;
};

SW.checkTheft = function (person, profile) {
    if (!person || !profile) return 0;
    const theftRisk = Number(profile.theftRisk) * (typeof SW.theftFactor === "function" ? SW.theftFactor() : 1);
    if (setup.Utils.randomInt(1, 100) > theftRisk) return 0;
    const result = setup.InteractionResolution.resolve(person, {
        action: "sexWorkNoticeTheft", context: "physical", locationId: 10,
        difficulty: 19, baseModifier: SW.formerSexWorker() ? 5 : 0,
        includeRelation: false, includeAppearance: false, includeReputation: false,
        skills: { observation: 5, streetwise: 4, instinct: 2 }, randomRange: 6, threshold: 0, slope: 1.5
    });
    if (result.success) return -1;
    return SW.takeLoss(setup.Utils.randomInt(2, 7));
};

SW.relationshipDeltaForMeeting = function (outcome, session, satisfied, theft) {
    const meeting = session || {};
    const satisfaction = setup.Utils.clamp(Number(meeting.satisfaction) || 0, 0, 100);
    const sexOccurred = Boolean(meeting.sexOccurred);
    const delta = { familiarity: 3, affinity: 0, trust: 0, respect: 0, attraction: 0, resentment: 0, fear: 0 };

    // A real client remembers the quality of the encounter, not merely whether
    // the transaction reached its final screen. Very good meetings can build a
    // genuine bond; poor ones erode it. Transactional sex never creates romance
    // by itself, but attraction can move when sex actually occurred.
    if (satisfaction >= 88) {
        Object.assign(delta, { familiarity: 5, affinity: 7, trust: 4, respect: 3, attraction: sexOccurred ? 4 : 1, resentment: -3 });
    } else if (satisfaction >= 72) {
        Object.assign(delta, { familiarity: 4, affinity: 5, trust: 3, respect: 2, attraction: sexOccurred ? 3 : 1, resentment: -2 });
    } else if (satisfaction >= 55) {
        Object.assign(delta, { familiarity: 4, affinity: 2, trust: 1, respect: 1, attraction: sexOccurred ? 1 : 0, resentment: -1 });
    } else if (satisfaction >= 35) {
        Object.assign(delta, { familiarity: 3, affinity: -1, trust: -1, respect: -1, attraction: sexOccurred ? -1 : 0, resentment: 1 });
    } else {
        Object.assign(delta, { familiarity: 3, affinity: -5, trust: -4, respect: -3, attraction: sexOccurred ? -3 : -1, resentment: 5 });
    }

    if (!satisfied) {
        delta.affinity -= 2;
        delta.trust -= 3;
        delta.respect -= 2;
        delta.resentment += 3;
    }

    // Payment disputes are deliberately separate from sexual satisfaction. A
    // client can have enjoyed the meeting and still resent being forced to pay.
    if (outcome === "recovered_persuade") {
        delta.affinity -= 2; delta.trust -= 3; delta.respect += 1; delta.resentment += 2;
    } else if (outcome === "recovered_threaten") {
        delta.affinity -= 7; delta.trust -= 9; delta.respect -= 1; delta.fear += 6; delta.resentment += 8;
    } else if (outcome === "paymentFightWon") {
        delta.affinity -= 13; delta.trust -= 15; delta.respect -= 2; delta.fear += 10; delta.resentment += 14;
    } else if (outcome === "paymentFightLost") {
        delta.affinity -= 9; delta.trust -= 11; delta.respect -= 6; delta.fear += 3; delta.resentment += 10;
    } else if (String(outcome || "").startsWith("unpaid")) {
        delta.affinity -= 3; delta.trust -= 4; delta.respect -= 4; delta.resentment += 3;
    } else if (outcome === "dismissed") {
        // Being talked out of the promised service may still be skilful, but most
        // clients do not remember it as a fully satisfactory appointment.
        delta.affinity -= 2; delta.trust -= 3; delta.respect -= 1; delta.resentment += 2;
    }

    // Theft makes the meeting socially bad even if everything beforehand went
    // well. A caught thief can respect the player's alertness while resenting it.
    if (theft > 0) {
        delta.affinity -= 3; delta.trust -= 5; delta.respect -= 6; delta.resentment += 3;
    } else if (theft < 0) {
        delta.affinity -= 5; delta.trust -= 7; delta.respect += 1; delta.fear += 2; delta.resentment += 7;
    }

    return delta;
};

SW.finishPaidMeeting = function (outcome, satisfied) {
    const person = SW.currentPerson();
    const profile = SW.currentProfile();
    const session = SW.ensure().current;
    if (!person || !profile || !session) return false;
    const theft = SW.checkTheft(person, profile);
    const paid = (Number(session.paid) || 0) + (Number(session.tip) || 0);
    const relationship = SW.relationshipDeltaForMeeting(outcome, session, satisfied, theft);
    const resultKey = theft > 0 ? "lower.sexwork.result.finishedStolen" : theft < 0 ? "lower.sexwork.result.finishedCaughtTheft" : "lower.sexwork.result.finished";
    return SW.closeSession(outcome, {
        satisfied, resultKey,
        values: { name: SW.clientName(person), pay: paid, loss: Math.max(0, theft) },
        tone: theft > 0 ? "bad" : satisfied ? "good" : "neutral",
        relationship
    });
};

SW.applySexualHealthRisk = function (person, intimacyState) {
    if (!person || !SW.isAdultPerson(person)) return;
    const state = SW.ensure();
    const profile = SW.profileFor(person);
    const health = state.health;
    const rounds = Math.max(1, Number(intimacyState && intimacyState.rounds) || Number(intimacyState && intimacyState.round) || 1);
    const coerced = Boolean(intimacyState && intimacyState.coerced);
    const contactFactor = coerced ? 1.3 : setup.Utils.clamp(0.65 + rounds * 0.10, 0.7, 1.2);
    if (profile && profile.stiCarrier && (!health.sti || health.sti.status === "cleared")) {
        const base = setup.Utils.clamp(Math.round(24 * contactFactor), 8, 38);
        const chance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function" ? setup.Difficulty.adverseChance(base) : base;
        if (setup.Utils.randomInt(1, 100) <= chance) {
            const day = Number(setup.WorldState.currentDay()) || 1;
            health.sti = { status: "incubating", sourceId: person.id, exposureDay: day, symptomDay: day + setup.Utils.randomInt(3, 8), severity: setup.Utils.randomInt(1, 3) };
        }
    }
    SW.applyPregnancyRisk(person, intimacyState);
};

SW.applyPregnancyRisk = function (person, intimacyState) {
    const health = SW.ensure().health;
    const player = SW.playerCharacter();
    const playerSex = String(player.sex || "");
    const clientSex = String(person.sex || "");
    const coerced = Boolean(intimacyState && intimacyState.coerced);
    if (!((playerSex === "female" && clientSex === "male") || (playerSex === "male" && clientSex === "female"))) return false;
    const composure = SW.playerSkill("composure");
    const professional = SW.formerSexWorker() ? 15 : 0;
    let withdrawalChance;
    if (playerSex === "male") {
        withdrawalChance = setup.Utils.clamp(58 + composure * 6 + professional - (coerced ? 28 : 0), 18, 96);
    } else {
        const profile = SW.profileFor(person);
        withdrawalChance = setup.Utils.clamp(38 + (profile ? profile.respect * 0.38 : 20) + professional + composure * 2 - (coerced ? 45 : 0), 5, 94);
    }
    const withdrawalSucceeded = setup.Utils.randomInt(1, 100) <= withdrawalChance;
    if (withdrawalSucceeded) return false;
    const conceptionChance = setup.Difficulty && typeof setup.Difficulty.adverseChance === "function"
        ? setup.Difficulty.adverseChance(SW.BASE_CONCEPTION_PERCENT) : SW.BASE_CONCEPTION_PERCENT;
    if (setup.Utils.randomInt(1, 100) > conceptionChance) return false;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (playerSex === "female") {
        if (!health.pregnancy || ["none", "ended"].includes(health.pregnancy.status)) {
            health.pregnancy = { status: "possible", conceptionDay: day, detectDay: day + setup.Utils.randomInt(12, 20), otherParentId: person.id, coerced };
        }
    } else {
        const existing = health.pregnanciesCaused.find(entry => entry && entry.personId === person.id && entry.status !== "ended");
        if (!existing) health.pregnanciesCaused.push({ personId: person.id, status: "possible", conceptionDay: day, revealDay: day + setup.Utils.randomInt(14, 24), revealed: false });
    }
    return true;
};

SW.onTimeStep = function () {
    const state = SW.ensure();
    if (typeof SW.dailyStanding === "function") SW.dailyStanding();
    const survival = setup.Survival && typeof setup.Survival.ensure === "function" ? setup.Survival.ensure({ skipRecovery: true }) : null;
    if (state.current && Number(setup.WorldState.locationId()) !== 10 && survival && (survival.sleeping || survival.suppressCritical) && survival.lastCollapseReason) {
        const person = SW.currentPerson();
        if (person) setup.Reputation.individual.change(person, { familiarity: 2, affinity: -1, trust: -1 });
        const profile = SW.currentProfile();
        if (profile) profile.lastOutcome = "collapse";
        state.current = null;
        if (!survival.lastInterruptedActivity) {
            survival.lastInterruptedActivity = { label: SW.activityLabel(), pay: 0, showPay: false, completedMinutes: 0, plannedMinutes: 0 };
        }
    }
    const health = state.health;
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (health.sti && health.sti.status === "incubating" && day >= Number(health.sti.symptomDay)) {
        health.sti.status = "symptomatic";
        health.pendingNotice = health.pendingNotice || "sti";
    }
    if (health.pregnancy && health.pregnancy.status === "possible" && day >= Number(health.pregnancy.detectDay)) {
        health.pregnancy.status = "suspected";
        health.pendingNotice = health.pendingNotice || "pregnancy";
    }
    health.pregnanciesCaused.forEach(entry => {
        if (!entry || entry.revealed || entry.status !== "possible" || day < Number(entry.revealDay)) return;
        entry.revealed = true;
        entry.status = "revealed";
        const profile = state.clientProfiles[entry.personId];
        if (profile) profile.pendingPregnancyReturn = true;
    });
};

SW.openHealthNoticeIfNeeded = function () {
    const health = SW.ensure().health;
    if (!health.pendingNotice || !setup.GameModal || typeof setup.GameModal.open !== "function") return false;
    const notice = health.pendingNotice;
    health.pendingNotice = null;
    const key = notice === "pregnancy" ? "lower.sexwork.health.pregnancy" : "lower.sexwork.health.sti";
    setup.GameModal.open(setup.t("lower.sexwork.health.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead"; lead.textContent = setup.t(key); content.appendChild(lead);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("context.event.continue"), () => setup.GameModal.close());
        content.appendChild(actions);
    }, "lower-sexwork-health-modal");
    return true;
};

SW.pendingClientPregnancy = function () {
    const state = SW.ensure();
    for (const [personId, profile] of Object.entries(state.clientProfiles)) {
        if (!profile || !profile.pendingPregnancyReturn) continue;
        const person = setup.NPC.personById(personId);
        if (person && SW.isAdultPerson(person)) return { person, profile };
    }
    return null;
};

SW.openPregnancyReturn = function () {
    const pending = SW.pendingClientPregnancy();
    if (!pending) return false;
    const { person, profile } = pending;
    profile.pendingPregnancyReturn = false;
    setup.GameModal.open(setup.t("lower.sexwork.pregnancyReturn.title"), content => {
        const lead = document.createElement("p"); lead.className = "central-modal-lead";
        lead.textContent = setup.t("lower.sexwork.pregnancyReturn.lead", { name: SW.clientName(person) });
        content.appendChild(lead);
        const actions = document.createElement("div"); actions.className = "central-action-list";
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.pregnancyReturn.accept"), () => {
            setup.Reputation.individual.change(person, { familiarity: 5, trust: 3, affinity: 1 });
            setup.GameModal.close(); setup.LowerDistrict.refresh();
        });
        setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.pregnancyReturn.deny"), () => {
            setup.Reputation.individual.change(person, { familiarity: 5, trust: -12, affinity: -8, resentment: 8 });
            setup.GameModal.close(); setup.LowerDistrict.refresh();
        });
        content.appendChild(actions);
    }, "lower-sexwork-modal");
    return true;
};

SW.renderAction = function (actions) {
    const state = SW.ensure();
    setup.DistrictUI.addButton(actions, setup.t("lower.action.sexwork"), SW.start, { disabled: Boolean(state.current) });
    if (typeof SW.renderStanding === "function") SW.renderStanding(actions);
    const pending = SW.pendingClientPregnancy();
    if (pending) setup.DistrictUI.addButton(actions, setup.t("lower.sexwork.pregnancyReturn.action", { name: setup.NPC.displayName(pending.person) }), SW.openPregnancyReturn, { className: "is-highlighted" });
};

if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
    setup.WorldTimeHooks.register("lowerSexWork", () => SW.onTimeStep(), 16);
}
