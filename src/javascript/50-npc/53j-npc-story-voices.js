"use strict";

/* SOUPIR v239: the difference between a life lived and a life heard.
 * An adult who took part in a recorded event may volunteer an account during
 * an ordinary conversation. No account is published before its words are
 * actually put in the player's conversation window. A witness speaks for
 * themselves; an oral account is not omniscient proof of the recorded truth.
 * The ledger and existing dialogue systems remain the only sources of facts. */
setup.NPCStoryVoices = setup.NPCStoryVoices || {};
setup.NPCStoryVoices.VERSION = 2;
setup.NPCStoryVoices.DAILY_LIMIT = 3;
setup.NPCStoryVoices.KINDS = Object.freeze([
    "loan", "aid", "refusal", "quarrel", "reconcile", "repayment",
    "rationTheft", "rationShare", "withdrawalCare", "rankChallenge",
    "wagePressure", "reportPressure", "resistPressure"
]);
setup.NPCStoryVoices.state = function () {
    const s = setup.SocialFabric.stream("npcStoryVoices", {
        version: 1, day: 0, count: 0, speakers: {}, leaveCount: 0, leaveOffered: {}
    });
    if (s.day !== setup.SocialFabric.day()) {
        s.day = setup.SocialFabric.day();
        s.count = 0;
        s.speakers = {};
        s.leaveCount = 0;
        s.leaveOffered = {};
    }
    if (!s.speakers || typeof s.speakers !== "object") s.speakers = {};
    if (!s.leaveOffered || typeof s.leaveOffered !== "object") s.leaveOffered = {};
    s.version = 1;
    return s;
};
setup.NPCStoryVoices.chain = function (event, personId) {
    const result = [], visited = new Set();
    let current = event;
    while (current && result.length < 4 && !visited.has(current.id)
        && current.source === "npcAutonomy" && Array.isArray(current.actorIds)
        && current.actorIds.includes(String(personId))) {
        result.unshift(current);
        visited.add(current.id);
        current = current.truth && current.truth.reasonEventId
            ? setup.EventLedger.findRecord(current.truth.reasonEventId) : null;
    }
    return result;
};
/* v241: a witness can narrate concrete deeds in their own sequence. We
 * describe only actions recorded in the ledger, with no inferred motives.
 * This is a RECOLLECTION by an involved adult, not adjudicated evidence. */
