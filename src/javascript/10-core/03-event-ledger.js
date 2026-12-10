"use strict";

/* One durable route for consequential facts, commitments, recollections and
 * explicitly authored repercussions.  An event is NOT a quest: it may have no
 * visible projection.  Rules stay with their gameplay subsystem, while this
 * ledger owns identity, observer knowledge and exactly-once delivery.
 * The recent event window is bounded; compact long-term facts survive evictions.
 * Old v3 saves remain readable, but already discarded facts cannot be recovered. */
setup.EventLedger = setup.EventLedger || {};
setup.EventLedger.VERSION = 1;
// The active ring still holds enough days for conversations and follow-ups;
// old, unobserved low-stakes dialogue captions are never long-term facts.
setup.EventLedger.HISTORY_LIMIT = 384;
setup.EventLedger.RETENTION_DAYS = 30; // Maximum ordinary closed-case horizon; major facts remain permanent.
setup.EventLedger.MEMORY_HORIZONS = Object.freeze({minor:7, ordinary:18, significant:28});
setup.EventLedger.SUBSCRIBERS = Object.create(null);
setup.EventLedger.SOURCES = Object.freeze({
    context: "Narrative choices and context-event results (including all Living Stories)",
    chronicle: "Meaningful outcomes from specialized story systems",
    tasks: "Quest, contract, date, expedition and meeting status transitions",
    npcMemory: "A resident's private social memories",
    rumours: "Rumour publication, hearsay and fallible player knowledge",
    reputation: "Reasoned changes in local and Bastion standing",
    population: "Persistent NPC life events",
    interactiveEncounter: "Conclusions of state-machine encounters",
    districtResult: "Every resolved visible district outcome, not just newer story arcs"
});

setup.EventLedger.ensure = function () {
    const state = setup.WorldState.section("eventLedger", {
        version: setup.EventLedger.VERSION, records: [], archive: {}, processed: {}, nextSerial: 1,
        lastArchivePruneDay: 0, prunedArchiveCount: 0, processedPacked: "[]"
    });
    if (!Array.isArray(state.records)) state.records = [];
    // Additive migration of existing save-format v3, not a save version bump.
    if (!state.archive || typeof state.archive !== "object" || Array.isArray(state.archive)) state.archive = {};
    if (!state.processed || typeof state.processed !== "object") state.processed = {};
    if (typeof state.processedPacked !== "string") state.processedPacked = "[]";
    state.nextSerial = Math.max(1, Math.floor(Number(state.nextSerial) || 1));
    state.version = setup.EventLedger.VERSION;
    return state;
};

/* Performance: SugarCube 2.30 clones the ENTIRE state twice on each passage
 * transition, even with history.maxStates=1. The deduplication tombstones
 * need only set membership, not one JS object property per historic event.
 * Keep a small mutable frontier; pack the older exact IDs as ONE JSON string.
 * No hashes or bloom false positives: every past ID remains recoverable.
 * A WeakMap cache is never saved and is rebuilt after State.create/F5/load. */
// Rendered-knowledge readers may cache indexes only for the lifetime of an
// individual ledger object; SugarCube clones create fresh WeakMap identities.
setup.EventLedger._knowledgeVersions = new WeakMap();
setup.EventLedger.knowledgeVersion = ledger => setup.EventLedger._knowledgeVersions.get(ledger) || 0;
setup.EventLedger.knowledgeChanged = ledger => setup.EventLedger._knowledgeVersions.set(ledger,
    setup.EventLedger.knowledgeVersion(ledger) + 1);
setup.EventLedger._processedPackedCache = new WeakMap();
setup.EventLedger.packedIds = function (ledger) {
    const source = ledger.processedPacked || "[]";
    let cached = setup.EventLedger._processedPackedCache.get(ledger);
    if (!cached || cached.source !== source) {
        const parsed = JSON.parse(source);
        if (!Array.isArray(parsed) || !parsed.every(id => typeof id === "string"))
            throw new Error("Invalid persistent EventLedger tombstone set");
        cached = { source, ids: new Set(parsed) };
        setup.EventLedger._processedPackedCache.set(ledger, cached);
    }
    return cached.ids;
};
setup.EventLedger.hasProcessed = function (ledger, id) {
    const key = String(id);
    return Object.prototype.hasOwnProperty.call(ledger.processed, key)
        || setup.EventLedger.packedIds(ledger).has(key);
};
setup.EventLedger.packProcessed = function (ledger) {
    const frontier = Object.keys(ledger.processed);
    if (frontier.length < 40) return 0;
    const ids = setup.EventLedger.packedIds(ledger);
    for (const id of frontier) ids.add(id);
    ledger.processed = {};
    ledger.processedPacked = JSON.stringify([...ids]);
    // The just-created Set can be reused without re-parsing until a clone.
    setup.EventLedger._processedPackedCache.set(ledger, {
        source: ledger.processedPacked, ids
    });
    return frontier.length;
};
setup.EventLedger.forgetProcessed = function (ledger, id) {
    const key = String(id);
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(ledger.processed, key)) {
        delete ledger.processed[key];
        changed = true;
    }
    const ids = setup.EventLedger.packedIds(ledger);
    if (ids.delete(key)) {
        ledger.processedPacked = JSON.stringify([...ids]);
        setup.EventLedger._processedPackedCache.set(ledger, {
            source: ledger.processedPacked, ids
        });
        changed = true;
    }
    return changed;
};
setup.EventLedger.processedCount = function (ledger = setup.EventLedger.ensure()) {
    return Object.keys(ledger.processed).length + setup.EventLedger.packedIds(ledger).size;
};

