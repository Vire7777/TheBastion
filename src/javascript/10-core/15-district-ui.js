"use strict";

/*
 * SOUPIR: The Bastion
 * Shared presentation primitives for district-style interfaces.
 *
 * These helpers deliberately own only the repetitive DOM scaffolding used by
 * many districts. District modules remain responsible for their own content,
 * special classes and gameplay handlers. Keeping the primitives here avoids
 * coupling unrelated districts to CentralSquare merely to create a button,
 * an information row, an action group or a standard result block.
 */
setup.DistrictUI = setup.DistrictUI || {};
/* v0.3.18 — one acknowledged result before any ambient encounter.
 * The result queue contains only display data (never replayable actions).  It
 * belongs to the save so F5 cannot lose a paid wager or skip a pending event. */
setup.ActionResults = setup.ActionResults || {};
setup.ActionResults._transaction = null;
setup.ActionResults._opening = false;
setup.ActionResults.PATHS = Object.freeze([
    ["centralSquare", "lastResult"], ["workshops", "lastResult"],
    ["insectWorks", "lastResult"], ["myceliumWorks", "lastResult"],
    ["communalRestaurant", "lastResult"], ["warehouses", "lastResult"],
    ["infirmaryDistrict", "lastResult"], ["lowerDistrict", "lastResult"],
    ["upperDistrict", "lastResult"], ["upperDistrict", "gaming", "lastResult"],
    ["councilHouse", "lastResult"], ["councilHouse", "politics", "lastResult"],
    ["assemblyHouse", "lastResult"], ["assemblyHouse", "secret", "orders", "fieldResult"],
    ["expeditionYard", "lastResult"],
    ["entranceBarracks", "lastResult"], ["playerHousing", "lastResult"],
    ["housing", "lastResult"], ["drugState", "lastResult"],
    ["councilHouse", "politics", "civic", "lastResultKey"],
    ["councilHouse", "politics", "civicAffairs093", "lastDecision"],
    ["artistStudio117", "lastFeedback"], ["artIncidents141", "lastNote"],
    ["artistCareer107", "lastReport"],
    ["@economy", "inventoryResult"],
    ["@player", "survivalState", "lastConsumptionResult"],
    ["@learning", "lastResult"]
]);
setup.ActionResults._pathValue = function (path) {
    const base = path[0] === "@learning" ? setup.PlayerState.character()?.learning?.[path[1]]
        : path[0] === "@economy" ? setup.Economy.get(path[1], null)
        : path[0] === "@player" ? setup.PlayerState.get(path[1], null)
        : setup.WorldState.get(path[0], null);
    return path.slice(path[0][0] === "@" ? 2 : 1)
        .reduce((node, prop) => node == null ? null : node[prop], base);
};
/* v0.3.20: SugarCube clones the active state when a passage is refreshed.
 * Comparing the previous result object by identity marks every stale result
 * as "new" after that clone. Snapshot its *content* instead. Transient modal
 * markers and ledger metadata are not an action outcome and must not change
 * this signature. New same-text outcomes prepared by EventLedger still enter
 * the transaction through note() on every click. */
setup.ActionResults.resultSignature320 = function (value) {
    if (value == null) return null;
    if (typeof value !== "object") return `${typeof value}:${String(value)}`;
    try {
        return JSON.stringify(value, (key, entry) =>
            key === "_actionModal318" || key === "_eventLedger" ? undefined : entry);
    } catch (_error) {
        // All persisted result data is JSON serializable; never treat an
        // unexpected cyclic value as a new result merely due to cloning.
        return null;
    }
};
setup.ActionResults.snapshot = function () {
    return setup.ActionResults.PATHS.map(path =>
        setup.ActionResults.resultSignature320(setup.ActionResults._pathValue(path)));
};
setup.ActionResults.state = function () {
    const state = setup.WorldState.section("actionResultState318", { serial: 0, queue: [] });
    if (!Array.isArray(state.queue)) state.queue = [];
    // v0.3.21: arriving in a district is not a result of an activity.
    // Remove only the obsolete arrival-only messages persisted by v0.3.19-20.
    // Preserve all actual action outcomes and their acknowledgement order.
    if (!state.arrivalProseMigrated321) {
        state.queue = state.queue.map(entry => {
            if (!entry || !Array.isArray(entry.results)) return entry;
            const results = entry.results.filter(item =>
                !String(item?.source || "").startsWith("Arrival319"));
            return results.length ? { ...entry, results } : null;
        }).filter(Boolean);
        delete state.lastArrivalToken319;
        delete state.lastArrivalText319;
        state.arrivalProseMigrated321 = true;
    }
    return state;
};
setup.ActionResults.hasPending = function () {
    // The in-progress action is a gate only once an actual result exists.
    return Boolean(setup.ActionResults._transaction?.results.length
        || setup.ActionResults._transaction?.followups319?.length)
        || setup.ActionResults.state().queue.length > 0;
};
setup.ActionResults._plain = function (value) {
    try { return JSON.parse(JSON.stringify(value == null ? {} : value)); }
    catch (_error) { return {}; }
};
/* v0.3.22: job names must not be frozen in the language in which the
 * assignment was accepted. Resolve known translation keys at presentation
 * time. Legacy saves stored a translated task/name: recognize these exact
 * trusted dictionary labels, never infer anything from user-supplied prose. */
