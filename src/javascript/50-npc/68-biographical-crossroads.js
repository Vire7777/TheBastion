"use strict";
/* v039: biographical events influence later social decisions for ALL residents.
 * Reuse the one SocialFabric daily clock, EventLedger facts and the existing
 * conversation/render gate. Nothing starts because the player needs a quest.
 * Grief never proves death. Illness support does not magically heal patients.
 * Only adults may appear in work reprisals or drug-recovery story paths. */
(() => {
    const S=setup.SocialFabric;
    const priorAdvance=S.advanceMaterialSocial,priorGroups=S.actionGroups;
    const priorAct=S.act,priorObserve=S.observeDisplayed;
    const rootKinds=Object.freeze({
        taken:"loss",familyArrival:"arrival",foodBatchSymptoms:"illness",
        waterSymptoms:"illness",rankReprisal:"work",withdrawalCare:"recovery"
    });
    const canonicalOrigin=rec=>rec.type==="taken"?rec.source==="burnerPopulation":
        rec.type==="familyArrival"?rec.source==="population":
        rec.type==="rankReprisal"||rec.type==="withdrawalCare"?rec.source==="npcAutonomy":
        rec.source==="socialFabric021";
    S.biographicalRoll=key=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:bio039:${key}`);
    S.biographicalSources=function(day=S.day(),maxAge=70){
        const ledger=setup.EventLedger.ensure(),old=Object.values(ledger.archive);
        return [...old,...ledger.records]
            .filter(rec=>rec?.id && rootKinds[rec.type]
                && day-Number(rec.day)>=1 && day-Number(rec.day)<=maxAge
                && canonicalOrigin(rec))
            .sort((a,b)=>Number(a.day)-Number(b.day)||a.id.localeCompare(b.id));
    };
    S.biographicalContext=function(record,day=S.day()){
        if(!record || !rootKinds[record.type] || !canonicalOrigin(record)
            || !setup.EventLedger.has(record.id) || day<=Number(record.day)
            || day-Number(record.day)>70)return null;
        const domain=rootKinds[record.type];
        let people=[];
        if(domain==="loss"){
            if(!record.truth?.personId || !Array.isArray(record.truth?.relatives)
                || !S.person(record.truth.personId))return null;
            people=record.truth.relatives.map(id=>S.person(id))
                .filter(p=>S.present(p) && Array.isArray(p.state?.burnerLosses)
                    && p.state.burnerLosses.some(item=>item.personId===record.truth.personId
                        && Number(item.day)===Number(record.day)));
        }else if(domain==="arrival"){
            if(!Array.isArray(record.truth?.people))return null;
            people=record.truth.people.map(id=>S.person(id))
                .filter(p=>S.present(p) && String(p.familyId)===String(record.truth.familyId));
        }else if(domain==="illness"){
            people=[S.person(record.actorIds?.[0])].filter(p=>S.present(p)
                && p.state?.illness?.type==="stomach" && Number(p.state.illness.severity)>0);
        }else if(domain==="work"){
            const p=S.person(record.truth?.targetId);
            // This event has to be the ACTUAL recorded reprisal against a
            // real worker, not a generic rumour about an employer.
            if(p && Number(p.age)>=18 && p.occupation!=="unemployed"
                && Number(p.state?.socialWageDockUntil)>Number(record.day)
                && record.actorIds?.includes(p.id))people=[p];
        }else if(domain==="recovery"){
            const p=S.person(record.truth?.targetId),v=p&&Number(p.age)>=18
                ? setup.NPCDailyVariety.drug(p):null;
            if(p&&S.present(p)&&v?.eligible && Number(v.dependence)>=8
                && record.actorIds?.includes(p.id))people=[p];
        }
        people=people.filter(S.present).sort((a,b)=>a.id.localeCompare(b.id));
        if(!people.length)return null;
        const chosen=people[Math.floor(S.biographicalRoll(`${record.id}:subject`)*people.length)];
        if(!chosen)return null;
        const contacts=(chosen.socialLinks||[]).map(link=>({link,ally:S.person(link.targetId)}))
            .filter(({link,ally})=>S.present(ally)&&S.pairEligible(chosen,ally,{requireSharedPlace:true})
                && Array.isArray(link.roles)
                && link.roles.some(role=>["friend","bestFriend","neighbour","neighbor","coworker",
                    "workmate","sibling","guardian","parent","child"].includes(role))
                && (domain!=="work" || (Number(ally.age)>=18
                    && ally.id!==record.truth.actorId))
                && (domain!=="recovery" || Number(ally.age)>=18)
                && (domain!=="arrival" || ally.familyId!==chosen.familyId)
                && (domain!=="loss" || ally.id!==record.truth.personId)
                && Number(link.resentment||0)<58)
            .sort((a,b)=>a.ally.id.localeCompare(b.ally.id));
        if(!contacts.length)return null;
        const {ally,link}=contacts[Math.floor(S.biographicalRoll(`${record.id}:contact`)*contacts.length)];
        return {record,domain,subject:chosen,ally,link};
    };
    S.biographicalRecord=(sourceId,phase="response")=>
        setup.EventLedger.findRecord(`${sourceId}:bio039:${phase}`);
    // A sequel is based on the documented earlier meeting, not on the
    // patient's current symptoms or a freshly selected friend. Someone who
    // has recovered may still remember being helped weeks earlier.
    S.biographicalPreviousContext=function(record,previous){
        if(!record || !previous || previous.truth?.originId!==record.id
            || !setup.EventLedger.has(record.id))return null;
        const subject=S.person(previous.truth.subjectId),ally=S.person(previous.truth.allyId);
        if(!S.present(subject)||!S.present(ally)
            || !S.pairEligible(subject,ally,{requireSharedPlace:true}))return null;
        const link=setup.NPC.getLink(subject,ally.id);
        if(!link || !Array.isArray(link.roles) || !link.roles.length)return null;
        return {record,domain:previous.truth.domain,subject,ally,link};
    };
    S.biographicalHeard=(rec,id)=>Boolean(rec?.id
        && setup.EventLedger.has(`${rec.id}:heard:${id}`));
    S.biographicalKind=function(c){
        if(!c)return null;
        const {domain,subject,ally,link}=c;
        const compassion=setup.NPCBehaviour.dimension(ally,"compassion");
        const trust=Number(link.trust||0),resentment=Number(link.resentment||0);
        if(domain==="loss")return trust<=-8 || resentment>=25 ? "lossDistance":"lossCompany";
        if(domain==="work")return trust<=-8 || resentment>=24 ? "wageDistance":"wageSolidarity";
        if(domain==="recovery")return compassion>=35 && trust>=-10 ? "recoveryVisit":null;
        if(domain==="illness"){
            const stock=setup.NPCEconomy.stock(ally,"food"),max=setup.NPCEconomy.MAX_FOOD_STOCK;
            return compassion>=47 && stock>=2 && setup.NPCEconomy.stock(subject,"food")<max
                ? "illnessProvision":compassion>=38 ? "illnessVisit":null;
        }
        if(domain==="arrival"){
            const stock=setup.NPCEconomy.stock(ally,"food"),max=setup.NPCEconomy.MAX_FOOD_STOCK;
            return compassion>=50 && stock>=2 && setup.NPCEconomy.stock(subject,"food")<max
                ? "arrivalParcel":compassion>=35 ? "arrivalWelcome":null;
        }
        return null;
    };
    const kinds={
        lossCompany:[{trust:2,affinity:2},{trust:5,affinity:3}],
        lossDistance:[{trust:-1,resentment:2},{trust:-2,resentment:2}],
        illnessProvision:[{trust:4,affinity:3},{trust:3,affinity:2}],
        illnessVisit:[{trust:2,affinity:2},{trust:2,affinity:1}],
        arrivalParcel:[{trust:4,affinity:2},{trust:3,affinity:1}],
        arrivalWelcome:[{trust:2,affinity:2},{trust:3,affinity:2}],
        recoveryVisit:[{trust:3,affinity:2},{trust:3,affinity:2}],
        wageSolidarity:[{trust:3,affinity:2},{trust:4,affinity:2}],
        wageDistance:[{trust:-2,resentment:3},{trust:-2,resentment:3}],
        stayedClose:[{trust:2,affinity:1},{trust:2,affinity:1}],
        driftedApart:[{trust:-2,resentment:2},{trust:-1,resentment:2}]
    };
    S.biographicalEvent=function(c,day,kind,phase="response"){
        if(!c || !S.present(c.subject) || !S.present(c.ally)
            || !S.pairEligible(c.subject,c.ally,{requireSharedPlace:true})
            || !kinds[kind] || !setup.EventLedger.has(c.record.id))return null;
        const prior=S.biographicalRecord(c.record.id);
        const actual=phase==="followup"?S.biographicalPreviousContext(c.record,prior)
            :S.biographicalContext(c.record,day);
        if(!actual || c.record.id!==actual.record.id || c.domain!==actual.domain
            || c.subject.id!==actual.subject.id || c.ally.id!==actual.ally.id)return null;
        const ageRestricted=c.domain==="recovery"||c.domain==="work";
        if(ageRestricted && (c.subject.age<18 || c.ally.age<18))return null;
        const id=`${c.record.id}:bio039:${phase}`;
        if(setup.EventLedger.has(id))return null;
        if(phase==="response"){
            if(prior || kind!==S.biographicalKind(c) || day<=c.record.day
                || day-c.record.day>17)return null;
        }else if(phase==="followup"){
            if(!prior || !["stayedClose","driftedApart"].includes(kind)
                || prior.truth?.subjectId!==c.subject.id || prior.truth?.allyId!==c.ally.id
                || day-prior.day<4 || day-prior.day>15)return null;
        }else return null;
        // All transfers are between the REAL owner and recipient. The sick
        // person or newcomer receives one ration; no phantom food is created.
        const give=phase==="response"&&["illnessProvision","arrivalParcel"].includes(kind);
        if(give && (setup.NPCEconomy.stock(c.ally,"food")<2
            || setup.NPCEconomy.stock(c.subject,"food")>=setup.NPCEconomy.MAX_FOOD_STOCK))return null;
        const valence=["lossDistance","wageDistance","driftedApart"].includes(kind)?-1:1;
        const effects=kinds[kind],rec=S.record({id,source:"socialFabric021",
            family:"residentRelations",type:"biographicalEncounter",
            threadId:c.record.id,actorIds:[c.subject.id,c.ally.id],
            witnessIds:[c.subject.id,c.ally.id],knownTo:[],locationId:c.subject.homeLocation,
            truth:{originId:c.record.id,originType:c.record.type,
                domain:c.domain,subjectId:c.subject.id,allyId:c.ally.id,
                previousId:phase==="followup"?prior.id:null,
                kind,phase,amount:give?1:0,day},
            impacts:[...S.linkImpacts(c.subject,c.ally,...effects),
                ...[c.subject,c.ally].map(p=>({type:"npcMemory",personId:p.id,
                    memory:{type:`bio039:${kind}`,valence,weight:phase==="response"?5:3,
                        tags:[c.domain,"relationships","biography"]}}))],
            npcFacts:[{personId:c.subject.id,tag:`bio039:${kind}`,targetId:c.ally.id},
                {personId:c.ally.id,tag:`bio039:${kind}:witness`,targetId:c.subject.id}]});
        if(!rec)return null;
        if(Number(c.subject.age)<18||Number(c.ally.age)<18)
            S.link(c.subject,c.ally,...effects); // EventLedger's npcLink subscriber is adult/adult only.
        if(give){setup.NPCEconomy.changeStock(c.ally,"food",-1);
            setup.NPCEconomy.changeStock(c.subject,"food",1);}
        return rec;
    };
    S.advanceBiographicalCrossings=function(day=S.day()){
        let events=0,followups=0;
        for(const origin of S.biographicalSources(day)){
            const previous=S.biographicalRecord(origin.id);
            if(!previous && events<1 && day-origin.day<=17){
                if(S.biographicalRoll(`${origin.id}:attempt:${day}`)>.12)continue;
                const context=S.biographicalContext(origin,day),kind=S.biographicalKind(context);
                if(context&&kind&&S.biographicalEvent(context,day,kind))events++;
            }else if(previous && followups<1 && !S.biographicalRecord(origin.id,"followup")
                && day-previous.day>=4 && day-previous.day<=15){
                if(S.biographicalRoll(`${origin.id}:followup:${day}`)>.18)continue;
                const context=S.biographicalPreviousContext(origin,previous);
                if(!context)continue;
                const link=setup.NPC.getLink(context.subject,context.ally.id);
                const kind=Number(link?.resentment||0)>=25 || Number(link?.trust||0)<-12
                    ? "driftedApart":"stayedClose";
                if(S.biographicalEvent(context,day,kind,"followup"))followups++;
            }
            if(events>=1 && followups>=1)break;
        }
        return events+followups;
    };
    S.advanceMaterialSocial=function(day){
        const previous=priorAdvance(day)||0;
        return previous+S.advanceBiographicalCrossings(day);
    };
    S.biographicalAccount=function(person){
        if(!S.present(person))return null;
        const here=Number(setup.WorldState.locationId());
        if(here!==Number(person.homeLocation)&&here!==Number(person.workLocation)
            &&!setup.NPC.presentAt(here,{includePrivate:false}).some(p=>p.id===person.id))return null;
        const now=S.day();
        return S.biographicalSources(now).flatMap(origin=>[
            S.biographicalRecord(origin.id),S.biographicalRecord(origin.id,"followup")].filter(Boolean))
            .filter(rec=>rec.actorIds?.includes(person.id) && now-Number(rec.day)<=35
                && !S.biographicalHeard(rec,person.id)
                && S.present(S.person(rec.truth?.subjectId))&&S.present(S.person(rec.truth?.allyId)))
            .sort((a,b)=>Number(a.day)-Number(b.day)||a.id.localeCompare(b.id))[0]||null;
    };
    S.actionGroups=function(person){
        const groups=priorGroups(person),rec=S.biographicalAccount(person);
        if(rec){const action={id:`social021:biographyTalk:${rec.id}`,
            labelKey:"social021.bio039.ask",cssClass:"is-discussion"};
            if(groups.length)groups[0].actions.push(action);
            else groups.push({headingKey:"conversation.category.discussion",actions:[action]});}
        return groups;
    };
    S.act=function(person,actionId){
        const matched=/^social021:biographyTalk:(.+)$/.exec(String(actionId||""));
        if(!matched)return priorAct(person,actionId);
        const rec=S.biographicalAccount(person);
        if(!rec || rec.id!==matched[1])return {text:setup.t("social021.unavailable"),chronicle:false};
        const role=rec.truth.subjectId===person.id?"subject":"ally";
        const other=S.person(role==="subject"?rec.truth.allyId:rec.truth.subjectId);
        if(!S.present(other))return {text:setup.t("social021.unavailable"),chronicle:false};
        const meta={id:rec.id,speaker:person.id,other:other.id,day:S.day(),observed:false};
        return {text:setup.t(`social021.bio039.${rec.truth.kind}.${role}`,
                {other:`${other.firstName} ${other.lastName}`}),chronicle:false,_bio039:meta};
    };
    S.observeDisplayed=function(result,text,person){
        const meta=result?._bio039;
        if(!meta)return priorObserve(result,text,person);
        if(!S.wasRenderedTo({result,visibleText:text,renderedPerson:person,
            meta,speakerId:meta.speaker})||S.day()!==meta.day)return false;
        const rec=setup.EventLedger.findRecord(meta.id),speaker=S.person(meta.speaker);
        if(!rec||rec.type!=="biographicalEncounter"||!S.present(speaker)
            ||!S.present(S.person(meta.other))||!rec.actorIds?.includes(meta.speaker)
            ||!rec.actorIds?.includes(meta.other)
            ||S.biographicalAccount(speaker)?.id!==rec.id)return false;
        if(!S.publishSpoken({eventId:rec.id,perception:{sourceId:speaker.id,
            firsthand:true,level:1,key:`social021.bio039.${rec.truth.kind}`},
            namedIds:[meta.other]}))return false;
        const receipt=S.record({id:`${rec.id}:heard:${speaker.id}`,
            source:"socialFabric021",family:"residentRelations",type:"biographicalAccountHeard",
            threadId:rec.threadId,actorIds:[speaker.id],witnessIds:[speaker.id],
            knownTo:["player"],locationId:rec.locationId,
            truth:{eventId:rec.id,speakerId:speaker.id}});
        if(!receipt)return false;
        meta.observed=true;
        return true;
    };
    const lines={
        en:{
            ask:"Ask about what has changed in their life",
            lossCompany:["'When the Burners took one of mine, {other} kept me company. It doesn't bring anyone back. But the evenings are shorter.'",
                "'The Burners took someone close to {other}. I'd sit with {other}, evenings mostly. We didn't talk much. There was no need.'"],
            lossDistance:["'Since the Burners took one of mine, I don't see {other} any more. Things were already grinding between us. I don't have the strength for it now.'",
                "'The Burners took someone close to {other}. I didn't know what to say, so I said nothing. We've avoided each other since.'"],
            illnessProvision:["'When I was ill, {other} brought me a ration. It didn't put me back on my feet overnight, but I had something hot.'",
                "'While {other} was ill, I brought them a ration. A ration doesn't cure anything. But it stops you sinking further.'"],
            illnessVisit:["'When I was ill, {other} would drop by to see how I was. Not for long. But every day.'",
                "'While {other} was ill, I'd drop in to ask how things were. I had nothing else to offer, no remedy, no promises.'"],
            arrivalParcel:["'My first night here, {other} handed me a ration. I didn't know a soul. You don't forget that.'",
                "'In {other}'s first days here, I shared a ration. Not much. But when you've just arrived, a ration is a kind of hello.'"],
            arrivalWelcome:["'When I first arrived, {other} spoke to me instead of looking away.'",
                "'I made conversation with {other} in those first days. Newcomers here get looked at a lot and talked to very little.'"],
            recoveryVisit:["'During my withdrawal, on the worst days, {other} came by to see if I was holding up. It's no cure, but it helps you hang on.'",
                "'During {other}'s withdrawal, I'd drop by. I listened. Beyond that I couldn't do anything, and {other} knew it.'"],
            wageSolidarity:["'When they docked my pay, {other} sat through my whole rant without a word. The tokens never came back, though.'",
                "'When they docked {other}'s pay, I listened. Not much else I could do. Listening doesn't fill a purse.'"],
            wageDistance:["'They docked part of my pay. Since then, I avoid {other}. Things weren't great between us to begin with; that didn't help.'",
                "'{other} had pay trouble at work. We weren't talking much to begin with; since then, not at all.'"],
            stayedClose:["'{other} and I still see each other. Not everything's settled between us, but we haven't turned our backs.'",
                "'After that day, {other} and I kept seeing each other. It didn't fix everything, but it's something.'"],
            driftedApart:["'{other} and I hardly see each other now. The old disagreements are still there; we just don't talk about them.'",
                "'{other} and I talk less and less. There are still scores to settle, and neither of us will make the first move.'"]},
        fr:{
            ask:"Lui demander ce qui a changé dans sa vie",
            lossCompany:["« Quand les Brûleurs ont emmené un des miens, {other} m'a tenu compagnie. Ça ne ramène personne. Mais les soirées sont moins longues. »",
                "« Les Brûleurs ont emmené un proche de {other}. Je m'asseyais avec {other}, le soir surtout. On ne parlait pas beaucoup. Il n'y avait pas besoin. »"],
            lossDistance:["« Depuis que les Brûleurs ont emmené un des miens, je ne vois plus {other}. Ça grinçait déjà entre nous. Je n'ai plus la force pour ça. »",
                "« Les Brûleurs ont emmené un proche de {other}. Je n'ai pas su quoi dire, alors je n'ai rien dit. Depuis, on s'évite. »"],
            illnessProvision:["« Quand j'étais malade, {other} m'a apporté une ration. Ça n'a pas suffi à me remettre sur pied d'un coup, mais j'ai mangé chaud. »",
                "« Pendant la maladie de {other}, je lui ai apporté une ration. Ça ne guérit rien, une ration. Mais ça évite de tomber plus bas. »"],
            illnessVisit:["« Quand j'étais malade, {other} passait voir comment j'allais. Pas longtemps. Mais tous les jours. »",
                "« Pendant la maladie de {other}, je passais prendre des nouvelles. Je n'avais rien d'autre à offrir, ni remède ni promesse. »"],
            arrivalParcel:["« Mon premier soir ici, {other} m'a tendu une ration. Je ne connaissais personne. Ça, on ne l'oublie pas. »",
                "« Les premiers jours de {other} ici, j'ai partagé une ration. Pas grand-chose. Mais quand on arrive, une ration, c'est un peu un bonjour. »"],
            arrivalWelcome:["« À mon arrivée, {other} m'a adressé la parole au lieu de détourner les yeux. »",
                "« J'ai fait la conversation à {other}, les premiers jours. Les nouveaux, ici, on les regarde beaucoup et on leur parle peu. »"],
            recoveryVisit:["« Pendant mon sevrage, les pires jours, {other} passait voir si je tenais le coup. Ça ne remplace pas un remède, mais ça aide à tenir. »",
                "« Pendant le sevrage de {other}, je passais. J'écoutais. Pour le reste, je ne pouvais rien faire, et {other} le savait. »"],
            wageSolidarity:["« Quand on m'a retenu une partie de ma paie, {other} a écouté toute ma colère sans rien dire. Les jetons, eux, ne sont jamais revenus. »",
                "« Quand on a retenu une partie de la paie de {other}, j'ai écouté. Je ne pouvais pas faire grand-chose d'autre. Écouter, ça ne remplit pas une bourse. »"],
            wageDistance:["« On m'a retenu une partie de ma paie. Depuis, j'évite {other}. Entre nous, ça n'allait déjà pas fort, ça n'a rien arrangé. »",
                "« {other} a eu des ennuis de paie au travail. On ne se parlait déjà pas beaucoup ; depuis, plus du tout. »"],
            stayedClose:["« {other} et moi, on se voit toujours. Tout n'est pas réglé entre nous, mais on ne s'est pas tourné le dos. »",
                "« Après ce jour-là, {other} et moi, on a continué à se voir. Ça n'a pas tout arrangé, mais c'est déjà ça. »"],
            driftedApart:["« {other} et moi, on ne se voit plus guère. Les vieux désaccords sont toujours là, on n'en parle plus, c'est tout. »",
                "« Avec {other}, on se parle de moins en moins. Il reste des comptes à régler, et personne ne fait le premier pas. »"]},
        es:{
            ask:"Preguntar qué ha cambiado en su vida",
            lossCompany:["«Cuando los Quemadores se llevaron a uno de los míos, {other} me hizo compañía. Eso no devuelve a nadie. Pero las noches se hacen menos largas».",
                "«Los Quemadores se llevaron a alguien cercano a {other}. Me sentaba con {other}, sobre todo por las noches. No hablábamos mucho. No hacía falta»."],
            lossDistance:["«Desde que los Quemadores se llevaron a uno de los míos, ya no veo a {other}. Ya chirriaba entre nosotros. Ahora no tengo fuerzas para eso».",
                "«Los Quemadores se llevaron a alguien cercano a {other}. No supe qué decir, así que no dije nada. Desde entonces nos evitamos»."],
            illnessProvision:["«Durante mi enfermedad, {other} me trajo una ración. No me puso en pie de un día para otro, pero comí caliente».",
                "«Durante la enfermedad de {other}, le llevé una ración. Una ración no cura nada. Pero evita que uno se hunda más»."],
            illnessVisit:["«Durante mi enfermedad, {other} pasaba a ver cómo estaba. Poco rato. Pero todos los días».",
                "«Durante la enfermedad de {other}, pasaba a preguntar cómo estaba. No tenía nada más que ofrecer, ni remedios ni promesas»."],
            arrivalParcel:["«Mi primera noche aquí, {other} me dio una ración. No conocía a nadie. Eso no se olvida».",
                "«En los primeros días de {other} aquí, compartí una ración. No era gran cosa. Pero cuando uno acaba de llegar, una ración es una forma de decir hola»."],
            arrivalWelcome:["«Cuando llegué, {other} me habló en vez de mirar hacia otro lado». ",
                "«Le di conversación a {other} los primeros días. Aquí a los recién llegados se les mira mucho y se les habla poco»."],
            recoveryVisit:["«Durante mi abstinencia, en los peores días, {other} venía a ver si aguantaba. No es una cura, pero ayuda a resistir».",
                "«Durante la abstinencia de {other}, pasaba a verle. Escuchaba. Para lo demás no podía hacer nada, y {other} lo sabía»."],
            wageSolidarity:["«Cuando me descontaron parte del sueldo, {other} aguantó todo mi enfado sin decir nada. Las fichas, eso sí, no volvieron».",
                "«Cuando le descontaron parte del sueldo a {other}, escuché. No podía hacer mucho más. Escuchar no llena el bolsillo»."],
            wageDistance:["«Me descontaron parte del sueldo. Desde entonces evito a {other}. Ya no nos llevábamos bien, y eso no ayudó».",
                "«{other} tuvo problemas con su sueldo en el trabajo. Ya no hablábamos mucho; desde entonces, nada»."],
            stayedClose:["«{other} y yo seguimos viéndonos. No todo está arreglado entre nosotros, pero no nos hemos dado la espalda».",
                "«Después de aquel día, {other} y yo seguimos viéndonos. No lo arregló todo, pero algo es algo»."],
            driftedApart:["«{other} y yo apenas nos vemos ya. Los viejos desacuerdos siguen ahí; simplemente no hablamos de ellos».",
                "«Con {other} hablamos cada vez menos. Quedan cuentas pendientes y nadie da el primer paso»."]},
        hu:{
            ask:"Megkérdezni, mi változott az életében",
            lossCompany:["„Amikor az Égetők elvitték az egyik hozzátartozómat, {other} mellettem volt. Ettől senki sem jön vissza. De az esték rövidebbek.”",
                "„Az Égetők elvitték {other} egyik közeli hozzátartozóját. Esténként többnyire együtt ültünk, {other} és én. Nem sokat beszéltünk. Nem is kellett.”"],
            lossDistance:["„Mióta az Égetők elvitték az egyik hozzátartozómat, nem találkozom {other} személlyel. Már előtte is döcögött köztünk. Most nincs erőm hozzá.”",
                "„Az Égetők elvitték {other} egyik szerettét. Nem tudtam, mit mondjak, hát nem mondtam semmit. Azóta kerüljük egymást.”"],
            illnessProvision:["„Amikor beteg voltam, {other} hozott nekem egy adagot. Nem lettem tőle egyik napról a másikra jobban, de legalább meleget ettem.”",
                "„{other} betegsége alatt vittem neki egy adagot. Egy adag nem gyógyít meg senkit. De legalább nem süllyed lejjebb az ember.”"],
            illnessVisit:["„Amikor beteg voltam, {other} benézett, hogy vagyok. Nem sokáig. De minden nap.”",
                "„{other} betegsége alatt be-benéztem hozzá. Mást nem tudtam adni, se gyógyszert, se ígéretet.”"],
            arrivalParcel:["„Az első estémen {other} a kezembe nyomott egy adagot. Senkit sem ismertem. Ezt nem felejti el az ember.”",
                "„{other} első napjaiban megosztottam vele egy adagot. Nem nagy dolog. De aki most érkezett, annak egy adag olyan, mint egy köszönés.”"],
            arrivalWelcome:["„Amikor megérkeztem, {other} megszólított, nem fordította el a tekintetét.”",
                "„Az első napokban szóba elegyedtem {other} személlyel. Az újakat itt sokan megnézik, de kevesen szólnak hozzájuk.”"],
            recoveryVisit:["„Az elvonásom legrosszabb napjain {other} benézett, hogy bírom-e még. Nem gyógyszer, de segít kitartani.”",
                "„{other} elvonása alatt be-benéztem. Meghallgattam. Mást nem tehettem, és ezt {other} is tudta.”"],
            wageSolidarity:["„Amikor levontak a béremből, {other} szó nélkül végighallgatta a dühöngésemet. A zsetonok persze nem kerültek elő.”",
                "„Amikor {other} béréből levontak, meghallgattam. Mást nem nagyon tehettem. A meghallgatás nem tölti meg az erszényt.”"],
            wageDistance:["„Levontak a béremből. Azóta kerülöm {other} társaságát. Már előtte sem volt jó a viszonyunk, és ez nem segített.”",
                "„{other} bérével gond volt a munkahelyen. Már addig sem beszéltünk sokat, azóta egyáltalán nem.”"],
            stayedClose:["„{other} és én még mindig találkozunk. Nincs minden elrendezve köztünk, de nem fordítottunk hátat egymásnak.”",
                "„Azután a nap után {other} és én tovább találkoztunk. Nem oldott meg mindent, de valami.”"],
            driftedApart:["„{other} és én alig találkozunk már. A régi nézeteltérések megvannak, csak nem beszélünk róluk.”",
                "„{other} és én egyre kevesebbet beszélünk. Maradtak elintézetlen dolgok, és egyikünk sem lép elsőként.”"]}
    };
    for(const [language,group] of Object.entries(lines)){
        setup.translations[language]["social021.bio039.ask"]=group.ask;
        for(const [kind,texts] of Object.entries(group)){
            if(kind==="ask")continue;
            setup.translations[language][`social021.bio039.${kind}.subject`]=texts[0].trim();
            setup.translations[language][`social021.bio039.${kind}.ally`]=texts[1].trim();
        }
    }
})();