/* Keep ordinary displayed results in the short recent ring. A remembered
 * accusation, private NPC recollection, rumour, task or scene is a *fact*, and
 * must not disappear merely because 384 later UI results have been shown.
 * Archive only after eviction to avoid storing the same fact twice. */
setup.EventLedger.shouldArchive = function (record) {
    if (!record || !record.id) return false;
    // Routine result/conversation captions are not permanent social memories.
    if (record.type === "displayedConversationOutcome") {
        // Every conversation has an NPC thread/witness. That is NOT a reason
        // to archive a routine greeting forever. Only diary-worthy outcomes
        // are recalled here. Mechanical effects have already been applied.
        return Boolean(record.player);
    }
    if (record.source === "districtResult") {
        return Boolean(record.player || record.threadId || record.social.length);
    }
    // A rumour may have no listeners when first published; it can be learned later.
    if (record.source === "rumours" || record.source === "population" || (record.npcFacts && record.npcFacts.length)) return true;
    return Boolean(record.knownTo.length || record.witnessIds.length || record.threadId
        || record.player || record.task || record.impacts.length || record.social.length
        || Object.keys(record.truth || {}).length);
};

setup.EventLedger.archiveRecord = function (ledger, record) {
    if (!setup.EventLedger.shouldArchive(record)) return false;
    // Only the facts, identities and observers remain. All already-applied
    // gameplay effects are omitted: NEVER re-deliver a task, reward or impact
    // after loading or when an NPC learns of the incident years later.
    const summary = {
        id: record.id, serial: record.serial,
        source: record.source, family: record.family, type: record.type,
        witnessIds: record.witnessIds, knownTo: record.knownTo,
        day: record.day, hour: record.hour, minute: record.minute,
        locationId: record.locationId
    };
    if (record.threadId) summary.threadId = record.threadId;
    if (record.eventId) summary.eventId = record.eventId;
    if (record.outcome) summary.outcome = record.outcome;
    if (record.actorIds && record.actorIds.length) summary.actorIds = record.actorIds;
    if (record.npcFacts && record.npcFacts.length) summary.npcFacts = record.npcFacts;
    if (record.truth && Object.keys(record.truth).length) summary.truth = record.truth;
    if (record.perceptions && Object.keys(record.perceptions).length) summary.perceptions = record.perceptions;
    if (record.player) summary.player = record.player;
    Object.defineProperty(ledger.archive, record.id, { value: summary, writable: true,
        configurable: true, enumerable: true });
    return true;
};

/* v055 - Canonical retention policy for *technical facts*, not an eraser
 * for characters' relationships. Exact-once IDs remain even after a record is
 * discarded. All player-known facts, major disappearances, commitments and
 * permanent consequences are preserved, regardless of age.
 *
 * Minor anecdotes: 7 days; ordinary encounters: 18 days; significant social
 * encounters: 28 days. The clock is a MINIMUM: an unfinished producer episode,
 * follow-up, illness, intervention or unresolved material case takes priority.
 * Sources not explicitly allowlisted are NEVER implicitly deleted.
 */
