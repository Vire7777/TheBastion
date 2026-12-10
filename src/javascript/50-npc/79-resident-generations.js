"use strict";
/* v061: residents share one social fabric, regardless of generation.
 * Family, established cross-age friendships and conflicts influence how REAL
 * incidents are remembered. EventLedger remains the sole factual/knowledge
 * database; SocialFabric remains the sole relationship mutator.
 * All cross-age interactions are strictly non-romantic and non-sexual.
 * World reactions never become player knowledge until rendered testimony. */
setup.ResidentGenerations=setup.ResidentGenerations||{};
(()=>{
    const G=setup.ResidentGenerations;
    const S=setup.SocialFabric;
    const E=setup.EventLedger;
    const R=setup.ResidentStories;
    G.VERSION=1;
    G.LIMIT=90;
    G.FACT_TYPES=new Set([
        "blame","exclude","misplacedObject","sharedWork","welcome","returnedHelp",
        "worsened","reconcile","resisted","foundObject","companionTaken",
        "privateLifeMoment","materialSocialEncounter","biographicalEncounter",
        "adultBondAfterSelection","adultBondAfterDistance"
    ]);
    G.isYoung=p=>Boolean(p && Number(p.age)>=6 && Number(p.age)<18);
    G.isAdult=p=>Boolean(p && Number(p.age)>=18);
    G.mixed=(a,b)=>Boolean(a && b && a.id!==b.id &&
        ((G.isYoung(a)&&G.isAdult(b))||(G.isAdult(a)&&G.isYoung(b))));
    G.unit=key=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:generations061:${key}`);
    G.state=()=>{
        const state=S.stream("residentGenerations061",{version:1,lastDay:0,processedDay:0,pending:[],threads:[],lastPairs:{},heard:{}});
        if(!Array.isArray(state.pending))state.pending=[];
        if(!Array.isArray(state.threads))state.threads=[];
        for(const key of ["lastPairs","heard"])if(!state[key]||Array.isArray(state[key])||typeof state[key]!=="object")state[key]={};
        state.version=1;return state;
    };
    G.kin=(a,b)=>Boolean(a && b && (setup.NPC.areCloseFamily(a,b)
        || (a.familyId&&a.familyId===b.familyId&&a.householdId===b.householdId)));
    G.bond=(a,b)=>setup.NPC.getLink(a,b.id)||setup.NPC.getLink(b,a.id);
    G.role=(a,b)=>{
        const roles=[...(setup.NPC.getLink(a,b.id)?.roles||[]),...(setup.NPC.getLink(b,a.id)?.roles||[])];
        if(roles.includes("parent")||roles.includes("child")||G.kin(a,b))return "family";
        if(roles.some(r=>["friend","bestFriend","guardian","ward","mentor"].includes(r)))return "friend";
        if(roles.some(r=>["rival","enemy"].includes(r)))return "conflict";
        return "neighbour";
    };
    // Not all relatives automatically know. They must have a real household
    // contact, or both people must be present in the same district.
    G.contact=(a,b)=>Boolean(S.present(a)&&S.present(b)
        && (a.state?.currentLocation!=null&&b.state?.currentLocation!=null
            && Number(a.state.currentLocation)===Number(b.state.currentLocation)
            && Number(a.state.currentLocation)>0));
    G.relationshipCandidates=function(actor){
        if(!S.present(actor))return [];
        const links=actor.socialLinks||[];
        const ids=new Set(links.map(link=>link.targetId));
        const family=setup.NPCState.population().filter(p=>p&&p.id!==actor.id
            && G.mixed(actor,p)&&G.kin(actor,p));
        for(const p of family)ids.add(p.id);
        return [...ids].map(id=>S.person(id)).filter(p=>p&&G.mixed(actor,p)&&S.present(p))
            .filter(p=>G.kin(actor,p)||G.bond(actor,p))
            .sort((a,b)=>{
                const score=p=>G.kin(actor,p)?100:
                    Number(G.bond(actor,p)?.trust||0)+Number(G.bond(actor,p)?.affinity||0)*.5;
                return score(b)-score(a)||a.id.localeCompare(b.id);
            }).slice(0,8);
    };
    // Legacy NPCLife applies ledger npcLink effects only to adult/adult pairs.
    // Cross-generation effects use the SAME SocialFabric link graph, and
    // are applied here exactly once after the new ledger record is emitted.
    G.applyMixedLinkEffects=function(record){
        if(!record)return false;
        let changed=false;
        for(const effect of record.impacts||[]){
            if(effect.type!=="npcLink")continue;
            const from=S.person(effect.personId),to=S.person(effect.targetId);
            if(G.mixed(from,to)&&S.link(from,to,effect.changes,{}))changed=true;
        }
        return changed;
    };
    G.seedBonds=function(population){
        // Pre-existing mixed-age contact, not random cross-city intimacy.
        // Adult romantic casting still runs its own adult-only path.
        let made=0;
        const adults=population.filter(p=>G.isAdult(p));
        for(const young of population.filter(G.isYoung).sort((a,b)=>a.id.localeCompare(b.id))){
            if(G.unit(`seed:${young.id}`)>=.48)continue;
            const nearby=adults.filter(p=>!G.kin(young,p)
                && ((Number(young.homeLocation)>0&&young.homeLocation===p.homeLocation)
                    ||(Number(young.workLocation)>0&&young.workLocation===p.workLocation)))
                .sort((a,b)=>a.id.localeCompare(b.id));
            if(!nearby.length)continue;
            const adult=nearby[Math.floor(G.unit(`seed-partner:${young.id}`)*nearby.length)];
            if(G.bond(young,adult))continue;
            const harsh=G.unit(`seed-tone:${young.id}`)<.19;
            setup.NPC.addMutualRole(young,adult,harsh?"rival":"friend",harsh?"rival":"friend",
                harsh?{trust:-8,affinity:-14,resentment:16,fear:12}:{trust:26,affinity:29,respect:18},
                harsh?{trust:-12,affinity:-10,resentment:15}:{trust:22,affinity:20,respect:25});
            made++;
        }
        return made;
    };
    G.track=function(rec){
        if(!rec||!G.FACT_TYPES.has(rec.type)||!rec.actorIds?.length)return;
        if(rec.source!=="youth209"&&rec.source!=="socialFabric021")return;
        // Private adult romance cannot become a cross-age subject.
        if(rec.truth?.kind==="romance"||rec.truth?.romance===true)return;
        const actors=rec.actorIds.map(id=>S.person(id)).filter(p=>p&&S.present(p));
        if(!actors.length)return;
        if(!actors.some(p=>G.relationshipCandidates(p).length))return;
        const st=G.state();
        if(st.pending.some(e=>e.id===rec.id)||st.threads.some(t=>t.originId===rec.id))return;
        st.pending.push({id:rec.id,createdDay:S.day()});
        if(st.pending.length>G.LIMIT)st.pending.splice(0,st.pending.length-G.LIMIT);
    };
    G.originKind=rec=>S.socialThreadKey(rec)?.split(":")[0]||"intergen";
    G.emotion=(origin,relative,actor)=>{
        const role=G.role(relative,actor);
        const hostile=G.bond(relative,actor);
        const negative=new Set(["blame","exclude","worsened","misplacedObject","companionTaken","adultBondAfterSelection"]);
        const hurt=negative.has(origin.type);
        if(role==="conflict")return hurt?"uneasy":"resentful";
        if(role==="family")return hurt?"worried":"protective";
        return hurt?"concerned":"supportive";
    };
    G.createFamilyEcho=function(origin,day){
        if(!origin||day<=Number(origin.day||0))return null;
        const actors=origin.actorIds.map(id=>S.person(id)).filter(p=>p&&S.present(p));
        const choices=[];
        for(const actor of actors)for(const relative of G.relationshipCandidates(actor)){
            if(!G.contact(actor,relative))continue;
            // No resident should become the voice for dozens of small echoes.
            // This limit controls NEW echoes only; followed chapters remain.
            if(G.state().threads.filter(t=>t.speakerId===relative.id
                && day-Number(t.createdDay||day)<30).length>=3)continue;
            const key=`${origin.id}:${relative.id}`;
            if(E.has(`generations061:${key}:first`))continue;
            // Do not flood the same relationship with independent echoes.
            if(G.state().threads.some(t => t.actorId === actor.id && t.speakerId === relative.id
                && day - Number(t.createdDay || day) < 35))continue;
            const kin=G.kin(actor,relative);
            const weight=kin?4:Math.max(1,1+Number(G.bond(relative,actor)?.trust||0)/40);
            choices.push({actor,relative,weight,key});
        }
        if(!choices.length)return null;
        // One participant response per real event, not a global family broadcast.
        const chosen=S.weightedPick(choices,c=>c.weight,G.unit(`relative:${origin.id}`));
        const {actor,relative,key}=chosen;
        const kind=G.emotion(origin,relative,actor);
        // Each witness's reaction has a different identity from the source
        // incident. Their linkage is preserved explicitly in truth.originId
        // and truth.originKind, not by hijacking its player-followed key.
        const threadId=`generations061:${origin.id}:${relative.id}`;
        const originKind=G.originKind(origin);
        const id=`generations061:${key}:first`;
        const relation=kind==="resentful"?{trust:-2,resentment:3}
            :kind==="uneasy"?{trust:-1,fear:2}
            :{trust:2,affinity:1};
        const rec=E.emit({id,source:"residentGenerations061",family:"residentSocial",
            type:"intergenerationalEcho",threadId,actorIds:[relative.id,actor.id],
            witnessIds:[relative.id],knownTo:[],locationId:Number(relative.state?.currentLocation)||Number(relative.homeLocation)||0,
            truth:{phase:"first",originId:origin.id,originKind,originType:origin.type,originSource:origin.source,
                otherId:actor.id,speakerId:relative.id,role:G.role(relative,actor),kind},
            impacts:[{type:"npcLink",personId:relative.id,targetId:actor.id,changes:relation},
                {type:"npcMemory",personId:relative.id,memory:{type:`generations061:${kind}`,
                    valence:["resentful","uneasy"].includes(kind)?-1:1,weight:4,tags:["family","social"]}}]});
        if(!rec)return null;
        G.applyMixedLinkEffects(rec);
        // Hearing an incident is not player knowledge. The relative learned
        // it through this actual household/shared-place contact only.
        E.teach(origin.id,`npc:${relative.id}`,{sourceId:actor.id,firsthand:false,
            reliability:"familyOrNeighbourAccount"});
        G.state().threads.push({id:threadId,originId:origin.id,firstId:id,
            secondId:`generations061:${key}:later`,actorId:actor.id,speakerId:relative.id,
            kind,createdDay:day,dueDay:day+4+Math.floor(G.unit(`follow:${key}`)*7),
            originKind,originType:origin.type});
        return rec;
    };
    G.later=function(t,day){
        if(day<Number(t.dueDay)||E.has(t.secondId))return null;
        const speaker=S.person(t.speakerId),other=S.person(t.actorId);
        if(!S.present(speaker)||!S.present(other))return null;
        // The relationship persists, but a later account requires renewed
        // co-presence or a genuine shared household.
        if(!G.contact(speaker,other))return null;
        // A supportive/protective opening cannot conclude with unexplained
        // bitterness. Unease may resolve or persist, but a kind act remains kind.
        const positive = t.kind === "supportive" || t.kind === "protective";
        const calm = positive || G.unit(`late-tone:${t.secondId}`) < .61;
        const kind = calm ? "reconsidered" : "unresolved";
        const rec=E.emit({id:t.secondId,source:"residentGenerations061",family:"residentSocial",
            type:"intergenerationalEcho",threadId:t.id,actorIds:[speaker.id,other.id],
            witnessIds:[speaker.id],knownTo:[],locationId:Number(speaker.state?.currentLocation)||0,
            truth:{phase:"later",originId:t.originId,originKind:t.originKind,
                originType:t.originType||E.findRecord(t.originId)?.type||null,
                speakerId:speaker.id,otherId:other.id,kind,previous:t.kind},
            impacts:[{type:"npcLink",personId:speaker.id,targetId:other.id,
                changes:calm?{trust:2,resentment:-2}:{trust:-1,resentment:2}}]});
        if(rec)G.applyMixedLinkEffects(rec);
        return rec;
    };
    G.mixedEncounters=function(day){
        // Sparse autonomous non-sexual contact (help, solidarity, humiliations,
        // unfair chores), grounded in real social links and schedules.
        if(G.unit(`encounter-day:${day}`)>=.24)return null;
        const candidate=[];
        for(const young of setup.NPCState.population().filter(G.isYoung)){
            if(!S.present(young))continue;
            for(const adult of G.relationshipCandidates(young)){
                if(!G.contact(young,adult))continue;
                const pair=S.pairId(young.id,adult.id);
                if(!S.pairReady(G.state().lastPairs,pair,day,19))continue;
                candidate.push({young,adult,pair});
            }
        }
        if(!candidate.length)return null;
        const item=candidate[Math.floor(G.unit(`encounter-person:${day}`)*candidate.length)];
        const harsh=G.unit(`encounter-tone:${day}:${item.pair}`)<
            .18+Math.max(0,Number(G.bond(item.young,item.adult)?.resentment||0))/300;
        const tone=harsh?(G.unit(`encounter-kind:${day}`)<.5?"unfairDemand":"humiliation")
            :(G.unit(`encounter-kind:${day}`)<.5?"sharedHelp":"stoodUpFor");
        const id=`generations061:meeting:${day}:${item.pair}`;
        const rec=E.emit({id:`${id}:first`,source:"residentGenerations061",family:"residentSocial",
            type:"intergenerationalEncounter",threadId:id,actorIds:[item.young.id,item.adult.id],
            witnessIds:[item.young.id,item.adult.id],knownTo:[],
            locationId:Number(item.young.state?.currentLocation)||0,
            truth:{phase:"first",speakerId:item.young.id,otherId:item.adult.id,
                role:G.role(item.young,item.adult),kind:tone,originKind:"intergen"},
            impacts:[{type:"npcLink",personId:item.young.id,targetId:item.adult.id,
                changes:harsh?{trust:-5,fear:3,resentment:5}:{trust:4,affinity:3}},
                {type:"npcLink",personId:item.adult.id,targetId:item.young.id,
                changes:harsh?{trust:-3,resentment:3}:{trust:3,respect:2}}]});
        if(!rec)return null;
        G.applyMixedLinkEffects(rec);
        G.state().lastPairs[item.pair]=day;
        G.state().threads.push({id,firstId:rec.id,secondId:`${id}:later`,
            speakerId:item.young.id,actorId:item.adult.id,kind:tone,originId:rec.id,
            originKind:"intergen",createdDay:day,dueDay:day+5});
        return rec;
    };
    G.advance=function(day=S.day()){
        const st=G.state();
        if(Number(st.processedDay)>=day)return 0;
        st.processedDay=day;
        let made=0;
        for(const thread of st.threads){
            if(E.has(thread.secondId)||day<thread.dueDay)continue;
            if(G.later(thread,day))made++;
            if(made>=2)break;
        }
        // Keep unfinished cases and all player-followed cases, prune routine
        // concluded scheduler rows without touching EventLedger archives.
        const followed=S.followedSocialThreads();
        st.threads=st.threads.filter(t=>
            (!E.has(t.secondId)||day-t.dueDay<45||followed.has(`intergen:${t.id}`))
            && (day-t.createdDay<320||followed.has(`intergen:${t.id}`)));
        // The number of player-followed cases is not artificially capped;
        // only old, unobserved scheduler cases are trimmed.
        const pinned=st.threads.filter(t=>followed.has(`intergen:${t.id}`));
        const incidental=st.threads.filter(t=>!followed.has(`intergen:${t.id}`));
        st.threads=[...incidental.slice(-G.LIMIT),...pinned];
        for(let i=0;i<st.pending.length;i++){
            const item=st.pending[i],original=E.findRecord(item.id);
            if(!original||day-item.createdDay>35){st.pending.splice(i--,1);continue;}
            if(day<=item.createdDay)continue;
            if(G.createFamilyEcho(original,day)){
                made++;st.pending.splice(i--,1);if(made>=3)break;
            }
        }
        if(G.mixedEncounters(day))made++;
        for(const [pair,last]of Object.entries(st.lastPairs))if(day-Number(last)>60)delete st.lastPairs[pair];
        return made;
    };
    // The two generations use the SAME ResidentStories menu, weight and
    // rendered-knowledge contract. The module adds only a content policy.
    G.eligibleRecords=function(person){
        if(!R.atPerson(person))return [];
        const day=S.day(),st=G.state(),found=[];
        for(const t of st.threads){
            // An affected person does not automatically know what a relative
            // thought or said. Only the actual firsthand speaker may recount
            // this particular reaction. Other accounts require their OWN fact.
            if(t.speakerId!==person.id)continue;
            if(Number(st.heard[`${person.id}:${t.id}`]||0)===day)continue;
            const known=S.followedSocialThreads();
            const opening=E.findRecord(t.firstId);
            const continuation=E.findRecord(t.secondId);
            // Never tell a sequel as a first encounter when the opening was
            // trimmed from the live ledger. If the opening really was heard,
            // its archived knowledge still authorises a later recollection.
            if (!opening && !E.knows(t.firstId,"player")) continue;
            const records=S.orderedStoryRecords([opening,continuation]
                .filter(r=>r&&r.truth?.speakerId===person.id
                    &&r.witnessIds?.includes(person.id)));
            const next=S.nextStoryChapter(records,person.id,()=>false);
            if(!next||E.knows(next.id,"player"))continue;
            const kind=S.socialThreadKey(next)?.split(":")[0]||"intergen";
            const threadId=next.threadId;
            found.push({id:`generations061:ask:${next.id}`,kind,threadId,
                followed:known.has(`${kind}:${threadId}`),record:next,
                run:()=>G.tell(person,next.id)});
        }
        return found;
    };
    G.offer=function(person){
        if(!R.atPerson(person)||!G.eligibleRecords(person).length)return [];
        // Prefer a firsthand chapter of an existing personal storyline when
        // this speaker can actually tell it. Family echoes remain offered as
        // soon as there is no firsthand chapter, and known echoes remain in
        // the one universal 20:8 resident-story follow-up selector.
        if(R.candidates(person,{includeAuthored:true})
            .some(option=>option.kind!=="intergen"))return [];
        return [{headingKey:"conversation.category.discussion",actions:[{
            id:"generations061:ask",labelKey:"generations061.ask",cssClass:"is-discussion"
        }]}];
    };
    G.tell=function(person,requestedId=null){
        if(!R.atPerson(person))return {text:setup.t("generations061.noNews"),chronicle:false};
        const options=G.eligibleRecords(person).filter(o=>!requestedId||o.record.id===requestedId);
        const chosen= S.pickSocialAccount(options,person,"generations")||null;
        if(!chosen)return {text:setup.t("generations061.noNews"),chronicle:false};
        const rec=chosen.record,other=S.person(rec.truth?.otherId===person.id
            ? rec.actorIds.find(id=>id!==person.id) : rec.truth?.otherId)
            ||S.person(rec.actorIds.find(id=>id!==person.id));
        if(!other)return {text:setup.t("generations061.noNews"),chronicle:false};
        const phase=rec.truth?.phase==="later"?"later":"first";
        const kind=String(rec.truth?.kind||"concerned");
        const age=G.isYoung(person)?"young":"adult";
        const originType=rec.truth?.originType||E.findRecord(rec.truth?.originId)?.type;
        const specific=phase==="first"?`generations061.cause.${originType}`:
            `generations061.continuation.${String(rec.truth?.previous||kind)}`;
        const fallback=`generations061.${age}.${phase}.${kind}`;
        const key=Object.prototype.hasOwnProperty.call(setup.translations[setup.getLanguage()]||{},specific)
            ?specific:fallback;
        let text=setup.t(key,{other:`${other.firstName} ${other.lastName}`});
        // FR first-person agreements depend on the speaker, not the person
        // named in the story. Do not change other languages by substring.
        if(setup.getLanguage()==="fr" && person.sex==="female") {
            text=text.replace("m'a humilié devant", "m'a humiliée devant")
                .replace("je n'en suis pas si sûr", "je n'en suis pas si sûre");
        }
        return {text,chronicle:false,_generations061:{recordId:rec.id,personId:person.id,
            otherId:other.id,threadId:rec.threadId,day:S.day(),observed:false}};
    };
    G.resolve=function(person,id){
        if(id!=="generations061:ask")return undefined;
        return G.tell(person);
    };
    G.observeDisplayed=function(result,visibleText,person){
        const m=result?._generations061;
        if(!S.wasRenderedTo({result,visibleText,renderedPerson:person,meta:m,speakerId:m?.personId})
            ||S.day()!==m.day)return false;
        const rec=E.findRecord(m.recordId),p=S.person(m.personId);
        if(!rec||!p||!S.present(p)||!rec.witnessIds?.includes(p.id)
            ||rec.truth?.speakerId!==p.id||rec.threadId!==m.threadId
            ||!G.eligibleRecords(p).some(o=>o.record.id===rec.id))return false;
        if(!S.publishSpoken({eventId:rec.id,perception:{sourceId:p.id,firsthand:true,
            reliability:"personalAccount",key:"generations061.heard"},namedIds:[m.otherId]}))return false;
        G.state().heard[`${p.id}:${rec.threadId}`]=S.day();
        m.observed=true;return true;
    };
    E.subscribe("resident-generations-061",G.track);
    S.registerProducer("residentGenerations061",16,{
        source:"residentGenerations061",getState:()=>G.state(),onDay:day=>G.advance(day),
        acceptParticipants:(a,b)=>G.mixed(a,b),
        rumourPerception:candidate=>({sourceId:candidate.values?.actorId,firsthand:false,
            reliability:"rumoured"})
    });
    R.register({id:"crossGeneration",list:person=>G.eligibleRecords(person)});
    setup.ConversationProviders.register({id:"resident-generations-061",priority:29,
        actionGroups:person=>G.offer(person),resolveAction:(person,id)=>G.resolve(person,id)});
    const COPY={
        en:{ask:"Ask how the people close to them have been getting on",noNews:"There's nothing else to tell right now.",
            worried:"I was worried about {other}. People at home notice when something goes wrong.",protective:"I saw {other} working hard at it. I'm not going to pretend I didn't.",concerned:"What happened to {other} — I still think about it at night.",supportive:"{other} helped someone. You remember that sort of thing.",uneasy:"What happened to {other}… I don't like it. Something doesn't add up.",resentful:"Everyone says {other} had it coming. I'm not so sure.",
            sharedHelp:"{other} and I helped each other finish a job. Nothing special, but I remember it.",stoodUpFor:"{other} stood beside me when people began to shout.",unfairDemand:"{other} landed me with the extra work. Could I have said no? Not really.",humiliation:"{other} made an example of me in front of everyone.",reconsidered:"I talked to {other} again. It's complicated, but we're not where we were.",unresolved:"I saw {other} again. I still haven't made peace with it."},
        fr:{ask:"Lui demander des nouvelles de ses proches",noNews:"Je n'ai rien d'autre à raconter pour le moment.",
            worried:"J’avais peur pour {other}. À la maison, on voit bien quand quelque chose ne va pas.",protective:"J'ai vu {other} se démener. Je ne vais pas faire semblant de n'avoir rien vu.",concerned:"Ce qui est arrivé à {other}, j'y repense encore le soir.",supportive:"{other} a aidé quelqu'un. Ce genre de chose, ça reste.",uneasy:"Ce qui est arrivé à {other}… je n'aime pas ça. Quelque chose ne colle pas.",resentful:"Tout le monde dit que {other} l'a bien cherché. Moi, je n'en suis pas si sûr.",
            sharedHelp:"{other} et moi, on s'est donné un coup de main pour finir le travail. Rien d'extraordinaire, mais je m'en souviens.",stoodUpFor:"{other} a pris ma défense quand les voix sont montées.",unfairDemand:"{other} m'a collé le travail en plus. Je pouvais dire non ? Pas vraiment.",humiliation:"{other} m'a humilié devant tout le monde.",reconsidered:"J'ai reparlé à {other}. C'est compliqué, mais on n'en est plus au même point.",unresolved:"J'ai revu {other}. Je n'ai toujours pas digéré ce qui s'est passé."},
        es:{ask:"Preguntarle por sus allegados",noNews:"No tengo nada más que contar por ahora.",
            worried:"Me preocupé por {other}. En casa se nota cuando algo va mal.",protective:"Vi a {other} dejarse la piel. No voy a fingir que no lo vi.",concerned:"Lo que le pasó a {other} todavía me vuelve a la cabeza por las noches.",supportive:"{other} ayudó a alguien. Esas cosas se recuerdan.",uneasy:"Lo que le pasó a {other}… no me gusta. Algo no encaja.",resentful:"Todos dicen que {other} se lo buscó. Yo no lo tengo tan claro.",
            sharedHelp:"{other} y yo nos echamos una mano para terminar el trabajo. Nada del otro mundo, pero lo recuerdo.",stoodUpFor:"{other} se quedó a mi lado cuando empezaron los gritos.",unfairDemand:"{other} me endosó el trabajo extra. ¿Podía decir que no? La verdad es que no.",humiliation:"{other} me humilló delante de todos.",reconsidered:"Volví a hablar con {other}. Es complicado, pero ya no estamos donde estábamos.",unresolved:"Volví a ver a {other}. Todavía no lo he superado."},
        hu:{ask:"Rákérdezni, hogy vannak a hozzá közel állók",noNews:"Most nincs több mesélnivalóm.",
            worried:"Aggódtam {other} miatt. Otthon észreveszik, ha baj van.",protective:"Láttam, ahogy {other} erejét nem kímélve próbálkozik. Nem teszek úgy, mintha nem láttam volna.",concerned:"Esténként még mindig eszembe jut, mi történt {other} körül.",supportive:"{other} segített valakinek. Az ilyesmit megjegyzi az ember.",uneasy:"Ami {other} körül történt… nem tetszik. Valami nem stimmel.",resentful:"Mindenki szerint {other} megérdemelte. Én ebben nem vagyok biztos.",
            sharedHelp:"{other} és én kisegítettük egymást, hogy befejezzük a munkát. Semmi különös, de emlékszem rá.",stoodUpFor:"{other} mellém állt, amikor kitört a veszekedés.",unfairDemand:"{other} rám sózta a pluszmunkát. Mondhattam volna nemet? Nem igazán.",humiliation:"{other} mindenki előtt megalázott.",reconsidered:"Megint beszéltem {other} személlyel. Bonyolult, de már nem ott tartunk, ahol korábban.",unresolved:"{other} újra az utamba került. Még mindig nem tudtam túllépni a történteken."}
    };
    const CAUSE={
        fr:{blame:"On a accusé {other}. Les gens ont vite choisi leur version, sans attendre la fin de l'histoire.",
            exclude:"J'ai vu les autres tourner le dos à {other}. Personne n'a crié. C'était presque pire.",
            misplacedObject:"Un objet a disparu, et c'est sur {other} que les regards sont tombés. Personne n'avait de preuve. Personne n'en a demandé.",
            sharedWork:"On a mis {other} à travailler avec d'autres. J'ai bien regardé qui mettait vraiment la main à la pâte.",
            welcome:"Des gens ont fait une place à {other}. Pour une fois, la porte n'est pas restée fermée.",
            returnedHelp:"Il y a eu une histoire d'entraide autour de {other}. Trois fois rien, sauf pour ceux qui en avaient besoin.",
            worsened:"La situation s'est dégradée autour de {other}. On en parle encore à la maison.",
            reconcile:"{other} a essayé de recoller les morceaux. On verra combien de temps ça tient.",
            resisted:"{other} a dit non à ce qu'on exigeait. Ça n'a pas plu à tout le monde.",
            foundObject:"Il y a eu toute cette histoire d'objet retrouvé, avec {other} en plein milieu. On en parle encore, faute de mieux à raconter.",
            companionTaken:"Les Brûleurs ont emmené quelqu'un de proche de {other}. Depuis, les gestes sont les mêmes, mais le cœur n'y est plus.",
            adultBondAfterSelection:"La Liste a pris quelqu'un, et {other} doit apprendre à vivre à côté de ce trou.",
            adultBondAfterDistance:"Entre {other} et les siens, ça s'est distendu. On ne se garde plus de soupe, on ne s'attend plus le soir.",
            privateLifeMoment:"Il s'est passé quelque chose d'important dans la vie de {other}. Je ne vais pas broder : je ne raconte que ce que je sais.",
            materialSocialEncounter:"Il y a eu un pépin, au travail ou aux réserves, et {other} en a fait les frais. Chacun raconte sa version.",
            biographicalEncounter:"Il est arrivé quelque chose à {other}, et toute la maison a changé d'humeur.",
            positive:"J'ai recroisé {other}. J'y repense encore, à ce qui s'est passé. En bien.",
            protective:"J'ai revu {other}. Je garde un œil sur ce qui se passe autour, sans en avoir l'air.",
            supportive:"J'ai reparlé à {other}. Je n'ai pas oublié ce geste.",
            worried:"J'ai eu des nouvelles de {other}. Je m'inquiète toujours. Ça ne part pas comme ça.",
            concerned:"J'ai revu {other}. Je me pose encore des questions.",
            uneasy:"J'ai recroisé {other}. Je ne sais toujours pas quoi penser de cette affaire.",
            resentful:"J'ai revu {other}. J'ai dit bonjour. Ça m'a coûté.",
            sharedHelp:"On a retravaillé avec {other}. Cette aide-là, je ne l'oublie pas.",
            stoodUpFor:"J'ai revu {other}. Je me souviens de qui s'est tenu à mes côtés.",
            unfairDemand:"J'ai recroisé {other}. Ce travail qu'on m'a mis sur le dos, je l'ai encore en travers de la gorge.",
            humiliation:"J'ai revu {other}. Devant les autres, je garde encore mes distances."},
        en:{blame:"People accused {other}. They picked their version fast, without waiting for the end of the story.",exclude:"I saw the others turn their backs on {other}. Nobody shouted. That was almost worse.",misplacedObject:"Something went missing, and every eye landed on {other}. Nobody had proof. Nobody asked for any.",sharedWork:"They put {other} to work alongside others. I watched closely to see who actually pulled their weight.",welcome:"People made room for {other}. For once the door stayed open.",returnedHelp:"There was a bit of mutual help around {other}. Next to nothing, except to those who needed it.",worsened:"Things grew worse around {other}. We're still talking about it at home.",reconcile:"{other} tried to patch things up. We'll see how long it holds.",resisted:"{other} said no to what was being demanded. Not everyone liked that.",foundObject:"There was that business with the object that turned up, with {other} right in the middle. People still talk about it, for want of anything better.",companionTaken:"The Burners took someone close to {other}. The motions haven't changed since, but the heart's gone out of them.",adultBondAfterSelection:"The List took someone, and {other} has to learn to live beside the gap.",adultBondAfterDistance:"Things have gone slack between {other} and the family. Nobody saves soup for anyone now, nobody waits up at night.",privateLifeMoment:"Something important happened in {other}'s life. I won't embroider it: I only tell what I know.",materialSocialEncounter:"Something went wrong, at work or in the stores, and {other} paid for it. Everyone tells it their own way.",biographicalEncounter:"Something happened to {other}, and the whole household's mood changed.",positive:"I ran into {other} again. I still think about what happened. In a good way.",protective:"I saw {other} again. I'm keeping an eye on things, without making a show of it.",supportive:"I spoke to {other} again. I haven't forgotten that gesture.",worried:"I had news of {other}. I'm still worried. That doesn't just go away.",concerned:"I saw {other} again. I still have questions.",uneasy:"I crossed paths with {other}. I still don't know what to make of it.",resentful:"I saw {other} again. I said hello. It cost me.",sharedHelp:"I worked alongside {other} again. I remember that help.",stoodUpFor:"I saw {other} again. I remember who stood beside me.",unfairDemand:"I ran into {other} again. That work I got saddled with still sticks in my throat.",humiliation:"I saw {other} again. I still keep my distance in front of others."},
        es:{blame:"Acusaron a {other}. La gente eligió su versión enseguida, sin esperar al final de la historia.",exclude:"Vi a los demás darle la espalda a {other}. Nadie gritó. Casi fue peor.",misplacedObject:"Desapareció un objeto y todas las miradas cayeron sobre {other}. Nadie tenía pruebas. Nadie las pidió.",sharedWork:"Pusieron a {other} a trabajar con otros. Me fijé bien en quién arrimaba el hombro de verdad.",welcome:"Alguien hizo sitio a {other}. Por una vez, la puerta no quedó cerrada.",returnedHelp:"Hubo una historia de ayuda mutua en torno a {other}. Casi nada, salvo para quien lo necesitaba.",worsened:"Las cosas empeoraron alrededor de {other}. Seguimos hablando de ello en casa.",reconcile:"{other} intentó recomponer las cosas. Veremos cuánto dura.",resisted:"{other} se negó a lo que le exigían. No a todos les gustó.",foundObject:"Hubo aquel asunto del objeto que apareció, con {other} en medio. Todavía se habla de ello, a falta de algo mejor.",companionTaken:"Los Quemadores se llevaron a alguien cercano a {other}. Desde entonces hace lo mismo de siempre, pero sin ganas.",adultBondAfterSelection:"La Lista se llevó a alguien, y {other} tiene que aprender a vivir junto a ese hueco.",adultBondAfterDistance:"Entre {other} y los suyos, la cosa se ha enfriado. Ya no se guardan sopa, ya no se esperan por la noche.",privateLifeMoment:"Pasó algo importante en la vida de {other}. No voy a adornarlo: solo cuento lo que sé.",materialSocialEncounter:"Hubo un problema, en el trabajo o en las reservas, y {other} lo pagó. Cada cual lo cuenta a su manera.",biographicalEncounter:"A {other} le pasó algo, y el ánimo de toda la casa cambió.",positive:"Volví a cruzarme con {other}. Todavía pienso en lo que pasó. Para bien.",protective:"Volví a ver a {other}. Vigilo lo que pasa alrededor, sin que se note.",supportive:"Hablé con {other} de nuevo. No he olvidado ese gesto.",worried:"Tuve noticias de {other}. Sigo preocupándome. Eso no se va así como así.",concerned:"Vi a {other} otra vez. Aún tengo preguntas.",uneasy:"Me crucé con {other}. Todavía no sé qué pensar.",resentful:"Volví a ver a {other}. Le dije hola. Me costó.",sharedHelp:"Volví a trabajar con {other}. No olvido esa ayuda.",stoodUpFor:"Volví a ver a {other}. Recuerdo quién estuvo a mi lado.",unfairDemand:"Me crucé con {other}. Ese trabajo que me cargaron todavía lo tengo atravesado.",humiliation:"Vi a {other} otra vez. Sigo manteniendo la distancia delante de los demás."},
        hu:{blame:"{other} lett a bűnbak. Az emberek gyorsan eldöntötték, mit hisznek, meg sem várták a történet végét.",exclude:"Láttam, ahogy a többiek hátat fordítanak, {other} pedig ott marad egyedül. Senki sem kiabált. Szinte rosszabb volt.",misplacedObject:"Eltűnt egy tárgy, és {other} lett a gyanúsított. Senkinek sem volt bizonyítéka. Senki nem is kérte.",sharedWork:"{other} másokkal együtt dolgozott. Jól megnéztem, ki az, aki tényleg kiveszi a részét.",welcome:"Helyet adtak {other} számára. Most egyszer nem maradt csukva az ajtó.",returnedHelp:"{other} körül volt egy kis kölcsönös segítség. Semmiség, kivéve annak, akinek szüksége volt rá.",worsened:"{other} körül rosszabbra fordultak a dolgok. Otthon is beszélünk róla.",reconcile:"{other} megpróbálta helyrehozni a dolgokat. Majd meglátjuk, meddig tart.",resisted:"{other} nemet mondott arra, amit követeltek. Ez nem mindenkinek tetszett.",foundObject:"Ott volt az az ügy az előkerült tárggyal, {other} pedig a közepébe keveredett. Jobb híján még mindig beszélnek róla.",companionTaken:"{other} elveszített valakit, akit az Égetők vittek el. Azóta is ugyanúgy végzi a dolgát, de a szíve már nincs benne.",adultBondAfterSelection:"A Lista elvitt valakit, és {other} most tanul együtt élni a hiánnyal.",adultBondAfterDistance:"{other} és a családja eltávolodtak egymástól. Már nem tesznek félre levest, nem várják meg egymást este.",privateLifeMoment:"Valami fontos történt {other} életében. Nem fogom kiszínezni: csak azt mondom el, amit tudok.",materialSocialEncounter:"Valami balul sült el, a munkában vagy a raktárnál, és {other} itta meg a levét. Mindenki a maga módján meséli.",biographicalEncounter:"Történt valami {other} életében, és az egész ház hangulata megváltozott.",positive:"Újra összefutottam {other} személyével. Még mindig gondolok arra, ami történt. Jó értelemben.",protective:"Újra láttam {other} személyét. Szemmel tartom, mi történik körülötte, feltűnés nélkül.",supportive:"Újra beszéltem {other} személyével. Nem felejtettem el azt a gesztust.",worried:"Hallottam {other} felől. Még mindig aggódom. Ez nem múlik el csak úgy.",concerned:"Újra láttam {other} személyét. Még vannak kérdéseim.",uneasy:"Összefutottam {other} személyével. Még mindig nem tudom, mit gondoljak.",resentful:"Újra láttam {other} személyét. Köszöntem. Nehezemre esett.",sharedHelp:"Újra dolgoztam {other} személyével. Emlékszem a segítségre.",stoodUpFor:"Újra láttam {other} személyét. Emlékszem, ki állt mellém.",unfairDemand:"Összefutottam {other} személyével. A rám sózott munka még mindig a torkomon akadt.",humiliation:"Újra láttam {other} személyét. Mások előtt továbbra is távolságot tartok."}
    };
    for(const [lang,entries]of Object.entries(CAUSE)){
        for(const type of G.FACT_TYPES) if(typeof entries[type]==="string")
            setup.translations[lang][`generations061.cause.${type}`]=entries[type];
        for(const type of ["protective","supportive","worried","concerned","uneasy","resentful",
            "sharedHelp","stoodUpFor","unfairDemand","humiliation"])
            setup.translations[lang][`generations061.continuation.${type}`]=entries[type];
    }
    for(const [lang,lines]of Object.entries(COPY)){
        setup.translations[lang]["generations061.ask"]=lines.ask;
        setup.translations[lang]["generations061.noNews"]=lines.noNews;
        for(const age of ["young","adult"])for(const phase of ["first","later"])
            for(const [kind,value]of Object.entries(lines))
                if(kind!=="ask"&&kind!=="noNews")setup.translations[lang][`generations061.${age}.${phase}.${kind}`]=value;
    }
})();
