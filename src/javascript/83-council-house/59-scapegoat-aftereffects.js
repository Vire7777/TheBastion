"use strict";

/* SOUPIR: The Bastion — testimony and social after-effects.
 * Source: SOUPIR I, chapters 4, 7, 13 — precarious usefulness,
 * accusations of outsiders and the social price of public protection.
 * The actual incidents, statements and responses here are new game writing.
 * A statement is a witness's INTERPRETATION of events, never proof of guilt.
 * Only existing living adults can testify, be named or act in reprisals.
 * The selected witness and heard statement are frozen in save v3, so
 * reloading, elapsed time and later relationship changes cannot reroll them. */

setup.Scapegoat.ensureWitness = function (record) {
    if (!record || Object.prototype.hasOwnProperty.call(record, "witnessId")) return record;
    const selected = setup.NarrativeCasting.select({ role: "witness",
        incidentId: record.incidentId, locationId: record.locationId,
        subjectId: record.accusedId,
        excludeIds: [record.alternateId, record.accuserId], day: record.day });
    record.witnessId = selected ? selected.id : null;
    record.witnessCastingId = selected ? selected.id : null;
    record.witnessMotive = selected ? selected.motive : null;
    record.witnessReasonEventId = selected && selected.reasonEventId ? selected.reasonEventId : null;
    record.witnessHeard = false;
    record.witnessDecision = null;
    return record;
};
setup.Scapegoat.witnessPerson = function (record) {
    return record && setup.Scapegoat.adult(setup.Scapegoat.person(record.witnessId))
        ? setup.Scapegoat.person(record.witnessId) : null;
};
setup.Scapegoat.witnessDisposition = function (record) {
    const witness = setup.Scapegoat.witnessPerson(record);
    if (!witness) return null;
    const accused = setup.Scapegoat.person(record.accusedId);
    const link = accused ? setup.NPC.getLink(witness, accused.id) : null;
    const rel = record.accusedId === "player" ? (witness.playerRelation || {}) : (link || {});
    const socialScore = (Number(rel.trust) || 0) * 0.32 + (Number(rel.affinity) || 0) * 0.27
        - (Number(rel.resentment) || 0) * 0.48 - (Number(rel.fear) || 0) * 0.35;
    // The chosen motive matters at the margins, but cannot erase a strong bond.
    // Old saves and tests that name another witness use the original assessment.
    const motive = record.witnessCastingId === witness.id ? record.witnessMotive : null;
    const score = socialScore + (motive === "loyalty" ? 6 : motive === "revenge" ? -6
        : motive === "fear" ? -3 : 0);
    // This character's established biography and social ties are the source
    // of their bias. Do not fabricate having witnessed the sabotage.
    return score >= 13 ? "protect" : score <= -12 ? "accuse" : "uncertain";
};
setup.Scapegoat.hearWitness = function (caseId) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open") return false;
    setup.Scapegoat.ensureWitness(record);
    const witness = setup.Scapegoat.witnessPerson(record);
    if (!witness || record.witnessHeard) return false;
    record.witnessAccount = setup.Scapegoat.witnessDisposition(record);
    if (!record.witnessAccount) return false;
    // If this witness only knows the accused socially, they may repeat
    // hearsay but must never pretend they were standing near the presses.
    // A home in the same district is not evidence of being on shift.
    record.witnessAtSite = Number(witness.workLocation) === Number(record.locationId);
    record.witnessHeard = true;
    record.witnessDay = setup.Scapegoat.day();
    setup.NPC.revealPublicName(witness);
    setup.EventLedger.emit({
        id: `${record.id}:witness`, source: "population", family: "scapegoat", type: "witnessStatement",
        actorIds: [witness.id, ...(record.accusedId === "player" ? [] : [record.accusedId])],
        witnessIds: [witness.id], knownTo: ["player"],
        npcFacts: [{ personId: witness.id, tag: "witnessed" }],
        // A frozen private motive is not written into the player's deposition.
        truth: { position: record.witnessAccount, guilt: "unproven", incidentId: record.incidentId },
        perceptions: { player: { key: `scapegoat.after.account.${record.witnessAccount}` } }
    });
    setup.GameTime.advance(45);
    return true;
};
setup.Scapegoat.decideWitness = function (caseId, decision) {
    const record = setup.Scapegoat.caseById(caseId);
    if (!record || record.status !== "open" || !record.witnessHeard
        || record.witnessDecision || !["file", "withhold"].includes(decision)) return false;
    record.witnessDecision = decision;
    setup.EventLedger.emit({
        id: `${record.id}:statementChoice`, source: "player", family: "scapegoat",
        type: "witnessStatementFiled", knownTo: ["player"],
        actorIds: record.witnessId ? [record.witnessId] : [],
        truth: { decision, position: record.witnessAccount, guilt: "unproven" },
        perceptions: { player: { key: `scapegoat.after.decision.${decision}` } }
    });
    setup.GameTime.advance(15);
    return true;
};
setup.Scapegoat.witnessPressure = function (record) {
    if (!record || record.witnessDecision !== "file" || record.stance === "redirect") return 0;
    // A defence can save a shift; hostile hearsay can condemn someone.
    // Neither claim identifies the culprit or overrides documentary proof.
    const weighted = record.witnessAtSite === false
        ? { protect: -4, accuse: 3, uncertain: 0 }
        : { protect: -10, accuse: 7, uncertain: -3 };
    return weighted[record.witnessAccount] || 0;
};
setup.Scapegoat.onVerdict = function (record) {
    if (!record || record.aftershock || record.status !== "closed") return;
    const accused = setup.Scapegoat.person(record.finalAccusedId);
    const witness = setup.Scapegoat.witnessPerson(record);
    if (accused && witness && record.witnessDecision === "file"
        && record.finalAccusedId === record.accusedId) {
        const response = record.witnessAccount === "protect"
            ? { trust: 8, affinity: 3 }
            : record.witnessAccount === "accuse"
                ? { trust: -9, resentment: 13, fear: 2 } : { respect: 1 };
        setup.NPCLife.changeLink(accused.id, witness.id, response);
        // Hostile hearsay can start a *new* dispute between named residents,
        // independently of the player's public stance. This is social memory,
        // not a scripted culprit or a secretly solved sabotage.
        if (record.witnessAccount === "accuse") record.witnessFallout = {
            dueDay: record.resolvedDay + 3
                + (setup.Scapegoat.hash(`witnessfallout:${record.id}`) % 3),
            done: false, kind: "pressure"
        };
    }
    // A player who is accused cannot retaliate against themselves. Silence
    // remains possible, but it should not summon a random invisible attack.
    let actorId = null, kind = null;
    if (record.stance === "redirect" && setup.Scapegoat.adult(accused)) {
        actorId = accused.id; kind = "reprisal";
    } else if (record.stance === "endorse" && setup.Scapegoat.adult(accused)) {
        actorId = accused.id; kind = "reprisal";
    } else if (record.stance === "defend" && setup.Scapegoat.adult(accused)) {
        actorId = accused.id; kind = record.result === "punished" ? "uneasy" : "solidarity";
    // The Council's judgement alone cannot make a silent bystander guilty
    // in the victim's eyes: only a recorded action produces a reprisal.
    } else if (record.finalAccusedId === "player" && record.witnessDecision === "file"
        && witness && record.witnessAccount === "accuse") {
        actorId = witness.id; kind = "reprisal";
    }
    // One bounded act, occurring on a later day, replaces constant social ticks.
    record.aftershock = { actorId, kind, dueDay: record.resolvedDay + 2
        + (setup.Scapegoat.hash(`aftermath:${record.id}`) % 3), done: false };
};
setup.Scapegoat.advanceAftermath = function (day = setup.Scapegoat.day()) {
    let count = 0;
    for (const record of setup.Scapegoat.ensure().cases) {
        const conflict = record.witnessFallout;
        if (conflict && !conflict.done && Number(conflict.dueDay) <= day) {
            conflict.done = true;
            const accused = setup.Scapegoat.person(record.finalAccusedId);
            const witness = setup.Scapegoat.witnessPerson(record);
            if (setup.Scapegoat.adult(accused) && witness && accused.id !== witness.id) {
                // The accused leans on the person whose words the Council used.
                // This fear changes their next relationship, whether or not
                // the player is close enough to witness the exchange.
                setup.NPCLife.changeLink(witness.id, accused.id,
                    { fear: 8, trust: -5, resentment: 3 });
                setup.EventLedger.emit({
                    id: `${record.id}:witness-fallout`, source: "population",
                    family: "scapegoat", type: "witnessPressured",
                    actorIds: [accused.id, witness.id], witnessIds: [accused.id, witness.id],
                    npcFacts: [{ personId: accused.id, tag: "retaliated" }],
                    truth: { caseId: record.id, kind: "pressure", guilt: "unproven" },
                    perceptions: { player: { key: "scapegoat.after.witnessRumour" } }
                });
                if (setup.Rumours && setup.Rumours.publishFact)
                    setup.Rumours.publishFact({ id: `${record.id}:witness-fallout-rumour`,
                        source: "scapegoat", key: "scapegoat.after.witnessRumour",
                        values: { accused: setup.World.personName(accused),
                            witness: setup.World.personName(witness) },
                        reliability: "rumour", truth: "socialAct",
                        topics: ["social", "investigation"], importance: 6,
                        valence: -1, durationDays: 14, scope: "bastion" });
                count++;
            }
        }
        const after = record.aftershock;
        if (!after || after.done || Number(after.dueDay) > day) continue;
        // Remember processing even if the actor disappeared; saves must not
        // revive a dead resident, give them cash, or reapply an earlier effect.
        after.done = true;
        const actor = setup.Scapegoat.person(after.actorId);
        if (!after.kind || !setup.Scapegoat.adult(actor)) continue;
        const name = setup.World.personName(actor);
        if (after.kind === "reprisal") {
            // What hurts the newcomer is a witnessed rumour, not a mystical
            // deduction of the real perpetrator from the Council's verdict.
            setup.Reputation.district.change(4, -2, "scapegoatReprisal");
            if (setup.SocialActions && setup.SocialActions.changeRelation)
                setup.SocialActions.changeRelation(actor, { resentment: 5, trust: -2 });
        } else if (after.kind === "solidarity") {
            // Help need not be a trap: a resident with money shares a little.
            // A poor resident instead offers something they still possess:
            // their name and standing in defence of the newcomer.
            const profile = setup.SocialActions && setup.SocialActions.ensureProfile
                ? setup.SocialActions.ensureProfile(actor) : null;
            const gift = profile && Number(profile.wallet) >= 6 ? 2 : 0;
            after.tokens = gift;
            if (gift) {
                profile.wallet -= gift;
                setup.Economy.setTokens(setup.Economy.tokens() + gift);
            } else setup.Reputation.district.change(4, 1, "scapegoatSolidarity");
            if (setup.SocialActions && setup.SocialActions.changeRelation)
                setup.SocialActions.changeRelation(actor, { trust: 4, familiarity: 2 });
        } else if (setup.SocialActions && setup.SocialActions.changeRelation) {
            setup.SocialActions.changeRelation(actor, { trust: -2, familiarity: 1 });
        }
        const memoryTag = after.kind === "reprisal" ? "retaliated"
            : after.kind === "solidarity" ? "defended" : null;
        setup.EventLedger.emit({
            id: `${record.id}:aftershock`, source: "population", family: "scapegoat",
            type: "accusationAftermath", actorIds: [actor.id], knownTo: ["player"],
            npcFacts: memoryTag ? [{ personId: actor.id, tag: memoryTag }] : [],
            truth: { kind: after.kind, caseId: record.id, verdict: record.result,
                culpability: "unproven", tokens: after.tokens || 0 },
            perceptions: { player: { key: `scapegoat.after.aftermath.${after.kind}` } }
        });
        if (setup.Rumours && typeof setup.Rumours.publishFact === "function"
            && ["reprisal", "solidarity"].includes(after.kind)) {
            setup.Rumours.publishFact({ id: `${record.id}:aftershock-rumour`, source: "scapegoat",
                key: `scapegoat.after.rumour.${after.kind}`,
                values: { name }, reliability: "rumour", truth: "socialAct",
                topics: ["social", "investigation"], importance: 6,
                valence: after.kind === "reprisal" ? -1 : 1, durationDays: 12,
                scope: "bastion" });
        }
        count++;
    }
    return count;
};
setup.Scapegoat.personalEcho = function (person) {
    if (!setup.Scapegoat.adult(person)) return null;
    return setup.Scapegoat.ensure().cases.slice().reverse().find(record => record.aftershock
        && record.aftershock.done && record.aftershock.actorId === person.id
        && setup.Scapegoat.day() <= Number(record.resolvedDay) + 60
        && setup.EventLedger.knows(`${record.id}:aftershock`, "player")) || null;
};
setup.Scapegoat.hasPersonalEcho = person => Boolean(setup.Scapegoat.personalEcho(person));
setup.Scapegoat.answerEcho = function (person, caseId, stance) {
    const record = setup.Scapegoat.personalEcho(person);
    if (!record || record.id !== caseId || record.echoChoice
        || !["face", "evade"].includes(stance)) return { text: setup.Scapegoat.text("after.noEcho") };
    record.echoChoice = stance;
    if (setup.SocialActions && setup.SocialActions.changeRelation) {
        setup.SocialActions.changeRelation(person, stance === "face"
            ? { familiarity: 2, trust: 2, resentment: -1 } : { trust: -4, resentment: 3 });
    }
    setup.EventLedger.emit({ id: `${record.id}:echo:${person.id}`, source: "player",
        family: "scapegoat", type: "accusationEncounter", actorIds: [person.id],
        knownTo: ["player"], truth: { response: stance, caseId: record.id },
        perceptions: { player: { key: `scapegoat.after.reply.${stance}` } }
    });
    setup.GameTime.advance(15);
    return { text: setup.Scapegoat.text(`after.reply.${stance}.${record.aftershock.kind}`, {
        name: setup.World.personName(person)
    }) };
};
setup.ConversationProviders.register({
    id: "scapegoat-witness-and-memory", priority: 74,
    openingAddon(person) {
        const echo = setup.Scapegoat.personalEcho(person);
        if (echo) return setup.Scapegoat.text(`after.meeting.${echo.aftershock.kind}`, {
            name: setup.World.personName(person)
        });
        const testimony = setup.Scapegoat.ensure().cases.slice().reverse().find(record =>
            record.status === "closed" && record.witnessId === person.id
            && record.witnessDecision === "file"
            && setup.Scapegoat.day() <= Number(record.resolvedDay) + 45
            && setup.EventLedger.knows(`${record.id}:witness`, "player"));
        return testimony ? setup.Scapegoat.text(`after.witnessMemory.${testimony.witnessAccount}`, {
            name: setup.World.personName(person)
        }) : null;
    },
    actionGroups(person) {
        const echo = setup.Scapegoat.personalEcho(person);
        if (!echo || echo.echoChoice) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [
            { id: `scapegoatEcho:face:${echo.id}`, label: setup.Scapegoat.text("after.face"), cssClass: "is-discussion" },
            { id: `scapegoatEcho:evade:${echo.id}`, label: setup.Scapegoat.text("after.evade"), cssClass: "is-hostile" }
        ] }];
    },
    resolveAction(person, actionId) {
        if (!String(actionId).startsWith("scapegoatEcho:")) return undefined;
        const fragment = String(actionId).slice("scapegoatEcho:".length);
        const colon = fragment.indexOf(":");
        if (colon < 0) return { text: setup.Scapegoat.text("after.noEcho") };
        return setup.Scapegoat.answerEcho(person, fragment.slice(colon + 1), fragment.slice(0, colon));
    }
});

