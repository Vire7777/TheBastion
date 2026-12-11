/* v060: shared young/adult story selection, chronology, and rendered testimony.
 * These are small deterministic tests, not invented 300-day player outcomes. */
export function registerResidentStoriesUnified060Tests(h){
 const {testAt,assert,setup,resetExpeditionWorld}=h;
 let serial=22100;
 const test=(name,fn)=>testAt(serial++,`v060 resident story architecture: ${name}`,fn);
 const reset=(tag,day=2)=>{
   resetExpeditionWorld({day,hour:9,minute:0,locationId:4,bastionMapSeen:true,
     rngState:{version:1,seed:`story060:${tag}`,counters:{},persistent:{}}});
   return {R:setup.ResidentStories,S:setup.SocialFabric,E:setup.EventLedger,Y:setup.YouthLives};
 };
 const putHere=p=>{p.state.currentLocation=setup.WorldState.locationId();p.state.currentVenue=null;};
 const add=(type,id,thread,people)=>setup.EventLedger.emit({id,source:type==='youth'?'youth209':'socialFabric021',
   type:type==='youth'?'blame':type==='private'?'privateLifeMoment':'materialSocialEncounter',
   threadId:thread,actorIds:people.map(p=>p.id),knownTo:[],truth:{kind:'blame',phase:'opening'}});
 test('a single registry serves youth, adult relationships, material witnesses and biographies',()=>{
   const {R}=reset('registry');
   assert.equal(Object.keys(R.POLICIES).sort().join(','),
     'authored,crossGeneration,residentBiography,residentSocial,youngSocial');
   assert.equal(setup.ConversationProviders.list().filter(p=>p.id==='resident-stories-060').length,1);
 });
 test('one relative priority 20:8 applies equally to young and adult chapters',()=>{
   const {S,E}=reset('weights');
   assert.equal(S.storyWeights().ongoing,20);
   assert.equal(S.storyWeights().newStory,8);
   const [a,b]=setup.NPCState.population();
   const old=add('youth','check060:young:begin','check060:young',[a,b]);
   E.teach(old.id,'player',{sourceId:a.id,firsthand:true});
   const youth={kind:'youth',threadId:'check060:young',id:'knownYouth'};
   const adult={kind:'private',threadId:'check060:adult',id:'freshAdult'};
   const before=setup.RNG.unitFrom;
   try{
      setup.RNG.unitFrom=()=>.60;
      assert.equal(S.pickSocialAccount([youth,adult],a,'resident').id,'knownYouth');
      setup.RNG.unitFrom=()=>.92;
      assert.equal(S.pickSocialAccount([youth,adult],a,'resident').id,'freshAdult');
   }finally{setup.RNG.unitFrom=before;}
 });
 test('a hidden incident never makes the generic follow-up menu appear',()=>{
   const {R,Y,E}=reset('hidden');const {a,b}=Y.candidates(2)[0];
   const ep=Y.start(a,b,'blame');assert(ep);
   assert(!R.knownByPlayer(a));
   assert.equal(R.offer(a).length,0);
   assert(!E.knows(`${ep.id}:begin`,'player'));
 });
 test('after a rendered youthful first chapter, the same follow-up menu appears as for adults',()=>{
   const {R,Y,E}=reset('young-follow');const {a,b}=Y.candidates(2)[0];putHere(a);
   const ep=Y.start(a,b,'blame');assert(ep);
   const original=Y.roll;
   try{Y.roll=()=>.5;
     const result=Y.account(a);
     assert.equal(result._youth209.eventId,`${ep.id}:begin`);
     assert(!R.offer(a).length);
     assert(Y.observeDisplayed(result,result.text,a));
     assert(E.knows(`${ep.id}:begin`,'player'));
     const actions=R.offer(a).flatMap(g=>g.actions||[]);
     assert.equal(actions.length,1);
     assert.equal(actions[0].id,'social060:follow');
   }finally{Y.roll=original;}
 });
 test('an adult known chapter uses that exact same action and common knowledge test',()=>{
   const {R,E}=reset('adult-follow');
   const [a,b]=setup.NPCState.population().filter(p=>Number(p.age)>=18);putHere(a);
   const rec=add('private','test060:adult:opening','test060:adult',[a,b]);assert(rec);
   assert(!R.offer(a).length);
   E.teach(rec.id,'player',{sourceId:a.id,firsthand:true});
   assert.equal(R.offer(a)[0].actions[0].id,'social060:follow');
 });
 test('a resolved young episode tells its genuine beginning before its outcome',()=>{
   const {Y,E}=reset('retrospective');const {a,b}=Y.candidates(2)[0];
   const ep=Y.start(a,b,'sharedWork');assert(ep);
   setup.WorldState.setClock(ep.nextDay,9,0);
   assert(Y.advanceEpisode(ep,ep.nextDay));
   const out=E.findRecord(`${ep.id}:outcome`);assert(out);
   const old=Y.roll;
   try{Y.roll=()=>.5;
     const first=Y.account(a);
     assert.equal(first._youth209.eventId,`${ep.id}:begin`);
     assert(!E.knows(out.id,'player'));
     assert(Y.observeDisplayed(first,first.text,a));
     assert(E.knows(`${ep.id}:begin`,'player'));
     setup.WorldState.setClock(ep.nextDay+7,9,0);
     const later=Y.account(a);
     assert.equal(later._youth209.eventId,out.id);
     assert(!E.knows(out.id,'player'));
     assert(Y.observeDisplayed(later,later.text,a));
     assert(E.knows(out.id,'player'));
   }finally{Y.roll=old;}
 });
 test('common follow-up actually dispatches and reveals a young next chapter after rendered testimony',()=>{
   const {R,Y,E}=reset('follow-exec');const {a,b}=Y.candidates(2)[0];putHere(a);
   const ep=Y.start(a,b,'sharedWork');assert(ep);
   const old=Y.roll;
   try{Y.roll=()=>.5;
     const opening=Y.account(a);assert(Y.observeDisplayed(opening,opening.text,a));
     ep.nextDay=ep.day+5; // A genuine world outcome becomes due before the old 7d question cooldown.
     setup.WorldState.setClock(ep.nextDay,9,0);assert(Y.advanceEpisode(ep,ep.nextDay));
     assert(!Y.offer(a).length,'ordinary youth question still respects its cooldown');
     assert(R.offer(a).length);
     const result=setup.ConversationProviders.resolveAction(a,'social060:follow',{});
     assert(result.handled && result.result?._youth209);
     assert.equal(result.result._youth209.eventId,`${ep.id}:outcome`);
     assert(!E.knows(`${ep.id}:outcome`,'player'));
     assert(Y.observeDisplayed(result.result,result.result.text,a));
     assert(E.knows(`${ep.id}:outcome`,'player'));
   }finally{Y.roll=old;}
 });
 test('a second adult witness tells the unheard private sequel before retelling the opening',()=>{
   const {E}=reset('private-sequence',55);
   const L=setup.PrivateLives;
   const [a,b]=setup.NPCState.population().filter(p=>Number(p.age)>=18);putHere(b);
   const id='personal041:060:old';
   L.state().episodes.push({id,kind:'prank',a:a.id,b:b.id,status:'closed',
     startDay:1,closedDay:18,locationId:setup.WorldState.locationId()});
   const opening=E.emit({id:`${id}:opening`,source:'socialFabric021',type:'privateLifeMoment',
     threadId:id,actorIds:[a.id,b.id],knownTo:[],truth:{phase:'opening',kind:'prank'}});
   const sequel=E.emit({id:`${id}:response`,source:'socialFabric021',type:'privateLifeMoment',
     threadId:id,actorIds:[a.id,b.id],knownTo:[],truth:{phase:'response',kind:'prank'}});
   assert(opening&&sequel);opening.day=1;sequel.day=12;
   E.teach(opening.id,'player',{sourceId:a.id,firsthand:true});
   const next=L.available(b);assert(next);
   assert.equal(next.rec.id,sequel.id);
 });
 test('one youth chapter per day, including across two witnesses',()=>{
   const {Y,E}=reset('daily');const {a,b}=Y.candidates(2)[0];
   const ep=Y.start(a,b,'blame');assert(ep);
   setup.WorldState.setClock(ep.nextDay,9,0);assert(Y.advanceEpisode(ep,ep.nextDay));
   const old=Y.roll;
   try{Y.roll=()=>.5;
     const start=Y.account(a);assert(Y.observeDisplayed(start,start.text,a));
     assert.equal(ep.lastHeardByPlayerDay,ep.nextDay);
     assert(!Y.latestFor(b) || Y.latestFor(b)?.id!==ep.id);
     assert(!E.knows(`${ep.id}:outcome`,'player'));
     setup.WorldState.setClock(ep.nextDay+1,9,0);
     assert.equal(Y.chapterFor(b,ep)?.id,`${ep.id}:outcome`);
   }finally{Y.roll=old;}
 });
 test('a known story without an eligible sequel yields a non-spoiling refusal',()=>{
   const {R,Y,E}=reset('no-spoiler');const {a,b}=Y.candidates(2)[0];putHere(a);
   const ep=Y.start(a,b,'blame');assert(ep);
   const old=Y.roll;
   try{Y.roll=()=>.5;
     const first=Y.account(a);assert(Y.observeDisplayed(first,first.text,a));
     const response=R.resolve(a,'social060:follow');
     assert(typeof response.text==='string' && response.text);
     assert(!response._youth209);
     assert(!E.knows(`${ep.id}:outcome`,'player'));
     assert.equal(R.resolve(a,'social060:follow').text,setup.t('social060.alreadyAsked'));
   }finally{Y.roll=old;}
 });
 test('the shared observer rejects previewed or forged youth replies',()=>{
   const {Y,E}=reset('gate');const {a,b}=Y.candidates(2)[0];
   const ep=Y.start(a,b,'blame');assert(ep);const old=Y.roll;
   try{Y.roll=()=>.5;
     const reply=Y.account(a);
     assert(!Y.observeDisplayed(reply,'not shown',a));
     assert(!E.knows(`${ep.id}:begin`,'player'));
     assert(Y.observeDisplayed(reply,reply.text,a));
     assert(!Y.observeDisplayed(reply,reply.text,a));
   }finally{Y.roll=old;}
 });
 test('common menu keys exist in all four languages with an age-appropriate French address',()=>{
   reset('locale');
   for(const lang of ['en','fr','es','hu'])for(const key of
     ['followAdult','followYoung','noNewsAdult','noNewsYoung','alreadyAsked','unavailable'])
      assert.equal(typeof setup.translations[lang][`social060.${key}`],'string');
   assert(setup.translations.fr['social060.followAdult'].includes('Lui demander'));
 });
 test('authored story continuation is exposed only when the existing context bridge deems it ready',()=>{
   const {R}=reset('authored');const C=setup.LivingConnections;
   const adult=setup.NPCState.population().find(p=>Number(p.age)>=18);putHere(adult);
   const old=C.topicsFor;
   try{
     C.topicsFor=()=>[{next:true,thread:{storyId:'old_tune'}}];
     const action=R.POLICIES.authored.list(adult)[0];assert(action);
     const launch=action.run().launchLiving246;
     assert.equal(launch.storyId,'old_tune');
     assert.equal(launch.personId,adult.id);
     C.topicsFor=()=>[{next:false,thread:{storyId:'old_tune'}}];
     assert.equal(R.POLICIES.authored.list(adult).length,0);
   }finally{C.topicsFor=old;}
 });
 test('four families share one selector; no separate adult/youth chance roll',()=>{
   const {R}=reset('selector');const person=setup.NPCState.population()[0];
   const prior=R.candidates;
   try{
     R.candidates=()=>[{kind:'youth',threadId:'a',followed:true,id:'one',run:()=>({text:'One'})},
       {kind:'private',threadId:'b',followed:true,id:'two',run:()=>({text:'Two'})},
       {kind:'material',threadId:'c',followed:true,id:'three',run:()=>({text:'Three'})},
       {kind:'biographical',threadId:'d',followed:true,id:'four',run:()=>({text:'Four'})}];
     for(const value of [0.01,0.27,0.55,0.89]){
       const priorRoll=setup.RNG.unitFrom;
       try{setup.RNG.unitFrom=()=>value;
         assert(['One','Two','Three','Four'].includes(R.select(person).text));
       }finally{setup.RNG.unitFrom=priorRoll;}
     }
   }finally{R.candidates=prior;}
 });
}
