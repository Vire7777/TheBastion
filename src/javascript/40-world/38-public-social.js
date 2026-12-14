"use strict";

/* v244: A public encounter is a NEW witnessed consequence of an ACTUAL old
 * deed, not a replay of the old deed and never evidence of private motives.
 * It occupies an ordinary 5-percent slot, with no additional public roll. */
setup.PublicSocial = setup.PublicSocial || {};
const PS244 = setup.PublicSocial;
PS244.VISIBLE = Object.freeze(["quarrel", "theftConfrontation", "rankChallenge"]);
PS244.MAX_AGE_DAYS = 10;
PS244.isAdultHere = function (person, locationId) {
    return Boolean(person && person.alive !== false && setup.NPCLife.adult(person)
        && person.state && Number(person.state.currentLocation) === Number(locationId));
};
PS244.candidates = function (context = {}) {
    const location = Number(context.locationId) || Number(setup.WorldState.locationId());
    if (!setup.World.locations[location] || !setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(setup.World.locations[location].passage)) return [];
    const day = setup.WorldState.currentDay();
    const ledger = setup.EventLedger.ensure();
    const records = [...Object.values(ledger.archive || {}), ...(ledger.records || [])];
    return records.filter(r => r && r.source === "npcAutonomy" && PS244.VISIBLE.includes(r.type)
        && Number(r.day) <= day
        && day - Number(r.day) <= PS244.MAX_AGE_DAYS
        && !setup.EventLedger.has(`public244:${r.id}`)
        && Array.isArray(r.actorIds) && r.actorIds.length === 2
        && r.actorIds.every(id => PS244.isAdultHere(setup.NPCState.personById(id), location)))
        .sort((a, b) => b.serial - a.serial);
};
PS244.names = function (instance) {
    return (instance.actorIds || []).map(id => setup.NPCState.personById(id));
};
PS244.sceneKey = function (kind) {
    return `story244.public.scene.${kind}`;
};
PS244.open = function (instance) {
    const original = setup.EventLedger.findRecord(instance.originId);
    const [a,b] = PS244.names(instance);
    const location = Number(setup.WorldState.locationId());
    // A delayed modal must not manufacture the presence of people who left.
    const age = original ? setup.WorldState.currentDay() - Number(original.day) : -1;
    if (!original || age < 0 || age > PS244.MAX_AGE_DAYS || !a || !b || !PS244.isAdultHere(a,location)
        || !PS244.isAdultHere(b,location)) {
        return setup.ContextEvents.showResult(instance, { title: setup.t("story244.public.title"),
            text: setup.t("story244.public.departed"), tone: "neutral", outcome: "missed" });
    }
    const vars = {actor: setup.NPC.displayName(a), target: setup.NPC.displayName(b),
        genders: {actor:a.sex, target:b.sex}};
    setup.ContextEvents.openScene(setup.t("story244.public.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(PS244.sceneKey(original.type), vars), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        for (const [label,choice] of [["watch","watch"],["sideA","sideA"],
            ["sideB","sideB"],["mediate","mediate"],["leave","leave"]]) {
            setup.ContextEvents.addButton(actions, setup.t(`story244.public.${label}`,
                {name: label === "sideA" ? vars.actor : vars.target}),
                () => PS244.resolve(instance, choice));
        }
        content.appendChild(actions);
    }, "public-social-244");
    // Only the newly visible confrontation, not its secret origin, was seen.
    setup.EventLedger.emit({ id:`public244:${original.id}`, source:"context", family:"socialEncounter",
        type:"publicConfrontation", actorIds: [a.id,b.id], witnessIds:[a.id,b.id], knownTo:["player"],
        locationId:location, threadId:original.threadId || `npc-public:${original.id}`,
        truth: {reasonEventId:original.id, publicKind: original.type},
        perceptions:{player:{evidenceKind:"observation", level:1,
            reliability:"witnessedPresentDispute", reasonEventId:original.id}} });
};
PS244.resolve = function (instance, choice) {
    const [a,b] = PS244.names(instance);
    const state = setup.ContextEvents.ensure();
    if (!a || !b || !state.activeEvent || state.activeEvent.instanceId !== instance.instanceId
        || state.history.some(h=>h.instanceId===instance.instanceId)) return false;
    let outcome=choice;
    if (choice === "sideA") {
        setup.SocialActions.changeRelation(a,{trust:4,affinity:3,familiarity:3});
        setup.SocialActions.changeRelation(b,{trust:-5,resentment:5,familiarity:2});
    } else if (choice === "sideB") {
        setup.SocialActions.changeRelation(b,{trust:4,affinity:3,familiarity:3});
        setup.SocialActions.changeRelation(a,{trust:-5,resentment:5,familiarity:2});
    } else if (choice === "mediate") {
        const chance = setup.RNG.unitFrom(`public244:mediate:${instance.instanceId}`);
        outcome = chance < 0.38 ? "mediationAccepted" : "mediationRejected";
        setup.SocialActions.changeRelation(a, outcome === "mediationAccepted"
            ? {familiarity:3,trust:1} : {familiarity:2,trust:-2});
        setup.SocialActions.changeRelation(b, outcome === "mediationAccepted"
            ? {familiarity:3,trust:1} : {familiarity:2,trust:-2});
    }
    return setup.ContextEvents.showResult(instance, {
        title:setup.t("story244.public.title"), text:setup.t(`story244.public.result.${outcome}`),
        tone: ["sideA","sideB","mediationRejected"].includes(outcome)?"bad":"neutral",
        outcome, details:{ reasonEventId:instance.originId, publicChoice:choice }
    });
};
setup.ContextEvents.register({
    id:"resident_public_echo_244", family:"resident_public_echo", weight:2,
    difficultyTone:"neutral", repeatPolicy:"repeatable",
    isEligible(context) {
        const passage = String(context && context.passage || (typeof State!=="undefined"?State.passage:""));
        return setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(passage)
            && PS244.candidates(context).length>0;
    },
    weightModifier(context) {
        // Keep public echoes below ~25% of all events when other eligible
        // public content exists; never suppress the original 5-percent roll.
        const others = setup.ContextEvents.eligibleDefinitions(context)
            .filter(d=>d.id!=="resident_public_echo_244");
        const otherWeight = others.reduce((sum,d)=>sum+setup.ContextEvents.eventWeight(d,context),0);
        return otherWeight>0 ? Math.min(1,otherWeight/6):1;
    },
    createInstance(context) {
        const eligible=PS244.candidates(context);
        if (!eligible.length) return null;
        const idx=Math.floor(setup.RNG.next("public244-selection")*eligible.length);
        const origin=eligible[idx];
        return {originId:origin.id,actorIds:origin.actorIds.slice(),sourceKind:origin.type};
    },
    open(instance) { return PS244.open(instance); }
});
const public244Texts={
  "en": {
    "title": "Tension in the district",
    "quarrel": "In the square, {actor} and {target} are arguing so loudly that people have to walk around them.\n\n\"Will you let me finish one sentence?\"\n\"When you've got something new to say.\"\n\nA neighbour reminds them that others need to get through. Both answer \"one minute\" at exactly the same time. Several onlookers claim to know what happened earlier, but none of their accounts match. The two arguing seem angriest about being contradicted in public.",
    "theftConfrontation": "In the middle of the passage, {actor} confronts {target} about a missing ration.\n\n\"You were there when I put it down.\"\n\"I was there when you looked for it, too. Doesn't make me a thief.\"\n\nA woman carrying a basket stops.\n\"You're blocking the whole street over one ration?\"\n\"Over finding out where it went!\"\n\nNo one offers proof. You didn't see a theft — if there was one. But both are already talking as though giving way in front of witnesses would be unbearable.",
    "rankChallenge": "{actor} stops in front of {target}, close enough to force the other to look up.\n\n\"You talk to me like I have to keep my head down. Do we really need an audience for this?\"\n\"And what are you doing now?\"\n\nSomeone in the crowd laughs, then quickly stops. The challenger glances around before looking back at the other.\n\n\"I'm just asking you to speak to me differently.\"\n\"Then ask differently.\"\n\nPeople wait. Neither wants to lower their voice first.",
    "watch": "Watch without intervening",
    "sideA": "Side with {name}",
    "sideB": "Side with {name}",
    "mediate": "Try to calm them",
    "leave": "Walk away",
    "departed": "The argument is over by the time you arrive. You move on.",
    "result": {
      "watch": "You stay a few steps away. Someone asks quietly whose side you're on. You say you're watching. They shrug and go back to listening. The argument continues without your help.",
      "sideA": "You take a side in front of everyone. The person you support immediately repeats their argument, only louder. The other snaps, \"Oh, now there's two of you. What's that supposed to prove?\" You've gained an ally in the dispute and offended the other side.",
      "sideB": "You agree with the other party. They barely have time to thank you before someone asks what business this is of yours. There are now three voices arguing, and none seems interested in hearing the other two.",
      "mediate": "You try to get them to speak one at a time. They look at you as though you've just assigned them extra work. Whether they'll listen remains to be seen.",
      "mediationAccepted": "You get them to take turns. By the third exchange, one finally admits to having misheard a sentence. The other doesn't seize the chance to mock them. That's almost more surprising. They part without an agreement, but stop shouting at each other in front of passers-by.",
      "mediationRejected": "\"Were you even there?\" one demands.\n\"Forget it,\" says the other. \"They don't know either.\"\n\nYou try once more. They move you aside and resume their quarrel, now with one extra complaint: your interference.",
      "leave": "You keep walking. Behind you, someone asks to be allowed through with a basket. The argument doesn't even pause to answer."
    }
  }
};
for (const [lang, group] of Object.entries(public244Texts)) {
    for (const [key,value] of Object.entries(group)) {
        if (key==="result") for(const [suffix,line] of Object.entries(value))
            setup.translations[lang][`story244.public.result.${suffix}`]=line;
        else setup.translations[lang][`story244.public.${key==='quarrel'||key==='theftConfrontation'||key==='rankChallenge'?'scene.':''}${key}`]=value;
    }
}
