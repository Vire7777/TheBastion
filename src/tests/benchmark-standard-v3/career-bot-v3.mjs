/* Benchmark V3 career observer. No career status, promotion, client or target
 * location is injected. Every professional operation goes through game APIs.
 * This is a QA clock, not a survival campaign or realistic travel clock. */
import {createCareerBotV2} from '../benchmark-standard-v2/career-bot-v2.mjs';
export function createCareerBotV3(setup,State,{career}){
 const adapter=career.adapter;
 const role=adapter==='artist'?'artiste':adapter==='politics'?'politique':adapter.startsWith('mafia:')?'mafieux':'habitue';
 const historical=createCareerBotV2(setup,State,{profile:role}); // initialization via legal character creation
 const stats={career:career.id,adapter,attempts:{},successes:{},blocked:{},daysActed:0,
  searches:[],foundTargets:0,failedTargetSearchDays:0,actualCollections:0,startTokens:Number(setup.Economy.tokens())||0};
 const count=(field,id)=>field[id]=(field[id]||0)+1;
 const log=(key,ok)=>{count(stats.attempts,key);if(ok)count(stats.successes,key);else count(stats.blocked,key);return !!ok;};
 const move=(day,hour,location,passage)=>{
  setup.WorldState.setClock(day,hour,0);
  setup.WorldState.setLocationId(location);
  State.passage=passage||setup.World.location(location)?.passage||'BastionCentralSquare';
  setup.NPC.updateAllLocations();
 };
 if(role==='habitue'&&career.occupation){
   const C=setup.CharacterCreation;
   log('creation.formerOccupation',C.selectOccupation(career.occupation));
   for(const skill of career.skills||[])for(let i=0;i<3;i++){
    if(C.skillPointsRemaining()<=0)break;
    if(C.skillCap(skill)>0&&C.skillValue(skill)<C.skillCap(skill))C.addSkillPoint(skill);
   }
 }
 function jobEmployment(s){return String(setup.WorldState.employment()||'none')!=='none'||!!setup.Careers.active();}
 function wage(day){
   const [provider,type]=adapter.split(':');
   move(day,9,career.location);
   const emp=jobEmployment();
   let ok=false;
   const S=setup;
   if(!emp){
    try{
     if(provider==='central'){
      const L=S.CentralSquare;
      const lead=L.careerLead(type);
      if(!lead?.discovered){log('job.lookForOffer',L.tryDiscoverEmployment('observation'));}
      const employer=L.careerEmployer(type);
      if(L.careerLead(type)?.discovered&&employer&&L.careerEmployerIsPresent(type)){
       const r=L.beginJobApplication(type,employer);
       ok=jobEmployment();
       if(!ok&&L.careerLead(type)?.applicationStage==='doubt'){
        L.answerRecruitmentDoubt(type,employer,'persuade');ok=jobEmployment();
       }
      }else count(stats.blocked,'employerAbsentOrUnknown');
     }else if(provider==='workshops')ok=S.Workshops.applyCareer(type);
     else if(provider==='insectWorks')ok=S.InsectWorks.applyCareer();
     else if(provider==='myceliumWorks')ok=S.MyceliumWorks.applyCareer(type);
     else if(provider==='communalRestaurant')ok=!!S.CommunalRestaurant.applyCareer(type)||jobEmployment();
     else if(provider==='warehouses')ok=S.Warehouses.applyCareer(type);
     else if(provider==='infirmary'){
       const I=S.InfirmaryDistrict;
       const jobId=type==='pharmacy'?'cleanTools':'boilBandages';
       if(I.ensure().pendingRecruitment?.type===type)ok=I.acceptRecruitment(type);
       else if(I.SMALL_JOBS[jobId] && I.isOpen()){
        I.doSmallJob(jobId,true);if(I.ensure().pendingRecruitment?.type===type)ok=I.acceptRecruitment(type);
       }else count(stats.blocked,'noInfirmaryCasualOffer');
     }else if(provider==='entranceBarracks'){
       ok=S.EntranceBarracks.applyForGuard();
       if(S.EntranceBarracks.ensure().application.status==='none' && !jobEmployment() &&
          S.EntranceBarracks.startRecruitmentQuiz){
         // A fixed cautious-answer policy; uses the publicly displayed options,
         // never the hidden score or the question.best field.
         S.EntranceBarracks.startRecruitmentQuiz();
         const cautious={burnersGate:'defend',closingGate:'close',crocheuseTrace:'alarm',
           alertCrowd:'direct',contaminatedArrival:'isolate',abandonedPost:'help',
           nightKnock:'verify',burnerExtra:'council',dangerousOrder:'signal',woundedOutside:'sendTwo'};
         for(let j=0;j<8&&S.EntranceBarracks._recruitmentQuiz;j++){
           const q=S.EntranceBarracks._recruitmentQuiz;
           const id=q.questions[q.index];
           const choice=S.EntranceBarracks.recruitmentAnswers(id).find(a=>a.id===cautious[id])
             ||S.EntranceBarracks.recruitmentAnswers(id)[0];
           if(!choice)break;
           S.EntranceBarracks.answerRecruitmentQuestion(id,{id:choice.id});
           S.EntranceBarracks.continueRecruitmentQuiz();
         }
         ok=jobEmployment();
       }
       if(!jobEmployment())count(stats.blocked,'recruitmentTestFailedOrNotAvailable');
     }else if(provider==='councilHouse'){
       const H=S.CouncilHouse;
       if(H.canApplyInspector()?.ok&&H.beginInspectorInterview()){
        for(let n=0;n<15&&H.inspectorCareer().application?.status==='interview';n++){
         const question=H.INSPECTOR_INTERVIEW[H.inspectorCareer().application.index];
         if(!question?.options?.length)break;
         H.answerInspectorInterview(question.options[0].id); // visible first response, not hidden quality
        }
       }
       ok=H.inspectorGrade()>=1;
     }
     log('job.apply',ok||jobEmployment());
    }catch(error){count(stats.blocked,'applicationError');stats.lastError=String(error.stack||error).slice(0,450);}
    return;
   }
   try{
    move(day,10,career.location);
    if(provider==='central')ok=type==='market'?S.CentralSquare.workMarketShift(true):S.CentralSquare.workCourierRoute(true);
    else if(provider==='workshops')ok=S.Workshops.workShift(type,true);
    else if(provider==='insectWorks')ok=S.InsectWorks.workShift();
    else if(provider==='myceliumWorks')ok=S.MyceliumWorks.workShift(type,true);
    else if(provider==='communalRestaurant')ok=S.CommunalRestaurant.workShift(type);
    else if(provider==='warehouses')ok=S.Warehouses.workShift(type);
    else if(provider==='infirmary')ok=S.InfirmaryDistrict.workShift(type,true);
    else if(provider==='entranceBarracks')ok=S.EntranceBarracks.workShift();
    else if(provider==='councilHouse'){
      // Inspections occur through office procedures, never through fake shifts.
      count(stats.blocked,'inspectorDutiesNotYetAutomated');return;
    }
    log('job.work',Boolean(ok));
    const s=S.Careers.active();
    if(s?.pendingPromotion!=null&&s.pendingPromotion>=0){
     const promotions={central:()=>S.CentralSquare.acceptPromotion(type),workshops:()=>S.Workshops.acceptPromotion(type),
       insectWorks:()=>S.InsectWorks.acceptPromotion(),myceliumWorks:()=>S.MyceliumWorks.acceptPromotion(type),
       communalRestaurant:()=>S.CommunalRestaurant.acceptPromotion(type),warehouses:()=>S.Warehouses.acceptPromotion(type),
       infirmary:()=>S.InfirmaryDistrict.acceptPromotion(type),entranceBarracks:()=>S.EntranceBarracks.acceptPromotion()};
     if(promotions[provider])log('job.promotion',promotions[provider]());
    }
   }catch(error){count(stats.blocked,'workError');stats.lastError=String(error.stack||error).slice(0,450);}
 }
 // Searches are observable visits, not a global lookup of NPC currentLocation.
 // Rotate neighborhoods and times. At lower venues inspect only the EXACT venue
 // in which the player is standing; an unseen/private target remains unseen.
 const PUBLIC=[10,4,7,8,9,5,6,2,3,1,11,12,13];
 const VENUES=[['lender','BastionLowerLender'],['blackMarket','BastionLowerMaterialDealer'],['bar','BastionLowerBar']];
 function findMissionTarget(day,m){
   const searchPattern=PUBLIC.map((id,index)=>id).slice();
   const offset=(day*3)%searchPattern.length;
   const stops=[];
   for(let i=0;i<6;i++){
    const location=searchPattern[(offset+i)%searchPattern.length];
    const hour=[8,11,14,17,19,21][i];
    stops.push({hour,location,passage:null,venue:null});
   }
   // Publicly accessible named lower venues are legitimate additional visits.
   // No assumption about the target's PRIVATE schedule or current location.
   for(let i=0;i<VENUES.length;i++){
    stops.push({hour:[10,16,20][i],location:10,passage:VENUES[i][1],venue:VENUES[i][0]});
   }
   // Check publicly visited places in chronological order, without magically
   // consulting the person's saved whereabouts or travelling backwards in time.
   stops.sort((a,b)=>a.hour-b.hour||a.location-b.location);
   for(const stop of stops){
    move(day,stop.hour,stop.location,stop.passage);
    if(stop.venue && !setup.LowerDistrict.venueIsOpen(stop.venue))continue;
    const visible=setup.NPC.presentAt(stop.location,stop.venue?{venue:stop.venue}:{includePrivate:false});
    const person=visible.find(p=>p.id===m.targetId&&p.alive!==false&&Number(p.age)>=18&&setup.NPC.isVisibleToPlayer(p));
    stats.searches.push({day,hour:stop.hour,location:stop.location,venue:stop.venue||null,found:!!person});
    if(person)return person;
   }
   return null;
 }
 function mafia(day){
   const U=setup.UnderworldCareer069;
   if(U.ensure().status!=='member'){
    // V2 used to automatically accept courier contracts right after joining.
    // V3 must not substitute those for a requested recouvrement/protection
    // specialization. Reproduce only V2's real contact, test, escort and
    // audience actions; do NOT auto-accept an unrelated courier mission.
    const E=setup.UnderworldEthos071,R=setup.UnderworldRecruitment072;
    move(day,1,10,'BastionLowerBar');
    const before=U.ensure();
    if(!U.barOpen()){count(stats.blocked,'gangBarClosed');return;}
    if(!E.introduced()){
      const contact=E.barContact();
      if(!contact)count(stats.blocked,'noPresentNetworkContact');
      else if(R.canAsk(contact)){
        if(!R.scene(contact))log('mafia.askForWork',Boolean(R.start(contact)));
        const scene=R.scene(contact);
        if(scene){
          const choice=scene.stage==='fee'?'reject':scene.stage==='counter'?'challenge'
            :scene.stage==='debt'?'refuseDebt':scene.stage==='secret'?'keepSecret':null;
          if(choice){R.resolve(contact,choice);log('mafia.recruitTrial',E.introduced());}
        }
      }else log('mafia.seekContact',Boolean(U.listen())&&E.introduced());
    }
    if(E.introduced()&&before.status==='outsider'&&day>=before.invitedDay){
      const escorted=U.openMeeting();
      if(escorted&&Number(setup.WorldState.locationId())===13){
        const arrivedHour=setup.WorldState.clock().hour;
        move(day,arrivedHour,13,'BastionUpperDistrict');
        const audience=U.openMeeting();
        log('mafia.audience',Boolean(audience&&before.metBoss));
        if(audience&&before.metBoss)log('mafia.join',U.join());
      }else count(stats.blocked,'awaitingRealEscort');
    }
    if(U.ensure().status!=='member')return;
   }
   const kind=adapter.slice(6);
   move(day,1,10,'BastionLowerBar');
   if(U.ensure().mission?.done)log('mafia.report',U.reportMission());
   if(U.canPromote())log('mafia.promotion',U.promote());
   if(!U.ensure().mission){
    const ok=U.startMission(kind);
    log('mafia.contract.'+kind,ok);
    if(!ok)count(stats.blocked,'rankOrContractUnavailable');
   }
   const m=U.ensure().mission;
   if(!m||m.done)return;
   if(!m.targetId){count(stats.blocked,'untargetedMissionNeedsSeparateAction');return;}
   const person=findMissionTarget(day,m);
   if(!person){stats.failedTargetSearchDays++;count(stats.blocked,'targetNotMetAfterDistrictVisits');return;}
   stats.foundTargets++;
   if(m.kind==='courier'){
    const wasDone=m.done;
    U.deliverCourier(person);
    log('mafia.deliverCourier',!wasDone&&m.done);
   }else if(['levy','protection','escortLevy'].includes(m.kind)){
    const wasDone=m.done;
    // The real NPC decides through the resolution system. A refusal is not a success.
    setup.UnderworldConsequences070.collect(person,'press');
    const done=!wasDone&&m.done;
    if(done)stats.actualCollections++;
    log('mafia.collect.'+m.kind,done);
   }else count(stats.blocked,'missionActionNotAutomated');
 }
 function unsupported(day){
   // Jobs are listed in the career matrix rather than silently dropped.
   // These adapters need genuine UI interactions before progression can be audited.
   count(stats.blocked,'adapterRequiresRealInteraction');
 }
 return {
  step(day){stats.daysActed++;if(adapter==='artist'||adapter==='politics')historical.step(day);
    else if(adapter.startsWith('mafia:'))mafia(day);
    else if(career.kind==='employment')wage(day);
    else unsupported(day);},
  summary(){return {...stats,endingTokens:Number(setup.Economy.tokens())||0,employment:setup.WorldState.employment(),
    activeCareer:setup.Careers.active()?.district||null,
    historical:(adapter==='artist'||adapter==='politics'||adapter.startsWith('mafia:'))?historical.summary():null,
    mafia:adapter.startsWith('mafia:')?(()=>{const s=setup.UnderworldCareer069.ensure();return{status:s.status,grade:s.grade,jobsCompleted:s.jobsCompleted,jobsFailed:s.jobsFailed,mission:s.mission?.kind||null};})():null};}
 };
}
