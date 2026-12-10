export function registerCouncilCrises093Tests(h) {
 const {testAt,assert,setup,resetExpeditionWorld,State}=h;
 const test=(n,label,fn)=>testAt(36100+n,'v093 civic crises: '+label,fn);
 const C=setup.CouncilHouse,A=setup.CouncilCrisis,V=setup.CouncilCivic;
 let seq=0;
 const fresh=(day=20)=>{
  resetExpeditionWorld({day,hour:11,minute:0,locationId:11,money:100,
  infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
  rngState:{version:1,seed:'civic093-'+(++seq),counters:{},persistent:{}}});
  State.passage='BastionCouncilHouse';
  return {p:C.ensurePolitics(),people:setup.NPC.ensurePopulation()};
 };
 const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({elapsedMinutes:30});try{return fn();}finally{setup.GameTime.advance=old;}};
 test(1,'real deprivation required; no crisis from thin air',()=>{
  const {people}=fresh(20);for(const person of people.filter(x=>x.alive!==false&&Number(x.age)>=18)){
    setup.NPCEconomy.ensure(person);setup.NPCEconomy.changeStock(person,'water',10);setup.NPCEconomy.changeStock(person,'food',10);
  }
  assert.equal(A.scan(),null);assert.equal(A.state().cases.length,0);
 });
 test(2,'actual affected people and donors trigger a single petition',()=>{
  const {p,people}=fresh(20);const adults=people.filter(x=>C.isCouncilEligible(x));
  for(const person of adults){setup.NPCEconomy.ensure(person);setup.NPCEconomy.changeStock(person,'water',10);setup.NPCEconomy.changeStock(person,'food',10);}
  for(const person of adults.slice(0,4)) setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
  const c=A.scan();assert(c);assert.equal(c.kind,'water');assert(c.affectedIds.every(id=>setup.NPCEconomy.stock(setup.NPC.personById(id),'water')===0));
  assert.equal(A.scan(),null);assert.equal(A.state().cases.length,1);
 });
 test(3,'Council petition does not force approval and conserves supplies',()=>{
  const {people}=fresh(20);const adults=people.filter(x=>C.isCouncilEligible(x));
  for(const person of adults){setup.NPCEconomy.ensure(person);setup.NPCEconomy.changeStock(person,'water',10);setup.NPCEconomy.changeStock(person,'food',10);}
  for(const person of adults.slice(0,4)) setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
  const c=A.scan();assert(c);noTime(()=>V.begin());assert(noTime(()=>A.petition()));
  const totalBefore=adults.reduce((n,x)=>n+setup.NPCEconomy.stock(x,'water'),0);
  setup.WorldState.setClock(22,11,0);assert(A.resolve(c));
  const totalAfter=adults.reduce((n,x)=>n+setup.NPCEconomy.stock(x,'water'),0);
  assert.equal(totalAfter,totalBefore);assert(['approved','declined'].includes(c.status));assert(!A.resolve(c));
 });
 test(3.1,'approved relief transfers real existing water even with two-unit donor caps',()=>{
  const {people}=fresh(20),adults=people.filter(x=>C.isCouncilEligible(x));
  for(const person of adults){setup.NPCEconomy.ensure(person);setup.NPCEconomy.changeStock(person,'water',10);}
  for(const person of adults.slice(0,4))setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
  const c=A.scan();assert(c);c.status='petition';c.decisionDay=22;
  setup.WorldState.setClock(22,11,0);
  const before=adults.reduce((n,p)=>n+setup.NPCEconomy.stock(p,'water'),0);
  const old=C.councilMembers;
  C.councilMembers=()=>[{personality:{empathy:100}}];
  try{assert(A.resolve(c));}finally{C.councilMembers=old;}
  assert.equal(c.status,'approved');assert(c.transfers.length>0);
  const after=adults.reduce((n,p)=>n+setup.NPCEconomy.stock(p,'water'),0);
  assert.equal(after,before);
  assert(c.transfers.every(t=>setup.NPCEconomy.stock(setup.NPC.personById(t.toId),'water')>0));
 });
 test(3.2,'a citywide shortage still generates a case without a wealthy donor',()=>{
  const {people}=fresh(20),adults=people.filter(x=>C.isCouncilEligible(x));
  for(const person of adults){setup.NPCEconomy.ensure(person);
    setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
    setup.NPCEconomy.changeStock(person,'food',10);}
  const c=A.scan();assert(c);assert.equal(c.kind,'water');
  c.status='petition';c.decisionDay=22;setup.WorldState.setClock(22,11,0);
  const old=C.councilMembers;C.councilMembers=()=>[{personality:{empathy:100}}];
  try{assert(A.resolve(c));}finally{C.councilMembers=old;}
  assert.equal(c.status,'declined');assert.equal(c.transfers.length,0);
 });
 test(4,'support requires real presence and prior service',()=>{
  const {p,people}=fresh(20);noTime(()=>V.begin());const person=people.find(x=>C.isCouncilEligible(x)&&!p.councilIds.includes(x.id));
  for(const q of people)if(q.state)q.state.currentLocation=10;
  assert(!A.canAsk(person.id));person.state.currentLocation=11;
  assert(A.canAsk(person.id));person.playerRelation={trust:70,respect:70};
  assert.equal(noTime(()=>A.ask(person.id)),false);assert.equal(A.supporters().length,0);
  setup.WorldState.setClock(21,11,0);V.state().actions.push({day:20,kind:'water',personId:person.id});
  assert(noTime(()=>A.ask(person.id)));assert.equal(A.supporters().length,1);
  assert(!A.canAsk(person.id));
 });
 test(5,'support never changes seats',()=>{
  const {p}=fresh();const ids=p.councilIds.slice();A.state().endorsements.push({id:p.councilIds[0],day:20});
  assert.deepEqual(p.councilIds,ids);assert(!p.councilIds.includes('player'));
 });
 test(7,'a genuinely affected NPC can file a petition without the player',()=>{
  const {people}=fresh(20);const adults=people.filter(x=>C.isCouncilEligible(x));
  for(const person of adults){setup.NPCEconomy.ensure(person);setup.NPCEconomy.changeStock(person,'water',10);}
  const needy=adults.filter(x=>Number(x.personality?.sociability??50)>=50).slice(0,4);
  assert(needy.length>=3);
  for(const person of needy)setup.NPCEconomy.changeStock(person,'water',-setup.NPCEconomy.stock(person,'water'));
  const c=A.scan();assert(c);
  setup.WorldState.setClock(22,11,0);A.onTimeStep();
  assert.equal(c.status,'petition');assert(c.petitionerId);
  assert.equal(V.state().joinedDay,0);
 });
 test(6,'all four language packs have civic texts',()=>{
   fresh();for(const lang of ['en','fr','es','hu'])for(const key of ['council.affairs093.crisis','council.affairs093.petition','council.affairs093.support.yes'])
    assert(setup.translations[lang][key],lang+':'+key);
 });
}
