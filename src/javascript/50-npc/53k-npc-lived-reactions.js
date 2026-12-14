"use strict";

/* v240 — A resident's own life, not a floating line of flavour text.
 * - Decisions the player REALLY took leave durable memories in the adults who
 *   directly experienced them (never an omniscient neighbourhood reaction).
 * - At a later encounter, those adults may refer to the dated decision in
 *   distinct voices; hostile witnesses need not be grateful or cooperative.
 * - The resident's existing personality and the type of an actual witnessed
 *   social incident colour their account. There is no invented backstory.
 * - Nothing is "heard" until the conversation paragraph is in the DOM.
 */
setup.NPCLivedReactions = setup.NPCLivedReactions || {};
const L = setup.NPCLivedReactions;
L.VERSION = 1;
L.MAX_DAILY = 3;
L.ELIGIBLE_ACTIONS = Object.freeze(["help", "redeem", "mediate", "report", "confront", "bargain", "silence"]);
L.SAFE_MEMORIES = Object.freeze({
    gift: "gift", sharedJoke: "gift", cruelJoke: "insult", insult: "insult",
    spatOn: "insult", intimidated: "threat", extorted: "threat",
    playerRefusedRacket: "defiance", playerStoodGround: "defiance",
    playerCounterThreatened: "defiance", scammed: "betrayal",
    pickpocketed: "betrayal", targetedByRumor: "betrayal",
    favorRefused: "betrayal", favorHonoured: "gift"
});
L.state = function () {
    const state = setup.SocialFabric.stream("npcLivedReactions240", { version: 1, day: 0, daily: 0, last: {}, heard: {} });
    if (!state.last || typeof state.last !== "object") state.last = {};
    if (!state.heard || typeof state.heard !== "object") state.heard = {};
    if (state.day !== setup.SocialFabric.day()) { state.day = setup.SocialFabric.day(); state.daily = 0; }
    state.version = 1;
    return state;
};
L.temper = function (person) {
    if (!setup.NPCLife.adult(person)) return "wary";
    const dimension = key => setup.NPCBehaviour.dimension(person, key);
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    if (dimension("dominance") >= 62 || dimension("vindictiveness") >= 73) return "hard";
    if (dimension("fearfulness") >= 62 || trust < -15) return "wary";
    if (dimension("compassion") >= 56 && trust >= -10) return "warm";
    return "wary";
};
L.memoryWitnesses = function (item, record) {
    if (!item || !record || !record.truth || !L.ELIGIBLE_ACTIONS.includes(record.truth.choice)) return [];
    const action = record.truth.choice, outcome = record.truth.outcome;
    const actor = item.actor, target = item.target;
    if (!setup.NPCLife.adult(actor) || !setup.NPCLife.adult(target)) return [];
    // Only the victim knows the direct handover. The holder may have learned
    // about their subordinate's support, but not all consequences are public.
    switch (action) {
    case "help": return [{ person: target, role: "target", type: "playerHelped" },
        ...(record.truth.publicWitnessed === true
            ? [{ person: actor, role: "actor", type: "playerIntervened" }] : [])];
    case "redeem": return [{ person: target, role: "target", type: "playerPaidDebt" },
        { person: actor, role: "actor", type: "playerSettledDebt" }];
    case "mediate": return [{ person: actor, role: "actor", type: "playerMediated" },
        { person: target, role: "target", type: "playerMediated" }];
    case "report": return [
        ...(outcome === "upheld" || outcome === "wronglyUpheld"
            ? [{ person: actor, role: "actor", type: "playerReportedMe" }] : []),
        ...(outcome === "upheld" ? [{ person: target, role: "target", type: "playerReportedCase" }] : [])
    ];
    case "confront": return [{ person: actor, role: "actor", type: "playerConfrontedMe" }];
    case "bargain": case "silence": return [{ person: actor, role: "actor", type: "playerPressuredMe" }];
    default: return [];
    }
};
L.noteChoice = function (item, record) {
    // Called ONLY for a committed action, never when a case is just offered.
    // Memory is direct experience; an unknown intermediary cannot be taught
    // the secret bargain. The player does not learn any of these private tags.
    if (!record || record.source !== "narrativeOpportunities") return 0;
    let count = 0;
    L.memoryWitnesses(item, record).forEach(({ person, type, role }) => {
        const memory = setup.NPCMemory.ensure(person);
        const source = `playerDecision:${record.id}`;
        if (memory.entries.some(entry => entry.source === source)) return;
        const gratitude = ["playerHelped", "playerPaidDebt", "playerSettledDebt", "playerReportedCase"].includes(type);
        const mixed = type === "playerMediated";
        const positive = gratitude || (mixed && record.truth.outcome === "mediated");
        // These are *NPC perceptions*, not proof the player is morally good.
        setup.NPCMemory.record(person, { source, type,
            valence: positive ? 1 : -1,
            weight: gratitude && role === "target" && ["help", "redeem"].includes(record.truth.choice)
                ? ({minor:3,material:7,turning:10}[record.truth.socialImpact] || 5)
                : gratitude ? 5 : mixed ? 3 : role === "actor" ? 6 : 4,
            tags: type === "playerSettledDebt" ? ["money", "deal"] : gratitude ? ["obligation", "kindness"] : mixed ? ["intervention"] : ["interference", "hostility"],
            fromEventLedger: true });
        count++;
    });
    return count;
};
L.decisionReaction = function (person, record, original) {
    if (!record || !record.truth || !original || !original.truth || !setup.NPCLife.adult(person)) return null;
    if (record.source !== "narrativeOpportunities" || !L.ELIGIBLE_ACTIONS.includes(record.truth.choice)) return null;
    const actorId = String(original.truth.actorId || ""), targetId = String(original.truth.targetId || "");
    const speaker = String(person.id);
    if (speaker !== actorId && speaker !== targetId) return null;
    const role = speaker === actorId ? "actor" : "target";
    const action = record.truth.choice, outcome = record.truth.outcome;
    // A victim cannot react to a secret bargain with the superior, nor to a
    // confidential Council report that was thrown away.
    if (["bargain", "silence", "confront"].includes(action) && role !== "actor") return null;
    // The superior cannot recall money handed over elsewhere if they never
    // witnessed it. A private gift has no omniscient adverse witness.
    if (action === "help" && role === "actor" && record.truth.publicWitnessed !== true) return null;
    if (action === "report" && (outcome === "dismissed" || (role === "target" && outcome !== "upheld"))) return null;
    let stem;
    if (action === "help") stem = `help.${role}.${L.temper(person)}`;
    else if (action === "redeem") stem = `redeem.${role}`;
    else if (action === "mediate") stem = outcome === "mediated" ? "mediate.mended" : "mediate.failed";
    else if (action === "report") stem = role === "target" ? "report.target" :
        outcome === "wronglyUpheld" ? "report.actor.innocent" : "report.actor.upheld";
    else if (action === "confront") stem = outcome === "confronted" ? "confront.ended" : "confront.unresolved";
    else stem = ["bargain", "silence"].includes(outcome) ? "pressure.paid" : "pressure.refused";
    const age=setup.SocialFabric.day()-Number(record.day);
    const aid=(action==="help" || action==="redeem") && role==="target";
    const significance=aid ? (record.truth.socialImpact||"legacy") : "other";
    // Important deeds may surface at several separated periods of life,
    // never at every meeting. Minor gifts are at most one small recollection.
    const phase=significance==="turning" ? age<=14 ? 0 : age<=60 ? 1 : 2
        : significance==="material" ? age<=18 ? 0 : 1 : 0;
    const lifetime=significance==="turning"?180:significance==="material"?95:aid?25:110;
    if (aid && age>lifetime) return null;
    if (aid && significance==="turning") stem=action==="redeem" ? "redeem.target.turning" : "help.target.turning";
    else if (aid && significance==="material") stem=action==="redeem" ? "redeem.target.material" : "help.target.material";
    return { kind:"decision",eventId:record.id,
        id:`decision:${record.id}:${speaker}${aid&&significance!=="legacy"?`:period${phase}`:""}`,
        age, phase, significance,
        priority:(aid&&significance==="minor"?8:aid&&significance==="turning"?21:15)
            +(role==="target"?3:0)+Number(record.day)/250,
        day:Number(record.day),stem,values:{day:Number(record.day),
            amount:Math.max(0,Number(record.truth.amount??record.truth.tokens)||0)} };
};
// Only a person who ACTUALLY heard an existing neighbour's account can talk
// about the player's role. No citywide omniscient reputation and no extra
// copy of the facts: the gossip's original event remains in EventLedger.
L.hearsayReaction = function(person, hearsay) {
    if (!hearsay || hearsay.source!=="socialRipple" || !hearsay.truth?.hearsay
        || !hearsay.actorIds?.includes(person.id)) return null;
    const original=setup.EventLedger.findRecord(hearsay.truth.sourceEventId);
    if (!original || original.source!=="narrativeOpportunities"
        || !["help","redeem"].includes(original.truth?.choice)
        || original.truth?.socialImpact==="minor"
        || !setup.EventLedger.knows(original.id,`npc:${person.id}`)) return null;
    const victimId=String(original.actorIds?.[1]||"");
    const beneficiary=setup.NPCState.personById(victimId);
    if (!beneficiary || !setup.SocialFabric.present(beneficiary) || victimId===person.id) return null;
    const age=setup.SocialFabric.day()-Number(hearsay.day);
    if (age<1 || age>65) return null;
    const stance=hearsay.truth.stance;
    if (!["friendly","hostile","reserved"].includes(stance)) return null;
    return {kind:"hearsay",id:`gossip:${hearsay.id}:${person.id}`,day:hearsay.day,
        age,priority:12+(stance==="hostile"?3:0)+Number(hearsay.day)/300,
        stem:`gossip.${original.truth.choice}.${stance}`,eventId:original.id,namedId:victimId,
        values:{name:setup.World.personName(beneficiary)}};
};
L.select = function (person) {
    if (!person || person.alive === false || !setup.WorldState.hasSeenMap()) return null;
    const s = L.state();
    if (s.daily >= L.MAX_DAILY || Number(s.last[person.id]) + 5 > setup.SocialFabric.day()) return null;
    const candidates = [];
    if (setup.NPCLife.adult(person)) {
        // Decisions are indexed by the already existing bounded case file.
        const entries = setup.NarrativeOpportunities.ensure().decisions;
        for (const choice of entries) {
            const original = setup.EventLedger.findRecord(choice.id);
            if (!original) continue;
            const actions = new Set(Array.isArray(choice.used) ? choice.used : []);
            if (choice.choice) actions.add(choice.choice);
            for (const action of actions) {
                if (!L.ELIGIBLE_ACTIONS.includes(action)) continue;
                const record = setup.EventLedger.findRecord(`npc-opportunity:${choice.id}:${action}`);
                const proposal = L.decisionReaction(person, record, original);
                if (proposal && proposal.age >= 1 && proposal.age <= 180 && !s.heard[proposal.id]) candidates.push(proposal);
            }
        }
    }
    if (setup.NPCLife.adult(person)) {
        // Hearsay already reached this particular person through a real link.
        const known=setup.EventLedger.forActor(person.id,{internal:true,sinceDay:Math.max(1,setup.SocialFabric.day()-70),limit:100});
        for (const entry of known) {
            const proposal=L.hearsayReaction(person,entry);
            if (proposal && !s.heard[proposal.id]) candidates.push(proposal);
        }
    }
    // Recorded social memories are personal, too. Never interpolate an
    // intimate gesture into a child's dialogue: a strict whitelist allows only
    // gifts, insults, theft, threats and refusals, irrespective of age.
    const memory = person.playerMemory && Array.isArray(person.playerMemory.entries)
        ? person.playerMemory.entries : [];
    for (const entry of memory) {
        if (!entry || !L.SAFE_MEMORIES[entry.type] || String(entry.source || "").startsWith("playerDecision:")) continue;
        const age = setup.SocialFabric.day() - Number(entry.day);
        const id = `memory:${person.id}:${entry.id}`;
        if (age < 1 || age > 65 || s.heard[id]) continue;
        const family = L.SAFE_MEMORIES[entry.type];
        candidates.push({ kind: "memory", id, day: Number(entry.day), age,
            stem: `${person.isMinor || Number(person.age) < 18 ? "child" : "memory"}.${family}`,
            values: { day: Number(entry.day), count: Number(entry.count) || 1 },
            priority: 5 + Math.min(8, Number(entry.weight) || 1) + Number(entry.day) / 260 });
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.priority - a.priority || b.day - a.day || a.id.localeCompare(b.id));
    const proposal = candidates[0];
    const relation = setup.NPC.currentPlayerPerception(person);
    const chance = proposal.kind==="hearsay" ? 0.56
        : proposal.kind==="decision" && proposal.significance==="minor" ? 0.30
        : proposal.kind==="decision" && proposal.phase>=2 ? 0.38
        : proposal.kind==="decision" && proposal.phase===1 ? 0.50
        : proposal.kind === "decision" ? 0.82 : 0.64;
    const willing = relation.tone === "rejecting" ? chance * 0.62 : chance;
    const session = setup.NPC.currentConversationSession(person);
    if (setup.RNG.unitFrom(`lived240:${person.id}:${proposal.id}:${setup.SocialFabric.day()}:${session.serial}`) >= willing) return null;
    return proposal;
};
L.variantKey = function (stem, person, id) {
    const base = `npc.lived.${stem}`;
    const lang = setup.getLanguage && setup.getLanguage() || "en";
    const dictionary = setup.translations[lang] || setup.translations.en;
    const options = [base, `${base}.alt1`, `${base}.alt2`].filter(key => typeof dictionary[key] === "string");
    if (!options.length) return null;
    const hash = setup.RNG.unitFrom(`lived240:line:${person.id}:${id}`);
    return options[Math.min(options.length - 1, Math.floor(hash * options.length))];
};
L.decorate = function (person, result, context) {
    if (!person || !result || context.continuing || result._npcLivedReaction
        || result._npcStoryVoice || result._npcBiography248 || result._npcPrivate245Reaction || result._npcAftermath017 || result._eventLedgerConversation
        || result.mode || result.npcInitiative || result.ended || result.choice) return null;
    const item = L.select(person);
    if (!item) return null;
    const key = L.variantKey(item.stem, person, item.id);
    if (!key) return null;
    const spoken = setup.t(key, { ...item.values, genders: { speaker: person.sex } });
    const base = String(result.text || setup.NPC.conversationOpening(person));
    return { ...result, text: `${base}\n\n${spoken}`, _npcLivedReaction: {
        personId: person.id, id: item.id, key, values: item.values,
        day: item.day, spoken, heard: false,
        ...(item.kind==="hearsay"?{eventId:item.eventId,namedId:item.namedId}: {})
    } };
};
L.observeDisplayed = function (result, visibleText, renderedPerson) {
    const item = result && result._npcLivedReaction;
    if (item?.heard || !setup.SocialFabric.wasRenderedTo({result, visibleText, renderedPerson,
        meta:item, speakerId:item?.personId})) return false;
    const person = setup.NPCState.personById(item.personId);
    if (!person || person.alive === false || !String(visibleText).includes(item.spoken)) return false;
    item.heard = true;
    const state = L.state();
    if (state.heard[item.id]) return false;
    state.heard[item.id] = setup.SocialFabric.day();
    state.daily = Math.min(L.MAX_DAILY, Number(state.daily || 0) + 1);
    state.last[person.id] = setup.SocialFabric.day();
    if (item.eventId && item.namedId) {
        const original=setup.EventLedger.findRecord(item.eventId);
        if (original && original.actorIds?.includes(item.namedId)
            && setup.EventLedger.knows(item.eventId,`npc:${person.id}`)) {
            setup.SocialFabric.publishSpoken({eventId:item.eventId,
                perception:{key:item.key,sourceId:person.id,firsthand:false,
                    evidenceKind:"hearsay",values:{name:setup.World.personName(setup.NPCState.personById(item.namedId))}},
                namedIds:[item.namedId]});
            // A line can name someone even when the player already knew the deed.
            setup.NPC.revealPublicName(setup.NPCState.personById(item.namedId));
        }
    }
    // Saves stay bounded even for a century-long campaign.
    // Keep at least the full eligibility window to avoid old testimonies
    // reappearing just because there were many other conversations.
    Object.keys(state.heard).forEach(key => {
        if (Number(state.heard[key]) < setup.SocialFabric.day() - 200) delete state.heard[key];
    });
    if (setup.Chronicle) setup.Chronicle.note(`npc-lived240:${item.id}`, "npc.lived.chronicle.title",
        "npc.lived.chronicle.account", { name: setup.NPC.displayName(person), day: item.day,
            speech: item.spoken }, { kind: "testimony", family: "residentRelations",
            locationId: setup.WorldState.locationId() });
    return true;
};
L.storyFamily = function (event) {
    const type = String(event && event.type || "").toLowerCase();
    if (/theft|ration|food|truce|rift/.test(type)) return "food";
    if (/rank|wage|sanction|pressure|censure|challenge/.test(type)) return "rank";
    if (/recover|withdraw|care|injury|relapse/.test(type)) return "care";
    if (/loan|debt|repay/.test(type)) return "debt";
    return "survive";
};
L.shouldAppendCoda = function (person, event) {
    // A good thought loses force if everybody ends every story with a moral.
    // Most accounts end abruptly, as people do in the Bastion.
    return Boolean(person && event && setup.RNG.unitFrom(`241:coda:${person.id}:${event.id}`) < 0.22);
};
L.storyCoda = function (person, event) {
    if (!setup.NPCLife.adult(person) || !event || !event.id || !Array.isArray(event.actorIds)
        || !event.actorIds.includes(person.id)) return "";
    let family = L.storyFamily(event), tone = L.temper(person);
    if (family === "food" && setup.NPCBehaviour.hasMotivation(person, "family")
        && Array.isArray(person.socialLinks) && person.socialLinks.some(link =>
            Array.isArray(link.roles) && link.roles.some(role => ["parent", "child", "spouse", "sibling"].includes(role)))) {
        tone = "family";
    }
    const key = L.variantKey(`bio.${family}.${tone}`, person, event.id);
    return key ? setup.t(key, { day: Number(event.day) }) : "";
};
L.rememberHelp = function (person, found) {
    if (!setup.NPCLife.adult(person) || !found || !found.record) return null;
    const amount = Math.max(0, Number(found.record.truth && found.record.truth.tokens) || 0);
    const stem = `help.target.${L.temper(person)}`;
    const key = L.variantKey(stem, person, found.record.id);
    return key ? setup.t(key, { day: Number(found.record.day), amount }) : null;
};
setup.ConversationProviders.register({
    id: "npc-lived-reactions-240", priority: 5,
    decorateResult(person, result, context) { return L.decorate(person, result, context || {}); }
});
setup.ConversationProviders.register({
    id: "npc-lived-biography-240", priority: 3,
    decorateResult(person, result) {
        const memory = result && result._npcStoryVoice;
        if (!memory || !memory.eventId || result._npcLivedReaction) return null;
        const event = setup.EventLedger.findRecord(memory.eventId);
        const line = L.shouldAppendCoda(person, event) ? L.storyCoda(person, event) : "";
        return line ? { ...result, text: `${result.text}\n${line}` } : null;
    }
});

