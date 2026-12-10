"use strict";

/* SOUPIR: observed consequences of existing, persistent lives.
 * Read ONLY committed youth and mentor events. No fabricated witness, no
 * automatic journal knowledge, no fictional replacement or extra NPC.
 * A social aftermath is first a change to a real resident's routine; a
 * participant may later explain it in a genuinely displayed conversation.
 * All random choices are stable, seeded reads and consume no world RNG. */
setup.NarrativeAftermath = setup.NarrativeAftermath || {};
(() => {
    const A = setup.NarrativeAftermath;
    A.VERSION = 1;
    A.MAX_DAILY = 2;
    A.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    A.roll = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:aftermath017:${key}`);
    A.state = function () {
        const s = setup.SocialFabric.stream("narrativeAftermath017", {
            version: 1, day: 0, count: 0, heard: {}, last: {}
        });
        if (!s.heard || typeof s.heard !== "object" || Array.isArray(s.heard)) s.heard = {};
        if (!s.last || typeof s.last !== "object" || Array.isArray(s.last)) s.last = {};
        if (s.day !== A.day()) { s.day = A.day(); s.count = 0; }
        s.version = A.VERSION;
        return s;
    };
    A.canSpeak = person => setup.SocialFabric.present(person) && setup.WorldState.hasSeenMap();
    A.recentYouth = function (person, requireLedger = true) {
        if (!A.canSpeak(person) || Number(person.age) >= 18 || Number(person.age) < 6) return [];
        const Y = setup.YouthLives;
        return Y.state().episodes.filter(ep => {
            const age = A.day() - Number(ep.day);
            return [ep.actorId, ep.targetId].includes(person.id)
                && ["resolved", "interrupted"].includes(ep.status)
                && age >= 7 && age <= 90
                && (!requireLedger || setup.EventLedger.findRecord(ep.lastEventId))
                && (ep.status !== "interrupted" || Y.person(ep.actorId)?.alive === false
                    || Y.person(ep.targetId)?.alive === false);
        }).sort((a, b) => b.day - a.day || a.id.localeCompare(b.id));
    };
    A.youthRoutine = function (person, minuteOfDay, duringShift) {
        if (!A.canSpeak(person) || duringShift || person.state?.illness || person.state?.injury) return null;
        const age = Number(person.age), minute = Number(minuteOfDay);
        // Children finish their morning lessons; adolescents finish their shifts.
        if (age < 6 || age >= 18 || (age <= 12 && (minute < 840 || minute >= 1020))
            || (age > 12 && (minute < 1020 || minute >= 1200))) return null;
        // The episodes were committed when created. A schedule lookup needs no
        // repeated scan of EventLedger during the 15-minute population pulse.
        const ep = A.recentYouth(person, false)[0];
        if (!ep || A.day() - Number(ep.endDay) < 3) return null;
        const otherId = person.id === ep.actorId ? ep.targetId : ep.actorId;
        const other = setup.YouthLives.person(otherId);
        const outcome = ep.status === "interrupted" ? "taken" : ep.outcome;
        // Both sides of one story draw the same weekly rhythm, rather than
        // randomly teleporting one participant away from the other.
        if (A.roll(`youth-routine:${A.day()}:${ep.id}`) >= 0.43) return null;
        if (["returnedHelp", "reconcile"].includes(outcome)) {
            if (!setup.YouthLives.present(other)) return null;
            const place = [4, 10, 13].includes(Number(ep.locationId)) ? Number(ep.locationId) : 4;
            return { locationId: place, activity: "socialising", eventId: ep.lastEventId };
        }
        if (["worsened", "drifted", "resisted"].includes(outcome)) {
            if (person.id === ep.targetId) return { locationId: Number(person.homeLocation) || 4,
                activity: "resting", eventId: ep.lastEventId };
            return { locationId: 4, activity: "wandering", eventId: ep.lastEventId };
        }
        if (outcome === "taken") return { locationId: 4, activity: "wandering", eventId: ep.lastEventId };
        return null;
    };
    A.youthCandidate = function (person, state) {
        const episodes = A.recentYouth(person);
        for (const ep of episodes) {
            const age = A.day() - Number(ep.day);
            const phase = age >= 25 ? "month" : "week";
            const key = `youth:${person.id}:${ep.id}:${phase}`;
            if (state.heard[key] || setup.YouthLives.wasToldToday(person, ep.id)) continue;
            const otherId = person.id === ep.actorId ? ep.targetId : ep.actorId;
            const other = setup.YouthLives.person(otherId);
            if (!other) continue;
            const kind = ep.status === "interrupted" ? "taken" : ep.outcome;
            if (!["taken", "returnedHelp", "drifted", "reconcile", "resisted", "worsened"].includes(kind)) continue;
            return { type: "youth", key, eventId: ep.lastEventId, personId: person.id,
                otherId, phase, kind, role: person.id === ep.actorId ? "actor" : "target",
                values: { other: setup.YouthLives.name(other), day: ep.day },
                age, priority: phase === "month" ? 14 : 8 };
        }
        return null;
    };
    A.mentorCandidate = function (person, state) {
        if (!A.canSpeak(person) || Number(person.age) < 18 || !setup.Mentors) return null;
        const registry = setup.Mentors.state();
        const departures = Array.isArray(registry.departures) ? registry.departures : [];
        // Only the latest loss per specialty describes its CURRENT vacancy.
        // Older losses remain in EventLedger, but cannot misdescribe a later
        // turnover as if the earlier successor were still in place.
        const latest = new Map();
        for (const loss of departures) latest.set(loss.skillId, loss);
        const options = [];
        for (const loss of latest.values()) {
            const age = A.day() - Number(loss.day);
            if (age < 7 || age > 110 || !loss.dueDay) continue;
            const missing = setup.NPCState.personById(loss.previousPersonId);
            if (!missing || missing.alive !== false || missing.disappearance?.by !== "burners") continue;
            const recordId = `mentor:vacant:${loss.skillId}:${loss.day}:${loss.previousPersonId}`;
            const takenId = `burner200:taken:${loss.dueDay}:${loss.previousPersonId}`;
            if (!setup.EventLedger.findRecord(recordId) || !setup.EventLedger.findRecord(takenId)) continue;
            // A later immigrant cannot remember a colleague who vanished
            // before their own arrival. Real colleagues and relatives can.
            if (Number(person.immigrant?.arrivedDay || 0) > Number(loss.day)) continue;
            const familyOrFriend = (person.socialLinks || []).some(link => link.targetId === missing.id
                && (link.roles || []).some(role => ["parent", "child", "sibling", "spouse", "friend", "bestFriend"].includes(role)));
            const colleague = Number(person.workLocation) > 0
                && Number(person.workLocation) === Number(loss.workLocation);
            if (!familyOrFriend && !colleague) continue;
            const phase = age >= 25 ? "month" : "week";
            const key = `mentor:${person.id}:${recordId}:${phase}`;
            if (state.heard[key]) continue;
            const successor = registry.assignments?.[loss.skillId]?.personId;
            const replacement = Boolean(successor && setup.NPCState.personById(successor)?.alive !== false);
            options.push({ type: "mentor", key, eventId: recordId, personId: person.id,
                otherId: missing.id, phase, kind: replacement ? "replaced" : "vacant",
                role: familyOrFriend ? "close" : "colleague", age,
                values: { other: `${missing.firstName} ${missing.lastName}`,
                    skill: setup.Mentors.skillLabel(loss.skillId), day: loss.day },
                priority: (familyOrFriend ? 15 : 10) + (phase === "month" ? 4 : 0) });
        }
        return options.sort((a, b) => b.priority - a.priority || b.age - a.age || a.key.localeCompare(b.key))[0] || null;
    };
    A.pick = function (person) {
        const state = A.state();
        if (!A.canSpeak(person) || state.count >= A.MAX_DAILY
            || A.day() - Number(state.last[person.id] || -1000) < 6) return null;
        return A.youthCandidate(person, state) || A.mentorCandidate(person, state);
    };
    A.decorate = function (person, result, context) {
        if (!result || !["bastion", "wellbeing"].includes(result._ordinaryTopic247)
            || context?.continuing || result.mode || result.endConversation || result.npcInitiative
            || result._npcAftermath017 || result._youth209 || result._npcStoryVoice
            || result._npcLivedReaction || result._npcPrivate245 || result._npcPrivate245Reaction
            || result._npcBiography248 || result._npcStoryBridge247 || result._eventLedgerConversation) return null;
        const item = A.pick(person);
        if (!item) return null;
        const session = setup.NPC.currentConversationSession(person);
        const chance = item.phase === "month" ? 0.88 : 0.70;
        if (A.roll(`voice:${item.key}:${A.day()}:${session?.serial || 0}`) >= chance) return null;
        const locale = setup.getLanguage ? setup.getLanguage() : "en";
        const dictionary = setup.translations[locale] || setup.translations.en;
        const key = `aftermath017.${item.type}.${item.kind}.${item.role}`;
        if (typeof dictionary[key] !== "string") return null;
        return { ...result, text: setup.t(key, item.values), chronicle: false,
            _npcAftermath017: { ...item, spokenKey: key, observed: false } };
    };
    A.observeDisplayed = function (result, visibleText) {
        const item = result?._npcAftermath017;
        if (!item || item.observed || String(result.text || "") !== String(visibleText || "")) return false;
        const person = setup.NPCState.personById(item.personId);
        const other = setup.NPCState.personById(item.otherId);
        const record = setup.EventLedger.findRecord(item.eventId);
        if (!A.canSpeak(person) || !record || !other) return false;
        if (item.type === "youth" && setup.YouthLives.wasToldToday(person,
            setup.YouthLives.state().episodes.find(ep=>ep.lastEventId===item.eventId)?.id)) return false;
        if (item.type === "youth" && (!record.source || record.source !== "youth209"
            || !A.recentYouth(person).some(ep => ep.lastEventId === item.eventId))) return false;
        if (item.type === "mentor" && (record.source !== "mentorTurnover"
            || other.disappearance?.by !== "burners")) return false;
        const state = A.state();
        if (state.heard[item.key]) return false;
        item.observed = true;
        state.heard[item.key] = A.day();
        state.last[item.personId] = A.day();
        if (item.type === "youth") {
            const ep = setup.YouthLives.state().episodes.find(e=>e.lastEventId===item.eventId);
            if (ep) setup.YouthLives.markTold(person,ep.id);
        }
        state.count = Math.min(A.MAX_DAILY, state.count + 1);
        // A spoken name is learned only after the player's DOM actually shows
        // the account. It does not prove hidden motives or the nomination.
        setup.SocialFabric.publishSpoken({ eventId: item.eventId,
            perception: { sourceId: item.personId, evidenceKind: "testimony",
                firsthand: item.type === "youth", reliability: "personalAccount", dayHeard: A.day() },
            namedIds: [other.id] });
        for (const [key, day] of Object.entries(state.heard))
            if (A.day() - Number(day) > 140) delete state.heard[key];
        return true;
    };
    setup.ConversationProviders.register({ id: "narrative-aftermath-017", priority: 33,
        decorateResult(person, result, context) { return A.decorate(person, result, context); }
    });

    // Every line is first-hand, limited to what the participant could know.
    // No sexual content for minors; no speculative claims of abduction motive.
    const lines = {
        fr: {
            "youth.returnedHelp.actor": "\u00ab Depuis le jour {day}, {other} et moi continuons \u00e0 nous retrouver apr\u00e8s les corv\u00e9es. On s'entraide encore. \u00bb",
            "youth.returnedHelp.target": "« Au jour {day}, j'ai eu besoin d'un coup de main et {other} était là. Maintenant, il nous arrive de bosser ensemble après les corvées. »",
            "youth.drifted.actor": "\u00ab J'avais donn\u00e9 un coup de main \u00e0 {other} au jour {day}. On se croise encore, mais on ne se cherche plus. \u00bb",
            "youth.drifted.target": "« Au jour {day}, {other} m'a donné un coup de main. Ce n'était pas rien. Et puis chacun a suivi son chemin, tout bêtement. »",
            "youth.reconcile.actor": "\u00ab Apr\u00e8s notre dispute du jour {day}, {other} et moi avons recommenc\u00e9 \u00e0 nous parler. Pas tous les jours, mais cela compte. \u00bb",
            "youth.reconcile.target": "\u00ab Je pensais ne plus jamais parler \u00e0 {other} apr\u00e8s le jour {day}. On se retrouve pourtant quelquefois. \u00bb",
            "youth.resisted.actor": "\u00ab {other} ne s'est pas laiss\u00e9 faire apr\u00e8s notre histoire du jour {day}. Nous gardons nos distances. \u00bb",
            "youth.resisted.target": "« Depuis cette histoire du jour {day}, je ne laisse plus {other} décider pour moi. Je regarde à deux fois ce qu'on me demande. »",
            "youth.worsened.actor": "\u00ab Depuis le jour {day}, je ne peux plus compter sur {other}. On s'\u00e9vite autant que possible. \u00bb",
            "youth.worsened.target": "\u00ab Je fais des d\u00e9tours pour ne pas croiser {other}. Tout a empir\u00e9 apr\u00e8s le jour {day}. \u00bb",
            "youth.taken.actor": "« Les Brûleurs ont emmené {other}. Il m'arrive de repasser là où on se retrouvait. Je sais pas trop ce que j'y cherche. »",
            "youth.taken.target": "« Les Brûleurs ont emmené {other}. Je fais encore un détour par notre coin, des fois. Personne ne m'y attend, je sais. »",
            "mentor.vacant.close": "« Depuis que les Brûleurs ont pris {other}, personne n'a repris les leçons de {skill}. Ses outils sont toujours au même endroit. Personne n'ose y toucher. »",
            "mentor.vacant.colleague": "« Les Brûleurs ont emmené {other}. On travaillait ensemble. Depuis, on cherche qui pourrait enseigner {skill}. Pour l'instant, personne ne se bouscule. »",
            "mentor.replaced.close": "« Depuis que les Brûleurs ont emmené {other}, quelqu'un d'autre a repris les leçons de {skill}. Tant mieux, je suppose. Je m'attends quand même à voir {other} à sa place. »",
            "mentor.replaced.colleague": "« C'est quelqu'un de nouveau qui enseigne {skill}, maintenant. Avant, je travaillais avec {other}, jusqu'à ce que les Brûleurs l'emmènent. On s'habitue. Enfin, on fait semblant. »"
        },
        en: {
            "youth.returnedHelp.actor": "'Since day {day}, {other} and I still meet after our chores. We help each other.'",
            "youth.returnedHelp.target": "'On day {day}, I needed a hand and {other} was there. Now we sometimes work together after chores.'",
            "youth.drifted.actor": "'I gave {other} a hand on day {day}. We still pass one another, but we no longer seek each other out.'",
            "youth.drifted.target": "'On day {day}, {other} gave me a hand. That wasn't nothing. Then we each went our own way, that's all.'",
            "youth.reconcile.actor": "'After our argument on day {day}, {other} and I began speaking again. Not every day, but it matters.'",
            "youth.reconcile.target": "'I thought I would never speak to {other} again after day {day}. Yet sometimes we still meet.'",
            "youth.resisted.actor": "'{other} stood their ground after what happened on day {day}. We keep our distance now.'",
            "youth.resisted.target": "'Since that business on day {day}, I don't let {other} decide for me. I think twice about whatever I'm asked to do.'",
            "youth.worsened.actor": "'Since day {day}, I can no longer count on {other}. We avoid one another whenever we can.'",
            "youth.worsened.target": "'I take a different path to avoid {other}. Things got worse after day {day}.'",
            "youth.taken.actor": "'The Burners took {other}. Sometimes I go back to where we used to meet. I don't really know what I'm looking for.'",
            "youth.taken.target": "'The Burners took {other}. I still make a detour past our spot sometimes. Nobody's waiting there, I know.'",
            "mentor.vacant.close": "'Since the Burners took {other}, nobody has taken over the {skill} lessons. Their tools are still where they left them. Nobody dares touch them.'",
            "mentor.vacant.colleague": "'The Burners took {other}. We worked together. Since then, we've been looking for someone to teach {skill}. So far, nobody's rushing forward.'",
            "mentor.replaced.close": "'Since the Burners took {other}, someone else has taken over the {skill} lessons. Good thing, I suppose. I still expect to see {other} there.'",
            "mentor.replaced.colleague": "'Someone new teaches {skill} now. I used to work with {other}, until the Burners took them. You get used to it. Or you pretend to.'"
        },
        es: {
            "youth.returnedHelp.actor": "\u00ab Desde el d\u00eda {day}, {other} y yo seguimos vi\u00e9ndonos despu\u00e9s de las tareas. Nos ayudamos. \u00bb",
            "youth.returnedHelp.target": "« El día {day} necesitaba ayuda y {other} estuvo ahí. Ahora a veces trabajamos juntos después de las tareas. »",
            "youth.drifted.actor": "\u00ab Ayud\u00e9 a {other} el d\u00eda {day}. A\u00fan nos cruzamos por los pasillos y las calles, pero ya no nos buscamos ni compartimos las tareas. \u00bb",
            "youth.drifted.target": "« El día {day}, {other} me echó una mano. No fue poca cosa. Luego cada uno siguió su camino, sin más. »",
            "youth.reconcile.actor": "\u00ab Tras la disputa del d\u00eda {day}, {other} y yo volvimos a hablar. No siempre, pero importa. \u00bb",
            "youth.reconcile.target": "\u00ab Cre\u00ed que nunca hablar\u00eda con {other} tras el d\u00eda {day}. Ahora nos vemos de vez en cuando. \u00bb",
            "youth.resisted.actor": "\u00ab {other} se plant\u00f3 despu\u00e9s de lo del d\u00eda {day}. Guardamos las distancias. \u00bb",
            "youth.resisted.target": "« Desde lo del día {day}, no dejo que {other} decida por mí. Me lo pienso dos veces antes de hacer lo que me piden. »",
            "youth.worsened.actor": "\u00ab Desde el d\u00eda {day}, ya no puedo contar con {other}. Nos evitamos. \u00bb",
            "youth.worsened.target": "\u00ab Cambio de camino para no cruzarme con {other}. Todo empeor\u00f3 despu\u00e9s del d\u00eda {day}. \u00bb",
            "youth.taken.actor": "« Los Quemadores se llevaron a {other}. A veces vuelvo a pasar por donde nos veíamos. No sé muy bien qué busco. »",
            "youth.taken.target": "« Los Quemadores se llevaron a {other}. A veces todavía doy un rodeo por nuestro rincón. Ya sé que nadie me espera allí. »",
            "mentor.vacant.close": "« Desde que los Quemadores se llevaron a {other}, nadie ha retomado las clases de {skill}. Sus herramientas siguen en el mismo sitio. Nadie se atreve a tocarlas. »",
            "mentor.vacant.colleague": "« Los Quemadores se llevaron a {other}. Trabajábamos juntos. Desde entonces buscamos a alguien que enseñe {skill}. De momento, nadie se ofrece. »",
            "mentor.replaced.close": "« Desde que los Quemadores se llevaron a {other}, otra persona ha retomado las clases de {skill}. Mejor así, supongo. Aun así, sigo esperando ver a {other} en su sitio. »",
            "mentor.replaced.colleague": "« Ahora enseña {skill} alguien nuevo. Yo trabajaba con {other}, hasta que vinieron los Quemadores y ya no hubo con quién trabajar. Uno se acostumbra. O hace como que se acostumbra. »"
        },
        hu: {
            "youth.returnedHelp.actor": "\u201eA {day}. nap \u00f3ta {other} \u00e9s \u00e9n m\u00e9g mindig tal\u00e1lkozunk munka ut\u00e1n. Seg\u00edt\u00fcnk egym\u00e1snak.\u201d",
            "youth.returnedHelp.target": "„A {day}. napon segítség kellett, és {other} ott volt. Most néha együtt dolgozunk munka után.”",
            "youth.drifted.actor": "\u201eA {day}. napon seg\u00edtettem {other} munk\u00e1j\u00e1ban. Az\u00f3ta elt\u00e1volodtunk egym\u00e1st\u00f3l.\u201d",
            "youth.drifted.target": "„A {day}. napon {other} besegített nekem. Nem volt kis dolog. Aztán mindenki ment a maga útján, ennyi.”",
            "youth.reconcile.actor": "\u201eA {day}. napi vita ut\u00e1n {other} \u00e9s \u00e9n ism\u00e9t besz\u00e9l\u00fcnk. Nem mindig, de ez fontos.\u201d",
            "youth.reconcile.target": "\u201eAzt hittem, a {day}. nap ut\u00e1n soha nem besz\u00e9lek {other} t\u00e1rsammal. N\u00e9ha m\u00e9gis tal\u00e1lkozunk.\u201d",
            "youth.resisted.actor": "\u201e{other} ki\u00e1llt mag\u00e1\u00e9rt a {day}. napi eset ut\u00e1n. Most tartjuk a t\u00e1vols\u00e1got.\u201d",
            "youth.resisted.target": "„A {day}. napi eset óta nem hagyom, hogy {other} döntsön helyettem. Kétszer is meggondolom, mit kérnek tőlem.”",
            "youth.worsened.actor": "\u201eA {day}. nap \u00f3ta nem sz\u00e1m\u00edthatok {other} seg\u00edts\u00e9g\u00e9re. Ker\u00fclj\u00fck egym\u00e1st.\u201d",
            "youth.worsened.target": "\u201eInk\u00e1bb ker\u00fcl\u0151vel megyek, nehogy tal\u00e1lkozzam {other} t\u00e1rsammal. A {day}. nap ut\u00e1n rosszabb lett.\u201d",
            "youth.taken.actor": "„Az Égetők elvitték a társamat: {other}. Néha visszamegyek oda, ahol találkozni szoktunk. Magam sem tudom, mit keresek ott.”",
            "youth.taken.target": "„Az Égetők elvitték a társamat: {other}. Néha még kerülővel a régi helyünk felé megyek. Tudom, hogy ott senki sem vár.”",
            "mentor.vacant.close": "„Az Égetők elvitték: {other}. Azóta senki sem vette át {skill} oktatását. A szerszámai még mindig ugyanott vannak. Senki sem mer hozzájuk nyúlni.”",
            "mentor.vacant.colleague": "„Az Égetők elvitték: {other}. Együtt dolgoztunk. Azóta keressük, ki taníthatná ezt: {skill}. Egyelőre senki sem tolong.”",
            "mentor.replaced.close": "„Az Égetők elvitték: {other}. Azóta {skill} oktatását más vette át. Gondolom, ez így jó. Mégis mindig {other} arcát várom ott.”",
            "mentor.replaced.colleague": "„Most valaki új tanítja ezt: {skill}. Régen együtt dolgoztam vele: {other}. Aztán elvitték az Égetők. Az ember megszokja. Vagy úgy tesz.”"
        }
    };
    for (const [lang, copy] of Object.entries(lines))
        for (const [key, value] of Object.entries(copy))
            setup.translations[lang][`aftermath017.${key}`] = value;
})();
