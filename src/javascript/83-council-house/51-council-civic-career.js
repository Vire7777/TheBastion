"use strict";
/* SOUPIR v0.2.088 — the Council is chosen for service, not elected by a
 * modern ballot. Civic life is available to any resident, independently of
 * the inspector profession. No favour, reputation score or public speech
 * grants a council seat automatically. See docs/current/CANON-POLITIQUE-BASTION-v0.2.088.md. */
setup.CouncilCivic = setup.CouncilCivic || {};
(() => {
    const V = setup.CouncilCivic;
    V.VERSION = 1;
    V.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    V.state = function () {
        const politics = setup.CouncilHouse.ensurePolitics();
        const defaults = {
            version: V.VERSION, joinedDay: 0, actions: [],
            lastServiceDay: 0, lastLetterDay: 0, pendingSponsorId: null,
            sponsorReplyDay: 0, sponsorId: null, rejectedUntilDay: 0,
            lastResultKey: null, lastResultParams: {}
        };
        politics.civic = setup.Utils.ensureDefaults(
            politics.civic && typeof politics.civic === "object" ? politics.civic : {}, defaults);
        const state = politics.civic;
        state.actions = Array.isArray(state.actions) ? state.actions.slice(-30) : [];
        state.version = V.VERSION;
        if (state.sponsorId) {
            const sponsor = setup.NPC.personById(state.sponsorId);
            if (!sponsor || sponsor.alive === false || !politics.councilIds.includes(state.sponsorId)) {
                state.sponsorId = null; // no imaginary patron after a death or vacancy
            }
        }
        return state;
    };
    V.inHall = () => Number(setup.WorldState.locationId()) === setup.CouncilHouse.LOCATION_ID;
    V.inHours = () => {
        const hour = Number(setup.WorldState.currentHour()) || 0;
        return hour >= 9 && hour < 19;
    };
    V.canStart = () => V.inHall() && V.inHours()
        && setup.WorldState.boolean("infirmaryAssessmentComplete", false)
        && !V.state().joinedDay;
    V.setResult = function (key, params) {
        const state = V.state();
        state.lastResultKey = key;
        state.lastResultParams = params || {};
        state._actionModal318 = setup.ActionResults.note({key, values:params || {},
            _actionResultNoLedger318:true}, "CouncilHouse");
        return key;
    };
    V.begin = function () {
        if (!V.canStart()) return false;
        const state = V.state();
        state.joinedDay = V.day();
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        V.setResult("council.civic.joined");
        return true;
    };
    V.visitors = function () {
        if (!V.inHall() || !V.inHours()) return [];
        const politics = setup.CouncilHouse.ensurePolitics();
        const candidates = setup.NPC.ensurePopulation().filter(p => p && p.alive !== false
            && Number(p.age) >= 18 && !politics.councilIds.includes(p.id)
            && Number(p.state && p.state.currentLocation) === setup.CouncilHouse.LOCATION_ID);
        // Rank real, present residents by hardship. Within an equal-need
        // group, rotate a stable roster once per day: a salted hash does
        // not reliably rotate comparisons when the NPC ids share a prefix.
        const need = p => Number(setup.NPCEconomy.stock(p, "food") === 0)
            + Number(setup.NPCEconomy.stock(p, "water") === 0)
            + Number(setup.NPCEconomy.cashStatus(p) === "broke");
        const groups = new Map();
        for (const person of candidates) {
            const score = need(person);
            if (!groups.has(score)) groups.set(score, []);
            groups.get(score).push(person);
        }
        const rotated = [];
        for (const score of [...groups.keys()].sort((a, b) => b-a)) {
            const group = groups.get(score).sort((a,b) => String(a.id).localeCompare(String(b.id)));
            const offset = (V.day()-1) % group.length;
            rotated.push(...group.slice(offset), ...group.slice(0, offset));
        }
        return rotated;
    };
    V.visitor = () => V.visitors()[0] || null;
    V.need = function (person) {
        if (!person) return "none";
        if (setup.NPCEconomy.stock(person, "water") <= 0) return "water";
        if (setup.NPCEconomy.stock(person, "food") <= 0) return "food";
        if (setup.NPCEconomy.cashStatus(person) === "broke") return "tokens";
        return "none";
    };
    V.canService = function (kind) {
        const state = V.state(), person = V.visitor();
        if (!state.joinedDay || !V.inHall() || !V.inHours() || !person
            || state.lastServiceDay === V.day()) return false;
        if (kind === "listen") return true;
        return V.need(person) === kind
            && setup.NPCInitiatives.playerCanGive(kind, kind === "tokens" ? 2 : 1);
    };
    V.listenVariant = person => {
        const sociability=Number(person?.personality?.sociability ?? 50);
        return sociability < 40 ? "reserved" : sociability >= 68 ? "talkative" : "ordinary";
    };
    V.recordAction = function (state, kind, person, resultKey) {
        const record = { day: V.day(), kind, personId: person.id };
        state.actions.push(record);
        if (state.actions.length > 30) state.actions.shift();
        state.lastServiceDay = record.day;
        if (setup.EventLedger && typeof setup.EventLedger.emit === "function") {
            setup.EventLedger.emit({
                id: `council-civic088:${record.day}:${kind}:${person.id}`,
                source: "player", family: "councilCivic", type: kind === "listen" ? "petitionHeard" : "residentAssisted",
                actorIds: [person.id], knownTo: ["player", `npc:${person.id}`],
                npcFacts: [{ personId: person.id, tag: "witnessed" }],
                truth: { kind, residentId: person.id },
                perceptions: { player: { key: resultKey || (kind === "listen"
                    ? "council.civic.listen.result" : "council.civic.aid.result") } }
            });
        }
    };
    V.serve = function (kind) {
        if (!V.canService(kind)) return false;
        const person = V.visitor();
        if (!person) return false;
        const state = V.state();
        const name = setup.NPC.revealPublicName(person);
        if (kind !== "listen") {
            const amount = kind === "tokens" ? 2 : 1;
            if (setup.NPCInitiatives.transferPlayerHelp(person, kind, amount) !== amount) return false;
            setup.SocialActions.changeRelation(person, { familiarity: 3, trust: 4, respect: 2 });
            if (setup.NPCMemory && typeof setup.NPCMemory.record === "function") {
                setup.NPCMemory.record(person, { source: "councilCivic088", type: "realAid",
                    valence: 1, weight: 5, tags: ["help", "community"] });
            }
        } else {
            setup.SocialActions.changeRelation(person, { familiarity: 2, trust: 1 });
        }
        setup.GameTime.advance(30, { source: "social", spontaneousOpportunity: false });
        const resultKey = kind === "listen"
            ? `council.civic.listen.result.${V.listenVariant(person)}`
            : "council.civic.aid.result";
        V.recordAction(state, kind, person, resultKey);
        const resultValues = { name };
        if (kind !== "listen") resultValues.gift = setup.t(`council.civic.gift.${kind}`);
        V.setResult(resultKey, resultValues);
        return true;
    };
    V.canWriteLetter = function (id) {
        const state = V.state();
        const council = setup.CouncilHouse.ensurePolitics();
        return Boolean(state.joinedDay && V.inHall() && V.inHours()
            && !state.sponsorId && !state.pendingSponsorId
            && state.lastLetterDay !== V.day() && V.day() >= state.rejectedUntilDay
            && council.councilIds.includes(id) && setup.NPC.personById(id));
    };
    V.writeLetter = function (id) {
        if (!V.canWriteLetter(id)) return false;
        const state = V.state();
        const member = setup.NPC.personById(id);
        const name = setup.NPC.revealPublicName(member);
        state.pendingSponsorId = id;
        state.sponsorReplyDay = V.day() + 2;
        state.lastLetterDay = V.day();
        // A letter is delivered to this named councillor, not magically to the
        // other six. Signed witnesses are separately traceable evidence.
        setup.CouncilConcordance?.fileLetter?.(id, state);
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        V.setResult("council.civic.letter.sent", { name, date: setup.GameCalendar.formatDate(state.sponsorReplyDay) });
        return true;
    };
    V.canReadReply = () => {
        const state = V.state();
        return V.inHall() && V.inHours() && Boolean(state.pendingSponsorId)
            && V.day() >= state.sponsorReplyDay;
    };
    V.readReply = function () {
        if (!V.canReadReply()) return false;
        const state = V.state();
        const politics = setup.CouncilHouse.ensurePolitics();
        const member = setup.NPC.personById(state.pendingSponsorId);
        const name = member ? setup.NPC.revealPublicName(member) : setup.t("ui.unknown");
        // Written deeds and the recipient's real relationship matter. A large
        // fame meter does NOT force sponsorship or a council appointment.
        const relation = member && member.playerRelation || {};
        const p = member && member.personality || {};
        const service = state.actions.filter(x => x && x.kind !== "listen").length;
        const credible = state.actions.length >= 2 && service >= 1;
        const score = (Number(relation.trust) || 0) * 0.25
            + (Number(relation.respect) || 0) * 0.30
            + (Number(p.empathy) || 50) * 0.10
            + service * 4 - (Number(setup.CouncilHouse.ensure().suspicion) || 0) * 0.3;
        const available=Boolean(member && member.alive !== false && politics.councilIds.includes(member.id));
        const accepted = available && credible && score >= 18;
        // The letter states a grounded reason for refusal, never a hidden
        // score or a prophecy about the next Council vacancy.
        const replyKey=!available ? "council.civic.letter.refused.unavailable"
            : !credible ? "council.civic.letter.refused.service"
            : score < 18 ? "council.civic.letter.refused.confidence"
            : "council.civic.letter.accepted";
        state.pendingSponsorId = null;
        state.sponsorReplyDay = 0;
        if (accepted) state.sponsorId = member.id;
        else state.rejectedUntilDay = V.day() + 5;
        setup.GameTime.advance(15, { source: "social", spontaneousOpportunity: false });
        V.setResult(replyKey, { name });
        return accepted;
    };
})();
