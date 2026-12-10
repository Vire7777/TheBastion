/* v047: independent guardrails for resident youth history, player perception,
 * and repetitive non-factual conversation fallback. No extra population. */
export function registerYouthMemoryAndVoices047Tests(h) {
  const {testAt,assert,setup,resetExpeditionWorld}=h;
  let order=17800;
  const test=(name,fn)=>testAt(order++,`v047 youth continuity: ${name}`,fn);
  const clock=day=>setup.WorldState.setClock(day,12,0);
  const fresh=tag=>{
    resetExpeditionWorld({day:3,hour:12,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`youth047:${tag}`,counters:{},persistent:{}}});
    const Y=setup.YouthLives;
    const pair=Y.candidates(Y.day())[0];
    assert(pair,'a real eligible pair is required');
    return {Y,a:pair.a,b:pair.b};
  };
  const force=(value,fn)=>{const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
    try{return fn();}finally{setup.RNG.unitFrom=old;}};
  const taken=tag=>{
    const {Y,a,b}=fresh(tag);
    const ep=Y.start(a,b,'sharedWork');assert(ep);
    assert(setup.BurnerPopulation.applyLoss(b,3,3));
    clock(ep.nextDay);assert(Y.advanceEpisode(ep,ep.nextDay));
    assert.equal(ep.status,'interrupted');
    return {Y,a,b,ep};
  };
  test('a List interrupts a real peer story without inventing a death',()=>{
    const {Y,b,ep}=taken('list');
    const r=setup.EventLedger.findRecord(ep.lastEventId);
    assert.equal(r.type,'companionTaken');
    assert.equal(r.truth.missingId,b.id);
    assert.equal(b.disappearance?.by,'burners');
    assert(!setup.EventLedger.knows(r.id,'player'));
    clock(ep.endDay+3);assert.equal(Y.advanceAftershock(ep,ep.endDay+3),null);
    assert(!setup.EventLedger.has(`${ep.id}:aftershock`));
  });
  test('the surviving peer has one later recorded consequence after the List',()=>{
    const {Y,a,b,ep}=taken('echo');
    clock(ep.endDay+4);
    const after=Y.advanceAftershock(ep,ep.endDay+4);assert(after);
    assert.equal(after.type,'companionAftershock');
    assert.equal(Array.from(after.actorIds).join(','),a.id);
    assert.equal(after.truth.missingId,b.id);
    assert.equal(ep.lastEventId,after.id);
    assert(!setup.EventLedger.knows(after.id,'player'));
    assert.equal(Y.advanceAftershock(ep,ep.endDay+4),null);
  });
  test('temporary survivor absence delays, never fabricates, the aftershock',()=>{
    const {Y,a,ep}=taken('away');
    clock(ep.endDay+4);a.state.expeditionAwayId='fixture-trip';
    assert.equal(Y.advanceAftershock(ep,ep.endDay+4),null);
    assert(!setup.EventLedger.has(`${ep.id}:aftershock`));
    delete a.state.expeditionAwayId;
    clock(ep.endDay+5);assert(Y.advanceAftershock(ep,ep.endDay+5));
  });
  test('aftershock is disclosed only after the earlier chapters were really rendered',()=>{
    const {Y,a,b,ep}=taken('render');clock(ep.endDay+4);
    const rec=Y.advanceAftershock(ep,ep.endDay+4);assert(rec);
    assert(!setup.EventLedger.knows(rec.id,'player'));
    const heard=[];
    for(let step=0;step<4 && !heard.includes(rec.id);step++){
      clock(ep.endDay+4+step);
      const account=force(.5,()=>Y.account(a));
      assert(account._youth209 && account._youth209.eventId);
      assert(account.text.includes(`${b.firstName} ${b.lastName}`));
      assert(!Y.observeDisplayed(account,'not displayed',a));
      assert(Y.observeDisplayed(account,account.text,a));
      assert(!Y.observeDisplayed(account,account.text,a));
      heard.push(account._youth209.eventId);
    }
    assert.equal(heard[0],`${ep.id}:begin`,'real opening must come first');
    assert(heard.includes(rec.id),'later personal account eventually reaches the aftermath');
    assert(setup.EventLedger.knows(rec.id,'player'));
  });
  test('young residents cannot recount the same episode twice in one day',()=>{
    const {Y,a,ep}=taken('one-per-day');clock(ep.endDay+4);
    Y.advanceAftershock(ep,ep.endDay+4);
    const first=force(.5,()=>Y.account(a));
    assert(Y.observeDisplayed(first,first.text,a));
    assert(Y.wasToldToday(a,ep.id));
    assert.equal(setup.NarrativeAftermath.youthCandidate(a,setup.NarrativeAftermath.state()),null);
    const second=force(.5,()=>Y.account(a));
    assert(!second._youth209 || second._youth209.phase==='none');
    clock(ep.endDay+5);
    assert(!Y.wasToldToday(a,ep.id));
  });
  test('one aftershock voice for each role, in each of the four languages',()=>{
    fresh('locales');
    for(const lang of ['fr','en','es','hu'])for(const bond of ['bond','conflict'])
      for(const role of ['actor','target']){
        const key=`youth209.account.aftershock.${bond}.${role}`;
        assert.equal(typeof setup.translations[lang][key],'string',`${lang}:${key}`);
        assert(setup.translations[lang][key].includes('{other}'));
        assert(setup.translations[lang][key].length>65);
      }
  });
  test('published youth incidents can be heard as street hearsay without early knowledge',()=>{
    const {Y,a,b}=fresh('street');const ep=Y.start(a,b,'blame');assert(ep);
    const fact=Y.publishRumour(ep);assert(fact);
    const candidate=setup.NPCStoryBridge.gossip(a,ep.locationId);
    assert(candidate && candidate.source==='youth209');
    setup.NPC.beginConversation(a);
    const base={text:'talk',_ordinaryTopic247:'bastion'};
    const reply=force(0,()=>setup.NPCStoryBridge.decorate(a,base,{playerLocation:ep.locationId}));
    assert.equal(reply._npcStoryBridge247?.kind,'gossip');
    assert.equal(setup.Rumours.knowledge(fact.id),null);
    assert(!setup.NPCStoryBridge.observeDisplayed(reply,'not displayed'));
    assert.equal(setup.Rumours.knowledge(fact.id),null);
    assert(setup.NPCStoryBridge.observeDisplayed(reply,reply.text));
    assert(setup.Rumours.knowledge(fact.id));
  });
  test('story bridge previews do not reveal an unknown residents name',()=>{
    const {Y,a,b}=fresh('secrecy');const ep=Y.start(a,b,'blame');assert(ep);
    Y.publishRumour(ep);
    setup.NPC.beginConversation(a);
    const oldName=Number(setup.NPC.ensureKnowledge(b).nameLevel)||0;
    const reveal=setup.NPC.revealPublicName;
    let calls=0;setup.NPC.revealPublicName=(...args)=>{calls++;return reveal(...args);};
    try{
      const result=force(0,()=>setup.NPCStoryBridge.decorate(a,
        {text:'talk',_ordinaryTopic247:'bastion'},{playerLocation:ep.locationId}));
      assert(result?.text);assert.equal(calls,0);
      assert.equal(Number(setup.NPC.ensureKnowledge(b).nameLevel)||0,oldName);
    }finally{setup.NPC.revealPublicName=reveal;}
  });
  test('ordinary non-factual talk has five complete alternatives in every tone and language',()=>{
    const {a}=fresh('fallback');
    for(const lang of ['fr','en','es','hu'])for(const topic of ['bastion','wellbeing'])
      for(const mood of ['warm','wary','hard']){
        const lines=Array.from({length:5},(_,index)=>setup.translations[lang][`story249.ordinary.${topic}.${mood}.${index}`]);
        assert(lines.every(text=>typeof text==='string'&&text.length>18),`${lang}:${topic}:${mood}`);
        assert.equal(new Set(lines).size,5);
      }
    const first=force(0,()=>setup.NPCStoryBridge.ordinary(a,{text:'x'},'wellbeing',1));
    assert(setup.NPCStoryBridge.observeDisplayed(first,first.text));
    const next=force(0,()=>setup.NPCStoryBridge.ordinary(a,{text:'x'},'wellbeing',1));
    assert.notEqual(first.text,next.text);
  });
}
