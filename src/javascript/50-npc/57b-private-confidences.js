"use strict";

/* v245: a private plea is a way to HEAR an existing adult's need, not a
 * generator of debts, pressure or new secrets. Display alone can teach the
 * player's account; a preview never does. Actions are kept in EventLedger,
 * NPCMemory and the existing wallet/relation facades. Nothing sexual can
 * involve a minor, including a loaded older save with stale UI state. */
setup.NPCPrivate = setup.NPCPrivate || {};
const PC245 = setup.NPCPrivate;
PC245.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
PC245.KINDS = Object.freeze(["wagePressure", "bedThreat", "secretThreat", "serviceDemand"]);
PC245.state = function () {
    const s = setup.SocialFabric.stream("npcPrivate245", { day: 0, offers: {}, reactions: {}, decisions: {}, allegations: {} });
    if (!s.offers || typeof s.offers !== "object") s.offers = {};
    if (!s.reactions || typeof s.reactions !== "object") s.reactions = {};
    if (!s.decisions || typeof s.decisions !== "object") s.decisions = {};
    if (!s.allegations || typeof s.allegations !== "object") s.allegations = {};
    if (s.day !== PC245.day()) {
        s.day = PC245.day();
        // Offers are one per resident per day and may be revisited in later
        // days. Old decisions remain anchored by their event IDs.
        for (const id of Object.keys(s.offers)) {
            if (PC245.day() - Number(s.offers[id]) > 35) delete s.offers[id];
        }
    }
    return s;
};
PC245.adult = p => Boolean(setup.NPCLife.adult(p) && setup.NPCAutonomy.available(p));
PC245.trust = p => Number(p && p.playerRelation && p.playerRelation.trust) || 0;
PC245.temper = p => setup.NPCLivedReactions && setup.NPCLivedReactions.temper(p) || "wary";
PC245.info = function (person) {
    if (!PC245.adult(person) || !setup.WorldState.hasSeenMap()) return [];
    const results = [];
    const day = PC245.day();
    const status = setup.NPCLife.getStatus(person, "indebted");
    if (status && Number(status.amount) > 0 && status.eventId) {
        const source = setup.EventLedger.findRecord(status.eventId);
        const holder = setup.NPCState.personById(status.toId);
        if (source && source.day <= day && PC245.adult(holder) && holder.id !== person.id
            && Array.isArray(source.actorIds) && source.actorIds.includes(person.id)
            && source.actorIds.includes(holder.id)) {
            results.push({ eventId: source.id, kind: "debt", amount: Number(status.amount),
                holderId: holder.id, urgency: setup.NPCAutonomy.wallet(person) < Number(status.amount) ? 2 : 1 });
        }
    }
    const pending = setup.PowerLevers && setup.PowerLevers.state().pending || [];
    for (const p of pending) {
        if (!p || p.resolved || p.victimId !== person.id || !PC245.KINDS.includes(p.kind)
            || day - Number(p.day) > 18 || day < Number(p.day)) continue;
        const source = setup.EventLedger.findRecord(p.id);
        const holder = setup.NPCState.personById(p.holderId);
        if (!source || !PC245.adult(holder) || holder.id === person.id
            || !Array.isArray(source.actorIds) || !source.actorIds.includes(person.id)
            || !source.actorIds.includes(holder.id)) continue;
        results.push({ eventId: source.id, kind: p.kind, amount: 0,
            holderId: holder.id, urgency: p.kind === "secretThreat" ? 3 : 2 });
    }
    return results.sort((a, b) => b.urgency - a.urgency || a.eventId.localeCompare(b.eventId)).slice(0, 3);
};
PC245.available = function (person, eventId) {
    return PC245.info(person).find(item => item.eventId === eventId) || null;
};
PC245.offered = (person, eventId) => Number(PC245.state().offers[`${person.id}:${eventId}`]) === PC245.day();
PC245.select = function (person, channel = "leave") {
    const options = PC245.info(person).filter(item => !PC245.offered(person, item.eventId)
        && !PC245.state().decisions[`${person.id}:${item.eventId}`]);
    if (!options.length) return null;
    const item = options[0];
    const s = PC245.state();
    const today = Object.values(s.offers).filter(v => Number(v) === PC245.day()).length;
    const afraid = setup.NPCBehaviour.dimension(person, "fearfulness");
    const veryLowCash = item.kind === "debt" && setup.NPCAutonomy.wallet(person) < 4;
    const urgency = item.urgency * 0.11 + (veryLowCash ? 0.15 : 0);
    // A frightened debtor sometimes speaks to someone they distrust. The
    // day-wide count softens repeated confessions but never silences a crisis.
    const chance = Math.max(0.07, Math.min(0.77,
        0.12 + urgency + PC245.trust(person) / 350 + afraid / 550
        + (channel === "topic" ? 0.13 : 0))) / (1 + Math.max(0, today - 1) * 0.35);
    const session = setup.NPC.currentConversationSession(person);
    const roll = setup.RNG.unitFrom(`npc-private245:${channel}:${person.id}:${item.eventId}:${PC245.day()}:${session.serial}`);
    return roll < chance ? item : null;
};
PC245.request = function (person, item, prefix = "") {
    if (!PC245.available(person, item.eventId)) return null;
    const mood = PC245.temper(person);
    const text = setup.t(`npc.private245.request.${mood}`);
    return { text: prefix ? `${prefix}\n\n${text}` : text,
        chronicle: false, _npcPrivate245: { personId: person.id, eventId: item.eventId,
            phase: "request", observed: false } };
};
PC245.beforeLeave = function (person, context) {
    const previous = context && context.conversationResult || {};
    if (previous._leaveIntercepted || previous._npcPrivate245 || previous.npcInitiative || previous.mode) return null;
    const item = PC245.select(person, "leave");
    return item ? PC245.request(person, item) : null;
};
PC245.afterTopic = function (person, actionId, result) {
    if (!["bastion", "wellbeing"].includes(actionId) || !result || result.mode
        || result.endConversation || result.followUp || result.npcInitiative || result._eventLedgerConversation) return result;
    const item = PC245.select(person, "topic");
    return item ? PC245.request(person, item) : result;
};
PC245.meta = (person, item, phase, text) => ({ text, chronicle: false,
    _npcPrivate245: { personId: person.id, eventId: item.eventId, phase, observed: false } });
