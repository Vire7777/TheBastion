"use strict";
/* v0.2.097 — a brokered reply, never the boss's secret identity or a vote.
 * A political promise gives no decree; supplies must already be held by an
 * adult contact in the actual underworld network. */
setup.CouncilDiplomacy=setup.CouncilDiplomacy||{};
(()=>{
 const D=setup.CouncilDiplomacy,C=setup.CouncilHouse,M=setup.CouncilMandate;
 D.day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
 D.broker=(boss)=>{
  const ids=[...(setup.PlayerState.section("underworldEthos071")?.crewIds||[]),
   ...(setup.PlayerState.section("housingRacketCase064")?.crewIds||[])];
  const person=ids.map(id=>setup.NPC.personById(id)).find(p=>p&&p.id!==boss?.id
   &&p.alive!==false&&Number(p.age)>=18);
  // A real bar owner can convey a request, but is not automatically a mafia member.
  return person||setup.LowerDistrict?.venueOwner?.("bar")||null;
 };
 const originalConsult=M.consult;
 M.consult=()=>{
  if(!M.canConsult())return false;
  const boss=setup.UnderworldCareer.peekBoss();
  if(!boss)return false;
  const broker=D.broker(boss);
  if(!originalConsult())return false;
  const q=C.ensurePolitics().consultation095;
  q.brokerId=broker?.id||null;
  q.agreement097=null;q.requestedByCouncil=true;
  return true;
 };
 D.canOffer=(choice)=>{
  const p=C.ensurePolitics(),q=p.consultation095;
  if(!p.playerCouncilSeat||!setup.CouncilCivic.inHall()||!setup.CouncilCivic.inHours()
     ||q?.status!=="answered"||q.agreement097||!["information","delivery","decline"].includes(choice))return false;
  if(choice==="decline")return true;
  // The CURRENT boss must survive. An old interlocutor's promise never binds a successor.
  const boss=setup.UnderworldCareer.peekBoss();
  if(!q.accepted||!boss||boss.id!==q.contactId)return false;
  if(choice==="information")return p.proposal?.status==="debate";
  return Boolean(D.supplyOpportunity(p,q));
 };
 D.supplyOpportunity=(p,q)=>{
  const broker=setup.NPC.personById(q.brokerId);
  const boss=setup.NPC.personById(q.contactId);
  const crewIds=new Set([...(setup.PlayerState.section("underworldEthos071")?.crewIds||[]),
    ...(setup.PlayerState.section("housingRacketCase064")?.crewIds||[])]);
  // Only actual gang members or the established boss can offer supplies.
  const suppliers=[broker,boss].filter(x=>x&&x.alive!==false&&Number(x.age)>=18
   &&(x.id===boss?.id||crewIds.has(x.id)));
  for(const c of p.civicAffairs093?.cases||[]){
   if(!["open","petition"].includes(c.status)||!["water","food"].includes(c.kind))continue;
   const recipient=(c.affectedIds||[]).map(id=>setup.NPC.personById(id)).find(x=>C.isCouncilEligible(x)&&setup.NPCEconomy.stock(x,c.kind)<=0);
   if(!recipient)continue;
   const giver=suppliers.find(x=>x.id!==recipient.id&&setup.NPCEconomy.stock(x,c.kind)>=(c.kind==="water"?2:3));
   if(giver)return {caseId:c.id,kind:c.kind,giver,recipient};
  }
  return null;
 };
 D.offer=choice=>{
  if(!D.canOffer(choice))return false;
  const p=C.ensurePolitics(),q=p.consultation095,day=D.day();
  if(choice==="delivery"){
   const movement=D.supplyOpportunity(p,q);
   if(!movement)return false;
   setup.NPCEconomy.changeStock(movement.giver,movement.kind,-1);
   setup.NPCEconomy.changeStock(movement.recipient,movement.kind,1);
   q.delivery={caseId:movement.caseId,fromId:movement.giver.id,toId:movement.recipient.id,kind:movement.kind,count:1};
   // The Council may receive help; it does not acquire a voice for the gang.
  }else if(choice==="information" && p.proposal?.status==="debate"){
   p.proposal.publicPressure=setup.Utils.clamp(Number(p.proposal.publicPressure||0)+2,-30,30);
   q.proposalId=p.proposal.id;
  }
  q.agreement097=choice;q.agreedDay=day;
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:`council097:diplomacy:${q.requestedDay}:${choice}`,
    source:"councilDiplomacy097",family:"councilCivic",type:"backchannelAgreement",
    actorIds:[q.brokerId,q.delivery?.toId].filter(Boolean),knownTo:["player"],
    truth:{choice,caseId:q.delivery?.caseId||null,proposalId:q.proposalId||null}});
  setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
  return true;
 };
 D.render=content=>{
  const p=C.ensurePolitics(),q=p.consultation095;
  if(!p.playerCouncilSeat||q?.status!=="answered")return;
  const h=document.createElement("h3");h.textContent=setup.t("council.diplomacy097.title");content.appendChild(h);
  const para=document.createElement("p");para.textContent=setup.t(q.agreement097?
   "council.diplomacy097.agreement."+q.agreement097:q.accepted?
   "council.diplomacy097.response":"council.diplomacy097.refused");content.appendChild(para);
  if(q.agreement097||!q.accepted)return;
  for(const choice of ["information","delivery","decline"]){
   if(!D.canOffer(choice))continue;
   C.addButton(content,setup.t("council.diplomacy097.choice."+choice),()=>{
    setup.GameModal.close({silent:true});D.offer(choice);C.openPoliticsBoard();
   });
  }
 };
})();
