export function registerCouncilLeadership096Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(36400+n,'v096 council leadership: '+label,fn);
 const C=setup.CouncilHouse,A=setup.CouncilLeadership,V=setup.CouncilCivic;
 let seq=0;
 const fresh=(player=true,day=35)=>{
  resetExpeditionWorld({day,hour:11,minute:0,locationId:11,money:100,
  infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
  rngState:{version:1,seed:'politics096-'+(++seq),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';const p=C.ensurePolitics();
  if(player){p.councilIds.pop();p.playerCouncilSeat={sinceDay:day-4,via:'cooptation'};C.ensurePolitics();}
  return p;
 };
 const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:45});try{return fn();}finally{setup.GameTime.advance=old;}};
 test(1,'founding chair remains after ninety days; no automatic elections',()=>{
  const p=fresh(false,5),original=p.chairId;
  setup.WorldState.setClock(99,11,0);C.ensurePolitics();
  assert.equal(p.chairId,original);assert.equal(A.state(p).vote,null);
 });
 test(2,'standing for chair needs a Council seat and real service',()=>{
  const p=fresh(true);assert(!A.canChallenge());const civic=V.state();
  civic.actions=Array.from({length:10},(_,i)=>({day:20+i,kind:'food',personId:'npc_a'}));
  civic.sponsorId=p.councilIds[0];assert(A.canChallenge());
  assert(noTime(()=>A.challenge()));assert.equal(A.state(p).vote.status,'pending');
  assert(!A.canChallenge());
 });
 test(3,'player can become chair by a Council vote, not by decree',()=>{
  const p=fresh(true);const original=p.councilIds.slice();const civic=V.state();
  civic.actions=Array.from({length:15},(_,i)=>({day:10+i,kind:'food',personId:'npc_a'}));
  civic.sponsorId=original[0];for(const id of original)setup.NPC.personById(id).playerRelation={trust:95,respect:95};
  // Personal trust alone no longer guarantees chairmanship. Five councillors
  // have explicitly committed to a coalition before the challenge.
  A.state(p).coalitions=original.slice(0,5).map(id=>({personId:id,axis:'resources',stance:'support',untilDay:55}));
  assert(noTime(()=>A.challenge()));assert(noTime(()=>A.ballot('player')));
  setup.WorldState.setClock(38,11,0);
  assert(A.resolve(p));assert.equal(p.chairId,'player');assert(A.isChair(p));
  assert.equal(p.councilIds.length,6);assert.equal(A.state(p).vote.ballots.length,7);
  C.ensurePolitics();assert.equal(p.chairId,'player');
 });
 test(4,'a coalition needs an actual colleague and does not guarantee a vote',()=>{
  const p=fresh(true),m=setup.NPC.personById(p.councilIds[0]);
  m.playerRelation={trust:70,respect:60};
  const proposal=p.proposal;
  const before=C.voteScore(m,proposal,p);
  assert(A.canCoalition(m.id,proposal.axis,'support'));assert(noTime(()=>A.coalition(m.id,proposal.axis,'support')));
  const after=C.voteScore(m,proposal,p);
  assert.equal(after-before,8);assert(!A.canCoalition(m.id,proposal.axis,'support'));
  assert.equal(p.playerCouncilSeat!==null,true);
 });
 test(5,'a pattern of three refusals from two councillors opens a hearing',()=>{
  const p=fresh(true),members=p.councilIds.slice(0,2).map(id=>setup.NPC.personById(id));
  for(const m of members)m.personality={...m.personality,honesty:96};
  const v=p.proposal;assert.equal(noTime(()=>C.bribeCouncillor(members[0].id,'support',8)),false);
  assert.equal(A.state(p).contestation,null);
  assert.equal(noTime(()=>C.bribeCouncillor(members[1].id,'support',8)),false);
  assert.equal(A.state(p).contestation,null);
  assert(A.recordRefusedBribe(members[0].id,'independent_second_proposal'));
  const complaint=A.state(p).contestation;
  assert(complaint&&complaint.status==='open');assert.deepEqual(complaint.witnessIds,members.map(m=>m.id));
 });
 test(6,'proven misconduct can remove the player seat but never add an eighth',()=>{
  const p=fresh(true),original=p.councilIds.slice();p.chairId='player';
  for(const id of original)setup.NPC.personById(id).personality={...setup.NPC.personById(id).personality,honesty:95};
  A.recordRefusedBribe(original[0],'a');A.recordRefusedBribe(original[1],'a');
  A.recordRefusedBribe(original[0],'b');
  const complaint=A.state(p).contestation;assert(complaint);
  setup.WorldState.setClock(38,11,0);assert(A.resolveContestation(p));
  assert.equal(complaint.removed,true);assert(!p.playerCouncilSeat);
  assert(!p.chairId);assert.equal(p.councilIds.length,6);
  assert(p.vacancy094&&p.vacancy094.status==='open');
  assert(!A.resolveContestation(p));
 });
 test(7,'resignation opens a vacancy without moving another councillor',()=>{
  const p=fresh(true),before=p.councilIds.slice();p.chairId='player';
  assert(noTime(()=>A.resign()));assert(!p.playerCouncilSeat);
  assert(!p.chairId);assert.deepEqual(p.councilIds,before);
  assert(p.vacancy094&&p.vacancy094.status==='open');
 });
 test(8,'no protest without recorded denied petitions and real challengers',()=>{
  const p=fresh(false,20),chair=p.chairId;setup.WorldState.setClock(51,11,0);A.onTimeStep();
  assert.equal(p.chairId,chair);assert(!A.state(p).contestation);
 });
 test(9,'leadership and hearing copy exists in all languages',()=>{
  fresh(false);for(const lang of ['en','fr','es','hu'])for(const key of ['council.leadership096.title','council.leadership096.impeachment','council.leadership096.vote.choice'])
    assert(setup.translations[lang][key],lang+key);
 });
}