setup.ActionResults.localizedValues322 = function (key, params) {
    const values = Object.assign({}, params || {});
    if (key !== "underworld.mission.accepted") return values;
    const allowed = ["courier", "water", "pickpocket", "burglary"];
    const storedTask = String(values.task || "");
    let taskKey = allowed.includes(String(values.taskKey || "").split(".").pop())
        && String(values.taskKey || "").startsWith("underworld.mission.")
        ? String(values.taskKey) : null;
    if (!taskKey && storedTask) {
        for (const kind of allowed) {
            const candidate = `underworld.mission.${kind}`;
            if (Object.values(setup.translations).some(dict => dict?.[candidate] === storedTask)) {
                taskKey = candidate;
                break;
            }
        }
    }
    if (taskKey) values.task = setup.t(taskKey);
    const buyer = "underworld.mission.anyBuyer";
    if (values.nameKey === buyer || Object.values(setup.translations).some(dict => dict?.[buyer] === values.name))
        values.name = setup.t(buyer);
    return values;
};
setup.ActionResults.displayText322 = function (item) {
    if (item?.key === "underworld.mission.accepted")
        return setup.t(item.key, setup.ActionResults.localizedValues322(item.key, item.values));
    return item?.text || "";
};
setup.ActionResults.normalize = function (result, source) {
    if (!result || typeof result !== "object" || !result.key) return null;
    const key = String(result.key);
    const values = setup.ActionResults._plain(result.values || result.params || {});
    const text = typeof setup.t === "function"
        ? setup.t(key, setup.ActionResults.localizedValues322(key, values)) : key;
    const title = result.titleKey ? setup.t(result.titleKey, result.titleValues || {}) : "";
    const extras = [];
    if (result.storyDiscoveryKey) extras.push(setup.t(result.storyDiscoveryKey));
    if (result.report && setup.Learning?.reportText) {
        const learned = setup.Learning.reportText(result.report, { hideXp: result.report.source === "book" });
        if (learned) extras.push(learned);
    }
    if (result.injury) extras.push(setup.t("barracks.training.result.injury", { injury: result.injury }));
    const extra = extras.join("\n\n");
    return { key, values, text: String(text), title: String(title), extra: String(extra),
        tone: String(result.tone || "neutral"), source: String(source || "DistrictUI"),
        meta: setup.ActionResults._plain(result._eventLedger?.meta || {}),
        recordLedger: result._actionResultNoLedger318 !== true };
};
setup.ActionResults.note = function (result, source) {
    const transaction = setup.ActionResults._transaction;
    if (!transaction || !result || !result.key) return false;
    const item = setup.ActionResults.normalize(result, source || result._eventLedger?.source);
    if (!item) return false;
    // A provider and the district snapshot may identify the same prepared
    // result under different source spellings. Display it exactly once.
    const identity = `key:${item.key}:${JSON.stringify(item.values)}:${item.tone}`;
    const existing = transaction.results.find(known => known._identity === identity);
    if (existing) {
        if (item.extra && !existing.extra) existing.extra = item.extra;
        if (item.title && !existing.title) existing.title = item.title;
        if (item.meta && Object.keys(item.meta).length && !Object.keys(existing.meta || {}).length)
            existing.meta = item.meta;
        if (item.recordLedger === false) existing.recordLedger = false;
        result._actionModal318 = true;
        return true;
    }
    item._identity = identity;
    transaction.identities.add(identity);
    transaction.results.push(item);
    // Even later same-passage redraws must not leave a duplicate inline label.
    result._actionModal318 = true;
    return true;
};
/* v0.3.46: District setters may announce a preliminary outcome before the
 * wage or injury decorator replaces it. Both belong to the SAME click.
 * Replace only that preliminary prepared entry, never another independent
 * action result, an already queued outcome or an actual story follow-up. */