setup.NPCStoryVoices.chainAccount = function (chain, person) {
    if (!person || chain.length < 3) return "";
    const language = setup.getLanguage && setup.getLanguage() || "en";
    const dictionary = setup.translations[language] || setup.translations.en;
    const accounts = [];
    for (const record of chain) {
        const actor = setup.NPCAutonomy.person(record.truth && record.truth.actorId);
        const target = setup.NPCAutonomy.person(record.truth && record.truth.targetId);
        if (!setup.NPCLife.adult(actor) || !setup.NPCLife.adult(target)
            || (person.id !== actor.id && person.id !== target.id)) return "";
        const role = person.id === actor.id ? "actor" : "target";
        const other = role === "actor" ? target : actor;
        const key = `npc.voices.deed.${record.type}.${role}`;
        if (typeof dictionary[key] !== "string") return "";
        accounts.push(setup.t(key, { day: Number(record.day),
            other: setup.NPCAutonomy.fullName(other),
            genders: { speaker: person.sex, other: other.sex } }));
    }
    return accounts.length === 3 ? `« ${accounts.join(" ")} »` : "";
};
setup.NPCStoryVoices.lead = function (person, record) {
    const mood = setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
    const n = Math.floor(setup.RNG.unitFrom(`241:lead:${person.id}:${record.id}`) * 10);
    // Sometimes someone simply starts talking. Not every account requires
    // narrated gestures, and no universal moral concludes every testimony.
    if (n >= 9) return "";
    return setup.t(`npc.voices.lead.${mood}.${n % 3}`);
};
setup.NPCStoryVoices.valid = function (person, record, minAge = 1) {
    const V = setup.NPCStoryVoices;
    if (!setup.NPCLife.adult(person) || !record || record.source !== "npcAutonomy"
        || !record.truth || !Array.isArray(record.actorIds) || !record.actorIds.includes(person.id)
        || setup.SocialFabric.day() - Number(record.day) < minAge) return false;
    if (!(setup.NPCContinuity.is(record.type) || V.KINDS.includes(record.type))) return false;
    const actor = setup.NPCAutonomy.person(record.truth.actorId);
    const target = setup.NPCAutonomy.person(record.truth.targetId);
    return setup.NPCLife.adult(actor) && setup.NPCLife.adult(target)
        && actor.id !== target.id && (actor.id === person.id || target.id === person.id);
};
setup.NPCStoryVoices.select = function (person) {
    const V = setup.NPCStoryVoices;
    if (!setup.WorldState.hasSeenMap() || !setup.NPCLife.adult(person)) return null;
    const s = V.state();
    if (s.count >= V.DAILY_LIMIT || s.speakers[person.id] === s.day) return null;
    const cause = setup.NPCContinuity.memory(person);
    const ordinary = setup.NPCAutonomy.unheard(person);
    const events = [cause, ordinary].filter((event, index, all) => event
        && all.findIndex(other => other && other.id === event.id) === index
        && V.valid(person, event, setup.NPCContinuity.is(event.type) ? 2 : 1));
    if (!events.length) return null;
    const priority = event => {
        const sequence = V.chain(event, person.id);
        const knownCause = sequence.length >= 2 && setup.EventLedger.knows(sequence[0].id, "player");
        const knownRumour = setup.Rumours && setup.Rumours.knowledge(`social:${event.id}`);
        return (setup.NPCContinuity.is(event.type) ? 6 : 0) + (knownCause ? 5 : 0)
            + (knownRumour ? 3 : 0) + Math.min(sequence.length, 3) * 2
            - (setup.SocialFabric.day() - Number(event.day)) / 40;
    };
    events.sort((a, b) => priority(b) - priority(a) || a.id.localeCompare(b.id));
    const selected = events[0];
    const knownCause = V.chain(selected, person.id).some(record => setup.EventLedger.knows(record.id, "player"));
    const view = setup.NPC.currentPlayerPerception(person);
    const rejecting = view && view.tone === "rejecting";
    const chance = Math.min(0.90, (setup.NPCContinuity.is(selected.type) ? 0.62 : 0.38)
        + (knownCause ? 0.19 : 0)) * (rejecting ? 0.38 : 1);
    const session = setup.NPC.currentConversationSession(person);
    const roll = setup.RNG.unitFrom(`story-voices:${person.id}:${s.day}:${session.serial}:${selected.id}`);
    return roll < chance ? selected : null;
};
setup.NPCStoryVoices.decorate = function (person, result, context) {
    const V = setup.NPCStoryVoices;
    if (!person || !result || (context.continuing && !context.leaveInterception) || result._npcStoryVoice || result._npcBiography248
        || result._eventLedgerConversation || result._npcLivedReaction || result._npcPrivate245Reaction || result._npcAftermath017 || result.mode || result.npcInitiative
        || result.ended || result.choice) return null;
    const event = context.forcedEvent || V.select(person);
    if (!event || !V.valid(person, event, context.allowSameDay ? 0 : 1)) return null;
    const causal = setup.NPCContinuity.is(event.type);
    const account = causal
        ? setup.NPCContinuity.ask(person, event.id, { preview: true })
        : setup.NPCAutonomy.ask(person, event.id, { preview: true });
    if (!account || !account.key || !account.text || !account.otherId) return null;
    const sequence = V.chain(event, person.id);
    const first = sequence[0];
    const last = sequence[sequence.length - 1];
    const lead = context.leaveInterception ? "" : V.lead(person, event);
    const actor = setup.NPCAutonomy.person(event.truth.actorId);
    const target = setup.NPCAutonomy.person(event.truth.targetId);
    const namedValues = { ...account.values,
        actor: setup.NPCAutonomy.fullName(actor), target: setup.NPCAutonomy.fullName(target),
        other: setup.NPCAutonomy.fullName(actor.id === person.id ? target : actor) };
    // The other person's name is uttered by a participant. Its identity is
    // only taught to the player after the DOM really displays the account.
    account.values = namedValues;
    account.text = setup.t(account.key, namedValues);
    const lines = [];
    if (lead) lines.push(lead);
    // A conversation is not a ledger entry: exact dates belong in the
    // notebook, while the speaker recounts the lived event itself.
    lines.push(account.text);
    const completeChain = causal ? V.chainAccount(sequence, person) : "";
    if (completeChain) lines.push(completeChain);
    const line = lines.join("\n");
    const original = String(result.text || setup.NPC.conversationOpening(person));
    return { ...result, text: `${original}\n\n${line}`, _npcStoryVoice: {
        eventId: event.id, speakerId: person.id, otherId: account.otherId,
        key: account.key, values: account.values, line, observed: false
    } };
};
setup.NPCStoryVoices.observeDisplayed = function (result, visibleText, renderedPerson) {
    const V = setup.NPCStoryVoices;
    const disclosure = result && result._npcStoryVoice;
    if (!setup.SocialFabric.wasRenderedTo({result, visibleText, renderedPerson,
        meta:disclosure, speakerId:disclosure?.speakerId})) return false;
    const person = setup.NPCAutonomy.person(disclosure.speakerId);
    const event = setup.EventLedger.findRecord(disclosure.eventId);
    const other = setup.NPCAutonomy.person(disclosure.otherId);
    if (!V.valid(person, event, 1) || !setup.NPCLife.adult(other)) return false;
    // Lock before teaching: rendering/reopening must not mint another memory.
    disclosure.observed = true;
    setup.SocialFabric.publishSpoken({ eventId: event.id,
        perception: { key: disclosure.key, values: disclosure.values,
            firsthand: true, sourceId: person.id, level: 2,
            reliability: "personalAccount" },
        namedIds: [other.id] });
    const s = V.state();
    if (s.speakers[person.id] !== s.day) {
        s.speakers[person.id] = s.day;
        s.count = Math.min(V.DAILY_LIMIT, s.count + 1);
    }
    if (setup.NPCContinuity.is(event.type)) V.rememberAccount(person, event, other);
    return true;
};
setup.NPCStoryVoices.rememberAccount = function (person, event, other) {
    const V = setup.NPCStoryVoices;
    const sequence = V.chain(event, person && person.id);
    if (!setup.Chronicle || sequence.length < 2 || !setup.EventLedger.knows(event.id, "player")) return false;
    // The journal quotes what the player learned from this interlocutor; it
    // does not grant access to the unobserved origin's hidden truth.
    const values = {
        speaker: setup.NPC.displayName(person), other: setup.NPC.displayName(other),
        firstDay: Number(sequence[0].day),
        middleDay: Number(sequence.length >= 3 ? sequence[1].day : sequence[0].day),
        lastDay: Number(event.day)
    };
    return Boolean(setup.Chronicle.note(`npc-story-voice:${event.id}:${person.id}`,
        "npc.voices.chronicle.title", sequence.length >= 3
            ? "npc.voices.chronicle.chain" : "npc.voices.chronicle.link",
        values, { kind: "testimony", family: "residentRelations", locationId: event.locationId,
            threadId: event.threadId || null }));
};
setup.NPCStoryVoices.rumourSupplement = function (candidate) {
    const v = candidate && candidate.values || {};
    if (!candidate || candidate.source !== "npcAutonomy" || !setup.NPCContinuity
        || !setup.NPCContinuity.is(v.claimKind)
        || !String(candidate.key || "").startsWith("npc.continuity.rumour.")) return "";
    const day = Number(v.reasonDay);
    if (!Number.isInteger(day) || day < 1 || day > setup.SocialFabric.day()) return "";
    return setup.t("npc.voices.rumour.cause", { day });
};
/* A genuine resident can sometimes find the courage to speak only as the
 * newcomer turns away. No new event is fabricated: choose from the person's
 * own still-unheard deed. This uses its OWN seeded channel and short daily
 * budget, never the 5% public-context-event trigger. */
