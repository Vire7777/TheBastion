"use strict";
/* Housing racket is a personal, persistent problem. Never share participants
 * or state with LowerDistrict's independent street-extortion event. */
setup.HousingRacket = setup.HousingRacket || {};
(function (R) {
    R.TASK_ID = "problem:homeRacket";
    R.ensure = function () {
        const state = setup.PlayerState.ensureObject("housingRacketCase064", {
            phase: "unseen", firstHousingDay: 0, nextVisitDay: 0, crewIds: [], bossId: null,
            bossKnown: false, supporters: [], payments: 0, visits: 0, resolution: null,
            completedDay: 0
        });
        state.crewIds = Array.isArray(state.crewIds) ? state.crewIds : [];
        state.supporters = Array.isArray(state.supporters) ? state.supporters : [];
        return state;
    };
    R.person = function (id) {
        return id && setup.NPC && setup.NPC.personById ? setup.NPC.personById(id) : null;
    };
    R.adult = function (person) { return !!(person && person.alive !== false && Number(person.age) >= 18); };
    R.sittingCouncillor = person => person?.councilRole === "councillor";
    R.streetIds = function () {
        const thread = setup.ContextEvents && setup.ContextEvents.thread && setup.ContextEvents.thread("lowerExtortion");
        return thread && Array.isArray(thread.actorIds) ? thread.actorIds.map(String) : [];
    };
    R.onHousingAssigned = function () {
        const state = R.ensure();
        if (!state.firstHousingDay) {
            state.firstHousingDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
            state.nextVisitDay = state.firstHousingDay + 4;
        }
    };
    R.cast = function (housing) {
        const state = R.ensure();
        const banned = new Set(R.streetIds().concat([housing.landlordId, housing.roommateId].filter(Boolean)).map(String));
        const valid = id => { const p = R.person(id); return R.adult(p) && p.sex === "male" && !R.sittingCouncillor(p) && !banned.has(String(id)) && id !== state.bossId; };
        let crew = state.crewIds.filter(valid);
        if (crew.length === 3 && new Set(crew).size === 3
            && R.adult(R.person(state.bossId)) && !crew.includes(state.bossId)) return crew;
        if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return [];
        const adults = setup.NPC.ensurePopulation().filter(person => R.adult(person) && !R.sittingCouncillor(person) && !banned.has(String(person.id)));
        // This authored housing scene involves three men, not any arbitrary
        // group of residents. The separate network boss may be any adult.
        const collectors = adults.filter(person => person.sex === "male" && person.id !== state.bossId);
        const criminal = new Set(["smuggler", "fence", "dealer", "scavenger", "unemployed", "porter"]);
        const seed = `housing-racket064:${state.firstHousingDay}`;
        const order = people => people.sort((a, b) => (setup.Utils.stringHash(`${seed}:${a.id}`) - setup.Utils.stringHash(`${seed}:${b.id}`)) || String(a.id).localeCompare(String(b.id)));
        // Primarily non-Lower-District residents: a network's collectors are not
        // automatically members of the separate local street-gang scene.
        // The separate Lower District gang can be cast *after* this housing
        // episode. Keep this crew out of that scene's eligibility pool even
        // then, without changing the Lower District code or its street event.
        const separate = collectors.filter(p => !(setup.LowerDistrict && setup.LowerDistrict.hasExtortionTrait
            && setup.LowerDistrict.hasExtortionTrait(p)));
        const pools = [
            separate.filter(p => Number(p.homeLocation) !== 10 && criminal.has(String(p.occupation))),
            separate.filter(p => Number(p.homeLocation) !== 10),
            separate.filter(p => criminal.has(String(p.occupation))), separate,
            collectors.filter(p => Number(p.homeLocation) !== 10), collectors
        ];
        const picked = new Set(crew);
        for (const pool of pools) {
            for (const person of order(pool)) {
                if (picked.size >= 3) break;
                picked.add(person.id);
            }
            if (picked.size >= 3) break;
        }
        if (picked.size < 3) return [];
        state.crewIds = Array.from(picked).slice(0, 3);
        // The boss is an existing *different* adult resident; discoverability
        // is handled by real conversations, not an omniscient task description.
        const canonicalBoss = setup.UnderworldCareer?.boss?.();
        if (canonicalBoss && !picked.has(canonicalBoss.id)) {
            if (state.bossId !== canonicalBoss.id) state.bossKnown = false;
            state.bossId = canonicalBoss.id;
        } else if (!state.bossId && !setup.UnderworldCareer) {
            const barOwner = setup.LowerDistrict?.venueOwner?.("bar");
            const safeBossPool = adults.filter(p => p.id !== barOwner?.id && !(setup.LowerDistrict && setup.LowerDistrict.hasExtortionTrait
                && setup.LowerDistrict.hasExtortionTrait(p)));
            const bossPool = order(safeBossPool.filter(p => !picked.has(p.id) && ["smuggler", "fence", "dealer"].includes(String(p.occupation))));
            const fallback = order(safeBossPool.filter(p => !picked.has(p.id)));
            const nextBossId = (bossPool[0] || fallback[0]
                || order(adults.filter(p => !picked.has(p.id)))[0] || {}).id || null;
            if (state.bossId !== nextBossId) state.bossKnown = false;
            state.bossId = nextBossId;
        }
        return state.crewIds.slice();
    };
    R.maybeSchedule = function (housing, day) {
        if (!housing || !housing.assigned) return false;
        const state = R.ensure();
        // A player who took over this same racket cannot be visited by the
        // deposed boss's collectors as if the old hierarchy still ruled.
        const underworld = setup.PlayerState && setup.PlayerState.section
            ? setup.PlayerState.section("underworldCareer069") : null;
        if (underworld && underworld.status === "leader") return false;
        if (state.phase === "resolved") return false;
        if (!state.firstHousingDay) R.onHousingAssigned();
        if (day < Number(state.nextVisitDay || 0)) return false;
        const crew = R.cast(housing);
        if (crew.length !== 3) return false;
        housing.lastHomeEventDay = day;
        housing.homeEvent = { type: "racket", day, resolved: false, actorIds: crew.slice(), actorId: crew[0], recurring: state.phase === "active" };
        return true;
    };
    R.task = function () {
        const state = R.ensure();
        if (state.phase !== "active" || !setup.Tasks) return null;
        return setup.Tasks.upsert({
            id: R.TASK_ID, type: "personalProblem", status: "active",
            titleKey: "goal064.racket.title", descriptionKey: "goal064.racket.description",
            locationId: Number(setup.Housing.ensure().locationId) || 10, deadline: null
        });
    };
    R.resolve = function (method) {
        const state = R.ensure();
        if (state.phase === "resolved") return false;
        state.phase = "resolved";
        state.resolution = String(method);
        state.completedDay = Number(setup.WorldState.currentDay()) || 1;
        // A negotiation with the boss can end the pressure while collectors
        // are already waiting outside the player's home. Do not leave an
        // orphaned, unresolved visit after the whole case has been settled.
        const housing = setup.Housing && setup.Housing.ensure ? setup.Housing.ensure() : null;
        if (housing && housing.homeEvent && housing.homeEvent.type === "racket"
            && !housing.homeEvent.resolved) housing.homeEvent.resolved = true;
        if (setup.Tasks) setup.Tasks.complete(R.TASK_ID);
        if (setup.EventLedger) setup.EventLedger.emit({
            id: `home-racket064:resolved:${state.completedDay}:${method}`,
            source: "housingRacket064", family: "personalProblem", threadId: "housingRacket064",
            type: "racketResolved", outcome: method, actorIds: state.crewIds.slice(),
            witnessIds: state.crewIds.slice(), knownTo: ["player"],
            truth: { resolution: method, payments: state.payments }, locationId: 10
        });
        return true;
    };
    R.onEventResolved = function (housing, event, choice, resultKey) {
        if (!event || event.type !== "racket") return;
        const state = R.ensure();
        if (state.phase === "resolved") return;
        state.phase = "active";
        state.crewIds = (event.actorIds || []).slice(0, 3);
        state.visits += 1;
        state.nextVisitDay = Math.max(1, Number(event.day) || Number(setup.WorldState.currentDay()) || 1) + 7;
        if (choice === "pay") state.payments += 3; // UI only permits full payment; repeat payments never solve the task.
        R.task();
        if (choice === "confront" && /\.(success|exceptional)$/.test(String(resultKey || ""))
            && setup.NPC && setup.NPC.playerSkillValue("combat") >= 5) {
            R.resolve("foughtBack");
        }
    };
    R.supporters = function () {
        const state = R.ensure();
        const excluded = new Set(state.crewIds.concat(state.bossId ? [state.bossId] : []));
        return state.supporters.map(R.person).filter(p => R.adult(p) && !excluded.has(p.id)
            && Number((p.playerRelation || {}).trust) >= 15
            && Number((p.playerRelation || {}).affinity) >= 15);
    };
    R.standWithFriends = function (housing, event) {
        if (R.supporters().length < 3 || !event || event.type !== "racket" || event.resolved) return false;
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        event.resolved = true;
        housing.lastResult = { key: "goal064.racket.friendsResult", tone: "good" };
        R.resolve("friends");
        // Keep the ordinary housing event in the common ledger as well.
        if (setup.EventLedger) setup.EventLedger.emit({ source: "housingRacket064", family: "personalProblem",
            id: `housing-racket064:friends:${event.day}`, threadId: "housingRacket064",
            type: "alliesIntervene", outcome: "retreated", actorIds: event.actorIds.concat(R.supporters().map(p => p.id)),
            knownTo: ["player"], witnessIds: event.actorIds.concat(R.supporters().map(p => p.id)), locationId: 10 });
        if (setup.Housing.refreshHome) setup.Housing.refreshHome();
        return true;
    };
    R.friendEligible = function (person) {
        const state = R.ensure(); const rel = (person || {}).playerRelation || {};
        return state.phase === "active" && R.adult(person) && person.id !== state.bossId
            && !state.crewIds.includes(person.id) && !state.supporters.includes(person.id)
            && Number(rel.trust) >= 20 && Number(rel.affinity) >= 20;
    };
    R.informantEligible = function (person) {
        const state = R.ensure();
        return state.phase === "active" && !state.bossKnown && R.adult(person)
            && !state.crewIds.includes(person.id) && person.id !== state.bossId
            && (person.id === (setup.Housing.ensure().landlordId || "")
                || ["smuggler", "fence", "dealer"].includes(String(person.occupation)));
    };
    R.askInformant = function (person) {
        const state = R.ensure();
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        const rel = person.playerRelation || {};
        if ((Number(rel.trust) + Number(rel.familiarity)) < 8) return { text: setup.t("goal064.racket.informantRefuse") };
        const boss = R.person(state.bossId);
        if (!R.adult(boss)) return { text: setup.t("goal064.racket.informantRefuse") };
        state.bossKnown = true;
        if (setup.NPC.revealPublicName) setup.NPC.revealPublicName(boss);
        return { text: setup.t("goal064.racket.informantFound", { name: setup.World.personName(boss) }) };
    };
    R.askAlly = function (person) {
        if (!R.friendEligible(person)) return { text: setup.t("goal064.racket.noAlly") };
        const state = R.ensure();
        state.supporters.push(person.id);
        setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 2, affinity: 1 });
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        return { text: setup.t("goal064.racket.allyAgreed") };
    };
    R.askBoss = function (person, method) {
        const state = R.ensure();
        if (state.phase !== "active" || !state.bossKnown || state.bossId !== person.id || !R.adult(person)) return undefined;
        if (method === "pay") {
            if (setup.Economy.tokens() < 25) return { text: setup.t("goal064.racket.bossCannotPay") };
            setup.Economy.changeTokens(-25);
            setup.SocialActions.ensureProfile(person).wallet += 25; // Actual recipient.
            setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
            setup.SocialActions.changeRelation(person, { familiarity: 3, respect: 1 });
            R.resolve("paidBoss");
            return { text: setup.t("goal064.racket.bossPaid") };
        }
        if (method === "favor" && Number((person.playerRelation || {}).trust) >= 35
            && Number((person.playerRelation || {}).affinity) >= 30) {
            setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
            R.resolve("bossFriendship");
            return { text: setup.t("goal064.racket.bossFavor") };
        }
        if (method === "persuade") {
            const today=Math.max(1,Number(setup.WorldState.currentDay())||1);
            if (state.lastBossAppealDay && today-state.lastBossAppealDay<3)
                return {text:setup.t("goal064.racket.bossRefused")};
            state.lastBossAppealDay=today;
            const outcome = setup.InteractionResolution.resolve(person, { action: "homeRacketBossAppeal064",
                context: "social", skills: ["streetwise", "persuasion", "commerce"], difficulty: 12, randomRange: 8, threshold: 0, slope: 2 });
            setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
            if (outcome.success) {
                R.resolve("bossPersuaded");
                return { text: setup.t("goal064.racket.bossConvinced") };
            }
            setup.SocialActions.changeRelation(person, { trust: -2, resentment: 2 });
            return { text: setup.t("goal064.racket.bossRefused") };
        }
        return undefined;
    };
    if (setup.ConversationProviders && setup.ConversationProviders.register) setup.ConversationProviders.register({
        id: "housing-racket064", priority: 40,
        actionGroups(person) {
            const state = R.ensure();
            if (state.phase !== "active") return [];
            const actions = [];
            if (R.friendEligible(person)) actions.push({ id: "homeRacket064:ally", labelKey: "goal064.racket.askAlly", cssClass: "is-discussion" });
            if (R.informantEligible(person)) actions.push({ id: "homeRacket064:informant", labelKey: "goal064.racket.askInformant", cssClass: "is-discussion" });
            if (state.bossKnown && state.bossId === person.id && R.adult(person)) {
                actions.push({ id: "homeRacket064:boss:persuade", labelKey: "goal064.racket.bossTalk", cssClass: "is-discussion" });
                if (setup.Economy.tokens() >= 25) actions.push({ id: "homeRacket064:boss:pay", labelKey: "goal064.racket.bossOffer", cssClass: "is-discussion" });
                if (Number((person.playerRelation || {}).trust) >= 35 && Number((person.playerRelation || {}).affinity) >= 30)
                    actions.push({ id: "homeRacket064:boss:favor", labelKey: "goal064.racket.bossAskFavor", cssClass: "is-discussion" });
            }
            return actions.length ? [{ headingKey: "conversation.category.discussion", actions }] : [];
        },
        resolveAction(person, id) {
            const action = String(id || "");
            if (!action.startsWith("homeRacket064:")) return undefined;
            if (action === "homeRacket064:ally") return R.askAlly(person);
            if (action === "homeRacket064:informant") return R.askInformant(person);
            if (action.startsWith("homeRacket064:boss:")) return R.askBoss(person, action.slice(19));
            return undefined;
        }
    });
})(setup.HousingRacket);