setup.ActionResults.replacePrepared = function (previous, revised) {
    if (!previous || !revised || !previous.key || !revised.key) return false;
    if (previous._eventLedger && !revised._eventLedger)
        revised._eventLedger = setup.ActionResults._plain(previous._eventLedger);
    const transaction = setup.ActionResults._transaction;
    if (!transaction) return false;
    const source = previous._eventLedger?.source || revised._eventLedger?.source || "DistrictUI";
    const older = setup.ActionResults.normalize(previous, source);
    const newer = setup.ActionResults.normalize(revised, source);
    if (!older || !newer) return false;
    const oldIdentity = `key:${older.key}:${JSON.stringify(older.values)}:${older.tone}`;
    const index = transaction.results.findIndex(item => item._identity === oldIdentity);
    if (index < 0) return false;
    const newIdentity = `key:${newer.key}:${JSON.stringify(newer.values)}:${newer.tone}`;
    const duplicate = transaction.results.findIndex((item, i) => i !== index && item._identity === newIdentity);
    if (duplicate >= 0) {
        transaction.results.splice(index, 1);
    } else {
        newer._identity = newIdentity;
        transaction.results[index] = newer;
    }
    transaction.identities.delete(oldIdentity);
    transaction.identities.add(newIdentity);
    revised._actionModal318 = true;
    return true;
};
setup.ActionResults.noteText = function (text, source, result) {
    const transaction = setup.ActionResults._transaction;
    if (!transaction || !text) return false;
    const identity = `text:${source}:${text}`;
    if (transaction.identities.has(identity)) return true;
    transaction.identities.add(identity);
    const metadata = result?.eventId && result?.sellerId && result?.kind
        ? { testimony: { eventId: result.eventId, sellerId: result.sellerId, kind: result.kind } }
        : {};
    transaction.results.push({ key: null, values: {}, text: String(text), title: "",
        extra: "", tone: "neutral", source: String(source || "DistrictUI"), meta: metadata });
    if (result && typeof result === "object") result._actionModal318 = true;
    return true;
};
setup.ActionResults.captureChanged = function () {
    const transaction = setup.ActionResults._transaction;
    if (!transaction) return;
    setup.ActionResults.PATHS.forEach((path, index) => {
        const current = setup.ActionResults._pathValue(path);
        if (!current || setup.ActionResults.resultSignature320(current) === transaction.before[index]) return;
        // Something that happened elsewhere while time passed (a Council vote
        // during the player's sleep) is not the outcome of this click.
        if (typeof current === "object" && current.background === true) return;
        if (typeof current === "string" && path[path.length - 1] === "lastResultKey") {
            const civic = setup.WorldState.get("councilHouse", null)?.politics?.civic;
            setup.ActionResults.note({ key: current, values: civic?.lastResultParams || {},
                _actionResultNoLedger318: true }, "CouncilHouse");
        } else if (path[path.length - 1] === "lastReport" && current?.kind) {
            const artist = setup.ArtCareer;
            const person = setup.NPC?.personById?.(current.sellerId) || artist?.reseller?.();
            if (artist?.reportText) setup.ActionResults.noteText(artist.reportText(current, person), "Art107", current);
        } else if (typeof current === "object") {
            if (path[0] === "@economy" || path[0] === "@player") current._actionResultNoLedger318 = true;
            // These special panes used to render text without publishing a
            // new ledger record. Keep the change presentational only.
            if (["lastNote", "lastFeedback", "lastDecision", "fieldResult"].includes(path[path.length - 1]))
                current._actionResultNoLedger318 = true;
            setup.ActionResults.note(current, path[0]);
        }
    });
};
/* v0.3.21: entry descriptions belong to the passage, as originally.
 * Navigation alone does NOT queue a modal, even when a map button was clicked.
 * An actual Explore/Inspect/Observe action still uses the result transaction
 * and its dedicated acknowledgement window. */
/* The shared district button factory covers most actions, but inventory,
 * equipment and several legacy panels still create native buttons. Give those
 * clicks the same before/after transaction, without capturing ordinary links,
 * modal close buttons or already-wrapped .central-action controls. */