setup.EventLedger.forgetAfterDays = function (record) {
    if (!record) return null;
    const minor = setup.EventLedger.MEMORY_HORIZONS.minor;
    const ordinary = setup.EventLedger.MEMORY_HORIZONS.ordinary;
    const significant = setup.EventLedger.MEMORY_HORIZONS.significant;
    if (record.source === "youth209") {
        if (["companionTaken", "companionAftershock", "companionReflection"].includes(record.type))
            return null; // A Burner disappearance is never an ordinary childhood squabble.
        if (["sharedWork", "welcome", "returnedHelp", "drifted", "foundObject"].includes(record.type)) return ordinary;
        if (["blame", "exclude", "misplacedObject", "worsened", "resisted", "reconcile"].includes(record.type)) return significant;
        return null;
    }
    if (record.source === "socialFabric021") {
        switch (record.type) {
            case "privateLifeMoment": {
                const kind = String(record.truth?.kind || "");
                if (kind === "prank") return minor;
                if (["romance", "friendship", "sharedPast", "regrets", "secretLessons"].includes(kind))
                    return significant;
                // Old saves without a recognisable kind are protected, not guessed at.
                return ["ambition", "familyVocation", "prestige", "rivalTheory"].includes(kind) ? ordinary : null;
            }
            case "materialSocialEncounter": {
                const kind = String(record.truth?.kind || "");
                if (["rationShare", "stoodBy", "renewedThanks", "settledDown", "helpReturned",
                    "helpContinues", "practicalAmends"].includes(kind)) return ordinary;
                if (["unprovedBlame", "priceGouge", "lastingResentment", "helpRefused",
                    "workplaceDistance"].includes(kind)) return significant;
                return null;
            }
            case "biographicalEncounter": {
                const domain = String(record.truth?.domain || "");
                if (["loss", "work", "recovery"].includes(domain)) return significant;
                return ["arrival", "illness"].includes(domain) ? ordinary : null;
            }
            case "adultBondAfterDistance": return significant;
            case "adultBondAfterSelection": return null; // Essential survivor reactions endure.
            case "waterSymptoms": case "foodBatchSymptoms": return ordinary;
            case "waterCisternCleaned": case "spoiledBatchWithdrawn": return minor;
            default: return null;
        }
    }
    // Only transient, never-heard underworld bookkeeping is expendable.
    // Completed social events retain their own NPC memories and relationships;
    // player-known records are protected separately by canForgetResolvedLife.
    if (record.source === "underworldSociety073") {
        if (record.type === "clubAccounts075" || record.type === "gaming077Unattended"
            || record.type === "gaming077IncidentStarted") return minor;
        if (record.type === "familyStrain073") return significant;
        if (/^autonomous/.test(record.type)) return significant;
        return null;
    }
    if (record.source === "residentGenerations061" && record.type === "intergenerationalEcho")
        return significant;
    if (record.source === "npcMemory" && record.type === "npcRemembers" && !record.threadId)
        return minor;
    if (record.source === "rumours" && record.type === "rumourExists")
        return minor;
    return null;
};

/* Resolution is checked against the actual owning producers. An age test on
 * its own cannot tell us whether a youth feud, a private episode, an illness
 * or a material three-stage story has finished. Missing/unknown closure data
 * must not be used to invent a resolution in a legacy save. */
setup.EventLedger.isResolvedForForgetting = function (record, day) {
    const now = Math.max(1, Math.floor(Number(day) || 1));
    const age = now - Number(record.day || now);
    if (record.source === "youth209") {
        const thread = String(record.threadId || "");
        if (!thread) return true; // Unthreaded historical low-stakes captions.
        const ep = setup.YouthLives?.state?.().episodes?.find(e => e.id === thread);
        if (ep) return ep.status === "resolved" || ep.status === "closed";
        // A legacy/compacted episode requires an explicit closure receipt.
        return setup.EventLedger.has(`${thread}:outcome`);
    }
    if (record.source === "socialFabric021") {
        if (record.type === "privateLifeMoment") {
            const thread = String(record.threadId || "");
            if (!thread) return false;
            const e = setup.PrivateLives?.get?.(thread);
            if (e) return e.status === "closed" || e.status === "lost";
            // The closed episode may have been trimmed from the scheduler.
            return setup.EventLedger.has(`${thread}:ending`) || setup.EventLedger.has(`${thread}:lost`);
        }
        if (record.type === "materialSocialEncounter") {
            const root = String(record.truth?.originId || record.threadId || "");
            if (!root) return false;
            const origin = setup.SocialFabric?.materialOrigin?.(root);
            // Material decisions may occur up to 48 days after the ORIGINAL
            // problem, even if a response looks like a concluded conversation.
            if (origin && now - Number(origin.incident.day || now) <= 48) return false;
            if (!origin && !["decision", "aftermath"].includes(record.truth?.phase)
                && age <= 48) return false; // Legacy stream lost; allow its deadline.
            const caseState = setup.SocialFabric?.interventions?.().cases?.[record.id];
            return !caseState || caseState.status !== "pending";
        }
        if (record.type === "biographicalEncounter") {
            const phase = String(record.truth?.phase || "");
            if (phase === "response" && age <= 15
                && !setup.EventLedger.has(`${record.truth?.originId}:bio039:followup`)) return false;
            return phase === "response" || phase === "followup";
        }
        if (record.type === "adultBondAfterDistance") {
            const thread = setup.AdultRelationshipEcho?.state?.().threads?.find(
                e => e.id === record.threadId);
            return !thread || thread.nextPhase >= (setup.AdultRelationshipEcho?.phases?.rift?.length || 2);
        }
        if (record.type === "waterSymptoms" || record.type === "foodBatchSymptoms") {
            const root = String(record.truth?.originId || record.threadId || "");
            if (!root || !Array.isArray(record.actorIds) || !record.actorIds.length) return false;
            const s = setup.SocialFabric;
            const water = record.type === "waterSymptoms";
            const incident = water ? s?.waterIncident?.(root) : s?.foodBatch?.(root);
            const closed = water ? incident?.status === "repaired" : incident?.status === "withdrawn";
            if (!closed && !(water ? setup.EventLedger.has(`${root}:repaired`)
                : setup.EventLedger.has(`${root}:withdrawn`))) return false;
            const patient = s?.person?.(record.actorIds[0]);
            if (patient && patient.alive !== false && patient.state?.illness?.type === "stomach") return false;
            // A real illness can seed a second biographical episode during the
            // following fifteen days, not just at the instant of recovery.
            const bio = s?.biographicalRecord?.(record.id);
            if (bio && !setup.EventLedger.has(`${record.id}:bio039:followup`)
                && now - Number(bio.day || now) <= 15) return false;
            return true;
        }
        if (record.type === "waterCisternCleaned" || record.type === "spoiledBatchWithdrawn")
            return Boolean(record.truth?.originId); // These *are* closure receipts.
        return false;
    }
    if (record.source === "underworldSociety073")
        return ["clubAccounts075", "gaming077Unattended", "gaming077IncidentStarted",
            "familyStrain073"].includes(record.type) || /^autonomous/.test(record.type);
    if (record.source === "residentGenerations061") {
        if (record.type !== "intergenerationalEcho") return false;
        // Do not erase the first chapter before a sequel has happened.
        if (record.truth?.phase === "first" && record.threadId) {
            const thread = setup.ResidentGenerations?.state?.().threads?.find(t => t.id === record.threadId);
            if (thread && !setup.EventLedger.has(thread.secondId)) return false;
        }
        return true;
    }
    if (record.source === "rumours") {
        // The Rumours module is the source of truth for gazette lifetime.
        const factId = String(record.id || "").replace(/^rumour:/, "");
        const fact = setup.Rumours?.ensure?.().facts?.find(item => item.id === factId);
        if (fact?.historic || record.truth?.source === "playerDecision") return false;
        return !fact || (fact.expiresDay > 0 && now > Number(fact.expiresDay));
    }
    return record.source === "npcMemory" && record.type === "npcRemembers";
};

