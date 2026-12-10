"use strict";

/* Social consequences of events already handled by the shared EventLedger.
 * NPCs only react to an authored signal attached to a fact they actually
 * know. A scene's hidden truth is never turned into universal NPC knowledge.
 * The first consequences are written for older stories, not a privileged
 * 'Living Stories' family. Other stories may supply `social` on emit(). */
setup.SocialAftermath = setup.SocialAftermath || {};
setup.SocialAftermath.VERSION = 1;
setup.SocialAftermath.LIMIT = 12;
setup.SocialAftermath.MIN_DELAY_DAYS = 2;
setup.SocialAftermath.KINDS = Object.freeze(["gratitude", "grudge", "leverage", "respect"]);

setup.SocialAftermath.signal = function (personId, kind, scene) {
    return personId ? { personId: String(personId), kind, scene } : null;
};

/* Intentionally authored outcome mappings. Do not infer guilt, witnesses or
 * morality from arbitrary translated prose, tone or the word 'success'. */
setup.SocialAftermath.CONTEXT_RULES = Object.freeze({
    story_missing_crate: {
        inspect_success: [[0, "grudge", "missing"]],
        threaten_success: [[0, "grudge", "missing"]],
        threaten_failure: [[0, "grudge", "missing"]],
        deny_success: [[0, "respect", "missing"]]
    },
    story_soup_floor: {
        ate: [[0, "leverage", "soup"]],
        hit_success: [[0, "grudge", "soup"]],
        hit_failure: [[0, "grudge", "soup"]],
        replacement: [[0, "respect", "soup"]],
        witness_success: [[1, "respect", "soup"]]
    },
    story_not_even_there: {
        thanked: [[1, "gratitude", "accusation"]],
        asked: [[1, "gratitude", "accusation"]],
        confront_success: [[0, "grudge", "accusation"], [1, "respect", "accusation"]],
        confront_failure: [[0, "grudge", "accusation"]]
    },
    story_bag_emptied: {
        protest_success: [[0, "respect", "guard"]],
        protest_failure: [[0, "grudge", "guard"]],
        hide_failure: [[0, "grudge", "guard"]]
    },
    story_clear_water: {
        reported: [[0, "grudge", "mycelium"]],
        tried: [[0, "gratitude", "mycelium"]],
        source_success: [[0, "respect", "mycelium"]]
    },
    story_newcomer_price: {
        exposed: [[0, "grudge", "market"]],
        haggle_success: [[0, "respect", "market"]],
        paid: [[0, "leverage", "market"]]
    },
    story_three_tokens: {
        exposed: [[0, "grudge", "racket"]],
        threat_success: [[0, "respect", "racket"]],
        threat_failure: [[0, "grudge", "racket"]],
        bluff_success: [[0, "respect", "racket"]],
        paid: [[0, "leverage", "racket"]]
    },
    story_foreman_favor: {
        reported: [[0, "grudge", "foreman"]],
        report_failed: [[0, "grudge", "foreman"]],
        accepted: [[0, "leverage", "foreman"]],
        negotiated: [[0, "leverage", "foreman"]]
    },
    story_verrier_object: {
        help_kept: [[0, "gratitude", "infirmary"]]
    },
    arc_small_debt_shark: {
        fight_win: [[0, "grudge", "shark"]],
        fight_loss: [[0, "grudge", "shark"]],
        paid: [[0, "leverage", "shark"]]
    },
    arc_locker47: {
        reported: [[0, "grudge", "locker"]],
        help_success: [[0, "leverage", "locker"]],
        cut_success: [[0, "leverage", "locker"]],
        silent: [[0, "respect", "locker"]]
    },
    arc_locker47_market: {
        blackmail_success: [[0, "grudge", "locker"]],
        blackmail_failure: [[0, "grudge", "locker"]],
        denounced: [[0, "grudge", "locker"]]
    },
    arc_locker47_owner: {
        name_success: [[0, "gratitude", "locker"]],
        threaten_failure: [[0, "grudge", "locker"]]
    },
    arc_small_debt: {
        lent: [[0, "gratitude", "debt"]],
        less: [[0, "gratitude", "debt"]],
        interest_lent: [[0, "leverage", "debt"]]
    },
    arc_small_debt_repay: {
        full_success: [[0, "grudge", "debt"]],
        full_failure: [[0, "grudge", "debt"]]
    },
    everyday_debt_argument: {
        side: [[0, "gratitude", "quarrel"], [1, "grudge", "quarrel"]],
        caught: [[0, "grudge", "quarrel"], [1, "grudge", "quarrel"]],
        truth: [[0, "respect", "quarrel"], [1, "respect", "quarrel"]],
        reconstructed: [[0, "gratitude", "quarrel"], [1, "gratitude", "quarrel"]]
    }
});
setup.SocialAftermath.signalsForContext = function (instance, settings) {
    const id = String(instance && instance.eventId || "");
    const outcome = String(settings && settings.outcome || "");
    const choices = setup.SocialAftermath.CONTEXT_RULES[id];
    const actors = Array.isArray(instance && instance.actorIds) ? instance.actorIds : [];
    const configured = choices && choices[outcome] || [];
    const direct = configured.map(([index, kind, scene]) => setup.SocialAftermath.signal(actors[index], kind, scene)).filter(Boolean);
    // A scenario may also author precise signals for its own witnesses.
    const extra = settings && settings.details && settings.details.socialSignals;
    return direct.concat(Array.isArray(extra) ? extra : []);
};
setup.SocialAftermath.signalsForDistrict = function (source, payload, meta) {
    // First legacy work incident wired in addition to contextual arcs. The
    // actual witness ID is carried by the district's actor selection.
    const key = String(payload && payload.key || "");
    if (String(source) !== "Workshops" || !/^workshops\.result\.incident\.injuredWorker\.(treat|call)\.success$/.test(key)) return [];
    const witnessId = meta && Array.isArray(meta.witnessIds) && meta.witnessIds[0];
    const entry = setup.SocialAftermath.signal(witnessId, "gratitude", "workshop");
    return entry ? [entry] : [];
};

