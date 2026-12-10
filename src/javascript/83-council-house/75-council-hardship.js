"use strict";
/* v0.2.097: evidence-led housing insecurity and work-income cases.
 * Home districts are NOT tenancies: never claim an NPC has been evicted.
 * No fictional rent arrears, household capacity, wages or treasury. */
setup.CouncilHardship = setup.CouncilHardship || {};
(() => {
 const H=setup.CouncilHardship;
 const eligible=p=>setup.CouncilHouse.isCouncilEligible(p);
 const day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
 H.evidence=function(p,kind){
  if(!eligible(p))return false;
  if(kind==="housing"){
   // An actual dependent household, in the lower district and short of cash.
   // A district address alone is not proof of eviction or overcrowding.
   return Number(p.homeLocation)===10&&setup.NPCEconomy.dependentCount(p)>0
      &&Number(setup.NPCEconomy.profile(p).wallet)<=2;
  }
  if(kind==="labor"){
   // Documented unpaid wage hold, or loss of earnings after a Burner removal.
   // Unemployment alone does not imply a specific employer has withheld wages.
   const s=p.state||{};
   return (p.occupation!=="unemployed"&&Number(s.socialWageDockUntil)>=day())
     ||Number(s.burnerIncomeShockUntil)>=day();
  }
  return false;
 };
 H.needy=kind=>setup.NPC.ensurePopulation().filter(p=>H.evidence(p,kind));
 H.relief=function(kind,ids){
  const affected=[...new Set(ids||[])].map(id=>setup.NPC.personById(id))
    .filter(p=>H.evidence(p,kind)).slice(0,3);
  const actions=[];
  if(kind==="housing"){
   const excluded=new Set(ids);
   // Willing, living adult donors: solidarity costs real wallet balances.
   const donors=setup.NPC.ensurePopulation().filter(p=>eligible(p)&&!excluded.has(p.id)
    &&Number(p.personality?.empathy??50)>=60
    &&Number(setup.NPCEconomy.profile(p).wallet)>setup.NPCEconomy.target(p).reserve+3)
    .sort((a,b)=>String(a.id).localeCompare(String(b.id)));
   for(const recipient of affected){
    const giver=donors.find(p=>Number(setup.NPCEconomy.profile(p).wallet)>setup.NPCEconomy.target(p).reserve+3);
    if(!giver)break;
    const source=setup.NPCEconomy.profile(giver),dest=setup.NPCEconomy.profile(recipient);
    const count=Math.min(2,Math.max(0,Math.floor(source.wallet-setup.NPCEconomy.target(giver).reserve-3)));
    if(count<=0)continue;
    source.wallet-=count;dest.wallet=Math.min(setup.NPCEconomy.MAX_WALLET,Number(dest.wallet)+count);
    actions.push({fromId:giver.id,toId:recipient.id,kind:"tokens",count});
   }
  }else if(kind==="labor"){
   for(const worker of affected){
    // Income shock is a real hardship, but does not imply a recorded wage
    // withholding. An absent date must never become an invented release.
    if(!worker.state||worker.occupation==="unemployed"
        || !(Number(worker.state.socialWageDockUntil) >= day())) continue;
    const original=Number(worker.state.socialWageDockUntil);
    worker.state.socialWageDockUntil=day()-1; // release an already-recorded hold, not invent wages
    actions.push({fromId:null,toId:worker.id,kind:"wageHoldEnded",count:1,priorUntil:original});
   }
  }
  return actions;
 };
})();