setup.EventLedger.canForgetResolvedLife = function (record, day, followedThreads=null) {
    if (!record || record.player || record.task ||
        (record.knownTo || []).includes("player") ||
        (record.perceptions && record.perceptions.player)) return false;
    // A short-lived routine fact becomes a necessary chapter if the player
    // has personally encountered its thread. Do not lose an unseen sequel.
    const key=setup.SocialFabric?.socialThreadKey?.(record);
    if (key && (followedThreads instanceof Set ? followedThreads.has(key)
        : setup.SocialFabric.playerFollowedThread(record.threadId,key.split(":")[0]))) return false;
    const ttl = setup.EventLedger.forgetAfterDays(record);
    if (!Number.isFinite(ttl)) return false;
    const now = Math.max(1, Math.floor(Number(day) || 1));
    const at = Number(record.day);
    if (!Number.isFinite(at) || now - at <= ttl) return false;
    return setup.EventLedger.isResolvedForForgetting(record, now);
};

setup.EventLedger.pruneArchive = function (ledger, day) {
    const now = Math.max(1, Math.floor(Number(day) || 1));
    // Check often enough that a seven-day joke cannot linger for two months.
    if (now - Number(ledger.lastArchivePruneDay || 0) < 3) return 0;
    ledger.lastArchivePruneDay = now;
    let removed = 0;
    const followedThreads=setup.SocialFabric?.followedSocialThreads?.(ledger) || new Set();
    for (const [id, record] of Object.entries(ledger.archive)) {
        if (!record) continue;
        const routine = record.type === "displayedConversationOutcome" && !record.player;
        if (routine || setup.EventLedger.canForgetResolvedLife(record, now, followedThreads)) {
            delete ledger.archive[id]; removed++;
        }
    }
    const before = ledger.records.length;
    ledger.records = ledger.records.filter(record => !setup.EventLedger.canForgetResolvedLife(record, now, followedThreads));
    removed += before - ledger.records.length;
    setup.EventLedger.packProcessed(ledger); // Tombstones never expire with narration.
    ledger.prunedArchiveCount = Number(ledger.prunedArchiveCount || 0) + removed;
    // Prevent stale followed-story indexes if a short, never-heard record
    // was discarded on this same ledger object.
    if(removed)setup.EventLedger.knowledgeChanged(ledger);
    setup.EventLedger._actorIndexes = new WeakMap();
    return removed;
};

setup.EventLedger.findRecord = function (id) {
    const ledger = setup.EventLedger.ensure();
    const wanted = String(id);
    return ledger.records.find(item => item.id === wanted)
        || (Object.prototype.hasOwnProperty.call(ledger.archive, wanted) ? ledger.archive[wanted] : null);
};

setup.EventLedger.observedRecords = function (observer = "player", threadId = null) {
    const audience = String(observer || "player");
    const ledger = setup.EventLedger.ensure();
    const archive = ledger.archive;
    const recent = ledger.records;
    return [...Object.values(archive), ...recent]
        .filter(item => item && Array.isArray(item.knownTo) && item.knownTo.includes(audience)
            && (threadId === null || item.threadId === threadId))
        .sort((a, b) => a.serial - b.serial);
};

setup.EventLedger.plain = function (value, fallback = null) {
    if (value === undefined || value === null) return fallback;
    // Event snapshots must survive SugarCube cloning; functions and DOM nodes
    // cannot enter the source-of-truth record.
    const result = JSON.stringify(value);
    return result === undefined ? fallback : JSON.parse(result);
};