setup.ActionResults._nativeClick319 = null;
if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("click", event => {
        const button = event.target?.closest?.("button");
        if (!button || button.disabled || button.matches(".central-action, .soupir-modal-close")
            || button.closest(".action-result-318, .context-event-modal, .backup-recovery-modal")) return;
        const transaction = setup.ActionResults.begin(button.textContent);
        if (!transaction) return;
        setup.ActionResults._nativeClick319 = { event, transaction };
        if (typeof setTimeout === "function") setTimeout(() => {
            if (setup.ActionResults._transaction === transaction) {
                setup.ActionResults._nativeClick319 = null;
                setup.ActionResults.end(transaction);
            }
        }, 0);
    }, true);
    document.addEventListener("click", event => {
        const ongoing = setup.ActionResults._nativeClick319;
        if (!ongoing || ongoing.event !== event) return;
        setup.ActionResults._nativeClick319 = null;
        setup.ActionResults.end(ongoing.transaction);
    });
}
setup.ActionResults.begin = function (label) {
    if (setup.ActionResults._transaction || typeof document === "undefined"
        || document.querySelector(".context-event-modal, .backup-recovery-modal")) return null;
    const transaction = { label: String(label || ""), results: [], identities: new Set(),
        before: setup.ActionResults.snapshot() };
    setup.ActionResults._transaction = transaction;
    return transaction;
};
setup.ActionResults.end = function (transaction) {
    if (!transaction || setup.ActionResults._transaction !== transaction) return false;
    setup.ActionResults.captureChanged();
    setup.ActionResults._transaction = null;
    if (!transaction.results.length && !transaction.followups319?.length) return false;
    const state = setup.ActionResults.state();
    if (transaction.results.length) state.queue.push({ id: ++state.serial,
        results: transaction.results, acknowledged: false });
    (transaction.followups319 || []).forEach(item => {
        item.id = ++state.serial;
        state.queue.push(item);
    });
    // Never discard an unacknowledged outcome, even if scripted actions queue
    // multiple results during a single passage change.
    setup.ActionResults.showNext();
    return true;
};
setup.ActionResults.shouldHideInline = function (result) {
    return Boolean(result && result._actionModal318);
};
/* The player has read these results: record them once in the ledger. */
setup.ActionResults.observe = function (results) {
    results.forEach(item => {
        if (item.key && item.recordLedger !== false && setup.EventLedger) {
            const prepared = setup.EventLedger.prepareResult(item.source, {
                key: item.key, values: item.values, tone: item.tone
            }, item.meta);
            setup.EventLedger.observeResult(prepared);
        }
        // Dealer testimony was historically learned only if its report
        // node was actually shown. Moving the node into this modal must
        // not silently erase that player knowledge.
        const testimony = item.meta?.testimony;
        if (testimony && setup.EventLedger?.findRecord?.(testimony.eventId)) {
            setup.EventLedger.teach(testimony.eventId, "player", {
                key: `art107.dealer.report.${testimony.kind}`,
                evidenceKind: "testimony", sourceId: testimony.sellerId,
                firsthand: true, level: 2, reliability: "personalAccount"
            });
        }
    });
};
setup.ActionResults.renderEntries = function (container, results) {
    results.forEach(item => {
        const block = document.createElement("div");
        block.className = `action-result-318-entry is-${item.tone}`;
        if (item.title) {
            const heading = document.createElement("strong");
            heading.textContent = item.title;
            block.appendChild(heading);
        }
        const paragraph = document.createElement("p");
        paragraph.textContent = setup.ActionResults.displayText322(item);
        block.appendChild(paragraph);
        if (item.extra) {
            const note = document.createElement("p");
            note.className = "story-discovery-note";
            note.textContent = item.extra;
            block.appendChild(note);
        }
        container.appendChild(block);
    });
};
/* Withdraw the results of the click in progress so that the caller shows them
 * itself (an open shop) instead of the separate result window. */
setup.ActionResults.takeInline = function () {
    const transaction = setup.ActionResults._transaction;
    if (!transaction) return [];
    setup.ActionResults.captureChanged();
    const results = transaction.results.splice(0);
    transaction.identities.clear();
    // What was just taken must not be captured again when the click ends.
    transaction.before = setup.ActionResults.snapshot();
    // Preparing a ledger record announces it to the click in progress: pause
    // that click, or the result would come back in the separate window.
    setup.ActionResults._transaction = null;
    try { setup.ActionResults.observe(results); }
    finally { setup.ActionResults._transaction = transaction; }
    return results;
};
setup.ActionResults.showNext = function () {
    if (setup.ActionResults._opening || typeof document === "undefined"
        || !document.body || !setup.GameModal) return false;
    const next = setup.ActionResults.state().queue[0];
    if (!next || document.querySelector(".action-result-318")) return false;
    if (document.querySelector(".context-event-modal, .backup-recovery-modal")) return false;
    // The guard entrance examination is a multi-step interactive action.
    // Keep queued results until it is explicitly completed or abandoned.
    if (String(setup.GameModal._modalKind || "").startsWith("barracks-recruitment-")) return false;
    setup.ActionResults._opening = true;
    try {
        // Snapshot every text now: no later navigation, expulsion or save/load
        // may change the bet result the player is about to acknowledge.
        const opened = setup.GameModal.open(next.heading || setup.t("action318.title"), content => {
            setup.ActionResults.renderEntries(content, next.results);
        }, "action-result-318", () => setup.ActionResults.acknowledge(next.id),
        { persistOnOpen: true });
        if (opened === false) return false;
        if (!next.observed) {
            next.observed = true;
            setup.ActionResults.observe(next.results);
        }
    } finally { setup.ActionResults._opening = false; }
    return true;
};
setup.ActionResults.acknowledge = function (id) {
    const state = setup.ActionResults.state();
    if (state.queue[0]?.id !== id) return false;
    // Clear the redundant district presentation of this *exact* displayed
    // outcome. A more recent action's different result must not be erased.
    const lower = setup.WorldState.get("lowerDistrict", null);
    const current = lower?.lastResult;
    if (current && state.queue[0].results.some(item => item.key === current.key
        && item.tone === String(current.tone || "neutral")
        && Object.entries(current.values || {}).every(([key, value]) =>
            JSON.stringify(item.values?.[key]) === JSON.stringify(value)))) {
        lower.lastResult = null;
    }
    state.queue.shift();
    // Acknowledge before trying the next event: an action must not reroll.
    if (state.queue.length) {
        if (typeof setTimeout === "function") setTimeout(() => setup.ActionResults.showNext(), 0);
    } else if (setup.ContextEvents && typeof setup.ContextEvents.flushDeferred247 === "function") {
        setup.ContextEvents.flushDeferred247();
    }
    return true;
};
for (const [lang, strings] of Object.entries({
    en: { "action318.title": "Action result" }
})) Object.assign(setup.translations[lang], strings);
if (typeof $ === "function" && typeof document !== "undefined") {
    // Queued display data survives F5. It is reopened before any deferred
    // ambient event is allowed to appear.
    $(document).on(":passagedisplay.action318", () => {
        if (setup.ActionResults.hasPending() && !setup.ActionResults._transaction)
            setup.ActionResults.showNext();
    });
}