/* Only authored, translated sentences are shown, including the notebook.
 * There are no new world "facts" in these lines: the speaker voices a view
 * of an event the engine can demonstrate took place. */
const lived240Copy = {
    en: {
        "help.target.warm": "“That day, you gave me {amount} tokens. I remember your hand, not a pretty speech. There is still tomorrow to get through.”",
        "help.target.warm.alt1": "“Those {amount} tokens bought me time when I needed it. I will not say everything is fine. But I remember.”",
        "help.target.wary": "“Your money, that day... {amount} tokens. I took it because I had to. I never agreed to belong to you.”",
        "help.target.wary.alt1": "“I needed those {amount} tokens then. That does not mean I trust you.”",
        "help.target.hard": "“You gave me {amount} tokens that day. Don't expect me to lower my eyes when you walk in.”",
        "help.target.hard.alt1": "“I have not forgotten those {amount} tokens. You helped me; you did not buy my voice.”",
        "help.actor.warm": "“That day, you helped someone I had under pressure. My books didn't disappear.”",
        "help.actor.wary": "“I heard about your help back then. Keep your coins if you think you can order me around.”",
        "help.actor.hard": "“You took sides that day. I remember the names of people who meddle in my business.”",
        "redeem.target": "“You paid on my behalf that day. A debt changes hands faster than it leaves your head.”",
        "redeem.actor": "“That day, you paid a debt that wasn't yours. Nothing here is free.”",
        "mediate.mended": "“That day, we sat at the same table. We stopped throwing accounts in each other's faces, for now.”",
        "mediate.failed": "“That day, you tried to make us talk. We stood up with nothing settled.”",
        "report.target": "“Your complaint was upheld that day. It's in the register. I still watch who holds the register.”",
        "report.actor.upheld": "“The Council punished me after your complaint. Do you think that makes people forget?”",
        "report.actor.innocent": "“Your complaint got me punished. One signature was enough; they never asked my side.”",
        "confront.ended": "“You confronted me that day. I backed down. That didn't make us friends.”",
        "confront.unresolved": "“That day, you tried to make me yield. I promised nothing.”",
        "pressure.paid": "“I paid for your silence that day. You knew what a threat could buy.”",
        "pressure.refused": "“That day, you wanted something from me. You left without my word.”",
        "memory.gift": "\"You were decent to me that day. I may not have said much at the time. So, thanks.\"",
        "memory.gift.alt1": "\"What you did that day surprised me. I'm still trying to work out what you wanted in return. Nothing? That's the answer I find difficult.\"",
        "memory.insult": "\"You humiliated me that day. What are we supposed to talk about now? Lunch? I can't just pretend it didn't happen.\"",
        "memory.insult.alt1": "\"I heard you perfectly well that day. You can tell me you didn't mean it. You still said it.\"",
        "memory.threat": "\"Ever since you threatened me that day, I check the exits before I answer you. Yes, even now. Does that seem ridiculous to you?\"",
        "memory.defiance": "\"I saw you stand your ground that day. Honestly, I thought you'd give in. Was that courage, or were you just too angry?\"",
        "memory.betrayal": "\"I keep thinking about that day. You may have moved on. I haven't.\"",
        "child.gift": "“I remember that day. I kept what you gave me.”",
        "child.insult": "“You laughed at me that day. I still hear it.”",
        "child.threat": "“I know what you did that day. I don't want to be alone with you.”",
        "child.defiance": "“I stood up to you that day. I can do it again.”",
        "child.betrayal": "“Since then, I hide my things when you're around.”",
        "bio.food.warm": "\"I complain about the paste, then scrape my bowl clean. Not a very convincing protest, is it?\"",
        "bio.food.wary": "\"I like the word 'sharing'. I'd just like to know who's holding the ladle.\"",
        "bio.food.hard": "\"Give me the speech about generosity after we've eaten. Right now I might be rather unpleasant about it.\"",
        "bio.food.family": "\"When you've got your own people to think of, you count it twice. Even when you're good with numbers. Especially then.\"",
        "bio.rank.warm": "\"I'd like to talk about work without someone immediately asking who's paying. Yes, I know. I ask it too.\"",
        "bio.rank.wary": "\"You're asked to understand the department's difficulties. When it's your difficulties, come back later. Have you noticed that?\"",
        "bio.rank.hard": "\"Give me a clear order. Not a smile today and a dressing-down tomorrow because I should have guessed.\"",
        "bio.care.warm": "\"I'd like to know what to say when someone's unwell. Something useful. Not 'you'll be all right' when I've no idea.\"",
        "bio.care.wary": "\"They tell me not to worry too soon. All right. When exactly am I allowed to start?\"",
        "bio.care.hard": "\"'Get some rest.' Easy enough to prescribe. You still need somewhere to do it, and something to eat afterwards.\"",
        "bio.debt.warm": "\"I'd rather people told me what they're holding against me. I don't know how to settle an account with nothing written in it.\"",
        "bio.debt.wary": "\"'We'll work something out.' I hate that sentence. Let's work it out now, while we can still talk to each other.\"",
        "bio.debt.hard": "\"An amount, a date. I can discuss those. 'You owe me something' isn't an account. I'm not signing a blank sheet.\"",
        "bio.survive.warm": "\"We're still here, talking. I know, it's not much of a plan. For the moment, it'll do.\"",
        "bio.survive.wary": "\"I'd like to get bored without wondering what I've forgotten to be frightened of. Can you manage that?\"",
        "bio.survive.hard": "\"Don't ask me to trust everyone. One person at a time. That's work enough.\"",
        "bio.food.warm.alt1": "\"The day someone finds a way to make this stuff taste good, I'll applaud them. Even if I don't like them.\"",
        "bio.food.wary.alt1": "\"Tell me whatever you like. But if you're looking at my bowl while you talk, I don't listen quite so well.\"",
        "bio.food.hard.alt1": "\"If good intentions were edible, I'd be a much nicer person.\"",
        "bio.food.family.alt1": "\"For my own people, I make calculations I wouldn't make for myself. Not always nice ones.\"",
        "bio.rank.warm.alt1": "\"I like it when people explain before they start yelling. Saves time. And voices.\"",
        "bio.rank.wary.alt1": "\"I listen to the instructions. And whatever they're careful not to write down, I listen to twice.\"",
        "bio.rank.hard.alt1": "\"Tell me my work is bad, if it is. But show me where. I can't fix a disapproving face.\"",
        "bio.care.warm.alt1": "\"I want to help, then I worry I'm getting in the way. So I ask. Sounds obvious. I don't always think of it.\"",
        "bio.care.wary.alt1": "\"A good night's a good night. Let me enjoy it without someone asking if it's over for good.\"",
        "bio.care.hard.alt1": "\"When you're hurting, you don't always want to be brave. You want it to stop.\"",
        "bio.debt.warm.alt1": "\"I try not to talk about money all the time. Sorry. We always end up back there, don't we?\"",
        "bio.debt.wary.alt1": "“Whoever records your debts starts recording your absences.”",
        "bio.debt.hard.alt1": "\"A settled account earns a receipt. Not necessarily a friendship.\"",
        "bio.survive.warm.alt1": "\"I put things off until tomorrow too. It annoys me when people point it out. Even more when they're right.\"",
        "bio.survive.wary.alt1": "“I sleep with one ear open. The Hum never sleeps.”",
        "bio.survive.hard.alt1": "\"I'm not asking to be liked. Being left alone for a bit would be a decent start.\"",
        "chronicle.title": "Words heard from {name}",
        "chronicle.account": "That day, this person lived through an affair they later spoke to me about: {speech} Their words, not proof."
    }
};
for (const [lang, copy] of Object.entries(lived240Copy)) {
    setup.translations[lang] = setup.translations[lang] || {};
    for (const [key, value] of Object.entries(copy)) setup.translations[lang][`npc.lived.${key}`] = value;
}