setup.SocialAftermath.entries = function (person) {
    if (!person || typeof person !== "object") return [];
    if (!Array.isArray(person.socialAftermath)) person.socialAftermath = [];
    return person.socialAftermath;
};
setup.SocialAftermath.learn = function (record, audience) {
    if (!record || !Array.isArray(record.social) || !record.social.length || !String(audience || "").startsWith("npc:")) return 0;
    const who = String(audience).slice(4);
    const person = setup.NPC && setup.NPC.personById && setup.NPC.personById(who);
    if (!person || !person.alive || Number(person.age) < 18 || !record.knownTo.includes(audience)) return 0;
    let added = 0;
    record.social.forEach((signal, index) => {
        if (String(signal.personId) !== who || !setup.SocialAftermath.KINDS.includes(signal.kind)) return;
        const isWitness = Array.isArray(record.witnessIds) && record.witnessIds.includes(who);
        const belief = record.perceptions && record.perceptions[audience];
        // Learning a mere allegation cannot silently provide the scene's
        // actual conclusion. A non-witness reacts only to an explicitly
        // authored belief with the matching social meaning.
        if (!isWitness && (!belief || belief.socialKind !== signal.kind)) return;
        const echoes = setup.SocialAftermath.entries(person);
        const id = `${record.id}:${index}`;
        if (echoes.some(entry => entry.id === id)) return;
        const echo = {
            id, eventId: record.id, threadId: record.threadId || null,
            kind: signal.kind, scene: signal.scene || "other",
            day: Math.max(1, Number(setup.WorldState.currentDay()) || record.day || 1),
            originDay: record.day, status: "pending",
            via: record.source === "socialRipple" && record.truth && record.truth.hearsay ? "rumour" : "witness",
            reporterId: record.source === "socialRipple" && record.truth ? record.truth.reporterId || null : null
        };
        echoes.push(echo);
        if (echoes.length > setup.SocialAftermath.LIMIT) echoes.splice(0, echoes.length - setup.SocialAftermath.LIMIT);
        const negative = echo.kind === "grudge" || echo.kind === "leverage";
        // Personality and the existing NPC initiative engine already respond
        // to NPCMemory scores. Do not also replay the old scenario's relation
        // changes, salary, injury or reputation adjustments.
        if (setup.NPCMemory) setup.NPCMemory.record(person, {
            fromEventLedger: true, source: `aftermath:${id}`,
            type: `remembered${echo.kind.charAt(0).toUpperCase()}${echo.kind.slice(1)}`,
            valence: negative ? -1 : 1,
            weight: negative ? 5 : 4,
            tags: negative ? ["grudge", "history"] : ["loyalty", "history"]
        });
        added++;
    });
    return added;
};
setup.EventLedger.subscribe("socialAftermath", record => {
    (record.knownTo || []).filter(id => String(id).startsWith("npc:")).forEach(id => setup.SocialAftermath.learn(record, id));
});

