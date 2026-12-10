"use strict";
/* v020: a heard FIRSTHAND account can lead to a credible, imperfect place
 * where the other witness used to be seen. The clue never teleports or reveals
 * a live position; it must be spoken on screen before it enters the player's
 * saved notes. Young speakers use stable, personality-derived voice nuances.
 * No new NPCs, stories, dialogue facts, RNG counters or sexual content. */
setup.WitnessTrails = setup.WitnessTrails || {};
(() => {
    const W = setup.WitnessTrails;
    W.VERSION = 1;
    W.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    W.state = function () {
        const s = setup.SocialFabric.stream("witnessTrails020", { version: 1, leads: {} });
        if (!s.leads || typeof s.leads !== "object" || Array.isArray(s.leads)) s.leads = {};
        s.version = W.VERSION;
        return s;
    };
    W.voiceStyle = function (person) {
        const traits = person?.personality || {};
        const value = name => Number.isFinite(Number(traits[name])) ? Number(traits[name]) : 50;
        if (value("suspicion") >= 67 || value("courage") <= 29) return "guarded";
        if (value("aggression") >= 65 || (value("ambition") >= 75 && value("empathy") <= 40)) return "brusque";
        if (value("empathy") >= 67 || value("sociability") >= 78) return "warm";
        return "measured";
    };
    W.voiceIntro = function (person, episode) {
        if (!person || !episode) return "";
        const style = W.voiceStyle(person);
        const routine = ["sharedWork", "work", "help", "welcome", "chores"].some(tag => String(episode.kind || "").toLowerCase().includes(tag.toLowerCase()));
        const key = routine ? `witness020.voice.ordinary.${style}` : `witness020.voice.${style}`;
        const dictionary = setup.translations[setup.getLanguage?.() || "en"] || setup.translations.en;
        return typeof dictionary[key] === "string" ? setup.t(key) : "";
    };
    W.candidate = function (person) {
        const P = setup.TwoPerspectives, Y = setup.YouthLives;
        if (!person || !setup.WorldState.hasSeenMap() || !P.canSpeak(person)) return null;
        for (const ep of Y.state().episodes.slice().reverse()) {
            if (!ep || ![ep.actorId, ep.targetId].includes(person.id)) continue;
            const otherId = ep.actorId === person.id ? ep.targetId : ep.actorId;
            const other = Y.person(otherId);
            if (!other || !P.validEpisode(ep, other)) continue;
            // The historical incident venue is verifiable from the event,
            // not a magical current position or a permanently tracked person.
            const locationId = Number(ep.locationId);
            if (!Number.isInteger(locationId) || !setup.World.locations[locationId]) continue;
            const records = [setup.EventLedger.findRecord(ep.lastEventId),
                setup.EventLedger.findRecord(`${ep.id}:begin`)];
            for (const record of records) {
                if (!record || !setup.EventLedger.knows(record.id, "player")
                    || record.source !== "youth209" || record.threadId !== ep.id) continue;
                const prior = record.perceptions?.player || {};
                if (prior.firsthand !== true || prior.sourceId !== person.id
                    || (Array.isArray(prior.corroboratingAccounts) ? prior.corroboratingAccounts : []).some(a => a.sourceId === other.id)
                    || P.state().answered[`${record.id}:${other.id}`]) continue;
                if (W.state().leads[ep.id]) continue;
                return { ep, record, other, personId: person.id, locationId };
            }
        }
        return null;
    };
    W.actionGroups = function (person) {
        const c = W.candidate(person);
        if (!c) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [{
            id: `witness020:where:${c.record.id}`, labelKey: "witness020.ask",
            cssClass: "is-discussion"
        }] }];
    };
    W.answer = function (person, actionId) {
        const prefix = "witness020:where:";
        if (!String(actionId).startsWith(prefix)) return undefined;
        const c = W.candidate(person);
        if (!c || String(actionId).slice(prefix.length) !== c.record.id)
            return { text: setup.t("witness020.unavailable"), chronicle: false };
        const key = `witness020.place.${W.voiceStyle(person)}`;
        const place = setup.World.locationName(c.locationId);
        return { text: setup.t(key, { place }), chronicle: false, _witnessTrail020: {
            recordId: c.record.id, episodeId: c.ep.id, speakerId: person.id,
            otherId: c.other.id, locationId: c.locationId, observed: false
        } };
    };
    W.observeDisplayed = function (result, visibleText) {
        const meta = result?._witnessTrail020;
        if (!meta || meta.observed || String(result.text || "") !== String(visibleText || "")) return false;
        const person = setup.YouthLives.person(meta.speakerId);
        const c = W.candidate(person);
        if (!c || c.record.id !== meta.recordId || c.ep.id !== meta.episodeId
            || c.other.id !== meta.otherId || c.locationId !== meta.locationId) return false;
        const state = W.state();
        if (state.leads[c.ep.id]) return false;
        meta.observed = true;
        state.leads[c.ep.id] = { otherId: c.other.id, locationId: c.locationId,
            fromId: person.id, recordId: c.record.id, dayHeard: W.day() };
        // Only the most recent leads are useful. Old events remain in the
        // EventLedger, but this lightweight orientation notebook stays small.
        for (const [id, lead] of Object.entries(state.leads))
            if (W.day() - Number(lead?.dayHeard || 0) > 120) delete state.leads[id];
        const entries = Object.keys(state.leads);
        if (entries.length > 24) for (const id of entries.slice(0, entries.length - 24)) delete state.leads[id];
        return true;
    };
    W.activeLeadFor = function (person) {
        if (!person || !setup.TwoPerspectives.canSpeak(person)) return null;
        const Y = setup.YouthLives, P = setup.TwoPerspectives;
        const entries = Object.entries(W.state().leads).reverse();
        for (const [id, lead] of entries) {
            if (lead.otherId !== person.id || W.day() - Number(lead.dayHeard || 0) > 90) continue;
            const ep = Y.state().episodes.find(item => item.id === id);
            if (!ep || !P.validEpisode(ep, person)) continue;
            const found = P.findYouth(person);
            if (!found || found.episode.id !== id) continue;
            return { ep, lead };
        }
        return null;
    };
    W.openingAddon = function (person) {
        return W.activeLeadFor(person) ? setup.t(`witness020.encounter.${W.voiceStyle(person)}`) : null;
    };
    setup.ConversationProviders.register({ id: "witness-trails-020", priority: 36,
        actionGroups(person) { return W.actionGroups(person); },
        resolveAction(person, actionId) { return W.answer(person, actionId); },
        openingAddon(person) { return W.openingAddon(person); }
    });
    const copy = {
        fr: {
            ask: "Lui demander où trouver l'autre, pour entendre sa version",
            unavailable: "« Je ne saurais pas vous dire. »",
            "place.guarded": "« Nous nous croisions du côté de {place}. C'est tout ce que je peux dire. Je ne sais pas si vous y trouverez quelqu'un aujourd'hui. »",
            "place.brusque": "« Essayez {place}. On y travaillait ensemble. Pour le reste, débrouillez-vous, je ne tiens pas le registre de ses allées et venues. »",
            "place.warm": "« On se retrouvait du côté de {place}. Allez voir là-bas, ça ne coûte rien. Je ne vous promets pas que vous tomberez dessus, par contre. »",
            "place.measured": "« À l'époque, on se croisait à {place}. C'est une piste. Je ne garantis pas que vous y trouverez qui que ce soit aujourd'hui. »",
            "encounter.guarded": "« Si vous venez pour les histoires des autres, je préfère savoir ce que vous voulez. »",
            "encounter.brusque": "« Vous avez une question ? Alors posez-la. »",
            "encounter.warm": "« Vous cherchez à comprendre ce qui s'est passé ? Je peux vous écouter. »",
            "encounter.measured": "« Il y a plusieurs façons de raconter la même journée. »",
                        "voice.ordinary.guarded": "« On a fini la corvée. Je ne sais pas ce qu’on attendait de plus. »",
            "voice.ordinary.brusque": "« Oui, on l’a fait. Maintenant, il faudrait peut-être passer à autre chose. »",
            "voice.ordinary.warm": "« On a travaillé ensemble. C’était fatigant, mais on s’est aidés. »",
            "voice.ordinary.measured": "« On a fait le travail, rien de plus. Ça s’est bien passé. »",
            "voice.guarded": "« Je ne raconte pas ça volontiers. »",
            "voice.brusque": "« Je vais faire court. »",
            "voice.warm": "« Ce n'est pas facile à raconter, mais je vais essayer. »",
            "voice.measured": "« Voilà ce dont je me souviens. »"
        },
        en: {
            ask: "Ask where to find the other one, to hear their side",
            unavailable: "'I couldn't tell you.'",
            "place.guarded": "'We used to cross paths around {place}. That is all I can tell you. I don't know if you'll find anyone there today.'",
            "place.brusque": "'Try {place}. We used to work there together. Beyond that, you're on your own; I don't keep track of their comings and goings.'",
            "place.warm": "'We used to meet around {place}. Go and have a look, it costs nothing. I can't promise you'll bump into them, though.'",
            "place.measured": "'Back then we'd run into each other at {place}. It's a lead. I can't promise you'll find anyone there today.'",
            "encounter.guarded": "'If you're here for other people's stories, I'd like to know what you want.'",
            "encounter.brusque": "'You have a question? Then ask it.'",
            "encounter.warm": "'Are you trying to understand what happened? I can listen.'",
            "encounter.measured": "'There is more than one way to remember the same day.'",
                        "voice.ordinary.guarded": "'We got the chore done. I don't know what more you want me to say.'",
            "voice.ordinary.brusque": "'Yes, we did it. Can we get on with something else now?'",
            "voice.ordinary.warm": "'We worked together. It was tiring, but we helped each other.'",
            "voice.ordinary.measured": "'We finished the job. Nothing grand, but it went all right.'",
            "voice.guarded": "'I don't talk about this easily.'",
            "voice.brusque": "'I'll keep it short.'",
            "voice.warm": "'It isn't easy to tell, but I'll try.'",
            "voice.measured": "'This is how I remember it.'"
        },
        es: {
            ask: "Preguntarle dónde encontrar a la otra parte para oír su versión",
            unavailable: "«No sabría decirte». ",
            "place.guarded": "«Nos encontrábamos por {place}. Es todo lo que puedo decir. No sé si hoy encontrarás a alguien allí». ",
            "place.brusque": "«Prueba en {place}. Trabajábamos allí juntos. Para lo demás, apáñatelas: no llevo la cuenta de sus idas y venidas».",
            "place.warm": "«Solíamos vernos por {place}. Pásate por allí, no cuesta nada. Eso sí, no te prometo que coincidas».",
            "place.measured": "«En aquel entonces nos cruzábamos en {place}. Es una pista. No te garantizo que hoy encuentres allí a nadie».",
            "encounter.guarded": "«Si has venido a preguntar por los demás, prefiero saber qué buscas». ",
            "encounter.brusque": "«¿Tienes una pregunta? Hazla». ",
            "encounter.warm": "«¿Quieres entender lo que pasó? Puedo escucharte». ",
            "encounter.measured": "«Hay más de una forma de recordar el mismo día». ",
                        "voice.ordinary.guarded": "«Terminamos la tarea. No sé qué más quieres que te cuente».",
            "voice.ordinary.brusque": "«Sí, lo hicimos. Ahora podríamos pasar a otra cosa».",
            "voice.ordinary.warm": "«Trabajamos juntos. Fue agotador, pero nos ayudamos».",
            "voice.ordinary.measured": "«Hicimos el trabajo. Nada extraordinario, pero salió bien».",
            "voice.guarded": "«No me gusta hablar de esto». ",
            "voice.brusque": "«Seré breve».",
            "voice.warm": "«No es fácil contarlo, pero lo intentaré». ",
            "voice.measured": "«Así es como lo recuerdo». "
        },
        hu: {
            ask: "Megkérdezni, hol lehet megtalálni a másik felet, hogy az ő változatát is hallani lehessen",
            unavailable: "„Ezt nem tudom megmondani.”",
            "place.guarded": "„Régebben {place} környékén találkoztunk. Ennél többet nem tudok. Nem biztos, hogy most is ott lesz.”",
            "place.brusque": "„Próbáld {place} környékén. Ott dolgoztunk együtt. A többit intézd magad, nem tartom számon, merre jár.”",
            "place.warm": "„{place} környékén szoktunk találkozni. Nézz be oda, nem kerül semmibe. Azt viszont nem ígérem, hogy összefutsz vele.”",
            "place.measured": "„Akkoriban {place} környékén futottunk össze. Ez egy nyom. Nem ígérem, hogy ma bárkit is ott találsz.”",
            "encounter.guarded": "„Ha mások történeteit keresed, tudni szeretném, miért.”",
            "encounter.brusque": "„Kérdezni akarsz? Akkor kérdezz.”",
            "encounter.warm": "„Szeretnéd megérteni, mi történt? Meghallgatlak.”",
            "encounter.measured": "„Ugyanarra a napra többféleképpen is emlékezhetünk.”",
                        "voice.ordinary.guarded": "„Elvégeztük a munkát. Nem tudom, mit vársz még a történettől.”",
            "voice.ordinary.brusque": "„Igen, kész lett. Most már foglalkozhatnánk valami mással.”",
            "voice.ordinary.warm": "„Együtt dolgoztunk. Fárasztó volt, de segítettünk egymásnak.”",
            "voice.ordinary.measured": "„Elvégeztük a feladatot. Semmi rendkívüli, de rendben ment.”",
            "voice.guarded": "„Nem szívesen beszélek erről.”",
            "voice.brusque": "„Rövid leszek.”",
            "voice.warm": "„Nem könnyű elmondani, de megpróbálom.”",
            "voice.measured": "„Így emlékszem rá.”"
        }
    };
    for (const [lang, strings] of Object.entries(copy))
        for (const [key, value] of Object.entries(strings))
            setup.translations[lang][`witness020.${key}`] = value;
})();
