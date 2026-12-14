"use strict";

/* SOUPIR: observed consequences of existing, persistent lives.
 * Read ONLY committed youth and mentor events. No fabricated witness, no
 * automatic journal knowledge, no fictional replacement or extra NPC.
 * A social aftermath is first a change to a real resident's routine; a
 * participant may later explain it in a genuinely displayed conversation.
 * All random choices are stable, seeded reads and consume no world RNG. */
setup.NarrativeAftermath = setup.NarrativeAftermath || {};
(() => {
    const A = setup.NarrativeAftermath;
    A.VERSION = 1;
    A.MAX_DAILY = 2;
    A.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    A.roll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:aftermath017:${key}`);
    A.state = function () {
        const s = setup.SocialFabric.stream("narrativeAftermath017", {
            version: 1, day: 0, count: 0, heard: {}, last: {}
        });
        if (!s.heard || typeof s.heard !== "object" || Array.isArray(s.heard)) s.heard = {};
        if (!s.last || typeof s.last !== "object" || Array.isArray(s.last)) s.last = {};
        if (s.day !== A.day()) { s.day = A.day(); s.count = 0; }
        s.version = A.VERSION;
        return s;
    };
    A.canSpeak = person => setup.SocialFabric.present(person) && setup.WorldState.hasSeenMap();
    A.recentYouth = function (person, requireLedger = true) {
        if (!A.canSpeak(person) || Number(person.age) >= 18 || Number(person.age) < 6) return [];
        const Y = setup.YouthLives;
        return Y.state().episodes.filter(ep => {
            const age = A.day() - Number(ep.day);
            return [ep.actorId, ep.targetId].includes(person.id)
                && ["resolved", "interrupted"].includes(ep.status)
                && age >= 7 && age <= 90
                && (!requireLedger || setup.EventLedger.findRecord(ep.lastEventId))
                && (ep.status !== "interrupted" || Y.person(ep.actorId)?.alive === false
                    || Y.person(ep.targetId)?.alive === false);
        }).sort((a, b) => b.day - a.day || a.id.localeCompare(b.id));
    };
    A.youthRoutine = function (person, minuteOfDay, duringShift) {
        if (!A.canSpeak(person) || duringShift || person.state?.illness || person.state?.injury) return null;
        const age = Number(person.age), minute = Number(minuteOfDay);
        // Children finish their morning lessons; adolescents finish their shifts.
        if (age < 6 || age >= 18 || (age <= 12 && (minute < 840 || minute >= 1020))
            || (age > 12 && (minute < 1020 || minute >= 1200))) return null;
        // The episodes were committed when created. A schedule lookup needs no
        // repeated scan of EventLedger during the 15-minute population pulse.
        const ep = A.recentYouth(person, false)[0];
        if (!ep || A.day() - Number(ep.endDay) < 3) return null;
        const otherId = person.id === ep.actorId ? ep.targetId : ep.actorId;
        const other = setup.YouthLives.person(otherId);
        const outcome = ep.status === "interrupted" ? "taken" : ep.outcome;
        // Both sides of one story draw the same weekly rhythm, rather than
        // randomly teleporting one participant away from the other.
        if (A.roll(`youth-routine:${A.day()}:${ep.id}`) >= 0.43) return null;
        if (["returnedHelp", "reconcile"].includes(outcome)) {
            if (!setup.YouthLives.present(other)) return null;
            const place = [4, 10, 13].includes(Number(ep.locationId)) ? Number(ep.locationId) : 4;
            return { locationId: place, activity: "socialising", eventId: ep.lastEventId };
        }
        if (["worsened", "drifted", "resisted"].includes(outcome)) {
            if (person.id === ep.targetId) return { locationId: Number(person.homeLocation) || 4,
                activity: "resting", eventId: ep.lastEventId };
            return { locationId: 4, activity: "wandering", eventId: ep.lastEventId };
        }
        if (outcome === "taken") return { locationId: 4, activity: "wandering", eventId: ep.lastEventId };
        return null;
    };
    A.youthCandidate = function (person, state) {
        const episodes = A.recentYouth(person);
        for (const ep of episodes) {
            const age = A.day() - Number(ep.day);
            const phase = age >= 25 ? "month" : "week";
            const key = `youth:${person.id}:${ep.id}:${phase}`;
            if (state.heard[key] || setup.YouthLives.wasToldToday(person, ep.id)) continue;
            const otherId = person.id === ep.actorId ? ep.targetId : ep.actorId;
            const other = setup.YouthLives.person(otherId);
            if (!other) continue;
            const kind = ep.status === "interrupted" ? "taken" : ep.outcome;
            if (!["taken", "returnedHelp", "drifted", "reconcile", "resisted", "worsened"].includes(kind)) continue;
            return { type: "youth", key, eventId: ep.lastEventId, personId: person.id,
                otherId, phase, kind, role: person.id === ep.actorId ? "actor" : "target",
                values: { other: setup.YouthLives.name(other), day: ep.day },
                age, priority: phase === "month" ? 14 : 8 };
        }
        return null;
    };
    A.mentorCandidate = function (person, state) {
        if (!A.canSpeak(person) || Number(person.age) < 18 || !setup.Mentors) return null;
        const registry = setup.Mentors.state();
        const departures = Array.isArray(registry.departures) ? registry.departures : [];
        // Only the latest loss per specialty describes its CURRENT vacancy.
        // Older losses remain in EventLedger, but cannot misdescribe a later
        // turnover as if the earlier successor were still in place.
        const latest = new Map();
        for (const loss of departures) latest.set(loss.skillId, loss);
        const options = [];
        for (const loss of latest.values()) {
            const age = A.day() - Number(loss.day);
            if (age < 7 || age > 110 || !loss.dueDay) continue;
            const missing = setup.NPCState.personById(loss.previousPersonId);
            if (!missing || missing.alive !== false || missing.disappearance?.by !== "burners") continue;
            const recordId = `mentor:vacant:${loss.skillId}:${loss.day}:${loss.previousPersonId}`;
            const takenId = `burner200:taken:${loss.dueDay}:${loss.previousPersonId}`;
            if (!setup.EventLedger.findRecord(recordId) || !setup.EventLedger.findRecord(takenId)) continue;
            // A later immigrant cannot remember a colleague who vanished
            // before their own arrival. Real colleagues and relatives can.
            if (Number(person.immigrant?.arrivedDay || 0) > Number(loss.day)) continue;
            const familyOrFriend = (person.socialLinks || []).some(link => link.targetId === missing.id
                && (link.roles || []).some(role => ["parent", "child", "sibling", "spouse", "friend", "bestFriend"].includes(role)));
            const colleague = Number(person.workLocation) > 0
                && Number(person.workLocation) === Number(loss.workLocation);
            if (!familyOrFriend && !colleague) continue;
            const phase = age >= 25 ? "month" : "week";
            const key = `mentor:${person.id}:${recordId}:${phase}`;
            if (state.heard[key]) continue;
            const successor = registry.assignments?.[loss.skillId]?.personId;
            const replacement = Boolean(successor && setup.NPCState.personById(successor)?.alive !== false);
            options.push({ type: "mentor", key, eventId: recordId, personId: person.id,
                otherId: missing.id, phase, kind: replacement ? "replaced" : "vacant",
                role: familyOrFriend ? "close" : "colleague", age,
                values: { other: `${missing.firstName} ${missing.lastName}`,
                    skill: setup.Mentors.skillLabel(loss.skillId), day: loss.day },
                priority: (familyOrFriend ? 15 : 10) + (phase === "month" ? 4 : 0) });
        }
        return options.sort((a, b) => b.priority - a.priority || b.age - a.age || a.key.localeCompare(b.key))[0] || null;
    };
    A.pick = function (person) {
        const state = A.state();
        if (!A.canSpeak(person) || state.count >= A.MAX_DAILY
            || A.day() - Number(state.last[person.id] || -1000) < 6) return null;
        return A.youthCandidate(person, state) || A.mentorCandidate(person, state);
    };
    A.decorate = function (person, result, context) {
        if (!result || !["bastion", "wellbeing"].includes(result._ordinaryTopic247)
            || context?.continuing || result.mode || result.endConversation || result.npcInitiative
            || result._npcAftermath017 || result._youth209 || result._npcStoryVoice
            || result._npcLivedReaction || result._npcPrivate245 || result._npcPrivate245Reaction
            || result._npcBiography248 || result._npcStoryBridge247 || result._eventLedgerConversation) return null;
        const item = A.pick(person);
        if (!item) return null;
        const session = setup.NPC.currentConversationSession(person);
        const chance = item.phase === "month" ? 0.88 : 0.70;
        if (A.roll(`voice:${item.key}:${A.day()}:${session?.serial || 0}`) >= chance) return null;
        const locale = setup.getLanguage ? setup.getLanguage() : "en";
        const dictionary = setup.translations[locale] || setup.translations.en;
        const key = `aftermath017.${item.type}.${item.kind}.${item.role}`;
        if (typeof dictionary[key] !== "string") return null;
        return { ...result, text: setup.t(key, item.values), chronicle: false,
            _npcAftermath017: { ...item, spokenKey: key, observed: false } };
    };
    A.observeDisplayed = function (result, visibleText) {
        const item = result?._npcAftermath017;
        if (!item || item.observed || String(result.text || "") !== String(visibleText || "")) return false;
        const person = setup.NPCState.personById(item.personId);
        const other = setup.NPCState.personById(item.otherId);
        const record = setup.EventLedger.findRecord(item.eventId);
        if (!A.canSpeak(person) || !record || !other) return false;
        if (item.type === "youth" && setup.YouthLives.wasToldToday(person,
            setup.YouthLives.state().episodes.find(ep=>ep.lastEventId===item.eventId)?.id)) return false;
        if (item.type === "youth" && (!record.source || record.source !== "youth209"
            || !A.recentYouth(person).some(ep => ep.lastEventId === item.eventId))) return false;
        if (item.type === "mentor" && (record.source !== "mentorTurnover"
            || other.disappearance?.by !== "burners")) return false;
        const state = A.state();
        if (state.heard[item.key]) return false;
        item.observed = true;
        state.heard[item.key] = A.day();
        state.last[item.personId] = A.day();
        if (item.type === "youth") {
            const ep = setup.YouthLives.state().episodes.find(e=>e.lastEventId===item.eventId);
            if (ep) setup.YouthLives.markTold(person,ep.id);
        }
        state.count = Math.min(A.MAX_DAILY, state.count + 1);
        // A spoken name is learned only after the player's DOM actually shows
        // the account. It does not prove hidden motives or the nomination.
        setup.SocialFabric.publishSpoken({ eventId: item.eventId,
            perception: { sourceId: item.personId, evidenceKind: "testimony",
                firsthand: item.type === "youth", reliability: "personalAccount", dayHeard: A.day() },
            namedIds: [other.id] });
        for (const [key, day] of Object.entries(state.heard))
            if (A.day() - Number(day) > 140) delete state.heard[key];
        return true;
    };
    setup.ConversationProviders.register({ id: "narrative-aftermath-017", priority: 33,
        decorateResult(person, result, context) { return A.decorate(person, result, context); }
    });

    // Every line is first-hand, limited to what the participant could know.
    // No sexual content for minors; no speculative claims of abduction motive.
    const lines = {
        en: {
            "youth.returnedHelp.actor": "'Since day {day}, {other} and I still meet after our chores. We help each other.'",
            "youth.returnedHelp.target": "'On day {day}, I needed a hand and {other} was there. Now we sometimes work together after chores.'",
            "youth.drifted.actor": "'I gave {other} a hand on day {day}. We still pass one another, but we no longer seek each other out.'",
            "youth.drifted.target": "'On day {day}, {other} gave me a hand. That wasn't nothing. Then we each went our own way, that's all.'",
            "youth.reconcile.actor": "'After our argument on day {day}, {other} and I began speaking again. Not every day, but it matters.'",
            "youth.reconcile.target": "'I thought I would never speak to {other} again after day {day}. Yet sometimes we still meet.'",
            "youth.resisted.actor": "'{other} stood their ground after what happened on day {day}. We keep our distance now.'",
            "youth.resisted.target": "'Since that business on day {day}, I don't let {other} decide for me. I think twice about whatever I'm asked to do.'",
            "youth.worsened.actor": "'Since day {day}, I can no longer count on {other}. We avoid one another whenever we can.'",
            "youth.worsened.target": "'I take a different path to avoid {other}. Things got worse after day {day}.'",
            "youth.taken.actor": "'The Burners took {other}. Sometimes I go back to where we used to meet. I don't really know what I'm looking for.'",
            "youth.taken.target": "'The Burners took {other}. I still make a detour past our spot sometimes. Nobody's waiting there, I know.'",
            "mentor.vacant.close": "'Since the Burners took {other}, nobody has taken over the {skill} lessons. Their tools are still where they left them. Nobody dares touch them.'",
            "mentor.vacant.colleague": "'The Burners took {other}. We worked together. Since then, we've been looking for someone to teach {skill}. So far, nobody's rushing forward.'",
            "mentor.replaced.close": "'Since the Burners took {other}, someone else has taken over the {skill} lessons. Good thing, I suppose. I still expect to see {other} there.'",
            "mentor.replaced.colleague": "'Someone new teaches {skill} now. I used to work with {other}, until the Burners took them. You get used to it. Or you pretend to.'"
        }
    };
    for (const [lang, copy] of Object.entries(lines))
        for (const [key, value] of Object.entries(copy))
            setup.translations[lang][`aftermath017.${key}`] = value;
})();
