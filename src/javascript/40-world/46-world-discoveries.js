"use strict";
/* Durable discoveries from ACTUAL expedition returns and physical Hum silences.
 * No second census/quest/ledger, no supernatural explanation asserted true.
 * A site is externally documented, NOT a teleportable Bastion map location.
 * No specimen or map is silently inserted into the player's inventory.
 */
setup.WorldDiscoveries = setup.WorldDiscoveries || {};
(() => {
    const D=setup.WorldDiscoveries, S=setup.SocialFabric;
    D.SPECIES=Object.freeze(["sawWingedLocusts","smokeHornets","cendriers"]);
    D.SITES=Object.freeze(["relay","depot","pump"]);
    D.state=()=>S.stream("worldDiscoveries042",{version:1,hum:[],finds:[],beliefs:[],lastAdvanceDay:0});
    D.day=()=>S.day();
    D.roll=key=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:world042:${key}`);
    D.find=id=>D.state().finds.find(f=>f.id===String(id))||null;
    D.belief=id=>D.state().beliefs.find(f=>f.id===String(id))||null;
    D.humIncident=id=>D.state().hum.find(h=>h.id===String(id))||null;
    D.cast=ids=>[...new Set((ids||[]).filter(Boolean))].map(id=>S.person(id)).filter(S.present);
    D.memo=(id,phase,actorIds,truth,locationId=2)=>{
        if(setup.EventLedger.has(id))return setup.EventLedger.findRecord(id);
        const actors=D.cast(actorIds).map(p=>p.id);
        return S.record({id,source:"world042",family:"worldDiscovery042",type:phase,
            actorIds:actors,witnessIds:actors,knownTo:[],locationId,truth,
            impacts:actors.slice(0,2).map(personId=>({type:"npcMemory",personId,
                memory:{type:`discovery042:${phase}`,valence:1,weight:4,tags:["discovery",phase]}}))});
    };
    D.recordHumSilence=function(state){
        if(!setup.WorldState.hasSeenMap())return null;
        const at=setup.WorldState.absoluteMinute();
        const s=D.state(),existing=s.hum.find(h=>h.at===at);
        if(existing)return existing;
        const current=setup.CommunityLife?.active();
        const h={id:`world042:hum:${at}`,at,day:D.day(),until:Number(state?.untilMinute)||at+180,
            publicId:current?.type==="humSilence"?current.id:null,observed:false};
        const rec=D.memo(h.id,"humStopped",[],{startAbsolute:at,untilAbsolute:h.until,
            publicId:h.publicId,interpretationProven:false},4);
        if(!rec)return null;
        s.hum.push(h);
        if(s.hum.length>24)s.hum.splice(0,s.hum.length-24);
        return h;
    };
    D.observeHum=function(){
        if(!setup.WorldState.hasSeenMap() || setup.HumActivity?.mode()!=="silence")return false;
        const now=setup.WorldState.absoluteMinute();
        const h=[...D.state().hum].reverse().find(h=>now>=h.at&&now<h.until);
        if(!h)return false;
        if(h.observed)return true;
        if(!setup.EventLedger.teach(h.id,"player",{sourceId:"physicalHum",firsthand:true,
            level:1,key:"hum042.physical"}))return false;
        h.observed=true;
        if (setup.Achievements) setup.Achievements.noteFlag("silentHum");
        return true;
    };
    D.recentHum=()=>[...D.state().hum].reverse().find(h=>h.observed&&D.day()-h.day<=10)||null;
    D.newFind=function(report,kind){
        if(!report || !["specimen","map"].includes(kind)
            || !["success","exceptional","partial"].includes(report.outcome))return null;
        const at=Number(report.returnAbsolute);
        if(!Number.isFinite(at)||at<0)return null;
        const people=D.cast([report.leaderId,...(report.crewIds||[])]);
        if(!people.length)return null;
        const s=D.state(),id=`world042:${kind}:${report.id}`;
        if(s.finds.some(f=>f.id===id))return D.find(id);
        const f={id,kind,reportId:report.id,expeditionId:report.expeditionId,
            day:Math.floor(at/1440)+1,ownerId:people[0].id,actorIds:people.map(p=>p.id),
            status:"found",phaseDay:Math.floor(at/1440)+1,
            evidenceLocation:2,
            term:kind==="specimen"?D.SPECIES[Math.floor(D.roll(`${id}:term`)*D.SPECIES.length)]:null,
            site:kind==="map"?D.SITES[Math.floor(D.roll(`${id}:site`)*D.SITES.length)]:null,
            verifiedBy:null,reviewExpeditionId:null,publicMeetingId:null};
        if(!D.memo(id,"discovered",f.actorIds,{kind,reportId:report.id,
            tentativeTerm:f.term,tentativeSite:f.site,evidenceCustody:f.ownerId,
            physicalEvidence:true,verified:false},2))return null;
        s.finds.push(f);
        report.worldDiscovery042=id; // Attach the new physical finding to a REAL completed return.
        return f;
    };
    D.planMapVerification=function(f){
        if(!f||f.kind!=="map"||!["found","examined","awaiting"].includes(f.status))return null;
        if(f.reviewExpeditionId)return f.reviewExpeditionId;
        const yard=setup.ExpeditionYard.ensure({skipRelics:true}),now=setup.WorldState.absoluteMinute();
        const suitable=yard.expeditionCalendar.expeditions.filter(e=>e.status==="scheduled"
            && e.manifestId==="salvageSweep" && !e.worldDiscoveryMap042
            && setup.ExpeditionYard.entryDepartureAbsolute(e)>now+60)
            .sort((a,b)=>setup.ExpeditionYard.entryDepartureAbsolute(a)-setup.ExpeditionYard.entryDepartureAbsolute(b))[0];
        if(!suitable)return null;
        suitable.worldDiscoveryMap042=f.id;
        f.reviewExpeditionId=suitable.id;
        f.status="awaiting";
        D.memo(`${f.id}:planned`,"verificationPlanned",[f.ownerId,...(suitable.crewIds||[])],
            {sourceId:f.id,expeditionId:suitable.id,locationUnknown:true},2);
        return suitable.id;
    };
    D.finishMap=function(f,report){
        if(!f||f.kind!=="map"||!report||report.expeditionId!==f.reviewExpeditionId
            ||["confirmed","ruined","unverified"].includes(f.status))return false;
        const favorable=["success","exceptional"].includes(report.outcome);
        const good=favorable && D.roll(`${f.id}:siteOutcome`)>=.24;
        f.status=good?"confirmed":favorable?"ruined":"unverified";
        f.verifiedBy=report.id;
        f.phaseDay=Math.floor(Number(report.returnAbsolute)/1440)+1;
        report.worldDiscoveryVerification042=f.id;
        D.memo(`${f.id}:checked`,"siteChecked",[f.ownerId,report.leaderId,...(report.crewIds||[])],
            {sourceId:f.id,inspectionReportId:report.id,outcome:f.status,
                siteKind:f.site,navigableOnBastionMap:false},2);
        return true;
    };
    D.onReportsDisplayed=function(reports){
        if(typeof document==="undefined"||!document.querySelector(".expedition-report-list"))return 0;
        let taught=0;
        for(const report of reports||[]){
            for(const id of [report.worldDiscovery042,
                report.worldDiscoveryVerification042&&`${report.worldDiscoveryVerification042}:checked`]){
                if(id&&setup.EventLedger.has(id)
                    && setup.EventLedger.teach(id,"player",{sourceId:report.id,
                        firsthand:false,level:1,key:"world042.report"})){
                    taught++;
                    if(setup.Achievements){
                        const base=String(id).replace(/:checked$/,""),finding=D.find(base);
                        if(finding)setup.Achievements.noteOnce("discoveries",finding.id,{kind:finding.kind,term:finding.term});
                    }
                }
            }
        }
        return taught;
    };
    D.reportText=function(report){
        if(report.worldDiscoveryVerification042){
            const f=D.find(report.worldDiscoveryVerification042);
            if(f)return setup.t(`world042.map.${f.status}`,{site:setup.t(`world042.site.${f.site}`)});
        }
        if(report.worldDiscovery042){
            const f=D.find(report.worldDiscovery042);
            if(f)return setup.t(`world042.report.${f.kind}`);
        }
        return "";
    };
    D.onReport=function(report,entry){
        if(!report||!entry||!setup.WorldState.hasSeenMap() || Number(report.returnAbsolute)<0)return report;
        if(entry.worldDiscoveryMap042){const f=D.find(entry.worldDiscoveryMap042);if(f)D.finishMap(f,report);}
        if(["success","exceptional"].includes(report.outcome)){
            if(report.manifestId==="huntingParty" && D.roll(`${report.id}:insect`) < .23)
                D.newFind(report,"specimen");
            if(report.manifestId==="salvageSweep" && !entry.worldDiscoveryMap042
                && D.roll(`${report.id}:map`)<.24)D.newFind(report,"map");
        }
        return report;
    };
    D.researcher=()=>setup.NPCState.population().filter(p=>S.present(p)
        && Number(p.age)>=18 && p.occupation==="insectKeeper")
        .sort((a,b)=>a.id.localeCompare(b.id))[0]||null;
    D.examineSpecimen=function(f,day){
        if(!f||f.kind!=="specimen"||f.status!=="found")return false;
        const owner=S.person(f.ownerId),expert=D.researcher();
        if(!S.present(owner)){f.status="lost";return true;}
        if(!expert)return false; // Nobody manufactures an entomologist to fill a story.
        f.expertId=expert.id;f.status="examined";f.phaseDay=day;
        D.memo(`${f.id}:examined`,"specimenExamined",[f.ownerId,expert.id],
            {sourceId:f.id,comparisonWithHavenTerm:f.term,identificationStillProvisional:true},5);
        return true;
    };
    D.concludeSpecimen=function(f,day){
        if(!f||f.kind!=="specimen"||f.status!=="examined")return false;
        if(!S.present(S.person(f.ownerId))||!S.present(S.person(f.expertId))){f.status="lost";return true;}
        const secure=D.roll(`${f.id}:handling`)>=.25;
        f.status=secure?"catalogued":"lost";f.phaseDay=day;
        D.memo(`${f.id}:concluded`,"specimenOutcome",[f.ownerId,f.expertId],
            {sourceId:f.id,status:f.status,comparisonWithHavenTerm:f.term,
                trulyNewSpeciesEstablished:false},5);
        return true;
    };
    D.founder=function(incident){
        const list=setup.NPCState.population().filter(p=>S.present(p)&&Number(p.age)>=18)
            .filter(p=>["humListeners","ashWitnesses","circle","lastFlame"]
                .includes(setup.NPC.ensureCultAffiliation(p)))
            .sort((a,b)=>a.id.localeCompare(b.id));
        if(!list.length)return null;
        return list[Math.floor(D.roll(`${incident.id}:founder`)*list.length)];
    };
    D.startBelief=function(incident,day){
        if(!incident||D.state().beliefs.some(b=>b.humId===incident.id))return null;
        const founder=D.founder(incident);if(!founder)return null;
        const fear=setup.NPCBehaviour.dimension(founder,"fearfulness");
        const risk=setup.NPCBehaviour.dimension(founder,"riskTolerance");
        const interpretation=fear>=60?"warning":risk>=62?"test":"promise";
        const b={id:`world042:belief:${incident.at}`,humId:incident.id,day,founderId:founder.id,
            interpretation,followers:[founder.id],critics:[],status:"whisper",lastStepDay:day,
            publicMeetingId:null};
        if(!D.memo(b.id,"interpretationProposed",[founder.id],{humId:incident.id,
            founderId:founder.id,interpretation,claimIsNotFact:true},Number(founder.homeLocation)||4))return null;
        D.state().beliefs.push(b);
        return b;
    };
    D.stepBelief=function(b,day){
        if(!b||["faded","fractured"].includes(b.status)||day-b.lastStepDay<3)return false;
        const founder=S.person(b.founderId);
        if(!S.present(founder)){b.status="faded";return true;}
        const followers=D.cast(b.followers),peers=setup.NPCState.population().filter(p=>S.present(p)
            && Number(p.age)>=18 && !b.followers.includes(p.id) && !b.critics.includes(p.id)
            && (Number(p.homeLocation)===Number(founder.homeLocation)
                || Number(p.workLocation)>0&&Number(p.workLocation)===Number(founder.workLocation)
                || (founder.socialLinks||[]).some(l=>l.targetId===p.id)))
            .sort((a,z)=>a.id.localeCompare(z.id));
        const candidate=peers[Math.floor(D.roll(`${b.id}:day:${day}`)*peers.length)];
        if(candidate){
            const fears=setup.NPCBehaviour.dimension(candidate,"fearfulness");
            const tolerance=setup.NPCBehaviour.dimension(candidate,"riskTolerance");
            const joins=D.roll(`${b.id}:decision:${candidate.id}:${day}`)<
                Math.max(.15,Math.min(.75,.38+(fears>65&&b.interpretation==="warning"?.20:0)
                    +(tolerance>65&&b.interpretation==="test"?.14:0)));
            if(joins&&b.followers.length<9){
                b.followers.push(candidate.id);
                S.link(founder,candidate,{trust:2,familiarity:2},{trust:2,familiarity:2});
                D.memo(`${b.id}:joined:${candidate.id}`,"beliefJoined",[founder.id,candidate.id],
                    {movementId:b.id,interpretsHumAs:b.interpretation,sourceHumId:b.humId,
                        remainsInOriginalCult:true},Number(founder.homeLocation)||4);
            } else {
                b.critics.push(candidate.id);
                D.memo(`${b.id}:critic:${candidate.id}`,"beliefDoubted",[candidate.id,founder.id],
                    {movementId:b.id,sourceHumId:b.humId,claimUnproven:true},Number(founder.homeLocation)||4);
            }
        }
        const old=b.status;
        if(b.followers.length>=4)b.status="circle";
        else if(day-b.day>=18)b.status="faded";
        else b.status="growing";
        b.lastStepDay=day;
        if(old!==b.status)D.memo(`${b.id}:state:${b.status}`,"beliefDeveloped",[founder.id,...b.followers.slice(-3)],
            {movementId:b.id,status:b.status,followers:b.followers.length,
                interpretationUnproven:true},Number(founder.homeLocation)||4);
        return true;
    };
    D.onPublicGathering=function(plan){
        if(!plan || plan.status!=="finished")return false;
        let related=null;
        if(plan.type==="insects")related=D.state().finds.find(f=>f.kind==="specimen"
            && [f.ownerId,f.expertId].some(id=>id&&(plan.participants||[]).includes(id)));
        if(plan.type==="expedition")related=D.state().finds.find(f=>f.kind==="map"
            && (plan.participants||[]).includes(f.ownerId));
        if(plan.type==="belief")related=D.state().beliefs.find(b=>(plan.participants||[]).includes(b.founderId));
        if(!related)return false;
        const id=`${related.id}:public:${plan.id}`;
        const result=D.memo(id,"discoveryPubliclyDiscussed",plan.actorIds||[],
            {linkedDiscoveryId:related.id,meetingId:plan.id,kind:plan.type},plan.locationId||4);
        if(result)related.publicMeetingId=plan.id;
        return Boolean(result);
    };
    D.advance=function(day=D.day()){
        if(!setup.WorldState.hasSeenMap() || day<=D.state().lastAdvanceDay)return 0;
        const state=D.state();state.lastAdvanceDay=day;
        let changed=0;
        for(const f of state.finds){
            if(f.kind==="specimen"&&f.status==="found"&&day-f.day>=3)changed+=Number(D.examineSpecimen(f,day));
            if(f.kind==="specimen"&&f.status==="examined"&&day-f.phaseDay>=5)changed+=Number(D.concludeSpecimen(f,day));
            if(f.kind==="map"&&f.status==="found"&&day-f.day>=2){
                f.status="examined";f.phaseDay=day;
                changed+=Number(Boolean(D.memo(`${f.id}:examined`,"mapExamined",[f.ownerId],
                    {sourceId:f.id,provisionalSite:f.site,notYetVerified:true},2)));
            }
            if(f.kind==="map" && ["found","examined","awaiting"].includes(f.status)
                && day-f.day>=3 && !f.reviewExpeditionId)D.planMapVerification(f);
        }
        for(const h of state.hum){
            if(day-h.day>=1 && day-h.day<=7 && !state.beliefs.some(b=>b.humId===h.id)){
                if(D.startBelief(h,day))changed++;
            }
        }
        for(const b of state.beliefs)if(D.stepBelief(b,day))changed++;
        return changed;
    };
    // Reuse the existing ordered world-time lifecycle, not another simulation clock.
    setup.WorldTimeHooks.register("worldDiscoveryDay042",()=>D.advance(D.day()),1);
    // Only the audio transition is minute-granular. All social development
    // is handled by the already-existing SocialFabric daily cadence.
    let lastSilence=null;
    setup.WorldTimeHooks.register("humAudioTransition042",()=>{
        if(typeof document==="undefined"||!setup.SceneAudio)return;
        const current=setup.SceneAudio.humSilenceActive();
        if(current!==lastSilence){lastSilence=current;setup.SceneAudio.sync();}
    },2);
})();
