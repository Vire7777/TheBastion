/* v057: A player's real acquaintance with an NPC social episode makes only
 * that episode's genuine subsequent chapters easier to hear from a witness.
 * The EventLedger's display receipt remains the only knowledge writer. */
export function registerNPCSocialContinuity057Tests(h) {
  const {testAt, assert, setup, State, resetExpeditionWorld}=h;
  let serial=21700;
  const test=(label,fn)=>testAt(serial++,`v057 npc social continuity: ${label}`,fn);
  const fresh=(name,day=90)=>{
    resetExpeditionWorld({day,hour:10,minute:0,locationId:10,bastionMapSeen:true,
      rngState:{version:1,seed:`social057:${name}`,counters:{},persistent:{}}});
    const people=setup.NPCState.population().filter(p=>p?.alive!==false && setup.SocialFabric.present(p));
    assert(people.length>2);
    return {S:setup.SocialFabric,E:setup.EventLedger,people};
  };
  const add=(kind,id,thread,actors,day=10,truth={},witnesses=[])=>{
    const source=kind==='youth'?'youth209':'socialFabric021';
    const type=kind==='youth'?'blame':kind==='private'?'privateLifeMoment'
      :kind==='material'?'materialSocialEncounter':'biographicalEncounter';
    const rec=setup.EventLedger.emit({id,source,type,family:'residentRelations',threadId:thread,
      actorIds:actors,witnessIds:witnesses,knownTo:[],truth:{kind:'prank',phase:'response',...truth}});
    assert(rec,`record ${id}`);rec.day=day;return rec;
  };
  const sight=fn=>{
    const original=setup.NPC.isVisibleToPlayer;
    setup.NPC.isVisibleToPlayer=()=>true;
    try{return fn();}finally{setup.NPC.isVisibleToPlayer=original;}
  };
  test('player followed detection uses real EventLedger knowledge, not mere generation',()=>{
    const {S,E,people}=fresh('known');
    add('private','s057:known:begin','s057:known',[people[0].id,people[1].id]);
    assert(!S.playerFollowedThread('s057:known','private'));
    E.teach('s057:known:begin','player',{sourceId:people[0].id});
    assert(S.playerFollowedThread('s057:known','private'));
  });
  test('knowing a private event does not qualify other unrelated threads or types',()=>{
    const {S,E,people}=fresh('other');
    add('private','s057:other:begin','s057:other',[people[0].id,people[1].id]);
    E.teach('s057:other:begin','player',{sourceId:people[0].id});
    for(const pair of [['s057:other','youth'],['s057:different','private'],['s057:other','material']])
      assert(!S.playerFollowedThread(...pair));
  });
  test('a mixed pool weights followed 20 to new 8, without counting entries',()=>{
    const {S,E,people}=fresh('weight');
    add('private','s057:weight:begin','s057:weight',[people[0].id,people[1].id]);
    E.teach('s057:weight:begin','player',{sourceId:people[0].id});
    const items=[{threadId:'s057:weight',name:'followed'},...Array.from({length:100},(_,i)=>({threadId:`other:${i}`,name:'new'}))];
    const old=setup.RNG.unitFrom;
    try {
      setup.RNG.unitFrom=()=>.5;
      assert.equal(S.pickSocialAccount(items,people[0],'private').name,'followed');
      setup.RNG.unitFrom=()=>.9;
      assert.equal(S.pickSocialAccount(items,people[0],'private').name,'new');
    } finally {setup.RNG.unitFrom=old;}
  });
  test('all followed stories are equally weighted inside the same family',()=>{
    const {S,E,people}=fresh('uniform');
    const items=[];
    for(let i=0;i<3;i++){
      const tid=`s057:uniform:${i}`;
      add('youth',`${tid}:begin`,tid,[people[0].id,people[1].id]);
      E.teach(`${tid}:begin`,'player',{sourceId:people[0].id});
      items.push({threadId:tid,number:i});
    }
    const old=setup.RNG.unitFrom;
    try {
      for(const [roll,wanted] of [[.01,0],[.48,1],[.9,2]]){
        setup.RNG.unitFrom=()=>roll;
        assert.equal(S.pickSocialAccount(items,people[0],'youth').number,wanted);
      }
    } finally {setup.RNG.unitFrom=old;}
  });
  test('empty candidate pool cannot be drawn',()=>{
    const {S,people}=fresh('empty');
    assert.equal(S.pickSocialAccount([],people[0],'youth'),null);
  });
  test('private sequel of player-known thread is offered at day 90, without silent teaching',()=>{
    const {S,E,people}=fresh('private-old');const [a,b]=people;
    const id='s057:private-old';
    setup.PrivateLives.state().episodes.push({id,a:a.id,b:b.id,status:'closed',startDay:1,closedDay:25});
    add('private',`${id}:opening`,id,[a.id,b.id],1);
    add('private',`${id}:response`,id,[a.id,b.id],18);
    E.teach(`${id}:opening`,'player',{sourceId:a.id});
    E.emit({id:`${id}:opening:heard:${a.id}`,source:'socialFabric021',type:'privateLifeHeard',
      threadId:id,actorIds:[a.id],knownTo:['player']});
    setup.WorldState.setLocationId(Number(a.homeLocation));
    const item=setup.PrivateLives.available(a);
    assert(item && item.rec.id===`${id}:response`);
    assert(!E.knows(`${id}:response`,'player'));
  });
  test('old private sequel without any player-known beginning is not advertised',()=>{
    const {people}=fresh('private-hidden');const [a,b]=people;
    const id='s057:private-hidden';
    setup.PrivateLives.state().episodes.push({id,a:a.id,b:b.id,status:'closed',startDay:1,closedDay:25});
    add('private',`${id}:opening`,id,[a.id,b.id],1);
    assert.equal(setup.PrivateLives.available(a),null);
  });
  test('completed private episodes containing unheard player-followed sequel survive scheduler truncation',()=>{
    const {E,people}=fresh('private-retain',155);const [a,b]=people;
    const id='s057:private-retain';
    setup.PrivateLives.state().episodes.push({id,a:a.id,b:b.id,kind:'prank',status:'closed',startDay:1,closedDay:15});
    add('private',`${id}:opening`,id,[a.id,b.id],1);
    add('private',`${id}:response`,id,[a.id,b.id],10);
    E.teach(`${id}:opening`,'player',{sourceId:a.id});
    const L=setup.PrivateLives;
    // Already-finished day ticks can remove the historical scheduling row.
    L.advance(156);
    assert(L.get(id),'the remaining chapter needs its authentic participants');
  });
  test('old youth sequel is selected after a genuinely known first encounter',()=>{
    const {E,people}=fresh('youth-old',170),a=people.find(p=>p.age>=6&&p.age<18),b=people.find(p=>p.age>=6&&p.age<18&&p!==a);
    assert(a&&b);
    const id='s057:youth-old';
    add('youth',`${id}:begin`,id,[a.id,b.id],1,{},[a.id,b.id]);
    add('youth',`${id}:outcome`,id,[a.id,b.id],10,{},[a.id,b.id]);
    E.teach(`${id}:begin`,'player',{sourceId:a.id});
    setup.YouthLives.state().episodes.push({id,day:1,endDay:11,status:'resolved',
      actorId:a.id,targetId:b.id,lastEventId:`${id}:outcome`});
    assert.equal(setup.YouthLives.latestFor(a)?.id,id);
    assert(!E.knows(`${id}:outcome`,'player'));
    const outsider=people.find(p=>p.age>=6&&p.age<18&&p.id!==a.id&&p.id!==b.id);
    if(outsider)assert.equal(setup.YouthLives.chapterFor(outsider,
      setup.YouthLives.state().episodes.at(-1)),null,
      'a non-witness must not disclose the sequel');
  });
  test('old youth story unknown to player is not revived',()=>{
    const {people}=fresh('youth-hidden',170),a=people.find(p=>p.age>=6&&p.age<18),b=people.find(p=>p.age>=6&&p.age<18&&p!==a);
    assert(a&&b);const id='s057:youth-hidden';
    add('youth',`${id}:outcome`,id,[a.id,b.id],10);
    setup.YouthLives.state().episodes.push({id,day:1,endDay:11,status:'resolved',
      actorId:a.id,targetId:b.id,lastEventId:`${id}:outcome`});
    assert.equal(setup.YouthLives.latestFor(a),null);
  });
  test('unheard chapter of player-known social thread survives routine purge',()=>{
    const {E,people}=fresh('ledger-protect',90);const [a,b]=people;
    const id='s057:ledger-protect';
    add('private',`${id}:opening`,id,[a.id,b.id],1);
    add('private',`${id}:response`,id,[a.id,b.id],10);
    setup.PrivateLives.state().episodes.push({id,a:a.id,b:b.id,status:'closed',startDay:1,closedDay:20});
    E.teach(`${id}:opening`,'player',{sourceId:a.id});
    const rec=E.findRecord(`${id}:response`);
    assert(!E.canForgetResolvedLife(rec,90));
    E.ensure().lastArchivePruneDay=0;
    E.pruneArchive(E.ensure(),90);
    assert(E.findRecord(rec.id));
  });
  test('unseen closed routine story retains its short 7-day expiration',()=>{
    const {E,people}=fresh('ledger-routine',90);const [a,b]=people;
    const id='s057:ledger-routine';
    setup.PrivateLives.state().episodes.push({id,a:a.id,b:b.id,status:'closed',startDay:1,closedDay:20});
    const rec=add('private',`${id}:opening`,id,[a.id,b.id],1,{kind:'prank'});
    assert(E.canForgetResolvedLife(rec,90));
    E.ensure().lastArchivePruneDay=0;E.pruneArchive(E.ensure(),90);
    assert(!E.findRecord(rec.id));
  });
  test('a material known story can disclose a genuinely recorded old sequel',()=>{
    const {E,people}=fresh('material-old',120);const [a,b]=people;
    const id='s057:material-old';
    add('material',`${id}:social037:response`,id,[a.id,b.id],1,{originId:id,kind:'rationShare'});
    const later=add('material',`${id}:social037:aftermath`,id,[a.id,b.id],8,{originId:id,kind:'renewedThanks'});
    E.teach(`${id}:social037:response`,'player',{sourceId:a.id});
    E.emit({id:`${id}:social037:response:heard:${a.id}`,source:'socialFabric021',
      type:'materialAccountHeard',threadId:id,actorIds:[a.id],knownTo:['player']});
    const account=sight(()=>setup.SocialFabric.materialPersonalAccount(a));
    assert.equal(account?.id,later.id);
    assert(!E.knows(later.id,'player'));
  });
  test('a biographical known story can disclose an old witnessed sequel',()=>{
    const {E,people}=fresh('bio-old',140);const [a,b]=people;
    const id='s057:bio-old';
    add('biographical',`${id}:bio039:response`,id,[a.id,b.id],1,{originId:id,kind:'lossCompany',subjectId:a.id,allyId:b.id});
    const later=add('biographical',`${id}:bio039:followup`,id,[a.id,b.id],10,{originId:id,kind:'stayedClose',subjectId:a.id,allyId:b.id});
    E.teach(`${id}:bio039:response`,'player',{sourceId:a.id});
    E.emit({id:`${id}:bio039:response:heard:${a.id}`,source:'socialFabric021',
      type:'biographicalAccountHeard',threadId:id,actorIds:[a.id],knownTo:['player']});
    const account=sight(()=>setup.SocialFabric.biographicalAccount(a));
    assert.equal(account?.id,later.id);
    assert(!E.knows(later.id,'player'));
  });
  test('a genuinely displayed old private continuation is learned exactly once',()=>{
    const {E,S,people}=fresh('render-private',120);const [a,b]=people,id='s057:render-private';
    const L=setup.PrivateLives;
    L.state().episodes.push({id,kind:'prank',a:a.id,b:b.id,status:'closed',startDay:1,closedDay:17});
    add('private',`${id}:opening`,id,[a.id,b.id],1,{kind:'prank',phase:'opening'});
    add('private',`${id}:response`,id,[a.id,b.id],10,{kind:'prank',phase:'response'});
    E.teach(`${id}:opening`,'player',{sourceId:a.id});
    E.emit({id:`${id}:opening:heard:${a.id}`,source:'socialFabric021',type:'personalAccountHeard',
      threadId:id,actorIds:[a.id],knownTo:['player']});
    setup.WorldState.setLocationId(Number(a.homeLocation));
    const answer=S.act(a,`social021:life041:hear:${id}:response`);
    assert(answer._life041 && answer._life041.recordId===`${id}:response`);
    assert(!E.knows(`${id}:response`,'player'));
    assert(!S.observeDisplayed(answer,'cancelled',a));
    assert(!E.knows(`${id}:response`,'player'));
    assert(S.observeDisplayed(answer,answer.text,a));
    assert(E.knows(`${id}:response`,'player'));
    assert(!S.observeDisplayed(answer,answer.text,a));
  });
  test('a real late material witness reply teaches only after confirmed display',()=>{
    const {S,E,people}=fresh('render-material',140);const [a,b]=people,id='s057:render-material';
    add('material',`${id}:social037:response`,id,[a.id,b.id],2,
      {originId:id,kind:'rationShare',actorId:a.id,targetId:b.id,phase:'response'});
    add('material',`${id}:social037:aftermath`,id,[a.id,b.id],9,
      {originId:id,kind:'renewedThanks',actorId:a.id,targetId:b.id,phase:'aftermath'});
    E.teach(`${id}:social037:response`,'player',{sourceId:a.id});
    E.emit({id:`${id}:social037:response:heard:${a.id}`,source:'socialFabric021',
      type:'materialSocialAccountHeard',threadId:id,actorIds:[a.id],knownTo:['player']});
    sight(()=>{
      const answer=S.act(a,`social021:scarcityTalk:${id}:social037:aftermath`);
      assert(answer._material037 && answer._material037.id===`${id}:social037:aftermath`);
      assert(!E.knows(`${id}:social037:aftermath`,'player'));
      assert(!S.observeDisplayed(answer,'not displayed',a));
      assert(S.observeDisplayed(answer,answer.text,a));
      assert(E.knows(`${id}:social037:aftermath`,'player'));
      assert(!S.observeDisplayed(answer,answer.text,a));
    });
  });
  test('rendered story knowledge survives state JSON save/load without a new memory root',()=>{
    const {E,S,people}=fresh('reload');const [a,b]=people;const id='s057:reload';
    add('private',`${id}:opening`,id,[a.id,b.id]);E.teach(`${id}:opening`,'player',{sourceId:a.id});
    assert(S.playerFollowedThread(id,'private'));
    State.variables=JSON.parse(JSON.stringify(State.variables));
    assert(S.playerFollowedThread(id,'private'));
    assert(!Object.prototype.hasOwnProperty.call(State.variables,'npcSocialContinuity057'));
  });
}