setup.EventLedger.actors = function (ids) {
    return [...new Set((Array.isArray(ids) ? ids : []).filter(id => id !== null && id !== undefined && String(id).trim())
        .map(id => String(id)))];
};

setup.EventLedger.subscribe = function (key, handler) {
    const name = String(key || "").trim();
    if (!name || typeof handler !== "function") throw new Error("EventLedger subscriber requires a name and handler");
    if (setup.EventLedger.SUBSCRIBERS[name]) throw new Error(`Duplicate EventLedger subscriber: ${name}`);
    setup.EventLedger.SUBSCRIBERS[name] = handler;
};

setup.EventLedger.emit = function (spec) {
    if (!spec || typeof spec !== "object") throw new TypeError("EventLedger event must be an object");
    const ledger = setup.EventLedger.ensure();
    const id = String(spec.id || `event:auto:${ledger.nextSerial}`).trim();
    if (!id || id.length > 240) throw new Error("Invalid EventLedger id");
    if (setup.EventLedger.hasProcessed(ledger, id)) return null;
    if (spec.task && !["upsert", "complete", "fail"].includes(spec.task.action)) {
        throw new Error(`Invalid event task action: ${spec.task.action}`);
    }
    if (spec.impacts && !Array.isArray(spec.impacts)) throw new TypeError("Event impacts must be an array");
    if (spec.social && !Array.isArray(spec.social)) throw new TypeError("Social aftermath signals must be an array");
    const impacts = setup.EventLedger.plain(spec.impacts, []);
    const npcFacts = setup.EventLedger.plain(spec.npcFacts, []);
    if (!Array.isArray(npcFacts)) throw new TypeError("Event NPC facts must be an array");
    npcFacts.forEach(fact => {
        if (!fact || !fact.personId || typeof fact.tag !== "string") throw new Error("Invalid NPC biographical fact");
    });
    impacts.forEach(effect => {
        if (!effect || !["npcMemory", "npcFavorFromNpc", "npcFavorOwed", "npcRelation", "npcLink"].includes(effect.type)) {
            throw new Error(`Unknown event impact type: ${effect && effect.type}`);
        }
        if (!effect.personId) throw new Error("An NPC impact requires a personId");
    });
    const world = setup.WorldState;
    const clock = world.clock();
    const witnesses = setup.EventLedger.actors(spec.witnessIds);
    const knownTo = setup.EventLedger.actors(spec.knownTo);
    if (spec.player && !knownTo.includes("player")) knownTo.push("player");
    witnesses.forEach(id => { if (!knownTo.includes(`npc:${id}`)) knownTo.push(`npc:${id}`); });
    const record = {
        npcFacts,
        id, serial: ledger.nextSerial++,
        source: String(spec.source || "gameplay"),
        family: String(spec.family || "misc"),
        threadId: spec.threadId ? String(spec.threadId) : null,
        type: String(spec.type || "outcome"),
        eventId: spec.eventId ? String(spec.eventId) : null,
        outcome: spec.outcome ? String(spec.outcome) : null,
        actorIds: setup.EventLedger.actors(spec.actorIds),
        witnessIds: witnesses,
        knownTo,
        truth: setup.EventLedger.plain(spec.truth, {}),
        player: setup.EventLedger.plain(spec.player),
        // Beliefs can be false, incomplete or deliberately distorted. They are
        // NOT derived from a scene's hidden truth.
        perceptions: setup.EventLedger.plain(spec.perceptions, {}),
        task: setup.EventLedger.plain(spec.task),
        impacts,
        social: setup.EventLedger.plain(spec.social, []),
        day: clock.day, hour: clock.hour, minute: clock.minute,
        locationId: Number(spec.locationId) || Number(world.locationId()) || 0
    };
    if (!spec.transient) ledger.processed[id] = true; // Stable consequential IDs are deduplicated. Ephemeral displayed messages need no permanent processed key.
    ledger.records.push(record);
    // A freshly emitted player-known chapter must be visible to this passage's
    // followed-story index, without another expensive full ledger walk.
    setup.EventLedger.knowledgeChanged(ledger);
    if (ledger.records.length > setup.EventLedger.HISTORY_LIMIT) {
        const evicted = ledger.records.splice(0, ledger.records.length - setup.EventLedger.HISTORY_LIMIT);
        evicted.forEach(old => setup.EventLedger.archiveRecord(ledger, old));
    }
    setup.EventLedger.pruneArchive(ledger,clock.day);
    Object.values(setup.EventLedger.SUBSCRIBERS).forEach(handler => handler(record));
    return record;
};

setup.EventLedger.has = function (id) {
    return setup.EventLedger.hasProcessed(setup.EventLedger.ensure(), String(id));
};
/* Read-only actor index is deliberately outside the save root. Reconstruct after
 * loading an old v3 save; never serialize another copy of the full journal.
 * Knowledge gating is mandatory for player-facing calls. */
