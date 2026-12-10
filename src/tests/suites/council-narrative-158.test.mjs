// Narrative-only changes: regression contracts for v0.2.158.
export function registerCouncilNarrative158Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(39800+n,'v158 council narrative: '+label,fn);
 const C=setup.CouncilHouse,K=setup.CouncilCrisis,V=setup.CouncilCivic,L=setup.CouncilLeadership;
 let seq=0;
 const fresh=(player=false)=>{
  resetExpeditionWorld({day:35,hour:11,minute:0,locationId:11,money:100,
   infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
   rngState:{version:1,seed:'council-narrative-158-'+(++seq),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';const p=C.ensurePolitics();
  if(player){p.councilIds.pop();p.playerCouncilSeat={sinceDay:30,via:'cooptation'};C.ensurePolitics();}
  return p;
 };
 const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:45});
  try{return fn();}finally{setup.GameTime.advance=old;}};
 const editedKeys=
[
 "council.account097.finished",
 "council.account097.pending",
 "council.affairs093.decision.approved",
 "council.affairs093.decision.declined",
 "council.affairs093.decision.food.approved",
 "council.affairs093.decision.food.declined",
 "council.affairs093.decision.water.approved",
 "council.affairs093.decision.water.declined",
 "council.affairs097.decision.approved",
 "council.affairs097.decision.declined",
 "council.affairs097.decision.housing.approved",
 "council.affairs097.decision.housing.blocked",
 "council.affairs097.decision.housing.declined",
 "council.affairs097.decision.labor.approved",
 "council.affairs097.decision.labor.blocked",
 "council.affairs097.decision.labor.declined",
 "council.autonomy098.pact",
 "council.civic.letter.refused.confidence",
 "council.civic.letter.refused.service",
 "council.civic.listen.result",
 "council.civic.listen.result.ordinary",
 "council.civic.listen.result.reserved",
 "council.civic.listen.result.talkative",
 "council.description.3.1",
 "council.description.4.1",
 "council.diplomacy097.agreement.decline",
 "council.diplomacy097.agreement.information",
 "council.diplomacy097.refused",
 "council.hearings.result.appealDenied",
 "council.hearings.result.appealGranted",
 "council.hearings.result.cleared",
 "council.hearings.result.fine",
 "council.hearings.result.fine.partial",
 "council.hearings.result.fineAndRestriction",
 "council.hearings.result.fineAndRestriction.partial",
 "council.hearings.result.noSanction",
 "council.hearings.result.warning",
 "council.leadership096.coalition.result.cautious.oppose",
 "council.leadership096.coalition.result.cautious.support",
 "council.leadership096.coalition.result.compassionate.oppose",
 "council.leadership096.coalition.result.compassionate.support",
 "council.leadership096.coalition.result.stern.oppose",
 "council.leadership096.coalition.result.stern.support",
 "council.office.hearings.description",
 "council.politics099.break",
 "council.registers.result.complaint"
];
 test(1,'all 46 texts and variants are available in the four languages with identical variables',()=>{
  const vars=s=>(s.match(/\{[a-zA-Z][a-zA-Z0-9_]*\}/g)||[]).sort().join('|');
  assert.equal(editedKeys.length,46);
  for(const key of editedKeys){const per=['en','fr','es','hu'].map(lang=>{
   const text=setup.translations[lang]?.[key];assert.equal(typeof text,'string',lang+':'+key);
   assert(text.trim().length>0);return text;});
   assert(per.every(s=>vars(s)===vars(per[0])),key+' variables');
  }
 });
 test(2,'old persisted outcome keys remain translatable',()=>{
  for(const lang of ['en','fr','es','hu'])for(const key of [
   'council.affairs093.decision.approved','council.affairs093.decision.declined',
   'council.affairs097.decision.approved','council.affairs097.decision.declined',
   'council.affairs097.decision.blocked','council.civic.listen.result'])
   assert.equal(typeof setup.translations[lang]?.[key],'string',lang+key);
 });
 test(3,'water decisions use water-specific narratives and conserve real stocks',()=>{
  fresh();const people=setup.NPC.ensurePopulation().filter(x=>C.isCouncilEligible(x));
  for(const person of people){setup.NPCEconomy.ensure(person);
   setup.NPCEconomy.changeStock(person,'water',10);}
  const needy=people.slice(0,3);
  for(const person of needy) setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
  const c={id:'v158-water',kind:'water',affectedIds:needy.map(x=>x.id),status:'petition',decisionDay:35,day:33,transfers:[]};
  const old=C.councilMembers;C.councilMembers=()=>[{personality:{empathy:99}}];
  const before=people.reduce((a,x)=>a+setup.NPCEconomy.stock(x,'water'),0);
  try{assert(K.resolve(c));}finally{C.councilMembers=old;}
  assert.equal(c.status,'approved');
  assert.equal(K.state().lastDecision.key,'council.affairs093.decision.water.approved');
  assert.equal(K.state().lastDecision.values.count,c.transfers.length);
  assert.equal(before,people.reduce((a,x)=>a+setup.NPCEconomy.stock(x,'water'),0));
 });
 test(4,'a voted but unexecutable housing intervention reports blocked, without inventing donations',()=>{
  fresh();const c={id:'v158-housing',kind:'housing',affectedIds:[],status:'petition',decisionDay:35,day:33,transfers:[]};
  const old=C.councilMembers;C.councilMembers=()=>[{personality:{empathy:99}}];
  try{assert(K.resolve(c));}finally{C.councilMembers=old;}
  assert.equal(c.status,'blocked');assert.equal(c.transfers.length,0);
  assert.equal(K.state().lastDecision.key,'council.affairs097.decision.housing.blocked');
 });
 test(5,'policy coalition records a one-shot narrative, not a promised vote or a new save field',()=>{
  const p=fresh(true),member=setup.NPC.personById(p.councilIds[0]);
  member.playerRelation={trust:70,respect:70};
  const proposal=p.proposal,before=C.voteScore(member,proposal,p);
  L.lastCoalitionNotice=null;
  assert(noTime(()=>L.coalition(member.id,proposal.axis,'support')));
  assert.equal(C.voteScore(member,proposal,p)-before,8);
  assert.equal(L.lastCoalitionNotice.stance,'support');
  assert.equal(L.lastCoalitionNotice.axis,proposal.axis);
  assert(!Object.hasOwn(p,'lastCoalitionNotice'));
  assert(setup.translations.fr[`council.leadership096.coalition.result.${L.lastCoalitionNotice.voice}.support`]);
 });
 test(6,'civic listening selects three existing personality-driven voices',()=>{
  fresh();assert.equal(V.listenVariant({personality:{sociability:25}}),'reserved');
  assert.equal(V.listenVariant({personality:{sociability:50}}),'ordinary');
  assert.equal(V.listenVariant({personality:{sociability:88}}),'talkative');
  const politics=C.ensurePolitics(),person=setup.NPC.ensurePopulation().find(x=>C.isCouncilEligible(x)
    &&!politics.councilIds.includes(x.id));
  for(const q of setup.NPC.ensurePopulation())if(q.state)q.state.currentLocation=10;
  person.state.currentLocation=11;person.personality.sociability=87;
  V.state().joinedDay=35;
  assert(noTime(()=>V.serve('listen')));
  assert.equal(V.state().lastResultKey,'council.civic.listen.result.talkative');
  assert.equal(V.state().lastResultParams.name,setup.NPC.revealPublicName(person));
  const entry=setup.EventLedger.findRecord(`council-civic088:35:listen:${person.id}`);
  assert.equal(entry?.perceptions?.player?.key,'council.civic.listen.result.talkative');
 });
 test(7,'coalition feedback is shown once without inventing a meeting or changing votes',()=>{
  const p=fresh(true),member=setup.NPC.personById(p.councilIds[0]);
  member.playerRelation={trust:75,respect:75};
  L.lastCoalitionNotice=null;
  assert(noTime(()=>L.coalition(member.id,p.proposal.axis,'oppose')));
  const content=h.context.document.createElement('div');
  L.render(content,p);
  const matched=h.flattenDom(content).filter(n=>n.className==='central-result is-neutral'
    && n.textContent.includes(setup.NPC.revealPublicName(member)));
  assert.equal(matched.length,1);
  assert(matched[0].textContent.includes(setup.t('council.politics.spokenAxis.'+p.proposal.axis)));
  assert.equal(L.lastCoalitionNotice,null);
  const again=h.context.document.createElement('div');L.render(again,p);
  assert.equal(h.flattenDom(again).filter(n=>n.className==='central-result is-neutral').length,0);
 });
}
