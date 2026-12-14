"use strict";

/* v009: minors are social actors, not adult economy/romance participants.
 * Independent peer incidents emerge from real shared districts, persist in
 * EventLedger and can develop without the newcomer. A List may interrupt an
 * unfinished bond. Never generate sexual/intimate actions or anonymous NPCs.
 * This hook is bounded: at most one new incident per eligible day, one sequel
 * per episode, with recent UI indexes pruned while the ledger keeps history. */
setup.YouthLives = setup.YouthLives || {};
(() => {
    const Y = setup.YouthLives;
    Y.VERSION = 1;
    Y.day = () => setup.SocialFabric.day();
    Y.roll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:youth209:${key}`);
    Y.person = id => setup.SocialFabric.person(id);
    Y.name = p => p ? `${p.firstName} ${p.lastName}` : "";
    Y.minor = p => Boolean(p && p.alive !== false && Number(p.age) >= 6 && Number(p.age) < 18);
    Y.present = p => setup.SocialFabric.present(p);
    Y.state = function () {
        const s = setup.SocialFabric.stream("youthLives209",{
            version:1,lastDay:0,episodes:[],lastPairs:{},lastAsked:{},decisions:{},spoken:{}
        });
        if (!Array.isArray(s.episodes)) s.episodes = [];
        for (const key of ["lastPairs", "lastAsked", "decisions", "spoken"])
            if (!s[key] || Array.isArray(s[key]) || typeof s[key] !== "object") s[key] = {};
        s.version = Y.VERSION;
        return s;
    };
    /* A displayed episode gets only one first-person account from this speaker
     * on a given day, regardless of whether it came from YouthLives, aftermath
     * or another witness. The shared receipt is deliberately small. */
    Y.wasToldToday = (person, episodeId) => Boolean(person && episodeId
        && Number(Y.state().spoken[`${person.id}:${episodeId}`] || 0) === Y.day());
    Y.markTold = (person, episodeId) => {
        if (person && episodeId) Y.state().spoken[`${person.id}:${episodeId}`] = Y.day();
    };
    Y.pairId = (a,b) => setup.SocialFabric.pairId(a,b);
    Y.place = (a, b) => Number(a.workLocation) && Number(a.workLocation) === Number(b.workLocation)
        ? Number(a.workLocation) : Number(a.homeLocation) || 4;
    Y.pairEligible = function (a, b) {
        return setup.SocialFabric.pairEligible(a,b,{minAge:6,maxAgeExclusive:18,
            maxAgeGap:5,excludeCloseFamily:true,requireSharedPlace:true});
    };
    Y.candidates = function (day) {
        const s = Y.state();
        const children = setup.NPCState.population().filter(p => Y.minor(p) && Y.present(p))
            .sort((a, b) => a.id.localeCompare(b.id));
        const pairs = [];
        for (let i = 0; i < children.length; i++) for (let j = i + 1; j < children.length; j++) {
            const a = children[i], b = children[j], pair = Y.pairId(a.id, b.id);
            if (!Y.pairEligible(a,b) || !setup.SocialFabric.pairReady(s.lastPairs,pair,day,12)) continue;
            // Every incident must be grounded in an actual shared place. The
            // immigration bias helps newcomers enter the existing peer graph.
            const immigrantA = day - Number(a.immigrant?.arrivedDay || -1000) <= 28;
            const immigrantB = day - Number(b.immigrant?.arrivedDay || -1000) <= 28;
            const contact = Boolean(setup.NPC.getLink(a, b.id) || setup.NPC.getLink(b, a.id));
            const weight = 1 + (immigrantA !== immigrantB ? 2 : 0) + (contact ? 1 : 0);
            pairs.push({ a, b, pair, weight, immigrantA, immigrantB });
        }
        return pairs;
    };
    Y.choose = function (day) {
        const candidates = Y.candidates(day);
        if (!candidates.length) return null;
        // Weighted and deterministic, with a channel independent of adult
        // autonomy and the Burners' random selection.
        return setup.SocialFabric.weightedPick(candidates,item=>item.weight,Y.roll(`pair:${day}`));
    };
    // Reuse the same bounded relationship mutator as adult social stories.
    Y.settleRelation = function (episode, kind) {
        const a = Y.person(episode.actorId), b = Y.person(episode.targetId);
        if (!Y.present(a) || !Y.present(b)) return false;
        const effects = {
            sharedWork: [{ trust: 5, affinity: 4 }, { trust: 6, affinity: 5 }],
            welcome: [{ trust: 4, affinity: 3 }, { trust: 8, affinity: 5 }],
            blame: [{ trust: -5, resentment: 4 }, { trust: -9, fear: 5, resentment: 5 }],
            exclude: [{ affinity: -3, resentment: 3 }, { trust: -10, fear: 5, resentment: 6 }],
            returnedHelp: [{ trust: 7, affinity: 4 }, { trust: 8, affinity: 5 }],
            drifted: [{ trust: -1, affinity: -2 }, { trust: -1, affinity: -2 }],
            reconcile: [{ trust: 3, resentment: -4 }, { trust: 5, fear: -3, resentment: -4 }],
            resisted: [{ respect: -2, resentment: 5 }, { fear: -6, respect: 3 }],
            worsened: [{ trust: -4, resentment: 5 }, { trust: -5, fear: 5 }],
            misplacedObject: [{trust:-4,resentment:4},{trust:-6,resentment:5}],
            foundObject: [{trust:5,resentment:-7},{trust:5,resentment:-6}]
        };
        const pair = effects[kind];
        if (!pair) return false;
        return setup.SocialFabric.settlePair(a,b,pair[0],pair[1],{
            friend:["sharedWork","welcome","returnedHelp","reconcile"].includes(kind),
            rival:["blame","exclude","worsened"].includes(kind)
        });
    };
    Y.emit = function (episode, type, id, actors, extra = {}) {
        return setup.SocialFabric.record({
            id, source: "youth209", family: "youthSocial", type,
            threadId: episode.id, actorIds: actors, witnessIds: actors,
            locationId: episode.locationId,
            truth: { actorId: episode.actorId, targetId: episode.targetId,
                originDay: episode.day, kind: episode.kind,
                ...(episode.kind === "misplacedObject" ? {objectCause:"misplaced"} : {}), ...extra }, knownTo: [],
            npcFacts: actors.map(personId => ({ personId, tag: "youthSocial", targetId:
                personId === episode.actorId ? episode.targetId : episode.actorId }))
        });
    };
    Y.start = function (a, b, kind, day = Y.day()) {
        if (!Y.pairEligible(a, b) || !["sharedWork", "welcome", "blame", "exclude", "misplacedObject"].includes(kind)) return null;
        if (["welcome", "exclude"].includes(kind) && !(b.immigrant
            && day - Number(b.immigrant.arrivedDay) <= 28
            && (!a.immigrant || day - Number(a.immigrant.arrivedDay) > 28))) return null;
        const s = Y.state(), pair = Y.pairId(a.id, b.id);
        if (!setup.SocialFabric.pairReady(s.lastPairs,pair,day,12)) return null;
        const id = `youth209:${day}:${a.id}:${b.id}:${kind}`;
        if (setup.EventLedger.has(`${id}:begin`)) return null;
        const episode = { id, day, actorId: a.id, targetId: b.id, kind,
            locationId: Y.place(a, b), nextDay: day + 5 + Math.floor(Y.roll(`${id}:delay`) * 6),
            status: "open", endDay: 0, lastEventId: `${id}:begin` };
        if (!Y.settleRelation(episode, kind)) return null;
        const record = Y.emit(episode, kind, episode.lastEventId, [a.id, b.id]);
        if (!record) return null;
        s.episodes.push(episode);
        s.lastPairs[pair] = day;
        // A visible disagreement might become neighbourhood hearsay, but it
        // is never automatically put in the player's personal knowledge.
        if (["blame", "exclude", "misplacedObject"].includes(kind) && Y.roll(`${id}:street`) < 0.34)
            Y.publishRumour(episode);
        return episode;
    };
    Y.publishRumour = function (episode) {
        if (!setup.Rumours || !["blame", "exclude", "misplacedObject"].includes(episode.kind)) return null;
        const a = Y.person(episode.actorId), b = Y.person(episode.targetId);
        if (!a || !b) return null;
        return setup.Rumours.publishFact({ id: `youth209:${episode.id}:street`,
            source: "youth209", day: episode.day,
            key: `youth209.rumour.${episode.kind}`,
            values: { actor: Y.name(a), target: Y.name(b), actorId: a.id,
                targetId: b.id, eventId: episode.lastEventId },
            topics: ["social"], reliability: "rumoured", truth: "uncertain",
            importance: 4, valence: -1, scope: "local", originLocation: episode.locationId,
            locations: [episode.locationId], durationDays: 10, gazetteVisibility: 0,
            recordPublication: false });
    };
    // Called before the Burners compact an archived resident. The taken
    // person's links are removed for performance, so preserve this one small
    // relational snapshot while both sides of the history still exist.
    Y.captureBeforeCompaction = function (missing, day) {
        if (!missing || missing.disappearance?.by !== "burners") return 0;
        let captured = 0;
        for (const episode of Y.state().episodes) {
            if (episode.status !== "open" || episode.reaction048
                || ![episode.actorId, episode.targetId].includes(missing.id)) continue;
            const survivor = Y.person(episode.actorId === missing.id ? episode.targetId : episode.actorId);
            if (!Y.present(survivor)) continue;
            const imprint = setup.RelationshipImprint;
            const profile = imprint.snapshot(survivor, missing, Y.state().episodes, day);
            const first = imprint.choose(profile, Y.roll(`${episode.id}:feel:${survivor.id}:first`));
            const later = imprint.choose(profile, Y.roll(`${episode.id}:feel:${survivor.id}:later`), first);
            episode.reaction048 = { survivorId: survivor.id, missingId: missing.id, profile, first, later };
            captured++;
        }
        return captured;
    };
    Y.advanceEpisode = function (episode, day) {
        if (episode.status !== "open") return null;
        const a = Y.person(episode.actorId), b = Y.person(episode.targetId);
        // A selection interrupts an active friendship or feud immediately,
        // not merely when the old episode's outcome was due to be simulated.
        const selected = [a, b].some(p => p?.alive === false && p.disappearance?.by === "burners");
        if (!selected && !setup.SocialFabric.due(day,episode.nextDay)) return null;
        if (!Y.present(a) || !Y.present(b)) {
            // Being absent on an expedition is not the same as having been
            // taken by the Burners. Resolve only permanent departures.
            const gone = (a && a.alive === false) ? a : (b && b.alive === false) ? b : null;
            const survivor = gone && (gone.id === episode.actorId ? b : a);
            if (gone && Y.present(survivor) && gone.disappearance?.by === "burners") {
                episode.status = "interrupted";
                episode.endDay = Number(gone.disappearance.day) || day;
                // Snapshot the relationship *before* anyone can rewrite it.
                // Affection, grievance and importance are separate dimensions;
                // even a hated rival can leave an unexpected absence.
                if (!episode.reaction048) {
                    // Legacy development saves may lack the pre-compaction
                    // snapshot. Use surviving links and recorded episodes;
                    // never fabricate the departed resident's lost traits.
                    const imprint = setup.RelationshipImprint;
                    const profile = imprint.snapshot(survivor, gone, Y.state().episodes, day);
                    const first = imprint.choose(profile, Y.roll(`${episode.id}:feel:${survivor.id}:first`));
                    const later = imprint.choose(profile, Y.roll(`${episode.id}:feel:${survivor.id}:later`), first);
                    episode.reaction048 = { survivorId: survivor.id, missingId: gone.id, profile, first, later };
                }
                episode.lastEventId = `${episode.id}:absence`;
                Y.emit(episode, "companionTaken", episode.lastEventId, [survivor.id], {
                    missingId: gone.id, survivorId: survivor.id, reaction: episode.reaction048.first
                });
                // Only the survivor lives these repercussions. Nothing is
                // simulated for the person removed by the Burners.
                episode.aftershockDue = episode.endDay + 4;
                return episode;
            }
            if (((a?.alive === false || b?.alive === false) && !Y.present(a) && !Y.present(b))
                || (gone && gone.disappearance?.by !== "burners")) {
                episode.status = "closed";
                episode.endDay = day;
            }
            return null;
        }
        const decision = Y.state().decisions[episode.id];
        const supported = decision && decision.choice === "support";
        const roll = Y.roll(`${episode.id}:outcome`);
        let outcome;
        if (["sharedWork", "welcome"].includes(episode.kind)) {
            // Kindness creates a possibility, not a guaranteed friendship.
            // Distrust, long hours and incompatible tempers can let contact fade.
            const relation = setup.NPC.getLink(a, b.id);
            const trust = Number(relation?.trust) || 0;
            const empathy = Number(a.personality?.empathy) || 50;
            const followThrough = setup.Utils.clamp(0.60 + trust / 350 + (empathy - 50) / 500, 0.28, 0.88);
            outcome = roll < followThrough ? "returnedHelp" : "drifted";
        }
        else if (episode.kind === "misplacedObject")
            outcome = roll < 0.42 ? "foundObject" : "worsened";
        else if (supported) outcome = roll < 0.55 ? "reconcile" : roll < 0.82 ? "resisted" : "worsened";
        else outcome = roll < 0.35 ? "reconcile" : roll < 0.75 ? "resisted" : "worsened";
        if (!Y.settleRelation(episode, outcome)) return null;
        episode.status = "resolved";
        episode.outcome = outcome;
        episode.endDay = day;
        episode.lastEventId = `${episode.id}:outcome`;
        Y.emit(episode, outcome, episode.lastEventId, [a.id, b.id], { choice: decision?.choice || "none" });
        return episode;
    };
    Y.advanceAftershock = function (episode, day) {
        if (episode.status !== "interrupted" || !episode.endDay) return null;
        const firstDue = Number(episode.aftershockDue || episode.endDay + 4);
        const secondDue = firstDue + 11;
        // Existing development saves without a reaction snapshot retain their
        // former single aftershock; no fabricated retrospective feelings.
        const phase = !episode.aftershockEventId ? "early"
            : episode.reaction048 && !episode.reflection048EventId ? "late" : null;
        if (!phase || day < (phase === "early" ? firstDue : secondDue)) return null;
        const id = phase === "early" ? `${episode.id}:aftershock` : `${episode.id}:reflection048`;
        if (setup.EventLedger.has(id)) {
            if (phase === "early") episode.aftershockEventId = id;
            else episode.reflection048EventId = id;
            episode.lastEventId = id;
            return null;
        }
        const a = Y.person(episode.actorId), b = Y.person(episode.targetId);
        const missing = a?.alive === false && a.disappearance?.by === "burners" ? a
            : b?.alive === false && b.disappearance?.by === "burners" ? b : null;
        const survivor = missing?.id === a?.id ? b : a;
        if (!missing || !Y.present(survivor)) return null;
        const mode = episode.reaction048?.[phase === "early" ? "first" : "later"];
        const record = Y.emit(episode, phase === "early" ? "companionAftershock" : "companionReflection",
            id, [survivor.id], { missingId: missing.id, survivorId: survivor.id,
                originalKind: episode.kind, eventDay: episode.endDay,
                ...(mode ? { reaction: mode, reactionStage: phase } : {}) });
        if (!record) return null;
        if (phase === "early") episode.aftershockEventId = id;
        else episode.reflection048EventId = id;
        episode.lastEventId = id;
        return record;
    };
    Y.dayWork = function (day) {
        const s = Y.state();
        s.episodes.filter(ep => ep.status === "open").forEach(ep => Y.advanceEpisode(ep, day));
        s.episodes.filter(ep => ep.status === "interrupted").forEach(ep => Y.advanceAftershock(ep, day));
        // The EventLedger preserves the full history; the local scheduler
        // needs only recent threads and conversation cooldowns.
        const followed=setup.SocialFabric.followedSocialThreads();
        s.episodes = s.episodes.filter(ep => ep.status === "open" || day - Number(ep.endDay || 0) <= 105
            || (followed.has(`youth:${ep.id}`)
                && Y.chapters(ep).some(rec=>!setup.EventLedger.knows(rec.id,"player"))));
        for (const [pair, at] of Object.entries(s.lastPairs)) if (day - Number(at) > 28) delete s.lastPairs[pair];
        for (const [id, at] of Object.entries(s.lastAsked)) if (day - Number(at) > 21) delete s.lastAsked[id];
        for (const [id, at] of Object.entries(s.spoken)) if (day - Number(at) > 3) delete s.spoken[id];
        for (const id of Object.keys(s.decisions)) if (!s.episodes.some(ep => ep.id === id)) delete s.decisions[id];
        if (day <= 1 || Y.roll(`day:${day}`) >= 0.48) return;
        const pair = Y.choose(day);
        if (!pair) return;
        let kind;
        if (pair.immigrantA !== pair.immigrantB) {
            const immigrant = pair.immigrantA ? pair.a : pair.b;
            const established = pair.immigrantA ? pair.b : pair.a;
            const aggression = Number(established.personality?.aggression) || 50;
            const empathy = Number(established.personality?.empathy) || 50;
            const exclusionChance = setup.Utils.clamp(0.48 + (aggression - empathy) / 180, 0.15, 0.78);
            kind = Y.roll(`kind:${day}:${pair.pair}`) < exclusionChance ? "exclude" : "welcome";
            // The established child initiates the welcome or exclusion.
            Y.start(established, immigrant, kind, day);
        } else {
            const aggression = Number(pair.a.personality?.aggression) || 50;
            const empathy = Number(pair.a.personality?.empathy) || 50;
            const link = setup.NPC.getLink(pair.a, pair.b.id);
            const conflictChance = setup.Utils.clamp(0.38 + (aggression - empathy) / 200
                + (Number(link?.resentment) || 0) / 400, 0.14, 0.78);
            const kindRoll=Y.roll(`kind:${day}:${pair.pair}`);
            kind = kindRoll < conflictChance*0.25 ? "misplacedObject"
                : kindRoll < conflictChance ? "blame" : "sharedWork";
            Y.start(pair.a, pair.b, kind, day);
        }
    };
    // Chapter chronology is identical for every age. World time can advance
    // a youth incident while the player is absent; the survivor can still
    // recount the genuine beginning before speaking its real outcome.
    Y.chapters = function(ep) {
        if(!ep) return [];
        const ids=[`${ep.id}:begin`,`${ep.id}:outcome`,`${ep.id}:absence`,
            `${ep.id}:aftershock`,`${ep.id}:reflection048`];
        return setup.SocialFabric.orderedStoryRecords(ids.map(id=>setup.EventLedger.findRecord(id))
            .filter(rec=>rec && rec.source==="youth209" && rec.threadId===ep.id));
    };
    Y.chapterFor = function(person,ep) {
        if(!person || !ep || ![ep.actorId,ep.targetId].includes(person.id))return null;
        // A participant is not automatically a witness of a later recovery.
        // The owner can discover a missing item without the accused hearing it.
        const records=Y.chapters(ep).filter(rec=>rec.actorIds?.includes(person.id)
            && rec.witnessIds?.includes(person.id));
        return setup.SocialFabric.nextStoryChapter(records,person.id,()=>false);
    };
    Y.latestFor = function (person) {
        if (!person || !Y.present(person)) return null;
        const day = Y.day();
        const followed=setup.SocialFabric.followedSocialThreads();
        const eligible=Y.state().episodes.filter(ep=>[ep.actorId,ep.targetId].includes(person.id)
            && Number(ep.lastHeardByPlayerDay||0)!==day
            && ((ep.status === "open" || ep.status === "interrupted" || day - ep.day <= 30)
                || followed.has(`youth:${ep.id}`)))
            .sort((a,b)=>b.day-a.day||a.id.localeCompare(b.id));
        const options=eligible.map(ep=>({threadId:ep.id,ep,record:Y.chapterFor(person,ep)}))
            .filter(item=>item.record);
        return setup.SocialFabric.pickSocialAccount(options,person,"youth")?.ep || null;
    };
    Y.isSpeaker = p => Boolean(p && Number(p.age) >= 6 && Number(p.age) < 20 && Y.present(p));
    Y.offer = function (person) {
        if (!Y.isSpeaker(person) || !setup.WorldState.hasSeenMap()) return [];
        const s = Y.state(), day = Y.day();
        if (day - Number(s.lastAsked[person.id] || -100) < 7) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [{
            id: "youth209:ask", labelKey: "youth209.ask", cssClass: "is-discussion"
        }] }];
    };
    Y.account = function (person, requestedEpisodeId=null) {
        if (!Y.isSpeaker(person)) return { text: setup.t("youth209.noNews"), chronicle: false };
        // The shared follow-up action can select a known dossier, but it may
        // only request a chapter the ordinary provider can genuinely offer.
        const ep = requestedEpisodeId ? Y.state().episodes.find(item=>item.id===requestedEpisodeId
            && [item.actorId,item.targetId].includes(person.id)
            && setup.SocialFabric.playerFollowedThread(item.id,"youth")
            && item.lastHeardByPlayerDay!==Y.day() && Y.chapterFor(person,item)) : Y.latestFor(person);
        const day = Y.day();
        if (!ep || Y.wasToldToday(person, ep.id) || Y.roll(`${person.id}:${day}:reticent`) < 0.13) {
            const choice = Math.floor(Y.roll(`${person.id}:${day}:none`) * 3);
            const text = choice === 0 ? setup.t("youth209.none.0")
                : choice === 1 ? setup.t("youth209.none.1") : setup.t("youth209.none.2");
            return { text, chronicle: false,
                _youth209: { phase: "none", personId: person.id, observed: false } };
        }
        const chapter=Y.chapterFor(person,ep);
        if(!chapter || Number(ep.lastHeardByPlayerDay||0)===day)
            return {text:setup.t("youth209.noNews"),chronicle:false};
        const isActor = person.id === ep.actorId;
        const other = Y.person(isActor ? ep.targetId : ep.actorId);
        if (!other) return { text: setup.t("youth209.noNews"), chronicle: false };
        // Never jump straight to an ending merely because the game world
        // resolved it while the player was elsewhere.
        const chapterPhase=chapter.id===`${ep.id}:begin`?"begin":chapter.id===`${ep.id}:outcome`?"outcome"
            :chapter.id===`${ep.id}:aftershock`?"aftershock":chapter.id===`${ep.id}:reflection048`?"reflection":"taken";
        const absence = ep.status === "interrupted" && other.alive === false;
        const stage = chapterPhase==="begin" ? `begin.${ep.kind}`
            : chapterPhase==="outcome" ? `outcome.${chapter.type}`
            : chapterPhase==="aftershock" || chapterPhase==="reflection"
                ? `aftershock.${["sharedWork","welcome"].includes(ep.kind) ? "bond" : "conflict"}`
                : "taken";
        const imprintStage = absence && ep.reaction048
            ? chapterPhase==="reflection"?"late":chapterPhase==="aftershock"?"early":chapterPhase==="taken"?"taken":null : null;
        const imprintMode = imprintStage === "late" ? ep.reaction048?.later : ep.reaction048?.first;
        const lang = setup.getLanguage?.() || "en";
        const imprintKey = `youth209.imprint048.${imprintStage}.${imprintMode}`;
        const calmBond = ["sharedWork", "welcome"].includes(ep.kind)
            && Number(ep.reaction048?.profile?.grievance || 0) < 45;
        const textKey = imprintStage && setup.RelationshipImprint.MODES.includes(imprintMode)
            ? calmBond && setup.translations[lang]?.[`${imprintKey}.bond`]
                ? `${imprintKey}.bond` : imprintKey
            : `youth209.account.${stage}.${isActor ? "actor" : "target"}`;
        const text = setup.t(textKey, {
            other: Y.name(other), day: ep.day,
            when: setup.SocialFabric.whenCapitalized(ep.day,lang),
            whenLower: setup.SocialFabric.when(ep.day,lang)
        });
        const spoken = setup.WitnessTrails?.voiceIntro(person, ep);
        return { text: spoken ? `${spoken} ${text}` : text, chronicle: false, _youth209: { phase: "account", personId: person.id,
            episodeId: ep.id, eventId: chapter.id,
            otherId: other.id,
            allowIntervene: chapterPhase==="begin" && !isActor && ["blame", "exclude"].includes(ep.kind) && ep.status === "open"
                && Y.present(other), observed: false } };
    };
    Y.mode = function (person, result) {
        const meta = result?._youth209;
        if (!meta || !meta.observed || meta.phase !== "account" || !meta.allowIntervene
            || meta.personId !== person?.id || Y.state().decisions[meta.episodeId]) return null;
        return { preemptActive: true, groups: [{ headingKey: "conversation.category.discussion",
            actions: ["support", "leaveAlone"].map(choice => ({
                id: `youth209:${choice}:${meta.episodeId}`,
                labelKey: `youth209.choice.${choice}`, cssClass: "is-discussion"
            })) }] };
    };
    Y.act = function (person, actionId, context) {
        if (actionId === "youth209:ask") return Y.account(person);
        const match = /^youth209:(support|leaveAlone):(.+)$/.exec(actionId);
        if (!match) return undefined;
        const [, choice, id] = match, meta = context?.conversationResult?._youth209;
        const ep = Y.state().episodes.find(item => item.id === id);
        if (!meta || !meta.observed || !meta.allowIntervene || meta.episodeId !== id
            || meta.personId !== person?.id || !ep || ep.status !== "open"
            || ep.targetId !== person.id || !Y.present(person) || Y.state().decisions[id])
            return { text: setup.t("youth209.unavailable"), chronicle: false };
        // Stage only. As with shared mediation, the choice takes effect when
        // this exact reply is displayed, never during preview or preparation.
        return { text: setup.t(`youth209.decision.${choice}`), chronicle: false,
            _youth209: { phase: "decision", episodeId: id, personId: person.id,
                choice, observed: false } };
    };
    // The player's knowledge of a named incident is granted only once the
    // exact text reaches the dialogue DOM, never when previewing a menu.
    Y.observeDisplayed = function (result, visibleText, renderedPerson) {
        const meta = result?._youth209;
        if (!setup.SocialFabric.wasRenderedTo({result,visibleText,renderedPerson,
            meta,speakerId:meta?.personId})) return false;
        if (meta.phase === "decision") {
            const ep=Y.state().episodes.find(item=>item.id===meta.episodeId);
            const p=Y.person(meta.personId),choice=meta.choice;
            if (!ep || ep.status!=="open" || ep.targetId!==meta.personId
                || !Y.isSpeaker(p) || !["support","leaveAlone"].includes(choice)
                || Y.state().decisions[ep.id] || setup.EventLedger.has(`${ep.id}:player:${choice}`)) return false;
            // The original victim had to have actually spoken the incident.
            // A stale or manually assembled response cannot create a choice.
            if (!setup.EventLedger.knows(ep.lastEventId,"player")
                || !Y.state().lastAsked[meta.personId]) return false;
            Y.state().decisions[ep.id]={choice,day:Y.day(),personId:p.id};
            if (choice==="support") setup.SocialActions.changeRelation(p,
                {trust:5,respect:3,familiarity:2},{ignoreSocialCaps:true});
            setup.EventLedger.emit({id:`${ep.id}:player:${choice}`,source:"playerDecision",
                family:"youthSocial",type:"youthIntervention",threadId:ep.id,
                actorIds:[p.id],knownTo:["player",`npc:${p.id}`],
                player:{choice},truth:{choice,personId:p.id,episodeId:ep.id}});
            meta.observed=true;
            return true;
        }
        if (meta.phase === "account") {
            if (!setup.SocialFabric.observeAccount({result,visibleText,renderedPerson,
                meta,source:"youth209",speakerId:meta.personId,otherId:meta.otherId,
                eventId:meta.eventId,perception:{sourceId:meta.personId,
                    reliability:"personalAccount",firsthand:true,dayHeard:Y.day(),
                    key:"youth209.account.heard"}})) return false;
        } else meta.observed = true;
        if (meta.phase === "account") {
            Y.markTold(Y.person(meta.personId), meta.episodeId);
            const episode=Y.state().episodes.find(e=>e.id===meta.episodeId);
            if(episode)episode.lastHeardByPlayerDay=Y.day();
        }
        if (meta.personId) Y.state().lastAsked[meta.personId] = Y.day();
        return true;
    };
    // Young peer stories are a content policy of SocialFabric, not a second
    // event loop or knowledge system. Keep the old priority for world parity.
    if (setup.WorldTimeHooks) setup.SocialFabric.registerProducer("youthLives209",18,{
        source:"youth209",getState:()=>Y.state(),skipFirst:false,onDay:day=>Y.dayWork(day),
        acceptParticipants:(a,b)=>Number(a.age)>=6 && Number(a.age)<18
            && Number(b.age)>=6 && Number(b.age)<18,
        rumourPerception:candidate=>({key:candidate.key,
            values:{actor:candidate.values?.actor,target:candidate.values?.target},
            firsthand:false,reliability:"rumoured",sourceId:"street"}),
        allowUnlistedSubject:(record,other)=>["companionTaken","companionAftershock","companionReflection"].includes(record?.type)
            && record.truth?.missingId===other?.id && other?.alive===false
            && other.disappearance?.by==="burners",
        mediationStory:record=>{
            const ep=Y.state().episodes.find(x=>x.id===record.threadId);
            if (!ep || !["blame","exclude"].includes(ep.kind) || ep.status!=="open"
                || !String(record.id).endsWith(":begin")) return null;
            return {record,ep,adult:false,id:record.id,actor:Y.person(ep.actorId),target:Y.person(ep.targetId)};
        },
        applyMediation:(story,success)=>{
            const outcome=success?"reconcile":"worsened";
            if (setup.EventLedger.has(`${story.ep.id}:outcome`)
                || !Y.settleRelation(story.ep,outcome)) return false;
            story.ep.status="resolved";
            story.ep.outcome=outcome;
            story.ep.endDay=Y.day();
            story.ep.lastEventId=`${story.ep.id}:outcome`;
            Y.emit(story.ep,outcome,story.ep.lastEventId,
                [story.actor.id,story.target.id],{playerMediation:true});
            return true;
        }
    });
    if (setup.ConversationProviders) setup.ConversationProviders.register({ id: "youth-lives-209", priority: 29,
        actionGroups(person) { return Y.offer(person); },
        mode(person, result) { return Y.mode(person, result); },
        resolveAction(person, actionId, context) { return Y.act(person, actionId, context); }
    });
    const COPY = {
        en: {
            ask: "Ask how things are going with the other young people",
            noNews: "'About the others? Nothing new today. Or nothing for you.'",
            "none.0": "'We do our chores, we go home. Not much to tell.'",
            "none.1": "'Some days we keep to ourselves. I'd rather do that today.'",
            "none.2": "'We get together sometimes, just us. That's ours.'",
            "account.begin.sharedWork.actor": "'{when}, {other} couldn't see the end of it, so I took half the chores. With two of us it went quickly.'",
            "account.begin.sharedWork.target": "'{when}, I was falling behind. {other} gave me a hand without me asking. I don't forget that.'",
            "account.begin.welcome.actor": "'{when}, I made room for {other}, who'd just arrived. The others sulked. Too bad.'",
            "account.begin.welcome.target": "'I'd just arrived, didn't know anyone. {when}, {other} made room for me on the bench. Silly thing, but it counts.'",
            "account.begin.blame.actor": "'{when}, a chore went wrong and I said it was {other}'s fault. I know what I said, no need to repeat it.'",
            "account.begin.blame.target": "'{when}, {other} told everyone I'd botched the chore. It's not true. But hey, it's always {other} people listen to.'",
            "account.begin.exclude.actor": "'{when}, I said no when {other} wanted to join our chore group. We had enough people already. Well, that's what I said.'",
            "account.begin.exclude.target": "'I'd just arrived, it was {whenLower}. {other} made it clear the group was full. Full for me, anyway.'",
            "account.outcome.returnedHelp.actor": "'I helped {other} out once. Since then it works both ways: one day it's me, the next it's them.'",
            "account.outcome.returnedHelp.target": "'Since that first chore, {other} and I team up. There's less grumbling with two.'",
            "account.outcome.reconcile.actor": "'I'd treated {other} badly. We talk again now. Not much, but still.'",
            "account.outcome.reconcile.target": "'After what {other} pulled on me, I thought I'd never speak to them again. And now we talk. Go figure.'",
            "account.outcome.resisted.actor": "'{other} stood up to me. I didn't see that coming. I still remember it.'",
            "account.outcome.resisted.target": "'After that business with {other}, I stopped keeping my head down. It's surprised a few people.'",
            "account.outcome.worsened.actor": "'Things with {other} are worse than before. I keep an eye on my things when we're in the same room.'",
            "account.outcome.worsened.target": "'Since all that, {other} and I don't even say hello any more.'",
            "account.taken.actor": "'The Burners took {other}. We had our own story, the two of us. Nobody else really knows it.'",
            "account.taken.target": "'The Burners took {other}. And I keep going over what happened between us, as if it could still change.'",
            "rumour.blame": "Word is that during chores, {actor} pinned a blunder on {target}.",
            "rumour.exclude": "Word is that {actor} shut {target} out of the work group.",
            "account.heard": "Account from a young resident",
            "choice.support": "Offer to support them during the next chore",
            "choice.leaveAlone": "Stay out of it",
            "decision.support": "'Thanks. Maybe it won't change anything. But at least someone took the time to listen.'",
            "decision.leaveAlone": "'I'll manage.'",
            unavailable: "'It is too late to deal with it like that.'"
        }
    };
    for (const [lang, strings] of Object.entries(COPY))
        for (const [key, value] of Object.entries(strings)) setup.translations[lang][`youth209.${key}`] = value;
    // A good deed does not invariably become a lasting friendship.
    const driftCopy = {
        en: ["'I gave {other} a hand once. After that, we each went our own way. Nothing serious.'",
            "'{other} reached out to me once. Then we just stopped seeing each other. No fight, no reason. That's how it goes.'"]
    };
    for (const [lang, lines] of Object.entries(driftCopy)) {
        setup.translations[lang]["youth209.account.outcome.drifted.actor"] = lines[0];
        setup.translations[lang]["youth209.account.outcome.drifted.target"] = lines[1];
    }

    // Texts are deliberately personal to the surviving participant, with no
    // fabricated List motive, parent, diagnosis, or claim of death.
    const aftershockCopy = {
        en: {
            "bond.actor": "'I still look around for {other} after chores. I know the Burners took {other}. Apparently my eyes haven't caught up.'",
            "bond.target": "'{other} gave me a hand once. Since then, when anyone else offers, I get suspicious. Makes no sense, I know.'",
            "conflict.actor": "'{other} and I weren't speaking. I thought there would be time to sort it out. The Burners took even that away.'",
            "conflict.target": "'I was angry with {other}. I don't know if I would have forgiven them. Now I don't even get to decide.'"
        }
    };
    for (const [lang,copy] of Object.entries(aftershockCopy))
        for (const [key,line] of Object.entries(copy))
            setup.translations[lang][`youth209.account.aftershock.${key}`] = line.trim();
})();