setup.EventLedger._actorIndexes = new WeakMap();
setup.EventLedger.actorIndex = function () {
    const ledger = setup.EventLedger.ensure();
    const stamp = ledger.nextSerial;
    let cached = setup.EventLedger._actorIndexes.get(ledger);
    if (!cached || cached.stamp !== stamp) {
        const ids = new Map();
        [...Object.values(ledger.archive), ...ledger.records].forEach(record => {
            (record.actorIds || []).forEach(id => {
                const key = String(id);
                if (!ids.has(key)) ids.set(key, []);
                ids.get(key).push(record.id);
            });
        });
        cached = { stamp, ids };
        setup.EventLedger._actorIndexes.set(ledger, cached);
    }
    return cached.ids;
};
setup.EventLedger.forActor = function (personId, options = {}) {
    const id = String(personId || "");
    if (!id) return [];
    const settings = options && typeof options === "object" ? options : {};
    const observer = String(settings.observer || "player");
    const sinceDay = Math.max(1, Number(settings.sinceDay) || 1);
    const tags = Array.isArray(settings.tags) ? settings.tags : settings.tags ? [settings.tags] : [];
    const max = Math.max(0, Math.min(300, Number(settings.limit) || 80));
    const ids = setup.EventLedger.actorIndex().get(id) || [];
    const selected = ids.map(eventId => setup.EventLedger.findRecord(eventId)).filter(record => record
        && Number(record.day) >= sinceDay
        && (!tags.length || tags.some(tag => (record.npcFacts || []).some(fact => fact.tag === tag && fact.personId === id)))
        && (settings.internal === true || (record.knownTo || []).includes(observer)));
    return selected.slice(-max).map(record => settings.internal === true ? record : setup.EventLedger.describeForObserver(record, observer));
};
setup.EventLedger.knows = function (eventId, observer) {
    const record = setup.EventLedger.findRecord(eventId);
    return Boolean(record && record.knownTo.includes(String(observer || "player")));
};
setup.EventLedger.describeForObserver = function (record, audience) {
    return {
        id: record.id, family: record.family, type: record.type,
        threadId: record.threadId || null,
        day: record.day, hour: record.hour, minute: record.minute,
        locationId: record.locationId,
        // Never expose truth or the identities of unrevealed actors. Rumours
        // and accusations remain the observer's BELIEF, even years later.
        account: setup.EventLedger.plain(record.perceptions && record.perceptions[audience]
            || (audience === "player" ? record.player : null))
    };
};
setup.EventLedger.forObserver = function (observer = "player", limit = 80) {
    const audience = String(observer || "player");
    const max = Math.min(300, Math.max(0, Number(limit) || 0));
    if (!max) return [];
    return setup.EventLedger.observedRecords(audience).slice(-max)
        .map(record => setup.EventLedger.describeForObserver(record, audience));
};
setup.EventLedger.forThread = function (threadId, observer = "player") {
    const wanted = String(threadId || "");
    if (!wanted) return [];
    // Filter by thread before clipping. Otherwise 300 unrelated recent facts
    // can make a year-old promise vanish from its own thread.
    const audience = String(observer || "player");
    return setup.EventLedger.observedRecords(audience, wanted).slice(-300)
        .map(record => setup.EventLedger.describeForObserver(record, audience));
};

setup.EventLedger.reveal = function (eventId, observer) {
    const audience = String(observer || "").trim();
    if (!audience) return false;
    const record = setup.EventLedger.findRecord(eventId);
    if (!record || record.knownTo.includes(audience)) return false;
    record.knownTo.push(audience);
    setup.EventLedger.knowledgeChanged(setup.EventLedger.ensure());
    if (setup.SocialAftermath) setup.SocialAftermath.learn(record, audience);
    return true;
};
// Giving an observer a *belief* is distinct from disclosing the event truth.
// This can model fabricated rumours, conflicting testimony or partial witness
// accounts without ever turning a private culprit ID into a known fact.
setup.EventLedger.teach = function (eventId, observer, perception) {
    const audience = String(observer || "").trim();
    const record = setup.EventLedger.findRecord(eventId);
    if (!record || !audience || !perception || typeof perception !== "object") return false;
    if (!record.knownTo.includes(audience)) record.knownTo.push(audience);
    record.perceptions = record.perceptions || {};
    record.perceptions[audience] = setup.EventLedger.plain(perception);
    setup.EventLedger.knowledgeChanged(setup.EventLedger.ensure());
    if (setup.SocialAftermath) setup.SocialAftermath.learn(record, audience);
    return true;
};


/* Every legacy district has a result presenter. They all come through this
 * SAME path as contextual events, decisions and specialized quests.
 * Presentation is not automatically a journal entry: the complete event is
 * known to the player, but only a meaningful outcome is remembered privately.
 * The result text and its translation key are from the ACTUAL displayed
 * result, never the secret outcome data or unseen actors. */
