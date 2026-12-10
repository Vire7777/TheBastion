"use strict";

/* One resident, more than one genuinely lived story.  EventLedger remains the
 * only record of truth.  This module only reads accounts the speaker was
 * actually involved in and already knows; speaking is the moment at which the
 * PLAYER learns them.  Juxtaposition is not invented causality. */
setup.NPCBiographyCrossings = setup.NPCBiographyCrossings || {};
(() => {
    const B = setup.NPCBiographyCrossings;
    B.VERSION = 2;
    B.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    B.state = function () {
        const state = setup.SocialFabric.stream("npcBiography248", { version:1, last:{}, heard:{}, lastForm:{} });
        if (!state.last || typeof state.last !== "object") state.last = {};
        if (!state.heard || typeof state.heard !== "object") state.heard = {};
        if (!state.lastForm || typeof state.lastForm !== "object") state.lastForm = {};
        state.version = B.VERSION;
        return state;
    };
    B.kind = function (record) {
        if (record.family === "lostBelonging") return "plush";
        if (record.family === "debtNotebook" || record.family === "extortionClaim") return "notebook";
        if (String(record.family || "").toLowerCase().includes("scapegoat")) return "accusation";
        if (record.source === "context" && String(record.threadId || "").startsWith("living:")) return "living";
        const type = String(record.type || "");
        if (["loan", "repayment", "wagePressure", "rankReprisal", "extortionDemandRecorded"].includes(type)) return "money";
        if (["withdrawalCare", "recoveryStrain", "recoveryProgress", "recoveryRelapse", "recoveryResolve"].includes(type)) return "recovery";
        if (["rationTheft", "theftConfrontation", "theftRestitution", "theftRift", "theftTruce"].includes(type)) return "theft";
        if (["rankChallenge", "rankConcession", "rankPact", "resistPressure", "reportPressure", "sanctionAftermath"].includes(type)) return "authority";
        if (["aid", "refusal", "quarrel", "reconcile", "rationShare"].includes(type)) return "relations";
        return null;
    };
    B.informed = function (person, record) {
        return Boolean(person && record && Number(record.day) <= B.day()
            && Array.isArray(record.actorIds) && record.actorIds.includes(person.id)
            && Array.isArray(record.knownTo) && record.knownTo.includes(`npc:${person.id}`));
    };
    B.stories = function (person) {
        if (!person || person.alive === false || !setup.WorldState.hasSeenMap()) return [];
        const groups = new Map();
        for (const record of setup.EventLedger.forActor(person.id, { internal:true, limit:250 })) {
            if (!B.informed(person, record)) continue;
            const kind = B.kind(record);
            if (!kind) continue;
            const thread = String(record.threadId || `record:${record.id}`);
            if (!groups.has(thread)) groups.set(thread, []);
            groups.get(thread).push({ record, kind });
        }
        return [...groups.entries()].map(([thread, records]) => {
            const sorted = records.sort((a,b) => Number(b.record.day)-Number(a.record.day)
                || Number(b.record.serial)-Number(a.record.serial));
            return {thread, count:sorted.length, records:sorted, ...sorted[0]};
        }).sort((a,b) => b.count-a.count || Number(b.record.day)-Number(a.record.day));
    };
    B.role = (person, record) => record.truth && String(record.truth.actorId) === String(person.id) ? "actor" : "target";
    /* A sentence is independently grammatical. Never insert "And On day" or
     * concatenate a lower-case fragment after a sentence-ending full stop.
     * The optional date is a personal detail, not an omniscient chronology. */
    B.describe = function (person, entry) {
        const role = B.role(person, entry.record);
        const kind = entry.kind;
        const textKey = `story248.bio.${kind}.${role}`;
        const lang = setup.getLanguage ? setup.getLanguage() : "en";
        const dict = setup.translations[lang] || setup.translations.en;
        if (typeof dict[textKey] !== "string") return "";
        const toy = setup.StoryObjects && setup.StoryObjects.plush();
        const isChild = Boolean(toy && toy.childId === person.id);
        const key = kind === "plush" && isChild ? "story248.bio.plush.child" : textKey;
        const specificKey = `story248.bio.event.${String(entry.record.type || "")}.${role}`;
        const chosenKey = typeof dict[specificKey] === "string" ? specificKey : key;
        let clause = String(setup.t(chosenKey, {day:Number(entry.record.day)}) || "").trim()
            .replace(/[.\u3002]+$/, "");
        // First-person past-participle agreement must follow the actual speaker.
        if (person.sex === "female") {
            if (lang === "fr") clause = clause
                .replace("j'ai été mêlé", "j'ai été mêlée")
                .replace("je me suis disputé", "je me suis disputée")
                .replace("m'a impliqué", "m'a impliquée");
            if (lang === "es") clause = clause
                .replace("me vi implicado", "me vi implicada");
        }
        if (!clause) return "";
        // Reuse the already localized, first-person testimony for the actual
        // actor/target role. Those templates put the participant's name in a
        // grammatical sentence, rather than appending "X was involved too".
        // In particular, a recovery witness is not mistaken for the patient.
        const truth=entry.record.truth || {};
        const involved=(entry.record.actorIds || []).filter(id=>id!==person.id);
        const claimed=role === "actor" ? truth.targetId : truth.actorId;
        // An older record may include both named participants but omit its
        // targetId. Only infer a counterpart when exactly one person is listed.
        const otherId=String(claimed || (involved.length===1 ? involved[0] : ""));
        const other=otherId ? setup.NPCState.personById(otherId) : null;
        const voicedKey=`npc.voices.deed.${entry.record.type}.${role}`;
        const participant=Boolean(entry.record.source === "npcAutonomy" && other && other.id!==person.id
            && (entry.record.actorIds||[]).includes(other.id) && typeof dict[voicedKey]==="string");
        if (participant) clause=String(setup.t(voicedKey,{
            other:`${other.firstName} ${other.lastName}`, day:Number(entry.record.day),
            genders:{speaker:person.sex,other:other.sex}
        })||"").trim().replace(/[.\u3002]+$/,"");
        // A legacy loan record may lack a target field. It is still truthful
        // to name the unique co-actor when the speaker actually knows them.
        else if (entry.record.type === "loan" && other && (entry.record.actorIds||[]).includes(other.id)
            && (person.socialLinks||[]).some(link=>link.targetId===other.id))
            clause=String(setup.t(`story248.bio.namedLoan.${role}`,{
                name:`${other.firstName} ${other.lastName}`})||"").replace(/[.\u3002]+$/,"");
        const seed = `${setup.RNG.ensure().seed}:bio249:date:${person.id}:${entry.record.id}`;
        const dated = !participant && setup.RNG.unitFrom(seed) < 0.22;
        const prefix = dated ? `${setup.t("story248.bio.day", {day:Number(entry.record.day)})} ` : "";
        const sentence = prefix ? clause : clause.charAt(0).toLocaleUpperCase(lang) + clause.slice(1);
        return `${prefix}${sentence}.`;
    };
    /* For a multi-act story, recount a still-unheard episode rather than
     * endlessly repeating its final incident. No player knowledge on preview. */
    B.episode = function (group) {
        const chronological = (group.records || [group]).slice().sort((a,b) =>
            Number(a.record.day) - Number(b.record.day) || Number(a.record.serial) - Number(b.record.serial));
        const unknown = chronological.filter(entry => !setup.EventLedger.knows(entry.record.id, "player"));
        const selected = unknown[0] || chronological[chronological.length - 1];
        return { ...group, record:selected.record, kind:selected.kind };
    };
    B.pick = function (person, session) {
        const groups = B.stories(person);
        if (groups.length < 2) return null;
        const saved = B.state(), day = B.day();
        if (Number(saved.last[person.id] || -100) === day
            || Number(setup.NPCBiographyEpisodes?.state()?.last?.[person.id] || -100) === day) return null;
        const pairs = [];
        for (let i=0;i<Math.min(groups.length,12);i++) {
            for (let j=i+1;j<Math.min(groups.length,12);j++) {
                const first=B.episode(groups[i]), second=B.episode(groups[j]);
                // Two unrelated copies of the same act must not read as a
                // meaningful biographical intersection merely to raise counts.
                if (first.record.type === second.record.type) continue;
                if (!B.describe(person,first) || !B.describe(person,second)) continue;
                const key=[first.thread,second.thread].sort().join("||");
                const last=Number(saved.heard[`${person.id}:${key}`] || -100);
                if (day-last < 10) continue;
                const known=Number(setup.EventLedger.knows(first.record.id,"player"))
                    +Number(setup.EventLedger.knows(second.record.id,"player"));
                const knownThreads=[first,second].filter(entry => entry.records.some(item =>
                    setup.EventLedger.knows(item.record.id,"player"))).length;
                const unspoken=[first,second].filter(entry => !setup.EventLedger.knows(entry.record.id,"player")).length;
                pairs.push({ first,second,key,score:(first.count>1?5:0)+(second.count>1?5:0)
                    +knownThreads*4+unspoken*3-known + Math.min(14,day-last)/5
                    +setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:pair:${day}:${person.id}:${key}`) });
            }
        }
        return pairs.sort((a,b)=>b.score-a.score || a.key.localeCompare(b.key))[0] || null;
    };
    B.decorate = function (person,result) {
        if (!result || !["bastion","wellbeing"].includes(result._ordinaryTopic247)
            || result._npcPrivate245 || result._npcStoryVoice || result._npcLivedReaction
            || result._npcStoryBridge247 || result._eventLedgerConversation || result.mode
            || result.endConversation || result._npcBiography248 || result._npcAftermath017) return null;
        const session=setup.NPC.currentConversationSession(person);
        const pair=B.pick(person,session);
        if (!pair) return null;
        const serial=Number(session && session.serial)||0;
        if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:offer:${person.id}:${B.day()}:${serial}`) >= 0.92) return null;
        return B.makeCrossingResult(person,pair,result);
    };
    /* Existing factual two-episode voice. Ordinary talk offers it opportunistically;
     * an explicit request to listen may use the SAME renderer without rerolling
     * availability. The sole observer (below) still controls player knowledge. */
    B.makeCrossingResult = function (person,pair,result) {
        if (!person || !pair || !result) return null;
        const mood=setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
        const available=mood==="warm"?[0,3]:mood==="hard"?[2,3]:[1,3];
        let variant=available[Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:style:${person.id}:${pair.key}:${B.day()}`)*available.length)];
        const saved=B.state();
        if (saved.lastForm[person.id]===variant) variant=available.find(i=>i!==variant) ?? variant;
        const earlier=Number(pair.first.record.day)<=Number(pair.second.record.day)?pair.first:pair.second;
        const later=earlier===pair.first?pair.second:pair.first;
        const text=setup.t(`story248.bio.bridge.${variant}`, {
            first:B.describe(person,earlier), second:B.describe(person,later)
        });
        return {...result,text,chronicle:false,_npcBiography248:{personId:person.id,day:B.day(),
            pairKey:pair.key,ids:[earlier.record.id,later.record.id],variant,observed:false}};
    };
    B.observeDisplayed = function (result, visibleText) {
        const meta=result && result._npcBiography248;
        if (!meta || meta.observed || String(result.text || "") !== String(visibleText || "")) return false;
        const person=setup.NPCState.personById(meta.personId);
        if (!person || person.alive === false || Number(meta.day)>B.day()) return false;
        const events=meta.ids.map(id=>setup.EventLedger.findRecord(id));
        if (events.some(record=>!B.informed(person,record))) return false;
        // Lock before writing two testimonies, so re-rendering/F5 has no gain.
        meta.observed=true;
        const s=B.state();
        s.last[person.id]=B.day();
        s.heard[`${person.id}:${meta.pairKey}`]=B.day();
        if (Number.isInteger(meta.variant)) s.lastForm[person.id]=meta.variant;
        for (const event of events) {
            // Names spoken in an account become known only after DOM display.
            const role=B.role(person,event), otherId=role==="actor"?event.truth?.targetId:event.truth?.actorId;
            const other=otherId && setup.NPCState.personById(otherId);
            const locale=setup.getLanguage?setup.getLanguage():"en";
            const dict=setup.translations[locale]||setup.translations.en;
            if (other && event.source==="npcAutonomy"
                && typeof dict[`npc.voices.deed.${event.type}.${role}`]==="string")
                setup.NPC.revealPublicName(other);
            setup.EventLedger.teach(event.id,"player",{
                evidenceKind:"testimony",kind:"biographicalAccount",sourceId:person.id,
                reliability:"personalAccount",dayHeard:B.day(),coupledEventIds:meta.ids.slice() });
        }
        return true;
    };
    setup.ConversationProviders.register({id:"npc-biography-crossings-248",priority:32,
        decorateResult(person,result){return B.decorate(person,result);} });
    const copy={
        fr: {
            "bridge.0":"« {first} {second} Vous voulez que je revienne sur lequel ? »",
            "bridge.1":"« {first} {second} Attendez, je vous raconte les deux à la fois. »",
            "bridge.2":"« {first} {second} Ne cherchez pas forcément un rapport. C'est juste que les deux me reviennent. »",
            "bridge.3":"« {first} {second} J'en parle trop ? Dites-le, au moins. »",
            "money.actor":"j'ai dû régler une affaire d'argent.","money.target":"on m'a pris ou réclamé de l'argent.",
            "recovery.actor":"j'ai accompagné une personne en difficulté.","recovery.target":"j'ai eu besoin d'aide pour traverser une période difficile.",
            "theft.actor":"j'ai été mêlé à une affaire de ration disparue.","theft.target":"une affaire de ration volée a continué à peser sur ma vie.",
            "authority.actor":"j'ai dû tenir tête à quelqu'un au travail.","authority.target":"une confrontation au travail, et plus personne ne m'a parlé pareil.",
            "relations.actor":"je suis en froid avec quelqu'un.","relations.target":"quelqu'un de mon entourage et moi avons traversé une dispute.",
            "plush.actor":"ma fille a perdu une peluche à laquelle nous tenions.","plush.target":"ma fille a perdu une peluche à laquelle nous tenions.",
            "plush.child":"j'ai perdu ma peluche et les adultes se sont disputés.",
            "notebook.actor":"un carnet de sommes réclamées est passé de main en main.","notebook.target":"mon nom est dans un carnet de recouvrement, à côté d'une somme que personne n'a jamais prouvée.",
            "accusation.actor":"une accusation m'a impliqué.","accusation.target":"une accusation m'a impliqué.",
            "living.actor":"j'ai traversé une autre affaire ici.","living.target":"j'ai traversé une autre affaire ici."
        },
        en: {
            "bridge.0":"\"{first} {second} Which one did you want to ask about?\"",
            "bridge.1":"\"{first} {second} Hang on, I'm telling you both at once.\"",
            "bridge.2":"\"{first} {second} Don't go looking for a connection. They've both been on my mind, that's all.\"",
            "bridge.3":"\"{first} {second} Am I going on too much? You can tell me.\"",
            "money.actor":"I had to handle a money dispute.","money.target":"someone took or demanded money from me.",
            "recovery.actor":"I helped someone through a difficult spell.","recovery.target":"I needed help to get through a difficult spell.",
            "theft.actor":"I was involved in an affair over missing rations.","theft.target":"a stolen-ration affair has followed me.",
            "authority.actor":"I stood up to someone at work.","authority.target":"a run-in at work, and nobody spoke to me the same way after.",
            "relations.actor":"I'm on bad terms with someone.","relations.target":"someone close to me and I went through a dispute.",
            "plush.actor":"my daughter lost a stuffed toy that mattered to us.","plush.target":"my daughter lost a stuffed toy that mattered to us.",
            "plush.child":"I lost my stuffed toy and the grown-ups argued.",
            "notebook.actor":"a notebook listing claimed payments passed from hand to hand.","notebook.target":"my name is in a collection notebook, next to a sum nobody has ever proved.",
            "accusation.actor":"an accusation involved me.","accusation.target":"an accusation involved me.",
            "living.actor":"I went through another incident here.","living.target":"I went through another incident here."
        },
        es: {
            "bridge.0":"«{first} {second} ¿Por cuál querías preguntarme?»",
            "bridge.1":"«{first} {second} Espera, te estoy contando las dos cosas a la vez.»",
            "bridge.2":"«{first} {second} No busques una relación a la fuerza. Simplemente me acuerdo de las dos cosas.»",
            "bridge.3":"«{first} {second} ¿Me estoy alargando? Dímelo, al menos.»",
            "money.actor":"tuve que afrontar un problema de dinero.","money.target":"alguien me quitó o me exigió dinero.",
            "recovery.actor":"ayudé a alguien en una mala época.","recovery.target":"necesité ayuda para superar una mala época.",
            "theft.actor":"me vi implicado en un asunto de raciones desaparecidas.","theft.target":"me persiguió un asunto de raciones robadas.",
            "authority.actor":"me enfrenté a alguien en el trabajo.","authority.target":"un enfrentamiento en el trabajo, y nadie volvió a hablarme igual.",
            "relations.actor":"estoy a malas con alguien.","relations.target":"una persona cercana y yo tuvimos un conflicto.",
            "plush.actor":"mi hija perdió un peluche importante para nosotros.","plush.target":"mi hija perdió un peluche importante para nosotros.",
            "plush.child":"perdí mi peluche y los mayores discutieron.",
            "notebook.actor":"un cuaderno de cantidades reclamadas pasó de mano en mano.","notebook.target":"mi nombre está en un cuaderno de cobros, junto a una suma que nadie ha demostrado nunca.",
            "accusation.actor":"me vi implicado en una acusación.","accusation.target":"me vi implicado en una acusación.",
            "living.actor":"viví otro incidente aquí.","living.target":"viví otro incidente aquí."
        },
        hu: {
            "bridge.0":"„{first} {second} Melyikről szeretne még kérdezni?”",
            "bridge.1":"„{first} {second} Várjon, egyszerre mondom a kettőt.”",
            "bridge.2":"„{first} {second} Ne keressen feltétlenül összefüggést. Csak mindkettő eszembe jut.”",
            "bridge.3":"„{first} {second} Túl sokat beszélek? Legalább szóljon.”",
            "money.actor":"egy pénzügyet kellett rendeznem.","money.target":"pénzt vettek el tőlem, vagy követeltek rajtam.",
            "recovery.actor":"segítettem valakinek egy nehéz időszakban.","recovery.target":"segítségre szorultam egy nehéz időszakban.",
            "theft.actor":"eltűnt élelem miatt kerültem bajba.","theft.target":"egy lopott adag miatt kerültem bajba.",
            "authority.actor":"szembeszálltam valakivel a munkahelyemen.","authority.target":"egy munkahelyi összetűzés után senki sem beszélt velem ugyanúgy.",
            "relations.actor":"rossz viszonyba kerültem valakivel.","relations.target":"egy ismerősömmel vitába keveredtünk.",
            "plush.actor":"a lányom elveszített egy fontos plüssállatot.","plush.target":"a lányom elveszített egy fontos plüssállatot.",
            "plush.child":"elveszítettem a plüssállatomat, és a felnőttek veszekedtek.",
            "notebook.actor":"kézről kézre járt egy füzet a követelt összegekkel.","notebook.target":"a nevem ott van egy behajtási füzetben, egy összeg mellett, amit soha senki nem bizonyított.",
            "accusation.actor":"egy vád engem is érintett.","accusation.target":"egy vád engem is érintett.",
            "living.actor":"egy másik történetben is részt vettem.","living.target":"egy másik történetben is részt vettem."
        }
    };
    const datedAndSpecific = {
        fr: {
            day:"Je me souviens de ceci :",
            "rationTheft.actor":"j'ai pris des rations qui n'étaient pas à moi.",
            "rationTheft.target":"on m'a volé une ration.",
            "theftConfrontation.actor":"j'ai demandé des comptes à propos d'un vol.",
            "theftConfrontation.target":"on m'a demandé des comptes pour une ration.",
            "wagePressure.actor":"j'ai retenu une paie pour faire plier quelqu'un.",
            "wagePressure.target":"on a retenu une partie de ma paie.",
            "rankChallenge.actor":"j'ai osé contester quelqu'un qui avait du pouvoir.",
            "rankChallenge.target":"quelqu'un m'a tenu tête devant les autres.",
            "rankReprisal.actor":"j'ai fait payer à quelqu'un de m'avoir tenu tête.",
            "rankReprisal.target":"j'ai subi des représailles après une contestation.",
            "withdrawalCare.actor":"j'ai aidé quelqu'un qui traversait le manque.",
            "withdrawalCare.target":"j'ai eu de l'aide pour traverser le manque.",
            "recoveryRelapse.actor":"j'ai vu quelqu'un rechuter.",
            "recoveryRelapse.target":"j'ai rechuté après avoir tenté de reprendre pied.",
            "recoveryResolve.actor":"j'ai vu quelqu'un commencer à se rétablir.",
            "recoveryResolve.target":"j'ai commencé à me remettre de mes difficultés.",
            "loan.actor":"j'ai prêté des jetons à quelqu'un.",
            "loan.target":"j'ai dû emprunter quelques jetons.",
            "repayment.actor":"j'ai rendu une somme que je devais.",
            "repayment.target":"on m'a remboursé ce qui m'était dû.",
            "plushLost.actor":"une peluche importante pour ma famille s'est perdue.",
            "plushLost.target":"une peluche importante pour ma famille s'est perdue.",
            "householdQuarrel.actor":"la perte d'une peluche a déclenché une dispute chez nous.",
            "householdQuarrel.target":"nous nous sommes disputés après la perte d'une peluche.",
            "aid.actor":"j'ai aidé une autre personne.",
            "aid.target":"on m'a apporté de l'aide.",
            "refusal.actor":"j'ai refusé une demande.",
            "refusal.target":"on m'a refusé quelque chose que je demandais.",
            "quarrel.actor":"je me suis disputé avec quelqu'un.",
            "quarrel.target":"une dispute a éclaté entre moi et quelqu'un.",
            "reconcile.actor":"j'ai essayé de faire la paix après une dispute.",
            "reconcile.target":"nous avons commencé à nous réconcilier.",
            "rationShare.actor":"j'ai partagé une partie de mes rations.",
            "rationShare.target":"on a partagé une ration avec moi.",
            "sanctionAftermath.actor":"une sanction a laissé des traces autour de moi.",
            "sanctionAftermath.target":"une sanction a continué à peser sur ma vie.",
            "extortionDemandRecorded.actor":"j'ai noté une somme que notre groupe dit qu'on lui doit.",
            "extortionDemandRecorded.target":"on a écrit mon nom à côté d'une somme que je conteste.",
        },
        en: {
            day:"I remember this:",
            "rationTheft.actor":"I took rations that weren't mine.","rationTheft.target":"someone stole a ration from me.",
            "theftConfrontation.actor":"I demanded answers about a theft.","theftConfrontation.target":"someone demanded answers from me about a ration.",
            "wagePressure.actor":"I held back someone's wages to bring them into line.","wagePressure.target":"part of my wages were withheld.",
            "rankChallenge.actor":"I challenged someone with authority.","rankChallenge.target":"someone stood up to me in front of others.",
            "rankReprisal.actor":"I made someone pay for standing up to me.","rankReprisal.target":"I faced retaliation after a challenge.",
            "withdrawalCare.actor":"I helped someone through withdrawal.","withdrawalCare.target":"I had help getting through withdrawal.",
            "recoveryRelapse.actor":"I saw someone relapse.","recoveryRelapse.target":"I relapsed after trying to recover.",
            "recoveryResolve.actor":"I saw someone beginning to recover.","recoveryResolve.target":"I started to recover from my troubles.",
            "loan.actor":"I lent someone tokens.","loan.target":"I had to borrow some tokens.",
            "repayment.actor":"I paid back what I owed.","repayment.target":"someone paid back what they owed me.",
            "plushLost.actor":"a toy that mattered to my family went missing.","plushLost.target":"a toy that mattered to my family went missing.",
            "householdQuarrel.actor":"we argued after losing a toy.","householdQuarrel.target":"we argued after losing a toy.",
            "aid.actor":"I helped another person.",
            "aid.target":"someone came to my aid.",
            "refusal.actor":"I refused a request.",
            "refusal.target":"someone refused what I asked for.",
            "quarrel.actor":"I argued with someone.",
            "quarrel.target":"I was caught in an argument.",
            "reconcile.actor":"I tried to make peace after an argument.",
            "reconcile.target":"we started to make peace again.",
            "rationShare.actor":"I shared some of my rations.",
            "rationShare.target":"someone shared food with me.",
            "sanctionAftermath.actor":"a sanction left consequences around me.",
            "sanctionAftermath.target":"a sanction continued to weigh on my life.",
            "extortionDemandRecorded.actor":"I wrote down a sum our group says it's owed.",
            "extortionDemandRecorded.target":"someone wrote my name beside a sum I dispute.",
        },
        es: {
            day:"Recuerdo aquello:",
            "rationTheft.actor":"cogí unas raciones ajenas.","rationTheft.target":"me robaron una ración.",
            "theftConfrontation.actor":"pedí explicaciones por un robo.","theftConfrontation.target":"me pidieron explicaciones por una ración.",
            "wagePressure.actor":"retuve una paga para doblegar a alguien.","wagePressure.target":"me retuvieron parte del salario.",
            "rankChallenge.actor":"me atreví a desafiar a alguien con poder.","rankChallenge.target":"alguien me plantó cara delante de los demás.",
            "rankReprisal.actor":"le hice pagar a alguien por plantarme cara.","rankReprisal.target":"sufrí represalias por una protesta.",
            "withdrawalCare.actor":"ayudé a alguien a superar el síndrome de abstinencia.","withdrawalCare.target":"tuve ayuda para pasar la abstinencia.",
            "recoveryRelapse.actor":"vi cómo alguien recaía.","recoveryRelapse.target":"recaí cuando intentaba recuperarme.",
            "recoveryResolve.actor":"vi a alguien empezar a recuperarse.","recoveryResolve.target":"empecé a recuperarme de mis dificultades.",
            "loan.actor":"presté fichas a alguien.","loan.target":"tuve que pedir unas fichas prestadas.",
            "repayment.actor":"devolví lo que debía.","repayment.target":"me devolvieron lo que me debían.",
            "plushLost.actor":"se perdió un peluche importante para mi familia.","plushLost.target":"se perdió un peluche importante para mi familia.",
            "householdQuarrel.actor":"discutimos tras perder un peluche.","householdQuarrel.target":"discutimos tras perder un peluche.",
            "aid.actor":"ayudé a otra persona.",
            "aid.target":"alguien me ayudó.",
            "refusal.actor":"rechacé una petición.",
            "refusal.target":"me negaron algo que pedía.",
            "quarrel.actor":"discutí con alguien.",
            "quarrel.target":"tuve una discusión con otra persona.",
            "reconcile.actor":"intenté reconciliarme tras una discusión.",
            "reconcile.target":"empezamos a reconciliarnos.",
            "rationShare.actor":"compartí parte de mis raciones.",
            "rationShare.target":"alguien compartió comida conmigo.",
            "sanctionAftermath.actor":"una sanción dejó consecuencias a mi alrededor.",
            "sanctionAftermath.target":"una sanción siguió pesando sobre mi vida.",
            "extortionDemandRecorded.actor":"apunté una suma que nuestro grupo dice que le deben.",
            "extortionDemandRecorded.target":"escribieron mi nombre junto a una suma que no reconozco.",
        },
        hu: {
            day:"Emlékszem rá:",
            "rationTheft.actor":"elvittem valaki más adagját.","rationTheft.target":"ellopták az adagomat.",
            "theftConfrontation.actor":"számon kértem egy lopást.","theftConfrontation.target":"számon kértek tőlem egy adagot.",
            "wagePressure.actor":"visszatartottam valakinek a bérét, hogy megtörjem.","wagePressure.target":"visszatartották a bérem egy részét.",
            "rankChallenge.actor":"szembeszálltam egy hatalmon lévő emberrel.","rankChallenge.target":"valaki mások előtt szállt szembe velem.",
            "rankReprisal.actor":"megfizettettem valakivel, hogy szembeszállt velem.","rankReprisal.target":"megtorlás ért, amiért tiltakoztam.",
            "withdrawalCare.actor":"segítettem valakinek az elvonás alatt.","withdrawalCare.target":"segítséget kaptam, amikor elvonással küzdöttem.",
            "recoveryRelapse.actor":"láttam valakit visszaesni.","recoveryRelapse.target":"visszaestem, miközben próbáltam talpra állni.",
            "recoveryResolve.actor":"láttam valakit felépülni.","recoveryResolve.target":"kezdtem talpra állni.",
            "loan.actor":"zsetont adtam kölcsön.","loan.target":"zsetont kellett kölcsönkérnem.",
            "repayment.actor":"visszaadtam a tartozásomat.","repayment.target":"visszaadták a nekem járó összeget.",
            "plushLost.actor":"eltűnt a családunknak fontos plüssállat.","plushLost.target":"eltűnt a családunknak fontos plüssállat.",
            "householdQuarrel.actor":"összevesztünk a plüssállat elvesztése után.","householdQuarrel.target":"összevesztünk a plüssállat elvesztése után.",
            "aid.actor":"segítettem valakinek.",
            "aid.target":"valaki segített nekem.",
            "refusal.actor":"elutasítottam egy kérést.",
            "refusal.target":"elutasították a kérésemet.",
            "quarrel.actor":"összevesztem valakivel.",
            "quarrel.target":"vitába keveredtem valakivel.",
            "reconcile.actor":"próbáltam kibékülni valakivel.",
            "reconcile.target":"kezdtünk kibékülni.",
            "rationShare.actor":"megosztottam az adagomat valakivel.",
            "rationShare.target":"valaki megosztotta velem az ételét.",
            "sanctionAftermath.actor":"egy szankciónak további következményei lettek körülöttem.",
            "sanctionAftermath.target":"egy büntetés tovább nyomta a vállamat.",
            "extortionDemandRecorded.actor":"felírtam egy összeget, amivel állítólag a csoportunknak tartoznak.",
            "extortionDemandRecorded.target":"a nevem mellé felírtak egy összeget, amit vitatok."
        }
    };
    for (const [lang,table] of Object.entries(datedAndSpecific)) {
        setup.translations[lang]["story248.bio.day"] = table.day;
        for (const [key,value] of Object.entries(table)) if (key !== "day")
            setup.translations[lang][`story248.bio.event.${key}`] = value;
    }
    for (const [lang,table] of Object.entries(copy))
        for (const [key,value] of Object.entries(table))
            setup.translations[lang][`story248.bio.${key}`]=value;
    const namedLoans={
        fr:{actor:"j'ai prêté de l'argent à {name}",target:"j'ai emprunté de l'argent à {name}"},
        en:{actor:"I lent money to {name}",target:"I borrowed money from {name}"},
        es:{actor:"presté dinero a {name}",target:"pedí dinero prestado a {name}"},
        hu:{actor:"{name} tőlem kapott kölcsön pénzt",target:"{name} pénzt adott nekem kölcsön"}
    };
    for (const [lang,copies] of Object.entries(namedLoans))
        for (const [role,value] of Object.entries(copies))
            setup.translations[lang][`story248.bio.namedLoan.${role}`]=value;
})();
