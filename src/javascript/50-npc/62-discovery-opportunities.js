"use strict";
/* V019: Opportunities to HEAR existing histories, never new histories.
 * A first-person youth or a colleague of a lost mentor may drop a small,
 * grounded conversational cue. A credible workmate may notice changed
 * behaviour without claiming to know the hidden incident. Following it up
 * is optional. Only an actual rendered witness account teaches EventLedger.
 * All choices are derived from keyed seed reads; no gameplay RNG is consumed.
 */
setup.NarrativeDiscovery = setup.NarrativeDiscovery || {};
(() => {
    const D = setup.NarrativeDiscovery;
    D.VERSION = 1;
    D.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    D.roll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:discovery019:${key}`);
    D.session = person => setup.NPC.currentConversationSession(person);
    D.episodeFor = function (person) {
        if (!setup.YouthLives.isSpeaker(person) || !setup.NarrativeAftermath.canSpeak(person)) return null;
        const ep = setup.YouthLives.latestFor(person);
        if (!ep || D.day() - Number(ep.day) < 3 || D.day() - Number(ep.day) > 90
            || ![ep.actorId, ep.targetId].includes(person.id)
            || !setup.EventLedger.findRecord(ep.lastEventId)
            || setup.EventLedger.knows(ep.lastEventId, "player")) return null;
        // A cue must never promise an account that the normal action would
        // block through its seven-day no-farming cooldown.
        if (D.day() - Number(setup.YouthLives.state().lastAsked[person.id] || -100) < 7) return null;
        return ep;
    };
    D.mentorFor = function (person) {
        if (!person || Number(person.age) < 18 || !setup.NarrativeAftermath.canSpeak(person)) return null;
        const c = setup.NarrativeAftermath.mentorCandidate(person, setup.NarrativeAftermath.state());
        return c && !setup.EventLedger.knows(c.eventId, "player") ? c : null;
    };
    D.bystanderFor = function (person) {
        if (!person || Number(person.age) < 18 || !setup.NarrativeAftermath.canSpeak(person)
            || !Number(person.workLocation)) return null;
        const youth = setup.YouthLives;
        // A colleague may notice changes at work, not read another resident's
        // private thoughts. Requiring an actual shared workplace and prior
        // residence avoids omniscient hearsay from new immigrants.
        return youth.state().episodes.slice().reverse().find(ep => {
            if (!["open", "resolved"].includes(ep.status)
                || D.day() - Number(ep.day) < 7 || D.day() - Number(ep.day) > 60
                || !setup.EventLedger.findRecord(ep.lastEventId)
                || setup.EventLedger.knows(ep.lastEventId, "player")
                || Number(person.immigrant?.arrivedDay || 0) > Number(ep.day)) return false;
            return [ep.actorId, ep.targetId].some(id => {
                const young = youth.person(id);
                return youth.present(young) && Number(young.workLocation) > 0
                    && Number(young.workLocation) === Number(person.workLocation);
            });
        }) || null;
    };
    D.candidate = function (person) {
        if (!person || !setup.WorldState.hasSeenMap() || !setup.NarrativeAftermath.canSpeak(person)) return null;
        const ep = D.episodeFor(person);
        if (ep) return { type: "youth", id: ep.lastEventId, ep, personId: person.id };
        const mentor = D.mentorFor(person);
        if (mentor) return { type: "mentor", id: mentor.eventId, mentor, personId: person.id };
        const observed = D.bystanderFor(person);
        if (observed) return { type: "bystander", id: observed.lastEventId, ep: observed, personId: person.id };
        return null;
    };
    D.family = function (candidate) {
        if (candidate.type === "mentor") return "loss";
        const ep = candidate.ep;
        if (ep.status === "interrupted") return "loss";
        if (ep.status === "resolved") {
            if (["returnedHelp", "reconcile"].includes(ep.outcome)) return "work";
            if (["drifted", "resisted", "worsened"].includes(ep.outcome)) return "strain";
        }
        return ["blame", "exclude"].includes(ep.kind) ? "strain" : "work";
    };
    D.cue = function (person) {
        const candidate = D.candidate(person);
        if (!candidate) return null;
        const day = D.day(), serial = Number(D.session(person)?.serial) || 0;
        // Adult workmate hints are rarer. First-person hints should not depend
        // on the player picking the one right day of the week.
        const chance = candidate.type === "bystander" ? 0.62 : 0.94;
        if (D.roll(`cue:${person.id}:${candidate.id}:${day}:${serial}`) >= chance) return null;
        const family = D.family(candidate);
        const variant = D.roll(`voice:${person.id}:${candidate.id}`) < 0.5 ? "a" : "b";
        const key = `discovery019.cue.${candidate.type}.${family}.${variant}`;
        const locale = setup.getLanguage ? setup.getLanguage() : "en";
        if (typeof (setup.translations[locale] || setup.translations.en)[key] !== "string") return null;
        return { ...candidate, family, key, text: setup.t(key) };
    };
    D.existingHint = function (person, cue) {
        // v018 might be referring to a different incident. Only treat its hint
        // as this incident's cue when the ledger identity is identical.
        if (cue.type === "youth") {
            const old = setup.NarrativeAftermath.recentYouth(person)[0];
            if (!old || old.lastEventId !== cue.id) return null;
        } else if (cue.type === "mentor") {
            const old = setup.NarrativeAftermath.mentorCandidate(person,
                setup.NarrativeAftermath.state());
            if (!old || old.eventId !== cue.id) return null;
        } else return null;
        return setup.TwoPerspectives?.hint(person) || null;
    };
    D.openingAddon = function (person) {
        const c = D.cue(person);
        if (!c) return null;
        // The v018 contextual hint can already serve as the same prompt.
        // Avoid two near-identical cues in the opening of one conversation.
        return D.existingHint(person, c) ? null : c.text;
    };
    D.observeOpening = function (person, result, visibleText) {
        if (!person || !result || !visibleText || result._ordinaryTopic247 || result._npcAftermath017
            || result._youth209 || result._npcPerspective018 || result._eventLedgerConversation) return false;
        const c = D.cue(person);
        if (!c) return false;
        const earlier = D.existingHint(person, c);
        if (!String(visibleText).includes(c.text) && (!earlier || !String(visibleText).includes(earlier))) return false;
        const s = D.session(person);
        s.discovery019Seen = { eventId: c.id, type: c.type, day: D.day(), serial: s.serial,
            cueText: String(visibleText).includes(c.text) ? c.text : earlier };
        return true;
    };
    D.available = function (person) {
        const s = D.session(person), seen = s.discovery019Seen;
        if (!seen || s.discovery019Asked || seen.serial !== s.serial || seen.day !== D.day()) return null;
        const c = D.candidate(person);
        if (!c || c.id !== seen.eventId || c.type !== seen.type) return null;
        return c;
    };
    D.actionGroups = function (person) {
        const c = D.available(person);
        if (!c) return [];
        const key = c.type === "youth" ? "discovery019.ask.youth"
            : c.type === "mentor" ? "discovery019.ask.mentor" : "discovery019.ask.bystander";
        return [{ headingKey: "conversation.category.discussion", actions: [{
            id: `discovery019:ask:${c.id}`, labelKey: key, cssClass: "is-discussion"
        }] }];
    };
    D.answer = function (person, actionId) {
        const prefix = "discovery019:ask:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        const c = D.available(person);
        if (!c || actionId.slice(prefix.length) !== c.id)
            return { text: setup.t("discovery019.unavailable"), chronicle: false };
        D.session(person).discovery019Asked = true;
        if (c.type === "youth") {
            // Existing participant's account and its DOM-only knowledge commit.
            return setup.YouthLives.account(person);
        }
        if (c.type === "mentor") {
            const m = c.mentor, key = `aftermath017.mentor.${m.kind}.${m.role}`;
            const locale = setup.getLanguage ? setup.getLanguage() : "en";
            if (typeof (setup.translations[locale] || setup.translations.en)[key] !== "string")
                return { text: setup.t("discovery019.unavailable"), chronicle: false };
            return { text: setup.t(key, m.values), chronicle: false,
                _npcAftermath017: { ...m, spokenKey: key, observed: false } };
        }
        // This person saw a difference in daily conduct. They do not claim
        // to know the cause, name the youths, or transmit event knowledge.
        return { text: setup.t(`discovery019.observer.${D.family(c)}`), chronicle: false };
    };
    setup.ConversationProviders.register({ id: "narrative-discovery-019", priority: 35,
        openingAddon(person) { return D.openingAddon(person); },
        actionGroups(person) { return D.actionGroups(person); },
        resolveAction(person, actionId) { return D.answer(person, actionId); }
    });
    const messages = {
        fr: {
            "ask.youth": "Lui demander ce qui s'est passé avec les autres",
            "ask.mentor": "Lui demander qui manque encore ici",
            "ask.bystander": "Lui demander ce qui a attiré son attention",
            unavailable: "« Pas maintenant. »",
            "cue.youth.work.a": "« Les corvées sont moins lourdes quand quelqu'un vous aide. »",
            "cue.youth.work.b": "« Hier, quelqu'un a porté l'autre bout de ma caisse sans que je demande. Toute la journée a été plus légère. »",
            "cue.youth.strain.a": "« Certains jours, je rentre par l'autre côté. C'est plus long, mais on y croise moins de monde. »",
            "cue.youth.strain.b": "« Ceux qui décident toujours pour tout le monde, maintenant, je les laisse parler et je fais ce que je veux. »",
            "cue.youth.loss.a": "« On est un de moins aux corvées. J'y pense plus souvent que je le dis. »",
            "cue.youth.loss.b": "« Des fois, je fixe une place vide, et quelqu'un doit me secouer pour que je reprenne. »",
            "cue.mentor.loss.a": "« Le travail continue. Mais il y a un établi où personne ne s'assoit. »",
            "cue.mentor.loss.b": "« Les leçons ont repris, oui. Mais à chaque geste, quelqu'un dit : “avant, on faisait comme ça”. »",
            "cue.bystander.work.a": "« Après les corvées, il y a des jeunes qui restent pour aider les autres. Ça, c'est nouveau. »",
            "cue.bystander.work.b": "« J'en vois deux ou trois qui restent bosser ensemble après l'heure. Pas pour faire des bêtises, pour une fois. »",
            "cue.bystander.strain.a": "« Chez les jeunes, il y en a qui ne se regardent plus en face. »",
            "cue.bystander.strain.b": "« Aux corvées, l'ambiance n'est plus la même. Ça se sent tout de suite. »",
            "cue.bystander.loss.a": "« Il y a une tête qu'on ne voit plus, ces temps-ci. »",
            "cue.bystander.loss.b": "« Chez les jeunes, il y a une place que personne ne prend. »",
            "observer.work": "« Je vois leurs habitudes, pas ce qu'ils se racontent. Si vous voulez savoir, parlez-leur. »",
            "observer.strain": "« Je les vois s'éviter, oui. Ce qui s'est passé entre eux, je n'en sais rien, et je ne demande pas. »",
            "observer.loss": "« Il y a une place vide. Pour le reste, demandez à quelqu'un d'autre. »"
        },
        en: {
            "ask.youth": "Ask what has been happening with the others",
            "ask.mentor": "Ask who is still missed here",
            "ask.bystander": "Ask what has caught their attention",
            unavailable: "'Not right now.'",
            "cue.youth.work.a": "'Chores feel lighter when somebody helps.'",
            "cue.youth.work.b": "'Yesterday someone took the other end of my crate without me asking. The whole day felt lighter.'",
            "cue.youth.strain.a": "'Some days I go home the other way. It's longer, but you run into fewer people.'",
            "cue.youth.strain.b": "'People who always decide for everyone else: these days I let them talk and do what I like.'",
            "cue.youth.loss.a": "'There's one fewer of us at chores. I think about it more than I let on.'",
            "cue.youth.loss.b": "'Sometimes I stare at an empty spot until someone has to nudge me to get going again.'",
            "cue.mentor.loss.a": "'The work goes on. But there's a workbench nobody sits at.'",
            "cue.mentor.loss.b": "'The lessons have started again, yes. But with every move, someone says, \"we used to do it this way\".'",
            "cue.bystander.work.a": "'After chores, some of the young ones stay behind to help the others. That's new.'",
            "cue.bystander.work.b": "'I see two or three of them staying on to work together after hours. Not up to mischief, for once.'",
            "cue.bystander.strain.a": "'Some of the young ones won't look each other in the eye any more.'",
            "cue.bystander.strain.b": "'The mood at chores isn't what it was. You feel it straight away.'",
            "cue.bystander.loss.a": "'There's a face we haven't seen lately.'",
            "cue.bystander.loss.b": "'Among the young ones, there's a spot nobody takes.'",
            "observer.work": "'I see their habits, not their private conversations. Ask them if you want to know.'",
            "observer.strain": "'I see them avoiding each other, yes. What happened between them, I don't know, and I don't ask.'",
            "observer.loss": "'There's an empty place. For the rest, ask someone else.'"
        },
        es: {
            "ask.youth": "Preguntarle qué ha ocurrido con los demás",
            "ask.mentor": "Preguntarle quién sigue haciendo falta aquí",
            "ask.bystander": "Preguntarle qué le ha llamado la atención",
            unavailable: "«Ahora no.»",
            "cue.youth.work.a": "«Las tareas pesan menos cuando alguien te ayuda.»",
            "cue.youth.work.b": "«Ayer alguien cogió el otro extremo de mi caja sin que se lo pidiera. Todo el día fue más ligero.»",
            "cue.youth.strain.a": "«Algunos días vuelvo a casa por el otro lado. Es más largo, pero te cruzas con menos gente.»",
            "cue.youth.strain.b": "«A los que siempre deciden por todos, ahora los dejo hablar y hago lo que quiero.»",
            "cue.youth.loss.a": "«Somos uno menos en las tareas. Lo pienso más de lo que digo.»",
            "cue.youth.loss.b": "«A veces me quedo mirando un sitio vacío hasta que alguien me sacude para que siga.»",
            "cue.mentor.loss.a": "«El trabajo sigue. Pero hay un banco de trabajo donde nadie se sienta.»",
            "cue.mentor.loss.b": "«Las clases han vuelto, sí. Pero en cada gesto alguien dice: “antes se hacía así”.»",
            "cue.bystander.work.a": "«Después de las tareas, algunos jóvenes se quedan a ayudar a los demás. Eso es nuevo.»",
            "cue.bystander.work.b": "«Veo a dos o tres que se quedan trabajando juntos después de la hora. Y no para hacer tonterías, por una vez.»",
            "cue.bystander.strain.a": "«Hay jóvenes que ya no se miran a la cara.»",
            "cue.bystander.strain.b": "«En las tareas el ambiente ya no es el mismo. Se nota enseguida.»",
            "cue.bystander.loss.a": "«Últimamente hay una cara que ya no se ve.»",
            "cue.bystander.loss.b": "«Entre los jóvenes hay un sitio que nadie ocupa.»",
            "observer.work": "«Veo sus costumbres, no sus conversaciones. Preguntadles a ellos.»",
            "observer.strain": "«Los veo evitarse, sí. Lo que pasó entre ellos, no lo sé, y no pregunto.»",
            "observer.loss": "«Hay un sitio vacío. Para lo demás, pregúntele a otra persona.»"
        },
        hu: {
            "ask.youth": "Megkérdezni, mi történt a többiekkel",
            "ask.mentor": "Megkérdezni, ki hiányzik még innen",
            "ask.bystander": "Megkérdezni, mi tűnt fel neki",
            unavailable: "„Most nem.”",
            "cue.youth.work.a": "„Könnyebb a munka, ha valaki segít.”",
            "cue.youth.work.b": "„Tegnap valaki kérés nélkül megfogta a ládám másik végét. Az egész nap könnyebb lett tőle.”",
            "cue.youth.strain.a": "„Van, hogy a másik irányból megyek haza. Hosszabb, de kevesebb emberbe botlik az ember.”",
            "cue.youth.strain.b": "„Akik mindig mindenki helyett döntenek, azokat most hagyom beszélni, és azt csinálom, amit akarok.”",
            "cue.youth.loss.a": "„Eggyel kevesebben vagyunk a munkánál. Többet gondolok rá, mint amennyit mondok.”",
            "cue.youth.loss.b": "„Néha addig bámulok egy üres helyet, amíg valaki meg nem bök, hogy folytassam.”",
            "cue.mentor.loss.a": "„A munka megy tovább. De van egy munkapad, amelyhez senki sem ül le.”",
            "cue.mentor.loss.b": "„Az órák újraindultak, igen. De minden mozdulatnál valaki megjegyzi: »régen ezt másképp csináltuk«.”",
            "cue.bystander.work.a": "„Munka után néhány fiatal ottmarad segíteni a többieknek. Ez új.”",
            "cue.bystander.work.b": "„Látok kettőt-hármat, akik munka után is együtt dolgoznak. Most kivételesen nem rosszaságból.”",
            "cue.bystander.strain.a": "„Van néhány fiatal, aki már nem néz egymás szemébe.”",
            "cue.bystander.strain.b": "„A munkánál már nem olyan a hangulat. Rögtön érezni.”",
            "cue.bystander.loss.a": "„Mostanában van egy arc, amit már nem látunk.”",
            "cue.bystander.loss.b": "„A fiatalok között van egy hely, amit senki sem foglal el.”",
            "observer.work": "„Naponta látom, hogyan viselkednek a közös munka közben, de a magánbeszélgetéseikről semmit sem tudok. Ha érdekel, kérdezd meg őket.”",
            "observer.strain": "„Látom, hogy kerülik egymást, igen. Hogy mi történt köztük, nem tudom, és nem is kérdezem.”",
            "observer.loss": "„Van egy üres hely. A többiről mást kell kérdezni.”"
        }
    };
    for (const [language, copy] of Object.entries(messages))
        for (const [key, value] of Object.entries(copy))
            setup.translations[language][`discovery019.${key}`] = value;
})();
