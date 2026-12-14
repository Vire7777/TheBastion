"use strict";

/* v247: hear existing history through ordinary talk, not a new plot engine.
 * The EventLedger owns facts; Rumours owns published hearsay; StoryObjects
 * owns the toy. Only a rendered answer teaches the player a fact. */
setup.NPCStoryBridge = setup.NPCStoryBridge || {};
const SB247 = setup.NPCStoryBridge;
SB247.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
SB247.state = function () {
    const state = setup.SocialFabric.stream("npcStoryBridge247", { last: {}, told: {} });
    if (!state.last || typeof state.last !== "object") state.last = {};
    if (!state.told || typeof state.told !== "object") state.told = {};
    return state;
};
SB247.seeded = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:storyBridge247:${key}`);
SB247.canTell = function (person, stage) {
    return SB247.day() - Number(SB247.state().last[`${person.id}:${stage}`] || -1000) >= 7;
};
SB247.plushStage = function (person) {
    const toy = setup.StoryObjects && setup.StoryObjects.plush();
    if (!toy || !person || ![toy.childId, toy.motherId].includes(person.id)) return null;
    const isMother = person.id === toy.motherId;
    const day = SB247.day();
    if (day < toy.createdDay || person.alive === false) return null;
    const quarreled = Boolean(setup.EventLedger.findRecord(`story-object:${toy.id}:householdQuarrel`));
    const publicComplaint = Boolean(setup.EventLedger.findRecord(`story-object:${toy.id}:publicComplaint`));
    const returned = toy.holder && toy.holder.type === "npc" && toy.holder.id === toy.childId;
    const candidates = [];
    if (isMother) {
        const care = setup.EventLedger.forActor(person.id, { internal: true, limit: 150 })
            .filter(record => record && record.source === "npcAutonomy"
                && record.type === "withdrawalCare" && record.truth
                && String(record.truth.targetId) === String(person.id)
                && Number(record.day) >= toy.createdDay)
            .sort((a, b) => b.day - a.day)[0];
        const helper = care && setup.NPCState.personById(care.truth.actorId);
        if (helper && helper.alive !== false && Number(care.day) <= day)
            candidates.push({ stage: `care:${care.id}`, key: "story247.plush.care",
                vars: { helper: setup.StoryObjects.name(helper) }, eventId: care.id });
        if (publicComplaint && !returned)
            candidates.push({ stage: "moneyNeed", key: "story247.plush.moneyNeed",
                eventId: `story-object:${toy.id}:publicComplaint` });
        if (quarreled)
            candidates.push({ stage: "quarrel", key: "story247.plush.quarrel",
                eventId: `story-object:${toy.id}:householdQuarrel` });
        if (!returned) candidates.push({ stage: "search", key: "story247.plush.search",
            eventId: `story-object:${toy.id}:plushLost` });
    } else if (!returned) {
        candidates.push({ stage: "child", key: "story247.plush.child",
            eventId: `story-object:${toy.id}:plushLost` });
    }
    return candidates.find(item => SB247.canTell(person, item.stage)) || null;
};
SB247.gossip = function (person, location) {
    if (!setup.Rumours || !setup.WorldState.hasSeenMap()) return null;
    const day = SB247.day();
    const validSources = new Set(["npcAutonomy", "residentAccount", "livingPublic246", "lostPropertyAd", "recentEvent", "playerDecision", "youth209"]);
    const candidates = setup.Rumours.activePublishedFacts().filter(fact =>
        fact && validSources.has(fact.source) && Number(fact.day) <= day
        && !setup.Rumours.knowledge(fact.id)
        && setup.Rumours.locationWeight(fact, location) >= 0.6
        && (!fact.expiresDay || Number(fact.expiresDay) >= day));
    if (!candidates.length) return null;
    candidates.sort((a, b) => setup.Rumours.streetScore(b, location) - setup.Rumours.streetScore(a, location)
        || String(a.id).localeCompare(String(b.id)));
    const top = candidates.slice(0, 4);
    const serial = setup.NPC.currentConversationSession(person)?.serial || 0;
    const index = Math.floor(SB247.seeded(`rumour:${day}:${person.id}:${serial}`) * top.length);
    return top[Math.min(index, top.length - 1)];
};
/* v249: ordinary talk retains temperament and a per-speaker formulation
 * cooldown. It reports no invented event and grants no player knowledge. */
SB247.ordinary = function (person,result,topic,serial) {
    const mood=setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
    const key=`${person.id}:${topic}:${mood}`;
    const state=SB247.state(), previous=state.told[key] || {};
    // v047: five separately written voices per temperament, reducing the
    // overused fallback phrases noted in the independent 45-day audit.
    const count = 5;
    let index=Math.floor(SB247.seeded(`ordinary249:${topic}:${mood}:${person.id}:${SB247.day()}:${serial}`)*count);
    if (index===previous.index && SB247.day()-Number(previous.day||0)<12)
        index=(index+1+(serial%2))%count;
    return {...result,text:setup.t(`story249.ordinary.${topic}.${mood}.${index}`),
        _npcStoryBridge247:{kind:"ordinary",personId:person.id,topic,mood,index,observed:false}};
};
SB247.decorate = function (person, result, context) {
    if (!person || !result || !result._ordinaryTopic247 || result._npcPrivate245
        || result._npcStoryVoice || result._npcLivedReaction || result._eventLedgerConversation
        || result._npcStoryBridge247 || result._npcBiography248 || result._npcAftermath017 || result.endConversation || result.mode
        || person.alive === false) return null;
    if (!setup.WorldState.hasSeenMap()) return null;
    const topic = result._ordinaryTopic247;
    const serial = setup.NPC.currentConversationSession(person)?.serial || 0;
    // Stories directly lived by this speaker take precedence over third-party gossip.
    const stage = SB247.plushStage(person);
    if (stage && (topic === "wellbeing" || topic === "bastion")
        && SB247.seeded(`personal:${SB247.day()}:${person.id}:${stage.stage}:${serial}`) < 0.80) {
        const text = setup.t(stage.key, stage.vars || {});
        return Object.assign({}, result, { text,
            _npcStoryBridge247: { kind: "personal", personId: person.id,
                stage: stage.stage, eventId: stage.eventId, toyId: setup.StoryObjects.plush()?.id,
                observed: false } });
    }
    if (topic === "wellbeing") return SB247.ordinary(person,result,topic,serial);
    if (topic !== "bastion") return null;
    const location = Number(context && context.playerLocation) || Number(setup.WorldState.locationId()) || 4;
    const fact = SB247.gossip(person, location);
    if (!fact || SB247.seeded(`gossip:${SB247.day()}:${person.id}:${serial}`) > 0.55) {
        return SB247.ordinary(person,result,topic,serial);
    }
    const key = setup.Rumours.renderKeyFor(fact, "street");
    const intros = ["story248.gossip.1", "story248.gossip.2", "story248.gossip.3", "story248.gossip.4"];
    const introIndex = Math.floor(SB247.seeded(`gossipIntro:${person.id}:${SB247.day()}:${serial}`) * intros.length);
    return Object.assign({}, result, { text: `${setup.t(intros[Math.min(introIndex, intros.length - 1)])} ${setup.t(key, fact.values || {})}`,
        _npcStoryBridge247: { kind: "gossip", personId: person.id,
            factId: fact.id, key, observed: false } });
};
SB247.observeDisplayed = function (result, visibleText) {
    const meta = result && result._npcStoryBridge247;
    if (!meta || meta.observed || String(result.text || "") !== String(visibleText || "")) return false;
    meta.observed = true;
    if (meta.kind === "ordinary") {
        SB247.state().told[`${meta.personId}:${meta.topic}:${meta.mood}`]={index:meta.index,day:SB247.day()};
        return true;
    }
    if (meta.kind === "gossip") {
        const fact = setup.Rumours.activePublishedFacts().find(item => item.id === meta.factId);
        if (!fact) return false;
        setup.Rumours.recordKnowledge(Object.assign({}, fact, { key: meta.key }), "conversation", "heard");
        return true;
    }
    if (meta.kind !== "personal") return false;
    SB247.state().last[`${meta.personId}:${meta.stage}`] = SB247.day();
    if (meta.toyId) {
        const toy = setup.StoryObjects.get(meta.toyId);
        if (toy) setup.StoryObjects.learn("loss", toy);
    }
    if (meta.eventId && setup.EventLedger.findRecord(meta.eventId))
        setup.EventLedger.teach(meta.eventId, "player", { sourceId: meta.personId,
            evidenceKind: "testimony", kind: "personalAccount", dayHeard: SB247.day() });
    return true;
};
setup.ConversationProviders.register({ id: "npc-story-bridge-247", priority: 28,
    decorateResult(person, result, context) { return SB247.decorate(person, result, context); }
});
const sb247Copy = {
    en: {
        "bastion.gossip": "People have also been saying this lately:",
        "plush.search": "You haven't found an old stuffed toy, have you? My daughter lost hers. We're still looking.",
        "plush.quarrel": "My daughter loses everything she's trusted with. I lost my temper with her. That didn't help either of us.",
        "plush.moneyNeed": "I've barely any tokens left. If you could lend me something, I would remember it.",
        "plush.care": "Do you know {helper}? That person helped me when I could barely stand. I won't forget it.",
        "plush.child": "I lost my toy. Mum's cross. I don't dare go home without it.",
        "plush.ad": "LOST PROPERTY — {mother} seeks an old stuffed toy belonging to her daughter. Please return it if found."
    }
};
for (const [lang, copies] of Object.entries(sb247Copy))
    for (const [key, value] of Object.entries(copies))
        setup.translations[lang][`story247.${key}`] = value;

/* Short neutral answers when a resident has no specific news to share.
 * No hidden source is published and no invented gossip is created. */
for (const [lang, texts] of Object.entries({
    en: {
        "gossip.1":"Someone told me this:", "gossip.2":"I wasn't there myself. This is what I heard:", "gossip.3":"Whether it's true or not, here's the story going around:", "gossip.4":"The neighbours are still talking about this:",
        "bastion.quiet.0":"“Mostly I hear people counting their rations. No other news to tell you.”",
        "bastion.quiet.1":"“The workshops are running and the guards make their rounds. I haven't heard much else.”",
        "bastion.quiet.2":"“Ask someone at the market. I'm busy with my work.”",
        "bastion.quiet.3":"“It's hard to know what's true. I have nothing definite to tell you today.”",
        "wellbeing.0":"“I've had better days. But I'm still here.”",
        "wellbeing.1":"“A little tired. That's all I want to say for now.”",
        "wellbeing.2":"“Depends on the hour. Tomorrow may be different.”",
        "wellbeing.3":"“I'm holding on. Maybe we'll speak again.”"
    }
})) for (const [key,value] of Object.entries(texts)) setup.translations[lang][`story248.${key}`]=value;