setup.NPCStoryVoices.beforeLeave = function (person, context) {
    const V = setup.NPCStoryVoices;
    if (!setup.NPCLife.adult(person) || !setup.WorldState.hasSeenMap()
        || context.conversationResult && (context.conversationResult._leaveIntercepted
            || context.conversationResult.npcInitiative || context.conversationResult.mode)) return null;
    const s = V.state();
    if (s.count >= V.DAILY_LIMIT || s.speakers[person.id] === s.day) return null;
    // The farewell budget and ordinary spoken-account budget share ONE day's
    // receipt. Previously a second save root repeated the same daily clock.
    if (s.leaveCount >= 2 || s.leaveOffered[person.id]) return null;
    const potential = [setup.NPCContinuity.memory(person), setup.NPCAutonomy.unheard(person)]
        .filter(record => V.valid(person, record, 1));
    if (!potential.length) return null;
    const event = potential[0];
    const hasHeard = Boolean(setup.Rumours.knowledge(`social:${event.id}`));
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    const desperate = Boolean(person.state && (Number(person.state.socialWageDockUntil) >= s.day
        || Number(person.state.socialCensureUntilDay) >= s.day));
    const chance = Math.max(0.12, Math.min(0.82, (setup.NPCContinuity.is(event.type) ? 0.54 : 0.27)
        + (hasHeard ? 0.12 : 0) + (desperate ? 0.13 : 0) + trust / 400));
    const session = setup.NPC.currentConversationSession(person);
    const roll = setup.RNG.unitFrom(`npc-leave-242:${s.day}:${person.id}:${session.serial}:${event.id}`);
    if (roll >= chance) return null;
    const prompt = setup.t("npc.leave242.hesitation");
    const proposed = V.decorate(person, { text: prompt }, { forcedEvent: event, leaveInterception: true });
    if (!proposed || !proposed._npcStoryVoice) return null;
    s.leaveOffered[person.id] = true;
    s.leaveCount++;
    return proposed;
};
setup.ConversationProviders.register({
    id: "npc-leave-voices-242", priority: 5,
    beforeLeave(person, context) { return setup.NPCStoryVoices.beforeLeave(person, context); }
});
setup.ConversationProviders.register({
    id: "npc-story-voices-239", priority: 4,
    decorateResult(person, result, context) {
        return setup.NPCStoryVoices.decorate(person, result, context || {});
    }
});

