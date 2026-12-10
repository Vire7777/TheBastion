/* v062: cross-generation accounts MUST cross the one real rendering boundary.
 * The v061 tests called G.observeDisplayed directly and therefore missed that
 * ConversationProviders.renderedObservers had not registered that function. */
export function registerResidentGenerations062Tests(h) {
  const {testAt,assert,setup,resetExpeditionWorld,State,context}=h;
  let serial=23300;
  const test=(name,fn)=>testAt(serial++,`v062 intergenerational display: ${name}`,fn);
  const prepare=(tag)=>{
    resetExpeditionWorld({day:2,hour:16,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`generations062:${tag}`,counters:{},persistent:{}}});
    const G=setup.ResidentGenerations,S=setup.SocialFabric,E=setup.EventLedger,
      P=setup.ConversationProviders;
    const people=setup.NPCState.population();
    const young=people.find(p=>p.age>=6&&p.age<18),
      other=people.find(p=>p.id!==young.id&&p.age>=6&&p.age<18),
      adult=people.find(p=>p.age>=18);
    assert(young && other && adult);
    setup.NPC.addMutualRole(young,adult,'child','parent',{trust:35},{trust:45});
    for(const p of [young,other,adult]){
      p.state.currentLocation=4;p.state.currentVenue=null;
    }
    const origin=E.emit({id:`g062:${tag}`,source:'youth209',type:'blame',family:'youthSocial',
      threadId:`youth209:062:${tag}`,actorIds:[young.id,other.id],witnessIds:[young.id,other.id],
      knownTo:[],truth:{kind:'blame',actorId:young.id,targetId:other.id}});
    assert(origin);
    // Isolate the real parent and prevent an unrelated co-present candidate
    // from winning the weighted draw on these synthetic test fixtures.
    const original=G.relationshipCandidates;
    G.relationshipCandidates=p=>p.id===young.id?[adult]:[];
    try{
      setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    }finally{G.relationshipCandidates=original;}
    const thread=G.state().threads.find(t=>t.originId===origin.id);
    assert(thread,'the world must produce a genuine family reaction');
    return {G,S,E,P,thread,young,adult,origin};
  };
  test('the one post-render observer registry includes family accounts exactly once',()=>{
    const {P}=prepare('registry');
    const all=P.renderedObservers.map(([name,method])=>`${name}.${method}`);
    assert.equal(all.filter(x=>x==='ResidentGenerations.observeDisplayed').length,1);
    assert(all.indexOf('ResidentGenerations.observeDisplayed')>all.indexOf('SocialFabric.observeDisplayed'));
  });
  test('rendered parent testimony teaches player, not an unrendered preview',()=>{
    const {G,E,P,thread,adult,origin}=prepare('display');
    const result=G.tell(adult,thread.firstId);
    assert(result._generations061);
    assert(!E.knows(thread.firstId,'player'));
    assert(!E.knows(origin.id,'player'));
    assert.equal(P.observeRendered(adult,result,'not the printed account'),0);
    assert(!E.knows(thread.firstId,'player'));
    assert(P.observeRendered(adult,result,result.text)>=1);
    assert(E.knows(thread.firstId,'player'));
    assert.equal(E.findRecord(thread.firstId).perceptions.player.sourceId,adult.id);
    assert(!E.knows(origin.id,'player'),'a family echo is not an eyewitness account of its source');
    assert(!setup.SocialFabric.playerFollowedThread(origin.threadId,'youth'),
      'family hearsay cannot mark the original youth story as heard');
    assert(setup.SocialFabric.playerFollowedThread(thread.id,'intergen'));

    assert.equal(P.observeRendered(adult,result,result.text),0);
  });
  test('the wrong speaker cannot teach a family secret even when the words match',()=>{
    const {G,E,P,thread,adult,young}=prepare('wrong-witness');
    const result=G.tell(adult,thread.firstId);assert(result._generations061);
    P.observeRendered(young,result,result.text);
    assert(!E.knows(thread.firstId,'player'));
    assert(!E.knows(result._generations061.recordId,'player'));
    P.observeRendered(adult,result,result.text);
    assert(E.knows(thread.firstId,'player'));
  });
  test('the subject of a family reaction cannot impersonate its real witness',()=>{
    const {G,E,P,thread,adult,young}=prepare('affected-is-not-witness');
    const event=E.findRecord(thread.firstId);
    assert(event.actorIds.includes(young.id),'the child was affected');
    assert(!event.witnessIds.includes(young.id),'the child did not witness the adult reaction');
    assert(!G.eligibleRecords(young).some(o=>o.record.id===thread.firstId));
    const staged=G.tell(adult,thread.firstId);assert(staged._generations061);
    staged._generations061.personId=young.id;
    P.observeRendered(young,staged,staged.text);
    assert(!E.knows(thread.firstId,'player'));
  });
  test('a true later chapter is learned via the same one rendered boundary',()=>{
    const {G,S,E,P,thread,adult,young}=prepare('sequel');
    const first=G.tell(adult,thread.firstId);
    assert(P.observeRendered(adult,first,first.text)>0);
    setup.WorldState.setClock(thread.dueDay,16,0);
    young.state.currentLocation=4;adult.state.currentLocation=4;
    S.runProducer('residentGenerations061');
    assert(E.findRecord(thread.secondId),'later event must exist before dialogue');
    const second=G.tell(adult,thread.secondId);
    assert(second._generations061);
    assert(!E.knows(thread.secondId,'player'));
    assert(P.observeRendered(adult,second,second.text)>0);
    assert(E.knows(thread.secondId,'player'));
  });
  test('a family story already heard remains followable beyond the incidental 45-day pruning',()=>{
    const {G,S,E,P,thread,adult,young}=prepare('retention');
    const first=G.tell(adult,thread.firstId);
    assert(P.observeRendered(adult,first,first.text)>0);
    assert(S.playerFollowedThread(thread.id,'intergen'));
    // A long absence must not silently throw away an already followed witness.
    setup.WorldState.setClock(100,16,0);
    young.state.currentLocation=4;adult.state.currentLocation=4;
    S.runProducer('residentGenerations061');
    assert(G.state().threads.some(t=>t.id===thread.id),
      'the shared followed-story key must preserve the family sequel');
    assert(E.knows(thread.firstId,'player'));
  });
  test('direct personal testimony is offered before optional second-hand echoes',()=>{
    const {G,E,thread,adult}=prepare('priority');
    const R=setup.ResidentStories,old=R.candidates;
    assert(G.offer(adult).length,'the new reaction is available when no direct chapter is offered');
    try {
      R.candidates=()=>[{kind:'private',id:'real-private-firsthand',record:{id:'real-private-firsthand'}}];
      assert.equal(G.offer(adult).length,0,
        'the optional family reaction must not drown out a direct personal chapter');
    } finally {R.candidates=old;}
    assert(G.offer(adult).length);
    assert(!E.knows(thread.firstId,'player'));
  });
  test('a real conversation renderer publishes cross-generation knowledge',()=>{
    const {G,E,P,thread,adult}=prepare('dom');
    // Use the same renderer as the game and the frozen V1 bot; observation
    // should not rely on calling G.observeDisplayed directly in a test.
    const root=context.document.createElement('div');
    const answer=G.tell(adult,thread.firstId);assert(answer._generations061);
    assert(!E.knows(thread.firstId,'player'));
    setup.GameModal.renderConversationContent(root,adult,answer,true,4,()=>{});
    const node=root.children.find(x=>x.className==='conversation-opening');
    assert(node && String(node.textContent||'').trim().length>0);
    assert(E.knows(thread.firstId,'player'));
  });
}
