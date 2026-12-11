/* v049: adult histories may be hostile AND important. A List does not mean
 * death; a rift is not a disappearance. Only rendered accounts teach facts. */
export function registerAdultRelationshipEcho049Tests(h){
  const {testAt,assert,setup,State,resetExpeditionWorld}=h;
  let n=19200;
  const test=(name,fn)=>testAt(n++,`v049 adult relationship: ${name}`,fn);
  const clock=day=>setup.WorldState.setClock(day,12,0);
  const fresh=tag=>{
    resetExpeditionWorld({day:3,hour:12,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`adult049:${tag}`,counters:{},persistent:{}}});
    const adults=setup.NPCState.population().filter(p=>p&&p.alive!==false&&p.age>=18)
      .sort((a,b)=>a.id.localeCompare(b.id));
    assert(adults.length>6);
    return {E:setup.AdultRelationshipEcho,R:setup.RelationshipImprint,
      S:setup.SocialFabric,B:setup.BurnerPopulation,L:setup.PrivateLives,
      a:adults[0],b:adults[1],c:adults[2]};
  };
  const rivals=tag=>{
    const v=fresh(tag);
    for(const [p,q] of [[v.a,v.b],[v.b,v.a]]){
      const link=setup.NPC.ensureLink(p,q.id);
      link.roles=['rival'];link.resentment=88;link.affinity=-65;
      link.trust=-24;link.familiarity=90;
    }
    return v;
  };
  test('an adult rival can be missed while resentment remains high',()=>{
    const {E,R,a,b}=rivals('hostile');
    const p=E.profile(a,b,3);
    assert(p.grievance>60 && p.importance>50 && p.affection<25);
    const weights=R.weights(p),sum=R.MODES.reduce((s,k)=>s+weights[k],0);
    assert.equal(R.choose(p,weights.missing/(sum*2)),'missing');
    assert(weights.relieved>0 && weights.conflicted>0);
  });
  test('captures only genuine adult links before a Burner selection is compacted',()=>{
    const {E,B,a,b,c}=rivals('capture');
    const unrelated=setup.NPC.getLink(c,b.id);
    // The related adult retains a snapshot; no omniscient bystander is created.
    assert(B.applyLoss(b,3,3));assert(b.archivedResident && !b.socialLinks);
    const threads=E.state().threads;
    assert(threads.some(t=>t.survivorId===a.id && t.otherId===b.id && t.kind==='taken'));
    assert(!threads.some(t=>t.survivorId===c.id && t.otherId===b.id) || Boolean(unrelated));
    const t=threads.find(t=>t.survivorId===a.id);
    assert(t.profile.grievance>60 && t.profile.importance>50);
    assert(t.feelings.first && t.feelings.later && t.feelings.final);
    assert(!setup.EventLedger.knows(t.id+':first','player'));
  });
  test('the taken adult never narrates new adventures; survivor gets dated phases',()=>{
    const {E,B,a,b}=rivals('phases');assert(B.applyLoss(b,3,3));
    const t=E.state().threads.find(x=>x.survivorId===a.id && x.otherId===b.id);assert(t);
    clock(3);assert.equal(E.advance(3),0);
    clock(4);assert(E.advance(4)>=1);
    let rec=setup.EventLedger.findRecord(`${t.id}:first`);assert(rec);
    assert.equal(rec.truth.survivorId,a.id);
    assert.deepEqual([...rec.actorIds],[a.id]);assert(!rec.actorIds.includes(b.id));
    assert(!setup.EventLedger.knows(rec.id,'player'));
    clock(9);assert(E.advance(9)>=1);
    clock(19);assert(E.advance(19)>=1);
    assert(setup.EventLedger.findRecord(`${t.id}:final`));
    assert.equal(E.advance(19),0);
    assert.equal(b.disappearance?.by,'burners');
    assert(!b.death);
  });
  test('a temporary expedition pauses an adult account without declaring a loss',()=>{
    const {E,B,a,b}=rivals('away');assert(B.applyLoss(b,3,3));
    const t=E.state().threads.find(x=>x.survivorId===a.id && x.otherId===b.id);assert(t);
    a.state.expeditionAwayId='real-trip';clock(4);
    E.advance(4);assert(!setup.EventLedger.findRecord(t.id+':first'));
    delete a.state.expeditionAwayId;clock(5);
    assert(E.advance(5)>=1);assert(setup.EventLedger.findRecord(t.id+':first'));
  });
  test('the observer grants a firsthand fact only after EXACT text is rendered',()=>{
    const {E,S,B,a,b}=rivals('display');assert(B.applyLoss(b,3,3));clock(4);E.advance(4);
    const account=E.available(a);assert(account);
    const id=`social021:adult049:hear:${account.rec.id}`;
    assert(S.actionGroups(a).some(g=>g.actions?.some(item=>item.id===id)));
    const result=S.act(a,id);assert(result._adult049);
    assert(result.text.includes(`${b.firstName} ${b.lastName}`));
    assert(!setup.EventLedger.knows(account.rec.id,'player'));
    assert(!S.observeDisplayed(result,'unrelated text',a));
    assert(!setup.EventLedger.knows(account.rec.id,'player'));
    assert(S.observeDisplayed(result,result.text,a));
    assert(setup.EventLedger.knows(account.rec.id,'player'));
    assert(!S.observeDisplayed(result,result.text,a));
    assert(!E.available(a),'a second stage is not told in the same visit');
  });
  test('save-reload preserves the original reaction even if relations change later',()=>{
    const {E,B,a,b}=rivals('save');assert(B.applyLoss(b,3,3));
    const t=E.state().threads.find(x=>x.survivorId===a.id && x.otherId===b.id);assert(t);
    const feelings=JSON.stringify(t.feelings),profile=JSON.stringify(t.profile);
    State.variables=JSON.parse(JSON.stringify(State.variables));
    const t2=E.state().threads.find(x=>x.id===t.id);
    assert.equal(JSON.stringify(t2.feelings),feelings);
    assert.equal(JSON.stringify(t2.profile),profile);
    clock(4);assert(E.advance(4)>=1);
    assert.equal(E.advance(4),0);
  });
  test('an adult rift never reports the other resident as abducted or dead',()=>{
    const {E,L,a,b}=rivals('rift');clock(10);
    const ep={id:'personal041:fixture-049',a:a.id,b:b.id,kind:'rivalTheory',startDay:3,
      status:'open',stage:'response',locationId:4};
    assert(L.note(ep,'ending',10,'distant'));
    const t=E.state().threads.find(x=>x.survivorId===a.id && x.kind==='rift');assert(t);
    assert(E.state().threads.find(x=>x.survivorId===b.id && x.kind==='rift'));
    clock(13);assert(E.advance(13)>=2);
    const account=E.available(a);assert(account);
    const line=setup.SocialFabric.act(a,`social021:adult049:hear:${account.rec.id}`);
    assert(line.text.includes(`${b.firstName} ${b.lastName}`));
    assert(b.alive!==false && !b.disappearance);
    assert.equal(account.rec.type,'adultBondAfterDistance');
  });
  test('no adult romantic echo is built for a minor or an unknown stranger',()=>{
    const {E,a,b}=fresh('minors');
    const minor=setup.NPCState.population().find(p=>p && p.alive!==false && p.age<18);assert(minor);
    assert.equal(E.newThread({kind:'rift',survivor:a,other:minor,day:3,originId:'faked'}),null);
    assert.equal(E.newThread({kind:'rift',survivor:a,other:b,day:3,originId:'without-history'}),null);
  });
  test('25 authored adult reactions exist in all four languages without claiming death',()=>{
    fresh('languages');
    for(const lang of ['fr','en','es','hu']) {
      assert(setup.translations[lang]['adult049.ask']);
      for(const kind of ['taken','rift'])
      for(const phase of kind==='taken'?['first','later','final']:['first','later'])
      for(const mode of setup.RelationshipImprint.MODES) {
        const key=`adult049.${kind}.${phase}.${mode}`;
        const line=setup.translations[lang][key];
        assert.equal(typeof line,'string',lang+':'+key);
        assert(line.includes('{other}')&&line.length>75,lang+':'+key);
        assert(!/\bdied\b|\bdead\b|\bmuerto\b|\bmort\b|\bmeghalt\b/i.test(line),key);
      }
    }
  });
  test('a spouse remains significant after the official List changes their role',()=>{
    const {E,B,a,b}=fresh('spouse');
    const link=setup.NPC.ensureLink(a,b.id);link.roles=['spouse'];link.affinity=55;link.trust=50;
    a.partnerId=b.id; a.relationshipStatus='partnered';
    const link2=setup.NPC.ensureLink(b,a.id);link2.roles=['spouse'];link2.affinity=50;
    assert(B.applyLoss(b,3,3));
    const t=E.state().threads.find(x=>x.survivorId===a.id && x.otherId===b.id);assert(t);
    assert(t.profile.affection>30 && t.profile.importance>40);
    assert.equal(a.partnerId,null);assert.equal(a.relationshipStatus,'partnerMissing');
  });
  test('old Burner-selection reactions remain permanent even if unheard, and heard facts persist',()=>{
    fresh('compaction');const ledger=setup.EventLedger.ensure();
    const unobserved={id:'adult049:old:unheard',type:'adultBondAfterSelection',
      day:1,knownTo:[],source:'socialFabric021'};
    const observed={id:'adult049:old:heard',type:'adultBondAfterDistance',
      day:1,knownTo:['player'],source:'socialFabric021'};
    ledger.archive[unobserved.id]=unobserved;ledger.archive[observed.id]=observed;
    setup.EventLedger.pruneArchive(ledger,150);
    // v055: the underlying removal by the Burners and its survivor reaction
    // are permanent historical essentials, even before the player learns them.
    assert(ledger.archive[unobserved.id]);assert(ledger.archive[observed.id]);
  });
  test('v060 known adult grief survives long queue expiry and uses common follow-up',()=>{
    const {E,S,B,a,b}=rivals('story060');assert(B.applyLoss(b,3,3));
    const thread=E.state().threads.find(t=>t.survivorId===a.id&&t.otherId===b.id);assert(thread);
    a.state.currentLocation=setup.WorldState.locationId();a.state.currentVenue=null;
    clock(4);E.advance(4);
    const first=E.available(a);assert(first);
    const answer=S.act(a,`social021:adult049:hear:${first.rec.id}`);
    assert(S.observeDisplayed(answer,answer.text,a));
    assert(setup.EventLedger.knows(first.rec.id,'player'));
    assert(S.playerFollowedThread(thread.id,'adultBond'));
    clock(9);E.advance(9);clock(19);E.advance(19);
    clock(180);E.advance(180);
    assert(E.state().threads.some(t=>t.id===thread.id));
    const next=E.available(a);assert(next);
    assert.equal(next.phase,'later');
    assert(setup.ResidentStories.knownByPlayer(a));
    assert(setup.ResidentStories.offer(a).flatMap(g=>g.actions).some(x=>x.id==='social060:follow'));
    assert(setup.ResidentStories.POLICIES.residentSocial.list(a)
      .some(x=>x.kind==='adultBond' && x.record?.id===next.rec.id));
    const resumed=setup.ResidentStories.resolve(a,'social060:follow');
    assert.equal(resumed?._adult049?.recordId,next.rec.id);
    assert(!setup.EventLedger.knows(next.rec.id,'player'));
    assert(S.observeDisplayed(resumed,resumed.text,a));
    assert(setup.EventLedger.knows(next.rec.id,'player'));
  });
  test('do not advance the world random stream by picking adult feelings',()=>{
    const {E,B,a,b}=rivals('rng');
    const before=JSON.stringify(setup.RNG.ensure().counters);
    assert(B.applyLoss(b,3,3));
    assert.equal(JSON.stringify(setup.RNG.ensure().counters),before);
  });
  test('a real adult parent can form a non-romantic account about an abducted child',()=>{
    const {E,B,a}=fresh('parent-taken-135');
    const youth=setup.NPCState.population().find(p=>p?.alive!==false && Number(p.age)<18);
    assert(youth,'initial population includes young residents');
    const one=setup.NPC.ensureLink(a,youth.id),two=setup.NPC.ensureLink(youth,a.id);
    one.roles=['parent'];one.familiarity=100;one.trust=90;one.affinity=95;
    two.roles=['child'];two.familiarity=100;two.trust=90;two.affinity=95;
    assert(B.applyLoss(youth,3,3),'real Burner removal succeeds');
    const thread=E.state().threads.find(t=>t.survivorId===a.id && t.otherId===youth.id && t.kind==='taken');
    assert(thread,'parent remembers their removed child');
    assert.equal(thread.feelings.first,'missing');
    assert(!E.state().threads.some(t=>t.otherId===youth.id && t.kind==='rift'),
      'a child is never placed in adult romantic rupture');
  });
  test('spontaneous loss memory is shown only from a real undisclosed event and is throttled',()=>{
    const {E,B,a,b}=rivals('spontaneous-135');
    assert(B.applyLoss(b,3,3));clock(4);assert(E.advance(4)>=1);
    const original=setup.RNG.unitFrom;
    try{
      setup.RNG.unitFrom=()=>0;
      const account=E.spontaneous(a);assert(account);
      const line=E.spontaneousText(account);assert(line && line.includes(b.firstName));
      const result={text:'Opening of the conversation. '+line};
      assert(E.observeSpontaneous(result,result.text,a));
      assert(setup.EventLedger.knows(account.rec.id,'player'));
      assert.equal(E.spontaneous(a),null,'a witnessed memory is not repeated in the same visit');
    }finally{setup.RNG.unitFrom=original;}
  });

}