PC245.account = function (person, item) {
    return PC245.meta(person, item, "account", setup.t(`npc.private245.account.${item.kind}`, {
        amount: item.amount, genders: { speaker: person.sex } }));
};
PC245.detail = function (person, item) {
    const other = setup.NPCState.personById(item.holderId);
    if (!PC245.adult(other)) return PC245.meta(person, item, "account", setup.t("npc.private245.unavailable"));
    const index = Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:private248:detail:${item.eventId}:${person.id}`)*4);
    return PC245.meta(person, item, "detail", setup.t(`story248.private.detail.${index}`, {
        other: setup.NPCAutonomy.fullName(other), genders: { speaker: person.sex, other: other.sex } }));
};
/* The DOM is the boundary for knowledge. A staged result, suppressed modal or
 * repeated render is not testimony; likewise revealing the other person's
 * name occurs only after the detail line has reached the screen. */
PC245.observeDisplayed = function (result, visibleText) {
    const meta = result && result._npcPrivate245;
    if (!meta || meta.observed || String(result.text || "") !== String(visibleText || "")) return false;
    const person = setup.NPCState.personById(meta.personId);
    const item = PC245.available(person, meta.eventId);
    if (!item) return false;
    meta.observed = true;
    if (meta.phase === "request") PC245.state().offers[`${person.id}:${meta.eventId}`] = PC245.day();
    if (meta.phase === "account" || meta.phase === "detail") {
        setup.EventLedger.teach(item.eventId, "player", {
            key: "npc.private245.account.heard", values: { name: setup.NPC.displayName(person) },
            evidenceKind: "testimony", firsthand: true, sourceId: person.id,
            level: 2, reliability: "personalAccount" });
        if (meta.phase === "detail") {
            const other = setup.NPCState.personById(item.holderId);
            if (PC245.adult(other)) {
                setup.NPC.revealPublicName(other);
                // The accusation now includes a named opponent because the
                // NPC actually spoke that name. It remains a testimony, not a
                // published rumour or a verified verdict.
                PC245.state().allegations[item.eventId] = {
                    claimKind: item.kind === "debt" ? "loan" : item.kind,
                    actorId: other.id, targetId: person.id, speakerId: person.id,
                    day: PC245.day(), evidenceKind: "testimony"
                };
                if (setup.NarrativeOpportunities) {
                    const decision = setup.NarrativeOpportunities.mutable(item.eventId);
                    decision.level = Math.max(2, Number(decision.level) || 0);
                    decision.victimCorroborated = true;
                    decision.statement = { speakerId: person.id, answer: "supports", day: PC245.day() };
                    if (!Array.isArray(decision.statements)) decision.statements = [];
                    if (!decision.statements.some(x => x.speakerId === person.id && x.day === PC245.day()))
                        decision.statements.push(decision.statement);
                }
            }
        }
        if (setup.Chronicle) setup.Chronicle.note(`private245:${item.eventId}:${person.id}:${meta.phase}`,
            "npc.private245.chronicle.title", "npc.private245.chronicle.entry",
            { name: setup.NPC.displayName(person), day: PC245.day(), speech: String(visibleText) },
            { kind: "testimony", family: "residentRelations" });
    }
    return true;
};
// Read-only Council source, never synthesized from hidden event truth.
PC245.knownAllegation = function (id) {
    const claim = PC245.state().allegations[String(id)];
    if (!claim || claim.evidenceKind !== "testimony") return null;
    return { lastValues: { claimKind: claim.claimKind, actorId: claim.actorId,
        targetId: claim.targetId }, lastKey: "npc.private245.account.heard" };
};
PC245.mode = function (person, result) {
    const m = result && result._npcPrivate245;
    if (!m || m.personId !== person.id || !["request", "account", "detail"].includes(m.phase)) return null;
    const item = PC245.available(person, m.eventId);
    if (!item) return null;
    const p = `private245:`;
    const buttons = m.phase === "request"
        ? ["listen", "decline"]
        : ["askWho", "help", "support", "sideHolder", "demandMoney", "demandIntimate", "decline"];
    const filtered = buttons.filter(action => action !== "askWho" || m.phase !== "detail")
        .filter(action => action !== "demandIntimate" || (PC245.adult(person) && setup.Utils.isAdultPlayer()));
    return { preemptActive: true, groups: [{ headingKey: "conversation.category.discussion",
        actions: filtered.map(action => ({ id: `${p}${action}:${m.eventId}`,
            labelKey: `npc.private245.choice.${action}`,
            cssClass: ["demandMoney", "demandIntimate", "sideHolder"].includes(action) ? "is-hostile" : "is-discussion" })) }] };
};
PC245.canDecide = function (person, meta, action, id) {
    if (!PC245.adult(person) || !meta || meta.personId !== person.id || meta.eventId !== id
        || !PC245.offered(person, id) || !PC245.available(person, id)
        || PC245.state().decisions[`${person.id}:${id}`]) return false;
    if (meta.phase === "request") return ["listen", "decline"].includes(action);
    return ["account", "detail"].includes(meta.phase)
        && ["askWho", "help", "support", "sideHolder", "demandMoney", "demandIntimate", "decline"].includes(action)
        && !(meta.phase === "detail" && action === "askWho")
        && (action !== "demandIntimate" || setup.Utils.isAdultPlayer());
};
PC245.decide = function (person, item, action) {
    const key = `${person.id}:${item.eventId}`;
    if (PC245.state().decisions[key]) return { text: setup.t("npc.private245.unavailable"), endConversation: true };
    let outcome = action;
    let amount = 0;
    if (action === "help") {
        const wallet = setup.NPCEconomy.profile(person);
        amount = Math.min(3, Math.max(0, Math.floor(Number(setup.Economy.tokens()) || 0)),
            Math.max(0, setup.NPCEconomy.MAX_WALLET - Math.floor(Number(wallet.wallet) || 0)));
        if (!amount || !setup.Economy.pay(amount)) return { text: setup.t("npc.private245.noMoney"),
            _npcPrivate245: { personId: person.id, eventId: item.eventId, phase: "account" } };
        wallet.wallet += amount;
        setup.SocialActions.changeRelation(person, { trust: 5, affinity: 2, familiarity: 2 });
    } else if (action === "support") {
        setup.SocialActions.changeRelation(person, { trust: 3, respect: 2, familiarity: 2 });
    } else if (action === "sideHolder") {
        setup.SocialActions.changeRelation(person, { trust: -11, resentment: 9, fear: 3 });
    } else if (action === "decline") {
        setup.SocialActions.changeRelation(person, { trust: -2, familiarity: 1 });
    } else if (action === "demandMoney") {
        const fear = setup.NPCBehaviour.dimension(person, "fearfulness");
        const risk = setup.NPCBehaviour.dimension(person, "riskTolerance");
        const wallet = setup.NPCEconomy.profile(person);
        const willing = setup.RNG.unitFrom(`private245:money:${item.eventId}:${person.id}:${PC245.day()}`)
            < Math.max(0.10, Math.min(0.72, 0.32 + (fear - risk) / 180));
        amount = willing ? Math.min(2, Math.floor(Number(wallet.wallet) || 0)) : 0;
        if (amount > 0) { wallet.wallet -= amount; setup.Economy.credit(amount); outcome = "moneyTaken"; }
        else outcome = "moneyRefused";
        setup.SocialActions.changeRelation(person, { trust: -15, resentment: 12, fear: 7 });
    } else if (action === "demandIntimate") {
        // An adult-only, non-graphic depiction of sexual blackmail. Coercion
        // is explicitly NOT consent; do not call romance/intimacy systems.
        if (!setup.NPCLife.adult(person) || !setup.Utils.isAdultPlayer()) return { text: setup.t("npc.private245.unavailable") };
        const fear = setup.NPCBehaviour.dimension(person, "fearfulness");
        const courage = setup.NPCBehaviour.dimension(person, "riskTolerance");
        outcome = setup.RNG.unitFrom(`private245:coercion:${item.eventId}:${person.id}:${PC245.day()}`)
            < Math.max(0.08, Math.min(0.58, 0.24 + (fear - courage) / 240))
            ? "coerced" : "rejectedCoercion";
        setup.SocialActions.changeRelation(person, { trust: -22, resentment: 18, fear: 12 });
    }
    // Mark the choice before side effects that can cause a render/save.
    PC245.state().decisions[key] = { day: PC245.day(), action, outcome };
    const eid = `npc-private245:${person.id}:${item.eventId}`;
    const record = setup.EventLedger.emit({ id: eid, source: "npcPrivate245", family: "residentRelations",
        type: "playerPrivateDecision", actorIds: [person.id], knownTo: ["player", `npc:${person.id}`],
        truth: { reasonEventId: item.eventId, action, outcome, amount },
        perceptions: { player: { key: `npc.private245.result.${outcome}`, values: { amount } } } });
    setup.NPCMemory.record(person, { source: eid,
        type: ["help", "support"].includes(action) ? "playerSupportedPrivate" :
            ["demandMoney", "demandIntimate"].includes(action) ? "playerExploitedPrivate" :
                action === "sideHolder" ? "playerBetrayedPrivate" : "playerRefusedPrivate",
        valence: ["help", "support"].includes(action) ? 1 : -1,
        weight: ["demandMoney", "demandIntimate"].includes(action) ? 9 : action === "sideHolder" ? 7 : 4,
        tags: ["private", action], fromEventLedger: true });
    // This is the victim's direct recollection. The holder does not learn an
    // unwitnessed gift, threat or confidential statement by omniscience.
    return { text: setup.t(`npc.private245.result.${outcome}`, { amount,
        genders: { speaker: person.sex } }), endConversation: true, chronicle: false,
        _npcPrivate245Decision: record && record.id };
};
PC245.resolveAction = function (person, actionId, context) {
    const prefix = "private245:";
    if (!String(actionId).startsWith(prefix)) return undefined;
    const suffix = String(actionId).slice(prefix.length);
    const cut = suffix.indexOf(":");
    if (cut < 0) return { text: setup.t("npc.private245.unavailable"), endConversation: true };
    const action = suffix.slice(0, cut), id = suffix.slice(cut + 1);
    const meta = context && context.conversationResult && context.conversationResult._npcPrivate245;
    if (!PC245.canDecide(person, meta, action, id))
        return { text: setup.t("npc.private245.unavailable"), endConversation: true };
    const item = PC245.available(person, id);
    if (action === "listen") return PC245.account(person, item);
    if (action === "askWho") return PC245.detail(person, item);
    return PC245.decide(person, item, action);
};
PC245.decorate = function (person, result, context) {
    if (!PC245.adult(person) || !result || context.continuing || result.mode
        || result._npcPrivate245 || result._npcBiography248 || result._npcStoryVoice || result._npcLivedReaction
        || result._eventLedgerConversation || result._npcAftermath017 || result.npcInitiative) return null;
    const memories = person.playerMemory && Array.isArray(person.playerMemory.entries)
        ? person.playerMemory.entries : [];
    const latest = memories.slice().reverse().find(entry => entry &&
        String(entry.source || "").startsWith("npc-private245:")
        && PC245.day() - Number(entry.day) >= 1 && PC245.day() - Number(entry.day) <= 50
        && !PC245.state().reactions[`${person.id}:${entry.id}`]);
    if (!latest) return null;
    const trust = PC245.trust(person);
    const chance = latest.valence < 0 ? 0.73 : Math.min(0.82, 0.48 + trust / 300);
    const session = setup.NPC.currentConversationSession(person);
    if (setup.RNG.unitFrom(`npc-private245:echo:${person.id}:${latest.id}:${PC245.day()}:${session.serial}`) >= chance) return null;
    const key = `npc.private245.echo.${latest.type}.${PC245.temper(person)}`;
    return { ...result, text: `${String(result.text || setup.NPC.conversationOpening(person))}\n\n${setup.t(key)}`,
        _npcPrivate245Reaction: { personId: person.id, memoryId: latest.id, observed: false } };
};
PC245.observeReaction = function (result, visibleText) {
    const m = result && result._npcPrivate245Reaction;
    if (!m || m.observed || String(result.text || "") !== String(visibleText || "")) return false;
    m.observed = true;
    PC245.state().reactions[`${m.personId}:${m.memoryId}`] = PC245.day();
    return true;
};
setup.ConversationProviders.register({
    id: "npc-private-confidences-245", priority: 23,
    beforeLeave(person, context) { return PC245.beforeLeave(person, context); },
    mode(person, result) { return PC245.mode(person, result); },
    resolveAction(person, id, context) { return PC245.resolveAction(person, id, context); },
    decorateResult(person, result, context) { return PC245.decorate(person, result, context); }
});

const pc245Copy = {
    fr: {
        "request.warm": "Vous alliez partir quand on vous rappelle à voix basse, après une hésitation : « Attendez… J'aurais quelque chose à vous demander. »",
        "request.wary": "Une main se pose sur le bord de la table. « Vous partez ? Je… attendez. Il faut que je parle à quelqu'un. »",
        "request.hard": "« Restez un instant. » Le ton se veut sec, mais la main tremble. « J'ai besoin d'un avis. »",
        "account.debt": "« Je dois encore {amount} jetons. On me presse, et je n'ai plus de quoi tenir. Je ne sais même pas si je devrais vous le raconter. »",
        "account.wagePressure": "« On me retient une partie de ma paie. C'est une manière de me rappeler qui décide si je mange. »",
        "account.bedThreat": "« On menace de me retirer ma couche. Chaque nuit je me demande où je serai demain. »",
        "account.secretThreat": "« Quelqu'un sait quelque chose sur moi. Il suffit qu'on me le rappelle, et j'obéis. Pas ici. Je ne peux pas en parler ici. »",
        "account.serviceDemand": "« Je devais des jetons. Maintenant, on me demande des services à la place. J'ai essayé de dire non. On m'a rappelé ce que je devais. »",
        "detail": "« C'est {other}. Je ne sais plus à qui me fier. »",
        "account.heard": "Confidences d'une personne impliquée dans l'affaire.",
        "chronicle.title": "Confidence de {name}",
        "chronicle.entry": "Au jour {day}, {name} m'a confié : {speech} Ce sont ses paroles, pas une preuve.",
        "choice.listen": "Écouter jusqu'au bout",
        "choice.askWho": "Demander de qui il s'agit",
        "choice.help": "Donner quelques jetons pour l'aider",
        "choice.support": "Promettre de l'écouter et de lui apporter son soutien",
        "choice.sideHolder": "Prendre le parti de la personne qui exerce la pression",
        "choice.demandMoney": "Exiger des jetons pour garder le silence",
        "choice.demandIntimate": "Exiger une faveur intime sous menace de divulgation",
        "choice.decline": "Refuser de vous mêler de cette histoire",
        "noMoney": "Vous n'avez pas assez de jetons, ou cette personne ne peut pas en recevoir davantage.",
        "unavailable": "Cette conversation ne peut plus continuer de cette façon.",
        "result.help": "Vous lui remettez {amount} jetons. « Vous n'avez pas acheté ma confiance. Mais je m'en souviendrai. »",
        "result.support": "« Peut-être que vous le pensez vraiment. Je verrai bien. »",
        "result.sideHolder": "Le visage se ferme d'un coup. « Je n'aurais pas dû vous parler. »",
        "result.decline": "« Très bien. J'aurais dû m'en douter. » La conversation s'arrête.",
        "result.moneyTaken": "Sous la menace, {amount} jetons glissent sur la table vers vous, un par un. Pas un regard ne les accompagne.",
        "result.moneyRefused": "« Je n'ai rien à vous donner. » Les mains tremblent, mais la mâchoire reste serrée.",
        "result.coerced": "La menace l'emporte. La personne cède à l'exigence intime. Rien dans cette contrainte ne constitue un consentement ; elle vous évite désormais.",
        "result.rejectedCoercion": "« Non. Même si vous racontez tout. » La personne s'écarte, terrifiée et furieuse.",
        "echo.playerSupportedPrivate.warm": "« Vous avez voulu m'aider. J'ai encore du mal à croire que quelqu'un puisse le faire sans facture. »",
        "echo.playerSupportedPrivate.wary": "« Ce que vous avez fait, je ne l'oublie pas. Ce que je risque non plus. »",
        "echo.playerSupportedPrivate.hard": "« J'accepte votre geste. Ne venez pas me parler de sauvetage pour autant. »",
        "echo.playerExploitedPrivate.warm": "« Je vous ai raconté ma peur et vous en avez fait un prix. Je me souviens. »",
        "echo.playerExploitedPrivate.wary": "« Ne me parlez pas de confiance. Je vérifie les portes avant de vous répondre. »",
        "echo.playerExploitedPrivate.hard": "« Vous m'avez fait peur. Je compte les jours, pas vos excuses. »",
        "echo.playerBetrayedPrivate.warm": "« Entre nous deux, vous avez cru le plus fort. Maintenant, je sais. »",
        "echo.playerBetrayedPrivate.wary": "« Je ne vous confierai plus rien. »",
        "echo.playerBetrayedPrivate.hard": "« Vous avez choisi votre camp. Moi aussi. »",
        "echo.playerRefusedPrivate.warm": "« Je n'aurais pas dû vous demander. Mais je devais essayer. »",
        "echo.playerRefusedPrivate.wary": "« Les refus s'empilent. J'apprends à me taire. »",
        "echo.playerRefusedPrivate.hard": "« Vous n'avez rien promis. Je n'attendais pas mieux. »"
    },
    en: {
        "request.warm": "You were about to leave when a low voice calls you back, after a moment's hesitation: ‘Wait… Could I ask you something?’",
        "request.wary": "A hand grips the table. ‘You're leaving? I… wait. I need to talk to someone.’",
        "request.hard": "‘Stay a moment.’ The voice is sharp; the hand trembles. ‘I need advice.’",
        "account.debt": "‘I still owe {amount} tokens. They keep pressing me, and I have almost nothing left. I don't know if I should even tell you.’",
        "account.wagePressure": "‘They're withholding part of my pay. A reminder of who decides whether I eat.’",
        "account.bedThreat": "‘They're threatening to take my bunk. Every night I wonder where I'll sleep tomorrow.’",
        "account.secretThreat": "‘Someone knows something about me. All it takes is a reminder, and I do as I'm told. Not here. I can't talk about it here.’",
        "account.serviceDemand": "‘I owed tokens. Now they want favours instead. I tried saying no. They reminded me what I owe.’",
        "detail": "‘It is {other}. I don't know whom to trust anymore.’",
        "account.heard": "A participant's private account of the affair.",
        "chronicle.title": "Confidence from {name}",
        "chronicle.entry": "On day {day}, {name} confided: {speech} These are their words, not proof.",
        "choice.listen": "Listen to the whole story", "choice.askWho": "Ask who is behind it",
        "choice.help": "Give a few tokens to help", "choice.support": "Promise to listen and stand by them",
        "choice.sideHolder": "Side with the person exerting pressure",
        "choice.demandMoney": "Demand tokens to keep quiet",
        "choice.demandIntimate": "Demand an intimate favour under threat of exposure",
        "choice.decline": "Refuse to get involved",
        "noMoney": "You do not have enough tokens, or this person cannot receive any more.",
        "unavailable": "This conversation can no longer continue in that way.",
        "result.help": "You hand over {amount} tokens. ‘You haven't bought my trust. But I'll remember.’",
        "result.support": "‘Maybe you mean it. I suppose I'll find out.’",
        "result.sideHolder": "The face shuts all at once. ‘I should never have told you.’",
        "result.decline": "‘All right. I should have known.’ The conversation ends.",
        "result.moneyTaken": "Under threat, {amount} tokens are pushed across the table to you, one by one. Not a glance goes with them.",
        "result.moneyRefused": "‘I have nothing to give you.’ The hands shake, but the jaw stays clenched.",
        "result.coerced": "Under threat, the resident submits to an intimate demand. Coercion is not consent. They now avoid you.",
        "result.rejectedCoercion": "‘No. Even if you tell everyone.’ The resident pulls away, frightened and furious.",
        "echo.playerSupportedPrivate.warm": "‘You tried to help. It's hard to believe someone could do that without a bill.’",
        "echo.playerSupportedPrivate.wary": "‘I won't forget what you did. Or what I'm risking.’",
        "echo.playerSupportedPrivate.hard": "‘I accept your gesture. Don't go talking about rescuing me.’",
        "echo.playerExploitedPrivate.warm": "‘I told you my fear and you put a price on it. I remember.’",
        "echo.playerExploitedPrivate.wary": "‘Don't talk to me about trust. I check every exit before I answer.’",
        "echo.playerExploitedPrivate.hard": "‘You threatened me. I count the days, not your apologies.’",
        "echo.playerBetrayedPrivate.warm": "‘Between the two of us, you believed the stronger one. Now I know.’",
        "echo.playerBetrayedPrivate.wary": "‘I'll tell you nothing else.’",
        "echo.playerBetrayedPrivate.hard": "‘You chose your side. So have I.’",
        "echo.playerRefusedPrivate.warm": "‘I shouldn't have asked you. But I had to try.’",
        "echo.playerRefusedPrivate.wary": "‘The refusals pile up. I'm learning to be quiet.’",
        "echo.playerRefusedPrivate.hard": "‘You promised nothing. I expected no better.’"
    },
    es: {
        "request.warm": "Ibas a marcharte cuando, tras dudar un momento, alguien te llama en voz baja: «Espera… ¿Puedo preguntarte algo?»",
        "request.wary": "Una mano se apoya en la mesa. «¿Te vas? Yo… espera. Necesito hablar con alguien». ",
        "request.hard": "«Quédate un momento». La voz es dura, pero la mano tiembla. «Necesito consejo». ",
        "account.debt": "«Todavía debo {amount} fichas. Me presionan y ya casi no me queda nada. No sé si debería contártelo». ",
        "account.wagePressure": "«Me retienen parte del sueldo. Así me recuerdan quién decide si como». ",
        "account.bedThreat": "«Me amenazan con quitarme la cama. Cada noche me pregunto dónde dormiré mañana». ",
        "account.secretThreat": "«Alguien sabe algo de mí. Basta con que me lo recuerden y obedezco. Aquí no. Aquí no puedo hablar de eso». ",
        "account.serviceDemand": "«Debía fichas. Ahora me piden favores a cambio. Intenté negarme. Me recordaron lo que debo». ",
        "detail": "«Es {other}. Ya no sé de quién fiarme». ",
        "account.heard": "Relato privado de una persona implicada.",
        "chronicle.title": "Confidencia de {name}",
        "chronicle.entry": "El día {day}, {name} me contó: {speech} Es su versión, no una prueba.",
        "choice.listen": "Escuchar toda la historia", "choice.askWho": "Preguntar quién está detrás",
        "choice.help": "Dar unas fichas para ayudar", "choice.support": "Prometer apoyo",
        "choice.sideHolder": "Ponerse del lado de quien ejerce la presión",
        "choice.demandMoney": "Exigir fichas a cambio de silencio",
        "choice.demandIntimate": "Exigir un favor íntimo bajo amenaza de divulgarlo",
        "choice.decline": "No involucrarse", "noMoney": "No tienes fichas suficientes o la persona no puede recibir más.",
        "unavailable": "Ya no se puede seguir la conversación de esa manera.",
        "result.help": "Le entregas {amount} fichas. «No has comprado mi confianza, pero lo recordaré». ",
        "result.support": "«Tal vez lo dices en serio. Ya veremos». ",
        "result.sideHolder": "La cara se cierra de golpe. «No debería habértelo contado». ",
        "result.decline": "«Está bien. Tendría que haberlo sabido». La conversación termina.",
        "result.moneyTaken": "Bajo amenaza, {amount} fichas se deslizan por la mesa hacia ti, una a una. Ni una mirada las acompaña.",
        "result.moneyRefused": "«No tengo nada que darte». Le tiemblan las manos, pero la mandíbula sigue apretada.",
        "result.coerced": "Bajo amenaza, la persona cede a una exigencia íntima. La coacción no es consentimiento. Ahora te evita.",
        "result.rejectedCoercion": "«No. Aunque se lo cuentes a todos». La persona se aparta, asustada y furiosa.",
        "echo.playerSupportedPrivate.warm": "«Intentaste ayudarme. Cuesta creer que alguien lo haga sin exigir nada». ",
        "echo.playerSupportedPrivate.wary": "«No olvido lo que hiciste. Ni lo que me juego». ",
        "echo.playerSupportedPrivate.hard": "«Acepto tu gesto. No vengas a hablarme de rescates». ",
        "echo.playerExploitedPrivate.warm": "«Te conté mi miedo y le pusiste precio. Lo recuerdo». ",
        "echo.playerExploitedPrivate.wary": "«No me hables de confianza. Miro las salidas antes de responder». ",
        "echo.playerExploitedPrivate.hard": "«Me amenazaste. Cuento los días, no tus disculpas». ",
        "echo.playerBetrayedPrivate.warm": "«Entre los dos, creíste al más fuerte. Ahora lo sé». ",
        "echo.playerBetrayedPrivate.wary": "«No volveré a confiarte nada». ",
        "echo.playerBetrayedPrivate.hard": "«Has elegido tu bando. Yo también». ",
        "echo.playerRefusedPrivate.warm": "«No debería habértelo pedido. Pero tenía que intentarlo». ",
        "echo.playerRefusedPrivate.wary": "«Los rechazos se acumulan. Aprendo a callar». ",
        "echo.playerRefusedPrivate.hard": "«No prometiste nada. No esperaba más». "
    },
    hu: {
        "request.warm": "Már indulnál, amikor némi habozás után halkan utánad szólnak: „Várj… Kérdezhetek valamit?”",
        "request.wary": "A lakó a kezét az asztalra teszi. „Már mész? Én… várj. Beszélnem kell valakivel.”",
        "request.hard": "„Maradj még egy kicsit.” Kemény a hang, de remeg a kéz. „Tanácsra lenne szükségem.”",
        "account.debt": "„Még {amount} zsetonnal tartozom. Szorongatnak, és alig maradt valamim. Nem tudom, elmondhatom-e neked.”",
        "account.wagePressure": "„Visszatartják a bérem egy részét. Így emlékeztetnek, ki dönti el, kapok-e enni.”",
        "account.bedThreat": "„A fekhelyem elvételével fenyegetnek. Minden éjjel azon gondolkodom, hol alszom holnap.”",
        "account.secretThreat": "„Valaki tud rólam valamit. Elég, ha emlékeztetnek rá, és engedelmeskedem. Itt nem. Itt nem beszélhetek róla.”",
        "account.serviceDemand": "„Zsetonnal tartoztam. Most helyette szívességeket követelnek. Próbáltam nemet mondani. Emlékeztettek a tartozásomra.”",
        "detail": "„{other} az. Már nem tudom, kiben bízhatok.”",
        "account.heard": "Az érintett személy bizalmas beszámolója.",
        "chronicle.title": "{name} bizalmas vallomása",
        "chronicle.entry": "A {day}. napon {name} ezt mondta nekem: {speech} Ez vallomás, nem bizonyíték.",
        "choice.listen": "Végighallgatni", "choice.askWho": "Megkérdezni, ki áll mögötte",
        "choice.help": "Néhány zsetont adni segítségként", "choice.support": "Meghallgatást és támogatást ígérni",
        "choice.sideHolder": "A nyomást gyakorló mellé állni",
        "choice.demandMoney": "Zsetonokat követelni a hallgatásért",
        "choice.demandIntimate": "Intim szívességet követelni a leleplezés fenyegetésével",
        "choice.decline": "Nem belekeveredni", "noMoney": "Nincs elég zsetonod, vagy a lakó nem fogadhat többet.",
        "unavailable": "Ezt a beszélgetést így már nem lehet folytatni.",
        "result.help": "Átadsz {amount} zsetont. „Ezzel nem vásároltad meg a bizalmamat. De emlékezni fogok.”",
        "result.support": "„Talán komolyan gondolod. Majd meglátom.”",
        "result.sideHolder": "Az arc egy csapásra bezárul. „Nem kellett volna elmondanom.”",
        "result.decline": "„Rendben. Sejthettem volna.” A beszélgetés véget ér.",
        "result.moneyTaken": "A fenyegetés hatására {amount} zseton csúszik feléd az asztalon, egyenként. Egyetlen pillantás sem kíséri őket.",
        "result.moneyRefused": "„Nincs mit adnom.” A kéz remeg, de az állkapocs összeszorítva marad.",
        "result.coerced": "A fenyegetés miatt a lakó enged az intim követelésnek. A kényszer nem beleegyezés. Ezután kerüli a találkozást.",
        "result.rejectedCoercion": "„Nem. Akkor sem, ha mindenkinek elmondod.” A lakó félve és dühösen elhúzódik.",
        "echo.playerSupportedPrivate.warm": "„Segíteni próbáltál. Nehéz elhinni, hogy valaki ellenszolgáltatás nélkül teszi.”",
        "echo.playerSupportedPrivate.wary": "„Nem felejtem el, amit tettél. Azt sem, mit kockáztatok.”",
        "echo.playerSupportedPrivate.hard": "„Elfogadom, amit tettél. De ne beszélj nekem megmentésről.”",
        "echo.playerExploitedPrivate.warm": "„Elmondtam, mitől félek, te pedig árat szabtál rá. Emlékszem.”",
        "echo.playerExploitedPrivate.wary": "„Ne beszélj nekem bizalomról. Előbb megnézem a kijáratokat.”",
        "echo.playerExploitedPrivate.hard": "„Megfenyegettél. A napokat számolom, nem a bocsánatkéréseidet.”",
        "echo.playerBetrayedPrivate.warm": "„Kettőnk közül annak hittél, aki erősebb. Most már tudom.”",
        "echo.playerBetrayedPrivate.wary": "„Többet nem árulok el neked.”",
        "echo.playerBetrayedPrivate.hard": "„Te oldalt választottál. Én is.”",
        "echo.playerRefusedPrivate.warm": "„Nem kellett volna megkérdeznem. De meg kellett próbálnom.”",
        "echo.playerRefusedPrivate.wary": "„Gyűlnek az elutasítások. Megtanulok hallgatni.”",
        "echo.playerRefusedPrivate.hard": "„Nem ígértél semmit. Nem is vártam jobbat.”"
    }
};
for (const [lang, copies] of Object.entries(pc245Copy)) {
    for (const [part, value] of Object.entries(copies))
        setup.translations[lang][`npc.private245.${part}`] = value;
}

for (const [lang,lines] of Object.entries({
    fr:["« C'est {other}. Je ne sais plus à qui me fier. »","« Le nom que vous me demandez, c'est {other}. Je préférerais ne pas le répéter. »","« {other}. Voilà. Maintenant vous savez qui me met dans cette situation. »","« Je parle de {other}. Ne lui dites pas tout de suite que j'ai prononcé son nom. »"],
    en:["“It's {other}. I don't know who to trust any more.”","“The name you're asking for is {other}. I'd rather not repeat it.”","“{other}. There. Now you know who's put me in this situation.”","“I'm talking about {other}. Don't tell them I named them here.”"],
    es:["«Es {other}. Ya no sé en quién confiar». ","«El nombre que busca es {other}. Preferiría no repetirlo». ","«{other}. Ya está. Ahora sabe quién me ha puesto en esta situación». ","«Hablo de {other}. No le diga aún que lo he mencionado». "],
    hu:["„{other} az. Már nem tudom, kiben bízhatok.”","„A név, amit kérdez: {other}. Inkább nem ismételném meg.”","„{other}. Tessék. Most már tudja, ki hozott ebbe a helyzetbe.”","„{other} az. Ne mondja el neki rögtön, hogy megneveztem.”"]
})) lines.forEach((text,index)=>{setup.translations[lang][`story248.private.detail.${index}`]=text;});