setup.SocialAftermath.next = function (person) {
    if (!person || !person.alive || Number(person.age) < 18) return null;
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    // No instant callback in the same scene or during the first days after it.
    return setup.SocialAftermath.entries(person).find(entry => entry.status === "pending"
        && day >= entry.day + setup.SocialAftermath.MIN_DELAY_DAYS) || null;
};
setup.SocialAftermath.style = function (person, kind) {
    const dim = name => setup.NPCBehaviour && setup.NPCBehaviour.dimension
        ? setup.NPCBehaviour.dimension(person, name) : 50;
    if (kind === "grudge") return dim("vindictiveness") >= 55 ? "hard" : "quiet";
    if (kind === "leverage") return dim("opportunism") >= 52 ? "hard" : "quiet";
    if (kind === "gratitude") return dim("loyalty") >= 48 && dim("compassion") >= 45 ? "warm" : "guarded";
    return dim("dominance") >= 55 ? "guarded" : "warm";
};
setup.SocialAftermath.line = function (person, echo) {
    const style = setup.SocialAftermath.style(person, echo.kind);
    const reason = setup.t(`social.aftermath.scene.${echo.scene}`);
    const key = echo.via === "rumour"
        ? `social.aftermath.open.rumour.${echo.kind}`
        : `social.aftermath.open.${echo.kind}.${style}`;
    return setup.t(key, { reason });
};
setup.SocialAftermath.opening = function (person) {
    const echo = setup.SocialAftermath.next(person);
    if (!echo) return null;
    return { mode: "socialAftermath", echoId: echo.id,
        text: setup.SocialAftermath.line(person, echo), chronicle: false };
};
setup.SocialAftermath.changeRelation = function (person, changes) {
    if (setup.Reputation && setup.Reputation.individual) setup.Reputation.individual.change(person, changes);
};
setup.SocialAftermath.respond = function (person, echoId, action) {
    const entry = setup.SocialAftermath.entries(person).find(echo => echo.id === echoId && echo.status === "pending");
    if (!entry || !["listen", "answer", "ask"].includes(action)) return { text: setup.t("social.aftermath.already"), endConversation: true };
    const kind = entry.kind;
    const style = setup.SocialAftermath.style(person, kind);
    let outcome = action;
    if (action === "listen") {
        // Listening does not erase betrayal or force a new friendship.
        setup.SocialAftermath.changeRelation(person, { familiarity: 1 });
    } else if (action === "answer") {
        if (kind === "grudge" || kind === "leverage") {
            if (style === "hard") {
                setup.SocialAftermath.changeRelation(person, { trust: -2, resentment: 3, respect: 1 });
                outcome = "answerHard";
            } else {
                setup.SocialAftermath.changeRelation(person, { trust: 1, resentment: -1 });
                outcome = "answerQuiet";
            }
        } else {
            setup.SocialAftermath.changeRelation(person, { trust: 1, familiarity: 1 });
            outcome = "answerWarm";
        }
    } else {
        if (entry.via === "rumour" && setup.SocialRipples) {
            outcome = setup.SocialRipples.requestSupport(person, entry);
        } else if (kind === "gratitude" || kind === "respect") {
            const loyalty = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "loyalty") : 50;
            const generosity = setup.NPCBehaviour ? setup.NPCBehaviour.dimension(person, "compassion") : 50;
            const canGive = setup.NPCEconomy && setup.NPCEconomy.disposableTokens
                && setup.NPCEconomy.disposableTokens(person) >= 2;
            if (loyalty >= 48 && generosity >= 45 && canGive && setup.SocialActions && setup.SocialActions.ensureProfile) {
                const npcProfile = setup.SocialActions.ensureProfile(person);
                const spent = Math.min(2, Math.max(0, Number(npcProfile.wallet) || 0));
                if (spent === 2) {
                    npcProfile.wallet -= 2;
                    setup.Economy.setTokens(setup.Economy.tokens() + 2);
                    outcome = "gaveHelp";
                } else outcome = "cannotHelp";
            } else if (setup.NPCBehaviour && setup.NPCBehaviour.dimension(person, "opportunism") >= 60) {
                setup.SocialAftermath.changeRelation(person, { trust: -1, respect: -1 });
                outcome = "strings";
            } else outcome = "cannotHelp";
        } else {
            setup.SocialAftermath.changeRelation(person, { trust: -3, resentment: 4 });
            outcome = "requestRejected";
        }
    }
    entry.status = "resolved";
    entry.resolvedDay = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const text = setup.t(`social.aftermath.result.${outcome}`);
    // This dialogue is a new event about the REACTION, not a replay of the
    // original event. The player only learns the response that was spoken.
    setup.EventLedger.emit({
        id: `aftermath:${entry.id}:resolved`, source: "conversation", family: "socialAftermath",
        type: "socialRepercussion", outcome,
        threadId: entry.threadId || `npc:${person.id}`, actorIds: [person.id],
        witnessIds: [person.id], knownTo: ["player"],
        truth: { signal: kind, originalEventId: entry.eventId, action,
            hearsay: entry.via === "rumour" },
        player: { id: `aftermath:${entry.id}:resolved`, family: "socialAftermath",
            kind: "event", title: setup.NPC.displayName(person), text }
    });
    return { text, mode: "socialAftermathResolved", endConversation: true, chronicle: false };
};