// New player-facing copy in each supported language, separate from source
// events. Everything labelled as rumour remains hearsay.
const voiceCopy = {
    fr: {
        "spontaneous.lead": "Le regard se détourne vers la porte. Sans que vous demandiez quoi que ce soit, une phrase vient :",
        "spontaneous.date": "« Cette affaire nous pesait déjà à cette époque. »",
        "spontaneous.chain3": "« Au début, ça paraissait presque simple. Puis nous en avons reparlé. Et aujourd’hui, nous n’en sommes toujours pas sortis. »",
        "rumour.cause": "À entendre les gens d'ici, cette affaire remonterait au jour {day}. Personne ne raconte toute l'histoire.",
        "chronicle.title": "Paroles de {speaker}",
        "chronicle.link": "{speaker} m'a raconté comment une affaire commencée au jour {firstDay} avec {other} avait eu des suites au jour {lastDay}. C'est son récit, pas une preuve.",
        "chronicle.chain": "{speaker} a relié trois épisodes de son histoire avec {other} : les jours {firstDay}, {middleDay} et {lastDay}. Ce sont ses paroles, pas un verdict."
    },
    en: {
        "spontaneous.lead": "Their gaze slips toward the door. Without being asked, they say:",
        "spontaneous.date": "“By then, the matter was already weighing on us.”",
        "spontaneous.chain3": "“At first it almost seemed simple. Then we argued about it again. And here we still are.”",
        "rumour.cause": "The story is said to go back to day {day}. Nobody here tells the whole of it.",
        "chronicle.title": "Words from {speaker}",
        "chronicle.link": "{speaker} told me how an affair with {other} began on day {firstDay} and had consequences on day {lastDay}. It is their account, not proof.",
        "chronicle.chain": "{speaker} linked three episodes involving {other}: days {firstDay}, {middleDay} and {lastDay}. Their words, not a verdict."
    },
    es: {
        "spontaneous.lead": "Aparta la mirada hacia la puerta. Sin que preguntes nada, añade:",
        "spontaneous.date": "«Ya entonces nos pesaba aquel asunto».",
        "spontaneous.chain3": "«Al principio casi parecía sencillo. Luego volvimos a hablarlo. Y aquí seguimos, sin resolverlo».",
        "rumour.cause": "Por aquí dicen que el asunto se remonta al día {day}. Nadie cuenta toda la historia.",
        "chronicle.title": "Palabras de {speaker}",
        "chronicle.link": "{speaker} me contó cómo un asunto con {other} empezó el día {firstDay} y tuvo consecuencias el día {lastDay}. Es su versión, no una prueba.",
        "chronicle.chain": "{speaker} relacionó tres episodios con {other}: los días {firstDay}, {middleDay} y {lastDay}. Es su relato, no una sentencia."
    },
    hu: {
        "spontaneous.lead": "A tekintete az ajtó felé siklik. Kérdés nélkül megszólal:",
        "spontaneous.date": "„Ez az ügy már akkor is nyomasztott bennünket.”",
        "spontaneous.chain3": "„Eleinte egyszerűnek tűnt. Aztán újra előkerült köztünk. És még mindig itt tartunk.”",
        "rumour.cause": "A helyiek szerint az ügy {day}. napján kezdődött. Senki sem meséli el az egészet.",
        "chronicle.title": "{speaker} szavai",
        "chronicle.link": "{speaker} elmesélte, hogyan kezdődött egy ügye {other} személlyel {firstDay}. napján, és miként folytatódott {lastDay}. napján. Ez vallomás, nem bizonyíték.",
        "chronicle.chain": "{speaker} három eseményt kapcsolt össze {other} személlyel: {firstDay}., {middleDay}. és {lastDay}. napján. Ez az ő története, nem ítélet."
    }
};
for (const [lang, terms] of Object.entries(voiceCopy)) {
    setup.translations[lang] = setup.translations[lang] || {};
    for (const [key, value] of Object.entries(terms)) setup.translations[lang][`npc.voices.${key}`] = value;
}

