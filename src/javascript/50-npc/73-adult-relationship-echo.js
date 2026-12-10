"use strict";

/* Adult continuations of real relationships. One SocialFabric stream, one
 * EventLedger and the existing rendered-dialogue observer. Approval and
 * importance are independent: a hated rival may be missed, or not. A Burner
 * captive is absent, NOT dead; an estranged resident remains present. No
 * invented NPCs, invented encounters, omniscient player knowledge, added
 * world RNG draws, or new romance involving minors. */
setup.AdultRelationshipEcho = setup.AdultRelationshipEcho || {};
(() => {
    const E = setup.AdultRelationshipEcho;
    const S = setup.SocialFabric;
    const R = setup.RelationshipImprint;
    const L = setup.PrivateLives;
    E.VERSION = 1;
    E.day = () => S.day();
    E.state = function () {
        const state = S.stream("adultRelationshipEcho049", {
            version:1, lastDay:0, threads:[], lastHeard:{}, heard:{}, serial:0
        });
        if (!Array.isArray(state.threads)) state.threads=[];
        for (const key of ["lastHeard", "heard"])
            if (!state[key] || typeof state[key]!=="object" || Array.isArray(state[key])) state[key]={};
        state.version=E.VERSION;
        return state;
    };
    E.unit = key => setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:adult049:${key}`);
    E.person = id => S.person(id);
    E.adult = p => Boolean(p && Number(p.age)>=18 && p.alive!==false);
    E.name = p => `${p.firstName} ${p.lastName}`;
    E.history = function (a,b,day) {
        // These are actual, recorded two-person private-life episodes; never
        // synthesize encounters simply because the residents share a street.
        return L.state().episodes.filter(e => (e.a===a.id && e.b===b.id)
            || (e.a===b.id && e.b===a.id)).filter(e=>Number(e.startDay)<=day
            && day-Number(e.startDay)<=150).map(e=>({actorId:e.a,targetId:e.b,day:e.startDay}));
    };
    E.profile = (survivor, other, day) => R.snapshot(survivor,other,E.history(survivor,other,day),day);
    E.emotions = function (profile,key) {
        const first=R.choose(profile,E.unit(`${key}:first`));
        const later=R.choose(profile,E.unit(`${key}:later`),first);
        const final=R.choose(profile,E.unit(`${key}:final`),later);
        return {first,later,final};
    };
    E.newThread = function ({kind,survivor,other,day,originId,profile}) {
        // An adult may mourn a child they actually knew as family. This is
        // strictly a non-romantic absence account, not a youth relationship.
        if (!E.adult(survivor) || !other || (kind !== "taken" && Number(other.age)<18)) return null;
        const state=E.state();
        const id=`adult049:${kind}:${originId}:${survivor.id}`;
        if (state.threads.some(t=>t.id===id)) return null;
        const p=profile || E.profile(survivor,other,day);
        if (p.importance<34) return null; // An acquaintance is not a fabricated attachment.
        const feelings=Number(other.age)<18 && kind==="taken"
            ? {first:"missing",later:"unfinished",final:"missing"} : E.emotions(p,id);
        const thread={id,kind,survivorId:survivor.id,otherId:other.id,
            originId,day,profile:p,feelings,nextPhase:0};
        state.threads.push(thread);
        return thread;
    };
    E.captureBeforeCompaction = function (missing,day) {
        if (!missing || missing.disappearance?.by!=="burners") return 0;
        const possible=[];
        // Links are still intact here. The archival compactor removes the
        // taken person's links; after that it is too late to reconstruct them.
        for(const survivor of setup.NPCState.population()) {
            if (!E.adult(survivor) || survivor.id===missing.id || !S.present(survivor)) continue;
            const forward=setup.NPC.getLink(survivor,missing.id);
            const reverse=setup.NPC.getLink(missing,survivor.id);
            if (!forward && !reverse) continue;
            const profile=E.profile(survivor,missing,day);
            const roles=[...(forward?.roles||[]),...(reverse?.roles||[])];
            const kin=roles.some(r=>["spouse","partner","missingPartner","sibling","parent","child","guardian","ward"].includes(r));
            // Never turn casual contact with a child into adult attachment.
            if (Number(missing.age) < 18 && !roles.some(r =>
                ["parent","child","guardian","ward","sibling"].includes(r))) continue;
            if(profile.importance<34) continue;
            possible.push({survivor,profile,kin,score:profile.importance+(kin?30:0)});
        }
        // At most four named witnesses for one disappearance, not the whole
        // population. Ties use resident ids, not world RNG or array order.
        possible.sort((a,b)=>b.score-a.score||a.survivor.id.localeCompare(b.survivor.id));
        let made=0;
        for(const {survivor,profile} of possible.slice(0,4))
            if(E.newThread({kind:"taken",survivor,other:missing,day,
                originId:`burner200:taken:${missing.disappearance.dueDay}:${missing.id}`,profile}))made++;
        return made;
    };
    // The adult private-life producer is already the authoritative writer for
    // closeness and distance. An actual ending may become a later reflection;
    // a story about a young learner must never become adult-romantic fallout.
    const priorNote=L.note;
    L.note=function(e,phase,day,outcome=null){
        const beforeA=S.person(e.a),beforeB=S.person(e.b);
        const result=priorNote(e,phase,day,outcome);
        if(result && phase==="ending" && outcome==="distant"
            && E.adult(beforeA) && E.adult(beforeB)) {
            E.newThread({kind:"rift",survivor:beforeA,other:beforeB,day,originId:result.id});
            E.newThread({kind:"rift",survivor:beforeB,other:beforeA,day,originId:result.id});
        }
        return result;
    };
    E.phases = Object.freeze({taken:["first","later","final"],rift:["first","later"]});
    E.due = Object.freeze({taken:[1,6,16],rift:[3,12]});
    E.advance = function (day=E.day()) {
        const state=E.state();
        if(Number(state.lastDay||0)>=day) return 0;
        state.lastDay=day;
        let added=0;
        for(const thread of state.threads) {
            const phases=E.phases[thread.kind];
            if(!phases || thread.nextPhase>=phases.length)continue;
            const due=thread.day+E.due[thread.kind][thread.nextPhase];
            if(day<due)continue;
            const survivor=E.person(thread.survivorId),other=E.person(thread.otherId);
            if(!S.present(survivor)){
                if(survivor?.alive===false)thread.nextPhase=phases.length;
                continue; // Temporarily away is not a death or breakup.
            }
            if(thread.kind==="taken" && !(other?.alive===false && other.disappearance?.by==="burners"))continue;
            if(thread.kind==="rift" && (!S.present(other)))continue;
            const phase=phases[thread.nextPhase];
            const id=`${thread.id}:${phase}`;
            const mode=thread.feelings[phase];
            const existing=setup.EventLedger.findRecord(id);
            const rec=existing||S.record({id,source:"socialFabric021",family:"adultRelationship049",
                type:thread.kind==="taken"?"adultBondAfterSelection":"adultBondAfterDistance",
                threadId:thread.id,actorIds:[survivor.id],witnessIds:[survivor.id],knownTo:[],
                truth:{survivorId:survivor.id,otherId:other.id,kind:thread.kind,phase,mode,
                    originId:thread.originId,day:thread.day},
                impacts:[{type:"npcMemory",personId:survivor.id,memory:{
                    type:`adult049:${thread.kind}:${phase}`,valence:mode==="relieved"?1:mode==="distant"?0:-1,
                    weight:phase==="final"?5:3,tags:["relationship",thread.kind]}}]});
            if(rec){thread.nextPhase++;added++;}
        }
        // The ledger keeps the provenance; a short queue is enough to offer
        // dialogue. Do not add a second persistent population history.
        // If the player follows this adult story, preserve its speaking
        // context until every factual chapter has been heard, just as for
        // private lives and youth stories. Old unheard routine incidents
        // still expire; permanent departures remain permanent.
        const known=S.followedSocialThreads();
        state.threads=state.threads.filter(t=>{
            const phases=E.phases[t.kind];
            if(!phases)return false;
            const unfinished=known.has(`adultBond:${t.id}`) && phases.some(phase=>{
                const rec=setup.EventLedger.findRecord(`${t.id}:${phase}`);
                return rec && !setup.EventLedger.knows(rec.id,"player");
            });
            return unfinished || (day-t.day<=85 && t.nextPhase<phases.length+1);
        });
        // Retain followed threads beyond the normal cap; old unobserved
        // threads are evicted first and cannot push away a known storyline.
        const active=state.threads.filter(t=>known.has(`adultBond:${t.id}`));
        const ordinary=state.threads.filter(t=>!known.has(`adultBond:${t.id}`)).slice(-140);
        state.threads=[...active,...ordinary];
        for(const [key,at] of Object.entries(state.heard))
            if(day-Number(at)>100)delete state.heard[key];
        for(const [key,at] of Object.entries(state.lastHeard))
            if(day-Number(at)>30)delete state.lastHeard[key];
        return added;
    };
    const priorAdvance=S.advanceMaterialSocial;
    S.advanceMaterialSocial=function(day){return (priorAdvance(day)||0)+E.advance(day);};
    E.available = function (person) {
        if(!S.present(person) || Number(person.age)<18 || !setup.WorldState.hasSeenMap())return null;
        const day=E.day(),state=E.state();
        if(day-Number(state.lastHeard[person.id]||-100)<2)return null;
        const candidates=[];
        for(const thread of state.threads) {
            if(thread.survivorId!==person.id)continue;
            for(const phase of E.phases[thread.kind]){
                const id=`${thread.id}:${phase}`;
                const rec=setup.EventLedger.findRecord(id);
                const followed=S.playerFollowedThread(thread.id,"adultBond");
                if(!rec || (day-Number(rec.day)>(thread.kind==="taken"?60:28) && !followed)
                    || state.heard[`${person.id}:${id}`]
                    || setup.EventLedger.knows(rec.id,"player"))continue;
                if(rec.truth?.survivorId!==person.id || rec.truth?.otherId!==thread.otherId)continue;
                candidates.push({thread,phase,rec,other:E.person(thread.otherId)});
                break; // One personal moment at a time, in chronological order.
            }
        }
        return candidates.sort((a,b)=>Number(a.rec.day)-Number(b.rec.day)||a.rec.id.localeCompare(b.rec.id))[0]||null;
    };
    /* Spontaneous personal grief, grounded in already recorded adult049
     * events. An NPC does not have to wait for the player to click Ask.
     * This stays rare, speaker-specific and never reveals hidden news or
     * presumes a Burner captive is dead. The DOM observer records hearing. */
    E.spontaneous = function (person) {
        const account = E.available(person);
        if (!account || account.thread.kind !== "taken" || !account.other
            || account.other.disappearance?.by !== "burners") return null;
        const state = E.state();
        if (!state.spontaneous || typeof state.spontaneous !== "object") state.spontaneous = {};
        const day = E.day();
        if (day - Number(state.spontaneous[person.id] || -1000) < 5) return null;
        const importance = Number(account.thread.profile?.importance) || 0;
        if (importance < 40) return null;
        const session = setup.NPC.currentConversationSession(person);
        const chance = Math.min(0.62, 0.24 + importance / 500);
        const draw = setup.RNG.unitFrom(`adult049:spontaneous:${person.id}:${account.rec.id}:${day}:${session.serial}`);
        return draw < chance ? account : null;
    };
    E.spontaneousText = function (account) {
        if (!account?.other) return "";
        return setup.t(`adult049.${account.thread.kind}.${account.phase}.${account.rec.truth.mode}`, {
            other: E.name(account.other), when:S.when(account.rec.day)
        });
    };
    E.observeSpontaneous = function (result, visibleText, person) {
        if (!person || !result || typeof visibleText !== "string"
            || !String(result.text || "").includes(visibleText.trim()) && result.text !== visibleText) return false;
        const account = E.spontaneous(person);
        if (!account) return false;
        const line = E.spontaneousText(account);
        if (!line || !visibleText.includes(line) || !String(result.text || "").includes(line)) return false;
        if (!S.publishSpoken({eventId:account.rec.id,
            perception:{sourceId:person.id,firsthand:true,reliability:"personalAccount",
                key:`adult049.${account.thread.kind}.heard`},namedIds:[account.other.id]})) return false;
        const state = E.state();
        state.heard[`${person.id}:${account.rec.id}`] = E.day();
        state.lastHeard[person.id] = E.day();
        state.spontaneous[person.id] = E.day();
        return true;
    };
    setup.ConversationProviders.register({
        id:"adult049-spontaneous", priority:13,
        openingAddon(person) {
            const account=E.spontaneous(person);
            return account ? E.spontaneousText(account) : null;
        }
    });
    const prevGroups=S.actionGroups,prevAct=S.act,prevObserve=S.observeDisplayed;
    S.actionGroups=function(person){
        const groups=prevGroups(person),account=E.available(person);
        if(account){const action={id:`social021:adult049:hear:${account.rec.id}`,
            labelKey:"adult049.ask",cssClass:"is-discussion"};
            if(groups.length)groups[0].actions.push(action);
            else groups.push({headingKey:"conversation.category.discussion",actions:[action]});}
        return groups;
    };
    S.act=function(person,actionId){
        const id=String(actionId||"");
        if(!id.startsWith("social021:adult049:hear:"))return prevAct(person,actionId);
        const account=E.available(person);
        if(!account || id!==`social021:adult049:hear:${account.rec.id}` || !account.other)
            return {text:setup.t("social021.unavailable"),chronicle:false};
        const {thread,rec,other,phase}=account;
        const key=`adult049.${thread.kind}.${phase}.${rec.truth.mode}`;
        const text=setup.t(key,{other:E.name(other),when:S.when(rec.day)});
        return {text,chronicle:false,_adult049:{speakerId:person.id,otherId:other.id,
            recordId:rec.id,threadId:thread.id,day:E.day(),observed:false}};
    };
    S.observeDisplayed=function(result,visibleText,renderedPerson){
        const meta=result?._adult049;
        if(!meta)return prevObserve(result,visibleText,renderedPerson);
        if(!S.wasRenderedTo({result,visibleText,renderedPerson,meta,speakerId:meta.speakerId})
            || E.day()!==meta.day)return false;
        const speaker=E.person(meta.speakerId),account=E.available(speaker);
        if(!account || account.rec.id!==meta.recordId || account.thread.id!==meta.threadId
            || account.other?.id!==meta.otherId || !account.rec.actorIds.includes(speaker.id))return false;
        if(!S.publishSpoken({eventId:meta.recordId,perception:{sourceId:speaker.id,
            firsthand:true,reliability:"personalAccount",key:`adult049.${account.thread.kind}.heard`},
            namedIds:[meta.otherId]}))return false;
        const state=E.state();
        state.heard[`${speaker.id}:${meta.recordId}`]=E.day();
        state.lastHeard[speaker.id]=E.day();
        meta.observed=true;return true;
    };
})();
