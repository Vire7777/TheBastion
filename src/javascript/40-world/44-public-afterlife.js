"use strict";
/* v041 - specific sequels of v040 public meetings. The only clock is
 * SocialFabric/NPC autonomy; public truth comes from an ended v040 event.
 * Later accounts remain private until spoken or a REAL Gazette is displayed.
 * No fake Council decree, expedition, worksite resource, creature capture or
 * theological proof is introduced by a decorative event ending.
 */
setup.PublicAfterlife=setup.PublicAfterlife||{};
(() => {
    const P=setup.PublicAfterlife,S=setup.SocialFabric,C=setup.CommunityLife;
    P.TYPES=Object.freeze(["satire","tradition","insects","petition","worksite",
        "expedition","fauna","belief","humSilence"]);
    P.roll=k=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:public041:${k}`);
    P.source=id=>C.section().plans.find(p=>p.id===String(id))||null;
    P.choosePair=p=>{
        const ids=p.actorIds||[];
        let pair=ids.map(id=>S.person(id)).filter(S.present).slice(0,2);
        if(pair.length===2)return pair;
        if(p.type!=="humSilence")return [];
        // The Hum can be felt in every district. Select two surviving real
        // residents who still share a place, not invented attendees at a venue.
        const people=setup.NPCState.population().filter(x=>S.present(x)&&Number(x.age)>=18)
            .sort((a,b)=>a.id.localeCompare(b.id));
        const a=people[Math.floor(P.roll(`${p.id}:people`)*people.length)];
        if(!a)return [];
        const b=people.find(x=>x.id!==a.id && Number(x.homeLocation)===Number(a.homeLocation));
        return a&&b?[a,b]:[];
    };
    P.result=(plan,phase,a,b)=>{
        const trust=Number(setup.NPC.getLink(a,b.id)?.trust||0);
        const divides=Boolean(plan.stances?.[a.id]&&plan.stances?.[b.id]
            &&plan.stances[a.id]!==plan.stances[b.id]);
        const playerSupport=plan.seenByPlayer && plan.choice==="join"&&String(plan.outcome).endsWith("success");
        const positive=P.roll(`${plan.id}:${phase}:outcome`)<Math.max(.15,
            Math.min(.85,.49+trust/275+(divides?-.14:0)+(playerSupport?.08:0)));
        const outcomes={
            satire:["rehearsal","withdrawal"],tradition:["invitation","cooling"],
            insects:["rematch","quarrel"],petition:["delegation","splinter"],
            worksite:["repair","abandoned"],expedition:["annotated","disputed"],
            fauna:["watchers","deterrence"],belief:["dialogue","split"],humSilence:["listening","fear"]
        };
        return {positive,kind:outcomes[plan.type]?.[positive?0:1]||"uncertain"};
    };
    P.record=(p,phase,day)=>{
        if(p.status!=="finished"||!setup.EventLedger.has(`${p.id}:ended`))return null;
        const [a,b]=P.choosePair(p);if(!a||!b)return null;
        const id=`${p.id}:public041:${phase}`;
        const existing=setup.EventLedger.findRecord(id);if(existing)return existing;
        const previous=phase==="followup"?`${p.id}:ended`:`${p.id}:public041:followup`;
        if(!setup.EventLedger.has(previous))return null;
        const result=P.result(p,phase,a,b);
        const positive=result.positive,changes=positive?{trust:2,familiarity:3,affinity:1}:{trust:-2,resentment:3};
        const rec=S.record({id,source:"public041",family:"publicAftermath041",
            type:"publicMeetingConsequence",threadId:p.id,
            actorIds:[a.id,b.id],witnessIds:[a.id,b.id],knownTo:[],
            locationId:phase==="followup"?p.locationId||4:Number(a.homeLocation)||4,
            truth:{originalType:p.type,originalId:p.id,originalDay:p.day,
                phase,previousId:previous,kind:result.kind,positive,
                originalOutcome:p.outcome||"unsettled",playerPresent:Boolean(p.seenByPlayer),
                aId:a.id,bId:b.id},
            impacts:[{type:"npcMemory",personId:a.id,memory:{type:`public041:${p.type}:${phase}`,
                valence:positive?1:-1,weight:5,tags:["society",p.type]}},
                {type:"npcMemory",personId:b.id,memory:{type:`public041:${p.type}:${phase}`,
                valence:positive?1:-1,weight:5,tags:["society",p.type]}}],
            npcFacts:[{personId:a.id,tag:`public041:${p.type}:${phase}`,targetId:b.id},
                {personId:b.id,tag:`public041:${p.type}:${phase}`,targetId:a.id}]});
        if(!rec)return null;
        S.link(a,b,changes,changes);
        p.afterlife041=p.afterlife041||{};
        p.afterlife041[phase]={id,day,kind:result.kind};
        // Visible public aftereffects are publishable; the player's knowledge
        // is NOT affected until the article itself is opened and rendered.
        if(["satire","petition","worksite","humSilence"].includes(p.type)){
            setup.Rumours.publishFact({id:`public041:recap:${p.id}:${phase}`,
                source:"public041",day,durationDays:5,
                key:`public041.${p.type}.${phase}.gazette`,
                gazetteKey:`public041.${p.type}.${phase}.gazette`,
                values:{date:setup.GameCalendar.formatDate(p.day)},
                topics:["social",C.spec(p.type).topic],importance:7,scope:"bastion",
                reliability:"confirmed",gazetteVisibility:1,recordPublication:false});
        }
        return rec;
    };
    P.advance=(day=S.day())=>{
        if(!setup.WorldState.hasSeenMap())return 0;
        let made=0;
        for(const p of C.section().plans){
            if(p.status!=="finished"||!P.TYPES.includes(p.type))continue;
            const age=day-Number(p.day);
            if(age>=3&&age<=20&&!setup.EventLedger.has(`${p.id}:public041:followup`)){
                if(P.record(p,"followup",day))made++;
            }
            const previous=setup.EventLedger.findRecord(`${p.id}:public041:followup`);
            if(previous && day-Number(previous.day)>=5 && age<=30){
                // Guard by the real record ID below (no extra state queue).
                if(!setup.EventLedger.has(`${p.id}:public041:decision`)&&P.record(p,"decision",day))made++;
            }
        }
        return made;
    };
    const priorAdvance=S.advanceMaterialSocial;
    S.advanceMaterialSocial=function(day){return (priorAdvance(day)||0)+P.advance(day);};
    P.idForGazette=id=>{
        const match=/^public041:recap:(public040:\d+):(followup|decision)$/.exec(String(id||""));
        return match?`${match[1]}:public041:${match[2]}`:null;
    };
    const priorGazette=C.onGazetteDisplayed;
    C.onGazetteDisplayed=function(entries){
        priorGazette(entries);
        if(typeof document==="undefined"||!document.querySelector(".rumour-gazette-list"))return;
        for(const item of entries||[]){const id=P.idForGazette(item.id);
            if(id&&setup.EventLedger.has(id))setup.EventLedger.teach(id,"player",{
                sourceId:"gazette",firsthand:false,level:1,key:"public041.gazette"});}
    };
    P.available=person=>{
        if(!S.present(person)||!setup.WorldState.hasSeenMap())return null;
        const location=Number(setup.WorldState.locationId());
        if(location!==Number(person.homeLocation)&&location!==Number(person.workLocation))return null;
        const ledger=setup.EventLedger.ensure();
        return [...Object.values(ledger.archive),...ledger.records]
            .filter(rec=>rec.source==="public041"&&rec.type==="publicMeetingConsequence"
                &&rec.actorIds?.includes(person.id)&&S.day()-Number(rec.day)<=32
                &&!setup.EventLedger.has(`${rec.id}:heard:${person.id}`))
            .sort((a,b)=>Number(a.day)-Number(b.day)||a.id.localeCompare(b.id))[0]||null;
    };
    const prevGroups=S.actionGroups,prevAct=S.act,prevObserve=S.observeDisplayed;
    S.actionGroups=function(person){
        const groups=prevGroups(person),rec=P.available(person);
        if(rec){const action={id:`social021:public041:talk:${rec.id}`,
            labelKey:"public041.ask",cssClass:"is-discussion"};
            if(groups.length)groups[0].actions.push(action);
            else groups.push({headingKey:"conversation.category.discussion",actions:[action]});}
        return groups;
    };
    S.act=function(person,actionId){
        const matched=/^social021:public041:talk:(.+)$/.exec(String(actionId||""));
        if(!matched)return prevAct(person,actionId);
        const rec=P.available(person);
        if(!rec||rec.id!==matched[1])return {text:setup.t("social021.unavailable"),chronicle:false};
        const other=S.person(rec.truth.aId===person.id?rec.truth.bId:rec.truth.aId);
        if(!S.present(other))return {text:setup.t("social021.unavailable"),chronicle:false};
        return {text:setup.t(`public041.${rec.truth.originalType}.${rec.truth.phase}.${rec.truth.positive?"closer":"distant"}`,
                {other:`${other.firstName} ${other.lastName}`,when:S.when(rec.truth.originalDay)}),
            chronicle:false,_public041:{id:rec.id,speaker:person.id,other:other.id,
                day:S.day(),observed:false}};
    };
    S.observeDisplayed=function(result,text,person){
        const meta=result?._public041;
        if(!meta)return prevObserve(result,text,person);
        if(!S.wasRenderedTo({result,visibleText:text,renderedPerson:person,
            meta,speakerId:meta.speaker})||S.day()!==meta.day)return false;
        const rec=P.available(person),speaker=S.person(meta.speaker),other=S.person(meta.other);
        if(!rec||rec.id!==meta.id||!S.present(speaker)||!S.present(other)
            ||!rec.actorIds.includes(other.id))return false;
        if(!S.publishSpoken({eventId:rec.id,perception:{sourceId:speaker.id,
            firsthand:true,level:1,key:`public041.${rec.truth.originalType}`},namedIds:[other.id]}))return false;
        const receipt=S.record({id:`${rec.id}:heard:${speaker.id}`,source:"socialFabric021",
            family:"publicAftermath041",type:"publicAccountHeard",threadId:rec.threadId,
            actorIds:[speaker.id],witnessIds:[speaker.id],knownTo:["player"],
            truth:{eventId:rec.id,speakerId:speaker.id}});
        if(!receipt)return false;
        meta.observed=true;return true;
    };
})();
