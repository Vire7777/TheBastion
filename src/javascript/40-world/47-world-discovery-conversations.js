"use strict";
/* ConversationProviders is the only action dispatcher; the existing rendered
 * observer is the only place that publishes knowledge or heard receipts.
 * Voice is built from actual affiliations, fears and the incident's truth.
 */
setup.WorldDiscoveryVoices=setup.WorldDiscoveryVoices||{};
(() => {
    const V=setup.WorldDiscoveryVoices,D=setup.WorldDiscoveries,S=setup.SocialFabric;
    V.eligiblePerson=person=>Boolean(S.present(person)&&setup.WorldState.hasSeenMap());
    V.heard=(id,speaker)=>setup.EventLedger.has(`${id}:heard:${speaker.id}`);
    V.subjectRecord=(f,person)=>{
        const candidates=f.kind==="specimen"
            ?[`${f.id}:concluded`,`${f.id}:examined`,f.id]
            :[`${f.id}:checked`,`${f.id}:planned`,`${f.id}:examined`,f.id];
        return candidates.map(id=>setup.EventLedger.findRecord(id))
            .find(r=>r && r.actorIds?.includes(person.id))||null;
    };
    V.beliefRecord=(b,person)=>{
        const options=[`${b.id}:state:${b.status}`,`${b.id}:joined:${person.id}`,
            `${b.id}:critic:${person.id}`,b.id];
        return options.map(id=>setup.EventLedger.findRecord(id))
            .find(r=>r && r.actorIds?.includes(person.id))||null;
    };
    V.available=function(person){
        if(!V.eligiblePerson(person))return [];
        const results=[];
        const h=D.recentHum();
        if(h&&!V.heard(h.id,person))results.push({id:`discoveries042:hum:${h.id}`,sourceId:h.id,
            recordId:h.id,labelKey:"world042.hum.ask",kind:"hum"});
        for(const f of [...D.state().finds].reverse()){
            if(D.day()-f.day>40 || (f.ownerId!==person.id && f.expertId!==person.id))continue;
            const record=V.subjectRecord(f,person);
            if(record&&!V.heard(record.id,person))results.push({id:`discoveries042:find:${f.id}:${record.id}`,
                sourceId:f.id,recordId:record.id,labelKey:`world042.${f.kind}.ask`,kind:"find"});
            if(f.kind==="map"&&f.ownerId===person.id&&!["confirmed","ruined","unverified"].includes(f.status)
                && !f.reviewExpeditionId && setup.EventLedger.knows(f.id,"player"))
                results.push({id:`discoveries042:verify:${f.id}`,sourceId:f.id,
                    recordId:f.id,labelKey:"world042.map.request",kind:"verify"});
            break;
        }
        for(const b of [...D.state().beliefs].reverse()){
            if(D.day()-b.day>45||![b.founderId,...b.followers,...b.critics].includes(person.id))continue;
            const rec=V.beliefRecord(b,person);
            if(rec&&!V.heard(rec.id,person))results.push({id:`discoveries042:belief:${b.id}:${rec.id}`,
                sourceId:b.id,recordId:rec.id,labelKey:"world042.belief.ask",kind:"belief"});
            break;
        }
        return results.slice(0,4);
    };
    V.tone=function(person,h){
        const belief=D.state().beliefs.find(b=>b.humId===h.id&&b.followers.includes(person.id));
        if(belief)return "follower";
        if(Number(person.age)<18)return "child";
        const affiliation=setup.NPC.ensureCultAffiliation(person);
        const fear=setup.NPCBehaviour.dimension(person,"fearfulness");
        const risk=setup.NPCBehaviour.dimension(person,"riskTolerance");
        if(fear>=72)return "fear";
        if(risk>=76 && fear<45)return "rational";
        if(affiliation==="ashWitnesses")return "ash";
        if(affiliation==="humListeners")return fear>=52?"fear":"listener";
        if(affiliation==="circle")return "circle";
        if(affiliation==="lastFlame")return "flame";
        return fear>=53?"fear":"hope";
    };
    V.text=function(kind,source,person){
        if(kind==="hum"){
            const key=V.tone(person,source);
            // A live silence is not a recollection: no claim that the Hum already returned.
            const live=setup.WorldState.absoluteMinute()<source.until
                && setup.SceneAudio?.humSilenceActive?.();
            if(live)return setup.t(`world043.hum.live.${key}`);
            const alternative=setup.NPC.stringHash(`${person.id}:${source.id}:voice043`) % 2===0;
            return setup.t(alternative?`world043.hum.after.${key}.alt`:`world042.hum.${key}`);
        }
        if(kind==="find"){
            const status=source.kind==="specimen"?source.status:source.status;
            const key=`world042.${source.kind}.${status}`;
            const site=setup.t(`world042.site.${source.site||"relay"}`);
            const term=source.term?setup.Canon.term(source.term):"";
            return setup.t(key,{term,site});
        }
        if(kind==="belief"){
            const founder=S.person(source.founderId);
            const isCritic=source.critics.includes(person.id);
            const isFounder=source.founderId===person.id;
            const voiceKey=isCritic?"world042.belief.critic"
                :isFounder?`world043.belief.founder.${source.status}`:`world042.belief.${source.status}`;
            return setup.t(voiceKey,
                {founder:founder?`${founder.firstName} ${founder.lastName}`:"",
                    count:source.followers.filter(id=>S.present(S.person(id))).length,
                    reading:setup.t(`world042.belief.reading.${source.interpretation}`)});
        }
        return "";
    };
    V.act=function(person,actionId){
        const offered=V.available(person).find(x=>x.id===actionId);
        if(!offered)return undefined;
        if(offered.kind==="verify"){
            const f=D.find(offered.sourceId);
            if(!f)return {text:setup.t("world042.unavailable"),chronicle:false};
            const assigned=D.planMapVerification(f);
            return {text:setup.t(assigned?"world042.map.request.ok":"world042.map.request.wait"),chronicle:false};
        }
        const source=offered.kind==="hum"?D.humIncident(offered.sourceId)
            :offered.kind==="find"?D.find(offered.sourceId):D.belief(offered.sourceId);
        const record=setup.EventLedger.findRecord(offered.recordId);
        if(!source||!record)return {text:setup.t("world042.unavailable"),chronicle:false};
        const reply=V.text(offered.kind,source,person);
        return {text:reply,chronicle:false,_world042:{sourceId:offered.sourceId,
            recordId:record.id,speakerId:person.id,day:D.day(),observed:false,kind:offered.kind}};
    };
    V.observeDisplayed=function(result,text,person){
        const meta=result?._world042;
        if(!meta||!S.wasRenderedTo({result,visibleText:text,renderedPerson:person,
            meta,speakerId:meta.speakerId})||D.day()!==meta.day)return false;
        const rec=setup.EventLedger.findRecord(meta.recordId),speaker=S.person(meta.speakerId);
        if(!rec||!S.present(speaker)||meta.kind!=="hum"&&!rec.actorIds?.includes(speaker.id))return false;
        if(meta.kind==="hum" && !D.humIncident(meta.sourceId)?.observed)return false;
        if(V.heard(rec.id,speaker))return false;
        if(!S.publishSpoken({eventId:rec.id,perception:{sourceId:speaker.id,firsthand:true,
            level:1,key:"world042.spoken"}}))return false;
        if(!S.record({id:`${rec.id}:heard:${speaker.id}`,source:"world042",family:"discoveryAccount042",
            type:"accountHeard",actorIds:[speaker.id],knownTo:["player"],
            truth:{eventId:rec.id,speakerId:speaker.id}}))return false;
        meta.observed=true;
        return true;
    };
    setup.ConversationProviders.register({id:"world-discoveries-042",priority:29,
        actionGroups(person){
            const actions=V.available(person).map(x=>({id:x.id,labelKey:x.labelKey,
                cssClass:"is-discussion"}));
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id){
            if(!String(id).startsWith("discoveries042:"))return undefined;
            return V.act(person,id)||{text:setup.t("world042.unavailable"),chronicle:false};
        }
    });
})();