/* Localised expressions are always attached to a known sight or utterance;
 * no automatic player-facing access to a witness's private social links. */
const SCAPEGOAT_AFTER_TEXTS = {
    fr: {
        "witnessLead": "Le greffier a noté un nom sous « personne à entendre » : {name}. Cela ne prouve rien.",
        "hear": "Faire entendre {name} par le greffier (45 min)",
        "account.hearsay.protect": "{name} regarde la porte. « Je n'étais pas aux presses. Mais je connais cette personne, et ce qu'on raconte, ça sent le coupable choisi avant même de savoir ce qui s'est passé. »",
        "account.hearsay.accuse": "{name} baisse la voix. « Je n'étais pas là. J'ai entendu son nom avant de savoir ce qui s'était passé. »",
        "account.hearsay.uncertain": "{name} hausse les épaules. « Je n'étais pas sur place. Je sais ce qu'on dit à la cantine, c'est tout. Ça vaut ce que ça vaut. »",
        "account.protect": "{name} se frotte la paume. « J'ai travaillé près des presses toute la journée. Rien vu qui vaille une condamnation. Rien. » Le greffier soupire.",
        "account.accuse": "{name} serre la mâchoire. « On parlait déjà de cette personne avant que les gardes arrivent. » À la question « l'avez-vous vue faire ? », plus rien.",
        "account.uncertain": "{name} attend que le Bourdon retombe. « J'ai entendu le choc. Je n'ai vu personne toucher aux plaques. »",
        "file": "Verser le témoignage au dossier (15 min)",
        "withhold": "Ne pas transmettre cette déposition (15 min)",
        "decision.file": "Vous faites apposer la déposition au dossier. Le greffier écrira ce qu'il a entendu, pas nécessairement ce qui s'est passé.",
        "decision.withhold": "Vous laissez le papier sous la pile. Les mots restent dans la pièce ; le Conseil ne les lira pas.",
        "recorded": "La déclaration de {name} figure dans ce verdict. Elle n'établit pas la culpabilité.",
        "aftermath.reprisal": "Plus tard, {name} a raconté dans les files de ration que vous aviez offert un nom aux gardes. Des portes se sont fermées devant vous.",
        "aftermath.solidarity": "{name} n'a pas oublié ce jour-là. À la sortie de la cantine, quelques jetons glissés dans votre main, ou un mot en votre faveur quand votre nom revient dans une conversation.",
        "aftermath.uneasy": "{name} se souvient de votre défense, mais la sanction est tombée quand même. Le merci reste coincé quelque part.",
        "aftermath.cold": "{name} se souvient que vous n'avez rien dit. Depuis, quand vous vous croisez, plus de salut, juste un regard qui glisse ailleurs.",
        "witnessRumour": "On raconte que {accused} a attendu {witness} après le service. Le témoin a changé de chemin le lendemain.",
        "rumour.reprisal": "{name} raconte à qui veut l'entendre, dans les files de pâtée, comment un nom a été livré au Conseil. C'est la nouvelle tête du quartier qui en paie le prix.",
        "rumour.solidarity": "{name} a pris la défense de la nouvelle tête du quartier après les accusations. Dans la file de pâtée, deux vieux en parlent encore, comme d'une chose qu'on n'avait pas vue depuis longtemps.",
        "meeting.reprisal": "{name} pose son bol de pâtée d'insectes. « Ils m'ont pris mes journées. Tu croyais que j'allais oublier ton nom ? »",
        "meeting.solidarity": "{name} vous fait une place sur le banc. Le Bourdon couvre presque ses mots. « Ce jour-là, tu as parlé. Je le sais. »",
        "meeting.uneasy": "{name} ne vous regarde pas. « Tu as essayé. Moi, j'ai quand même perdu mon travail. »",
        "meeting.cold": "{name} relève les yeux. « Le jour où ils ont écrit mon nom, tu étais là. »",
        "witnessMemory.protect": "{name} s'interrompt au milieu d'une phrase. « J'ai dit ce que je savais. Le reste, c'est eux qui l'ont écrit. »",
        "witnessMemory.accuse": "{name} croise les bras. « Je n'ai jamais dit que j'avais vu quelqu'un saboter quoi que ce soit. Ils ont entendu ce qu'ils voulaient. »",
        "witnessMemory.uncertain": "{name} murmure : « Ils m'ont demandé un coupable. Je leur ai parlé du bruit des plaques. »",
        "face": "Revenir sur l'affaire et assumer vos paroles (15 min)",
        "evade": "Balayer ses reproches (15 min)",
        "reply.face.reprisal": "« Tu viens pour quoi ? Pour que j'arrête de parler ? » {name} vous laisse répondre, puis reprend son bol et mange sans vous regarder.",
        "reply.face.solidarity": "« C'était ton choix, pas une dette. » {name} acquiesce, puis vous tend sa gourde sans rien ajouter.",
        "reply.face.uneasy": "{name} baisse les yeux. « J'entends bien. Mais mes journées, personne me les a rendues. »",
        "reply.face.cold": "« Au moins tu me regardes aujourd'hui. » {name} ne sourit pas.",
        "reply.evade.reprisal": "« Alors nous n'avons plus rien à nous dire. » {name} tourne le dos.",
        "reply.evade.solidarity": "{name} retire sa main du banc. « Je pensais que tu valais mieux que ça. »",
        "reply.evade.uneasy": "{name} serre les lèvres. « C'est facile, pour toi, d'oublier. »",
        "reply.evade.cold": "{name} retourne sa cuillère dans le bol. « Voilà. Toujours pas de mot. »",
        "noEcho": "Cette conversation n'est plus possible."
    },
    en: {
        "witnessLead": "The clerk has written down someone to be heard: {name}. That proves nothing.",
        "hear": "Have the clerk hear {name} (45 min)",
        "account.hearsay.protect": "{name} watches the door. 'I wasn't at the presses. But I know this person, and what they're saying smells like a culprit picked before anyone knew what happened.'",
        "account.hearsay.accuse": "{name} lowers their voice. 'I wasn't there. I heard the name before anyone told me what happened.'",
        "account.hearsay.uncertain": "{name} shrugs. 'I wasn't there. I know what they say in the canteen, that's all. Take it for what it's worth.'",
        "account.protect": "{name} rubs a palm. 'I worked near the presses all day. Saw nothing worth a conviction. Nothing.' The clerk sighs.",
        "account.accuse": "{name} clenches their jaw. 'People were saying that name before the guards arrived.' Asked whether they actually saw anything, they fall silent.",
        "account.uncertain": "{name} waits for the Hum to subside. 'I heard the crash. I never saw anyone touch the plates.'",
        "file": "Enter the statement in the case file (15 min)",
        "withhold": "Keep the statement out of the case file (15 min)",
        "decision.file": "The statement goes into the file. The clerk writes what was said, not necessarily what happened.",
        "decision.withhold": "You slip the sheet beneath a stack. The words remain in the room; the Council will not read them.",
        "recorded": "{name}'s statement was included in the decision. It does not prove guilt.",
        "aftermath.reprisal": "Later, {name} told the ration queue that you had handed someone over to the guards. Doors began closing on you.",
        "aftermath.solidarity": "{name} hasn't forgotten that day. Outside the canteen, a few tokens slipped into your hand, or a word in your favour when your name comes up.",
        "aftermath.uneasy": "{name} remembers you spoke up, but the sentence came down anyway. The thank-you stays stuck somewhere.",
        "aftermath.cold": "{name} remembers that you said nothing. Since then, when you pass each other, there's no greeting, just eyes sliding elsewhere.",
        "witnessRumour": "They say {accused} waited for {witness} after the shift. The witness took a different route the next morning.",
        "rumour.reprisal": "{name} tells anyone who'll listen in the paste queues how a name was handed to the Council. The new face in the district pays for it.",
        "rumour.solidarity": "{name} stood up for the new face in the district after the accusations. In the paste queue, two old-timers are still talking about it, like something they hadn't seen in years.",
        "meeting.reprisal": "{name} sets down a bowl of insect mash. 'They took my shifts. Did you think I would forget your name?'",
        "meeting.solidarity": "{name} makes room on the bench. The Hum nearly drowns them out. 'That day you spoke. I remember.'",
        "meeting.uneasy": "{name} will not look at you. 'You tried. I still lost my work.'",
        "meeting.cold": "{name} looks up. 'The day they wrote my name down, you were there.'",
        "witnessMemory.protect": "{name} stops halfway through a sentence. 'I told them what I knew. They wrote the rest.'",
        "witnessMemory.accuse": "{name} folds their arms. 'I never said I saw anyone sabotage anything. They heard what they wanted.'",
        "witnessMemory.uncertain": "{name} whispers, 'They asked for a culprit. I told them what the plates sounded like.'",
        "face": "Discuss the hearing and stand by your words (15 min)",
        "evade": "Brush aside their grievance (15 min)",
        "reply.face.reprisal": "'What are you here for? To get me to stop talking?' {name} hears you out, then picks up the bowl again and eats without looking at you.",
        "reply.face.solidarity": "'It was your choice, not a debt.' {name} nods, then hands you their flask without another word.",
        "reply.face.uneasy": "{name} looks down. 'I hear you. But nobody gave me my shifts back.'",
        "reply.face.cold": "'At least you can look me in the eye today.' {name} does not smile.",
        "reply.evade.reprisal": "'Then we have nothing left to discuss.' {name} turns away.",
        "reply.evade.solidarity": "{name} draws their hand back from the bench. 'I thought you were better than that.'",
        "reply.evade.uneasy": "{name} purses their lips. 'Easy for you to forget.'",
        "reply.evade.cold": "{name} stirs the mash. 'There. Still not a word.'",
        "noEcho": "This conversation is no longer available."
    },
    es: {
        "witnessLead": "El escribano ha anotado un nombre para declarar: {name}. Eso no prueba nada.",
        "hear": "Pedir que el escribano oiga a {name} (45 min)",
        "account.hearsay.protect": "{name} mira la puerta. «No estaba en las prensas. Pero conozco a esa persona, y lo que cuentan huele a culpable elegido antes de saber qué pasó».",
        "account.hearsay.accuse": "{name} baja la voz. «No estaba allí. Oí su nombre antes de enterarme de lo ocurrido». ",
        "account.hearsay.uncertain": "{name} se encoge de hombros. «No estuve allí. Sé lo que se dice en el comedor, nada más. Vale lo que vale».",
        "account.protect": "{name} se frota la mano. «Trabajé junto a las prensas todo el día. No vi nada que valga una condena. Nada». El escribano suspira.",
        "account.accuse": "{name} aprieta la mandíbula. «Ya se decía ese nombre antes de que llegaran los guardias». Al preguntar si lo vio actuar, guarda silencio.",
        "account.uncertain": "{name} espera a que baje el Zumbido. «Oí el estruendo. No vi a nadie tocar las placas». ",
        "file": "Adjuntar la declaración al expediente (15 min)",
        "withhold": "Ocultar la declaración al Consejo (15 min)",
        "decision.file": "Entrega la declaración. El escribano apunta las palabras, no necesariamente lo ocurrido.",
        "decision.withhold": "Esconde la hoja bajo un montón de papeles. Las palabras quedan en la sala, pero el Consejo no las leerá.",
        "recorded": "El testimonio de {name} figura en la resolución, pero no demuestra culpabilidad.",
        "aftermath.reprisal": "Más tarde, {name} contó en la cola de raciones que usted entregó a alguien a los guardias. Algunas puertas empezaron a cerrarse.",
        "aftermath.solidarity": "{name} no ha olvidado aquel día. A la salida del comedor, le desliza unas fichas en la mano, o sale en su defensa cuando alguien habla de usted.",
        "aftermath.uneasy": "{name} recuerda su defensa, pero la sanción cayó igual. El agradecimiento se le queda atascado.",
        "aftermath.cold": "{name} recuerda que usted no dijo nada. Desde entonces, cuando se cruzan, no hay saludo, solo una mirada que se desvía.",
        "witnessRumour": "Dicen que {accused} esperó a {witness} al acabar el turno. Al día siguiente, el testigo tomó otro camino.",
        "rumour.reprisal": "{name} le cuenta a quien quiera oírlo en las colas de pasta: alguien entregó un nombre al Consejo. La cara nueva del barrio paga el precio.",
        "rumour.solidarity": "{name} defendió a la cara nueva del barrio tras las acusaciones. En la cola de pasta, dos viejos todavía lo comentan, como algo que no se veía desde hacía tiempo.",
        "meeting.reprisal": "{name} deja su cuenco de pasta de insectos. «Me quitaron los turnos. ¿Creías que olvidaría tu nombre?»",
        "meeting.solidarity": "{name} le hace sitio en el banco. El Zumbido casi tapa su voz. «Aquel día hablaste. Lo recuerdo». ",
        "meeting.uneasy": "{name} evita mirarlo. «Lo intentaste. Aun así perdí el trabajo». ",
        "meeting.cold": "{name} alza la mirada. «El día que escribieron mi nombre, estabas allí». ",
        "witnessMemory.protect": "{name} se calla a media frase. «Dije lo que sabía. Ellos escribieron lo demás». ",
        "witnessMemory.accuse": "{name} cruza los brazos. «Nunca dije que hubiera visto a nadie sabotear nada. Oyeron lo que quisieron».",
        "witnessMemory.uncertain": "{name} murmura: «Pidieron un culpable. Les hablé del ruido de las placas». ",
        "face": "Volver al caso y responder por sus palabras (15 min)",
        "evade": "Desentenderse de sus reproches (15 min)",
        "reply.face.reprisal": "«¿A qué vienes? ¿A que deje de hablar?» {name} escucha, vuelve al cuenco y come sin levantar la vista.",
        "reply.face.solidarity": "«Fue tu decisión, no una deuda». {name} asiente y le tiende su cantimplora sin añadir nada.",
        "reply.face.uneasy": "{name} baja la mirada. «Ya te oigo. Pero mis turnos no me los ha devuelto nadie».",
        "reply.face.cold": "«Al menos hoy me miras a los ojos». {name} no sonríe.",
        "reply.evade.reprisal": "«Entonces ya no tenemos nada que hablar». {name} se da la vuelta.",
        "reply.evade.solidarity": "{name} retira la mano del banco. «Pensaba que valías más que eso».",
        "reply.evade.uneasy": "{name} frunce los labios. «Qué fácil es olvidar». ",
        "reply.evade.cold": "{name} remueve la pasta. «Ves, ni una palabra». ",
        "noEcho": "Esta conversación ya no está disponible."
    },
    hu: {
        "witnessLead": "Az írnok felírt egy nevet a kihallgatandók közé: {name}. Ez semmit sem bizonyít.",
        "hear": "{name} meghallgatása az írnok előtt (45 perc)",
        "account.hearsay.protect": "{name} az ajtót nézi. „Nem voltam a préseknél. De ismerem ezt az embert, és amit mondanak, az olyan, mintha előbb választották volna ki a bűnöst, mint hogy kiderült volna, mi történt.”",
        "account.hearsay.accuse": "{name} lehalkítja a hangját. „Nem voltam ott. Már azelőtt hallottam a nevét, hogy elmondták volna, mi történt.”",
        "account.hearsay.uncertain": "{name} vállat von. „Nem voltam ott. Annyit tudok, amit az ebédlőben beszélnek. Ennyit ér.”",
        "account.protect": "{name} a tenyerét dörzsöli. „Egész nap a prések mellett dolgoztam. Semmit sem láttam, ami ítéletet érne. Semmit.” Az írnok sóhajt.",
        "account.accuse": "{name} összeszorítja a fogát. „Már az őrök érkezése előtt is ezt a nevet emlegették.” Amikor megkérdezik, látott-e bármit, elhallgat.",
        "account.uncertain": "{name} kivárja, míg alábbhagy a Mélyzúgás. „Hallottam a csattanást. Nem láttam, ki nyúlt a lapokhoz.”",
        "file": "A vallomás csatolása az ügyhöz (15 perc)",
        "withhold": "A vallomás elhallgatása (15 perc)",
        "decision.file": "Az írnok csatolja a vallomást. A kimondott szavakat írja le, nem feltétlenül a történteket.",
        "decision.withhold": "A papírt a többi alá rejti. A szavak itt maradnak, de a Tanács nem olvassa őket.",
        "recorded": "{name} vallomása bekerült az ítéletbe. Ez nem bizonyítja a bűnösséget.",
        "aftermath.reprisal": "Később {name} az ételosztásnál mesélt arról, hogyan adtál valakit az őrök kezére. Ajtók csukódtak be előtted.",
        "aftermath.solidarity": "{name} nem felejtette el azt a napot. Az ebédlő előtt néhány zseton csúszik a kezedbe, vagy egy jó szó, amikor szóba kerül a neved.",
        "aftermath.uneasy": "{name} emlékszik, hogy kiálltál mellette, de a büntetés így is megszületett. A köszönet valahol elakad.",
        "aftermath.cold": "{name} emlékszik, hogy nem szóltál semmit. Azóta, ha összefuttok, nincs köszönés, csak egy másfelé csúszó tekintet.",
        "witnessRumour": "Azt beszélik, {accused} a műszak után megvárta {witness} személyét. A tanú másnap más úton ment haza.",
        "rumour.reprisal": "{name} a kásaosztásnál mindenkinek elmeséli, hogyan adtak ki egy nevet a Tanácsnak. A negyed új arca fizet meg érte.",
        "rumour.solidarity": "{name} kiállt a negyed új arca mellett a vádaskodás után. A kásaosztásnál két öreg még mindig erről beszél, mintha évek óta nem láttak volna ilyet.",
        "meeting.reprisal": "{name} leteszi a rovarkásás tálját. „Elvették a munkanapjaimat. Azt hitted, elfelejtem a neved?”",
        "meeting.solidarity": "{name} helyet hagy a padon. A Mélyzúgás szinte elnyomja a hangját. „Akkor megszólaltál. Emlékszem.”",
        "meeting.uneasy": "{name} elfordítja a tekintetét. „Próbáltad. De a munkámat így is elvesztettem.”",
        "meeting.cold": "{name} felnéz. „Amikor felírták a nevemet, te is ott voltál.”",
        "witnessMemory.protect": "{name} félbeszakítja a mondatot. „Azt mondtam el, amit tudtam. A többit ők írták.”",
        "witnessMemory.accuse": "{name} összefonja a karját. „Sosem mondtam, hogy bárkit láttam volna bármit is szabotálni. Azt hallották, amit akartak.”",
        "witnessMemory.uncertain": "{name} suttog: „Bűnöst kértek. Én a lapok csattanásáról beszéltem.”",
        "face": "Visszatérni az ügyre és vállalni a szavaidat (15 perc)",
        "evade": "Elhárítani a szemrehányást (15 perc)",
        "reply.face.reprisal": "„Minek jöttél? Hogy fogjam be a számat?” {name} meghallgat, aztán újra a tálja fölé hajol, és rád se nézve eszik tovább.",
        "reply.face.solidarity": "„A te döntésed volt, nem tartozás.” {name} bólint, aztán szó nélkül feléd nyújtja a kulacsát.",
        "reply.face.uneasy": "{name} lehajtja a fejét. „Értem, amit mondasz. De a munkanapjaimat senki sem adta vissza.”",
        "reply.face.cold": "„Legalább ma a szemembe nézel.” {name} nem mosolyog.",
        "reply.evade.reprisal": "„Akkor nincs miről beszélnünk.” {name} hátat fordít.",
        "reply.evade.solidarity": "{name} visszahúzza a kezét a padról. „Azt hittem, többet érsz ennél.”",
        "reply.evade.uneasy": "{name} összeszorítja az ajkát. „Neked könnyű felejteni.”",
        "reply.evade.cold": "{name} megkeveri a kását. „Így van. Megint egy szó sem.”",
        "noEcho": "Ez a beszélgetés már nem lehetséges."
    }
};
["fr", "en", "es", "hu"].forEach(lang => {
    const target = setup.translations[lang] || (setup.translations[lang] = {});
    Object.entries(SCAPEGOAT_AFTER_TEXTS[lang]).forEach(([key, value]) => {
        target[`scapegoat.after.${key}`] = value;
    });
});