setup.DistrictUI._timedActionUntil248 = 0;
setup.DistrictUI._reasonSerial135 = 0;
setup.DistrictUI.TIMED_ACTION_GUARD248 = 650;
setup.DistrictUI.actionClock248 = function () {
    return setup.WorldState && typeof setup.WorldState.absoluteMinute === "function"
        ? Number(setup.WorldState.absoluteMinute()) : null;
};

/* v0.3.75: cosmetic icon assignment; labels and action callbacks stay unchanged.
 * Classification uses registered translation keys, not English word matching.
 * Unrecognised/dynamic labels receive a neutral arrow. No saved state is read. */
setup.DistrictUI.refitSpecificIcons377 = Object.freeze({
    "boss035.talkaction": "chat",
    "boss035.reportaction": "clipboard",
    "boss323.standing.audience": "person",
    "underworld.meeting.promote": "rank",
    "underworld.meeting.cancel": "arrow",
    "underworld.mission.courier": "box",
    "underworld.mission.water": "cup",
    "underworld.mission.pickpocket": "coins",
    "underworld.mission.burglary": "lock",
    "underworld080.pledge.business": "handshake",
    "underworld080.pledge.street": "handshake",
    "underworld080.pledge.none": "people",
    "upper.gaming.game.ashbones.name": "dice",
    "upper.gaming.game.ledgercards.name": "cards",
    "upper.gaming.group.lounge": "cup",
    "upper.gaming.action.drink": "cup",
    "upper.gaming.bet": "coins",
    "underworld075.roulettetitle": "roulette",
    "underworld075.roulettebet": "roulette",
    "underworld074.hometitle": "flag",
    "underworld074.homeenter": "chat",
    "assembly.group.clergy": "people",
    "assembly.group.service": "circle",
    "assembly.group.closed": "lock",
    "assembly.group.corridors": "search",
    "assembly.cell.group": "root",
    "assembly.cell.action.litany": "root",
    "assembly.cell.action.serve": "handshake",
    "assembly.cell.action.study": "book",
    "assembly.cell.action.initiation": "root",
    "assembly.fanatic.order.group": "clipboard",
    "assembly.fanatic.order.accept": "clipboard",
    "assembly.fanatic.order.decline": "arrow",
    "assembly.fanatic.order.report": "clipboard",
    "assembly.fanatic.order.abandon": "warning",
    "assembly.fanatic.order.request": "clipboard",
    "assembly.secret.search": "search",
    "assembly.secret.inspect": "eye",
    "assembly.secret.enter": "arrow",
    "assembly.secret.closed": "lock",
    "lower.venue.talkowner": "chat",
    "lower.bar.buy": "cup",
    "lower.bar.buybottle": "bottle",
    "lower.bar.cigarette.smoke": "smoke",
    "lower.bar.cigarette.takeaway": "box",
    "lower.bar.listen": "eye",
    "lower.bar.round": "cup",
    "lower.restaurant.eat": "food",
    "lower.restaurant.observe": "eye",
    "lower.restaurant.question": "chat",
    "lower.restaurant.work": "work",
    "lower.lender.sell": "coins",
    "lower.healer.pay": "cross",
    "lower.junk.buy": "coins",
    "housing.materials.buy": "coins",
    "central.market.buy": "coins",
    "central.market.sell": "coins",
    "workshops.application.accept": "work",
    "workshops.application.cancel": "arrow",
    "underworld074.choice.inspect": "search",
    "underworld074.choice.warn": "warning",
    "underworld074.choice.expel": "arrow",
    "underworld074.choice.acceptbribe": "coins",
    "underworld074.choice.help": "heart",
    "underworld074.choice.refuse": "lock",
    "underworld074.choice.collect": "coins",
    "underworld074.choice.apologize": "chat",
    "underworld074.choice.compensate": "coins",
    "underworld074.choice.intimidate": "warning",
    "underworld074.choice.audit": "clipboard",
    "underworld074.choice.ignore": "arrow",
    "underworld074.choice.accuse": "warning"
});
setup.DistrictUI.refitIconForKey375 = function (key) {
    const k = String(key || "").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(setup.DistrictUI.refitSpecificIcons377, k)) return setup.DistrictUI.refitSpecificIcons377[k];
    const rules = [
        [/smalljobs|jobboard|workboard|orders\.pending|notes|clues|report|register|records|gazette/, "clipboard"],
        [/applyforge|anvil|metalwork|furnace|forge/, "anvil"],
        [/collectorders|collect|warehouse|cargo|stock|deliver|storage/, "box"],
        [/material|supplyshop|scrapmetal/, "materials"],
        [/salvage|scavenge|rummage|recycl/, "recycle"],
        [/search|browse|investigat|discover|inspect/, "search"],
        [/observe|watch|incident|rumour|listen|surveillance/, "eye"],
        [/illegal|secret|underworld|haggle|negotiat|trade|deal|agreement/, "handshake"],
        [/services|repair|maintenance|commission|mechanic/, "gear"],
        [/events|operations|production|sectors|industry/, "factory"],
        [/work|career|apply|employment|shift|job|promotion|resign/, "work"],
        [/medicine|medical|health|heal|care|infirmary|treat/, "cross"],
        [/rest|sleep|lodging|housing|home|room/, "home"],
        [/market|stall|shop|purchase|buy|sell/, "market"],
        [/token|price|debt|pay|loan|rent|wage|reward/, "coins"],
        [/dice|gambl|games|bet|twentyone/, "dice"],
        [/restaurant|meal|food|cook|ration|eat/, "food"],
        [/drink|bar|alcohol/, "cup"],
        [/insect|pit/, "bug"], [/mycelium|harvest/, "leaf"],
        [/expedition|depart|route|recon|travel|map|return/, "compass"],
        [/guard|barracks|permit|security|patrol|train/, "shield"],
        [/council|vote|politic|assembly|petition/, "council"],
        [/conversation|talk|ask|discuss|social|people|hierarchy|team/, "people"],
        [/book|read|library|learn/, "book"], [/art|craft|write/, "pen"],
        [/wait|time|schedule/, "hourglass"], [/leave|exit|back|close/, "arrow"]
    ];
    const match = rules.find(rule => rule[0].test(k));
    return match ? match[1] : "arrow";
};
setup.DistrictUI.refitIconForLabel375 = function (label) {
    const language = setup.getLanguage();
    const dictionary = setup.translations[language] || setup.translations.en || {};
    let cache = setup.DistrictUI._refitIconCache375;
    const revision = setup.LanguagePacks ? setup.LanguagePacks.revision : 0;
    if (!cache || cache.language !== language || cache.dictionary !== dictionary || cache.revision !== revision) {
        cache = { language, dictionary, revision, exact: new Map(), templates: [] };
        for (const [key, value] of Object.entries(dictionary)) {
            if (typeof value !== "string" || (!Object.prototype.hasOwnProperty.call(setup.DistrictUI.refitSpecificIcons377, key.toLowerCase()) && !/(\.action\.|\.job\.accept$|\.application\.|\.scavenge\.search$|\.materials\.shop\.|\.service\.buy$|\.order\.place$)/.test(key))) continue;
            const icon = setup.DistrictUI.refitIconForKey375(key);
            if (icon === "arrow") continue;
            const parts = value.split(/(\{[a-zA-Z0-9_]+\})/);
            if (parts.length === 1) cache.exact.set(value, icon);
            else if (parts.filter(part => !/^\{[a-zA-Z0-9_]+\}$/.test(part)).join("").trim().length >= 5) {
                const pattern = parts.map(part => /^\{[a-zA-Z0-9_]+\}$/.test(part) ? ".+?" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("");
                cache.templates.push([new RegExp(`^${pattern}$`), icon]);
            }
        }
        setup.DistrictUI._refitIconCache375 = cache;
    }
    const text = String(label == null ? "" : label);
    if (cache.exact.has(text)) return cache.exact.get(text);
    const found = cache.templates.find(entry => entry[0].test(text));
    return found ? found[1] : "arrow";
};

setup.DistrictUI.addButton = function (container, label, handler, options) {
    if (!container) return null;
    const settings = options || {};
    const classes = ["central-action"];
    if (settings.className) classes.push(settings.className);
    if (settings.dangerous) classes.push("is-dangerous");
    if (settings.highlight) classes.push("is-highlighted");

    const button = document.createElement("button");
    button.type = "button";
    button.className = classes.join(" ").trim();
    button.textContent = String(label == null ? "" : label);
    button.setAttribute("data-ui-icon", settings.icon || setup.DistrictUI.refitIconForLabel375(label));
    button.disabled = Boolean(settings.disabled);
    if (settings.title) button.title = String(settings.title);
    if (!button.disabled && typeof handler === "function") {
        button.addEventListener("click", event => {
            // The same real click must never spend time again after the district
            // rerenders underneath it. Ordinary +/- and informational controls
            // remain usable; only a completed timed action starts this latch.
            if (button.disabled || Date.now() < setup.DistrictUI._timedActionUntil248) return false;
            const before = setup.DistrictUI.actionClock248();
            const passage = typeof State !== "undefined" ? State.passage : null;
            const transaction = setup.ActionResults.begin(label);
            let answer;
            try { answer = handler(event); }
            finally { setup.ActionResults.end(transaction); }
            const after = setup.DistrictUI.actionClock248();
            if ((before !== null && after !== null && after > before)
                || (passage && typeof State !== "undefined" && State.passage !== passage)) {
                setup.DistrictUI._timedActionUntil248 = Date.now() + setup.DistrictUI.TIMED_ACTION_GUARD248;
                button.disabled = true;
                if (setup.GameModal && typeof setup.GameModal.guardTransition === "function")
                    setup.GameModal.guardTransition(setup.DistrictUI.TIMED_ACTION_GUARD248);
            }
            return answer;
        });
    }
    container.appendChild(button);
    // A native title tooltip is invisible on touch screens. Make the reason
    // readable whenever the caller provides one, and link it to the control.
    if (button.disabled && (settings.disabledReason || settings.title)) {
        const explanation = document.createElement("small");
        explanation.className = "action-disabled-reason";
        explanation.textContent = String(settings.disabledReason || settings.title);
        const nextId = `disabled-reason-${++setup.DistrictUI._reasonSerial135}`;
        explanation.id = nextId;
        button.setAttribute("aria-describedby", nextId);
        container.appendChild(explanation);
    }
    return button;
};

/* A shop stays open after a trade: redraw it at the same scroll position with
 * the outcome at the top, so the player can go on buying. */
setup.DistrictUI.keepShopOpen = function (open) {
    const results = setup.ActionResults.takeInline();
    const scroller = () => document.querySelector(".soupir-modal-content");
    const position = Number(scroller()?.scrollTop) || 0;
    open();
    const content = scroller();
    if (!content) return;
    if (results.length) {
        const notice = document.createElement("div");
        notice.className = "shop-notice";
        notice.setAttribute("role", "status");
        setup.ActionResults.renderEntries(notice, results);
        content.insertBefore(notice, content.firstChild);
    }
    content.scrollTop = position;
};

/* "- 3 +" selector. Returns an object whose count is read when buying. The
 * steps are pure display: they spend no time and do not commit the save. */
setup.DistrictUI.addQuantity = function (container, max, onChange) {
    const limit = Math.max(1, Math.floor(Number(max) || 1));
    const selection = { count: 1 };
    if (limit < 2) return selection;
    const group = document.createElement("div");
    group.className = "shop-quantity";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", setup.t("ui.shop.quantity"));
    const step = (label, name, delta) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "shop-quantity-step";
        button.textContent = label;
        button.setAttribute("aria-label", setup.t(name));
        button.setAttribute("data-pilot-ui-only", "true");
        button.addEventListener("click", () => {
            selection.count = Math.max(1, Math.min(limit, selection.count + delta));
            update();
            onChange(selection.count);
        });
        return button;
    };
    const less = step("\u2212", "ui.shop.less", -1);
    const more = step("+", "ui.shop.more", 1);
    const value = document.createElement("output");
    value.className = "shop-quantity-value";
    const update = () => {
        value.textContent = String(selection.count);
        less.disabled = selection.count <= 1;
        more.disabled = selection.count >= limit;
    };
    update();
    group.append(less, value, more);
    container.appendChild(group);
    return selection;
};

