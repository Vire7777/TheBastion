/* SOUPIR v0.3.65 QA — independent, single-profile professional audit.
 * All career actions call player-facing domain APIs; no free promotions, XP,
 * stock, credentials, money, secret discoveries or resets of needs. */
import {createCareerBotV6} from '../benchmark-standard-v6/career-bot-v6.mjs';
import {prepareLegalCareerBuildV4} from '../benchmark-standard-v4/career-builds-v4.mjs';
import {playField} from './field-driver.mjs';
import {CAREER_BY_ID} from '../benchmark-standard-v3/profiles-v3.mjs';
const counter=(obj,key)=>obj[key]=(obj[key]||0)+1;
export function createProfessionalBotV9(S,State,career){
  const provider=String(career.adapter).split(':')[0],type=String(career.adapter).split(':')[1];
  const custom=['artiste','marchand-independant','expeditionnaire'].includes(career.id);
  // Independent merchant must earn legal market credentials before owning an
  // independent stall. Reuse the real wage-career path as a prerequisite.
  const preStall=career.id==='marchand-independant';
  const worker=preStall ? CAREER_BY_ID.marchand : career;
  const base=custom&&!preStall ? null : createCareerBotV6(S,State,{career:worker,development:'work-and-study'});
  const build=custom&&!preStall ? prepareLegalCareerBuildV4(S,career) : base.summary().professionalBuild;
  const stats={career:career.id,attempts:{},ok:{},blocked:{},errors:[],activities:0,professionalTalks:0,professionalTalkSuccess:0,caseSessions:0,casesReported:0,
     discoveredArtStudioDay:null,recipesMade:{},worksSold:0,marketOperations:0,expeditionEnrollments:0,expeditionsCompleted:0,fieldMissions:[],expeditionAppointments:[],entryBuild:build};
  const log=(name,ok)=>{counter(stats.attempts,name);counter(ok?stats.ok:stats.blocked,name);return !!ok};
  const place=(id,passage)=>{S.WorldState.setLocationId(id);State.passage=passage||S.World.location(id)?.passage||'BastionCentralSquare';S.NPC.updateAllLocations();};
  const talk=()=>{
    const p={central:S.CentralSquare,workshops:S.Workshops,myceliumWorks:S.MyceliumWorks,insectWorks:S.InsectWorks,warehouses:S.Warehouses,
      communalRestaurant:S.CommunalRestaurant,infirmary:S.InfirmaryDistrict}[provider];
    if(!p||typeof p.resolveWorkConversation!=='function'||typeof p.workConversationActions!=='function')return;
    let people=[];try{people=S.NPC.presentAt(career.location).filter(x=>x&&x.alive!==false&&Number(x.age)>=18&&S.NPC.isVisibleToPlayer(x));}catch{}
    const valid=people.filter(x=>{try{return p.workConversationActions(x).some(a=>a.id==='workTalk');}catch{return false;}});
    if(!valid.length){counter(stats.blocked,'noPresentCoworker');return;}
    const sup=provider==='central'?(type==='courier'?p.courierSupervisor():p.marketSupervisor()):provider==='insectWorks'?p.supervisor():p.supervisor?.(type);
    const target=valid.find(x=>x.id===sup?.id)||valid[0];
    try{const result=p.resolveWorkConversation(target,'workTalk');stats.professionalTalks++;log('workTalk',!!result?.text);}catch(e){stats.errors.push('workTalk: '+String(e).slice(0,200));}
  };
  const inspector=()=>{
    if(S.CouncilHouse.inspectorGrade()<1)return;
    place(11,'CouncilInvestigationsOffice');
    const careerState=S.CouncilHouse.inspectorCareer();
    const cases=S.CouncilHouse.currentCases().filter(c=>!c.advanced&&c.status==='open');
    if(!cases.length){counter(stats.blocked,'inspectorNoOpenCase');return;}
    const caseRecord=cases[0],def=S.CouncilHouse.caseDefinition(caseRecord);
    const next=(def?.steps||[]).flatMap(step=>S.CouncilHouse.caseAvailableMethods(caseRecord,step.id).map(option=>({step,option})))
      .sort((a,b)=>Object.keys(b.option.skills||{}).reduce((n,id)=>n+S.CharacterCreation.skillValue(id),0)-Object.keys(a.option.skills||{}).reduce((n,id)=>n+S.CharacterCreation.skillValue(id),0));
    if(next.length){const {step,option}=next[0];try{const result=S.CouncilHouse.resolveCaseChoice(caseRecord.id,option.id,true,step.id);log('inspectorInvestigate',result);if(result)stats.caseSessions++;}catch(e){stats.errors.push('investigation: '+String(e).slice(0,200));}}
    // The player UI permits filing a paid report after evidence from two
    // areas and four legitimate methods, even if the case lacks perfect
    // coverage. Requiring a perfect case artificially blocked the inspector.
    if(S.CouncilHouse.caseReportEligibleForPay(caseRecord)&&S.CouncilHouse.caseCanReport(caseRecord)){
      const suspects=S.CouncilHouse.caseSuspects(caseRecord);
      const choice=suspects[0];
      const reason=S.CouncilHouse.CASE_HYPOTHESES[caseRecord.templateId]?.reasons?.[0];
      if(choice&&reason){try{const result=S.CouncilHouse.resolveCase(caseRecord.id,choice,reason);if(log('inspectorReport',result))stats.casesReported++;}catch(e){stats.errors.push('caseReport: '+String(e).slice(0,200));}}
    }
    if(careerState.pendingPromotion!=null)log('inspectorPromotion',S.CouncilHouse.acceptInspectorPromotion());
  };
  const art=day=>{
    const A=S.ArtCareer,lower=S.LowerDistrict;
    place(10,'BastionLowerDistrict');
    if(!lower.ensure().knownPlaces.artStudio){
      // Discover only through the same 30-minute street exploration as the player.
      for(let i=0;i<2&&!lower.ensure().knownPlaces.artStudio;i++){try{lower.explore();log('artistStreetExplore',true);}catch(e){stats.errors.push('explore: '+String(e).slice(0,200));}}
    }
    if(lower.ensure().knownPlaces.artStudio&&stats.discoveredArtStudioDay==null)stats.discoveredArtStudioDay=day;
    if(lower.ensure().knownPlaces.junk&&lower.venueIsOpen('junk')){
      place(10,'BastionLowerJunkRoom');
      if(A.junkReady()&&S.Inventory.canAdd(1))log('artistJunkSearch',Boolean(A.searchJunk()));
    }
    place(2,'BastionExpeditionYard');
    if(S.ExpeditionYard.isOpen()){
      const missing=Object.entries(A.RECIPES).flatMap(([id,r])=>r.parts).filter(part=>A.available(part)<1);
      for(const id of [...new Set(missing)].slice(0,3))if(A.yardStock()[id]>0&&S.Economy.tokens()>=A.yardPrice(id)+5&&S.Inventory.canAdd(1))log('artistBuyYard',A.buyYard(id));
    }
    place(4,'BastionCentralSquare');
    if(S.CentralSquare.marketIsOpen()){
      const pending=A.state().works.filter(w=>w.status==='reseller'&&w.contract?.status==='pending'&&w.contract.dueDay<=day);
      if(pending.length)log('artistConsignmentReview',!!A.settleReseller());
      for(const work of A.homeWorks().slice(0,3)){
        const mode=A.state().sales>=3&&A.state().reputation>=3&&day%3===0?'consignment':'buyout';
        if(log('artistOffer',Boolean(A.offer(work.id,mode))))stats.worksSold++;
      }
    }
    if(lower.ensure().knownPlaces.artStudio){
      place(10,'BastionLowerArtStudio');
    }else if(S.Housing.ensure().assigned){place(10,'BastionHome');}
    else{counter(stats.blocked,'artistNoWorkshop');return;}
    if(!A.state().tools&&S.Economy.tokens()>=6)log('artistBuyTools',A.buyTools());
    const recipes=Object.keys(A.RECIPES),offset=(day-1)%recipes.length;
    const ordered=[...recipes.slice(offset),...recipes.slice(0,offset)];
    const recipe=ordered.find(id=>A.canCraft(id));
    if(recipe){const made=A.craft(recipe);if(log('artistCraft',!!made)){counter(stats.recipesMade,recipe);stats.activities++;}}
    else counter(stats.blocked,'artistNoAffordableRecipe');
  };
  const independentMarket=day=>{
    const C=S.CentralSquare;place(4,'BastionCentralSquare');
    // The legitimate independent-stall route requires prior market grade 2
    // and standing 30 (or a qualifying established artist), plus 120 tokens.
    // It cannot be bought on the first day by a newly created fence.
    if(!C.ensure().stall.owned){
      const cs=C.ensure().marketCareer;
      if(cs.grade<2||cs.standing<30){
        base.step(day);counter(stats.attempts,'marketEmploymentPrerequisite');
        if(cs.grade<2||cs.standing<30){counter(stats.blocked,'stallNeedsCareerStanding');return;}
      }
      if(!C.marketIsOpen())return counter(stats.blocked,'marketClosed');
      if(S.Economy.tokens()<C.STALL_PRICE){counter(stats.blocked,'stallSavingForPurchase');return;}
      if(!log('stallPurchase',C.buyStall()))return;
    }
    if(!C.marketIsOpen())return counter(stats.blocked,'marketClosed');
    const stock=C.ensure().stall.stock||[];
    if(stock.length<5){
      const carried=S.Economy.inventory().filter(id=>!String(id).startsWith('art107:')&&C.item(id)?.type==='item');
      if(carried.length){const ok=C.stockStallItem(carried[0]);log('stallStock',ok);stats.marketOperations+=Number(!!ok);}
      else counter(stats.blocked,'stallNoSellableItems');
    }
    const offer=C.ensure().stall.pendingOffer;
    if(offer){const ok=C.acceptStallOffer();log('stallAcceptOffer',ok);stats.marketOperations+=Number(!!ok);}
  };
  const expedition=()=>{
    const E=S.ExpeditionYard;place(2,'BastionExpeditionYard');
    let current=E.activePlayerEnrollment?.();
    if(!current){
      const board=E.ensure().expeditionCalendar?.expeditions||[];
      const now=E.currentAbsoluteMinute();
      // Pick a posted contract by relevant public skills, risk, travel time and
      // the next debt deadline; no inspection of hidden encounter data.
      const debt=S.Survival.medicalDebt(),due=S.Survival.medicalDebtNextAmount();
      const score=x=>{const def=E.entryDefinition(x),skills=def.skills||[];
        const skill=skills.reduce((sum,k)=>sum+S.CharacterCreation.effectiveSkillValue(k),0)/Math.max(1,skills.length);
        const risk={low:0,medium:1.2,high:2.5,extreme:4,lethal:4,coercion:4}[def.risk]??1;
        return skill-risk-(E.entryDepartureAbsolute(x)-now)/1440*.7;
      };
      const next=board.filter(x=>x.status==='scheduled'&&!E.manifestHasDeparted(x)&&E.remainingSeats(x)>0&&
        E.entryDepartureAbsolute(x)>now&&E.entryDepartureAbsolute(x)-now<3*1440&&Number(x.enrollmentRetryAfter||0)<=now&&
        (!due||debt.deadlineMinute>E.entryDepartureAbsolute(x)+(Number(x.estimatedHours)||1)*60*1.25))
        .sort((a,b)=>score(b)-score(a)||E.entryDepartureAbsolute(a)-E.entryDepartureAbsolute(b))[0];
      if(next){const result=E.enrollPlayer(next.id);stats.expeditionAppointments.push({event:'enrollment',id:next.id,mission:next.manifestId,now,departure:E.entryDepartureAbsolute(next),accepted:!!result?.accepted,reason:result?.reason||null});if(log('expeditionEnrollment',!!result?.accepted))stats.expeditionEnrollments++;}
      else counter(stats.blocked,'expeditionNoOpenEnrollment');
      current=E.activePlayerEnrollment?.();
    }
    if(!current){counter(stats.blocked,'expeditionEnrollmentUnavailable');return;}
    const departure=E.entryDepartureAbsolute(current),now=E.currentAbsoluteMinute();
    if(departure-now>60&&departure-now<=240){
      // Waiting at the actual yard until the published departure time costs
      // time and triggers the real survival, calendar and rent systems.
      S.GameTime.advance(Math.max(0,departure-30-now));
      place(2,'BastionExpeditionYard');
    }
    const ready=E.readyPlayerExpedition?.();
    if(!ready){stats.expeditionAppointments.push({event:'waiting',id:current.id,now:E.currentAbsoluteMinute(),departure});counter(stats.blocked,'expeditionAwaitingPublishedDeparture');return;}
    if(!log('expeditionDepart',E.beginPlayerExpedition(ready.id)))return;
    stats.expeditionAppointments.push({event:'departed',id:ready.id,now:E.currentAbsoluteMinute(),departure});
    const run=E.ensure().activeRun;
    if(!run?.field364){stats.errors.push('V9 expected the live field engine');throw Error('Missing live expedition checkpoint');}
    const F=E.Field364,P=S.ExpeditionLab,r=F.load(run);
    const pilot=playField(S,{strategy:'social',onAction:(name,ok)=>log('field:'+name,ok)});
    const record={entryId:run.entryId,mission:r.missionId,difficulty:r.difficulty,estimatedHours:r.estimatedHours364,actions:pilot.actions,steps:pilot.steps,ended:pilot.ended,reason:pilot.reason};
    stats.fieldMissions.push(record);
    if(!pilot.ended||!run.reportPrepared){stats.errors.push('Unresolved field run: '+pilot.reason);throw Error('Unresolved expedition; stop benchmark rather than simulate city life during expedition');}
    const report=E.completePlayerExpedition();
    Object.assign(record,{report:!!report,outcome:report?.outcome||run.outcome,minutes:report?.actualDurationMinutes??run.actualDurationMinutes,salary:report?.salary??0,rewards:report?.rewards||[],human:P.humanToll(r),material:r.mode==='hex'?r.materialResult:P.roadMaterial(r),objective:r.objectiveLoot??null,cargo:r.deliveredCargo??null,dialogues:r.companions363.records.length});
    if(log('expeditionComplete',!!report))stats.expeditionsCompleted++;

  };
  function step(day){
    const before=Number(S.Economy.tokens());
    try{
      if(career.id==='artiste')art(day);
      else if(career.id==='marchand-independant')independentMarket(day);
      else if(career.id==='expeditionnaire')expedition();
      else{
        base.step(day);
        if(provider==='councilHouse')inspector();
        else if(career.kind==='employment'&&day%2===0){place(career.location);talk();}
      }
    }catch(e){stats.errors.push('day'+day+': '+String(e.stack||e).slice(0,500));counter(stats.blocked,'adapterError');}
    if(S.Economy.tokens()!==before)stats.activities++;
  }
  function summary(){return {...stats,base:base?.summary()||null,artist:career.id==='artiste'?{
    created:S.ArtCareer.state().created,sales:S.ArtCareer.state().sales,revenue:S.ArtCareer.state().totalRevenue,
    studioKnown:!!S.LowerDistrict.ensure().knownPlaces.artStudio,recipesMade:{...stats.recipesMade}}
      :null,inspector:career.id==='inspecteur'?{
        grade:S.CouncilHouse.inspectorGrade(),shifts:S.CouncilHouse.inspectorCareer().shifts,standing:S.CouncilHouse.inspectorCareer().standing,
        casesReported:stats.casesReported}:null};}
  return {step,summary,stats};
}