setup.ConversationProviders.register({
    id: "socialAftermath", priority: 65,
    initialResult(person) { return setup.SocialAftermath.opening(person); },
    mode(person, result) {
        if (!result || result.mode !== "socialAftermath") return null;
        const entry = setup.SocialAftermath.entries(person).find(echo => echo.id === result.echoId && echo.status === "pending");
        if (!entry) return null;
        return { preemptActive: true, groups: [{
            headingKey: "social.aftermath.heading",
            actions: [
                { id: `aftermath:${entry.id}:listen`, labelKey: "social.aftermath.choice.listen" },
                { id: `aftermath:${entry.id}:answer`, labelKey: "social.aftermath.choice.answer" },
                { id: `aftermath:${entry.id}:ask`, labelKey: entry.via === "rumour"
                    ? "social.aftermath.choice.support" : "social.aftermath.choice.ask" }
            ]
        }] };
    },
    resolveAction(person, actionId) {
        if (!actionId.startsWith("aftermath:")) return undefined;
        // An event ID may contain ':', so separate using the LAST delimiter.
        const sep = actionId.lastIndexOf(":");
        if (sep < 0) return undefined;
        return setup.SocialAftermath.respond(person, actionId.slice("aftermath:".length, sep), actionId.slice(sep + 1));
    }
});
