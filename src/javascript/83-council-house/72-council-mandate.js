"use strict";
/* v0.2.095 - one real seat, one ballot. No unilateral laws or fake money. */
setup.CouncilMandate=setup.CouncilMandate||{};
(()=>{
 const A=setup.CouncilMandate,C=setup.CouncilHouse;
 const inOffice=()=>setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours();
 A.canVote=()=>{const p=C.ensurePolitics();return Boolean(p.playerCouncilSeat&&inOffice()
    &&p.proposal&&p.proposal.status==="debate"&&!p.proposal.playerVote);};
 A.vote=function(choice){
  if(!["yes","no"].includes(choice)||!A.canVote())return false;
  const p=C.ensurePolitics(),v=p.proposal;v.playerVote=choice;
  setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:v.id+":playerBallot",source:"player",
    family:"councilCivic",type:"playerCouncilVote",knownTo:["player"],
    truth:{proposalId:v.id,choice}});
  return true;
 };
 A.canPropose=(axis,target)=>{
  const p=C.ensurePolitics(),proposal=p.proposal;
  return Boolean(p.playerCouncilSeat&&inOffice()&&proposal&&proposal.status==="debate"
   &&!proposal.playerProposed&&!proposal.speechUsed&&!proposal.playerVote
   &&Object.hasOwn(C.POLICY_AXES,axis)
   &&[-1,0,1].includes(Number(target))&&Number(p.laws[axis])!==Number(target)
   &&p.lastPlayerProposalWeek095!==proposal.week);
 };
 A.propose=function(axis,target){
  if(!A.canPropose(axis,target))return false;
  const p=C.ensurePolitics(),prior=p.proposal;
  const candidate=C.generateProposal(p,prior.week);
  // Use the existing formal Council proposal and seven-seat vote machinery.
  candidate.axis=axis;candidate.from=Number(p.laws[axis])||0;candidate.target=Number(target);
  candidate.id=`player-proposal095:${prior.week}:${axis}:${target}`;
  candidate.publicBase=C.publicBaseline(axis,candidate.from,candidate.target);
  candidate.playerProposed=true;candidate.playerStance=null;
  // generateProposal decorated a procedural NPC motion before the player
  // replaced it. The adopted motion is explicitly authored by the player.
  delete candidate.sponsorId098;
  delete candidate.motive098;
  delete candidate.crisisId098;
  candidate.voteAbsolute=prior.voteAbsolute;
  p.lastPlayerProposalWeek095=prior.week;
  setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:candidate.id+":presented",
    source:"player",family:"councilCivic",type:"playerPolicyProposal",
    knownTo:["player"],truth:{axis,target,week:prior.week}});
  return true;
 };
 A.canConsult=()=>{
  const p=C.ensurePolitics(),pr=p.proposal;
  const boss=setup.UnderworldCareer?.peekBoss?.();
  const active=(p.civicAffairs093?.cases||[]).some(x=>["open","petition"].includes(x.status));
  return Boolean(p.playerCouncilSeat&&inOffice()&&boss&&boss.alive!==false
   &&(active||["contraband","resources","borders"].includes(pr?.axis))
   &&(!p.consultation095||p.consultation095.status==="answered")
   &&(!p.lastConsultationDay095||Number(setup.WorldState.currentDay())-p.lastConsultationDay095>=14));
 };
 A.consult=()=>{
  if(!A.canConsult())return false;
  const p=C.ensurePolitics(),day=Number(setup.WorldState.currentDay())||1;
  const boss=setup.UnderworldCareer.peekBoss();
  p.consultation095={status:"pending",requestedDay:day,replyDay:day+2,contactId:boss.id};
  p.lastConsultationDay095=day;
  setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
  return true;
 };
 A.canReadConsultation=()=>{
  const p=C.ensurePolitics(),q=p.consultation095;
  return Boolean(p.playerCouncilSeat&&inOffice()&&q?.status==="pending"
   &&Number(setup.WorldState.currentDay())>=q.replyDay);
 };
 A.readConsultation=()=>{
  if(!A.canReadConsultation())return false;
  const p=C.ensurePolitics(),q=p.consultation095;
  const boss=setup.NPC.personById(q.contactId);
  q.status="answered";q.repliedDay=Number(setup.WorldState.currentDay())||1;
  q.accepted=Boolean(boss&&boss.alive!==false&&Number(boss.personality?.suspicion||50)<70);
  // Advice can shift debate slightly. The boss has NO ballot and cannot
  // invent food, tokens or exemptions from the Burners.
  // v097: no political influence until a real negotiation is accepted.
  setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
  return true;
 };
 A.render=function(content,p,proposal){
  if(!p.playerCouncilSeat)return;
  const consult=p.consultation095;
  if(A.canConsult()) C.addButton(content,setup.t("council.mandate095.consult"),()=>{
      setup.GameModal.close({silent:true});A.consult();C.openPoliticsBoard();});
  else if(A.canReadConsultation()) C.addButton(content,setup.t("council.mandate095.consult.read"),()=>{
      setup.GameModal.close({silent:true});A.readConsultation();C.openPoliticsBoard();});
  else if(consult?.status==="pending"){
      const note=document.createElement("p");note.textContent=setup.t("council.mandate095.consult.pending",{date:setup.GameCalendar.formatDate(consult.replyDay)});content.appendChild(note);
  }
  if(consult?.status==="answered"){
      const note=document.createElement("p");note.textContent=setup.t(consult.accepted?"council.mandate095.consult.answer":"council.mandate095.consult.refused");content.appendChild(note);
  }
  if(setup.CouncilDiplomacy?.render)setup.CouncilDiplomacy.render(content);
  const h=document.createElement("h3");h.textContent=setup.t("council.mandate095.title");content.appendChild(h);
  const intro=document.createElement("p");intro.textContent=setup.t("council.mandate095.explain");content.appendChild(intro);
  if(proposal&&proposal.status==="debate"){
   if(!proposal.playerVote){
    const row=document.createElement("div");row.className="central-action-list";
    for(const vote of ["yes","no"])
      C.addButton(row,setup.t("council.mandate095.vote."+vote),()=>{
        setup.GameModal.close({silent:true});A.vote(vote);C.openPoliticsBoard();
      },{disabled:!A.canVote(),disabledReason:setup.t("council316.reason.vote")});
    content.appendChild(row);
   } else {
    const cast=document.createElement("p");cast.textContent=setup.t("council.mandate095.cast",{
     choice:setup.t("council.mandate095.vote."+proposal.playerVote)});content.appendChild(cast);
   }
   // Twelve or more choices are intentionally collapsed on mobile.
   if(!proposal.playerProposed&&p.lastPlayerProposalWeek095!==proposal.week){
    const details=document.createElement("details"),summary=document.createElement("summary");
    summary.textContent=setup.t("council.mandate095.propose");details.appendChild(summary);
    for(const axis of Object.keys(C.POLICY_AXES)){
     const current=Number(p.laws[axis])||0;
     for(const target of [-1,0,1].filter(value=>value!==current)){
      const row=document.createElement("div");row.className="central-action-list";
      const pos=C.policyPositionId(axis,target);
      C.addButton(row,setup.t("council.mandate095.propose.option",{
       axis:setup.t("council.politics.axis."+axis),
       position:setup.t(`council.politics.position.${axis}.${pos}`)}),()=>{
        setup.GameModal.close({silent:true});A.propose(axis,target);C.openPoliticsBoard();
       },{disabled:!A.canPropose(axis,target),disabledReason:setup.t("council316.reason.proposal")});details.appendChild(row);
     }
    }
    content.appendChild(details);
   }
  }
 };
})();