setup.EventLedger.isNarrativeResult = function (key, meta = {}) {
    if (meta.chronicle === false) return false;
    if (meta.chronicle === true) return true;
    const source = String(key || "");
    // Exclude purely mechanical feedback, never exclude a whole content family.
    // Incidents, discoveries, coercion and consequential social decisions all
    // count regardless of which district or update originally authored them.
    return /(?:^|[._:\-])(?:incident|event|clue|discovery|scapegoat|accusation|blackmail|bribe|sabotage|confrontation|ambush|betrayal|robbed|robbery|poisoned|theft|assault|threat|confession|verdict|arrest|quarantine|politics|election|secret|investigation|racket|intrusion|stolen|missing|rumour|intimidate|extortion|coercion)(?:[._:\-]|$)/i.test(source)
        || /(?:charmBought|charmRefused|barCaughtListening)/.test(source);
};

setup.EventLedger.prepareResult = function (source, payload, meta = {}) {
    if (!payload || !payload.key) return payload;
    // No knowledge is published until the player actually sees this result.
    // Another result might replace it during the same action.
    const prepared = Object.assign({}, payload, {
        _eventLedger: { source: String(source), meta: setup.EventLedger.plain(meta, {}) }
    });
    if (setup.ActionResults && typeof setup.ActionResults.note === "function")
        setup.ActionResults.note(prepared, source);
    return prepared;
};

/* Story conversations use the SAME event channel as all other visible
 * outcomes. A provider prepares an account, but the UI publishes it only
 * after inserting the actual answer into the conversation modal. */
setup.EventLedger.prepareConversationResult = function (providerId, npcId, actionId, result) {
    // Harmless refusal/small-talk UI feedback can explicitly decline creation
    // of an extra transient conversation event. Actual eyewitness facts still
    // reach THIS ledger through their existing post-render observer.
    if (!result || typeof result !== "object" || !result.text || result._eventLedgerConversation
        || result.recordConversation === false) return result;
    return Object.assign({}, result, {
        _eventLedgerConversation: {
            providerId: String(providerId || "conversation"),
            npcId: npcId == null ? null : String(npcId),
            actionId: String(actionId || ""),
            // Individual providers may opt in/out explicitly. The default
            // only records genuinely consequential actions in the diary.
            chronicle: result.chronicle === true ? true : result.chronicle === false ? false
                : setup.EventLedger.isNarrativeResult(String(actionId || ""))
        }
    });
};
setup.EventLedger.observeConversationResult = function (result, visibleText) {
    const meta = result && result._eventLedgerConversation;
    if (!meta || meta.observed) return null;
    const text = String(visibleText || "").trim();
    if (!text || String(result.text || "").trim() !== text) return null;
    meta.observed = true;
    const clock = setup.WorldState.clock();
    const id = `conversation:${meta.providerId}:${setup.EventLedger.ensure().nextSerial}`;
    return setup.EventLedger.emit({
        id, transient: true, source: "conversation", family: meta.providerId,
        eventId: `${meta.providerId}:${meta.actionId}`,
        type: "displayedConversationOutcome", outcome: result.outcome || "resolved",
        threadId: meta.npcId ? `npc:${meta.npcId}` : null,
        actorIds: meta.npcId ? [meta.npcId] : [],
        // Speaking in person is known by the interlocutor; nearby NPCs are
        // not automatically witnesses to a private or quiet conversation.
        witnessIds: meta.npcId ? [meta.npcId] : [], knownTo: ["player"],
        truth: { providerId: meta.providerId, actionId: meta.actionId },
        perceptions: { player: { text } },
        player: meta.chronicle ? {
            id, family: meta.providerId, kind: "event",
            title: meta.npcId && setup.NPC && typeof setup.NPC.personById === "function"
                && setup.NPC.personById(meta.npcId)
                ? setup.NPC.displayName(setup.NPC.personById(meta.npcId)) : "Bastion",
            text, day: clock.day, hour: clock.hour, minute: clock.minute
        } : null
    });
};

setup.EventLedger.observeResult = function (result) {
    if (!result || !result._eventLedger || result._eventLedgerObserved) return null;
    result._eventLedgerObserved = true; // lock before callbacks/re-entrant rendering
    return setup.EventLedger.presentResult(result._eventLedger.source, result, result._eventLedger.meta);
};

