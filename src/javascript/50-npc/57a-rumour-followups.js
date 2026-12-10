"use strict";

/* v242: the rumour already heard by the PLAYER can become a precise question
 * for its real adult participants. No story identity, social cause or quest is
 * invented here: the source of truth remains EventLedger and Rumours. The
 * participant's words only become player knowledge when rendered in the DOM.
 * Cases governed by NarrativeOpportunities retain their existing questioning
 * and interventions instead of gaining a competing dossier. */
setup.NPCRumourFollowups = setup.NPCRumourFollowups || {};
const RF242 = setup.NPCRumourFollowups;
RF242.ensure = function () {
    const state = setup.SocialFabric.stream("npcRumourFollowups242", { attempts: {} });
    if (!state.attempts || typeof state.attempts !== "object") state.attempts = {};
    const keys = Object.keys(state.attempts);
    if (keys.length > 160) for (const key of keys) {
        if (setup.SocialFabric.day() - Number(state.attempts[key].day || 0) > 35) delete state.attempts[key];
    }
    return state;
};
RF242.attemptKey = (id, personId) => `${String(id)}:${String(personId)}`;
RF242.available = function (person) {
    if (!setup.NPCLife.adult(person) || !setup.NPCAutonomy.available(person)) return [];
    const knowledge = setup.Rumours.ensure().knowledge;
    const candidates = [];
    for (const [rumourId, heard] of Object.entries(knowledge)) {
        if (!rumourId.startsWith("social:") || !heard) continue;
        const id = rumourId.slice(7);
        const event = setup.EventLedger.findRecord(id);
        if (!event || event.source !== "npcAutonomy" || !event.truth
            || !Array.isArray(event.actorIds) || !event.actorIds.includes(person.id)
            || setup.SocialFabric.day() - Number(event.day) > 90 || setup.SocialFabric.day() < Number(event.day)
            || !setup.NPCStoryVoices.valid(person, event, 0)) continue;
        // A malicious rumour does not acquire the status of truth by a new
        // shortcut. The investigative provider already owns these claims.
        if (setup.NarrativeOpportunities.SUPPORTED.includes(String(heard.lastValues && heard.lastValues.claimKind || event.type))) continue;
        const remembered = setup.EventLedger.findRecord(event.id);
        if (remembered.perceptions && remembered.perceptions.player
            && remembered.perceptions.player.firsthand === true) continue;
        const attempt = RF242.ensure().attempts[RF242.attemptKey(id, person.id)];
        if (attempt && (Number(attempt.day) === setup.SocialFabric.day() || Number(attempt.count) >= 3)) continue;
        const otherId = String(event.truth.actorId) === String(person.id)
            ? String(event.truth.targetId) : String(event.truth.actorId);
        const other = setup.NPCAutonomy.person(otherId);
        if (!setup.NPCLife.adult(other)) continue;
        candidates.push({ id, event, other, heardDay: Number(heard.lastHeardDay) || 0 });
    }
    return candidates.sort((a,b)=>b.heardDay-a.heardDay || b.event.day-a.event.day || a.id.localeCompare(b.id)).slice(0,3);
};
RF242.ask = function (person, eventId) {
    const item = RF242.available(person).find(item => item.id === eventId);
    if (!item) return { text: setup.t("npc.rumour242.unavailable"), chronicle: false };
    const event = item.event;
    const state = RF242.ensure();
    const attempt = state.attempts[RF242.attemptKey(eventId, person.id)];
    const count = attempt ? Number(attempt.count) || 0 : 0;
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    const fear = setup.NPCBehaviour.dimension(person, "fearfulness");
    const willingness = Math.max(0.16, Math.min(0.86,
        (String(event.truth.targetId) === String(person.id) ? 0.66 : 0.46)
        + trust / 260 - fear / 560 + count * 0.12));
    const roll = setup.RNG.unitFrom(`npc-rumour242:${event.id}:${person.id}:${setup.SocialFabric.day()}:${count}`);
    const willing = roll < willingness;
    const account = willing ? (setup.NPCContinuity.is(event.type)
        ? setup.NPCContinuity.ask(person, eventId, {preview:true, knownRumour:true})
        : setup.NPCAutonomy.ask(person, eventId, {preview:true, knownRumour:true})) : null;
    const candid = Boolean(account && account.key && account.values && account.otherId);
    const evasiveIndex = Math.floor(setup.RNG.unitFrom(
        `${setup.RNG.ensure().seed}:rumour248:${event.id}:${person.id}:${count}`)*4);
    const evasiveKey = ["story248.rumour.evasive.0", "story248.rumour.evasive.1",
        "story248.rumour.evasive.2", "story248.rumour.evasive.3"][Math.max(0,Math.min(3,evasiveIndex))];
    const text = candid ? setup.t("npc.rumour242.preface") + " " + account.text : setup.t(evasiveKey);
    return { text, chronicle: false, _npcRumour242: {
        eventId, personId: person.id, otherId: item.other.id, day: setup.SocialFabric.day(),
        attempt: count, candid, key: candid ? account.key : null,
        values: candid ? account.values : null, observed: false
    } };
};
RF242.observeDisplayed = function (result, visibleText, renderedPerson) {
    const meta = result && result._npcRumour242;
    if (!setup.SocialFabric.wasRenderedTo({result, visibleText, renderedPerson,
        meta, speakerId:meta?.personId})) return false;
    const person = setup.NPCAutonomy.person(meta.personId);
    const event = setup.EventLedger.findRecord(meta.eventId);
    if (!setup.NPCLife.adult(person) || !event || event.source !== "npcAutonomy"
        || !Array.isArray(event.actorIds) || !event.actorIds.includes(meta.personId)
        || !setup.Rumours.knowledge(`social:${meta.eventId}`) || Number(meta.day) !== setup.SocialFabric.day()) return false;
    const current = RF242.ensure();
    const key = RF242.attemptKey(meta.eventId, meta.personId);
    const old = current.attempts[key];
    if (old && Number(old.day) === setup.SocialFabric.day()) return false;
    if (meta.candid) {
        // Validate the named person against the underlying event before
        // teaching any testimony. Never trust an arbitrary prepared otherId.
        const other = setup.NPCAutonomy.person(meta.otherId);
        if (!setup.NPCLife.adult(other) || other.id === person.id
            || ![event.truth?.actorId,event.truth?.targetId].includes(other.id)) return false;
        if (!setup.SocialFabric.publishSpoken({eventId:event.id,
            perception:{key:meta.key, values:meta.values, firsthand:true,
                evidenceKind:"testimony", sourceId:meta.personId, level:2,
                reliability:"personalAccount"}, namedIds:[other.id]})) return false;
        if (setup.NPCContinuity.is(event.type) && setup.NPCStoryVoices)
            setup.NPCStoryVoices.rememberAccount(person, event, other);
    }
    meta.observed = true;
    current.attempts[key] = { day: setup.SocialFabric.day(), count: (old ? Number(old.count) || 0 : 0) + 1 };
    return true;
};
setup.ConversationProviders.register({
    id: "npc-rumour-followups-242", priority: 21,
    actionGroups(person) {
        const relevant = RF242.available(person);
        return relevant.length ? [{ headingKey:"conversation.category.discussion",
            actions: relevant.map(item => ({
                id: `npcRumour242:ask:${item.id}`,
                label: setup.t("npc.rumour242.ask", {other: setup.World.personName(item.other)}),
                cssClass: "is-discussion"
            })) }] : [];
    },
    resolveAction(person, id) {
        const prefix = "npcRumour242:ask:";
        if (!String(id).startsWith(prefix)) return undefined;
        return RF242.ask(person, String(id).slice(prefix.length));
    }
});

