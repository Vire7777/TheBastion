"use strict";

/* v249: the next firsthand fragment of a resident's EXISTING life.
 * Facts are read exclusively from EventLedger through NPCBiographyCrossings.
 * The same conversation-display boundary teaches the player; previews neither
 * mint memories nor award knowledge. This is not a second history engine. */
setup.NPCBiographyEpisodes = setup.NPCBiographyEpisodes || {};
(() => {
    const E = setup.NPCBiographyEpisodes;
    E.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    E.state = function () {
        const s = setup.SocialFabric.stream("npcBiography249", {
            last: {}, heard: {}, lastForm: {}, lastFamily: {}, lastFollowupAsked: {}, lastInvited054: {}
        });
        for (const key of ["last", "heard", "lastForm", "lastFamily", "lastFollowupAsked", "lastInvited054"])
            if (!s[key] || typeof s[key] !== "object") s[key] = {};
        return s;
    };
    E.pick = function (person) {
        if (!person || person.alive === false || !setup.WorldState.hasSeenMap()) return null;
        const day = E.day(), state = E.state();
        if (Number(setup.NPCBiographyCrossings.state().last[person.id] || -100) === day
            || day - Number(state.last[person.id] || -100) < 3) return null;
        const choices = [];
        for (const group of setup.NPCBiographyCrossings.stories(person)) {
            const chronological = (group.records || []).slice().sort((a,b) =>
                Number(a.record.day)-Number(b.record.day) || Number(a.record.serial)-Number(b.record.serial));
            const untold = chronological.filter(entry =>
                !state.heard[`${person.id}:${entry.record.id}`]);
            if (!untold.length) continue;
            // One newly heard episode of this story leads to the next real
            // episode. A story with no heard fragment starts at its first act.
            const unknown = untold.filter(entry => !setup.EventLedger.knows(entry.record.id,"player"));
            const selected = unknown[0] || untold[0];
            if (!selected || !setup.NPCBiographyCrossings.informed(person, selected.record)) continue;
            const episode = { ...group, record:selected.record, kind:selected.kind };
            if (!setup.NPCBiographyCrossings.describe(person,episode)) continue;
            const hasKnown = chronological.some(entry => setup.EventLedger.knows(entry.record.id,"player"));
            const lastFamily = state.lastFamily[person.id] || {};
            const sameFamily = lastFamily.kind === episode.kind && day-Number(lastFamily.day||0)<8;
            const score = (unknown.length ? 10 : 0) + (group.count > 1 ? 9 : 0)
                + (hasKnown ? 6 : 0) - (sameFamily ? 7 : 0)
                + Math.min(5,day - Number(episode.record.day)) / 8
                + setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:fragment:${person.id}:${day}:${group.thread}`);
            choices.push({ ...episode, score });
        }
        return choices.sort((a,b)=>b.score-a.score || a.thread.localeCompare(b.thread))[0] || null;
    };
    E.humanizePair = function (person,result) {
        const meta=result && result._npcBiography248;
        if (!meta || result._npcBiography249Pair || !Array.isArray(meta.ids) || meta.ids.length!==2
            || !person || person.id!==meta.personId) return null;
        const record=setup.EventLedger.findRecord(meta.ids[1]);
        if (!setup.NPCBiographyCrossings.informed(person,record)) return null;
        const kind=setup.NPCBiographyCrossings.kind(record);
        const lang=setup.getLanguage ? setup.getLanguage() : "en";
        const key=`story249.bio.reflection.${kind}`;
        const dict=setup.translations[lang] || setup.translations.en;
        if (typeof dict[key]!=="string") return null;
        const original=String(result.text||"").trimEnd();
        // v045: localisation may use straight, curly or guillemet quotes.
        // Eligibility depends on recorded testimony, not one typography style.
        const end=original.match(/[\u00bb\u201d"]$/u)?.[0];
        if (!end) return null;
        const reflection=setup.t(key);
        if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio254:reflection:${person.id}:${meta.pairKey}:${E.day()}`) >= 0.40)
            return null;
        const text=original.slice(0,-end.length).trimEnd()+" "+reflection+
            ((lang==="fr") ? " ":"")+end;
        return {...result,text,_npcBiography249Pair:true};
    };
    E.makeEpisodeResult = function (person, episode, result) {
        const session=setup.NPC.currentConversationSession(person);
        const mood=setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
        const forms=mood==="warm"?[0,1]:mood==="hard"?[4,5]:[2,3];
        const state=E.state();
        let variant=forms[Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:episodeVoice:${person.id}:${episode.thread}:${E.day()}`)*forms.length)];
        if (state.lastForm[person.id]===variant) variant=forms.find(value=>value!==variant) ?? variant;
        const detail=setup.NPCBiographyCrossings.describe(person,episode);
        if (!detail) return null;
        const text=setup.t(`story249.bio.episode.${variant}`,{detail});
        return {...result,text,chronicle:false,
            // The v248 display observer verifies and delivers firsthand knowledge.
            _npcBiography248:{personId:person.id,day:E.day(),pairKey:`episode:${episode.thread}:${episode.record.id}`,
                ids:[episode.record.id],observed:false},
            _npcBiography249:{personId:person.id,day:E.day(),thread:episode.thread,
                recordId:episode.record.id,kind:episode.kind,variant,observed:false}};
    };
    E.decorate = function (person,result) {
        if (result?._npcBiography248?.ids?.length===2) return E.humanizePair(person,result);
        if (!result || !["bastion","wellbeing"].includes(result._ordinaryTopic247)
            || result.mode || result.endConversation || result._npcBiography248 || result._npcPrivate245
            || result._npcStoryVoice || result._npcLivedReaction || result._eventLedgerConversation
            || result._npcStoryBridge247 || result._npcAftermath017) return null;
        const episode=E.pick(person);
        if (!episode) return null;
        const session=setup.NPC.currentConversationSession(person);
        const serial=Number(session && session.serial) || 0;
        const chance=episode.count>1 ? 0.86 : 0.68;
        if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:episodeOffer:${person.id}:${E.day()}:${serial}`) >= chance)
            return null;
        return E.makeEpisodeResult(person,episode,result);
    };
    /* A player who knows part of someone's life can ask if it continued.
     * The action is offered whether or not a later fact exists; the button
     * itself never spoils a secret sequel. Only an informed eyewitness can
     * disclose an actual subsequent event, and only after rendering. */
    E.hasKnownStory = function (person) {
        return Boolean(person && person.alive !== false && setup.WorldState.hasSeenMap()
            && setup.NPCBiographyCrossings.stories(person).some(group =>
                group.records.some(entry => setup.EventLedger.knows(entry.record.id,"player"))));
    };
    E.pickFollowup = function (person) {
        if (!E.hasKnownStory(person)) return null;
        const day=E.day(), state=E.state();
        if (day - Number(state.last[person.id] || -100) < 3
            || Number(setup.NPCBiographyCrossings.state().last[person.id] || -100) === day) return null;
        const candidates=[];
        for (const group of setup.NPCBiographyCrossings.stories(person)) {
            const known=group.records.filter(entry => setup.EventLedger.knows(entry.record.id,"player"));
            if (!known.length) continue;
            const earliest=Math.min(...known.map(entry=>Number(entry.record.day)));
            const next=group.records.filter(entry=>!setup.EventLedger.knows(entry.record.id,"player")
                && Number(entry.record.day)>=earliest)
                .sort((a,b)=>Number(a.record.day)-Number(b.record.day) || Number(a.record.serial)-Number(b.record.serial))[0];
            if (!next) continue;
            const episode={...group,record:next.record,kind:next.kind};
            if (!setup.NPCBiographyCrossings.describe(person,episode)) continue;
            const score=(group.count>1 ? 10 : 0)
                + Math.min(8,day-Number(next.record.day))/5
                + setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:followup:${person.id}:${day}:${group.thread}`);
            candidates.push({...episode,score});
        }
        return candidates.sort((a,b)=>b.score-a.score || a.thread.localeCompare(b.thread))[0] || null;
    };
    E.resolveFollowup = function (person,id) {
        if (id!=="bio249:follow") return undefined;
        if (!E.hasKnownStory(person)) return {text:setup.t("story249.bio.notNow"),chronicle:false};
        const state=E.state();
        state.lastFollowupAsked[person.id]=E.day();
        const episode=E.pickFollowup(person);
        if (!episode) {
            const index=Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio249:noMore:${person.id}:${E.day()}`)*4);
            return {text:setup.t(`story249.bio.notNow.${index}`),chronicle:false};
        }
        return E.makeEpisodeResult(person,episode,{text:""});
    };
    E.actionGroups = function (person) {
        // A question about an already-known episode must not disclose whether
        // an additional event actually occurred simply by appearing in a menu.
        if (!E.hasKnownStory(person)) return [];
        const today=E.day(),s=E.state();
        if (today-Number(s.lastFollowupAsked[person.id]||-100)<3) return [];
        // Available after a known chapter, regardless of hidden sequels.
        // A real person may still refuse or have nothing new to add.
        return [{headingKey:"conversation.category.discussion",actions:[{
            id:"bio249:follow",label:setup.t("story249.bio.followup"),cssClass:"is-discussion"
        }]}];
    };
    E.observeDisplayed = function (result,visibleText) {
        const meta=result && result._npcBiography249;
        const testimony=result && result._npcBiography248;
        if (!meta || meta.observed || !testimony || !testimony.observed
            || String(result.text||"") !== String(visibleText||"")) return false;
        const person=setup.NPCState.personById(meta.personId);
        const record=setup.EventLedger.findRecord(meta.recordId);
        if (!setup.NPCBiographyCrossings.informed(person,record)) return false;
        meta.observed=true;
        const state=E.state();
        state.last[person.id]=E.day();
        state.heard[`${person.id}:${meta.recordId}`]=E.day();
        state.lastFamily[person.id]={day:E.day(),kind:meta.kind};
        state.lastForm[person.id]=meta.variant;
        return true;
    };
    /* v054: a player can CHOOSE to listen to a resident's lived experience.
     * The menu is identical whether or not the resident has a concealed history.
     * No fact is selected from hidden state to alter menu visibility. A reply
     * draws only on an event the speaker witnessed, using the existing v248/249
     * testimony object and the single post-render EventLedger observer.
     * Asking may be recorded immediately; learning a fact still requires DOM. */
    E.invitation054 = function (person) {
        if (!person || person.alive === false || !setup.WorldState.hasSeenMap()) return [];
        const day=E.day(), state=E.state();
        if (Number(state.lastInvited054[person.id] || -100)===day) return [];
        const key=Number(person.age)<18 ? "story254.listen.askYoung" : "story254.listen.ask";
        return [{actions:[{
            id:"bio254:listen",label:setup.t(key),cssClass:"is-discussion"
        }]}];
    };
    // An open-ended invitation is not restricted to the biography producer.
    // Gather ONLY actions the existing social systems would actually offer to
    // this physically encountered witness. Do not show their hidden availability
    // in the menu, and never grant knowledge before the exact answer is rendered.
    E.socialListen054 = function (person) {
        // All ages and social story kinds now share one candidate registry and
        // the same 20:8 follow-up preference (v060). Legacy fallback kept for
        // unsupported transitional saves, not an independent knowledge writer.
        if(setup.ResidentStories?.select)
            return setup.ResidentStories.select(person,{followedOnly:false,includeAuthored:false});
        const candidates=[];
        const S=setup.SocialFabric;
        if(S && typeof S.actionGroups==="function" && typeof S.act==="function") {
            const groups=S.actionGroups(person) || [];
            for(const group of groups) for(const action of group.actions||[]) {
                const id=String(action.id||"");
                if(/^social021:(?:life041:hear|scarcityTalk|biographyTalk):/.test(id))
                    candidates.push({id,run:()=>S.act(person,id)});
            }
        }
        const Y=setup.YouthLives;
        if(Y && Y.offer?.(person)?.some(g=>(g.actions||[]).some(a=>a.id==="youth209:ask"))
            && Y.latestFor?.(person))
            candidates.push({id:"youth209:ask",run:()=>Y.account(person)});
        if(!candidates.length)return null;
        const seed=`${setup.RNG.ensure().seed}:bio254:social:${person.id}:${E.day()}`;
        const index=Math.min(candidates.length-1,Math.floor(setup.RNG.unitFrom(seed)*candidates.length));
        const result=candidates[index].run();
        // All effects and EventLedger facts remain with their original
        // ConversationProviders observer. Refusal is the ordinary fallback.
        return result && typeof result.text==="string" && result.text.trim()
            ? {...result,recordConversation:false} : null;
    };
    E.listen054 = function (person,id) {
        if (id!=="bio254:listen") return undefined;
        if (!person || person.alive===false || !setup.WorldState.hasSeenMap())
            return {text:setup.t("story254.listen.unavailable"),chronicle:false,recordConversation:false};
        const state=E.state(), day=E.day();
        if (Number(state.lastInvited054[person.id] || -100)===day)
            return {text:setup.t(Number(person.age)<18
                ? "story254.listen.alreadyAskedYoung" : "story254.listen.alreadyAsked"),chronicle:false,recordConversation:false};
        // This remembers that the PLAYER asked, not a hidden life fact.
        state.lastInvited054[person.id]=day;
        const mood=setup.NPCLivedReactions && setup.NPCLivedReactions.temper(person) || "wary";
        const tone=setup.NPC.currentPlayerPerception(person)?.tone || "wary";
        const seed=`${setup.RNG.ensure().seed}:bio254:consent:${person.id}:${day}`;
        const chance=tone==="rejecting" ? 0.08 : mood==="hard" ? 0.70 : mood==="warm" ? 0.95 : 0.83;
        // Never expose whether a record exists in a refusal: the exact same
        // fallback also covers unwilling eyewitnesses and a quiet day.
        if (setup.RNG.unitFrom(seed)<chance) {
            // Reuse each producer's real spoken testimony and rendered receipt.
            // A speaker with a known social continuation is no longer forced
            // to answer only from the biography family.
            const social=E.socialListen054(person);
            if(social)return social;
            // If the same resident witnessed two distinct chapters, an actual
            // invitation to listen can elicit both. Reuse the existing v248
            // speech and post-render witness observer; do not add a parallel
            // fact writer or invent causality between the events.
            const B=setup.NPCBiographyCrossings;
            const pair=B.pick(person,setup.NPC.currentConversationSession(person));
            if (pair) {
                const together=B.makeCrossingResult(person,pair,{text:""});
                if (together) {
                    const voice=E.humanizePair(person,together);
                    return {...(voice || together),recordConversation:false};
                }
            }
            const episode=E.pick(person);
            if (episode) {
                const testimony=E.makeEpisodeResult(person,episode,{text:""});
                if (testimony) return {...testimony,recordConversation:false};
            }
        }
        const variant=Math.floor(setup.RNG.unitFrom(`${seed}:reply`)*3);
        const kind=Number(person.age)<18 ? "noAccountYoung" : "noAccount";
        return {text:setup.t(`story254.listen.${kind}.${mood}.${Math.min(2,variant)}`),chronicle:false,recordConversation:false};
    };
    setup.ConversationProviders.register({id:"npc-biography-invitation-054",priority:30,
        actionGroups(person){return E.invitation054(person);},
        resolveAction(person,id){return E.listen054(person,id);} });
    const listenCopy={
        fr:{
            ask:"Est-ce qu'il y a quelque chose que vous voudriez me raconter ?",
            askYoung:"Tu as envie de me raconter quelque chose ?",
            unavailable:"Ce n'est pas le moment de parler.",
            alreadyAsked:"Vous m'avez déjà posé la question aujourd'hui.",
            alreadyAskedYoung:"Tu me l'as déjà demandé aujourd'hui.",
            youngWarm:["Pas aujourd'hui. Mais c'est gentil de demander.", 'Je sais pas trop comment le dire. Peut-être demain.', "On peut parler d'autre chose ?"],
            youngWary:["J'ai pas envie d'en parler.", 'Pas maintenant.', "Tu demandes ça comme ça, d'un coup ?"],
            youngHard:["Non, j'ai pas envie.", 'J\'ai pas à tout te dire.', "C'est mon histoire, d'accord ?"],
            warm:["Pas aujourd'hui. Mais merci d'avoir demandé.","Je cherche comment le dire. Une autre fois, peut-être.","Aujourd'hui, je préfère parler d'autre chose."],
            wary:["Je ne sais pas si je veux entrer là-dedans.","Pas maintenant. Je n'ai pas envie de m'étendre.","Vous me prenez un peu de court, là."],
            hard:["Je n'ai pas de récit à vous servir sur commande.","Non. Pas aujourd'hui.","Vous voulez vraiment que je vous raconte ma vie comme ça ?"]
        },
        en:{
            ask:"Is there something you'd like to tell me?",
            askYoung:"Want to tell me something?",
            unavailable:"This isn't a moment for talking.",
            alreadyAsked:"You already asked me that today.",
            alreadyAskedYoung:'You already asked me that today.',
            youngWarm:['Not today. But thanks for asking.', "I don't know how to say it. Maybe tomorrow.", 'Can we talk about something else?'],
            youngWary:["I don't want to talk about it.", 'Not right now.', "That's a big question to ask out of nowhere."],
            youngHard:["No. Don't want to.", "I don't have to tell you everything.", "It's my story, okay?"],
            warm:["Not today. But thanks for asking.","I'm not sure how to put it. Maybe another time.","Today I'd rather talk about something else."],
            wary:["I'm not sure I want to get into that.","Not now. I don't feel like explaining.","You've caught me off guard a little."],
            hard:["I don't have a story ready for you on demand.","No. Not today.","You really want me to tell you my life just like that?"]
        },
        es:{
            ask:"¿Hay algo que quieras contarme?",
            askYoung:"¿Te apetece contarme algo?",
            unavailable:"No es momento de hablar.",
            alreadyAsked:"Ya me lo has preguntado hoy.",
            alreadyAskedYoung:'Ya me lo has preguntado hoy.',
            youngWarm:['Hoy no. Pero gracias por preguntar.', 'No sé muy bien cómo decirlo. Quizá mañana.', '¿Podemos hablar de otra cosa?'],
            youngWary:['No tengo ganas de hablar de eso.', 'Ahora no.', '¿Me preguntas eso así, de repente?'],
            youngHard:['No quiero.', 'No tengo que contártelo todo.', 'Es mi historia, ¿vale?'],
            warm:["Hoy no. Pero gracias por preguntar.","No sé bien cómo decirlo. Quizá otro día.","Hoy prefiero hablar de otra cosa."],
            wary:["No sé si quiero entrar en eso.","Ahora no. No me apetece dar explicaciones.","Me has pillado un poco por sorpresa."],
            hard:["No tengo una historia preparada a petición tuya.","No. Hoy no.","¿De verdad quieres que te cuente mi vida así, sin más?"]
        },
        hu:{
            ask:"Van valami, amit szívesen elmesélne?",
            askYoung:"Van kedved mesélni valamit?",
            unavailable:"Ez most nem alkalmas pillanat a beszélgetésre.",
            alreadyAsked:"Ma már megkérdezte ezt tőlem.",
            alreadyAskedYoung:'Ezt ma már megkérdezted.',
            youngWarm:['Ma inkább nem. De köszi, hogy megkérdezted.', 'Nem tudom, hogyan mondjam. Talán holnap.', 'Beszélhetünk inkább másról?'],
            youngWary:['Nem akarok erről beszélni.', 'Most nem.', 'Ezt csak így hirtelen megkérdezed?'],
            youngHard:['Nem akarom.', 'Nem kell mindent elmondanom.', 'Ez az én történetem, jó?'],
            warm:["Ma inkább nem. De köszönöm, hogy kérdezte.","Nem tudom, hogyan mondjam el. Talán máskor.","Ma inkább másról beszélnék."],
            wary:["Nem tudom, akarok-e erről beszélni.","Most nem. Nincs kedvem magyarázkodni.","Ezzel most egy kicsit váratlanul ért."],
            hard:["Nem tudok kérésre történetet előadni.","Nem. Ma nem.","Tényleg csak úgy meséljem el az életemet?"]
        }
    };
    for (const [lang, lines] of Object.entries(listenCopy)) {
        setup.translations[lang]["story254.listen.ask"]=lines.ask;
        setup.translations[lang]["story254.listen.askYoung"]=lines.askYoung;
        setup.translations[lang]["story254.listen.unavailable"]=lines.unavailable;
        setup.translations[lang]["story254.listen.alreadyAsked"]=lines.alreadyAsked;
        setup.translations[lang]["story254.listen.alreadyAskedYoung"]=lines.alreadyAskedYoung;
        for (const mood of ["warm","wary","hard"]) {
            lines[`young${mood.charAt(0).toUpperCase()+mood.slice(1)}`].forEach((line,index)=>{
                setup.translations[lang][`story254.listen.noAccountYoung.${mood}.${index}`]=line;
            });
        }
        for (const mood of ["warm","wary","hard"])
            lines[mood].forEach((line,index)=>{
                setup.translations[lang][`story254.listen.noAccount.${mood}.${index}`]=line;
            });
    }
    setup.ConversationProviders.register({id:"npc-biography-episodes-249",priority:31,
        decorateResult(person,result){return E.decorate(person,result);},
        actionGroups(person){return E.actionGroups(person);},
        resolveAction(person,id){return E.resolveFollowup(person,id);} });
    const followupCopy={
        fr:["Cette histoire a-t-elle eu des suites ?","Je n'ai rien de plus à vous raconter aujourd'hui."],
        en:["Did anything more come of that?","I have nothing more to tell you today."],
        es:["¿Hubo alguna novedad en aquella historia?","Hoy no tengo nada más que contarle."],
        hu:["Történt még valami abban az ügyben?","Ma nincs több mondanivalóm erről."]
    };
    const noMore008={
        fr:["Je n'ai rien appris de nouveau à ce sujet.","Pour le moment, je préfère en rester là.","Je ne sais pas ce qu'il est advenu ensuite.","Nous en reparlerons une autre fois, peut-être."],
        en:["I haven't heard anything new about that.","For now, I'd rather leave it there.","I don't know what happened after that.","Perhaps we can talk about it another time."],
        es:["No he sabido nada nuevo sobre aquello.","Por ahora, prefiero dejarlo ahí.","No sé qué ocurrió después.","Tal vez podamos hablarlo otro día."],
        hu:["Erről azóta sem hallottam újat.","Egyelőre inkább ennyiben hagynám.","Nem tudom, mi történt ezután.","Talán máskor visszatérhetünk rá."]
    };
    for (const [lang,lines] of Object.entries(noMore008))
        lines.forEach((line,index)=>setup.translations[lang][`story249.bio.notNow.${index}`]=line);
    for (const [lang,lines] of Object.entries(followupCopy)) {
        setup.translations[lang]["story249.bio.followup"]=lines[0];
        setup.translations[lang]["story249.bio.notNow"]=lines[1];
    }
    const copy={
        fr:[
            "« {detail} Je n'avais pas prévu de vous raconter ça. »",
            "« {detail} Attendez... je ne l'avais jamais dit comme ça. »",
            "« {detail} » Un haussement d'épaules. « C'est tout. »",
            "« {detail} » Un bref silence. « Pour le reste, pas aujourd'hui. »",
            "« {detail} Et je n'ai pas besoin qu'on m'explique ce que j'aurais dû faire. »",
            "« {detail} C'est arrivé. Je ne vais pas l'enjoliver. »"
        ],
        en:[
            "\u201c{detail} I wasn't planning to tell you that.\u201d",
            "\u201c{detail} Wait... I've never put it quite like that before.\u201d",
            "“{detail}” A shrug. “That's all.”",
            "\u201c{detail}\u201d A short silence. \u201cNot the rest. Not today.\u201d",
            "\u201c{detail} And I don't need anyone telling me what I should have done.\u201d",
            "\u201c{detail} It happened. I'm not going to make it sound prettier.\u201d"
        ],
        es:[
            "«{detail} No pensaba contarte esto.»",
            "«{detail} Espera... nunca lo había explicado así.»",
            "«{detail}» Se encoge de hombros. «Eso es todo.»",
            "«{detail}» Un silencio breve. «El resto, hoy no.»",
            "«{detail} Y no necesito que me digan lo que debería haber hecho.»",
            "«{detail} Pasó. No voy a adornarlo.»"
        ],
        hu:[
            "„{detail} Nem akartam erről beszélni.”",
            "„{detail} Várjon... ezt még sosem mondtam így.”",
            "„{detail}” Vállrándítás. „Ennyi.”",
            "„{detail}” Rövid csend. „A többit ma nem mondom el.”",
            "„{detail} És nem kérem, hogy bárki megmondja, mit kellett volna tennem.”",
            "„{detail} Megtörtént. Nem fogom szépíteni.”"
        ]
    };
    for (const [lang,lines] of Object.entries(copy))
        lines.forEach((value,index) => { setup.translations[lang][`story249.bio.episode.${index}`]=value; });
    const reflections={
        fr:{
            money:"Les jetons ne p\u00e8sent jamais seulement leur poids.",
            recovery:"J'essaie. Il y a des jours où je n'ai vraiment rien de mieux à vous dire.",
            theft:"Une ration, c'est rien. Sauf quand c'est la vôtre.",
            authority:"Au travail, m\u00eame se taire est parfois un choix.",
            relations:"Ce qu'on fait pour les autres, ils s'en souviennent. Le pire aussi.",
            plush:"Vous pouvez trouver ça idiot. Essayez juste de ne pas rire.",
            notebook:"Un chiffre dans un carnet ne prouve pas une dette.",
            accusation:"Une accusation est plus facile \u00e0 r\u00e9p\u00e9ter qu'\u00e0 v\u00e9rifier.",
            living:"Les autres n'en entendent parfois qu'un morceau."
        },
        en:{
            money:"Tokens never weigh just what they're worth.",
            recovery:"I'm trying. Some days I really haven't got anything better to tell you.",
            theft:"A ration's nothing. Unless it's yours.",
            authority:"At work, even keeping quiet can be a choice.",
            relations:"What you do for people, they remember. The worst too.",
            plush:"You can think it's silly. Just try not to laugh.",
            notebook:"A number written in a notebook doesn't prove a debt.",
            accusation:"An accusation is easier to repeat than to check.",
            living:"Other people sometimes hear only one piece of it."
        },
        es:{
            money:"Las fichas pesan m\u00e1s que su valor.",
            recovery:"Lo intento. Hay días en que de verdad no tengo nada mejor que decirte.",
            theft:"Una ración no es nada. Salvo cuando es la tuya.",
            authority:"En el trabajo, callarse tambi\u00e9n puede ser una decisi\u00f3n.",
            relations:"Lo que haces por los demás, lo recuerdan. Lo peor también.",
            plush:"Puede parecerte una tontería. Intenta al menos no reírte.",
            notebook:"Un n\u00famero escrito en un cuaderno no demuestra una deuda.",
            accusation:"Es m\u00e1s f\u00e1cil repetir una acusaci\u00f3n que comprobarla.",
            living:"Los dem\u00e1s a veces solo conocen un fragmento."
        },
        hu:{
            money:"A zsetonok s\u00falya nem csak az \u00e9rt\u00e9k\u00fckben van.",
            recovery:"Próbálkozom. Van olyan nap, amikor tényleg nem tudok ennél többet mondani.",
            theft:"Egy adag semmiség. Kivéve, ha a magáé.",
            authority:"A munkahelyen n\u00e9ha a hallgat\u00e1s is d\u00f6nt\u00e9s.",
            relations:"Amit az ember másokért tesz, arra emlékeznek. A rosszra is.",
            plush:"Gondolhatja, hogy butaság. Csak próbálja meg nem kinevetni.",
            notebook:"Egy f\u00fczetbe \u00edrt sz\u00e1m m\u00e9g nem bizony\u00edt tartoz\u00e1st.",
            accusation:"A v\u00e1dat k\u00f6nnyebb ism\u00e9telni, mint ellen\u0151rizni.",
            living:"M\u00e1sok sokszor csak egy darabj\u00e1t hallj\u00e1k a t\u00f6rt\u00e9netnek."
        }
    };
    for (const [lang,table] of Object.entries(reflections))
        for (const [kind,line] of Object.entries(table))
            setup.translations[lang][`story249.bio.reflection.${kind}`]=line;
    /* These are ordinary, NON-Factual replies: mood changes diction, never
     * secrets, biography or moral standing. Each is a complete spoken line. */
    const ordinaryCopy = {
        fr: {
            bastion: {
                warm: [
                    "\u00ab Je n'ai pas de nouvelles certaines, mais vous pouvez rester un moment. \u00bb",
                    "« Ici, les gens se parlent encore. Même quand ils viennent de s'engueuler. »",
                    "\u00ab J'\u00e9coute avant de r\u00e9p\u00e9ter ce qu'on raconte. Vous devriez faire de m\u00eame. \u00bb"
                ],
                wary: [
                    "\u00ab On raconte beaucoup de choses. Je ne citerai personne sans savoir. \u00bb",
                    "« Un mot de travers, et quelqu'un paie pour. Aujourd'hui, je garde les miens. »",
                    "« Rien que je pourrais répéter sans mentir un peu. »"
                ],
                hard: [
                    "\u00ab Vous cherchez des histoires ? Il y en a partout. Pas besoin des miennes. \u00bb",
                    "\u00ab Les paroles ne remplissent pas les bols. \u00bb",
                    "\u00ab Laissez courir les rumeurs. Moi, je m'occupe de mes affaires. \u00bb"
                ]
            },
            wellbeing: {
                warm: [
                    "\u00ab \u00c7a va comme \u00e7a peut. Merci de demander. \u00bb",
                    "\u00ab La journ\u00e9e n'est pas finie. Je ne sais pas encore comment elle tournera. \u00bb",
                    "\u00ab J'appr\u00e9cie la question. Je n'ai pas forc\u00e9ment de r\u00e9ponse. \u00bb"
                ],
                wary: [
                    "\u00ab Je pr\u00e9f\u00e8re ne pas r\u00e9pondre trop vite. \u00bb",
                    "\u00ab Je suis encore l\u00e0. C'est d\u00e9j\u00e0 une r\u00e9ponse. \u00bb",
                    "\u00ab Cela d\u00e9pend de qui \u00e9coute. \u00bb"
                ],
                hard: [
                    "\u00ab Vous n'avez pas besoin de mes \u00e9tats d'\u00e2me. \u00bb",
                    "\u00ab Je tiens debout. Pas besoin d'un bilan. \u00bb",
                    "\u00ab Je d\u00e9ciderai quand j'aurai envie de parler. \u00bb"
                ]
            }
        },
        en: {
            bastion: {
                warm: [
                    "\u201cNothing certain to report, but you're welcome to stay a moment.\u201d",
                    "“People here still talk to each other. Even right after a row.”",
                    "\u201cI listen before I repeat what I've heard. You might do the same.\u201d"
                ],
                wary: [
                    "\u201cPeople say plenty of things. I won't name anyone without knowing.\u201d",
                    "“One wrong word and somebody pays for it. Today I'm keeping mine to myself.”",
                    "“Nothing I could repeat without lying a little.”"
                ],
                hard: [
                    "\u201cLooking for stories? They're everywhere. You don't need mine.\u201d",
                    "\u201cWords don't fill bowls.\u201d",
                    "\u201cLet the rumours run. I have my own affairs to see to.\u201d"
                ]
            },
            wellbeing: {
                warm: [
                    "\u201cAs well as anyone can. Thanks for asking.\u201d",
                    "\u201cThe day's not over. I don't know how it will turn out yet.\u201d",
                    "\u201cIt's kind of you to ask. I don't always have an answer.\u201d"
                ],
                wary: [
                    "\u201cI'd rather not answer too quickly.\u201d",
                    "\u201cI'm still here. That's an answer of sorts.\u201d",
                    "\u201cThat depends on who's listening.\u201d"
                ],
                hard: [
                    "\u201cYou don't need an account of how I'm feeling.\u201d",
                    "\u201cI'm standing. That's enough of a report.\u201d",
                    "\u201cI'll decide when I feel like talking.\u201d"
                ]
            }
        },
        es: {
            bastion: {
                warm: [
                    "\u00abNo tengo noticias seguras, pero puede quedarse un momento.\u00bb",
                    "«Aquí la gente todavía se habla. Incluso justo después de pelearse.»",
                    "\u00abEscucho antes de repetir lo que me cuentan. Le aconsejo lo mismo.\u00bb"
                ],
                wary: [
                    "\u00abSe dicen muchas cosas. No dar\u00e9 nombres sin saber.\u00bb",
                    "«Una palabra de más y alguien la paga. Hoy me guardo las mías.»",
                    "«Nada que pueda repetir sin mentir un poco.»"
                ],
                hard: [
                    "\u00ab\u00bfBusca historias? Las hay por todas partes. No necesita la m\u00eda.\u00bb",
                    "\u00abLas palabras no llenan los cuencos.\u00bb",
                    "\u00abDeje correr los rumores. Yo me ocupo de mis asuntos.\u00bb"
                ]
            },
            wellbeing: {
                warm: [
                    "\u00abTan bien como se puede. Gracias por preguntar.\u00bb",
                    "\u00abEl d\u00eda no ha terminado. A\u00fan no s\u00e9 c\u00f3mo acabar\u00e1.\u00bb",
                    "\u00abLe agradezco la pregunta. No siempre tengo respuesta.\u00bb"
                ],
                wary: [
                    "\u00abPrefiero no responder tan deprisa.\u00bb",
                    "\u00abSigo aqu\u00ed. Eso ya es una respuesta.\u00bb",
                    "\u00abDepende de qui\u00e9n escuche.\u00bb"
                ],
                hard: [
                    "\u00abNo necesita saber c\u00f3mo me siento.\u00bb",
                    "\u00abSigo en pie. Con eso basta.\u00bb",
                    "\u00abYo decidir\u00e9 cu\u00e1ndo me apetece hablar.\u00bb"
                ]
            }
        },
        hu: {
            bastion: {
                warm: [
                    "\u201eBiztos h\u00edrem nincs, de maradhat egy percre.\u201d",
                    "„Itt még szóba állnak egymással az emberek. Akkor is, ha épp most vesztek össze.”",
                    "\u201eEl\u0151bb meghallgatom, amit mondanak, csak ut\u00e1na adom tov\u00e1bb. Tegyen \u00f6n is \u00edgy.\u201d"
                ],
                wary: [
                    "\u201eSok mindent besz\u00e9lnek. Nem nevezek meg senkit bizony\u00edt\u00e9k n\u00e9lk\u00fcl.\u201d",
                    "„Egy rossz szó, és valaki megfizet érte. Ma megtartom magamnak az enyéimet.”",
                    "„Semmi olyat, amit egy kis hazugság nélkül tovább tudnék adni.”"
                ],
                hard: [
                    "\u201eT\u00f6rt\u00e9neteket keres? Mindenhol akad bel\u0151l\u00fck. Az eny\u00e9mre nincs sz\u00fcks\u00e9ge.\u201d",
                    "\u201eA szavakt\u00f3l nem lesz tele a t\u00e1l.\u201d",
                    "\u201eHadd terjedjenek a pletyk\u00e1k. Nekem megvan a magam dolga.\u201d"
                ]
            },
            wellbeing: {
                warm: [
                    "\u201eAhogy lehet. K\u00f6sz\u00f6n\u00f6m, hogy k\u00e9rdezi.\u201d",
                    "\u201eM\u00e9g nincs v\u00e9ge a napnak. Nem tudom, mi lesz bel\u0151le.\u201d",
                    "\u201eKedves, hogy megk\u00e9rdezi. Nem mindig tudok v\u00e1laszolni.\u201d"
                ],
                wary: [
                    "\u201eInkább nem v\u00e1laszoln\u00e9k elhamarkodottan.\u201d",
                    "\u201eM\u00e9g itt vagyok. Ez is egyfajta v\u00e1lasz.\u201d",
                    "\u201eAtt\u00f3l f\u00fcgg, ki hallgatja.\u201d"
                ],
                hard: [
                    "\u201eNem kell tudnia, hogyan \u00e9rzem magam.\u201d",
                    "\u201eTalpon vagyok. Ennyi a jelent\u00e9s.\u201d",
                    "\u201eMajd \u00e9n eld\u00f6nt\u00f6m, mikor akarok besz\u00e9lni.\u201d"
                ]
            }
        }
    };
    /* Additional v047 voices: factual restraint, not autogenerated caveats. */
    ordinaryCopy["fr"]["bastion"]["warm"].push("« Je ne sais pas qui a raison. Si on pouvait au moins s’écouter sans crier... »", "« Je n’ai rien entendu de sûr. Vous avez une question précise ? »");
    ordinaryCopy["fr"]["bastion"]["wary"].push("« Vous voulez une rumeur ou quelque chose que je sais ? Ce n’est pas pareil. »", "« Je préfère me tromper en me taisant que donner un nom à tort. »");
    ordinaryCopy["fr"]["bastion"]["hard"].push("« Vous croyez que je distribue les nouvelles avec les rations ? »", "« Si c’est important, ça finira par se savoir. Inutile de me tirer les mots. »");
    ordinaryCopy["fr"]["wellbeing"]["warm"].push("« Ça dépend des heures. Là, je peux encore plaisanter. C’est plutôt bon signe. »", "« Merci. Je n’avais pas prévu de parler de moi, mais ça va. À peu près. »");
    ordinaryCopy["fr"]["wellbeing"]["wary"].push("« Je vous répondrais bien. Je ne sais pas quelle réponse serait vraie. »", "« Il y a des jours où même une question gentille fatigue. »");
    ordinaryCopy["fr"]["wellbeing"]["hard"].push("« Debout. Occupé. Vous voulez mon emploi du temps aussi ? »", "« Mauvaise question, mauvais moment. Rien contre vous... enfin, presque. »");
    ordinaryCopy["en"]["bastion"]["warm"].push("'I don't know who's right. It would help if people could listen without shouting.'", "'I haven't heard anything certain. Did you want to ask something specific?'");
    ordinaryCopy["en"]["bastion"]["wary"].push("'Do you want a rumour, or something I actually know? They're not the same.'", "'I'd rather be wrong and stay quiet than put the blame on somebody.'");
    ordinaryCopy["en"]["bastion"]["hard"].push("'What am I, the news desk? Do you want it with your rations?'", "'If it's important, we'll hear about it. Stop pulling words out of me.'");
    ordinaryCopy["en"]["wellbeing"]["warm"].push("'Depends on the hour. I can still make a joke right now. That's something.'", "'Thanks. I wasn't planning to talk about myself, but I'm all right. Mostly.'");
    ordinaryCopy["en"]["wellbeing"]["wary"].push("'I could answer. I'm just not sure which answer would be true.'", "'Some days even a kind question feels like work.'");
    ordinaryCopy["en"]["wellbeing"]["hard"].push("'Standing. Busy. Want my schedule as well?'", "'Wrong question, wrong moment. Nothing personal... well, almost nothing.'");
    ordinaryCopy["es"]["bastion"]["warm"].push("«No sé quién tiene razón. Ojalá al menos pudiéramos escucharnos sin gritar».", "«No me ha llegado ninguna noticia segura. ¿Querías preguntar algo concreto?»");
    ordinaryCopy["es"]["bastion"]["wary"].push("«¿Quieres un rumor o algo que yo sepa de verdad? No es lo mismo».", "«Prefiero equivocarme por callarme que acusar a alguien sin saber».");
    ordinaryCopy["es"]["bastion"]["hard"].push("«¿Qué soy yo, el pregonero? ¿Quieres las noticias con tu ración?»", "«Si es importante, acabaremos enterándonos. No me saques las palabras a la fuerza».");
    ordinaryCopy["es"]["wellbeing"]["warm"].push("«Depende de la hora. Ahora todavía puedo bromear. Eso ya es buena señal».", "«Gracias. No pensaba hablar de mí, pero estoy bien. Más o menos».");
    ordinaryCopy["es"]["wellbeing"]["wary"].push("«Podría responderte. El problema es que no sé qué respuesta sería cierta».", "«Hay días en que hasta una pregunta amable cansa».");
    ordinaryCopy["es"]["wellbeing"]["hard"].push("«De pie. Ocupado. ¿También quieres mi horario?»", "«Mala pregunta, mal momento. No es nada personal... bueno, casi».");
    ordinaryCopy["hu"]["bastion"]["warm"].push("„Nem tudom, kinek van igaza. Legalább kiabálás nélkül meghallgathatnánk egymást.”", "„Semmi biztosat nem hallottam. Van valami konkrét kérdésed?”");
    ordinaryCopy["hu"]["bastion"]["wary"].push("„Pletykát szeretnél, vagy olyasmit, amit tényleg tudok? Nem ugyanaz.”", "„Inkább hallgatok tévedésből, mint hogy ok nélkül valakit megvádoljak.”");
    ordinaryCopy["hu"]["bastion"]["hard"].push("„Mi vagyok én, a hírmondó? Az adagod mellé kéred a híreket?”", "„Ha fontos, úgyis megtudjuk. Ne húzd ki belőlem a szavakat.”");
    ordinaryCopy["hu"]["wellbeing"]["warm"].push("„Órától függ. Most még tudok viccelődni. Ez már jó jel.”", "„Köszönöm. Nem akartam magamról beszélni, de megvagyok. Többé-kevésbé.”");
    ordinaryCopy["hu"]["wellbeing"]["wary"].push("„Válaszolnék, csak nem tudom, melyik válasz lenne igaz.”", "„Vannak napok, amikor még egy kedves kérdés is fárasztó.”");
    ordinaryCopy["hu"]["wellbeing"]["hard"].push("„Állok. Dolgozom. A napirendem is kell?”", "„Rossz kérdés, rossz pillanat. Nem személyes... na jó, egy kicsit.”");
    for (const [lang,topics] of Object.entries(ordinaryCopy))
        for (const [topic,moods] of Object.entries(topics))
            for (const [mood,lines] of Object.entries(moods))
                lines.forEach((value,i)=>{
                    setup.translations[lang][`story249.ordinary.${topic}.${mood}.${i}`]=value;
                });
})();
