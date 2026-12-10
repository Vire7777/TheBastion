export function registerCouncilMandate095Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(36300+n,'v095 council mandate: '+label,fn);
 const C=setup.CouncilHouse,A=setup.CouncilMandate;
 let n=0;
 const fresh=(isMember=true)=>{
  resetExpeditionWorld({day:20,hour:11,minute:0,locationId:11,money:100,
   infirmaryAssessmentComplete:true,bastionStatus:'resident',
   rngState:{version:1,seed:'politics095-'+(++n),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';const p=C.ensurePolitics();
  if(isMember){p.councilIds.pop();p.playerCouncilSeat={sinceDay:19,via:'cooptation',vacancyId:'v'};C.ensurePolitics();}
  return p;
 };
 const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:15});try{return fn();}finally{setup.GameTime.advance=old;}};
 test(1,'ordinary resident cannot cast formal Council vote',()=>{
  const p=fresh(false);assert(!A.canVote());assert.equal(A.vote('yes'),false);assert(!p.proposal.playerVote);
 });
 test(2,'true councillor can vote once and retains exactly seven seats',()=>{
  const p=fresh(true);assert.equal(p.councilIds.length,6);assert(A.canVote());
  assert(noTime(()=>A.vote('yes')));assert(!A.canVote());assert.equal(A.vote('no'),false);
  assert.equal(p.proposal.playerVote,'yes');assert.equal(p.councilIds.length+Number(Boolean(p.playerCouncilSeat)),7);
 });
 test(3,'recorded ballot is part of seven votes',()=>{
  const p=fresh(true),v=p.proposal;noTime(()=>A.vote('yes'));C.resolvePoliticalVote(p);
  assert.equal(v.votes.length,7);assert.equal(v.votes.filter(x=>x.personId==='player').length,1);
  assert.equal(v.votes.find(x=>x.personId==='player').yes,true);
 });
 test(4,'abstention never makes three votes a majority of seven',()=>{
  const p=fresh(true),v=p.proposal;const original=C.voteScore;let i=0;
  C.voteScore=()=>++i<=3?10:-10;
  try {C.resolvePoliticalVote(p);} finally {C.voteScore=original;}
  assert.equal(v.result,'rejected');assert.equal(v.votes.filter(x=>x.yes).length,3);
 });
 test(5,'player cannot legislate by decree and can propose only once per week',()=>{
  const p=fresh(true),v=p.proposal;const axis=Object.keys(C.POLICY_AXES).find(x=>x!==v.axis)||'resources';
  const target=Number(p.laws[axis])===0?1:0;const before=p.laws[axis];
  assert(A.canPropose(axis,target));assert(noTime(()=>A.propose(axis,target)));
  assert.equal(p.laws[axis],before);assert.equal(p.proposal.axis,axis);
  assert(!A.canPropose(axis,target));assert.equal(A.propose(axis,target),false);
  assert.equal(p.councilIds.length,6);
 });
 test(7,'underworld consultation does not reveal the boss or create a vote',()=>{
  const p=fresh(true),v=p.proposal;v.axis='contraband';
  const boss=setup.UnderworldCareer.peekBoss();assert(boss);
  assert(A.canConsult());assert(noTime(()=>A.consult()));
  assert.equal(p.consultation095.contactId,boss.id);
  assert.equal(p.consultation095.status,'pending');assert.equal(v.votes.length,0);
  setup.WorldState.setClock(22,11,0);assert(A.canReadConsultation());
  assert(noTime(()=>A.readConsultation()));assert.equal(p.consultation095.status,'answered');
  assert(!v.votes.some(b=>b.personId==='player'));assert.equal(p.councilIds.length,6);
 });
 test(6,'new copy is complete in all four languages',()=>{
  fresh();for(const lang of ['en','fr','es','hu'])for(const key of ['council.mandate095.title','council.mandate095.vote.yes','council.mandate095.propose.option'])
   assert(setup.translations[lang][key],lang+key);
 });
}