setup.DistrictUI.addInfoRow = function (container, label, value, options) {
    if (!container) return null;
    const settings = options || {};
    const row = document.createElement("div");
    row.className = `central-info-row ${settings.className || ""}`.trim();

    const term = document.createElement("span");
    term.className = "central-info-label";
    term.textContent = String(label == null ? "" : label);

    const detail = document.createElement("strong");
    detail.textContent = String(value == null ? "" : value);

    row.append(term, detail);
    container.appendChild(row);
    return row;
};

setup.DistrictUI.renderGroup = function (container, titleKey, descriptionKey, options) {
    if (!container) return { section: null, actions: null };
    const settings = options || {};
    const group = document.createElement("section");
    group.className = `district-actions central-action-group ${settings.className || ""}`.trim();
    group.setAttribute("data-ui-icon", settings.icon || setup.DistrictUI.refitIconForKey375(titleKey));

    const title = document.createElement("h2");
    title.textContent = settings.literalTitle ? String(titleKey || "") : setup.t(titleKey);
    group.appendChild(title);

    if (descriptionKey) {
        const description = document.createElement("p");
        description.textContent = settings.literalDescription ? String(descriptionKey) : setup.t(descriptionKey);
        group.appendChild(description);
    }

    const actions = document.createElement("div");
    actions.className = `central-action-list ${settings.actionsClassName || ""}`.trim();
    group.appendChild(actions);
    container.appendChild(group);
    return { section: group, actions };
};

