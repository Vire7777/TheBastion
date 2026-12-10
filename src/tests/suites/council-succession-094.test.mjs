export function registerCouncilSuccession094Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(36200+n,'v094 council succession: '+label,fn);
 const C=setup.CouncilHouse,A=setup.CouncilSuccession,V=setup.CouncilCivic;
 let seq=0;
 const fresh=(day=30)=>{
  resetExpeditionWorld({day,hour:11,minute:0,locationId:11,money:100,
  infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
  rngState:{version:1,seed:'politics094-'+(++seq),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';return C.ensurePolitics();
 };
 const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:30});try{return fn();}finally{setup.GameTime.advance=old;}};
 const vacancy=p=>{const dead=setup.NPC.personById(p.councilIds[6]);dead.alive=false;return C.ensurePolitics().vacancy094;};
 test(1,'no vacancy from a healthy seven-member Council',()=>{
  const p=fresh();assert.equal(A.seats(p),7);assert(!p.vacancy094);assert(!A.canStand());
 });
 test(2,'death opens a single real vacancy; no automatic successor on render',()=>{
  const p=fresh(),id=p.councilIds[2],dead=setup.NPC.personById(id);dead.alive=false;
  const v=C.ensurePolitics().vacancy094;assert(v&&v.status==='open');
  assert.equal(p.councilIds.length,6);assert(!p.councilIds.includes(id));
  for(let i=0;i<3;i++)C.ensurePolitics();assert.equal(p.councilIds.length,6);
 });
 test(3,'a player cannot stand without community work and an actual vacancy',()=>{
  const p=fresh(),v=vacancy(p);assert(v);
  assert(!A.canStand());noTime(()=>V.begin());assert(!A.canStand());
 });
 test(4,'candidate must collect services and sponsorship, then may stand',()=>{
  const p=fresh();noTime(()=>V.begin());vacancy(p);
  const civic=V.state();civic.actions=[{day:10,kind:'food',personId:'npc_a'},
   {day:11,kind:'listen',personId:'npc_b'},{day:12,kind:'water',personId:'npc_c'}];
  civic.sponsorId=p.councilIds[0];assert(A.canStand());assert(noTime(()=>A.stand()));
  assert(p.vacancy094.candidatePlayer);assert(!A.canStand());
  assert.equal(p.councilIds.length,6);
 });
 test(5,'council can appoint the player but must keep the six NPC councillors',()=>{
  const p=fresh();noTime(()=>V.begin());const original=p.councilIds.slice(0,6);vacancy(p);
  const c=V.state();c.actions=Array.from({length:15},(_,i)=>({day:i+1,kind:'food',personId:'npc_001'}));
  c.sponsorId=original[0];
  for(const id of original){const member=setup.NPC.personById(id);member.playerRelation={trust:90,respect:90};}
  const s=setup.CouncilCrisis.state();s.endorsements=setup.NPC.ensurePopulation().filter(x=>C.isCouncilEligible(x)&&!p.councilIds.includes(x.id)).slice(0,5).map(x=>({id:x.id,day:29}));
  assert(noTime(()=>A.stand()));setup.WorldState.setClock(p.vacancy094.decisionDay,11,0);C.ensurePolitics();
  assert.equal(p.vacancy094.status,'filled');assert.equal(p.vacancy094.winnerId,'player');
  assert(p.playerCouncilSeat);assert.deepEqual(p.councilIds,original);assert.equal(A.seats(p),7);
  for(let i=0;i<3;i++)C.ensurePolitics();assert.deepEqual(p.councilIds,original);
 });
 test(6,'no candidate survives: a vacancy is not filled by an invented NPC',()=>{
  const p=fresh(),v=vacancy(p);assert(v);
  v.candidateIds=[];const oldCandidates=A.candidates;A.candidates=()=>[];
  setup.WorldState.setClock(v.decisionDay,11,0);assert.equal(A.resolve(p),false);
  assert.equal(A.seats(p),6);assert.equal(v.status,'open');A.candidates=oldCandidates;
 });
 test(7,'all locales include candidacy interface labels',()=>{
  fresh();for(const lang of ['en','fr','es','hu'])for(const key of ['council.succession094.title','council.succession094.stand'])
    assert(setup.translations[lang][key],lang+key);
 });
}
