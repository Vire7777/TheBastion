"use strict";
/* v0.2.097 — independent public challenges can unseat a REAL councillor.
 * Discontent is neither proof of a crime nor an instant numeric removal.
 * Two actual petitioners, cases, a colleague's endorsement, and a hearing. */
setup.CouncilAccountability=setup.CouncilAccountability||{};
(()=>{
 const A=setup.CouncilAccountability,C=setup.CouncilHouse;
 A.day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
 A.state=p=>{
  if(!p.accountability097||typeof p.accountability097!=="object")p.accountability097={lastHearingDay:0,hearing:null,history:[],recusals:{}};
  const s=p.accountability097;
  if(!Array.isArray(s.history))s.history=[];
  if(!s.recusals||typeof s.recusals!=="object")s.recusals={};
  return s;
 };
 A.qualifiedCases=p=>(p.civicAffairs093?.cases||[]).filter(c=>c&&["declined","blocked"].includes(c.status)
    &&c.petitionerId&&A.day()-Number(c.closedDay||c.day)<=45
    &&C.isCouncilEligible(setup.NPC.personById(c.petitionerId)));
 A.sponsors=(p,targetId)=>p.councilIds.filter(id=>id!==targetId)
  .map(id=>setup.NPC.personById(id)).filter(C.isCouncilEligible)
  .filter(m=>Number(m.personality?.empathy??50)>=55&&Number(m.personality?.courage??50)>=50);
 A.open=function(p){
  const s=A.state(p),today=A.day();
  if(s.hearing?.status==="open"||today-Number(s.lastHearingDay)<45)return false;
  // Collective executive responsibility: only a living NPC occupying chair,
  // not a random member who had no part in the decisions.
  const targetId=p.chairId;
  if(!targetId||targetId==="player"||!p.councilIds.includes(targetId))return false;
  const target=setup.NPC.personById(targetId);
  if(!C.isCouncilEligible(target))return false;
  const cases=A.qualifiedCases(p);
  const distinct=[...new Set(cases.map(c=>c.petitionerId))];
  if(cases.length<2||distinct.length<2)return false;
  const sponsors=A.sponsors(p,targetId);
  if(!sponsors.length)return false;
  s.hearing={id:`council-account097:${today}:${targetId}`,status:"open",day:today,dueDay:today+3,
   targetId,caseIds:cases.map(c=>c.id).slice(-4),petitionerIds:distinct.slice(0,6),
   sponsorId:sponsors[0].id,playerBallot:null,ballots:[],removed:false};
  s.lastHearingDay=today;
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:s.hearing.id,
   source:"councilAccountability097",family:"councilCivic",type:"publicAccountabilityHearing",
   actorIds:[targetId,sponsors[0].id,...distinct.slice(0,6)],knownTo:[],
   truth:{targetId,caseIds:s.hearing.caseIds.slice(),sponsorId:sponsors[0].id}});
  // Publish the existence of a hearing, never confidential names or testimony.
  C.publicNotice103?.(s.hearing.id, "accountability", "open", 8);
  return true;
 };
 A.canVote=()=>{
  const p=C.ensurePolitics(),h=A.state(p).hearing;
  return Boolean(p.playerCouncilSeat&&h?.status==="open"&&!h.playerBallot
    &&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours());
 };
 A.vote=choice=>{
  if(!["remove","retain"].includes(choice)||!A.canVote())return false;
  const p=C.ensurePolitics();A.state(p).hearing.playerBallot=choice;
  setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
 };
 A.resolve=p=>{
  const s=A.state(p),h=s.hearing;
  if(!h||h.status!=="open"||A.day()<h.dueDay)return false;
  const target=setup.NPC.personById(h.targetId);
  const voters=p.councilIds.filter(id=>id!==h.targetId).map(id=>setup.NPC.personById(id)).filter(C.isCouncilEligible);
  const targetEm=Number(target?.personality?.empathy??50),targetHon=Number(target?.personality?.honesty??50);
  // An honest, well-regarded head can retain office even amid genuine scarcity.
  const ballots=voters.map(member=>{
   const views=member.personality||{};
   const remove=(Number(views.empathy??50)>=65 && targetEm<50)
       ||(Number(views.honesty??50)>=70 && targetHon<45)
       ||(member.id===h.sponsorId && targetEm<60);
   return {voterId:member.id,remove};
  });
  if(p.playerCouncilSeat&&["remove","retain"].includes(h.playerBallot))
   ballots.push({voterId:"player",remove:h.playerBallot==="remove"});
  h.ballots=ballots;
  const eligible=Number(voters.length)+(p.playerCouncilSeat?1:0);
  h.removed=eligible>=4&&ballots.filter(b=>b.remove).length>=Math.floor(eligible/2)+1;
  h.status="resolved";h.resolvedDay=A.day();
  if(h.removed&&p.councilIds.includes(h.targetId)){
   p.councilIds=p.councilIds.filter(id=>id!==h.targetId);
   if(target&&target.councilRole==="councillor")delete target.councilRole;
   if(p.chairId===h.targetId)p.chairId=null;
   s.recusals[h.targetId]=A.day()+90;
   p.councilSeatHistory=p.councilSeatHistory||[];
   p.councilSeatHistory.push({day:A.day(),reason:"publicRecall097",added:[],removed:[h.targetId],votes:ballots.slice()});
   p.councilSeatHistory=p.councilSeatHistory.slice(-24);
   setup.CouncilSuccession.reconcile(p);
  }
  s.history.push({id:h.id,day:A.day(),targetId:h.targetId,removed:h.removed,votes:ballots.slice()});
  s.history=s.history.slice(-12);
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:h.id+":decision",source:"councilAccountability097",
   family:"councilCivic",type:"publicAccountabilityDecision",actorIds:[h.targetId,...h.petitionerIds],
   knownTo:[],truth:{targetId:h.targetId,removed:h.removed,ballots:ballots.slice()}});
  C.publicNotice103?.(h.id+":decision", "accountability", h.removed?"removed":"retained", 12);
  return true;
 };
 A.onTimeStep=()=>{
  if(!setup.WorldState.hasSeenMap())return;
  const p=C.ensurePolitics(),s=A.state(p);
  if(s.hearing?.status==="open"){
   if(A.day()>=s.hearing.dueDay)A.resolve(p);
  }else A.open(p);
 };
 A.render=content=>{
  const p=C.ensurePolitics(),h=A.state(p).hearing;
  if(!h)return;
  const title=document.createElement("h3");title.textContent=setup.t("council.account097.title");content.appendChild(title);
  const target=setup.NPC.personById(h.targetId);
  const para=document.createElement("p");para.textContent=setup.t(h.status==="open"?"council.account097.pending":"council.account097.finished",{
   name:target?setup.NPC.revealPublicName(target):setup.t("ui.unknown"),date:setup.GameCalendar.formatDate(h.dueDay),
   result:setup.t(h.removed?"council.account097.removed":"council.account097.retained")});content.appendChild(para);
  if(A.canVote())for(const choice of ["retain","remove"])
   C.addButton(content,setup.t("council.account097.vote."+choice),()=>{
    setup.GameModal.close({silent:true});A.vote(choice);C.openPoliticsBoard();
   });
 };
 if(setup.WorldTimeHooks?.register)setup.WorldTimeHooks.register("councilAccountability097",()=>setup.CouncilDaily.once("councilAccountability097",A.onTimeStep),-5);
})();