setup.DistrictUI.renderActionGroup = function (container, titleKey, descriptionKey, options) {
    return setup.DistrictUI.renderGroup(container, titleKey, descriptionKey, options).actions;
};

/* Read-only lists preserve the normal modal lifecycle and never advance time. */
setup.DistrictUI.openPublicList376 = function (title, entries, emptyText) {
    return setup.GameModal.open(title, content => {
        const list = document.createElement("div");
        list.className = "public-list-376";
        for (const text of entries) {
            const row = document.createElement("p");
            row.className = "public-list-row-376";
            row.textContent = text;
            list.appendChild(row);
        }
        if (!entries.length) {
            const empty = document.createElement("p");
            empty.className = "modal-empty";
            empty.textContent = emptyText || "";
            list.appendChild(empty);
        }
        content.appendChild(list);
    }, "public-list-modal-376", null, { readOnly: true });
};

setup.DistrictUI.renderResult = function (container, state, options) {
    if (!container || !state || !state.lastResult) return null;
    const settings = options || {};
    if (!state.lastResult._eventLedger) {
        state.lastResult = setup.EventLedger.prepareResult(
            settings.eventSource || "DistrictUI", state.lastResult, settings.eventMetadata || {}
        );
    }
    const resultData = state.lastResult;
    if (setup.ActionResults.shouldHideInline(resultData)) return null;
    const result = document.createElement("div");
    const tone = resultData.tone || "neutral";
    result.className = `district-result central-result is-${tone} ${settings.className || ""}`.trim();
    result.textContent = setup.t(resultData.key, resultData.values || {});
    container.appendChild(result);
    if (resultData.storyDiscoveryKey) {
        const foundNote = document.createElement("p");
        foundNote.className = "district-result story-discovery-note";
        foundNote.textContent = setup.t(resultData.storyDiscoveryKey);
        container.appendChild(foundNote);
    }
    setup.EventLedger.observeResult(resultData);
    return result;
};

