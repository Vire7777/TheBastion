export function registerCouncilDeepening097Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(36500+n,'v097 political deepening: '+label,fn);
 const C=setup.CouncilHouse,H=setup.CouncilHardship,R=setup.CouncilCrisis,
  K=setup.CouncilAccountability,D=setup.CouncilDiplomacy,M=setup.CouncilMandate,
  S=setup.CouncilSuccession,Q=setup.CouncilCampaign;
 let seq=0;
 const fresh=(day=60,player=false)=>{
  resetExpeditionWorld({day,hour:11,minute:0,locationId:11,money:100,
   infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
   rngState:{version:1,seed:'council097-'+(++seq),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';const p=C.ensurePolitics();
  if(player){p.councilIds.pop();p.playerCouncilSeat={sinceDay:day-3,via:'cooptation'};C.ensurePolitics();}
  return {p,people:setup.NPC.ensurePopulation()};
 };
 const noTime=fn=>{const original=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:30});
  try{return fn();}finally{setup.GameTime.advance=original;}};
 const adults=people=>people.filter(p=>C.isCouncilEligible(p));
 const makeHousing=(people,day=60)=>{
  const child=people.find(p=>p.alive!==false&&Number(p.age)<18);
  assert(child);
  for(const p of adults(people)){
   setup.NPCEconomy.profile(p).wallet=10;
   if(Number(p.homeLocation)===10)p.homeLocation=13;
  }
  const affected=adults(people).filter(p=>p.id!==child.id).slice(0,3);
  for(const p of affected){p.homeLocation=10;p.socialLinks=[{targetId:child.id,roles:['parent']}];
   setup.NPCEconomy.profile(p).wallet=0;}
  return affected;
 };
 const makePetitions=(p,people)=>{
  const names=adults(people).filter(x=>!p.councilIds.includes(x.id)).slice(0,3);
  const s=R.state();s.cases=[0,1].map(i=>({id:'real-grievance-'+i,kind:i?'labor':'housing',
   day:57+i,closedDay:58+i,status:'declined',petitionDay:57+i,
   petitionerId:names[i].id,affectedIds:names.map(x=>x.id),transfers:[]}));
  return names;
 };
 test(1,'housing risk requires actual dependent lower-district households and missing cash',()=>{
  const {people}=fresh(),affected=makeHousing(people);
  assert.deepEqual(affected.map(p=>p.id).sort(),H.needy('housing').map(p=>p.id).sort());
  assert.equal(H.evidence(people.find(x=>x.age<18),'housing'),false);
 });
 test(2,'housing relief moves existing wallets without minting tokens',()=>{
  const {people}=fresh(),affected=makeHousing(people);
  const donor=adults(people).find(p=>!affected.includes(p)&&Number(p.personality?.empathy??50)>=60);
  assert(donor);donor.personality.empathy=95;setup.NPCEconomy.profile(donor).wallet=80;
  const before=adults(people).reduce((sum,p)=>sum+Number(setup.NPCEconomy.profile(p).wallet),0);
  const actions=H.relief('housing',affected.map(p=>p.id));assert(actions.length>0);
  const after=adults(people).reduce((sum,p)=>sum+Number(setup.NPCEconomy.profile(p).wallet),0);
  assert.equal(after,before);assert(actions.every(x=>x.kind==='tokens'&&x.count>0));
 });
 test(3,'documented wage holds generate work crisis; Council can end actual holds',()=>{
  const {people}=fresh(),workers=adults(people).filter(p=>p.occupation!=='unemployed').slice(0,4);
  for(const p of workers){p.state.socialWageDockUntil=74;}
  assert(workers.every(p=>H.evidence(p,'labor')));
  const actions=H.relief('labor',workers.map(p=>p.id));assert.equal(actions.length,3);
  assert(actions.every(x=>x.kind==='wageHoldEnded'));
  assert(workers.slice(0,3).every(p=>p.state.socialWageDockUntil===59));
  assert.equal(H.relief('labor',workers.slice(0,3).map(p=>p.id)).length,0);
 });
 test(4,'shortages still cannot be resolved by creating food, wages or money',()=>{
  const {people}=fresh(),affected=makeHousing(people);
  for(const p of adults(people))if(!affected.includes(p))setup.NPCEconomy.profile(p).wallet=1;
  const c={id:'hardship97',kind:'housing',affectedIds:affected.map(p=>p.id),status:'petition',decisionDay:60};
  const orig=C.councilMembers;C.councilMembers=()=>[{personality:{empathy:100}}];
  try{assert(R.resolve(c));}finally{C.councilMembers=orig;}
  assert.equal(c.status,'blocked');assert.equal(c.transfers.length,0);
 });
 test(5,'petitions for housing can be made by a real affected resident without player service',()=>{
  const {people}=fresh(60);const affected=makeHousing(people);
  affected[0].personality.sociability=90;
  const c={id:'housing97',kind:'housing',affectedIds:affected.map(p=>p.id),status:'open',day:58};
  assert(R.autonomousPetition(c));assert.equal(c.status,'petition');assert.equal(c.petitionerId,affected[0].id);
 });
 test(6,'no autonomous removal from rumor, a numerical reputation meter or one complainant',()=>{
  const {p,people}=fresh();assert(!K.open(p));
  makePetitions(p,people);R.state().cases[1].petitionerId=R.state().cases[0].petitionerId;
  assert(!K.open(p));assert.equal(K.state(p).hearing,null);
 });
 test(7,'real petitions, colleague and hearing can remove a flawed chair, never a whole Council',()=>{
  const {p,people}=fresh(60),chair=setup.NPC.personById(p.chairId),initial=p.councilIds.slice();
  chair.personality.empathy=12;chair.personality.honesty=12;
  for(const id of initial.filter(x=>x!==chair.id)){
   const member=setup.NPC.personById(id);member.personality.empathy=92;member.personality.courage=92;
  }
  makePetitions(p,people);assert(K.open(p));assert.equal(p.councilIds.length,7);
  const hearing=K.state(p).hearing;assert.equal(hearing.targetId,chair.id);
  setup.WorldState.setClock(63,11,0);assert(K.resolve(p));assert(hearing.removed);
  assert.equal(p.councilIds.length,6);assert(!p.councilIds.includes(chair.id));
  assert(!p.chairId);assert(p.vacancy094?.status==='open');
  assert(!S.candidates(p).some(x=>x.id===chair.id));
  assert(!K.resolve(p));assert(!chair.councilRole);
 });
 test(8,'honest chair is not automatically condemned after two denied petitions',()=>{
  const {p,people}=fresh(60),chair=setup.NPC.personById(p.chairId);
  chair.personality.empathy=95;chair.personality.honesty=95;
  for(const id of p.councilIds.filter(x=>x!==chair.id)){
   const m=setup.NPC.personById(id);m.personality.empathy=75;m.personality.courage=75;
  }
  makePetitions(p,people);assert(K.open(p));setup.WorldState.setClock(63,11,0);
  assert(K.resolve(p));assert(!K.state(p).hearing.removed);assert.equal(p.councilIds.length,7);
 });
 test(9,'player councillor has only one ballot in a public accountability hearing',()=>{
  const {p,people}=fresh(60,true),chair=setup.NPC.personById(p.chairId);
  chair.personality.empathy=10;for(const id of p.councilIds.filter(x=>x!==chair.id)){
   setup.NPC.personById(id).personality.empathy=90;setup.NPC.personById(id).personality.courage=90;
  }
  makePetitions(p,people);assert(K.open(p));assert(K.canVote());assert(noTime(()=>K.vote('retain')));
  assert(!K.canVote());setup.WorldState.setClock(63,11,0);assert(K.resolve(p));
  assert.equal(K.state(p).hearing.ballots.filter(x=>x.voterId==='player').length,1);
 });
 test(10,'brokered consultation cannot invent a ballot or disclose the boss',()=>{
  const {p}=fresh(40,true);p.proposal.axis='contraband';const boss=setup.UnderworldCareer.peekBoss();
  assert(boss);assert(noTime(()=>M.consult()));assert.equal(p.consultation095.contactId,boss.id);
  const known=setup.UnderworldCareer.ensure().bossKnown;assert.equal(known,false);
  setup.WorldState.setClock(42,11,0);boss.personality.suspicion=10;
  assert(noTime(()=>M.readConsultation()));const initial=Number(p.proposal.publicPressure)||0;
  assert(D.canOffer('information'));assert(noTime(()=>D.offer('information')));
  assert.equal(p.proposal.publicPressure,initial+2);
  assert.equal(p.proposal.votes.length,0);assert.equal(setup.UnderworldCareer.ensure().bossKnown,false);
  assert(!D.canOffer('information'));
 });
 test(11,'a mafia delivery transfers one real unit and never changes Council membership',()=>{
  const {p,people}=fresh(40,true),boss=setup.UnderworldCareer.peekBoss();assert(boss);
  const poor=adults(people).find(person=>person.id!==boss.id);
  setup.NPCEconomy.ensure(boss);setup.NPCEconomy.ensure(poor);
  setup.NPCEconomy.changeStock(boss,'water',20);
  setup.NPCEconomy.changeStock(poor,'water',-20);
  p.civicAffairs093={cases:[{id:'aid1',kind:'water',status:'open',affectedIds:[poor.id]}],endorsements:[],requests:{},lastScanDay:40};
  assert(noTime(()=>M.consult()));setup.WorldState.setClock(42,11,0);
  boss.personality.suspicion=10;assert(noTime(()=>M.readConsultation()));
  const before=setup.NPCEconomy.stock(boss,'water')+setup.NPCEconomy.stock(poor,'water');
  assert(D.canOffer('delivery'));assert(noTime(()=>D.offer('delivery')));
  const after=setup.NPCEconomy.stock(boss,'water')+setup.NPCEconomy.stock(poor,'water');
  assert.equal(after,before);assert.equal(setup.NPCEconomy.stock(poor,'water'),1);
  assert.equal(p.councilIds.length,6);assert(!D.canOffer('delivery'));
 });
 test(15,'private backchannel receipt never exposes a hidden mafia boss as a visible actor',()=>{
  const {p,people}=fresh(40,true),boss=setup.UnderworldCareer.peekBoss();
  const poor=adults(people).find(person=>person.id!==boss.id);
  setup.NPCEconomy.ensure(boss);setup.NPCEconomy.ensure(poor);
  setup.NPCEconomy.changeStock(boss,'water',20);
  setup.NPCEconomy.changeStock(poor,'water',-20);
  p.civicAffairs093={cases:[{id:'private-aid-97',kind:'water',status:'open',affectedIds:[poor.id]}],endorsements:[],requests:{},lastScanDay:40};
  assert(noTime(()=>M.consult()));setup.WorldState.setClock(42,11,0);boss.personality.suspicion=10;
  assert(noTime(()=>M.readConsultation()));
  const original=setup.EventLedger.emit;let receipt=null;
  setup.EventLedger.emit=function(event){if(event?.type==='backchannelAgreement')receipt=event;return original.call(this,event);};
  try{assert(noTime(()=>D.offer('delivery')));}finally{setup.EventLedger.emit=original;}
  assert(receipt);assert(!receipt.actorIds.includes(boss.id));
  assert.equal(p.consultation095.delivery.fromId,boss.id);
 });
 test(12,'an old brokered agreement does not bind a dead boss or a replacement',()=>{
  const {p}=fresh(40,true);p.proposal.axis='contraband';
  const boss=setup.UnderworldCareer.peekBoss();assert(boss);assert(noTime(()=>M.consult()));
  setup.WorldState.setClock(42,11,0);boss.personality.suspicion=10;assert(noTime(()=>M.readConsultation()));
  boss.alive=false;assert.equal(D.canOffer('information'),false);
 });
 test(13,'candidate debates only a real rival physically present and only once',()=>{
  const {p}=fresh(40);const dead=setup.NPC.personById(p.councilIds[6]);dead.alive=false;
  const v=C.ensurePolitics().vacancy094;assert(v?.status==='open');v.candidatePlayer=true;
  const candidate=setup.NPC.personById(v.candidateIds[0]);assert(candidate);
  candidate.state.currentLocation=10;assert(!Q.canDebate(candidate.id,'solidarity'));
  candidate.state.currentLocation=11;
  assert(Q.canDebate(candidate.id,'solidarity'));
  assert(noTime(()=>Q.debate(candidate.id,'solidarity')));
  assert.equal(v.debates097.length,1);assert(!Q.canDebate(candidate.id,'order'));
  assert.equal(p.councilIds.length,6);
 });
 test(16,'pending resident petition searches the population only once daily, never every 15-minute step',()=>{
  const {people}=fresh(60),peopleIds=adults(people).slice(0,4).map(p=>p.id);
  const c={id:'check-once-097',kind:'housing',status:'open',day:58,affectedIds:peopleIds};
  const original=R.needy;let count=0;
  R.needy=()=>{count++;return [];};
  try{
   assert(!R.autonomousPetition(c));assert(!R.autonomousPetition(c));
   assert.equal(count,1);
   setup.WorldState.setClock(61,11,0);
   assert(!R.autonomousPetition(c));assert.equal(count,2);
  }finally{R.needy=original;}
 });
 test(14,'all four languages have each new mechanic and its result',()=>{
  fresh();for(const lang of ['en','fr','es','hu'])for(const key of [
   'council.affairs093.kind.housing','council.affairs097.decision.blocked',
   'council.account097.pending','council.account097.vote.remove',
   'council.diplomacy097.choice.delivery','council.diplomacy097.agreement.information',
   'council.campaign097.debate','council.campaign097.topic.solidarity'])
   assert(setup.translations[lang][key],lang+':'+key);
 });

 test(41,'editorial debates select eight witnessed or private scenes from saved facts',()=>{
  const {p}=fresh(40);const outgoing=setup.NPC.personById(p.councilIds[6]);
  outgoing.alive=false;
  const v=C.ensurePolitics().vacancy094;
  assert(v?.status==='open');v.candidatePlayer=true;
  const rival=setup.NPC.personById(v.candidateIds[0]);assert(rival);
  rival.state.currentLocation=10; // Only replay a past encounter; do not stage a new one.
  const oldT=setup.t;const keys=[];
  setup.t=function(key,vars){keys.push(key);return oldT(key,vars);};
  try{
   for(const topic of ['solidarity','order'])for(const reaction of ['agree','disagree'])
    for(const witnessed of [false,true]){
     v.debates097=[{rivalId:rival.id,day:39,topic,reaction,witnessIds:witnessed?[p.councilIds[0]]:[]}];
     keys.length=0;
     const host=h.context.document.createElement('div');Q.render(host);
     assert.equal(keys.find(key=>key.startsWith('council.campaign097.record.')),
      `council.campaign097.record.${topic}.${reaction}.${witnessed?'witnessed':'private'}`);
     assert(host.children.some(child=>child.tagName==='P'&&child.textContent.includes(setup.NPC.revealPublicName(rival))));
    }
  }finally{setup.t=oldT;}
 });
 test(42,'editorial debate retains legacy save fallback without fabricated spectators',()=>{
  const {p}=fresh(40);setup.NPC.personById(p.councilIds[6]).alive=false;
  const v=C.ensurePolitics().vacancy094;assert(v);v.candidatePlayer=true;
  const rival=setup.NPC.personById(v.candidateIds[0]);rival.state.currentLocation=10;
  v.debates097=[{rivalId:rival.id,day:39,topic:'solidarity',witnessIds:[]}];
  const oldT=setup.t;let seen=false;
  setup.t=function(key,vars){if(key==='council.campaign097.record')seen=true;return oldT(key,vars);};
  try{Q.render(h.context.document.createElement('div'));assert(seen);}finally{setup.t=oldT;}
 });
 test(43,'editorial founder memories and all debate variants exist in every locale',()=>{
  fresh(40);
  for(const lang of ['fr','en','es','hu']){
   for(const role of ['shelter','defense','supplies','food','negotiation','care']){
    for(let chapter=0;chapter<3;chapter++)assert(setup.translations[lang][`council.legacy101.${role}.${chapter}`]);
    assert(setup.translations[lang][`council.concord100.concern.${role}`]);
   }
   for(const topic of ['solidarity','order'])for(const reaction of ['agree','disagree'])
    for(const audience of ['private','witnessed']){
     const key=`council.campaign097.record.${topic}.${reaction}.${audience}`;
     const text=setup.translations[lang][key];
     assert(text,lang+':'+key);assert(text.includes('{name}'),lang+':'+key);
    }
  }
 });
}