/* v241 revised editorial vocabulary. Compact, deterministic, four-language
 * first-person recollections are built only from a genuine event chain. */
const voice241Copy = {
    "fr": {
        "lead.hard.0": "Un doigt cogne deux fois contre le bois. Puis :",
        "lead.hard.1": "La réponse arrive sans détour :",
        "lead.hard.2": "Un bref haussement d’épaules précède ces mots :",
        "lead.wary.0": "Sa voix baisse au milieu de la phrase :",
        "lead.wary.1": "Après avoir regardé derrière vous :",
        "lead.wary.2": "Un silence, puis ces mots :",
        "lead.warm.0": "Le bol est posé avec soin, et la confidence vient :",
        "lead.warm.1": "Les mots sortent doucement :",
        "lead.warm.2": "Un moment passe. Puis la voix reprend :",
        "deed.rationTheft.actor": "J’ai pris une ration à {other}.",
        "deed.rationTheft.target": "{other} m’a volé une ration.",
        "deed.theftConfrontation.actor": "J’ai demandé des comptes à {other}.",
        "deed.theftConfrontation.target": "{other} m’a demandé des comptes.",
        "deed.theftRestitution.actor": "J’ai récupéré une ration.",
        "deed.theftRestitution.target": "J’ai rendu ce que j’avais pris.",
        "deed.theftRift.actor": "C’était cassé. {other} ne me salue plus.",
        "deed.theftRift.target": "Depuis, je ne partage plus la table de {other}.",
        "deed.theftTruce.actor": "Nous avons reparlé, sans pardon.",
        "deed.theftTruce.target": "J’ai accepté de reparler. Ce n’est pas oublier.",
        "deed.rankChallenge.actor": "J’ai tenu tête à {other} devant l’équipe.",
        "deed.rankChallenge.target": "{other} m’a [[speaker|défié|défiée]] devant l’équipe.",
        "deed.rankReprisal.actor": "J’ai retenu une partie de sa paie.",
        "deed.rankReprisal.target": "Une partie de ma paie a disparu.",
        "deed.rankConcession.actor": "J’ai reculé plutôt que de punir.",
        "deed.rankConcession.target": "{other} a finalement reculé.",
        "deed.rankPact.actor": "Je pouvais encore ouvrir la bouche sans le payer.",
        "deed.rankPact.target": "Je n’avais pas repris la sanction.",
        "deed.withdrawalCare.actor": "J’ai aidé {other} à traverser le manque.",
        "deed.withdrawalCare.target": "{other} m’a apporté de l’aide contre le manque.",
        "deed.recoveryStrain.actor": "Le manque m’a repris malgré les soins.",
        "deed.recoveryStrain.target": "J’ai vu {other} lutter contre le manque.",
        "deed.recoveryProgress.actor": "J’ai tenu plus longtemps que la veille.",
        "deed.recoveryProgress.target": "{other} a commencé à retrouver des forces.",
        "deed.recoveryRelapse.actor": "J’ai vu la rechute de {other}.",
        "deed.recoveryRelapse.target": "Le manque est revenu.",
        "deed.recoveryResolve.actor": "Les mains de {other} tremblaient moins.",
        "deed.recoveryResolve.target": "J’ai pu garder mon bol sans le renverser.",
        "deed.reportPressure.actor": "J’ai porté plainte contre {other}.",
        "deed.reportPressure.target": "Une plainte contre moi a été déposée.",
        "deed.sanctionAftermath.actor": "La sanction pesait encore sur moi.",
        "deed.sanctionAftermath.target": "La sanction n’avait pas effacé ma peur."
    },
    "en": {
        "lead.hard.0": "A finger knocks twice on the wood. Then:",
        "lead.hard.1": "The reply comes without warning:",
        "lead.hard.2": "A shrug, then these words:",
        "lead.wary.0": "The voice lowers mid-sentence:",
        "lead.wary.1": "A look over your shoulder, then:",
        "lead.wary.2": "Silence first, then:",
        "lead.warm.0": "The bowl is set down carefully, and the words come:",
        "lead.warm.1": "The words are quiet:",
        "lead.warm.2": "After a moment, the voice returns:",
        "deed.rationTheft.actor": "I took a ration from {other}.",
        "deed.rationTheft.target": "{other} stole one of my rations.",
        "deed.theftConfrontation.actor": "I demanded answers from {other}.",
        "deed.theftConfrontation.target": "{other} confronted me over the food.",
        "deed.theftRestitution.actor": "I got a ration back.",
        "deed.theftRestitution.target": "I gave back what I had taken.",
        "deed.theftRift.actor": "Something had broken. {other} no longer greets me.",
        "deed.theftRift.target": "Since then, I no longer share a table with {other}.",
        "deed.theftTruce.actor": "We spoke again. Neither forgave the other.",
        "deed.theftTruce.target": "I agreed to speak. I have not forgotten.",
        "deed.rankChallenge.actor": "I stood up to {other} in front of the shift.",
        "deed.rankChallenge.target": "{other} challenged me in front of the shift.",
        "deed.rankReprisal.actor": "I docked part of their pay.",
        "deed.rankReprisal.target": "Part of my pay was withheld.",
        "deed.rankConcession.actor": "I backed down instead of punishing them.",
        "deed.rankConcession.target": "{other} finally backed down.",
        "deed.rankPact.actor": "I could still open my mouth without paying for it.",
        "deed.rankPact.target": "I had not imposed another punishment.",
        "deed.withdrawalCare.actor": "I helped {other} through withdrawal.",
        "deed.withdrawalCare.target": "{other} helped me through withdrawal.",
        "deed.recoveryStrain.actor": "Withdrawal got the better of me despite the care.",
        "deed.recoveryStrain.target": "I watched {other} struggle through withdrawal.",
        "deed.recoveryProgress.actor": "I held out longer than before.",
        "deed.recoveryProgress.target": "{other} started regaining strength.",
        "deed.recoveryRelapse.actor": "I saw {other} relapse.",
        "deed.recoveryRelapse.target": "The cravings came back.",
        "deed.recoveryResolve.actor": "{other} was shaking less.",
        "deed.recoveryResolve.target": "I could hold my bowl without spilling it.",
        "deed.reportPressure.actor": "I filed a complaint against {other}.",
        "deed.reportPressure.target": "Someone lodged a complaint against me.",
        "deed.sanctionAftermath.actor": "The censure still hung over me.",
        "deed.sanctionAftermath.target": "The censure had not taken away my fear."
    },
    "es": {
        "lead.hard.0": "Un dedo golpea dos veces la madera. Luego:",
        "lead.hard.1": "La respuesta llega sin rodeos:",
        "lead.hard.2": "Un encogimiento de hombros precede a estas palabras:",
        "lead.wary.0": "Baja la voz a mitad de frase:",
        "lead.wary.1": "Mira por encima de tu hombro y dice:",
        "lead.wary.2": "Primero, silencio. Después:",
        "lead.warm.0": "Deja el cuenco con cuidado antes de hablar:",
        "lead.warm.1": "Habla en voz baja:",
        "lead.warm.2": "Necesita un momento antes de seguir:",
        "deed.rationTheft.actor": "Le quité una ración a {other}.",
        "deed.rationTheft.target": "{other} me robó una ración.",
        "deed.theftConfrontation.actor": "Exigí explicaciones a {other}.",
        "deed.theftConfrontation.target": "{other} vino a pedirme cuentas.",
        "deed.theftRestitution.actor": "Recuperé una ración.",
        "deed.theftRestitution.target": "Devolví lo que había robado.",
        "deed.theftRift.actor": "Algo se había roto. {other} ya no me saluda.",
        "deed.theftRift.target": "Desde entonces, no comparto mesa con {other}.",
        "deed.theftTruce.actor": "Volvimos a hablar, sin perdonarnos.",
        "deed.theftTruce.target": "Acepté hablar. Eso no es olvidar.",
        "deed.rankChallenge.actor": "Me enfrenté a {other} ante todo el turno.",
        "deed.rankChallenge.target": "{other} me desafió ante todo el turno.",
        "deed.rankReprisal.actor": "Retuve parte de su salario.",
        "deed.rankReprisal.target": "Me retuvieron parte del salario.",
        "deed.rankConcession.actor": "Cedí en lugar de castigar.",
        "deed.rankConcession.target": "{other} acabó cediendo.",
        "deed.rankPact.actor": "Aún podía abrir la boca sin pagarlo.",
        "deed.rankPact.target": "Aún no había vuelto a castigar.",
        "deed.withdrawalCare.actor": "Ayudé a {other} a soportar la abstinencia.",
        "deed.withdrawalCare.target": "{other} me ayudó con la abstinencia.",
        "deed.recoveryStrain.actor": "La abstinencia volvió pese a los cuidados.",
        "deed.recoveryStrain.target": "Vi a {other} luchar contra la abstinencia.",
        "deed.recoveryProgress.actor": "Aguanté más que antes.",
        "deed.recoveryProgress.target": "{other} empezaba a recuperar fuerzas.",
        "deed.recoveryRelapse.actor": "Vi recaer a {other}.",
        "deed.recoveryRelapse.target": "Volvieron los temblores.",
        "deed.recoveryResolve.actor": "{other} temblaba menos.",
        "deed.recoveryResolve.target": "Pude sostener el cuenco sin derramarlo.",
        "deed.reportPressure.actor": "Denuncié a {other}.",
        "deed.reportPressure.target": "Presentaron una denuncia contra mí.",
        "deed.sanctionAftermath.actor": "Aún pesaba sobre mí la sanción.",
        "deed.sanctionAftermath.target": "La sanción no me había quitado el miedo."
    },
    "hu": {
        "lead.hard.0": "Kétszer koppan egy ujj a fán. Aztán:",
        "lead.hard.1": "A válasz minden kerülő nélkül érkezik:",
        "lead.hard.2": "Egy vállrándítás, majd ennyi:",
        "lead.wary.0": "A mondat közepén lehalkítja a hangját:",
        "lead.wary.1": "A hátad mögé pillant, majd megszólal:",
        "lead.wary.2": "Előbb csend, aztán:",
        "lead.warm.0": "Óvatosan leteszi a tálat, mielőtt megszólal:",
        "lead.warm.1": "Halkan mondja:",
        "lead.warm.2": "Egy pillanat kell, mire folytatja:",
        "deed.rationTheft.actor": "Elvettem egy adag ételt {other} elől.",
        "deed.rationTheft.target": "{other} ellopta az adagomat.",
        "deed.theftConfrontation.actor": "Számon kértem {other} tettét.",
        "deed.theftConfrontation.target": "{other} számon kért az étel miatt.",
        "deed.theftRestitution.actor": "Visszakaptam egy adag ételt.",
        "deed.theftRestitution.target": "Visszaadtam, amit elvettem.",
        "deed.theftRift.actor": "Valami eltört köztünk. {other} már nem köszön.",
        "deed.theftRift.target": "Azóta nem ülök egy asztalhoz {other} társaságában.",
        "deed.theftTruce.actor": "Újra beszéltünk, de nem bocsátottunk meg.",
        "deed.theftTruce.target": "Beleegyeztem, hogy beszéljünk. Nem felejtettem el.",
        "deed.rankChallenge.actor": "A műszak előtt szembeszálltam {other} akaratával.",
        "deed.rankChallenge.target": "{other} a műszak előtt szembeszállt velem.",
        "deed.rankReprisal.actor": "Visszatartottam a fizetése egy részét.",
        "deed.rankReprisal.target": "Visszatartották a fizetésem egy részét.",
        "deed.rankConcession.actor": "Engedtem, ahelyett hogy büntettem volna.",
        "deed.rankConcession.target": "{other} végül engedett.",
        "deed.rankPact.actor": "Még mindig kinyithattam a számat anélkül, hogy megfizettem volna érte.",
        "deed.rankPact.target": "Nem sújtottam újabb büntetéssel.",
        "deed.withdrawalCare.actor": "Segítettem {other} elviselni az elvonást.",
        "deed.withdrawalCare.target": "{other} segített elviselni az elvonást.",
        "deed.recoveryStrain.actor": "A gondoskodás ellenére is visszatért az elvonás.",
        "deed.recoveryStrain.target": "Láttam, ahogy {other} küzd az elvonással.",
        "deed.recoveryProgress.actor": "Tovább bírtam, mint korábban.",
        "deed.recoveryProgress.target": "{other} kezdte visszanyerni az erejét.",
        "deed.recoveryRelapse.actor": "Láttam {other} visszaesését.",
        "deed.recoveryRelapse.target": "Visszatért a sóvárgás.",
        "deed.recoveryResolve.actor": "{other} keze már kevésbé remegett.",
        "deed.recoveryResolve.target": "Már nem öntöttem ki a tál tartalmát.",
        "deed.reportPressure.actor": "Panaszt tettem {other} ellen.",
        "deed.reportPressure.target": "Panaszt tettek ellenem.",
        "deed.sanctionAftermath.actor": "Még mindig éreztem a büntetés súlyát.",
        "deed.sanctionAftermath.target": "A büntetés sem szüntette meg a félelmemet."
    }
};
for (const [lang, copy] of Object.entries(voice241Copy)) {
    for (const [key, value] of Object.entries(copy)) {
        setup.translations[lang][`npc.voices.${key}`] = value;
    }
}

/* A little hesitation, not a quest pop-up. The later answer comes from a real record. */
for (const [language, copy] of Object.entries({
    fr: "Vous alliez partir. Derrière vous, une voix :",
    en: "You start to leave. Behind you, a voice:",
    es: "Estás a punto de marcharte. Detrás de ti, una voz:",
    hu: "Már indulnál. A hátad mögül megszólal egy hang:"
})) setup.translations[language]["npc.leave242.hesitation"] = copy;
