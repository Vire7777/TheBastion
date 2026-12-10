"use strict";
/* v041 - human-first, three-moment PRIVATE lives.
 * This is a SocialFabric CONTENT PRODUCER, not a second day hook, census,
 * rumour engine or event ledger. All actors are existing Bastion residents.
 * The player learns an account only on its actually rendered dialogue.
 * Adult romance never includes minors. No other theme sexualizes children.
 */
setup.PrivateLives = setup.PrivateLives || {};
(() => {
    const L=setup.PrivateLives, S=setup.SocialFabric;
    L.THEMES=Object.freeze(["romance","friendship","ambition","familyVocation","sharedPast",
        "secretLessons","prank","prestige","rivalTheory","regrets"]);
    L.CONFIDENTIAL=new Set(["romance","sharedPast","secretLessons","regrets"]);
    L.ADVISABLE=new Set(["romance","ambition","familyVocation","prestige","regrets"]);
    L.state=()=>S.stream("privateLives041",{version:1,serial:0,lastCreatedDay:0,episodes:[],pairLast:{}});
    L.roll=k=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:private041:${k}`);
    L.get=id=>L.state().episodes.find(e=>e.id===String(id))||null;
    L.active=e=>Boolean(e && e.status!=="closed" && e.status!=="lost");
    // Expedition absences are temporary. Missing/deceased residents cannot
    // create new acts, but an absence never fabricates a breakup or a death.
    L.stillResident=p=>Boolean(p && p.alive!==false && p.state?.departedFromBastion!==true);
    L.away=p=>Boolean(p?.state?.expeditionAwayId!=null || p?.state?.investigationMissing);
    L.pair=(a,b,kind)=>S.pairId(a.id,b.id)+":"+kind;
    L.shared=(a,b)=>Number(a.homeLocation)>0&&Number(a.homeLocation)===Number(b.homeLocation)
        ||Number(a.workLocation)>0&&Number(a.workLocation)===Number(b.workLocation);
    L.link=(a,b)=>setup.NPC.getLink(a,b.id);
    L.eligible=(kind,a,b)=>{
        if(!a||!b||!S.pairEligible(a,b)||!L.shared(a,b))return false;
        const x=Number(a.age),y=Number(b.age),family=setup.NPC.areCloseFamily(a,b);
        const colleagues=Number(a.workLocation)>0 && Number(a.workLocation)===Number(b.workLocation);
        switch(kind){
            case "romance": return x>=18&&y>=18&&!family&&x<=75&&y<=75;
            case "friendship": case "prank":return family===false && (x>=18&&y>=18||x>=8&&x<18&&y>=8&&y<18&&Math.abs(x-y)<=4);
            case "ambition":return x>=18&&y>=18&&colleagues&&!family;
            case "familyVocation":return x>=12&&x<18&&y>=30&&family;
            case "sharedPast":return x>=18&&y>=18&&!family;
            case "secretLessons":return x>=12&&x<=24&&y>=35&&y>x+15&&!family
                // For minors the learning must take place in a shared workplace;
                // the dialogue names no private pact and never hides it from family.
                && (x>=18 || colleagues);
            case "prestige":return x>=18&&y>=18&&!family;
            case "rivalTheory":return x>=18&&y>=18&&!family;
            case "regrets":return x>=35&&y>=18&&!family;
            default:return false;
        }
    };
    L.candidates=kind=>{
        const people=setup.NPCState.population().filter(S.present)
            .sort((a,b)=>a.id.localeCompare(b.id));
        const pairs=[];
        for(const a of people){
            // An existing local relationship or daily shared workplace is a
            // prerequisite: no sudden unrelated strangers with intimate pasts.
            const nearby=(a.socialLinks||[]).map(link=>S.person(link.targetId))
                .filter(b=>b && L.eligible(kind,a,b));
            for(const b of nearby){
                const key=L.pair(a,b,kind),last=Number(L.state().pairLast[key]||0);
                if(last && S.day()-last<75)continue;
                pairs.push({a,b,key});
            }
        }
        return pairs;
    };
    L.impact=(kind,phase,close)=>{
        const positive={trust:2,affinity:2,familiarity:2},negative={trust:-2,resentment:3};
        if(phase==="opening")return {familiarity:2};
        if(phase==="response")return kind==="rivalTheory"?{respect:1,familiarity:1}:{familiarity:2,trust:1};
        return close?positive:negative;
    };
    L.note=(e,phase,day,outcome=null)=>{
        const a=S.person(e.a),b=S.person(e.b);
        if(!L.stillResident(a)||!L.stillResident(b)||L.away(a)||L.away(b))return null;
        const id=`${e.id}:${phase}`;
        const existing=setup.EventLedger.findRecord(id);
        if(existing)return existing;
        const changes=L.impact(e.kind,phase,outcome==="closer");
        const valence=outcome==="distant"?-1:1;
        const rec=S.record({id,source:"socialFabric021",family:"personalLife041",
            type:"privateLifeMoment",threadId:e.id,actorIds:[a.id,b.id],
            witnessIds:[a.id,b.id],knownTo:[],locationId:e.locationId,
            truth:{kind:e.kind,phase,outcome,startedDay:e.startDay,originId:e.id,
                previousId:phase==="opening"?null:phase==="response"?`${e.id}:opening`:`${e.id}:response`,
                aId:a.id,bId:b.id,advice:phase==="ending"?e.advice||null:null},
            impacts:[{type:"npcMemory",personId:a.id,memory:{type:`private041:${e.kind}:${phase}`,
                valence,weight:phase==="ending"?7:3,tags:["personal",e.kind]}},
                {type:"npcMemory",personId:b.id,memory:{type:`private041:${e.kind}:${phase}`,
                valence,weight:phase==="ending"?7:3,tags:["personal",e.kind]}}],
            npcFacts:[{personId:a.id,tag:`private041:${e.kind}:${phase}`,targetId:b.id},
                {personId:b.id,tag:`private041:${e.kind}:${phase}`,targetId:a.id}]});
        if(rec)S.link(a,b,changes,changes);
        return rec;
    };
    L.create=(day,kind)=>{
        const matches=L.candidates(kind);
        if(!matches.length)return null;
        const choice=matches[Math.floor(L.roll(`${day}:${kind}:pair`)*matches.length)];
        const state=L.state(),{a,b,key}=choice;
        const e={id:`personal041:${++state.serial}`,kind,a:a.id,b:b.id,
            locationId:Number(a.homeLocation)===Number(b.homeLocation)?Number(a.homeLocation):Number(a.workLocation),
            startDay:day,stage:"opening",status:"open",responseDay:day+3+Math.floor(L.roll(`${day}:${kind}:delay`)*3),
            endingDay:day+9+Math.floor(L.roll(`${day}:${kind}:ending`)*5),advice:null,
            // Roles do not swap between reports, even when residents age.
            learnerMinor:kind==="secretLessons"&&Number(a.age)<18};
        state.episodes.push(e);state.pairLast[key]=day;
        if(!L.note(e,"opening",day)){state.episodes.pop();delete state.pairLast[key];return null;}
        return e;
    };
    L.next=(e,day)=>{
        const a=S.person(e.a),b=S.person(e.b);
        if(!L.stillResident(a)||!L.stillResident(b)){
            // Loss is not a romantic breakup and cannot produce a spoken ending.
            e.status="lost";e.closedDay=day;return false;
        }
        if(L.away(a)||L.away(b)){
            // Pause the elapsed story clock, not just the rendered dialogue.
            // A week-long expedition no longer destroys the relationship.
            e.responseDay=Math.max(day+1,Number(e.responseDay||day)+1);
            e.endingDay=Math.max(e.responseDay+1,Number(e.endingDay||day)+1);
            return false;
        }
        if(e.stage==="opening"&&day>=e.responseDay){
            if(L.note(e,"response",day)){e.stage="response";return true;}
        }
        if(e.stage==="response"&&day>=e.endingDay){
            const link=L.link(a,b),trust=Number(link?.trust||0),fear=setup.NPCBehaviour.dimension(a,"fearfulness");
            const courage=setup.NPCBehaviour.dimension(b,"riskTolerance");
            const score=.48+Math.max(-.2,Math.min(.2,trust/230))+(courage-fear)/550
                +(e.advice==="encourage"?.08:e.advice==="caution"?-.08:0);
            // A fresh betrayal cannot coexist with an instant reconciliation.
            const resentment=Number(link?.resentment||0);
            const fractured=resentment>=24 || trust<=-14;
            const outcome=fractured?"distant":L.roll(`${e.id}:ending`)
                <Math.max(.12,Math.min(.86,score-resentment/500))?"closer":"distant";
            if(L.note(e,"ending",day,outcome)){e.stage="ending";e.outcome=outcome;e.status="closed";e.closedDay=day;return true;}
        }
        return false;
    };
    L.advance=(day=S.day())=>{
        if(!setup.WorldState.hasSeenMap())return 0;
        const state=L.state();if(Number(state.lastDay||0)>=day)return 0;
        state.lastDay=day;
        let created=0;
        for(const e of state.episodes){if(L.active(e)&&L.next(e,day))created++;}
        if(day>=4&&day-Number(state.lastCreatedDay||0)>=3){
            // Rotate 10 human situations before repetition; absent eligible
            // actors cause an honest omission rather than a forced episode.
            const kind=L.THEMES[Math.floor(Math.max(0,day-4)/3)%L.THEMES.length];
            if(L.create(day,kind))created++;
            state.lastCreatedDay=day;
        }
        const followed=S.followedSocialThreads();
        state.episodes=state.episodes.filter(e=>e.status!=="closed"&&e.status!=="lost"
            ||day-Number(e.closedDay||e.startDay)<65
            ||(followed.has(`private:${e.id}`)
                && ["opening","response","ending"].some(phase=>{
                    const rec=setup.EventLedger.findRecord(`${e.id}:${phase}`);
                    return rec && !setup.EventLedger.knows(rec.id,"player");
                })));
        // Never trim unfinished known stories merely to satisfy an array cap.
        if(day%45===0)for(const key of Object.keys(state.pairLast))
            if(day-Number(state.pairLast[key])>90)delete state.pairLast[key];
        return created;
    };
    const originalAdvance=S.advanceMaterialSocial;
    S.advanceMaterialSocial=function(day){return (originalAdvance(day)||0)+L.advance(day);};
    L.available=(person)=>{
        if(!S.present(person)||!setup.WorldState.hasSeenMap())return null;
        const location=Number(setup.WorldState.locationId());
        // Residents can speak at their current public location too, not
        // just at home after work. Still requires a real encounter with them.
        const atHere=setup.NPC.presentAt(location,{includePrivate:false})
            .some(p=>p.id===person.id);
        if(location!==Number(person.homeLocation)&&location!==Number(person.workLocation)&&!atHere)return null;
        const day=S.day();
        const options=[];
        const followed=S.followedSocialThreads();
        for(const e of L.state().episodes){
            if(e.a!==person.id&&e.b!==person.id)continue;
            // A single visit, or a second witness later today, cannot deliver
            // two chronological chapters of the same life in one burst.
            if(Number(e.lastHeardByPlayerDay||0)===day)continue;
            const other=S.person(e.a===person.id?e.b:e.a);
            if(!S.present(other))continue;
            const chapters=["opening","response","ending"]
                .map(phase=>setup.EventLedger.findRecord(`${e.id}:${phase}`));
            const recentChapter=chapters.some(rec=>rec && day-Number(rec.day)<=28);
            const followedThread=followed.has(`private:${e.id}`);
            // Keep the opening available while its conclusion is still recent.
            // Otherwise an undiscovered opening can expire before a finale,
            // making the very first account the player hears an orphaned ending.
            // If the opening has really been purged, do not pretend it was told.
            if(!chapters[0] && !followedThread && !setup.EventLedger.knows(`${e.id}:opening`,"player"))continue;
            const records=chapters.filter(rec=>rec
                && !setup.EventLedger.has(`${rec.id}:heard:${person.id}`)
                && (recentChapter || followedThread));
            // Prefer the earliest chapter still UNKNOWN to the player over
            // repeating the beginning through a second witness. A different
            // witness can still recount an already-known fact in their voice
            // when no new factual chapter is available.
            const rec=S.nextStoryChapter(records,person.id,()=>false,{otherWitness:true});
            if(rec)options.push({e,rec,other,threadId:e.id});
        }
        return S.pickSocialAccount(options,person,"private");
    };
    L.adviceCase=person=>{
        if(!S.present(person))return null;
        return L.state().episodes.map(e=>({e,rec:setup.EventLedger.findRecord(`${e.id}:opening`)}))
            .find(({e,rec})=>L.ADVISABLE.has(e.kind)&&e.status==="open"&&e.advice===null
                &&e.a===person.id && rec && setup.EventLedger.has(`${rec.id}:heard:${person.id}`)
                && S.day()-e.startDay<=8 && S.day()>=e.startDay);
    };
    const prevGroups=S.actionGroups,prevAct=S.act,prevObserve=S.observeDisplayed;
    S.actionGroups=function(person){
        const groups=prevGroups(person),actions=[];
        const account=L.available(person);if(account)actions.push({id:`social021:life041:hear:${account.rec.id}`,
            labelKey:"life041.ask",cssClass:"is-discussion"});
        const advice=L.adviceCase(person);
        if(advice)for(const choice of ["encourage","caution"])
            actions.push({id:`social021:life041:${choice}:${advice.e.id}`,
                labelKey:`life041.${choice}`,cssClass:"is-discussion"});
        if(actions.length){if(groups.length)groups[0].actions.push(...actions);
            else groups.push({headingKey:"conversation.category.discussion",actions});}
        return groups;
    };
    S.act=function(person,actionId){
        const match=/^social021:life041:(hear|encourage|caution):(.+)$/.exec(String(actionId||""));
        if(!match)return prevAct(person,actionId);
        const [,phase,id]=match,day=S.day();
        if(phase==="hear"){
            const account=L.available(person);
            if(!account||account.rec.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
            const {e,rec,other}=account;
            const moment=`${rec.truth.phase}${rec.truth.phase==="ending"?"."+rec.truth.outcome:""}`;
            const speakerB=person.id===e.b;
            // Young learners are never placed in a secret adult/minor pact.
            const key=e.kind==="secretLessons"&&e.learnerMinor
                ?`life046.${speakerB?"mentor":"guided"}.${moment}`
                :speakerB?`life046.other.${e.kind}.${moment}`:`life041.${e.kind}.${moment}`;
            const text=setup.t(key,{other:`${other.firstName} ${other.lastName}`,when:S.when(rec.day)});
            return {text,chronicle:false,_life041:{phase,recordId:rec.id,episodeId:e.id,
                speaker:person.id,other:other.id,day,observed:false}};
        }
        const caseData=L.adviceCase(person);
        if(!caseData || caseData.e.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
        return {text:setup.t(`life041.advice.${phase}`),chronicle:false,
            _life041:{phase,episodeId:id,speaker:person.id,day,observed:false}};
    };
    S.observeDisplayed=function(result,text,person){
        const meta=result?._life041;
        if(!meta)return prevObserve(result,text,person);
        if(!S.wasRenderedTo({result,visibleText:text,renderedPerson:person,
            meta,speakerId:meta.speaker})||S.day()!==meta.day)return false;
        const speaker=S.person(meta.speaker);if(!S.present(speaker))return false;
        if(meta.phase==="hear"){
            const account=L.available(speaker);
            if(!account||account.rec.id!==meta.recordId||account.e.id!==meta.episodeId
                ||account.other.id!==meta.other||!account.rec.actorIds.includes(speaker.id))return false;
            if(!S.publishSpoken({eventId:account.rec.id,perception:{sourceId:speaker.id,
                firsthand:true,level:1,key:`life041.${account.e.kind}`},namedIds:[account.other.id]}))return false;
            const rec=S.record({id:`${account.rec.id}:heard:${speaker.id}`,source:"socialFabric021",
                family:"personalLife041",type:"personalAccountHeard",threadId:account.e.id,
                actorIds:[speaker.id],witnessIds:[speaker.id],knownTo:["player"],
                truth:{eventId:account.rec.id,speakerId:speaker.id}});
            if(!rec)return false;
            account.e.lastHeardByPlayerDay=S.day();
            meta.observed=true;return true;
        }
        if(!["encourage","caution"].includes(meta.phase))return false;
        const advice=L.adviceCase(speaker);
        if(!advice||advice.e.id!==meta.episodeId)return false;
        const receipt=S.record({id:`${advice.e.id}:counsel:${speaker.id}`,source:"socialFabric021",
            family:"personalLife041",type:"personalCounsel",threadId:advice.e.id,
            actorIds:[speaker.id],knownTo:["player"],truth:{kind:advice.e.kind,choice:meta.phase,
                day:meta.day,speakerId:speaker.id}});
        if(!receipt)return false;
        advice.e.advice=meta.phase;
        meta.observed=true;return true;
    };
})();
