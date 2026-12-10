/* Emotional importance and approval are not the same variable. A hostile peer
 * may miss a rival, remain relieved, or change their reaction over time. */
export function registerRelationalImprint048Tests(h) {
  const { testAt, assert, setup, State, resetExpeditionWorld }=h;
  let ordinal=19100;
  const test=(label,fn)=>testAt(ordinal++,`v048 relational imprint: ${label}`,fn);
  const clock=d=>setup.WorldState.setClock(d,12,0);
  const fresh=seed=>{
    resetExpeditionWorld({day:3,hour:12,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`imprint048:${seed}`,counters:{},persistent:{}}});
    const Y=setup.YouthLives, item=Y.candidates(Y.day())[0];
    assert(item && item.a && item.b,'real young residents must be eligible');
    return {Y,R:setup.RelationshipImprint,a:item.a,b:item.b};
  };
  const interrupted=seed=>{
    const {Y,R,a,b}=fresh(seed),ep=Y.start(a,b,'blame');
    assert(ep);assert(setup.BurnerPopulation.applyLoss(b,3,3));
    assert(Y.advanceEpisode(ep,3),'the loss interrupts on its actual day');
    assert.equal(ep.status,'interrupted');
    return {Y,R,a,b,ep};
  };
  test('the two relationship axes and importance do not collapse to friendship',()=>{
    const {R,a,b}=fresh('axes');
    const link=setup.NPC.ensureLink(a,b.id);link.affinity=-85;link.trust=-60;
    link.resentment=88;link.roles=['enemy'];
    const p=R.snapshot(a,b,[{actorId:a.id,targetId:b.id,day:1},{actorId:a.id,targetId:b.id,day:2}],3);
    assert(p.grievance>70);assert(p.importance>60,'repeated hostility still occupies a life');
    assert(p.affection<15);
    assert(R.weights(p).missing>0,'hostility must not exclude missing someone');
    assert(R.weights(p).relieved>0,'hostility must also allow relief');
    assert(R.weights(p).conflicted>0);
    const total=R.MODES.reduce((n,m)=>n+R.weights(p)[m],0);
    assert.equal(R.choose(p,R.weights(p).missing/(total*2)),'missing',
      'the hostile person can still regret the loss');
  });
  test('a shallow contact is more likely to feel distant than a repeated rival',()=>{
    const {R,a,b}=fresh('importance');
    const weak=R.snapshot(a,b,[],3),strong=R.snapshot(a,b,Array.from({length:8},(_,i)=>({
      actorId:a.id,targetId:b.id,day:i+1})),10);
    assert(strong.importance>weak.importance);
    assert(R.weights(weak).distant>R.weights(strong).distant);
    assert(R.weights(strong).conflicted>R.weights(weak).conflicted);
  });
  test('a taken youth never completes the original story or gets new actions',()=>{
    const {Y,a,b,ep}=interrupted('stop');
    assert(ep.endDay===3);
    assert(ep.reaction048 && ep.reaction048.survivorId===a.id);
    assert(ep.reaction048.missingId===b.id);
    assert.equal(Y.advanceEpisode(ep,ep.nextDay),null);
    assert(!setup.EventLedger.has(`${ep.id}:outcome`));
    assert.equal(Y.account(b).text,setup.t('youth209.noNews'));
  });
  test('the disappearing person is sampled before the archival compaction removes their links',()=>{
    const {Y,a,b}=fresh('before-compaction');
    const back=setup.NPC.ensureLink(b,a.id);back.affinity=95;back.roles=['friend'];
    const ep=Y.start(a,b,'sharedWork');assert(ep);
    assert(setup.BurnerPopulation.applyLoss(b,3,3));
    assert(b.archivedResident && !b.socialLinks);
    assert(ep.reaction048 && ep.reaction048.profile.affection>=20,
      'the missing resident real link must survive as a numeric snapshot');
    assert(Y.advanceEpisode(ep,3));
    assert.deepEqual(ep.reaction048.missingId,b.id);
  });
  test('the survivor can respond four days later, then reconsider without forced redemption',()=>{
    const {Y,R,a,b,ep}=interrupted('phase');
    assert(R.MODES.includes(ep.reaction048.first));
    assert(R.MODES.includes(ep.reaction048.later));
    clock(6);assert.equal(Y.advanceAftershock(ep,6),null);
    clock(7);const first=Y.advanceAftershock(ep,7);assert(first);
    assert.equal(first.type,'companionAftershock');
    assert.deepEqual([...first.actorIds],[a.id]);
    assert.equal(first.truth.reaction,ep.reaction048.first);
    assert(!setup.EventLedger.knows(first.id,'player'));
    clock(17);assert.equal(Y.advanceAftershock(ep,17),null);
    clock(18);const late=Y.advanceAftershock(ep,18);assert(late);
    assert.equal(late.type,'companionReflection');
    assert.deepEqual([...late.actorIds],[a.id]);
    assert.equal(late.truth.reaction,ep.reaction048.later);
    assert.notEqual(late.id,first.id);
    assert.equal(Y.advanceAftershock(ep,19),null);
    assert(!setup.EventLedger.knows(late.id,'player'));
  });
  test('later reactions can either remain the same or change for the same feud',()=>{
    const {R,a,b}=fresh('change');const link=setup.NPC.ensureLink(a,b.id);
    link.affinity=-80;link.resentment=90;link.roles=['rival'];
    const p=R.snapshot(a,b,[{actorId:a.id,targetId:b.id,day:2}],3);
    const outcomes=new Set(Array.from({length:200},(_,i)=>R.choose(p,i/200,'relieved')));
    assert(outcomes.has('relieved'),'no mandatory moral transformation');
    assert(outcomes.has('conflicted'),'some rivals miss their enemy');
    assert(outcomes.has('missing'),'hostile relationships can produce grief');
  });
  test('the emotional choice stays stable through save/reload and link changes',()=>{
    const {Y,a,b,ep}=interrupted('serialization');
    const before=JSON.stringify(ep.reaction048);
    const link=setup.NPC.ensureLink(a,b.id);link.affinity=100;link.resentment=0;
    State.variables=JSON.parse(JSON.stringify(State.variables));
    const current=Y.state().episodes.find(x=>x.id===ep.id);
    assert.equal(JSON.stringify(current.reaction048),before);
    clock(7);assert(Y.advanceAftershock(current,7));
    State.variables=JSON.parse(JSON.stringify(State.variables));
    assert.equal(Y.advanceAftershock(Y.state().episodes.find(x=>x.id===ep.id),7),null);
  });
  test('all three phases and all five moods are localized in four languages',()=>{
    fresh('text');for(const lang of ['fr','en','es','hu'])for(const stage of ['taken','early','late'])
      for(const mode of setup.RelationshipImprint.MODES){
        const key=`youth209.imprint048.${stage}.${mode}`;
        const line=setup.translations[lang][key];
        assert.equal(typeof line,'string',`${lang}:${key}`);
        assert(line.includes('{other}') && line.length>=75,`${lang}:${key} missing name`);
        assert(!/\bdied\b|\bdead\b|\bmuerto\b|\bmort\b|\bmeghalt\b/i.test(line),
          'the list must not be interpreted as a death');
      }
  });
  test('the current voice is not learned until the displayed testimony',()=>{
    const {Y,a,b,ep}=interrupted('knowledge');
    const old=Y.roll;Y.roll=()=>.5;
    try{
      const start=Y.account(a);assert(start.text.includes(Y.name(b)));
      assert(start.text.includes(setup.t('youth209.noNews'))===false);
      assert(!setup.EventLedger.knows(start._youth209.eventId,'player'));
      assert.equal(Y.observeDisplayed(start,'unrelated content',a),false);
      assert(Y.observeDisplayed(start,start.text,a));
      assert(setup.EventLedger.knows(start._youth209.eventId,'player'));
      clock(7);assert(Y.advanceAftershock(ep,7));
      const first=Y.account(a);assert(first.text.includes(Y.name(b)));
      assert(!setup.EventLedger.knows(first._youth209.eventId,'player'));
      assert(Y.observeDisplayed(first,first.text,a));
      assert(setup.EventLedger.knows(first._youth209.eventId,'player'));
      clock(18);assert(Y.advanceAftershock(ep,18));
      const late=Y.account(a);assert(late.text.includes(Y.name(b)));
      assert(!setup.EventLedger.knows(late._youth209.eventId,'player'));
      assert(Y.observeDisplayed(late,late.text,a));
      assert(setup.EventLedger.knows(late._youth209.eventId,'player'));
    }finally{Y.roll=old;}
  });
  test('world RNG is not advanced while selecting an emotional imprint',()=>{
    const {Y,R,a,b}=fresh('rng');
    const before=JSON.stringify(setup.RNG.ensure().counters);
    const p=R.snapshot(a,b,[],3);
    for(let i=0;i<50;i++)R.choose(p,Y.roll(`thought:${i}`),i%2?'relieved':'');
    assert.equal(JSON.stringify(setup.RNG.ensure().counters),before);
  });
}