const rumour242Copy = {
    fr: ["Revenir sur cette histoire avec {other}", "Vous évoquez les propos entendus. La réponse vient, après une hésitation :", "« Les gens parlent. Moi, je ne vous dois pas d'explications. »", "Cette histoire ne peut plus être abordée ici."],
    en: ["Ask about that affair with {other}", "You mention what people have been saying. After a pause, the answer comes:", "“People talk. I don't owe you an explanation.”", "This affair cannot be discussed here now."],
    es: ["Preguntar por el asunto con {other}", "Mencionas lo que se comenta. Tras una pausa, llega la respuesta:", "«La gente habla. No te debo explicaciones». ", "Ahora no es posible hablar de este asunto aquí."],
    hu: ["Rákérdezni az ügyre {other} személlyel", "Szóba hozod, amit az emberek beszélnek. Rövid hallgatás után válaszol:", "„Az emberek beszélnek. Nem tartozom magyarázattal.”", "Erről az ügyről most itt nem lehet beszélni."]
};
for (const [language, lines] of Object.entries(rumour242Copy)) {
    const terms = setup.translations[language];
    for (const [i, name] of ["ask", "preface", "evasive", "unavailable"].entries())
        terms[`npc.rumour242.${name}`] = lines[i];
}

for (const [lang,answers] of Object.entries({
    fr:["« Je n'ai aucune raison de vous expliquer cela. »","« Les autres parlent beaucoup. Ils ne savent pas tout. »","« Je n'ai pas oublié. Mais je ne vais pas vous raconter cette affaire ici. »","« Si vous voulez comprendre, demandez aussi à l'autre personne. »"],
    en:["“I have no reason to explain that to you.”","“People talk a lot. They don't know everything.”","“I haven't forgotten, but I won't discuss it here.”","“If you want to understand, ask the other person too.”"],
    es:["«No tengo por qué explicarle eso». ","«Los demás hablan mucho. No lo saben todo». ","«No lo he olvidado, pero no hablaré de ello aquí». ","«Si quiere entenderlo, pregunte también a la otra persona». "],
    hu:["„Nem tartozom magyarázattal.”","„Az emberek sokat beszélnek. Nem tudnak mindent.”","„Nem felejtettem el, de itt nem beszélek róla.”","„Ha érteni akarja, kérdezze meg a másikat is.”"]
})) answers.forEach((text,index)=>{setup.translations[lang][`story248.rumour.evasive.${index}`]=text;});
