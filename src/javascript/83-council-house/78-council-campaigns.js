"use strict";
/* v0.2.097: a contested, witnessed debate with a living rival who is
 * physically present. Speech changes some councillors' support, not seats. */
setup.CouncilCampaign=setup.CouncilCampaign||{};
(()=>{
 const A=setup.CouncilCampaign,C=setup.CouncilHouse,S=setup.CouncilSuccession;
 A.day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
 A.canDebate=(id,topic)=>{
  const p=C.ensurePolitics(),v=p.vacancy094,person=setup.NPC.personById(id);
  return Boolean(v&&v.status==="open"&&v.candidatePlayer&&A.day()<v.decisionDay
   &&["solidarity","order"].includes(topic)&&v.candidateIds.includes(id)
   &&C.isCouncilEligible(person)&&Number(person.state?.currentLocation)===11
   &&setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours()
   &&!(v.debates097||[]).some(d=>d.rivalId===id));
 };
 A.debate=(id,topic)=>{
  if(!A.canDebate(id,topic))return false;
  const p=C.ensurePolitics(),v=p.vacancy094,rival=setup.NPC.personById(id);
  const openness=Number(rival.personality?.empathy??50);
  const discipline=Number(rival.personality?.discipline??50);
  const reaction=topic==="solidarity"?openness-discipline:discipline-openness;
  const witnessIds=p.councilIds.filter(memberId=>{
   const member=setup.NPC.personById(memberId);
   return C.isCouncilEligible(member)&&Number(member.state?.currentLocation)===C.LOCATION_ID;
  });
  const record={rivalId:id,day:A.day(),topic,reaction:reaction>=0?"agree":"disagree",
   witnessIds};
  v.debates097=v.debates097||[];v.debates097.push(record);
  setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
  if(setup.EventLedger?.emit)setup.EventLedger.emit({id:v.id+":debate:"+id,
    source:"councilCampaign097",family:"councilCivic",type:"candidateDebate",
    actorIds:[id,...witnessIds],knownTo:["player",`npc:${id}`,...witnessIds.map(id=>`npc:${id}`)],truth:{vacancyId:v.id,topic,personalReaction:record.reaction}});
  return true;
 };
 A.modifier=(member,v)=>{
  if(!v?.candidatePlayer||!Array.isArray(v.debates097))return 0;
  return Math.max(-8,Math.min(8,v.debates097.reduce((score,d)=>{
   if(!Array.isArray(d.witnessIds)||!d.witnessIds.includes(member.id))return score;
   const empathy=Number(member.personality?.empathy??50),discipline=Number(member.personality?.discipline??50);
   const favor=d.topic==="solidarity"?empathy-discipline:discipline-empathy;
   return score+(favor>8?3:favor< -8?-3:0);
  },0)));
 };
 A.render=content=>{
  const p=C.ensurePolitics(),v=p.vacancy094;
  if(!v||v.status!=="open"||!v.candidatePlayer)return;
  const h=document.createElement("h3");h.textContent=setup.t("council.campaign097.title");content.appendChild(h);
  const desc=document.createElement("p");desc.textContent=setup.t("council.campaign097.intro");content.appendChild(desc);
  for(const id of v.candidateIds){
   const rival=setup.NPC.personById(id);
   if(!C.isCouncilEligible(rival)||Number(rival.state?.currentLocation)!==11)continue;
   for(const topic of ["solidarity","order"]){
    if(!A.canDebate(id,topic))continue;
    C.addButton(content,setup.t("council.campaign097.debate",{
     name:setup.NPC.revealPublicName(rival),topic:setup.t("council.campaign097.topic."+topic)}),()=>{
      setup.GameModal.close({silent:true});A.debate(id,topic);setup.CouncilCivic.openBoard();
    });
   }
  }
  for(const item of v.debates097||[]){
   const person=setup.NPC.personById(item.rivalId);if(!person)continue;
   // Reuse the actual debate topic, rival reaction and councillors recorded
   // in the save: no invented spectators, new witnesses or changed effects.
   const valid=["solidarity","order"].includes(item.topic)
    &&["agree","disagree"].includes(item.reaction);
   const witnessed=Array.isArray(item.witnessIds)&&item.witnessIds.length>0;
   const key=valid?`council.campaign097.record.${item.topic}.${item.reaction}.${witnessed?"witnessed":"private"}`
    :"council.campaign097.record";
   const para=document.createElement("p");para.textContent=setup.t(key,{
    name:setup.NPC.revealPublicName(person),topic:setup.t("council.campaign097.topic."+item.topic)});content.appendChild(para);
  }
 };
})();
