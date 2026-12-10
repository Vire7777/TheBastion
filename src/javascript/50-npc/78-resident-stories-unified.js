"use strict";
/* v060: one account-selection architecture for stories about young and adult
 * Bastion residents. All facts still belong to EventLedger; actual speakers,
 * episodes, voice, decisions and post-DOM receipts stay with their historical
 * producer. Neither the menu nor a preview commits knowledge or teleports an
 * actor. The age of the NPC does NOT choose a different priority engine.
 *
 * The 50 authored LivingStories are still staged in ContextEvents.threads;
 * their eligible direct continuation is listed through the same public menu,
 * without changing their actor ages, plot or timing requirements.
 */
setup.ResidentStories = setup.ResidentStories || {};
(() => {
    const R=setup.ResidentStories;
    const S=setup.SocialFabric;
    const E=setup.EventLedger;
    R.VERSION=1;
    R.POLICIES=Object.create(null);
    R.register=function(definition){
        const id=String(definition?.id||"");
        if(!id || R.POLICIES[id] || typeof definition.list!=="function")
            throw new Error("Invalid or duplicate resident story policy");
        R.POLICIES[id]=definition;
    };
    R.storyOf=function(rec){
        return rec && S.socialThreadKey(rec);
    };
    R._knownActors=new WeakMap();
    R.knownByPlayer=function(person){
        if(!S.present(person))return false;
        const followed=S.followedSocialThreads();
        const ledger=E.ensure(),version=E.knowledgeVersion(ledger);
        let cache=R._knownActors.get(ledger);
        if(!cache || cache.version!==version){
            const ids=new Set();
            // Build once per EventLedger knowledge revision, not once for each
            // of 180 NPC menus. No persistent duplicate database.
            for(const rec of [...Object.values(ledger.archive||{}),...(ledger.records||[])]){
                const key=R.storyOf(rec);
                if(!key || !followed.has(key) || !E.knows(rec.id,"player"))continue;
                // Indirect family reactions are followable at their real witness, not
                // automatically at every person they mention. Affected residents
                // remain eligible once their OWN account is actually known.
                const speakers=rec.source === "residentGenerations061"
                    ? (rec.witnessIds || []) : (rec.actorIds || []);
                for(const id of speakers)ids.add(id);
            }
            cache={version,ids};R._knownActors.set(ledger,cache);
        }
        if(cache.ids.has(person.id))return true;
        if(setup.NPCBiographyEpisodes?.hasKnownStory?.(person))return true;
        const C=setup.LivingConnections;
        return Boolean(C && C.threadsFor(person).some(t=>C.lastKnown(person,t)));
    };
    R.atPerson=function(person){
        return Boolean(person && S.present(person)
            && setup.NPC.isVisibleToPlayer(person)
            && setup.WorldState.hasSeenMap());
    };
    const byId=(person,id)=>({person,id,record:E.findRecord(id)});
    // Every policy returns ONLY options the real gameplay provider could have
    // offered. No raw future chapter, secret casting or shadow EventLedger.
    R.register({id:"residentSocial",list(person){
        if(!R.atPerson(person))return [];
        const actions=(S.actionGroups(person)||[]).flatMap(group=>group.actions||[]);
        return actions.map(action=>{
            const id=String(action.id||"");
            const match=/^social021:(life041:hear|scarcityTalk|biographyTalk|adult049:hear):(.+)$/.exec(id);
            if(!match)return null;
            const record=E.findRecord(match[2]);
            const key=R.storyOf(record);
            if(!record || !record.actorIds?.includes(person.id) || !key)return null;
            const [kind,...thread]=key.split(":");
            return {id,kind,threadId:thread.join(":"),followed:S.followedSocialThreads().has(key),
                record,run:()=>S.act(person,id)};
        }).filter(Boolean);
    }});
    R.register({id:"youngSocial",list(person){
        const Y=setup.YouthLives;
        if(!R.atPerson(person)||!Y?.isSpeaker(person))return [];
        const followed=S.followedSocialThreads();
        // The seven-day cooldown applies to the original generic youth
        // question, NOT to a player's explicit, previously known storyline.
        // The common two-day and one-chapter-per-day follow-up gates apply
        // equally to children and adults. New unasked youth incidents retain
        // their original offering constraints.
        const canAskNew=Y.offer(person).length>0;
        return Y.state().episodes.filter(ep=>[ep.actorId,ep.targetId].includes(person.id)
            && Number(ep.lastHeardByPlayerDay||0)!==S.day())
            .map(ep=>({ep,record:Y.chapterFor(person,ep)}))
            .filter(item=>item.record && (followed.has(`youth:${item.ep.id}`) || canAskNew))
            .map(({ep,record})=>({id:`youth209:follow:${ep.id}`,kind:"youth",threadId:ep.id,
                followed:followed.has(`youth:${ep.id}`),record,
                run:()=>Y.account(person,ep.id)}));
    }});
    R.register({id:"residentBiography",list(person){
        const B=setup.NPCBiographyEpisodes;
        if(!R.atPerson(person)||!B?.hasKnownStory(person))return [];
        // A story that the player has encountered is visible in the generic
        // menu even when its next chapter is not yet due. The answer stays
        // ordinary refusal in that case.
        const available=B.pickFollowup(person);
        return available ? [{id:"bio249:follow",kind:"biographical",threadId:available.thread,
            followed:true,record:available.record,
            run:()=>B.resolveFollowup(person,"bio249:follow")}] : [];
    }});
    R.register({id:"authored",list(person){
        const C=setup.LivingConnections;
        if(!R.atPerson(person)||!C)return [];
        return C.topicsFor(person).filter(t=>t.next).map(t=>({
            id:`living246:continue:${t.thread.storyId}`,kind:"authored",
            threadId:t.thread.storyId,followed:true,
            run:()=>({launchLiving246:{storyId:t.thread.storyId,personId:person.id}})
        }));
    }});
    R.candidates=function(person,{followedOnly=false,includeAuthored=false}={}){
        if(!R.atPerson(person))return [];
        const pool=Object.values(R.POLICIES)
            .filter(p=>includeAuthored || p.id!=="authored")
            .flatMap(p=>p.list(person));
        return pool.filter(item=>!followedOnly || (item.followed
            && (!item.record || !E.knows(item.record.id,"player"))));
    };
    R.pick=function(person,options={}){
        const pool=R.candidates(person,options);
        // A single fair draw over all resident-story families. One thread,
        // one ticket: adding 30 young episodes cannot automatically silence
        // one known adult story, nor the inverse.
        const unique=new Map();
        for(const candidate of pool){
            const key=`${candidate.kind}:${candidate.threadId}`;
            if(!unique.has(key))unique.set(key,candidate);
        }
        return S.pickSocialAccount([...unique.values()],person,"resident") || null;
    };
    R.select=function(person,options={}){
        const option=R.pick(person,options);
        if(!option)return null;
        const result=option.run();
        return result && (typeof result.text==="string" && result.text.trim()
            || result.launchLiving246) ? result : null;
    };
    R.state=()=>S.stream("residentContinuity060",{lastAsked:{}});
    // A refusal is not an extra story chapter. Vary only its wording, by
    // speaker and week, without inventing facts or advancing any hidden plot.
    R.noNewsKey=person=>{
        const age=Number(person?.age)<18?"Young":"Adult";
        const week=Math.floor((S.day()-1)/7);
        const index=Math.abs(setup.Utils.stringHash(`social060:${person?.id||"unknown"}:${week}`))%4;
        return `social060.noNews${age}.v${index}`;
    };
    R.offer=function(person){
        if(!R.atPerson(person) || !R.knownByPlayer(person))return [];
        const day=S.day();
        if(day-Number(R.state().lastAsked[person.id]||-100)<2)return [];
        return [{headingKey:"conversation.category.discussion",actions:[{
            id:"social060:follow",labelKey:Number(person.age)<18
                ?"social060.followYoung":"social060.followAdult",cssClass:"is-discussion"
        }]}];
    };
    R.resolve=function(person,id){
        if(id!=="social060:follow")return undefined;
        if(!R.atPerson(person)||!R.knownByPlayer(person))
            return {text:setup.t("social060.unavailable"),chronicle:false};
        const state=R.state(),day=S.day();
        if(day-Number(state.lastAsked[person.id]||-100)<2)
            return {text:setup.t("social060.alreadyAsked"),chronicle:false};
        state.lastAsked[person.id]=day; // The player asked; not a story fact.
        const response=R.select(person,{followedOnly:true,includeAuthored:true});
        return response || R.firsthandFollow091(person) || R.authoredRecall091(person)
            || {text:setup.t(R.noNewsKey(person)),chronicle:false};
    };
    R.firsthandFollow091=function(person){
        const personal=R.testimonyEligible091(person)[0];
        return personal ? R.testimony091(person,personal.id) : null;
    };
    // Previously experienced authored scenes can be recalled through the
    // same question as other stories. This is a recollection, never a new
    // stage, and cannot disclose hidden cast or a private future choice.
    R.authoredRecall091=function(person){
        const connection=setup.LivingConnections;
        const topic=connection?.topicsFor(person).find(t=>t.entry && !t.next);
        return topic ? connection.recall(person,topic.thread.storyId) : null;
    };
    // Firsthand consequences: a speaker may recount only a fact in which
    // they were explicitly a witness or a surviving participant. Neither
    // reading the menu nor choosing the line teaches the player anything.
    R.testimonyState091=()=>S.stream("residentWitness091",{last:{},heard:{}});
    R.testimonyTypes091=Object.freeze({
        familyStrain073:"racket", householdAftermath070:"loss",
        adultBondAfterSelection:"grief", adultBondAfterDistance:"conflict",
        adultOccupationChange073:"workChoice", adultOccupationOfferDeclined091:"workDecline",
        injuredWorker:"injury"
    });
    // Witness indexes are read-only and never enter SugarCube's saved state.
    // Rebuild only after a new event, archive prune or state clone, rather
    // than rescanning the entire ledger for each resident in a crowded area.
    R._witnessIndexes091=new WeakMap();
    R.witnessIndex091=function(ledger){
        const stamp=`${ledger.nextSerial}:${ledger.records.length}:${Object.keys(ledger.archive||{}).length}`;
        const cache=R._witnessIndexes091.get(ledger);
        if(cache && cache.stamp===stamp)return cache.index;
        const index=new Map();
        for(const record of [...Object.values(ledger.archive||{}),...(ledger.records||[])]) {
            if(!record || !R.testimonyTypes091[record.type])continue;
            for(const witnessId of record.witnessIds||[]) {
                if(!index.has(witnessId))index.set(witnessId,[]);
                index.get(witnessId).push(record);
            }
        }
        R._witnessIndexes091.set(ledger,{stamp,index});
        return index;
    };
    // Recent grief takes precedence over routine injuries or old work news.
    // This changes only the ordering of ACTUAL firsthand records; it does
    // not create a loss or disclose a secret that the witness does not know.
    R.testimonyPriority091=function(rec){
        if(rec.type==="adultBondAfterSelection" || (rec.type==="householdAftermath070"
            && rec.truth?.kind==="hit")) return 4;
        if(rec.type==="familyStrain073" || rec.type==="householdAftermath070")return 2;
        return 1;
    };
    R.testimonyEligible091=function(person) {
        if (!R.atPerson(person) || Number(person.age)<18) return [];
        const all=E.ensure();
        const seen=new Set();
        const rows=R.witnessIndex091(all).get(person.id)||[];
        const day=S.day(),state=R.testimonyState091();
        return rows.filter(rec=>rec && R.testimonyTypes091[rec.type]
            && ((rec.source==="underworldSociety073" && ["familyStrain073","adultOccupationChange073"].includes(rec.type))
                || (rec.source==="underworldCareer069" && rec.type==="householdAftermath070")
                || (rec.source==="socialFabric021" && ["adultBondAfterSelection","adultBondAfterDistance"].includes(rec.type))
                || (rec.source==="underworldSociety073" && rec.type==="adultOccupationOfferDeclined091")
                || (rec.source==="population" && rec.type==="injuredWorker"))
            && Array.isArray(rec.witnessIds) && rec.witnessIds.includes(person.id)
            && !seen.has(rec.id) && seen.add(rec.id)
            // A workshop injury was seen by the player, but its injured
            // participant may still give a later, personal account.
            && (!E.knows(rec.id,"player") || rec.type==="injuredWorker")
            && day-Number(rec.day)>=1 && day-Number(rec.day)<=90
            && !state.heard[`${person.id}:${rec.id}`])
            .sort((a,b)=>R.testimonyPriority091(b)-R.testimonyPriority091(a) || Number(b.day)-Number(a.day)).slice(0,3);
    };
    R.testimony091=function(person,recordId) {
        const candidate=R.testimonyEligible091(person).find(row=>row.id===recordId);
        if (!candidate) return {text:setup.t("social060.unavailable"),chronicle:false};
        let kind=R.testimonyTypes091[candidate.type];
        if(candidate.type==="householdAftermath070") {
            kind=candidate.truth?.kind==="hit"?"crimeGrief":
                candidate.truth?.perpetratorKnown?"pressure":"loss";
        }
        const mood=Number(person.playerRelation?.trust||0)<-15 ? "guarded" : "ordinary";
        // Never use culprit IDs, hidden debt-collector identities or an
        // undisclosed other person's name as narrative parameters.
        const key=`resident091.${kind}.${mood}`;
        const text=setup.t(key,{day:Number(candidate.day)});
        return {text,chronicle:false,_residentWitness091:{eventId:candidate.id,
            personId:person.id,visibleText:text,observed:false,key}};
    };
    R.observeDisplayed=function(result,visibleText,person) {
        const info=result?._residentWitness091;
        if (!info || info.observed || info.personId!==person?.id
            || String(visibleText)!==String(info.visibleText)) return false;
        const record=R.testimonyEligible091(person).find(row=>row.id===info.eventId);
        if (!record) return false;
        info.observed=true;
        R.testimonyState091().heard[`${person.id}:${record.id}`]=S.day();
        if(!setup.EventLedger.knows(record.id,"player"))
            setup.EventLedger.teach(record.id,"player",{
                key:info.key,sourceId:person.id,evidenceKind:"testimony",firsthand:true,
                level:1,reliability:"personalAccount"
            });
        return true;
    };
    setup.ConversationProviders.register({id:"resident-witness-091",priority:31,
        actionGroups(person){
            const state=R.testimonyState091(),day=S.day();
            if (day-Number(state.last[person?.id]||-100)<2) return [];
            const options=R.testimonyEligible091(person);
            return options.length ? [{headingKey:"conversation.category.discussion",actions:[{
                id:`resident091:ask:${options[0].id}`,
                labelKey:"resident091.ask",cssClass:"is-discussion"
            }]}] : [];
        },
        resolveAction(person,id){
            if (!String(id).startsWith("resident091:ask:"))return undefined;
            const row=R.testimonyEligible091(person).find(r=>r.id===String(id).slice(16));
            if (!row)return {text:setup.t("social060.unavailable"),chronicle:false};
            R.testimonyState091().last[person.id]=S.day();
            return R.testimony091(person,row.id);
        }
    });
    const lines091={
        fr:{ask:"Lui demander comment les derniers événements l'ont touché",
            racket:["« Ils sont venus et ils ont pris ce qu'on avait mis de côté. Depuis, on mange moins. Qui les envoie ? Je ne sais pas. »",
                "« On s'en sort. On a appris à choisir ce qui reste sur la table. Des noms ? Je n'en ai pas. »"],
            loss:["« On nous a volés. Je ne sais pas qui. Depuis, je recompte nos affaires chaque soir. C'est bête, je sais. »",
                "« Ce n'était pas grand-chose, ce qu'on nous a pris. Mais quand on n'a déjà presque rien… Enfin. Passons. »"],
            grief:["« Depuis que les Brûleurs ont emmené l'un des nôtres, il y a une chaise que personne n'ose prendre. »",
                "« Avant la Liste, je faisais encore des projets. Maintenant, je compte les jours jusqu'à la prochaine. »"],
            conflict:["« Chez nous, on ne se parle plus. Ou alors pour se passer la soupe. Les voisins croient savoir pourquoi. Ils se trompent. »",
                "« Une histoire de famille. Ça ne s'est pas arrangé, et je n'ai pas envie de la raconter. »"],
            workChoice:["« J'ai changé de travail. Oui, c'est moi qui l'ai voulu, quoi qu'on en dise. »",
                "« Mon nouveau travail ? C'est mon affaire. J'ai hésité, je l'avoue. Mais personne ne m'a forcé la main. »"],
            workDecline:["« On est venu me proposer un autre travail. J'ai dit non. J'espère que ça s'arrêtera là. »","« Ce travail qu'on m'a proposé ? C'est non. C'était déjà non la première fois. »"],
            crimeGrief:["« On a tué quelqu'un de notre famille. On se lève quand même, le matin. Je ne sais pas comment. »","« Quelqu'un de chez nous a été tué. Je ne veux pas en parler. Pas aujourd'hui. »"],
            pressure:["« Quelqu'un est venu frapper chez nous pour réclamer des jetons. On n'avait rien à donner. Depuis, je sursaute dès qu'on frappe. »","« On nous a fait comprendre qu'il fallait payer. Par qui ? Je ne vais pas lancer des noms en l'air. »"],
            injury:["« Un accident, au travail. Je reprends des forces, doucement. Mes mains ne serrent plus comme avant. »","« Un accident de travail. Ça arrive. Maintenant, je regarde où je mets les mains. »"]},
        en:{ask:"Ask how recent events have affected them",
            racket:["“They came and took what we'd put aside. We've been eating less ever since. Who sends them? I don't know.”",
                "“We manage. We've learned to choose what stays on the table. Names? I haven't got any.”"],
            loss:["“We were robbed. I don't know who did it. Since then I count our things every night. Silly, I know.”",
                "“It wasn't much, what they took. But when you've already got next to nothing… Well. Never mind.”"],
            grief:["“Since the Burners took one of ours, there's a chair at home nobody dares sit in.”",
                "“Before the List, I still made plans. Now I count the days to the next one.”"],
            conflict:["“At home we don't talk any more. Only to pass the soup. The neighbours think they know why. They're wrong.”",
                "“Family business. It hasn't been sorted out, and I don't feel like telling it.”"],
            workChoice:["“I changed jobs. Yes, it was my idea, whatever people say.”",
                "“My new job? That's my business. I had my doubts, I'll admit. But nobody forced my hand.”"],
            workDecline:["“Someone came to offer me different work. I said no. I hope that's the end of it.”","“That job they offered me? It's no. It was no the first time too.”"],
            crimeGrief:["“Someone in our family was killed. We still get up in the morning. I don't know how.”","“Someone from our home was killed. I don't want to talk about it. Not today.”"],
            pressure:["“Someone came knocking at ours to demand tokens. We had nothing to give. Now I jump every time someone knocks.”","“We were made to understand we had to pay. By whom? I'm not going to throw names around.”"],
            injury:["“An accident at work. I'm getting my strength back, slowly. My hands don't grip like they used to.”","“An accident at work. It happens. Now I watch where I put my hands.”"]},
        es:{ask:"Preguntarle cómo le han afectado los últimos acontecimientos",
            racket:["«Vinieron y se llevaron lo que teníamos guardado. Desde entonces comemos menos. ¿Quién los manda? No lo sé».",
                "«Nos las arreglamos. Hemos aprendido a elegir qué se queda en la mesa. ¿Nombres? No tengo»."],
            loss:["«Nos robaron. No sé quién. Desde entonces cuento nuestras cosas cada noche. Es una tontería, ya lo sé».",
                "«No era gran cosa lo que nos quitaron. Pero cuando ya casi no tienes nada… En fin. Dejémoslo»."],
            grief:["«Desde que los Quemadores se llevaron a uno de los nuestros, hay una silla en casa que nadie se atreve a ocupar».",
                "«Antes de la Lista todavía hacía planes. Ahora cuento los días que faltan para la siguiente»."],
            conflict:["«En casa ya no nos hablamos. Solo para pasarnos la sopa. Los vecinos creen saber por qué. Se equivocan».",
                "«Cosas de familia. No se ha arreglado, y no tengo ganas de contarlo»."],
            workChoice:["«Cambié de trabajo. Sí, fue idea mía, digan lo que digan».",
                "«¿Mi nuevo trabajo? Es asunto mío. Dudé, lo reconozco. Pero nadie me obligó»."],
            workDecline:["«Vinieron a ofrecerme otro trabajo. Dije que no. Espero que ahí se quede».","«¿Ese trabajo que me ofrecieron? Es que no. La primera vez también fue que no»."],
            crimeGrief:["«Mataron a alguien de nuestra familia. Aun así nos levantamos por la mañana. No sé cómo».","«Mataron a alguien de los nuestros. No quiero hablar de ello. Hoy no»."],
            pressure:["«Alguien vino a llamar a nuestra puerta para exigir fichas. No teníamos nada que dar. Desde entonces, me sobresalto cada vez que llaman».","«Nos dejaron claro que había que pagar. ¿Quién? No voy a soltar nombres a la ligera»."],
            injury:["«Un accidente en el trabajo. Voy recuperando fuerzas, despacio. Las manos ya no me aprietan como antes».","«Un accidente de trabajo. Pasa. Ahora miro dónde pongo las manos»."]},
        hu:{ask:"Megkérdezni, hogy érintették a legutóbbi események",
            racket:["„Eljöttek, és elvitték, amit félretettünk. Azóta kevesebbet eszünk. Hogy ki küldi őket? Nem tudom.”",
                "„Elboldogulunk. Megtanultuk megválogatni, mi marad az asztalon. Nevek? Nincsenek.”"],
            loss:["„Kiraboltak minket. Nem tudom, ki volt. Azóta minden este megszámolom a holminkat. Butaság, tudom.”",
                "„Nem volt nagy dolog, amit elvittek. De ha az embernek amúgy is alig van valamije… Mindegy. Hagyjuk.”"],
            grief:["„Mióta az Égetők elvitték az egyikünket, van otthon egy szék, amire senki sem mer leülni.”",
                "„A Lista előtt még terveztem. Most azt számolom, hány nap van a következőig.”"],
            conflict:["„Otthon már nem beszélünk egymással, legfeljebb ha a levest kell továbbadni. A szomszédok azt hiszik, tudják, miért. Tévednek.”",
                "„Családi ügy. Nem rendeződött, és nincs kedvem mesélni róla.”"],
            workChoice:["„Munkát váltottam. Igen, én akartam így, akármit beszélnek.”",
                "„Az új munkám? Az az én dolgom. Haboztam, bevallom. De senki sem kényszerített.”"],
            workDecline:["„Eljöttek, hogy más munkát ajánljanak. Nemet mondtam. Remélem, ennyiben marad.”","„Az a munka, amit ajánlottak? Nem. Elsőre is nem volt.”"],
            crimeGrief:["„Megölték az egyik családtagunkat. Reggelente azért felkelünk. Nem tudom, hogyan.”","„Megöltek valakit közülünk. Nem akarok beszélni róla. Ma nem.”"],
            pressure:["„Valaki bekopogott hozzánk, és zsetonokat követelt. Nem volt mit adnunk. Azóta minden kopogásra összerezzenek.”","„Értésünkre adták, hogy fizetnünk kell. Hogy ki? Nem fogok csak úgy neveket dobálni.”"],
            injury:["„Baleset a munkában. Lassan visszajön az erőm. A kezem már nem szorít úgy, mint régen.”","„Munkahelyi baleset. Megesik. Most már figyelek, hova teszem a kezem.”"]}
    };
    for (const [lang,item] of Object.entries(lines091)) {
        setup.translations[lang]["resident091.ask"]=item.ask;
        for(const kind of ["racket","loss","grief","conflict","workChoice",
            "workDecline","crimeGrief","pressure","injury"])
        for(const mood of ["ordinary","guarded"])
            setup.translations[lang][`resident091.${kind}.${mood}`]=item[kind][mood==="guarded"?1:0];
    }
    setup.ConversationProviders.register({id:"resident-stories-060",priority:29,
        actionGroups(person){return R.offer(person);},
        resolveAction(person,id){return R.resolve(person,id);}
    });
    const copy={
        fr:{followAdult:"Lui demander ce qui s'est passé depuis notre dernière conversation",
            followYoung:"Lui demander ce qui s'est passé depuis la dernière fois",
            alreadyAsked:"Nous en avons déjà parlé récemment.",
            noNewsAdult:"« Je n'ai rien de nouveau à vous raconter pour le moment. »",
            noNewsYoung:"« Pas grand-chose de nouveau pour l'instant. »",
            unavailable:"Ce n'est pas le moment de parler."},
        en:{followAdult:"Ask what has happened since you last spoke",
            followYoung:"Ask what has happened since last time",
            alreadyAsked:"You already asked recently.",
            noNewsAdult:"'There's nothing new I can tell you just now.'",
            noNewsYoung:"'Not much has changed since last time.'",
            unavailable:"This isn't the moment for talking."},
        es:{followAdult:"Preguntarle qué ha pasado desde la última conversación",
            followYoung:"Preguntarle qué ha pasado desde la última vez",
            alreadyAsked:"Ya lo preguntaste hace poco.",
            noNewsAdult:"«No tengo nada nuevo que contarle por ahora».",
            noNewsYoung:"«No ha pasado gran cosa desde la última vez».",
            unavailable:"No es momento de hablar."},
        hu:{followAdult:"Megkérdezni, mi történt a legutóbbi beszélgetés óta",
            followYoung:"Megkérdezni, mi történt azóta, hogy legutóbb beszéltetek",
            alreadyAsked:"Erről nemrég már kérdeztél.",
            noNewsAdult:"„Egyelőre nincs új hírem.”",
            noNewsYoung:"„Mostanában nem sok minden történt.”",
            unavailable:"Most nem alkalmas beszélgetni."}
    };
    const quiet={
        fr:{adult:["« Rien de neuf depuis la dernière fois. Les jours se ressemblent. »","« Aujourd’hui ? Rien. Le travail, la soupe, le lit. »","« On a tous nos journées silencieuses, vous savez. »","« Si j'avais quelque chose à vous raconter, je vous le dirais. Revenez un autre jour. »"],
            young:["« Non, rien de neuf pour l'instant. »","« Pareil que l'autre fois. Rien. »","« J'ai pas envie de raconter, aujourd'hui. »","« Demain, peut-être. Là, je sais pas. »"]},
        en:{adult:["‘Nothing new since last time. The days all look the same.’","‘Today? Nothing. Work, soup, bed.’","‘Some days there just isn't much to say.’","‘If I had something to tell you, I would. Come back another day.’"],
            young:["‘No, nothing new just now.’","‘Same as last time. Nothing.’","‘Don't feel like talking about it today.’","‘Tomorrow, maybe. Right now, dunno.’"]},
        es:{adult:["«Nada nuevo desde la última vez. Los días se parecen todos».","«¿Hoy? Nada. Trabajo, sopa y cama».","«Hay días en los que uno tiene poco que contar». ","«Si tuviera algo que contarle, se lo diría. Vuelva otro día»."],
            young:["«No, por ahora nada nuevo». ","«Igual que la otra vez. Nada».","«Hoy no tengo ganas de contar nada».","«Mañana, a lo mejor. Ahora no sé»."]},
        hu:{adult:["„A legutóbbi óta semmi új. Egyik nap olyan, mint a másik.”","„Ma? Semmi. Munka, leves, ágy.”","„Van olyan nap, amikor nincs mit mesélni.”","„Ha volna mit mesélnem, elmondanám. Talán majd máskor.”"],
            young:["„Most nincs semmi új.”","„Ugyanaz, mint múltkor. Semmi.”","„Ma nincs kedvem mesélni.”","„Holnap, talán. Most nem tudom.”"]}
    };
    for (const [language,lines] of Object.entries(copy)) {
        for (const [key,text] of Object.entries(lines))
            setup.translations[language][`social060.${key}`]=text;
        for (const [i,text] of quiet[language].adult.entries())
            setup.translations[language][`social060.noNewsAdult.v${i}`]=text;
        for (const [i,text] of quiet[language].young.entries())
            setup.translations[language][`social060.noNewsYoung.v${i}`]=text;
    }
})();
