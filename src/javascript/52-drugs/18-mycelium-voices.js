"use strict";

/* v106: a drug consequence must be *heard*, not only stored. All accounts
 * come from firsthand or witnessed facts in the single EventLedger. No
 * rumour can infer a seller, a secret network, or the cause of symptoms.
 * Rendered-dialogue observation is the ONLY player-knowledge boundary. */
setup.DrugSocialVoices = setup.DrugSocialVoices || {};
(() => {
    const V = setup.DrugSocialVoices;
    V.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    V.adult = person => Boolean(person && person.alive !== false && setup.Utils.isAdult(person)
        && setup.Drugs.ensureNPCProfile(person)?.eligible);
    V.state = () => setup.WorldState.section("drugSocialVoices106", {
        version: 1, heard: {}, lastHeard: {}, helped: {}
    });
    V.fact = (record, person) => Boolean(record && person && V.adult(person)
        && ["mycelium105", "mycelium106"].includes(record.source)
        && (record.actorIds || []).includes(person.id)
        && setup.EventLedger.knows(record.id, `npc:${person.id}`));

    /* Only the first newly consumed dose and a genuine later pattern become
     * dialogue-worthy. Daily purchases do not create a permanent ledger row. */
    V.noteUse = (person, day) => {
        const p = setup.Drugs.ensureNPCProfile(person);
        if (!V.adult(person) || !p || ![1, 6].includes(Number(p.totalConsumed))) return null;
        const stage = Number(p.totalConsumed) === 1 ? "firstUse" : "continuedUse";
        return setup.EventLedger.emit({
            id: `mycelium106:${person.id}:${stage}:${day}`,
            source: "mycelium106", family: "drugHealth", type: stage,
            actorIds: [person.id], knownTo: [`npc:${person.id}`],
            truth: {personId: person.id, consumedFromPersonalStock: true}
        });
    };

    /* A vocation has a social consequence only when the worker is physically
     * present to SEE distress. No imaginary treatment or extra medicine. */
    V.observeProfession = (person, day) => {
        if (!V.adult(person) || !Number(person.state?.currentLocation)) return null;
        const profile = setup.Drugs.ensureNPCProfile(person);
        if (Number(profile.lastVocationWitnessDay) > 0
            && day - Number(profile.lastVocationWitnessDay) < 21) return null;
        const allowed = ["medic", "pharmacist", "orderly", "preacher", "priest", "artist", "scout"];
        const samePlace = witness => witness && witness.id !== person.id && V.adult(witness)
            && allowed.includes(witness.occupation)
            && Number(witness.state?.currentLocation) === Number(person.state?.currentLocation)
            && (witness.state?.currentVenue ?? null) === (person.state?.currentVenue ?? null)
            && witness.state?.departedFromBastion !== true
            && witness.state?.expeditionAwayId == null;
        const witnesses = setup.NPC.ensurePopulation().filter(samePlace)
            .sort((a, b) => setup.Utils.stringHash(`${day}:${person.id}:${a.id}:vocation106`)
                - setup.Utils.stringHash(`${day}:${person.id}:${b.id}:vocation106`));
        const witness = witnesses[0];
        if (!witness) return null;
        profile.lastVocationWitnessDay = day;
        const record = setup.EventLedger.emit({
            id: `mycelium106:${person.id}:witness:${witness.id}:${day}`,
            source: "mycelium106", family: "familyHealth", type: "professionWitness",
            actorIds: [person.id, witness.id], witnessIds: [witness.id],
            knownTo: [`npc:${person.id}`, `npc:${witness.id}`],
            truth: {personId: person.id, witnessId: witness.id,
                occupation: witness.occupation, observation: "distress", cause: "unknown"}
        });
        if (record && setup.NPCMemory?.record) setup.NPCMemory.record(witness, {
            source: "mycelium106:professionWitness", type: "witnessDistress", valence: -1,
            weight: 4, tags: ["health", "worry", "work"]
        });
        return record;
    };

    V.noteStockDepleted = (person, networkId) => {
        if (!V.adult(person) || !setup.Clandestine.NETWORK_DEFINITIONS[networkId]
            || setup.Clandestine.pressFenceStock(person, networkId)) return null;
        const batch = setup.Clandestine.supplierShipment(person, networkId);
        if (!batch || Number(batch.initial) <= 0 || Number(batch.remaining) !== 0
            || setup.Clandestine.availableStock(person, networkId) > 0) return null;
        return setup.EventLedger.emit({
            id: `mycelium106:${person.id}:depleted:${networkId}:${batch.arrivalDay}`,
            source: "mycelium106", family: "clandestineTrade", type: "stockDepleted",
            actorIds: [person.id], knownTo: [`npc:${person.id}`],
            truth: {personId: person.id, networkId, shipmentDay: batch.arrivalDay,
                exhaustedPhysicalLot: true}
        });
    };

    V.householdFact = person => {
        const p = setup.Drugs.ensureNPCProfile(person);
        if (!V.adult(person) || !p?.lastWitnessedPersonId || !p?.lastWitnessedStrainDay) return null;
        const id = `mycelium105:${p.lastWitnessedPersonId}:household:${p.lastWitnessedStrainDay}`;
        const record = setup.EventLedger.findRecord(id);
        return record && (record.witnessIds || []).includes(person.id)
            && setup.EventLedger.knows(id, `npc:${person.id}`) ? record : null;
    };
    V.typeFor = (record, person) => {
        if (!record || !person) return null;
        if (record.source === "mycelium105") {
            if (record.type === "visibleDistress" && (record.witnessIds || []).includes(person.id)) return "household";
            if ((record.actorIds || []).includes(person.id)
                && ["dependence", "withdrawal"].includes(record.type)) return record.type;
        }
        if (record.source === "mycelium106") {
            if (record.type === "stockDepleted" && record.truth?.personId === person.id)
                return "dealerShortage";
            if (record.type === "professionWitness" && record.truth?.witnessId === person.id) {
                const job = String(person.occupation || "");
                if (["medic", "pharmacist", "orderly"].includes(job)) return "caregiver";
                if (["preacher", "priest"].includes(job)) return "preacher";
                if (job === "artist") return "artist";
                if (job === "scout") return "scout";
            }
            if (record.type === "playerSupport" && record.truth?.personId === person.id)
                return record.truth?.kind === "inventive" ? "supportPractical" : "supportArtistic";
            if (record.truth?.personId === person.id
                && ["firstUse", "continuedUse"].includes(record.type)) return record.type;
        }
        return null;
    };
    V.visibleToSpeaker = (person, kind) => {
        if (!V.adult(person)) return false;
        const relation = person.playerRelation || {};
        const trust = Number(relation.trust) || 0;
        const familiarity = Number(relation.familiarity) || 0;
        if (kind === "dealerShortage") return trust >= 10
            && setup.Clandestine.isKnownSupplier(person);
        if (["household", "dependence", "withdrawal", "firstUse", "continuedUse"].includes(kind))
            return trust >= (kind === "household" ? 10 : 4) || (trust >= 0 && familiarity >= 5);
        return true; // A professional speaks about what they saw, without naming the sufferer.
    };
    V.candidate = person => {
        if (!V.adult(person) || !setup.WorldState.hasSeenMap()) return null;
        const day = V.day(), state = V.state(), seen = new Map();
        const records = setup.EventLedger.forActor(person.id, {
            internal: true, sinceDay: Math.max(1, day - 90), limit: 65
        });
        const household = V.householdFact(person);
        if (household) records.push(household);
        for (const record of records) {
            if (!record || seen.has(record.id) || !setup.EventLedger.knows(record.id, `npc:${person.id}`)) continue;
            seen.set(record.id, record);
        }
        const importance = { withdrawal: 15, dependence: 14, household: 12, dealerShortage: 12, caregiver: 11,
            preacher: 9, artist: 9, scout: 9, supportPractical: 13, supportArtistic: 13,
            continuedUse: 8, firstUse: 7 };
        return [...seen.values()].map(record => ({ record, kind: V.typeFor(record, person) }))
            .filter(item => item.kind && V.visibleToSpeaker(person, item.kind)
                && day - Number(item.record.day) <= (["caregiver", "preacher", "artist", "scout", "household", "dealerShortage"].includes(item.kind) ? 45 : 90)
                && !state.heard[`${person.id}:${item.record.id}`]
                && (item.kind.startsWith("support") || !setup.EventLedger.knows(item.record.id, "player")))
            .sort((a, b) => (importance[b.kind] || 0) - (importance[a.kind] || 0)
                || Number(b.record.day) - Number(a.record.day))[0] || null;
    };
    V.line = (person, item) => setup.t(`mycelium106.voice.${item.kind}`);
    V.pack = (person, item, preface = "") => ({
        text: `${preface ? `${preface}\n\n` : ""}${V.line(person, item)}`,
        recordConversation: false,
        _myceliumVoice106: { speakerId: person.id, eventId: item.record.id,
            spoken: V.line(person, item), kind: item.kind, heard: false }
    });
    V.ask = (person, actionId) => {
        if (actionId === "mycelium106:ask") {
            const item = V.candidate(person);
            return item ? V.pack(person, item) : {text: setup.t("mycelium106.noNews"), recordConversation: false};
        }
        if (!["mycelium106:support:inventive", "mycelium106:support:artisticMind"].includes(actionId)) return undefined;
        const trait = actionId.endsWith("inventive") ? "inventive" : "artisticMind";
        const p = setup.Drugs.ensureNPCProfile(person), state = V.state(), day = V.day();
        const eligible = V.supportSource(person);
        if (!V.adult(person) || !eligible || !setup.CharacterCreation.hasTrait(trait)
            || state.helped[`${person.id}:${eligible.id}`])
            return {text: setup.t("mycelium106.noNews"), recordConversation: false};
        state.helped[`${person.id}:${eligible.id}`] = day;
        person.playerRelation = person.playerRelation || {trust: 0, affinity: 0, respect: 0, familiarity: 0, fear: 0};
        person.playerRelation.trust = setup.Utils.clamp((Number(person.playerRelation.trust) || 0) + 1, -100, 100);
        const kind = trait === "inventive" ? "inventive" : "artistic";
        const field = kind === "inventive" ? "respect" : "affinity";
        person.playerRelation[field] = setup.Utils.clamp((Number(person.playerRelation[field]) || 0) + 2, -100, 100);
        if (setup.NPCMemory?.record) setup.NPCMemory.record(person, {
            source: `mycelium106:playerSupport:${kind}`, type: "helpReceived", valence: 1,
            weight: 4, tags: ["health", "help", "player"]
        });
        setup.EventLedger.emit({
            id: `mycelium106:${person.id}:support:${kind}:${day}`,
            source: "mycelium106", family: "familyHealth", type: "playerSupport",
            actorIds: [person.id], knownTo: ["player", `npc:${person.id}`],
            truth: {personId: person.id, kind, reasonEventId: eligible.id,
                outcome: "listenedAndProposed", noMedicalCure: true}
        });
        return {text: setup.t(`mycelium106.support.${kind}`), recordConversation: false};
    };
    V.supportSource = person => {
        if (!V.adult(person)) return null;
        const events = setup.EventLedger.forActor(person.id, {
            internal: true, sinceDay: Math.max(1, V.day() - 60), limit: 70
        });
        return events.slice().reverse().find(rec => rec.source === "mycelium105"
            && ["withdrawal", "dependence"].includes(rec.type)
            && rec.actorIds?.includes(person.id) && setup.EventLedger.knows(rec.id, "player")
            && V.visibleToSpeaker(person, rec.type)) || null;
    };
    V.observeDisplayed = (result, visibleText, person) => {
        const m = result?._myceliumVoice106;
        if (!m || m.heard || m.speakerId !== person?.id
            || !String(visibleText || "").includes(m.spoken)
            || String(result.text || "") !== String(visibleText || "")) return false;
        const rec = setup.EventLedger.findRecord(m.eventId);
        if (!rec || !setup.EventLedger.knows(rec.id, `npc:${person.id}`)) return false;
        m.heard = true;
        const state = V.state(), day = V.day();
        state.heard[`${person.id}:${rec.id}`] = day;
        state.lastHeard[person.id] = day;
        // Tell the player ONLY the spoken account, never the private truth
        // with sellerIds, networks or other unspoken names.
        setup.EventLedger.teach(rec.id, "player", {
            key: `mycelium106.voice.${m.kind}`, evidenceKind: "testimony",
            sourceId: person.id, firsthand: true, level: 2,
            reliability: "personalAccount"
        });
        return true;
    };
    setup.ConversationProviders.register({
        id: "drug-social-voices-106", priority: 3,
        decorateResult(person, result, context) {
            if (context.continuing || result?.mode || result?.npcInitiative || result?.ended
                || result?.choice || result?._npcStoryVoice || result?._npcLivedReaction
                || result?._npcBiography248 || result?._npcAftermath017
                || result?._npcPrivate245 || result?._npcPrivate245Reaction
                || result?._myceliumVoice106 || result?._eventLedgerConversation) return null;
            const s = V.state();
            if (V.day() - Number(s.lastHeard[person?.id] || -100) < 7) return null;
            const item = V.candidate(person);
            if (!item) return null;
            const base = String(result?.text || setup.NPC.conversationOpening(person));
            return {...result, ...V.pack(person, item, base)};
        },
        actionGroups(person) {
            const result = [];
            if (V.candidate(person)) result.push({headingKey: "conversation.category.discussion",
                actions: [{id: "mycelium106:ask", labelKey: "mycelium106.ask", cssClass: "is-discussion"}]});
            const source = V.supportSource(person), s = V.state();
            if (source && !s.helped[`${person.id}:${source.id}`]) {
                const actions = [];
                if (setup.CharacterCreation.hasTrait("inventive"))
                    actions.push({id: "mycelium106:support:inventive", labelKey: "mycelium106.help.inventive", cssClass: "is-discussion"});
                if (setup.CharacterCreation.hasTrait("artisticMind"))
                    actions.push({id: "mycelium106:support:artisticMind", labelKey: "mycelium106.help.artisticMind", cssClass: "is-discussion"});
                if (actions.length) result.push({headingKey: "conversation.category.discussion", actions});
            }
            return result;
        },
        resolveAction(person, actionId) {
            if (!String(actionId).startsWith("mycelium106:")) return undefined;
            return V.ask(person, actionId);
        }
    });

    const translations = {
        fr: {
            "voice.dealerShortage": "« Plus rien. J'ai vendu mon dernier lot. Le prochain arrivage ? Quand il viendra. S'il vient. »",
            ask: "Lui demander comment ça va, ces derniers jours",
            noNews: "« Pas aujourd'hui. J'en ai assez dit pour l'instant. »",
            "voice.firstUse": "« J'ai essayé l'eau de mycélium, il y a quelques jours. Je ne sais pas encore ce qu'elle va me faire. Personne n'a l'air de le savoir, d'ailleurs. »",
            "voice.continuedUse": "« Je m'étais dit : une fiole, une seule. Maintenant, c'est plus vite fait de compter les jours sans. »",
            "voice.dependence": "« Je pensais pouvoir m'en passer. Maintenant, rien que l'idée de manquer me serre le ventre. »",
            "voice.withdrawal": "« Plus de fioles. Le manque me tient depuis le réveil, et il faut quand même aller travailler. Manger. Faire comme si. »",
            "voice.household": "« Quelqu'un de mon foyer va mal en ce moment. Je l'ai vu, mais je ne vais pas raconter sa vie à sa place. »",
            "voice.caregiver": "« Quelqu'un est passé me voir, pas en bon état. Les symptômes, je les vois. D'où ils viennent, je ne vais pas le deviner. »",
            "voice.preacher": "« J'ai vu quelqu'un souffrir. Ce que cette âme traverse, je l'ignore. Parfois, se taire et écouter, c'est la seule prière utile. »",
            "voice.artist": "« J'ai croisé quelqu'un d'épuisé, l'autre jour. Je l'ai regardé longtemps. Je me demande si je l'ai vu, au fond. »",
            "voice.scout": "« Les yeux creux, les mains qui ne tiennent pas en place… je connais ces signes-là. Ce qui l'a mené là, par contre, aucune idée. »",
            "voice.supportPractical": "« J'ai gardé votre idée, pour organiser mes journées. Le manque ne part pas pour autant. Mais le matin, au moins, je sais par quoi commencer. »",
            "voice.supportArtistic": "« J'ai repensé à ce que vous m'avez dit. En parler sans tout expliquer… ça aide un peu. Le manque est toujours là, remarquez. »",
            "help.inventive": "Inventif : l'aider à organiser ses tâches pour les jours difficiles",
            "help.artisticMind": "Esprit artistique : lui proposer d'en parler, sans jugement",
            "support.inventive": "« Commencer par ce que j'arrive encore à faire, c'est ça ? » Un temps. « D'accord. Je vais essayer. »",
            "support.artistic": "« Je n'ai pas l'habitude de raconter ça… Laissez-moi chercher par où commencer. »"
        },
        en: {
            "voice.dealerShortage": "“Nothing left. My last lot's gone. The next delivery? When it comes. If it comes.”",
            ask: "Ask how they've been doing lately",
            noNews: "“Not today. I've said enough for now.”",
            "voice.firstUse": "“I tried mycelium water a few days ago. I don't know yet what it'll do to me. Nobody seems to know, actually.”",
            "voice.continuedUse": "“I told myself: one flask, just one. Now it's quicker to count the days without.”",
            "voice.dependence": "“I thought I could do without it. Now even the thought of running out tightens my stomach.”",
            "voice.withdrawal": "“No flasks left. The withdrawal's had hold of me since I woke up, and I still have to go to work. Eat. Act normal.”",
            "voice.household": "“Someone at home is going through a bad time. I've seen it, but their story isn't mine to tell.”",
            "voice.caregiver": "“Someone came to see me recently, not in good shape. The symptoms I can see. Where they come from, I'm not going to guess.”",
            "voice.preacher": "“I saw someone suffering. What that soul is going through, I cannot say. Sometimes the only prayer worth anything is to be quiet and listen.”",
            "voice.artist": "“I came across someone worn out the other day. I looked at them for a long time. I wonder if I actually saw them.”",
            "voice.scout": "“Hollow eyes, hands that won't keep still… I know those signs. What brought them there, though, no idea.”",
            "voice.supportPractical": "“I kept your idea for organising my days. The craving doesn't go away. But in the morning, at least, I know where to start.”",
            "voice.supportArtistic": "“I thought about what you told me. Talking about it without explaining everything… it helps a little. The craving's still there, mind you.”",
            "help.inventive": "Inventive: help organise tasks for difficult days",
            "help.artisticMind": "Artistic mind: offer to listen, no judgment",
            "support.inventive": "“Start with what I can still manage, is that it?” A pause. “All right. I'll try.”",
            "support.artistic": "“I'm not used to telling this… Give me a moment to work out where to start.”"
        },
        es: {
            "voice.dealerShortage": "«No queda nada. Vendí mi último lote. ¿La próxima entrega? Cuando llegue. Si llega».",
            ask: "Preguntarle cómo lo lleva estos últimos días",
            noNews: "«Hoy no. Ya he dicho bastante por ahora».",
            "voice.firstUse": "«Probé el agua de micelio hace unos días. Todavía no sé qué me va a hacer. Nadie parece saberlo, la verdad».",
            "voice.continuedUse": "«Me dije: un frasco, solo uno. Ahora es más rápido contar los días sin».",
            "voice.dependence": "«Creía que podía pasar sin ella. Ahora solo pensar en que se acabe me encoge el estómago».",
            "voice.withdrawal": "«No quedan frascos. La abstinencia no me suelta desde que me desperté, y aun así hay que ir a trabajar. Comer. Hacer como si nada».",
            "voice.household": "«Alguien de mi casa lo está pasando mal. Lo he visto, pero no me toca contar su vida».",
            "voice.caregiver": "«Hace poco vino a verme alguien en mal estado. Los síntomas los veo. De dónde vienen, eso no lo voy a adivinar».",
            "voice.preacher": "«Vi a alguien sufrir. Lo que esa alma está pasando, no lo sé. A veces, callar y escuchar es la única oración que sirve».",
            "voice.artist": "«El otro día me crucé con alguien agotado. Lo miré mucho rato. Me pregunto si llegué a verlo de verdad».",
            "voice.scout": "«Los ojos hundidos, las manos que no se están quietas… conozco esas señales. Qué llevó a esa persona hasta ahí, ni idea».",
            "voice.supportPractical": "«Me quedé con su idea para organizar mis días. El ansia no se va por eso. Pero por la mañana, al menos, sé por dónde empezar».",
            "voice.supportArtistic": "«He pensado en lo que me dijo. Hablarlo sin tener que explicarlo todo… ayuda un poco. El ansia sigue ahí, eso sí».",
            "help.inventive": "Inventivo: ayudarle a organizar sus tareas",
            "help.artisticMind": "Mente artística: ofrecerle hablar sin juicios",
            "support.inventive": "«Empezar por lo que todavía consigo hacer, ¿no?» Una pausa. «De acuerdo. Lo intentaré».",
            "support.artistic": "«No suelo contar esto… Déjeme pensar por dónde empezar»."
        },
        hu: {
            "voice.dealerShortage": "„Semmi sincs. Elment az utolsó szállítmányom. A következő? Majd ha jön. Ha egyáltalán jön.”",
            ask: "Megkérdezni, hogy van mostanában",
            noNews: "„Ma nem. Egyelőre eleget mondtam.”",
            "voice.firstUse": "„Pár napja kipróbáltam a micéliumvizet. Még nem tudom, mit fog tenni velem. Úgy látom, ezt senki sem tudja.”",
            "voice.continuedUse": "„Azt mondtam magamnak: egy fiola, csak egy. Most már gyorsabb megszámolni azokat a napokat, amikor nem iszom.”",
            "voice.dependence": "„Azt hittem, kibírom nélküle. Most már attól is összeszorul a gyomrom, ha elfogyhat.”",
            "voice.withdrawal": "„Elfogytak a fiolák. Ébredés óta nem ereszt az elvonás, és közben dolgozni is kell. Enni. Úgy tenni, mintha minden rendben volna.”",
            "voice.household": "„Valaki otthon most nehéz időszakon megy át. Láttam, de nem az én dolgom elmesélni az életét.”",
            "voice.caregiver": "„Nemrég bejött hozzám valaki, elég rossz állapotban. A tüneteket látom. Hogy honnan erednek, azt nem fogom találgatni.”",
            "voice.preacher": "„Láttam valakit szenvedni. Hogy min megy keresztül az a lélek, nem tudom. Néha a hallgatás és a meghallgatás az egyetlen ima, ami ér valamit.”",
            "voice.artist": "„A minap összefutottam valakivel, aki teljesen ki volt merülve. Sokáig néztem. Azon gondolkodom, hogy valóban láttam-e.”",
            "voice.scout": "„Beesett szem, kéz, ami nem marad nyugton… ismerem ezeket a jeleket. Hogy mi vezetett idáig, arról fogalmam sincs.”",
            "voice.supportPractical": "„Megfogadtam az ötletét, hogyan osszam be a napjaimat. A hiányérzet ettől nem múlik el. De reggelente legalább tudom, mivel kezdjem.”",
            "voice.supportArtistic": "„Gondolkodtam azon, amit mondott. Beszélni róla anélkül, hogy mindent megmagyaráznék… ez segít egy kicsit. A hiányérzet persze még megvan.”",
            "help.inventive": "Leleményes: segíteni beosztani a nehéz napok feladatait",
            "help.artisticMind": "Művészi érzék: meghallgatni, ítélkezés nélkül",
            "support.inventive": "„Azzal kezdeni, ami még megy, igaz?” Egy kis szünet. „Rendben. Megpróbálom.”",
            "support.artistic": "„Nem szoktam ezt elmesélni… Hadd gondoljam végig, hol kezdjem.”"
        }
    };
    for (const [lang, lines] of Object.entries(translations)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`mycelium106.${key}`] = value;
    }
})();
