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
    fr: {
        "help.target.warm": "« Ce jour-là, vous m'avez laissé {amount} jetons. Je me souviens de votre main, pas d'un beau discours. Il faut encore tenir demain. »",
        "help.target.warm.alt1": "« Ces {amount} jetons m’ont permis de tenir. Je ne dis pas que tout va bien, mais je m’en souviens. »",
        "help.target.wary": "« Votre argent, ce jour-là... {amount} jetons. J'ai pris parce qu'il le fallait. Je n'ai pas signé pour vous appartenir. »",
        "help.target.wary.alt1": "« J’avais besoin de ces {amount} jetons à ce moment-là. Ça ne veut pas dire que je vous fais confiance. »",
        "help.target.hard": "« Vous m'avez donné {amount} jetons ce jour-là. N'attendez pas que je baisse les yeux quand vous entrez. »",
        "help.target.hard.alt1": "« Ces {amount} jetons, je ne les ai pas oubliés. Vous m’avez aidé, mais vous n’avez pas acheté ma voix. »",
        "help.actor.warm": "« Ce jour-là, vous êtes [[player|allé|allée]] aider quelqu'un que je tenais sous pression. Mes comptes n'ont pas disparu pour autant. »",
        "help.actor.wary": "« J’ai entendu parler de votre aide. Gardez votre monnaie si vous pensez pouvoir me dicter ma conduite. »",
        "help.actor.hard": "« Vous avez pris parti ce jour-là. Je connais les noms de ceux qui se mêlent de mes affaires. »",
        "redeem.target": "« Vous avez payé à ma place ce jour-là. Une dette change de mains plus vite qu'elle ne s'efface de la tête. »",
        "redeem.actor": "« Ce jour-là, vous avez réglé une dette qui ne vous appartenait pas. Rien n'est gratuit ici. »",
        "mediate.mended": "« Ce jour-là, nous nous sommes assis à la même table. On a cessé de se jeter les comptes au visage, au moins pour cette fois. »",
        "mediate.failed": "« Ce jour-là, vous avez voulu nous faire parler. On s'est levés sans rien régler. »",
        "report.target": "« Votre plainte a été retenue ce jour-là. Le registre l'indique. Je regarde quand même qui tient le registre. »",
        "report.actor.upheld": "« Le Conseil m’a [[speaker|sanctionné|sanctionnée]] après votre plainte. Vous croyez que les gens cessent de se souvenir pour ça ? »",
        "report.actor.innocent": "« Votre plainte m’a valu une sanction. Une signature leur a suffi ; personne n’a demandé ma version. »",
        "confront.ended": "« Vous m'avez [[speaker|affronté|affrontée]] ce jour-là. J'ai reculé. Ce n'est pas devenu une amitié. »",
        "confront.unresolved": "« Ce jour-là, vous avez voulu me faire plier. Je n'ai rien promis. »",
        "pressure.paid": "« Je vous ai payé pour votre silence ce jour-là. Vous aviez compris ce que coûte une menace. »",
        "pressure.refused": "« Ce jour-là, vous avez voulu quelque chose de moi. Vous êtes [[player|reparti|repartie]] sans ma parole. »",
        "memory.gift": "« Ce jour-là, vous avez été correct avec moi. Je ne vous l'ai peut-être pas dit sur le moment. Alors voilà : merci. »",
        "memory.gift.alt1": "« Ce jour-là, votre geste m'a surpris. Je cherche toujours ce que vous attendiez en retour. Rien ? Vous voyez, j'ai du mal avec cette réponse. »",
        "memory.insult": "« Vous m'avez [[speaker|humilié|humiliée]] ce jour-là. Et maintenant, on parle de quoi ? Du repas ? Je sais pas faire comme si de rien n'était. »",
        "memory.insult.alt1": "« Ce jour-là, j'ai très bien entendu. Vous pouvez me dire que ce n'était pas ce que vous vouliez dire. C'est quand même ce que vous avez dit. »",
        "memory.threat": "« Depuis que vous m'avez [[speaker|menacé|menacée]], ce jour-là, je regarde les sorties avant de vous répondre. Oui, encore maintenant. Vous trouvez ça ridicule ? »",
        "memory.defiance": "« Ce jour-là, je vous ai vu tenir tête. Franchement, je pensais que vous alliez céder. C'était du courage, ou vous étiez juste trop en colère ? »",
        "memory.betrayal": "« Je repense à ce jour-là. Vous, vous êtes peut-être passé à autre chose. Moi, pas encore. »",
        "child.gift": "« Je me souviens de ce jour-là. J'ai gardé ce que vous m'avez donné. »",
        "child.insult": "« Ce jour-là, vous vous êtes [[player|moqué|moquée]] de moi. Je l'entends encore. »",
        "child.threat": "« Je sais ce que vous avez fait ce jour-là. Je ne m’approche plus de vous. »",
        "child.defiance": "« Ce jour-là, je vous ai tenu tête. Je peux recommencer. »",
        "child.betrayal": "« Depuis cette affaire, je cache mes affaires quand vous êtes là. »",
        "bio.food.warm": "« Je me plains de cette pâtée, et je finis mon bol jusqu'au fond. Pas très convaincant, hein ? »",
        "bio.food.wary": "« Le mot « partage », ça me plaît. J'aimerais juste savoir qui tient la louche. »",
        "bio.food.hard": "« Vous me parlerez de générosité après le repas. Là, je risque d'être franchement désagréable. »",
        "bio.food.family": "« Quand il faut penser aux siens, on recompte. Même quand on sait compter. Surtout quand on sait compter. »",
        "bio.rank.warm": "« J'aimerais bien qu'on parle du travail sans que quelqu'un se demande aussitôt qui va payer. Oui, je sais. Moi aussi, je me le demande. »",
        "bio.rank.wary": "« On vous demande de comprendre les difficultés du service. Pour les vôtres, il faut revenir plus tard. Vous avez remarqué ? »",
        "bio.rank.hard": "« Qu'on me donne un ordre clair. Pas un sourire aujourd'hui et un reproche demain parce que j'aurais dû deviner. »",
        "bio.care.warm": "« Je voudrais savoir quoi dire quand quelqu'un va mal. Un truc utile. Pas « ça va aller » alors que j'en sais rien. »",
        "bio.care.wary": "« On me dit de ne pas m'inquiéter trop vite. D'accord. Alors à quel moment j'ai le droit ? »",
        "bio.care.hard": "« « Reposez-vous. » C'est facile à prescrire. Il faut encore avoir où le faire, et de quoi manger après. »",
        "bio.debt.warm": "« Je préfère qu'on me dise franchement ce qu'on me reproche. Les comptes où il n'y a rien d'écrit, je ne sais pas les solder. »",
        "bio.debt.wary": "« « On s'arrangera. » Je déteste cette phrase. Arrangeons-nous maintenant, pendant qu'on arrive encore à se parler. »",
        "bio.debt.hard": "« Une somme, une date. Je peux discuter de ça. « Tu me dois bien quelque chose », non. Je ne signe pas un papier vide. »",
        "bio.survive.warm": "« On est encore là à discuter. Je sais, c'est pas un grand projet. Pour le moment, ça me convient. »",
        "bio.survive.wary": "« J'aimerais bien pouvoir m'ennuyer sans chercher ce que j'ai oublié de craindre. Vous y arrivez, vous ? »",
        "bio.survive.hard": "« Ne me demandez pas d'avoir confiance dans tout le monde. Une personne à la fois. C'est déjà du travail. »",
        "bio.food.warm.alt1": "« Le jour où quelqu'un trouve comment donner du goût à ça, je l'applaudis. Même si je ne l'aime pas. »",
        "bio.food.wary.alt1": "« Vous pouvez me raconter ce que vous voulez. Si vous regardez mon bol en parlant, j'écoute moins bien. »",
        "bio.food.hard.alt1": "« Si on pouvait manger les bonnes intentions, je serais beaucoup plus aimable. »",
        "bio.food.family.alt1": "« Pour les miens, je fais des calculs que je ne ferais pas pour moi. Pas toujours de beaux calculs. »",
        "bio.rank.warm.alt1": "« J'aime bien quand on m'explique avant de hurler. Ça fait gagner du temps. Et de la voix. »",
        "bio.rank.wary.alt1": "« J'écoute les consignes. Et ce qu'on se garde bien d'écrire, je l'écoute deux fois. »",
        "bio.rank.hard.alt1": "« Qu'on me dise que je travaille mal, s'il le faut. Mais qu'on me montre où. Je ne corrige pas une grimace. »",
        "bio.care.warm.alt1": "« Je veux aider, puis j'ai peur de gêner. Alors je demande. Ça paraît bête, mais je n'y pense pas toujours. »",
        "bio.care.wary.alt1": "« Une bonne nuit, c'est une bonne nuit. Laissez-moi en profiter sans qu'on me demande si c'est fini pour de bon. »",
        "bio.care.hard.alt1": "« Quand on souffre, on n'a pas toujours envie d'être courageux. On a envie que ça s'arrête. »",
        "bio.debt.warm.alt1": "« J'essaie de ne pas parler d'argent tout le temps. Pardon. On y revient vite, hein ? »",
        "bio.debt.wary.alt1": "« Qui note vos dettes finit par noter vos absences. »",
        "bio.debt.hard.alt1": "« Un compte soldé, ça vaut un reçu. Pas obligatoirement une amitié. »",
        "bio.survive.warm.alt1": "« Je remets des choses à demain, moi aussi. Ça m'énerve qu'on me le reproche. Ça m'énerve encore plus quand on a raison. »",
        "bio.survive.wary.alt1": "« Je dors d’une oreille. Le Bourdon ne dort pas. »",
        "bio.survive.hard.alt1": "« Je ne demande pas qu'on m'aime. Qu'on me laisse un peu tranquille, ce serait déjà bien. »",
        "chronicle.title": "Paroles entendues auprès de {name}",
        "chronicle.account": "Ce jour-là, cette personne avait vécu une affaire sur laquelle elle est revenue devant moi : {speech} Ce sont ses paroles, pas une preuve."
    },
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
    },
    es: {
        "help.target.warm": "«Aquel día, me diste {amount} fichas. Recuerdo tu mano, no un discurso bonito. Aún queda mañana»." ,
        "help.target.warm.alt1": "«Esas {amount} fichas me permitieron aguantar cuando más lo necesitaba. No digo que todo esté bien, pero lo recuerdo»." ,
        "help.target.wary": "«Tu dinero, aquel día... {amount} fichas. Lo acepté porque tenía que hacerlo. No te pertenezco»." ,
        "help.target.wary.alt1": "«Entonces necesitaba esas {amount} fichas. Eso no significa que confíe en ti»." ,
        "help.target.hard": "«Me diste {amount} fichas aquel día. No esperes que agache la cabeza cuando entres»." ,
        "help.target.hard.alt1": "«No he olvidado esas {amount} fichas. Me ayudaste, pero no compraste mi voz»." ,
        "help.actor.warm": "«Aquel día ayudaste a alguien a quien yo presionaba. Mis cuentas siguen existiendo»." ,
        "help.actor.wary": "«Me enteré de la ayuda que prestaste. No creas que tus monedas te permiten darme órdenes»." ,
        "help.actor.hard": "«Tomaste partido aquel día. Recuerdo los nombres de los entrometidos»." ,
        "redeem.target": "«Aquel día pagaste por mí. Una deuda cambia de manos más deprisa de lo que se borra de la memoria»." ,
        "redeem.actor": "«Aquel día saldaste una deuda ajena. Aquí nada sale gratis»." ,
        "mediate.mended": "«Aquel día nos sentamos juntos. Dejamos de echarnos las cuentas en cara, al menos por ahora»." ,
        "mediate.failed": "«Aquel día quisiste que habláramos. Nos levantamos sin resolver nada»." ,
        "report.target": "«Aceptaron tu denuncia aquel día. Está en el registro. Yo sigo mirando quién lo guarda»." ,
        "report.actor.upheld": "«El Consejo me castigó por tu denuncia. ¿Crees que con eso van a olvidarlo?»." ,
        "report.actor.innocent": "«Tu denuncia acabó en mi castigo. Bastó una firma; nadie pidió mi versión»." ,
        "confront.ended": "«Me enfrentaste aquel día. Retrocedí. No por eso somos amigos»." ,
        "confront.unresolved": "«Aquel día quisiste obligarme a ceder. No prometí nada»." ,
        "pressure.paid": "«Pagué por tu silencio aquel día. Sabías lo que podía comprarse con una amenaza»." ,
        "pressure.refused": "«Aquel día me exigiste algo. Te fuiste sin mi palabra»." ,
        "memory.gift": "«Aquel día te portaste bien conmigo. Puede que entonces no dijera gran cosa. Así que... gracias.»" ,
        "memory.gift.alt1": "«Lo que hiciste aquel día me sorprendió. Sigo pensando qué esperabas a cambio. ¿Nada? Esa respuesta es la que me cuesta creer.»" ,
        "memory.insult": "«Me humillaste aquel día. ¿Y ahora de qué hablamos? ¿De la comida? No sé fingir que no pasó nada.»" ,
        "memory.insult.alt1": "«Aquel día te oí perfectamente. Puedes decir que no era tu intención. Lo dijiste de todas formas.»" ,
        "memory.threat": "«Desde que me amenazaste aquel día, miro las salidas antes de contestarte. Sí, ahora también. ¿Te parece ridículo?»" ,
        "memory.defiance": "«Aquel día vi que no cedías. Sinceramente, pensaba que ibas a hacerlo. ¿Fue valor o tenías demasiada rabia?»" ,
        "memory.betrayal": "«Sigo pensando en aquel día. Puede que tú ya lo hayas dejado atrás. Yo todavía no.»" ,
        "child.gift": "«Recuerdo aquel día. Guardé lo que me diste»." ,
        "child.insult": "«Te burlaste de mí aquel día. Todavía lo oigo»." ,
        "child.threat": "«Sé lo que hiciste aquel día. No quiero quedarme a solas contigo»." ,
        "child.defiance": "«Aquel día te planté cara. Puedo volver a hacerlo»." ,
        "child.betrayal": "«Desde entonces escondo mis cosas cuando estás cerca»." ,
        "bio.food.warm": "«Me quejo de esta pasta y luego dejo el cuenco limpio. Una protesta poco convincente, ¿no?»" ,
        "bio.food.wary": "«La palabra «compartir» me gusta. Solo quisiera saber quién tiene el cucharón.»" ,
        "bio.food.hard": "«Háblame de generosidad después de comer. Ahora puede que te conteste bastante mal.»" ,
        "bio.food.family": "«Cuando tienes que pensar en los tuyos, vuelves a contar. Aunque sepas contar. Sobre todo si sabes.»" ,
        "bio.rank.warm": "«Me gustaría hablar de trabajo sin que alguien pregunte enseguida quién paga. Ya, lo sé. Yo también lo pregunto.»" ,
        "bio.rank.wary": "«Te piden que entiendas los problemas del servicio. Para los tuyos, que vuelvas otro día. ¿Te has fijado?»" ,
        "bio.rank.hard": "«Que me den una orden clara. No una sonrisa hoy y una bronca mañana porque debería haberlo adivinado.»" ,
        "bio.care.warm": "«Me gustaría saber qué decirle a alguien que está mal. Algo útil. No «todo irá bien» cuando no tengo ni idea.»" ,
        "bio.care.wary": "«Me dicen que no me preocupe antes de tiempo. Vale. ¿Y cuándo tengo permiso para empezar?»" ,
        "bio.care.hard": "«'Descansa'. Eso es fácil de recetar. Luego necesitas dónde hacerlo y qué comer después.»" ,
        "bio.debt.warm": "«Prefiero que me digan de frente qué me reprochan. Las cuentas que no tienen nada escrito no sé cómo saldarlas.»" ,
        "bio.debt.wary": "«'Ya nos arreglaremos'. Odio esa frase. Arreglémoslo ahora, mientras todavía podemos hablarnos.»" ,
        "bio.debt.hard": "«Una cantidad, una fecha. Eso se puede discutir. 'Algo me debes' no es una cuenta. No firmo hojas en blanco.»" ,
        "bio.survive.warm": "«Seguimos aquí, hablando. Ya sé, no es un gran proyecto. De momento, me vale.»" ,
        "bio.survive.wary": "«Me gustaría aburrirme sin preguntarme de qué me he olvidado de tener miedo. ¿Tú puedes?»" ,
        "bio.survive.hard": "«No me pidas que confíe en todo el mundo. Una persona cada vez. Ya es bastante trabajo.»" ,
        "bio.food.warm.alt1": "«El día que alguien consiga que esto sepa bien, le aplaudo. Aunque me caiga mal.»",
        "bio.food.wary.alt1": "«Cuéntame lo que quieras. Pero si miras mi cuenco mientras hablas, me cuesta prestarte atención.»",
        "bio.food.hard.alt1": "«Si las buenas intenciones se comieran, yo sería bastante más amable.»",
        "bio.food.family.alt1": "«Por los míos hago cuentas que no haría por mí. No siempre son cuentas bonitas.»",
        "bio.rank.warm.alt1": "«Me gusta que me expliquen las cosas antes de ponerse a gritar. Se ahorra tiempo. Y voz.»",
        "bio.rank.wary.alt1": "«Escucho las instrucciones. Y lo que se cuidan mucho de poner por escrito, lo escucho dos veces.»",
        "bio.rank.hard.alt1": "«Que me digan que trabajo mal, si hace falta. Pero que me enseñen dónde. Una mala cara no la puedo corregir.»",
        "bio.care.warm.alt1": "«Quiero ayudar y luego me preocupa estorbar. Así que pregunto. Parece obvio, pero no siempre se me ocurre.»",
        "bio.care.wary.alt1": "«Una buena noche es una buena noche. Déjame disfrutarla sin que me pregunten si ya se acabó para siempre.»",
        "bio.care.hard.alt1": "«Cuando duele, no siempre quieres ser valiente. Quieres que pare.»",
        "bio.debt.warm.alt1": "«Intento no hablar de dinero todo el rato. Perdona. Volvemos pronto al tema, ¿eh?»",
        "bio.debt.wary.alt1": "«Quien anota tus deudas termina por anotar tus ausencias».",
        "bio.debt.hard.alt1": "«Una cuenta saldada merece un recibo. No necesariamente una amistad.»",
        "bio.survive.warm.alt1": "«Yo también dejo cosas para mañana. Me molesta que me lo echen en cara. Y más cuando tienen razón.»",
        "bio.survive.wary.alt1": "«Duermo con un oído abierto. El Zumbido nunca duerme».",
        "bio.survive.hard.alt1": "«No pido que me quieran. Que me dejen un rato en paz ya estaría bien.»",
        "chronicle.title": "Palabras de {name}",
        "chronicle.account": "Aquel día, esta persona vivió un asunto del que me ha hablado después: {speech} Es su relato, no una prueba."
    },
    hu: {
        "help.target.warm": "„Azon a napon {amount} zsetont adott. A kezére emlékszem, nem a szép szavakra. A holnap még hátravan.”",
        "help.target.warm.alt1": "„Az a {amount} zseton segített kitartani, amikor nagy szükségem volt rá. Ettől még semmi sincs rendben, de emlékszem.”",
        "help.target.wary": "„Azon a napon adott {amount} zsetont. Elvettem, mert muszáj volt. Ettől még nem vagyok a magáé.”",
        "help.target.wary.alt1": "„Akkor szükségem volt arra a {amount} zsetonra. Ettől még nem bízom magában.”",
        "help.target.hard": "„Azon a napon adott {amount} zsetont. Ne várja, hogy lehajtsam a fejem, ha belép.”",
        "help.target.hard.alt1": "„Nem felejtettem el azt a {amount} zsetont. Segített, de nem vette meg a hangomat.”",
        "help.actor.warm": "„Azon a napon segített annak, akit én nyomás alatt tartottam. A könyvelésem ettől nem tűnt el.”",
        "help.actor.wary": "„Hallottam a segítségéről. Ne higgye, hogy a pénzével parancsolhat nekem.”",
        "help.actor.hard": "„Azon a napon oldalt választott. Emlékszem azokra, akik beleavatkoznak az ügyeimbe.”",
        "redeem.target": "„Azon a napon fizetett helyettem. A tartozás gyorsabban cserél gazdát, mint ahogy eltűnik az ember fejéből.”",
        "redeem.actor": "„Azon a napon más adósságát törlesztette. Itt semmi sincs ingyen.”",
        "mediate.mended": "„Azon a napon egy asztalhoz ültünk. Legalább most nem vágtuk egymás fejéhez a számlákat.”",
        "mediate.failed": "„Azon a napon megpróbált beszéltetni minket. Semmit sem rendeztünk.”",
        "report.target": "„Azon a napon helyt adtak a panaszának. Benne van a jegyzőkönyvben. Én azt figyelem, ki őrzi azt.”",
        "report.actor.upheld": "„A Tanács megbüntetett a panasza miatt. Azt hiszi, ettől mindenki elfelejt mindent?”",
        "report.actor.innocent": "„A panasza miatt büntettek meg. Egy aláírás elég volt, a véleményemet nem kérdezték.”",
        "confront.ended": "„Azon a napon szembeszállt velem. Meghátráltam. Ettől még nem lettünk barátok.”",
        "confront.unresolved": "„Azon a napon megpróbált meghajlítani. Nem ígértem semmit.”",
        "pressure.paid": "„Azon a napon fizettem a hallgatásáért. Tudta, mennyit ér egy fenyegetés.”",
        "pressure.refused": "„Azon a napon követelt tőlem valamit. Ígéret nélkül ment el.”",
        "memory.gift": "„Azon a napon rendes volt velem. Lehet, hogy akkor nem mondtam. Szóval: köszönöm.”",
        "memory.gift.alt1": "„Meglepett, amit azon a napon tett. Még mindig azon gondolkodom, mit várt cserébe. Semmit? Na, ezt nehéz elhinnem.”",
        "memory.insult": "„Azon a napon megalázott. Most miről beszélgessünk? Az ebédről? Nem tudok úgy tenni, mintha semmi sem történt volna.”",
        "memory.insult.alt1": "„Azon a napon nagyon is hallottam. Mondhatja, hogy nem úgy gondolta. Attól még kimondta.”",
        "memory.threat": "„Azon a napon megfenyegetett. Azóta megnézem, hol a kijárat, mielőtt válaszolok. Igen, most is. Nevetségesnek találja?”",
        "memory.defiance": "„Azon a napon láttam, hogy nem hátrált meg. Őszintén? Azt hittem, engedni fog. Bátorság volt, vagy csak nagyon feldühödött?”",
        "memory.betrayal": "„Még mindig eszembe jut azt a napot. Maga talán már túllépett rajta. Én még nem.”",
        "child.gift": "„Emlékszem arra a napra. Megtartottam, amit adott.”",
        "child.insult": "„Azon a napon kinevetett. Még mindig a fülemben cseng.”",
        "child.threat": "„Tudom, mit tett azon a napon. Nem akarok egyedül maradni magával.”",
        "child.defiance": "„Azon a napon szembeszálltam magával. Megteszem újra.”",
        "child.betrayal": "„Azóta elrejtem a holmimat, amikor maga itt van.”",
        "bio.food.warm": "„Szidom ezt a pépet, aztán az utolsó falatig kikaparom a tálat. Nem valami meggyőző tiltakozás, mi?”",
        "bio.food.wary": "„Szép szó az, hogy osztozunk. Csak azt szeretném tudni, kinél van a merőkanál.”",
        "bio.food.hard": "„Majd evés után beszéljen nekem nagylelkűségről. Most valószínűleg elég gorombán válaszolnék.”",
        "bio.food.family": "„Ha az embernek a sajátjaira is gondolnia kell, kétszer számol. Akkor is, ha tud számolni. Főleg akkor.”",
        "bio.rank.warm": "„Jó lenne úgy beszélni a munkáról, hogy ne az legyen az első kérdés, ki fizet. Tudom. Én is megkérdezem.”",
        "bio.rank.wary": "„Tőlünk elvárják, hogy megértsük a részleg gondjait. Ha a saját gondjainkról van szó, jöjjünk vissza később. Feltűnt már?”",
        "bio.rank.hard": "„Adjanak világos utasítást. Ne ma mosolyogjanak, holnap meg leszidjanak, hogy ki kellett volna találnom.”",
        "bio.care.warm": "„Jó lenne tudni, mit mondjak annak, aki rosszul van. Valami hasznosat. Ne azt, hogy rendbe jön, amikor fogalmam sincs róla.”",
        "bio.care.wary": "„Azt mondják, ne aggódjak idő előtt. Rendben. Mikortól szabad?”",
        "bio.care.hard": "„Pihenjek. Ezt könnyű előírni. Csak ahhoz is kell egy hely, ahol pihenhetek, meg valami ennivaló, ha végeztem vele.”",
        "bio.debt.warm": "„Jobb szeretem, ha megmondják, mit rónak fel nekem. Az olyan számlát nem tudom rendezni, amire semmi sincs felírva.”",
        "bio.debt.wary": "„Majd elrendezzük. Utálom ezt a mondatot. Rendezzük el most, amíg még szóba állunk egymással.”",
        "bio.debt.hard": "„Egy összeg, egy dátum. Ezekről lehet beszélni. Az, hogy valamivel tartozom, nem elszámolás. Üres papírt nem írok alá.”",
        "bio.survive.warm": "„Még itt vagyunk, beszélgetünk. Tudom, nem valami nagy terv. Egyelőre nekem megfelel.”",
        "bio.survive.wary": "„Szeretnék egyszer úgy unatkozni, hogy ne azon töprengjek, mitől felejtettem el félni. Magának sikerül?”",
        "bio.survive.hard": "„Ne kérje, hogy mindenkiben megbízzak. Egyszerre egy ember. Az is épp elég munka.”",
        "bio.food.warm.alt1": "„Aki egyszer ízt tud adni ennek, azt megtapsolom. Akkor is, ha ki nem állhatom.”",
        "bio.food.wary.alt1": "„Mondhat nekem, amit csak akar. De ha beszéd közben a tálamat nézi, valahogy nem tudok olyan jól odafigyelni.”",
        "bio.food.hard.alt1": "„Ha a jó szándékot meg lehetne enni, én is sokkal kedvesebb lennék.”",
        "bio.food.family.alt1": "„Az enyéimért olyasmit is számításba veszek, amit magamért nem tennék. Nem mindig szép dolgokat.”",
        "bio.rank.warm.alt1": "„Szeretem, ha előbb elmagyarázzák, és csak utána ordítanak. Időt spórol. Meg hangszálat.”",
        "bio.rank.wary.alt1": "„Figyelek az utasításokra. Amit pedig gondosan nem írnak le, arra kétszer is.”",
        "bio.rank.hard.alt1": "„Mondják meg, ha rosszul dolgozom. De mutassák is meg, hol. Egy rosszalló arckifejezést nem tudok kijavítani.”",
        "bio.care.warm.alt1": "„Segíteni akarok, aztán félek, hogy csak útban vagyok. Így hát megkérdezem. Kézenfekvőnek hangzik, mégsem mindig jut eszembe.”",
        "bio.care.wary.alt1": "„Egy jó éjszaka az egy jó éjszaka. Hadd örüljek neki, anélkül hogy rögtön azt kérdeznék, végleg vége-e.”",
        "bio.care.hard.alt1": "„Ha fáj, az ember nem mindig akar bátor lenni. Azt akarja, hogy múljon el.”",
        "bio.debt.warm.alt1": "„Próbálok nem folyton a pénzről beszélni. Bocsánat. Hamar visszajutunk ide, igaz?”",
        "bio.debt.wary.alt1": "„Aki a tartozásait feljegyzi, hamarosan a hiányzásait is számolja.”",
        "bio.debt.hard.alt1": "„A rendezett számláért jár egy nyugta. Barátság nem feltétlenül.”",
        "bio.survive.warm.alt1": "„Én is halogatok dolgokat holnapra. Bosszant, ha szóvá teszik. Még jobban, ha igazuk van.”",
        "bio.survive.wary.alt1": "„Fél füllel alszom. A Zúgás soha nem alszik.”",
        "bio.survive.hard.alt1": "„Nem kérem, hogy szeressenek. Kezdetnek az is elég lenne, ha egy kicsit békén hagynának.”",
        "chronicle.title": "{name} szavai",
        "chronicle.account": "azt a napot ügyéről ez a személy később beszélt nekem: {speech} Ez az ő beszámolója, nem bizonyíték."
    }
};
for (const [lang, copy] of Object.entries(lived240Copy)) {
    setup.translations[lang] = setup.translations[lang] || {};
    for (const [key, value] of Object.entries(copy)) setup.translations[lang][`npc.lived.${key}`] = value;
}
