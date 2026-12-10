"use strict";
/* v0.2.096 - The chair needs the Council: seven actual votes, no decree.
 * Opposition is grounded in unmet petitions or real councillor convictions.
 * A player can lose the chair while retaining the Council seat. */
setup.CouncilLeadership=setup.CouncilLeadership||{};
(()=>{
 const A=setup.CouncilLeadership,C=setup.CouncilHouse;
 A.day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
 A.state=p=>{
  if(!p.leadership096||typeof p.leadership096!=="object")p.leadership096={
    lastReviewDay:0,coalitions:[],vote:null,contestation:null,history:[],lastCoalitionDay:0};
  const s=p.leadership096;
  if(!Array.isArray(s.coalitions))s.coalitions=[];
  if(!Array.isArray(s.history))s.history=[];
  return s;
 };
 A.isChair=p=>Boolean(p.playerCouncilSeat&&p.chairId==="player");
 A.validChair=p=>p.chairId==="player"?Boolean(p.playerCouncilSeat):
   Boolean(p.chairId&&p.councilIds.includes(p.chairId)&&C.isCouncilEligible(setup.NPC.personById(p.chairId)));
 A.coalitionModifier=(member,proposal,p)=>{
  if(!p)return 0; const s=A.state(p);
  const link=s.coalitions.find(x=>x.personId===member.id&&x.axis===proposal.axis&&A.day()<=x.untilDay);
  if(!link||!p.playerCouncilSeat)return 0;
  // Persuasion is capped at eight; a principled colleague may still disagree.
  return 8*(link.stance==="support"?1:-1);
 };
 A.canCoalition=(id,axis,stance)=>{
  const p=C.ensurePolitics(),s=A.state(p),member=setup.NPC.personById(id);
  return Boolean(p.playerCouncilSeat&&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours()
    &&p.councilIds.includes(id)&&C.isCouncilEligible(member)
    &&Object.hasOwn(C.POLICY_AXES,axis)&&["support","oppose"].includes(stance)
    &&s.lastCoalitionDay!==A.day()
    &&!s.coalitions.some(x=>x.personId===id&&x.axis===axis&&A.day()<=x.untilDay)
    &&(Number(member.playerRelation?.trust)||0)>=25
    &&(Number(member.playerRelation?.respect)||0)>=20);
 };
 A.coalition=(id,axis,stance)=>{
  if(!A.canCoalition(id,axis,stance))return false;
  const p=C.ensurePolitics(),s=A.state(p);
  s.coalitions.push({personId:id,axis,stance,sinceDay:A.day(),untilDay:A.day()+20});
  s.coalitions=s.coalitions.filter(x=>x.untilDay>=A.day()).slice(-12);
  s.lastCoalitionDay=A.day();
  // One-time UI feedback only. This is not part of a save, a promise of a
  // specific ballot, or evidence that the councillor was physically in the hall.
  const member=setup.NPC.personById(id);
  const voice=setup.CouncilPolitics?.voice?.(member)||"cautious";
  A.lastCoalitionNotice={day:A.day(),axis,stance,
    voice:["compassionate","stern","cautious"].includes(voice)?voice:"cautious",
    name:member?setup.NPC.revealPublicName(member):""};
  const notice=A.lastCoalitionNotice;
  if (setup.ActionResults?.note && notice.name) {
    setup.ActionResults.note({
      key:`council.leadership096.coalition.result.${notice.voice}.${notice.stance}`,
      values:{name:notice.name,axis:setup.t("council.politics.spokenAxis."+axis)},
      tone:"neutral",_actionResultNoLedger318:true
    },"CouncilLeadership096");
    if(setup.ActionResults._transaction)notice._actionModal318=true;
  }
  setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
  return true;
 };
 A.beginVote=(p,reason,challenger)=>{
  const s=A.state(p);
  if(s.vote?.status==="pending")return false;
  const candidates=[p.chairId,challenger].filter((id,i,a)=>id&&a.indexOf(id)===i)
    .filter(id=>id==="player"?Boolean(p.playerCouncilSeat):p.councilIds.includes(id));
  if(!candidates.length){candidates.push(...p.councilIds.slice(0,2));}
  if(candidates.length<2){
    const alt=p.councilIds.find(id=>!candidates.includes(id));if(alt)candidates.push(alt);
  }
  s.vote={id:`council-chair096:${A.day()}:${s.history.length}`,status:"pending",day:A.day(),
    dueDay:A.day()+3,reason,candidateIds:candidates,ballots:[],playerBallot:null};
  C.publicNotice103?.(s.vote.id + ":announced", "vote", null, 4, s.vote.dueDay);
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:s.vote.id,
     source:"councilLeadership096",family:"councilCivic",type:"leadershipChallenge",
     actorIds:candidates.filter(id=>id!=="player"),knownTo:[],truth:{reason,candidateIds:candidates}});
  return true;
 };
 A.canChallenge=()=>{
  const p=C.ensurePolitics(),s=A.state(p),c=p.civic||{actions:[]};
  return Boolean(p.playerCouncilSeat&&!A.isChair(p)&&A.validChair(p)
   &&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours()
   &&(!s.vote||s.vote.status!=="pending")
   &&(c.sponsorId||s.coalitions.filter(x=>x.untilDay>=A.day()).length>=2)
   &&(c.actions||[]).length>=5
   &&(!s.lastChallengeDay||A.day()-s.lastChallengeDay>=28));
 };
 A.challenge=()=>{
  if(!A.canChallenge())return false;
  const p=C.ensurePolitics(),s=A.state(p);
  if(!A.beginVote(p,"playerChallenge","player"))return false;
  s.lastChallengeDay=A.day();
  setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
  return true;
 };
 A.canBallot=()=>{
  const p=C.ensurePolitics(),s=A.state(p);
  return Boolean(p.playerCouncilSeat&&s.vote?.status==="pending"&&!s.vote.playerBallot
    &&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours());
 };
 A.ballot=id=>{
  if(!A.canBallot())return false;
  const p=C.ensurePolitics(),v=A.state(p).vote;if(!v.candidateIds.includes(id))return false;
  v.playerBallot=id;setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
 };
 A.resolve=(p)=>{
  const s=A.state(p),v=s.vote;if(!v||v.status!=="pending"||A.day()<v.dueDay)return false;
  const options=v.candidateIds.filter(id=>id==="player"?Boolean(p.playerCouncilSeat):
      p.councilIds.includes(id)&&C.isCouncilEligible(setup.NPC.personById(id)));
  if(!options.length){s.vote=null;return false;}
  const ballots=[];
  for(const id of p.councilIds){
   const member=setup.NPC.personById(id);if(!C.isCouncilEligible(member))continue;
   const choices=options.map(candidateId=>{
    if(candidateId==="player"){
     const civic=p.civic||{actions:[]};const rel=member.playerRelation||{};
     // A coopted newcomer must earn an actual governing coalition. Civic
     // activity opens the challenge, but no longer buys six automatic votes.
     const service=Math.min(12,(civic.actions||[]).length*1.2);
     const confidence=Math.min(100,Math.max(-100,Number(rel.trust)||0));
     const respect=Math.min(100,Math.max(-100,Number(rel.respect)||0));
     const committed=s.coalitions.some(x=>x.personId===member.id
        && x.stance==="support" && x.untilDay>=A.day());
     return {id:candidateId,score:18+service+confidence*0.16+respect*0.12
      +(civic.sponsorId===member.id?9:0)+(committed?50:0)};
    }
    const cand=setup.NPC.personById(candidateId);
    return {id:candidateId,score:(candidateId===member.id ? 1000 : C.foundingMerit(cand))+
      (candidateId===p.chairId?17:0)+
      (p.founderIds?.includes(member.id)&&candidateId===p.chairId?8:0)+
      (Number(member.workLocation)===Number(cand.workLocation)?7:0)};
   }).sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
   ballots.push({voterId:id,choiceId:choices[0].id});
  }
  if(p.playerCouncilSeat && v.playerBallot && options.includes(v.playerBallot))
    ballots.push({voterId:"player",choiceId:v.playerBallot});
  v.ballots=ballots;
  const counts={};for(const b of ballots)counts[b.choiceId]=(counts[b.choiceId]||0)+1;
  const results=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||String(a).localeCompare(String(b)));
  const winner=results[0]||options[0];
  // A challenged chair loses only if an alternative earns four of seven.
  const requiresMajority=v.reason!=="vacant"&&p.chairId&&options.includes(p.chairId);
  const outcome=requiresMajority && winner!==p.chairId && counts[winner]<4 ? p.chairId : winner;
  const previousChair=p.chairId;
  p.chairId=outcome;v.status="resolved";v.winnerId=outcome;v.resolvedDay=A.day();
  s.history.push({day:A.day(),reason:v.reason,chairId:outcome,ballots:ballots.slice()});
  s.history=s.history.slice(-12);
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:v.id+":resolved",source:"councilLeadership096",
    family:"councilCivic",type:"chairChosen",actorIds:ballots.filter(x=>x.voterId!=="player").map(x=>x.voterId),
    knownTo:[],truth:{reason:v.reason,chairId:outcome,ballots:ballots.slice()}});
  C.publicNotice103?.(v.id + ":result", "chair", outcome===previousChair ? "retained" : "changed", 10);
  return true;
 };
 A.recordRefusedBribe=function(memberId,proposalId){
  const p=C.ensurePolitics(),s=A.state(p),today=A.day();
  if(!p.playerCouncilSeat||!p.councilIds.includes(memberId))return false;
  if(!Array.isArray(s.refusedBribes))s.refusedBribes=[];
  if(s.refusedBribes.some(x=>x.memberId===memberId&&x.proposalId===proposalId))return false;
  s.refusedBribes.push({memberId,proposalId,day:today});
  s.refusedBribes=s.refusedBribes.filter(x=>today-x.day<=45).slice(-12);
  const credible=[...new Set(s.refusedBribes.filter(x=>today-x.day<=30)
      .map(x=>x.memberId).filter(id=>p.councilIds.includes(id)))];
  // Two rejected offers are cause for suspicion, not automatic removal.
  // A third recorded offer establishes a pattern that warrants a hearing.
  const recent=s.refusedBribes.filter(x=>today-x.day<=30);
  if(credible.length>=2 && recent.length>=3 && (!s.contestation || s.contestation.status!=="open")){
    s.contestation={status:"open",reason:"witnessedBribes",targetId:"player",
       witnessIds:credible,day:today,dueDay:today+3,response:null};
    if(setup.EventLedger?.emit)setup.EventLedger.emit({id:`council096:impeachment:${today}`,
       source:"councilLeadership096",family:"councilCivic",type:"impeachmentHearing",
       actorIds:credible,knownTo:["player",...credible],
       truth:{accused:"player",witnessIds:credible}});
  }
  return true;
 };
 A.canDefend=()=>{
  const p=C.ensurePolitics(),s=A.state(p),c=s.contestation;
  return Boolean(p.playerCouncilSeat&&c?.status==="open"&&c.targetId==="player"
    &&!c.response&&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours());
 };
 A.defend=()=>{
  if(!A.canDefend())return false;
  const p=C.ensurePolitics();A.state(p).contestation.response="contest";
  setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});return true;
 };
 A.resolveContestation=p=>{
  const s=A.state(p),c=s.contestation;
  if(!c||c.status!=="open"||A.day()<c.dueDay)return false;
  const votes=p.councilIds.map(id=>{
    const member=setup.NPC.personById(id),witness=c.witnessIds.includes(id);
    const convinced=witness||Number(member?.personality?.honesty||50)>=65;
    const defense=c.response==="contest"&&!witness&&Number(member?.playerRelation?.trust||0)>=60;
    return {voterId:id,remove:convinced&&!defense};
  });
  c.votes=votes;c.status="resolved";c.resolvedDay=A.day();
  c.removed=votes.filter(x=>x.remove).length>=4;
  if(c.removed){p.playerCouncilSeat=null;if(p.chairId==="player")p.chairId=null;
    s.coalitions=[];s.vote=null;
    setup.CouncilSuccession.reconcile(p);
  }
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:`council096:impeachment:${c.day}:resolution`,
     source:"councilLeadership096",family:"councilCivic",type:"impeachmentDecision",
     actorIds:c.witnessIds,knownTo:[],truth:{removed:c.removed,votes:votes.slice()}});
  return true;
 };
 A.discontentEvidence=p=>{
  const cases=p.civicAffairs093?.cases||[];
  return cases.filter(x=>["declined","blocked"].includes(x.status)&&A.day()-Number(x.closedDay||x.day)<=45);
 };
 A.onTimeStep=()=>{
  if(!setup.WorldState.hasSeenMap())return;
  const p=C.ensurePolitics(),s=A.state(p),today=A.day();
  s.coalitions=s.coalitions.filter(x=>x.untilDay>=today&&p.councilIds.includes(x.personId));
  if(s.contestation?.status==="open"&&today>=s.contestation.dueDay){
    A.resolveContestation(p);return;
  }
  if(s.vote?.status==="pending" && today>=s.vote.dueDay){A.resolve(p);return;}
  if(s.vote?.status==="pending")return;
  if(!A.validChair(p)){A.beginVote(p,"vacant",p.councilIds[0]);return;}
  if(today-s.lastReviewDay<30)return;
  s.lastReviewDay=today;
  // A real failed-petition history, not a purely numeric fame threshold.
  const refused=A.discontentEvidence(p);
  const chair=p.chairId;
  const challengers=p.councilIds.filter(id=>id!==chair)
      .map(id=>setup.NPC.personById(id)).filter(C.isCouncilEligible)
      .filter(person=>Number(person.personality?.ambition||50)>=65);
  if(refused.length>=2 && challengers.length){
      const challenger=challengers.sort((a,b)=>C.foundingMerit(b)-C.foundingMerit(a))[0];
      A.beginVote(p,"publicPetitions",challenger.id);
      const victim=refused.flatMap(x=>x.affectedIds||[]).map(id=>setup.NPC.personById(id)).find(C.isCouncilEligible);
      s.contestation={day:today,petitionerId:victim?victim.id:null,reason:"unansweredShortages"};
  }
 };
 A.canResign=()=>{
  const p=C.ensurePolitics();return Boolean(p.playerCouncilSeat&&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours());
 };
 A.resign=()=>{
  if(!A.canResign())return false;
  const p=C.ensurePolitics(),s=A.state(p);p.playerCouncilSeat=null;
  if(p.chairId==="player")p.chairId=null;
  s.coalitions=[];s.vote=null;
  setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
  // The vacated seat is addressed by the same cooptation machinery as a death.
  setup.CouncilSuccession.reconcile(p);
  return true;
 };
 A.render=(content,politics)=>{
  const s=A.state(politics),h=document.createElement("h3");h.textContent=setup.t("council.leadership096.title");content.appendChild(h);
  const chair=politics.chairId==="player"?setup.t("council.leadership096.you"):
    (politics.chairId&&setup.NPC.personById(politics.chairId)?setup.NPC.revealPublicName(setup.NPC.personById(politics.chairId)):setup.t("council.leadership096.unfilled"));
  const desc=document.createElement("p");desc.textContent=setup.t("council.leadership096.chair",{name:chair});content.appendChild(desc);
  if (politics.playerCouncilSeat && politics.chairId !== "player") {
    const warning = document.createElement("p");
    warning.className = "council-coalition-explanation";
    warning.textContent = setup.t("council.leadership096.coalition.needSupport");
    content.appendChild(warning);
  }
  if(A.lastCoalitionNotice){
    const notice=A.lastCoalitionNotice;A.lastCoalitionNotice=null;
    if(notice.day===A.day()&&notice.name&&!setup.ActionResults.shouldHideInline(notice)){
      const result=document.createElement("p");result.className="central-result is-neutral";
      result.textContent=setup.t(`council.leadership096.coalition.result.${notice.voice}.${notice.stance}`,{
        name:notice.name,axis:setup.t("council.politics.spokenAxis."+notice.axis)});
      content.appendChild(result);
    }
  }
  const complaint=s.contestation;
  if(complaint?.status==="open"&&complaint.targetId==="player"){
    const p=document.createElement("p");p.textContent=setup.t("council.leadership096.impeachment",{date:setup.GameCalendar.formatDate(complaint.dueDay)});content.appendChild(p);
    if(A.canDefend())C.addButton(content,setup.t("council.leadership096.defend"),()=>{
      setup.GameModal.close({silent:true});A.defend();C.openPoliticsBoard();});
  }
  const vote=s.vote;
  if(vote?.status==="pending"){
   const pending=document.createElement("p");pending.textContent=setup.t("council.leadership096.vote.pending",{date:setup.GameCalendar.formatDate(vote.dueDay)});content.appendChild(pending);
   if(A.canBallot())for(const id of vote.candidateIds){
    const name=id==="player"?setup.t("council.leadership096.you"):(setup.NPC.personById(id)?setup.NPC.revealPublicName(setup.NPC.personById(id)):null);
    if(!name)continue;C.addButton(content,setup.t("council.leadership096.vote.choice",{name}),()=>{
       setup.GameModal.close({silent:true});A.ballot(id);C.openPoliticsBoard();});
   }
  } else if(A.canChallenge()) C.addButton(content,setup.t("council.leadership096.challenge"),()=>{
   setup.GameModal.close({silent:true});A.challenge();C.openPoliticsBoard();});
  if(setup.CouncilAccountability?.render)setup.CouncilAccountability.render(content);
  if(politics.playerCouncilSeat){
   const d=document.createElement("details"),summary=document.createElement("summary");summary.textContent=setup.t("council.leadership096.coalition");d.appendChild(summary);
   const proposal=politics.proposal,axis=proposal?.axis||"resources";
   for(const member of politics.councilIds.map(id=>setup.NPC.personById(id)).filter(C.isCouncilEligible)){
    if(!A.canCoalition(member.id,axis,"support"))continue;
    for(const stance of ["support","oppose"]){C.addButton(d,setup.t("council.leadership096.coalition.ask",{
      name:setup.NPC.revealPublicName(member),stance:setup.t("council.leadership096.stance."+stance)}),()=>{
        setup.GameModal.close({silent:true});A.coalition(member.id,axis,stance);C.openPoliticsBoard();});}
   }
   content.appendChild(d);
   if(A.canResign())C.addButton(content,setup.t("council.leadership096.resign"),()=>{
      setup.GameModal.close({silent:true});A.resign();C.openPoliticsBoard();});
  }
 };
 if(setup.WorldTimeHooks?.register)setup.WorldTimeHooks.register("councilLeadership096",()=>setup.CouncilDaily.once("councilLeadership096",A.onTimeStep),-6);
})();
