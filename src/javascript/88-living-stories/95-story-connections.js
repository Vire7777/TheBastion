"use strict";

/* v246 - A bridge, not a second story engine. The authored Living Stories
 * remain in ContextEvents.threads; this module only exposes ACTUAL prior
 * encounters and scenes that are already due to the actors involved. No new
 * story, cast, debt, object, outcome or hidden fact is manufactured here.
 */
setup.LivingConnections = setup.LivingConnections || {};
(() => {
    const C = setup.LivingConnections;
    const L = setup.LivingStories;
    // Explicitly reviewed PUBLIC stages. A scene in a public district is not
    // automatically a public event: many stories contain private bargains.
    // The kind describes the visible matter, never an undisclosed cause.
    C.PUBLIC = Object.freeze({
        old_tune: { opening: "memory" },
        washed_shirt: { opening: "dispute" },
        portrait: { opening: "memory" },
        safe_machine: { opening: "work", repair: "work" },
        invisible_overtime: { opening: "work" },
        council_stool: { opening: "work" },
        cistern_queue: { opening: "water", allocation: "water" },
        common_rope: { opening: "work" },
        patched_window: { opening: "work", repair: "work" },
        escaped_insects: { opening: "danger", breeding: "danger" },
        feast_salt: { opening: "food", evening: "food" },
        missing_bell: { opening: "danger", test: "danger" },
        soup_turn: { opening: "food" },
        verrier_story: { opening: "memory" },
        ignifere_box: { opening: "danger" },
        sweet_panic: { opening: "danger" },
        rain_names: { opening: "memory" },
        night_watch: { caught: "dispute" }
    });
    const prefix = "living246:";
    C.context = function () {
        return { passage: typeof State !== "undefined" ? State.passage : "",
            locationId: setup.WorldState.locationId(), source: "conversation", elapsedMinutes: 0 };
    };
    C.threadsFor = function (person) {
        if (!L.adult(person)) return [];
        return Object.values(setup.ContextEvents.ensure().threads).filter(thread =>
            thread && thread.livingVersion && L.STORIES[thread.storyId]
            && thread.cast && Object.values(thread.cast).includes(person.id)
            && Array.isArray(thread.history) && thread.history.length > 0);
    };
    C.eligibleNext = function (person, thread) {
        if (!thread || thread.status !== "active") return false;
        const story = L.STORIES[thread.storyId];
        const stage = story && story.stages[thread.stage];
        if (!stage || !(stage.present || ["a"]).some(role => thread.cast[role] === person.id)) return false;
        const state = setup.ContextEvents.ensure();
        // A due story may be discussed with a real participant even before
        // the whole cast meets at the scene's required location. This does
        // not teleport anyone or make the next stage instantly available.
        return !state.activeEvent && !state.pendingEvent && !state.resolving
            && L.now() >= Number(thread.readyMinute || 0)
            && !thread.openInstance && L.meets(stage.requires,thread)
            && Object.values(thread.cast || {}).every(id=>L.availablePerson(L.person(id)));
    };
    C.lastKnown = function (person, thread) {
        const role = Object.keys(thread.cast).find(key => thread.cast[key] === person.id);
        // Only actions the person really witnessed or was told about in the
        // preexisting story. Never use a future stage or the thread's flags.
        return (thread.history || []).filter(entry =>
            entry && Array.isArray(entry.awareRoles) && entry.awareRoles.includes(role)
            && L.STORIES[thread.storyId].stages[entry.stage])
            .sort((a, b) => Number(b.minute) - Number(a.minute))[0] || null;
    };
    C.recallState247 = function () {
        const state = setup.WorldState.section("livingRecall247", { last: {} });
        if (!state.last || typeof state.last !== "object") state.last = {};
        return state;
    };
    C.topicsFor = function (person) {
        L.reconcile(); // Repair legacy expired saves; preserve unfinished stories.
        if (!L.adult(person) || !L.availablePerson(person)) return [];
        return C.threadsFor(person).map(thread => ({
            thread, entry: C.lastKnown(person, thread), next: C.eligibleNext(person, thread)
        })).filter(value => value.next || (value.entry &&
            setup.WorldState.currentDay() - Number(C.recallState247().last[`${person.id}:${value.thread.storyId}`] || -1000) >= 5))
            .sort((a, b) =>
            Number(b.next) - Number(a.next) || Number(b.entry && b.entry.minute || 0)
            - Number(a.entry && a.entry.minute || 0)).slice(0, 3);
    };
    C.recall = function (person, storyId) {
        const item = C.topicsFor(person).find(item => item.thread.storyId === storyId);
        if (!item) return { text: setup.t("living246.unavailable"), chronicle: false };
        const { thread, entry } = item;
        C.recallState247().last[`${person.id}:${storyId}`] = setup.WorldState.currentDay();
        const role = Object.keys(thread.cast).find(key => thread.cast[key] === person.id);
        const reaction = Number(entry.reactions && entry.reactions[role]) || 0;
        const mood = reaction > 0 ? "warm" : reaction < 0 ? "bitter" : "guarded";
        const story = L.STORIES[storyId];
        const scene = story.stages[entry.stage];
        const values = { title: L.text(story.titleKey, thread), scene: L.text(scene.titleKey, thread) };
        // This is an opinion about something the person experienced, NOT a
        // recitation of another participant's hidden motives or a new event.
        const follow = thread.status === "active"
            ? (L.now() < Number(thread.readyMinute || 0) ? "notDue"
                : "notTogether") : null;
        const text = setup.t(`living246.recall.${story.family}.${mood}`, values)
            + (follow ? " " + setup.t(`living091.${follow}`) : "");
        const missingRole = thread.status === "interrupted" ? thread.lostRole : null;
        const missing = missingRole && L.person(thread.cast[missingRole]);
        // Mention a disappeared co-protagonist only if this speaker knew that
        // person's involvement. A story cast alone is not omniscient knowledge.
        const personallyKnown = missing && ((person.socialLinks || []).some(link => link.targetId === missing.id)
            || (entry.awareRoles || []).includes(missingRole));
        const eventId = missing?.disappearance?.by === "burners"
            ? `burner200:taken:${missing.disappearance.dueDay}:${missing.id}` : null;
        if (!personallyKnown || !eventId || !setup.EventLedger.findRecord(eventId))
            return {text,chronicle:false};
        const full = `${text} ${setup.t("living246.recall.burnerAbsent", {
            name: `${missing.firstName} ${missing.lastName}`
        })}`;
        return {text:full,chronicle:false,_livingLost204:{speakerId:person.id,
            missingId:missing.id,eventId,visibleText:full,observed:false}};
    };
    // A surviving participant sometimes recalls a real interrupted story
    // during ordinary conversation, without requiring the player to predict
    // the exact authored story title. The person must actually have witnessed
    // the other participant's involvement. No new chapter or cause is invented.
    C.spontaneousLost = function (person, result) {
        if (!person || !result || !L.adult(person) || !L.availablePerson(person)
            || result.mode || result.endConversation || result._livingLost204
            || result._npcPrivate245 || result._npcStoryVoice || result._npcBiography248
            || result._npcStoryBridge247 || result._eventLedgerConversation
            || result._npcLivedReaction || result._storyPlush243 || result._burner200Family
            || !["bastion", "wellbeing"].includes(result._ordinaryTopic247)
            || Number(person.playerRelation?.familiarity || 0) < 6) return null;
        L.reconcile(); // A newly taken resident may not yet have opened another event.
        const day=setup.WorldState.currentDay();
        const candidates=C.threadsFor(person).filter(thread => {
            if (thread.status !== "interrupted" || !thread.lostRole) return false;
            const missing=L.person(thread.cast[thread.lostRole]);
            const entry=C.lastKnown(person,thread);
            return missing?.disappearance?.by === "burners" && entry &&
                ((entry.awareRoles || []).includes(thread.lostRole) ||
                    (person.socialLinks || []).some(link=>link.targetId===missing.id)) &&
                day - Number(C.recallState247().last[`${person.id}:${thread.storyId}`] || -100) >= 10;
        });
        if (!candidates.length) return null;
        const last=C.recallState247().last;
        const thread=candidates.sort((a,b)=>
            Number(last[`${person.id}:${a.storyId}`]||-1000)-Number(last[`${person.id}:${b.storyId}`]||-1000)
            ||a.storyId.localeCompare(b.storyId))[0];
        const chance=setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:living207:lossVoice:${person.id}:${thread.storyId}:${day}`);
        if (chance >= 0.52) return null;
        const story=L.STORIES[thread.storyId], entry=C.lastKnown(person,thread);
        const missing=L.person(thread.cast[thread.lostRole]);
        const eventId=`burner200:taken:${missing.disappearance.dueDay}:${missing.id}`;
        if (!setup.EventLedger.findRecord(eventId)) return null;
        const role=Object.keys(thread.cast).find(key=>thread.cast[key]===person.id);
        const mood=Number(entry.reactions?.[role]||0)>0?"warm":Number(entry.reactions?.[role]||0)<0?"bitter":"guarded";
        const scene=story.stages[entry.stage];
        if (!scene) return null;
        const remembered=setup.t(`living246.recall.${story.family}.${mood}`,{
            title:L.text(story.titleKey,thread),scene:L.text(scene.titleKey,thread)});
        const ending=setup.t("living246.recall.burnerAbsent",{
            name:`${missing.firstName} ${missing.lastName}`});
        const text=`${String(result.text||"").trim()}\n\n${remembered} ${ending}`.trim();
        return {...result,text,chronicle:false,_livingLost204:{speakerId:person.id,
            missingId:missing.id,eventId,storyId:thread.storyId,spontaneous:true,
            visibleText:text,observed:false}};
    };
    C.observeDisplayed = function (result, visibleText) {
        const info = result && result._livingLost204;
        if (!info || info.observed || String(visibleText) !== String(info.visibleText)
            || !setup.EventLedger.findRecord(info.eventId)) return false;
        const missing = L.person(info.missingId);
        if (!missing || missing.disappearance?.by !== "burners") return false;
        info.observed = true;
        if (info.spontaneous && info.storyId)
            C.recallState247().last[`${info.speakerId}:${info.storyId}`]=setup.WorldState.currentDay();
        setup.NPC.revealPublicName(missing);
        setup.EventLedger.teach(info.eventId, "player", {
            sourceId:info.speakerId,evidenceKind:"testimony",firsthand:true,level:1,reliability:"testimony"
        });
        return true;
    };
    const absence = {
        fr:"« Et puis les Brûleurs ont emmené {name}. Je me demande encore comment ça aurait tourné, sans ça. »",
        en:"“Then the Burners took {name}. I still wonder how it would have gone otherwise.”",
        es:"«Luego los Quemadores se llevaron a {name}. Todavía me pregunto cómo habría acabado, si no».",
        hu:"„Aztán az Égetők elvitték: {name}. Máig nem tudom, mi lett volna különben.”"
    };
    Object.entries(absence).forEach(([lang,text]) => {
        setup.translations[lang]["living246.recall.burnerAbsent"] = text;
    });
    C.openNext = function (storyId, personId) {
        const person = L.person(personId);
        L.reconcile();
        let thread = L.thread(storyId);
        if (!thread || !C.eligibleNext(person, thread)) return false;
        const preview = L.prepare(storyId, C.context());
        if (!preview || preview.stageId !== thread.stage) return false;
        // Close the dialogue only after verifying the next stage is genuinely ready.
        // Its onClose callback may advance time; validate AGAIN afterwards.
        if (setup.GameModal._recoveryLocked) return false;
        setup.GameModal.close({ silent: true, finalizeConversation: true });
        thread = L.thread(storyId);
        if (!C.eligibleNext(person, thread)) return false;
        const ctx = C.context();
        const prepared = L.prepare(storyId, ctx);
        if (!prepared || !thread || prepared.stageId !== thread.stage) return false;
        const state = setup.ContextEvents.ensure();
        if (state.activeEvent || state.pendingEvent || state.resolving) return false;
        const instance = Object.assign({
            instanceId: setup.RNG.id("context-event"), eventId: `living_${L.ONGOING_FAMILY}`,
            family: `living_${L.ONGOING_FAMILY}`, createdAt: setup.WorldState.clock(), context: ctx
        }, prepared);
        state.pendingEvent = instance;
        return setup.ContextEvents.openPending();
    };
    C.afterChoice = function (instance, thread) {
        const storyId = instance && instance.storyId;
        const stageId = instance && instance.stageId;
        const kind = C.PUBLIC[storyId] && C.PUBLIC[storyId][stageId];
        if (!kind || !thread || !setup.Rumours || !setup.Rumours.publishFact) return null;
        const story = L.STORIES[storyId];
        const stage = story && story.stages[stageId];
        const location = Number(instance.context && instance.context.locationId) || 0;
        if (!stage || !stage.locations.includes(location)) return null;
        const role = (stage.present || ["a"])[0];
        const person = L.person(thread.cast[role]);
        if (!L.adult(person)) return null;
        // Rumours only describe something bystanders could observe, not the
        // chosen response, secret information, hidden motives or guilt.
        return setup.Rumours.publishFact({
            id: `living246:${storyId}:${stageId}`, source: "livingPublic246",
            key: `living246.rumour.${kind}`,
            values: { name: setup.NPC.displayName(person), place: setup.World.locationName(location) },
            originLocation: location, locations: [location], durationDays: 7,
            importance: 4, topics: ["social"], scope: "local",
            reliability: "observedPublic", truth: "publicAppearance", gazetteVisibility: 0,
            recordPublication: true
        });
    };

    setup.ConversationProviders.register({
        id: "living-connections-246", priority: 19,
        decorateResult(person,result) { return C.spontaneousLost(person,result); },
        actionGroups(person) {
            const topics = C.topicsFor(person);
            if (!topics.length) return [];
            return [{ headingKey: "conversation.category.discussion", actions: topics.map(item => ({
                id: `${prefix}${item.next ? "continue" : "recall"}:${item.thread.storyId}`,
                label: setup.t(item.next ? "living246.continue" : "living246.ask", {
                    title: L.text(L.STORIES[item.thread.storyId].titleKey, item.thread)
                }), cssClass: "is-discussion"
            })) }];
        },
        resolveAction(person, id) {
            if (!String(id).startsWith(prefix)) return undefined;
            const match = String(id).slice(prefix.length).match(/^(continue|recall):([a-z0-9_]+)$/);
            if (!match) return { text: setup.t("living246.unavailable"), chronicle: false };
            const topic = C.topicsFor(person).find(item => item.thread.storyId === match[2]);
            if (!topic) return { text: setup.t("living246.unavailable"), chronicle: false };
            if (match[1] === "continue" && topic.next) {
                const story=L.STORIES[match[2]];
                if (story && L.eligible(story,C.context())) return {
                    launchLiving246: { storyId: match[2], personId: person.id }
                };
                // A real participant agrees to revisit the question; only
                // the next valid encounter with the actual cast can play it.
                topic.thread.followUpRequested=true;
                return { text:setup.t("living246.followUpArranged"),chronicle:false };
            }
            return match[1] === "recall" ? C.recall(person, match[2])
                : { text: setup.t("living246.unavailable"), chronicle: false };
        }
    });

    const dictionary = {
        fr: {
            continue: "Reprendre cette affaire : « {title} »",
            ask: "Revenir sur « {title} »",
            unavailable: "Ce n'est pas le moment d'en reparler.",
            relationWarm: "À l'évocation de « {scene} », un demi-sourire passe. « Oui, je m'en souviens. Vous n'avez pas fait comme les autres, ce jour-là. Ça n'efface pas tout, remarquez. »",
            relationBitter: "« {scene} ? » Un rire bref, sans joie. « Vous pensez vraiment que c'est derrière nous ? »",
            relationGuarded: "Le regard glisse ailleurs. « {scene}. C'est arrivé, oui. Le reste, je le garde pour moi. »",
            powerWarm: "« {scene}… » Un temps, puis : « Merci pour ça. Mais un merci n'est pas une dette, on est bien d'accord ? »",
            powerBitter: "« {scene}. Les gens qui décident oublient vite. Moi, pas. »",
            powerGuarded: "« {scene}… » Un coup d'œil par-dessus votre épaule. « Pas ici. Pas avec autant de monde autour. N'insistez pas. »",
            communityWarm: "« {scene}… Oui. Ce jour-là, au moins, quelqu'un a tenu parole. »",
            communityBitter: "« {scene}. Et devinez qui a ramassé derrière tout le monde ? »",
            communityGuarded: "« {scene}. J'y étais, oui. » Un haussement d'épaules. « Ça fait déjà assez d'histoires comme ça. »",
            rumourDispute: "Côté {place}, ça a crié fort, paraît-il. {name} était au milieu, et chacun a sa version de qui a commencé.",
            rumourWork: "On parle d'un travail qui coince, côté {place}, et ça tourne autour de {name}. À qui la faute ? Là-dessus, personne n'est d'accord.",
            rumourMemory: "{name} a parlé d'avant, à voix haute, du côté de {place}. Ceux qui étaient là n'en ont pas retenu la même chose.",
            rumourWater: "Près de {place}, la file pour l'eau a tourné à la dispute. On dit que {name} était en plein dedans.",
            rumourFood: "Ça jase sur les rations, côté {place}, et on parle beaucoup de {name}. Trop pour les uns, pas assez pour les autres, selon qui raconte.",
            rumourDanger: "À {place}, quelque chose a fait reculer tout le monde, pas loin de {name}. Ce que c'était dépend de qui raconte, et ça grossit à chaque fois.",
            rumourSupport: "{name} a partagé son abri, côté {place}, alors que tout le monde se regardait de travers. Des gens l'ont vu."
        },
        en: {
            continue: "Continue this matter: “{title}”", ask: "Ask about “{title}”",
            unavailable: "Now isn't the time to bring that up again.",
            relationWarm: "At the mention of “{scene}”, a half-smile comes and goes. “Yes, I remember. You didn't do what the others did, that day. Doesn't wipe out everything, mind.”",
            relationBitter: "“{scene}?” A short laugh, with no joy in it. “You really think that's behind us?”",
            relationGuarded: "Their eyes slide away. “{scene}. It happened, yes. The rest stays with me.”",
            powerWarm: "“{scene}…” A pause, then: “Thank you for that. But thanks isn't a debt. We're clear on that?”",
            powerBitter: "“{scene}. People who make decisions forget quickly. I don't.”",
            powerGuarded: "“{scene}…” A glance over your shoulder. “Not here. Not with this many people around. Don't push it.”",
            communityWarm: "“{scene}… Yes. That day, at least, somebody kept their word.”",
            communityBitter: "“{scene}. And guess who cleaned up after everyone?”",
            communityGuarded: "“{scene}. I was there, yes.” A shrug. “There's been enough talk about it already.”",
            rumourDispute: "Over by {place}, voices got loud, apparently. {name} was right in the middle of it, and everyone has their own version of who started it.",
            rumourWork: "There's talk of a job gone sideways over by {place}, with {name} somewhere in the middle of it. Whose fault? Nobody agrees.",
            rumourMemory: "{name} talked about the old days, out loud, in {place}. The people who were there didn't all hear the same thing.",
            rumourWater: "Near {place}, the water queue turned into an argument. Word is {name} was right in the thick of it.",
            rumourFood: "People are muttering about rations over by {place}, and {name} keeps coming up. Too much for some, not enough for others, depending on who's telling it.",
            rumourDanger: "In {place}, something made everyone back off, not far from {name}. What it was depends on who's telling it, and it gets bigger every time.",
            rumourSupport: "{name} shared shelter in {place}, with everyone eyeing each other sideways. People saw."
        },
        es: {
            continue: "Retomar este asunto: «{title}»", ask: "Volver a hablar de «{title}»",
            unavailable: "No es momento de volver sobre eso.",
            relationWarm: "Al recordar «{scene}», asoma media sonrisa. «Sí, me acuerdo. Ese día no hiciste lo que los demás. Eso no lo borra todo, ojo».",
            relationBitter: "«¿{scene}?». Una risa corta, sin ganas. «¿De verdad crees que eso quedó atrás?».",
            relationGuarded: "La mirada se desvía. «{scene}. Pasó, sí. Lo demás me lo guardo».",
            powerWarm: "«{scene}…». Una pausa. «Gracias por eso. Pero dar las gracias no es deber nada, ¿estamos?».",
            powerBitter: "«{scene}. Los que mandan olvidan deprisa. Yo no». ",
            powerGuarded: "«{scene}…». Una mirada por encima de tu hombro. «Aquí no. No con tanta gente alrededor. No insistas».",
            communityWarm: "«{scene}… Sí. Ese día, al menos, alguien cumplió su palabra».",
            communityBitter: "«{scene}. ¿Y adivina quién recogió lo de todos?».",
            communityGuarded: "«{scene}. Estuve allí, sí». Se encoge de hombros. «Ya se ha hablado bastante de eso».",
            rumourDispute: "Por la zona de {place} hubo gritos, dicen. {name} estaba en medio, y cada cual tiene su versión de quién empezó.",
            rumourWork: "En {place} se habla de un trabajo que se ha torcido, con {name} de por medio. ¿De quién es la culpa? Nadie se pone de acuerdo.",
            rumourMemory: "{name} habló del pasado en voz alta, en {place}. Quienes estaban allí no se quedaron con lo mismo.",
            rumourWater: "Cerca de {place}, la cola del agua acabó en discusión. Dicen que {name} estaba en pleno lío.",
            rumourFood: "En {place} se murmura sobre las raciones, y se habla mucho de {name}. A unos les tocó de más y a otros de menos, según quién lo cuente.",
            rumourDanger: "En {place} pasó algo que hizo retroceder a todo el mundo, cerca de {name}. Qué fue depende de quién lo cuente, y cada vez es más grande.",
            rumourSupport: "{name} compartió su refugio en {place}, aunque todos se miraban de reojo. Hubo testigos."
        },
        hu: {
            continue: "Folytatni az ügyet: „{title}”", ask: "Beszélni erről: „{title}”",
            unavailable: "Most nem alkalmas újra szóba hozni.",
            relationWarm: "Egy félmosoly suhan át az arcon. „{scene}… Igen, emlékszem. Ön aznap nem úgy tett, mint a többiek. Attól még nem felejtettem el mindent.”",
            relationBitter: "„{scene}?” Rövid, örömtelen nevetés. „Tényleg azt hiszi, hogy ez már mögöttünk van?”",
            relationGuarded: "A tekintet elfordul. „{scene}. Megtörtént, igen. A többit megtartom magamnak.”",
            powerWarm: "„{scene}…” Egy kis szünet. „Köszönöm. De a köszönet nem tartozás, ugye ebben egyetértünk?”",
            powerBitter: "„{scene}. A döntéshozók gyorsan felejtenek. Én nem.”",
            powerGuarded: "„{scene}…” Egy pillantás a vállad fölött. „Itt nem. Nem ennyi ember előtt. Ne erőltesse.”",
            communityWarm: "„{scene}… Igen. Aznap legalább valaki megtartotta a szavát.”",
            communityBitter: "„{scene}. És találja ki, ki takarított el mindenki után?”",
            communityGuarded: "„{scene}. Ott voltam, igen.” Vállrándítás. „Épp elég szóbeszéd volt már belőle.”",
            rumourDispute: "{place} közelében állítólag nagy kiabálás volt. {name} ott volt a közepén, és mindenki másképp tudja, ki kezdte.",
            rumourWork: "{place} környékén egy félresiklott munkáról beszélnek, és {name} is benne van valahogy. Hogy kinek a hibája, abban senki sem ért egyet.",
            rumourMemory: "{name} hangosan a múltról beszélt {place} területén. Akik ott voltak, nem ugyanazt hallották ki belőle.",
            rumourWater: "{place} közelében veszekedésbe torkollott a sor a vízért. Azt mondják, {name} is ott volt a sűrűjében.",
            rumourFood: "{place} területén az adagokról sutyorognak, és {name} is szóba kerül. Valakinek több jutott, valakinek kevesebb, attól függ, ki meséli.",
            rumourDanger: "{place} területén történt valami, amitől mindenki hátrahőkölt, nem messze tőle: {name}. Hogy mi volt az, az attól függ, ki meséli, és minden alkalommal nagyobb lesz.",
            rumourSupport: "{name} megosztotta a menedékét {place} területén, pedig mindenki gyanakodva méregette a másikat. Látták páran."
        }
    };
    const unobtrusive = {
        fr: { notDue:"« Pour l'instant, je n'ai rien de neuf. Il faut laisser aux autres le temps de bouger. »",
            notTogether:"« Je n'en dirai pas plus ici. La suite, il faudra la régler avec ceux qui y étaient. »" },
        en: { notDue:"“Nothing new yet. The others need time to make their move.”",
            notTogether:"“I won't say more here. The rest has to be settled with the people who were there.”" },
        es: { notDue:"«Todavía no sé nada nuevo. Hay que darles tiempo a los demás».",
            notTogether:"«Aquí no voy a decir más. Lo que falta habrá que hablarlo entre los que estuvimos allí»." },
        hu: { notDue:"„Egyelőre nincs újság. Időt kell hagyni a többieknek.”",
            notTogether:"„Itt nem mondok többet. A folytatást azokkal kell megbeszélni, akik ott voltak.”" }
    };
    for (const [language, lines] of Object.entries(unobtrusive)) {
        for (const [key, text] of Object.entries(lines))
            setup.translations[language][`living091.${key}`] = text;
    }
    for (const [language, texts] of Object.entries(dictionary)) {
        const translations = setup.translations[language];
        for (const [key, value] of Object.entries(texts)) {
            const name = /^rumour/.test(key) ? `living246.rumour.${key.slice(6).toLowerCase()}`
                : key.startsWith("relation") ? `living246.recall.relations.${key.slice(8).toLowerCase()}`
                : key.startsWith("power") ? `living246.recall.power.${key.slice(5).toLowerCase()}`
                : key.startsWith("community") ? `living246.recall.community.${key.slice(9).toLowerCase()}`
                : `living246.${key}`;
            translations[name] = value;
        }
    }
})();

for(const [lang,line] of Object.entries({"fr": "Vous évoquez la suite. « On en reparlera quand les autres seront là », répond la personne. L'affaire n'est pas oubliée.", "en": "You ask what happened next. 'When the others are around, we can talk about it,' comes the reply. The matter has not been forgotten.", "es": "Preguntas por lo que vino después. «Hablemos cuando estén los demás», responde. El asunto no está olvidado.", "hu": "Rákérdezel, mi történt ezután. „Ha a többiek is itt lesznek, beszélhetünk róla” – hangzik a válasz. Az ügyet nem felejtették el."}))
    setup.translations[lang]["living246.followUpArranged"]=line;