/* v0.2.139: feedback is local to the *visit*, not a permanent part of the
 * location. Keep event-ledger records and actual state (incidents, tasks,
 * reputations, inventory) untouched. A same-passage gameplay refresh retains
 * the result; leaving that passage clears only its presentation. */
setup.DistrictUI.clearPassageFeedback139 = function (passage) {
    const id = String(passage || "");
    const sectionByPassage = {
        BastionCommunalRestaurant: "communalRestaurant",
        BastionWarehouses: "warehouses",
        BastionWorkshopsForge: "workshops",
        BastionMyceliumWorks: "myceliumWorks",
        BastionInsectWorks: "insectWorks",
        BastionCentralSquare: "centralSquare",
        BastionLowerDistrict: "lowerDistrict",
        BastionLowerBar: "lowerDistrict",
        BastionLowerRestaurant: "lowerDistrict",
        BastionLowerArtStudio: "lowerDistrict",
        BastionLowerLender: "lowerDistrict",
        BastionLowerHealer: "lowerDistrict",
        BastionLowerJunkRoom: "lowerDistrict",
        BastionLowerMaterialDealer: "lowerDistrict",
        BastionUpperDistrict: "upperDistrict",
        BastionCouncilHouse: "councilHouse",
        BastionAssemblyHouse: "assemblyHouse",
        BastionExpeditionYard: "expeditionYard",
        BastionEntranceDistrict: "entranceBarracks",
        BastionInfirmaryArrival: "infirmaryDistrict",
        BastionHome: "playerHousing"
    };
    // Preserve the result before a transition clears visit-only feedback.
    // This can occur when the casino closes between placing and resolving a bet.
    if (setup.ActionResults._transaction) setup.ActionResults.captureChanged();
    const sectionId = sectionByPassage[id];
    const state = sectionId ? setup.WorldState.get(sectionId, null) : null;
    if (state && typeof state === "object") state.lastResult = null;
    // A few districts keep distinct, purely presentational result fields.
    // Never erase their real votes, incidents, balances, or history.
    if (id === "BastionUpperDistrict" && state?.gaming) state.gaming.lastResult = null;
    if (id === "BastionCouncilHouse" && state?.politics) {
        state.politics.lastResult = null;
        if (state.politics.civic) {
            state.politics.civic.lastResultKey = null;
            state.politics.civic.lastResultParams = {};
        }
    }
    if (id === "BastionCentralSquare") {
        const career = setup.WorldState.get("artistCareer107", null);
        if (career && typeof career === "object") career.lastReport = null;
    }
    if (id === "BastionLowerArtStudio") {
        const studio = setup.WorldState.get("artistStudio117", null);
        if (studio && typeof studio === "object") studio.lastFeedback = null;
        const investigations = setup.WorldState.get("artIncidents141",null);
        if (investigations && typeof investigations === "object") investigations.lastNote = null;
    }
    const art = setup.WorldState.get("artSalvage123", null);
    if (art && art.last && setup.ArtSites?.SITES) {
        for (const def of Object.values(setup.ArtSites.SITES)) {
            if (def.passage === id && art.last.site &&
                setup.ArtSites.SITES[art.last.site]?.passage === id) {
                art.last = null;
                break;
            }
        }
    }
};

setup.DistrictUI._visiblePassage139 = null;
if (typeof $ === "function" && typeof document !== "undefined") {
    $(document).on(":passagestart.feedback139", function (event) {
        const upcoming = String(event?.passage?.title || State?.passage || "");
        const previous = setup.DistrictUI._visiblePassage139;
        if (previous && upcoming && previous !== upcoming)
            setup.DistrictUI.clearPassageFeedback139(previous);
    });
    $(document).on(":passagedisplay.feedback139", function (event) {
        setup.DistrictUI._visiblePassage139 = String(event?.passage?.title || State?.passage || "");
    });
}
