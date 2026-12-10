"use strict";

/* An existing incident can be heard from both people involved, without
 * treating either account as an omniscient verdict. A first firsthand account
 * must reach the conversation DOM before a contextual second question appears.
 * All episodes and identities come from YouthLives and EventLedger. */
setup.TwoPerspectives = setup.TwoPerspectives || {};
(() => {
    const P = setup.TwoPerspectives;
    P.VERSION = 1;
    P.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    P.roll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:perspectives018:${key}`);
    P.state = function () {
        const state = setup.SocialFabric.stream("twoPerspectives018", { version: 1, answered: {} });
        if (!state.answered || typeof state.answered !== "object" || Array.isArray(state.answered)) state.answered = {};
        state.version = P.VERSION;
        return state;
    };
    P.canSpeak = person => setup.NarrativeAftermath.canSpeak(person)
        && Number(person.age) >= 6 && Number(person.age) < 18;
    P.validEpisode = function (episode, person) {
        if (!P.canSpeak(person) || !episode || episode.status !== "resolved"
            || ![episode.actorId, episode.targetId].includes(person.id)) return null;
        const age = P.day() - Number(episode.day);
        if (age < 7 || age > 90 || Number(episode.endDay) > P.day()) return null;
        const first = setup.YouthLives.person(episode.actorId);
        const second = setup.YouthLives.person(episode.targetId);
        const record = setup.EventLedger.findRecord(episode.lastEventId);
        if (!setup.YouthLives.present(first) || !setup.YouthLives.present(second)
            || !record || record.source !== "youth209" || record.threadId !== episode.id) return null;
        return record;
    };
    P.findYouth = function (person) {
        if (!P.canSpeak(person)) return null;
        // No second retelling by this same young person in the same visit.
        // The player may still seek another witness on another day.
        if (Number(setup.YouthLives.state().lastAsked[person.id] || 0) === P.day()) return null;
        const episodes = setup.NarrativeAftermath.recentYouth(person);
        const answered = P.state().answered;
        for (const episode of episodes) {
            if (setup.YouthLives.wasToldToday(person, episode.id)) continue;
            const latest = P.validEpisode(episode, person);
            if (!latest) continue;
            // A first-person account may have been heard while the incident
            // was still unfolding. Its :begin record remains a real, dated
            // part of the same thread even once :outcome becomes the latest
            // record. Do not lose that lead or replace it with omniscience.
            const beginning = setup.EventLedger.findRecord(`${episode.id}:begin`);
            const records = [latest, beginning].filter(record => record && record.source === "youth209"
                && record.threadId === episode.id);
            for (const record of records) {
                if (!setup.EventLedger.knows(record.id, "player")) continue;
                if (answered[`${record.id}:${person.id}`]) continue;
                const perceived = record.perceptions?.player || {};
                const sourceId = String(perceived.sourceId || "");
                const participants = [episode.actorId, episode.targetId];
                if (perceived.firsthand !== true || !participants.includes(sourceId)
                    || sourceId === person.id) continue;
                if (Object.keys(setup.NarrativeAftermath.state().heard).some(key =>
                    key.startsWith(`youth:${person.id}:${episode.id}:`))) continue;
                const prior = setup.YouthLives.person(sourceId);
                if (!prior) continue;
                const key = `perspective018.${episode.kind}.${person.id === episode.actorId ? "actor" : "target"}`;
                return { type: "youth", episode, record, prior, speaker: person, key };
            }
        }
        return null;
    };
    P.findMentor = function (person) {
        if (!person || !setup.NarrativeAftermath.canSpeak(person)
            || Number(person.age) < 18) return null;
        const candidate = setup.NarrativeAftermath.mentorCandidate(person, setup.NarrativeAftermath.state());
        if (!candidate || !setup.EventLedger.knows(candidate.eventId, "player")) return null;
        const record = setup.EventLedger.findRecord(candidate.eventId);
        const prior = record?.perceptions?.player || {};
        const first = setup.NPCState.personById(String(prior.sourceId || ""));
        if (!first || !prior.sourceId || prior.sourceId === person.id
            || prior.reliability !== "personalAccount" || record.source !== "mentorTurnover"
            || P.state().answered[`${record.id}:${person.id}`]) return null;
        const missing = setup.NPCState.personById(candidate.otherId);
        if (!missing || missing.alive !== false || missing.disappearance?.by !== "burners") return null;
        return { type: "mentor", record, prior: first, speaker: person,
            missing, kind: candidate.kind, role: candidate.role, values: candidate.values };
    };
    P.find = person => P.findYouth(person) || P.findMentor(person);
    P.hint = function (person) {
        if (!P.canSpeak(person)) {
            const candidate = person && setup.NarrativeAftermath.canSpeak(person)
                && Number(person.age) >= 18
                ? setup.NarrativeAftermath.mentorCandidate(person, setup.NarrativeAftermath.state())
                : null;
            if (!candidate || setup.EventLedger.knows(candidate.eventId, "player")) return null;
            return P.roll(`mentor-hint:${person.id}:${candidate.eventId}:${Math.floor(P.day() / 3)}`) < 0.40
                ? setup.t("perspective018.hint.mentor") : null;
        }
        const story = setup.NarrativeAftermath.recentYouth(person).find(episode =>
            !setup.EventLedger.knows(episode.lastEventId, "player"));
        if (!story) return null;
        const outcome = story.status === "interrupted" ? "taken" : story.outcome;
        const hints = { returnedHelp: "help", drifted: "drift", reconcile: "mend",
            resisted: "strain", worsened: "strain", taken: "loss" };
        const category = hints[outcome];
        if (!category) return null;
        // Hints make a first conversation discoverable, but do not reveal
        // another person's name, grant event knowledge or choose a motive.
        const window = Math.floor(P.day() / 3);
        if (P.roll(`hint:${person.id}:${story.id}:${window}`) >= 0.55) return null;
        return setup.t(`perspective018.hint.${category}`);
    };
    P.actionGroups = function (person) {
        const item = P.find(person);
        if (!item) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [{
            id: `perspective018:ask:${item.record.id}`,
            labelKey: item.type === "mentor" ? "perspective018.askMentor"
                : setup.NPC.isNameKnown(item.prior) ? "perspective018.ask"
                    : "perspective018.askUnknown",
            variables: { other: item.type === "mentor" ? item.values.other
                : setup.NPC.displayName(item.prior) }, cssClass: "is-discussion"
        }] }];
    };
    P.answer = function (person, actionId) {
        const prefix = "perspective018:ask:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        const item = P.find(person);
        if (!item || String(actionId).slice(prefix.length) !== item.record.id)
            return { text: setup.t("perspective018.unavailable"), chronicle: false };
        const locale = setup.getLanguage ? setup.getLanguage() : "en";
        const copy = setup.translations[locale] || setup.translations.en;
        let text;
        if (item.type === "youth") {
            const ep = item.episode;
            if (typeof copy[item.key] !== "string"
                || typeof copy[`perspective018.outcome.${ep.outcome}`] !== "string")
                return { text: setup.t("perspective018.unavailable"), chronicle: false };
            text = `${setup.WitnessTrails?.voiceIntro(person, ep) || ""} ${setup.t(item.key, { other: setup.YouthLives.name(item.prior),
                day: ep.day })} ${setup.t(`perspective018.outcome.${ep.outcome}`)}`.trim();
        } else {
            const key = `perspective018.mentor.${item.kind}.${item.role}`;
            if (typeof copy[key] !== "string")
                return { text: setup.t("perspective018.unavailable"), chronicle: false };
            text = setup.t(key, item.values);
        }
        return { text, chronicle: false, _npcPerspective018: {
            type: item.type, eventId: item.record.id,
            episodeId: item.episode?.id || null, personId: person.id,
            priorId: item.prior.id, dayPrepared: P.day(), observed: false
        } };
    };
    P.observeDisplayed = function (result, visibleText) {
        const meta = result?._npcPerspective018;
        if (!meta || meta.observed || String(result.text || "") !== String(visibleText || "")) return false;
        const person = setup.YouthLives.person(meta.personId);
        const current = P.find(person);
        if (!current || current.record.id !== meta.eventId || current.type !== meta.type
            || current.prior.id !== meta.priorId) return false;
        const record = current.record;
        const prior = record.perceptions?.player || {};
        const state = P.state(), key = `${record.id}:${person.id}`;
        if (state.answered[key]) return false;
        meta.observed = true;
        const accounts = Array.isArray(prior.corroboratingAccounts) ? prior.corroboratingAccounts.slice() : [];
        accounts.push({ sourceId: person.id, kind: "secondPerspective", dayHeard: P.day(),
            evidenceKind: "testimony", firsthand: current.type === "youth",
            reliability: "personalAccount" });
        // Keep the first personal account as the primary perception; do not
        // replace it or convert two perspectives into proven guilt.
        setup.SocialFabric.publishSpoken({ eventId: record.id,
            perception: { ...prior, corroboratingAccounts: accounts.slice(-2) },
            namedIds: current.type === "youth" ? [current.prior.id] : [] });
        state.answered[key] = P.day();
        if (current.type === "youth") setup.YouthLives.markTold(person,current.episode.id);
        for (const [pastKey, day] of Object.entries(state.answered))
            if (P.day() - Number(day) > 180) delete state.answered[pastKey];
        return true;
    };
    setup.ConversationProviders.register({ id: "two-perspectives-018", priority: 34,
        openingAddon(person) { return P.hint(person); },
        actionGroups(person) { return P.actionGroups(person); },
        resolveAction(person, actionId) { return P.answer(person, actionId); }
    });
    const copy = {
        fr: {
            "askUnknown": "Lui demander sa version de cette histoire",
            "askMentor": "Lui demander ce qui a changé depuis que {other} n'est plus là",
            "hint.mentor": "« Ici, il y a un nom qu'on prononce encore à voix basse. »",
            "mentor.vacant.colleague": "Depuis que {other} n'est plus là, les cours de {skill} sont à l'arrêt. On a demandé autour de nous. Rien.",
            "mentor.replaced.colleague": "Depuis que {other} n'est plus là, le travail a repris. Les cours aussi. Mais on n'apprend plus de la même façon.",
            "mentor.vacant.close": "{other} me manque. Et pour les leçons de {skill}, il n'y a personne. Personne qui ose, en tout cas.",
            "mentor.replaced.close": "{other} me manque. Il y a quelqu'un de nouveau pour enseigner {skill}, quelqu'un de bien, sûrement. Ce n'est pas pareil.",
            ask: "Lui demander sa version de l'histoire avec {other}",
            unavailable: "\u00ab Je ne peux pas en parler maintenant. \u00bb",
            "hint.help": "« Je finis encore mes corvées à deux, des fois. Ça va plus vite. »",
            "hint.drift": "« Il y en a qui faisaient tout ensemble, et qui maintenant se disent à peine bonjour. »",
            "hint.mend": "« Même après une sale histoire, il y en a qui finissent par se reparler. Ça arrive. »",
            "hint.strain": "« Depuis quelque temps, je regarde à qui je tourne le dos. »",
            "hint.loss": "« À l'heure des corvées, il y a un trou dans le rang. Personne n'en parle. »",
            "sharedWork.actor": "\u00ab Au jour {day}, j'ai travaill\u00e9 avec {other} pour finir une corv\u00e9e. \u00bb",
            "sharedWork.target": "\u00ab {other} et moi avons fini une corv\u00e9e ensemble au jour {day}. Je m'en souviens. \u00bb",
            "welcome.actor": "\u00ab Au jour {day}, j'ai fait une place \u00e0 {other}, qui venait d'arriver. \u00bb",
            "welcome.target": "\u00ab Au jour {day}, j'arrivais au Bastion. {other} m'a fait une place dans le groupe. \u00bb",
            "blame.actor": "« Oui, au jour {day}, j'ai mis la faute sur le dos de {other}. J'aimerais pouvoir ravaler ce que j'ai dit. Je peux pas. »",
            "blame.target": "« Au jour {day}, c'est {other} qui a lancé l'accusation contre moi. Sa version, je la connais. Elle est fausse. »",
            "exclude.actor": "\u00ab Au jour {day}, j'ai refus\u00e9 une place \u00e0 {other} dans notre groupe de corv\u00e9es. \u00bb",
            "exclude.target": "« Au jour {day}, {other} m'a fermé la porte du groupe. Ça, je ne l'ai pas oublié. »",
            "outcome.returnedHelp": "Depuis, on s'est encore rendu service.",
            "outcome.drifted": "Depuis, nous nous sommes \u00e9loign\u00e9s.",
            "outcome.reconcile": "Nous avons fini par nous reparler.",
            "outcome.resisted": "Nous gardons nos distances aujourd'hui.",
            "outcome.worsened": "Depuis, c'est pire entre nous."
        },
        en: {
            "askUnknown": "Ask for their side of this story",
            "askMentor": "Ask what has changed since {other} has been gone",
            "hint.mentor": "'There's a name people here still say quietly.'",
            "mentor.vacant.colleague": "Since {other} has been gone, the {skill} lessons have stopped. We've asked around. Nothing.",
            "mentor.replaced.colleague": "Since {other} has been gone, work has started up again. The lessons too. But we don't learn the same way.",
            "mentor.vacant.close": "I miss {other}. And for the {skill} lessons, there's nobody. Nobody who dares, anyway.",
            "mentor.replaced.close": "I miss {other}. There's someone new teaching {skill}, a decent sort, probably. It's not the same.",
            ask: "Ask for their side of the story with {other}",
            unavailable: "'I cannot speak about it now.'",
            "hint.help": "'I still finish my chores with someone sometimes. Goes quicker.'",
            "hint.drift": "'Some who used to do everything together barely say hello now.'",
            "hint.mend": "'Even after a nasty business, some people end up talking again. It happens.'",
            "hint.strain": "'Lately I watch who I turn my back on.'",
            "hint.loss": "'At chore time there's a gap in the line. Nobody talks about it.'",
            "sharedWork.actor": "'On day {day}, I worked with {other} to finish a chore.'",
            "sharedWork.target": "'On day {day}, {other} and I finished a chore together. I remember.'",
            "welcome.actor": "'On day {day}, I made room for {other}, who had only just arrived.'",
            "welcome.target": "'When I arrived, {other} made room for me in the group on day {day}.'",
            "blame.actor": "'Yes, on day {day}, I put the blame on {other}. I'd like to take back what I said. I can't.'",
            "blame.target": "'On day {day}, it was {other} who pointed the finger at me. I know their version. It's wrong.'",
            "exclude.actor": "'On day {day} I refused {other} a place in our work group.'",
            "exclude.target": "'On day {day}, {other} shut me out of the group. I haven't forgotten that.'",
            "outcome.returnedHelp": "We've helped each other out since.",
            "outcome.drifted": "Since then, we have grown apart.",
            "outcome.reconcile": "We eventually began speaking again.",
            "outcome.resisted": "We keep our distance these days.",
            "outcome.worsened": "It's been worse between us since."
        },
        es: {
            "askUnknown": "Preguntarle su versión de esta historia",
            "askMentor": "Preguntarle qué ha cambiado desde que {other} no está",
            "hint.mentor": "«Aquí hay un nombre que todavía se dice en voz baja.»",
            "mentor.vacant.colleague": "Desde que {other} no está, las clases de {skill} están paradas. Hemos preguntado por ahí. Nada.",
            "mentor.replaced.colleague": "Desde que {other} no está, el trabajo ha vuelto a empezar. Las clases también. Pero ya no se aprende igual.",
            "mentor.vacant.close": "Echo de menos a {other}. Y para las clases de {skill} no hay nadie. Nadie que se atreva, al menos.",
            "mentor.replaced.close": "Echo de menos a {other}. Hay alguien nuevo enseñando {skill}, buena gente, seguramente. No es lo mismo.",
            ask: "Preguntarle su versi\u00f3n de la historia con {other}",
            unavailable: "\u00abAhora no puedo hablar de eso.\u00bb",
            "hint.help": "«A veces sigo terminando las tareas con alguien. Se va más rápido.»",
            "hint.drift": "«Hay quienes lo hacían todo juntos y ahora apenas se saludan.»",
            "hint.mend": "«Incluso después de un mal asunto, hay quien acaba volviendo a hablarse. Pasa.»",
            "hint.strain": "«Últimamente me fijo en a quién le doy la espalda.»",
            "hint.loss": "«A la hora de las tareas hay un hueco en la fila. Nadie habla de ello.»",
            "sharedWork.actor": "\u00abEl d\u00eda {day} trabaj\u00e9 con {other} para terminar una tarea.\u00bb",
            "sharedWork.target": "\u00abEl d\u00eda {day}, {other} y yo acabamos una tarea juntos. Lo recuerdo.\u00bb",
            "welcome.actor": "\u00abEl d\u00eda {day} hice sitio a {other}, que acababa de llegar.\u00bb",
            "welcome.target": "\u00abCuando llegu\u00e9, {other} me hizo sitio en el grupo el d\u00eda {day}.\u00bb",
            "blame.actor": "«Sí, el día {day} le eché la culpa a {other}. Me gustaría tragarme lo que dije. No puedo.»",
            "blame.target": "«El día {day} fue {other} quien me señaló. Conozco su versión. Es falsa.»",
            "exclude.actor": "\u00abEl d\u00eda {day} negu\u00e9 a {other} un sitio en nuestro grupo de trabajo.\u00bb",
            "exclude.target": "«El día {day}, {other} me cerró la puerta del grupo. Eso no lo he olvidado.»",
            "outcome.returnedHelp": "Desde entonces nos hemos echado una mano más de una vez.",
            "outcome.drifted": "Desde entonces nos distanciamos.",
            "outcome.reconcile": "Al final volvimos a hablar.",
            "outcome.resisted": "Ahora mantenemos las distancias.",
            "outcome.worsened": "Desde entonces, la cosa ha ido a peor entre nosotros."
        },
        hu: {
            "askUnknown": "Megkérdezni, hogyan emlékszik erre a történetre",
            "askMentor": "Megkérdezni, mi változott, mióta {other} nincs itt",
            "hint.mentor": "„Van itt egy név, amit még mindig halkan mondanak ki.”",
            "mentor.vacant.colleague": "Mióta {other} nincs itt, {skill} oktatása szünetel. Körbekérdeztünk. Semmi.",
            "mentor.replaced.colleague": "Mióta {other} nincs itt, újraindult a munka. Az órák is. De már nem ugyanúgy tanulunk.",
            "mentor.vacant.close": "{other} hiányzik. {skill} oktatására pedig nincs senki. Legalábbis senki, aki merné vállalni.",
            "mentor.replaced.close": "{other} hiányzik. Van valaki új, aki tanítja ezt: {skill}. Biztos rendes ember. De nem ugyanaz.",
            ask: "Megk\u00e9rdezni, hogyan eml\u00e9kszik a {other} t\u00f6rt\u00e9net\u00e9re",
            unavailable: "\u201eMost nem tudok err\u0151l besz\u00e9lni.\u201d",
            "hint.help": "„Néha még most is ketten fejezzük be a munkát. Úgy gyorsabb.”",
            "hint.drift": "„Vannak, akik régen mindent együtt csináltak, most meg alig köszönnek egymásnak.”",
            "hint.mend": "„Egy csúnya ügy után is van, aki végül újra szóba áll a másikkal. Előfordul.”",
            "hint.strain": "„Mostanában figyelek, kinek fordítok hátat.”",
            "hint.loss": "„Munkakezdéskor van egy rés a sorban. Senki sem beszél róla.”",
            "sharedWork.actor": "\u201eA {day}. napon {other} velem dolgozott egy feladaton.\u201d",
            "sharedWork.target": "\u201eA {day}. napon {other} seg\u00edtett egy feladat v\u00e9g\u00e9n. Eml\u00e9kszem r\u00e1.\u201d",
            "welcome.actor": "\u201eA {day}. napon helyet adtam {other} sz\u00e1m\u00e1ra, aki akkor \u00e9rkezett.\u201d",
            "welcome.target": "\u201eAmikor meg\u00e9rkeztem, {other} helyet adott nekem a csoportban a {day}. napon.\u201d",
            "blame.actor": "„Igen, a {day}. napon {other} nyakába varrtam a hibát. Szívesen visszaszívnám, amit mondtam. De nem lehet.”",
            "blame.target": "„A {day}. napon {other} volt az, aki ujjal mutatott rám. Ismerem a változatát. Nem igaz, egy szó sem.”",
            "exclude.actor": "\u201eA {day}. napon {other} nem ker\u00fclhetett be a munkacsoportunkba miattam.\u201d",
            "exclude.target": "„A {day}. napon {other} kizárt a csoportból. Ezt nem felejtettem el.”",
            "outcome.returnedHelp": "Azóta is kisegítjük egymást.",
            "outcome.drifted": "Az\u00f3ta elt\u00e1volodtunk egym\u00e1st\u00f3l.",
            "outcome.reconcile": "V\u00e9g\u00fcl \u00fajra besz\u00e9lni kezdt\u00fcnk.",
            "outcome.resisted": "Ma is tartjuk a t\u00e1vols\u00e1got.",
            "outcome.worsened": "Azóta csak rosszabb köztünk."
        }
    };
    for (const [lang, lines] of Object.entries(copy)) {
        for (const [key, value] of Object.entries(lines))
            setup.translations[lang][`perspective018.${key}`] = value;
    }
})();