setup.EventLedger.presentResult = function (source, payload, meta = {}) {
    if (!payload || typeof payload !== "object" || !payload.key) return payload;
    const key = String(payload.key);
    const values = setup.EventLedger.plain(payload.values || payload.params || {}, {});
    const locationId = Number(meta.locationId) || Number(setup.WorldState.locationId()) || 0;
    const narrative = setup.EventLedger.isNarrativeResult(key, meta);
    const message = setup.t(key, values);
    const knownText = !message || message === `[${key}]` ? null : String(message);
    const titleKey = payload.titleKey || meta.titleKey || null;
    const titleValues = payload.titleValues || meta.titleValues || {};
    const title = titleKey ? setup.t(titleKey, titleValues)
        : setup.World && typeof setup.World.locationName === "function"
            ? setup.World.locationName(locationId) : String(source || "Bastion");
    const recordId = `result:${String(source || "district")}:${setup.EventLedger.ensure().nextSerial}`;
    const family = String(meta.family || source || "event");
    setup.EventLedger.emit({
        id: recordId, transient: true, source: "districtResult", family,
        eventId: String(meta.eventId || key), type: "displayedOutcome",
        threadId: meta.threadId || null, locationId,
        outcome: String(meta.outcome || payload.tone || "neutral"),
        actorIds: meta.actorIds || [], witnessIds: meta.witnessIds || [],
        knownTo: ["player"],
        truth: { reportedOutcomeKey: key },
        // Make repeated contextual actions visible to the common register but
        // keep the Chronicle reserved for actual stories and turning points.
        perceptions: { player: { key, values, text: knownText || key } },
        social: setup.SocialAftermath ? setup.SocialAftermath.signalsForDistrict(source, payload, meta) : [],
        player: narrative && knownText ? {
            id: recordId, kind: "event", family, title, text: knownText,
            textKey: key, values, titleKey, locationId
        } : null
    });
    return payload;
};

// Central entry point for world narration. Private result details (e.g. the
// actual murderer) are held separately from what the player saw on screen.
setup.EventLedger.contextResult = function (instance, settings, definition, finished, isVisible = true) {
    const details = settings && settings.details || {};
    const significant = isVisible && setup.Chronicle
        && setup.Chronicle.isSignificantEvent(instance, settings, definition);
    const extra = settings && settings.chronicle && typeof settings.chronicle === "object" ? settings.chronicle : {};
    const cast = details && details.cast && typeof details.cast === "object" ? details.cast : {};
    // For living stories, only the roles the scene engine marks as informed
    // learn of this choice. Other actors may participate without knowing it.
    const story = details.livingStoryId && setup.LivingStories && setup.LivingStories.thread
        ? setup.LivingStories.thread(details.livingStoryId) : null;
    const history = story && Array.isArray(story.history) ? story.history[story.history.length - 1] : null;
    const witnessIds = details.livingStoryId && history && Array.isArray(history.awareRoles)
        ? history.awareRoles.map(role => cast[role]).filter(Boolean)
        : setup.EventLedger.actors(settings && settings.witnessIds !== undefined
            ? settings.witnessIds : instance && instance.actorIds);
    const scene = instance && instance.context || {};
    return setup.EventLedger.emit({
        id: `scene:${String(instance && (instance.instanceId || instance.eventId) || "unknown")}`,
        source: "context", family: String(instance && (instance.family || instance.eventId) || "event"),
        threadId: details.livingStoryId ? `living:${details.livingStoryId}` : `context:${String(instance && instance.eventId || "event")}`,
        eventId: instance && instance.eventId,
        type: "sceneResolution", outcome: settings && settings.outcome || finished && finished.outcome || "resolved",
        actorIds: instance && instance.actorIds,
        witnessIds,
        knownTo: isVisible ? ["player"] : [],
        truth: { details: setup.EventLedger.plain(details), choice: settings && settings.outcome || null },
        locationId: Number(scene.locationId) || setup.WorldState.locationId(),
        social: isVisible && setup.SocialAftermath
            ? setup.SocialAftermath.signalsForContext(instance, settings) : [],
        player: significant ? {
            id: `scene:${String(instance && (instance.instanceId || instance.eventId) || "unknown")}`,
            kind: extra.kind || (details.livingStoryId ? "living" : "event"),
            family: String(instance && (instance.family || instance.eventId) || "event"),
            title: settings.title, text: settings.text,
            titleKey: extra.titleKey, textKey: extra.textKey,
            values: extra.values, genders: extra.genders,
            locationId: Number(scene.locationId) || setup.WorldState.locationId()
        } : null
    });
};

/* Typed consequences for newly authored scenes. Existing systems still own
 * and apply their bespoke gameplay rules; do not reapply those old effects. */
setup.EventLedger.subscribe("consequences", record => {
    record.impacts.forEach(effect => {
        const person = setup.NPCState && setup.NPCState.personById && setup.NPCState.personById(effect.personId);
        if (!person) return;
        if (effect.type === "npcMemory" && setup.NPCMemory) {
            setup.NPCMemory.record(person, { ...(effect.memory || {}), fromEventLedger: true, source: `event:${record.id}` });
        } else if (effect.type === "npcFavorFromNpc" && setup.NPCMemory) {
            setup.NPCMemory.addFavorFromNpc(person, effect.amount, `event:${record.id}`);
        } else if (effect.type === "npcFavorOwed" && setup.NPCMemory) {
            setup.NPCMemory.addFavorOwed(person, effect.amount, `event:${record.id}`);
        } else if (effect.type === "npcLink" && setup.NPCLife) {
            setup.NPCLife.changeLink(effect.personId, effect.targetId, effect.changes || {});
        } else if (effect.type === "npcRelation" && setup.SocialActions) {
            setup.SocialActions.changeRelation(person, effect.changes || {}, { ignoreSocialCaps: true });
        }
    });
});
