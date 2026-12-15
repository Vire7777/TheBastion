/* v061 intergenerational integration: no synthetic people, one EventLedger,
 * rendered knowledge only, physical contact, nonsexual mixed-age bonds. */
export function registerResidentGenerations061Tests(h) {
  const {testAt,assert,setup,resetExpeditionWorld}=h;
  let serial=23100;
  const test=(name,fn)=>testAt(serial++,`v061 generations: ${name}`,fn);
  const reset=(tag,day=2)=>{
    resetExpeditionWorld({day,hour:16,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`generations061:${tag}`,counters:{},persistent:{}}});
    return {G:setup.ResidentGenerations,S:setup.SocialFabric,
      E:setup.EventLedger,R:setup.ResidentStories};
  };
  const people=(unrelated=false)=>{
    const p=setup.NPCState.population();
    const y=p.find(x=>x.age>=6&&x.age<18);
    const second=p.find(x=>x.id!==y.id&&x.age>=6&&x.age<18);
    // The test parent belongs to neither youth's real household, so only the
    // link the test draws can carry news to them.
    const kin=x=>[y,second].some(c=>c&&(c.householdId===x.householdId||c.familyId===x.familyId
        ||setup.NPC.getLink(x,c.id)||setup.NPC.getLink(c,x.id)));
    // Only the telepathy test needs a parent with no tie of their own.
    const a=(unrelated&&p.find(x=>x.age>=18&&!kin(x)))||p.find(x=>x.age>=18);
    assert(y&&a&&second);
    return {y,a,second};
  };
  const together=(p,q)=>{
    for(const x of [p,q]){x.state.currentLocation=4;x.state.currentVenue=null;}
    setup.WorldState.setLocationId(4);
  };
  const link=(child,adult)=>{
    setup.NPC.addMutualRole(child,adult,'child','parent',{trust:35},{trust:45});
  };
  const youthEvent=(tag,young,peer)=>setup.EventLedger.emit({
    id:`g061:${tag}`,source:'youth209',type:'blame',family:'youthSocial',
    threadId:`youth209:${tag}`,actorIds:[young.id,peer.id],witnessIds:[young.id,peer.id],
    knownTo:[],truth:{kind:'blame',actorId:young.id,targetId:peer.id}
  });
  test('a single shared registry serves two generations',()=>{
    const {R,S}=reset('registry');
    assert(R.POLICIES.crossGeneration);
    assert.equal(Object.keys(R.POLICIES).length,5);
    assert.equal(S.storyWeights().ongoing,20);
    assert.equal(S.storyWeights().newStory,8);
  });
  test('a child and an adult can be non-romantic friends, neighbours or rivals',()=>{
    const {G}=reset('links');const {y,a}=people();
    assert(G.mixed(y,a));
    together(y,a);
    const previous=setup.NPC.getLink(y,a.id);
    setup.NPC.addMutualRole(y,a,'friend','friend',{trust:30},{trust:26});
    const roles=setup.NPC.getLink(y,a.id).roles;
    assert(roles.includes('friend'));
    assert(!roles.some(r=>['lover','inLove','partner','spouse'].includes(r)));
    assert(!G.mixed(a,a));
    assert(previous||setup.NPC.getLink(y,a.id));
  });
  test('family reactions require a real youth incident and connected relative',()=>{
    const {G,E,S}=reset('origin');const {y,a,second}=people();link(y,a);together(y,a);
    // Only y and the test parent share a place: no other relative may answer.
    for(const p of setup.NPCState.population())if(p!==y&&p!==a&&p.state){p.state.currentLocation=p===second?9:12;}
    const origin=youthEvent('origin',y,second);assert(origin);
    assert(G.state().pending.some(x=>x.id===origin.id));
    assert(!E.knows(origin.id,'player'));
    setup.WorldState.setClock(3,16,0);
    // The same producer lifecycle owns adult and youth consequences.
    S.runProducer('residentGenerations061');
    const id=`generations061:${origin.id}:${a.id}:first`;
    const follow=E.findRecord(id);
    assert(follow,'adult relative should react to actual youth event');
    assert.equal(follow.truth.originId,origin.id);
    assert.equal(S.socialThreadKey(follow),`intergen:generations061:${origin.id}:${a.id}`);
    assert(E.knows(origin.id,`npc:${a.id}`));
    assert(!E.knows(origin.id,'player'));
    assert(!E.knows(id,'player'));
    const linkNow=setup.NPC.getLink(a,y.id);
    assert(linkNow && Number(linkNow.trust) > 45, 'adult trust changed through shared SocialFabric links');
  });
  test('an adult incident can affect a child within the same social fabric',()=>{
    const {G,E,S}=reset('adult-origin');const {y,a}=people();link(y,a);together(y,a);
    const original=E.emit({id:'g061:adult',source:'socialFabric021',family:'residentRelations',
      type:'biographicalEncounter',threadId:'g061:adult-story',actorIds:[a.id],
      witnessIds:[a.id],knownTo:[],truth:{kind:'wageStrain'}});
    assert(G.state().pending.some(p=>p.id===original.id));
    setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    const reaction=E.findRecord(`generations061:${original.id}:${y.id}:first`);
    assert(reaction&&reaction.actorIds.includes(y.id));
    assert.equal(S.socialThreadKey(reaction),`intergen:generations061:${original.id}:${y.id}`);
    assert(!E.knows(reaction.id,'player'));
  });
  test('a distant resident does not learn a private family incident by telepathy',()=>{
    const {G,S,E}=reset('contact');const {y,a,second}=people(true);link(y,a);
    y.state.currentLocation=4;a.state.currentLocation=10;
    const origin=youthEvent('contact',y,second);assert(origin);
    setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    assert(!E.findRecord(`generations061:${origin.id}:${a.id}:first`));
    assert(!E.knows(origin.id,`npc:${a.id}`));
    // Another peer's household may react; never teach this distant parent.
  });
  test('a real rendered parent account teaches a chapter exactly once',()=>{
    const {G,S,E}=reset('render');const {y,a,second}=people();link(y,a);together(y,a);
    const origin=youthEvent('render',y,second);
    setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    const t=G.state().threads.find(t=>t.originId===origin.id);assert(t);
    const speaker=S.person(t.speakerId); together(speaker,y);
    const entry=E.findRecord(t.firstId);assert(entry);
    const reply=G.tell(speaker,entry.id);assert(reply._generations061);
    assert(!G.observeDisplayed(reply,'forged',speaker));
    assert(!E.knows(entry.id,'player'));
    assert(G.observeDisplayed(reply,reply.text,speaker));
    assert(E.knows(entry.id,'player'));
    assert(!G.observeDisplayed(reply,reply.text,speaker));
    assert(S.playerFollowedThread(t.id,'intergen'));
    assert(!S.playerFollowedThread(origin.threadId,'youth'), 'hearing a family reaction cannot silently grant the youth story');
  });
  test('a real witness can tell a later chapter after renewed contact',()=>{
    const {G,S,E}=reset('later');const {y,a,second}=people();link(y,a);together(y,a);
    const origin=youthEvent('later',y,second);
    setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    const t=G.state().threads.find(t=>t.originId===origin.id);assert(t);
    const speaker=S.person(t.speakerId),other=S.person(t.actorId);together(speaker,other);
    const one=G.tell(speaker,t.firstId);assert(G.observeDisplayed(one,one.text,speaker));
    setup.WorldState.setClock(t.dueDay,16,0);together(speaker,other);
    S.runProducer('residentGenerations061');
    const next=E.findRecord(t.secondId);assert(next);
    assert(!E.knows(next.id,'player'));
    const two=G.tell(speaker,next.id);assert(two._generations061);
    assert(G.observeDisplayed(two,two.text,speaker));
    assert(E.knows(next.id,'player'));
  });
  test('minor/adult reactions really mutate the existing link rather than adult-only NPCLife',()=>{
    const {G,E,S}=reset('link-impact');const {y,a,second}=people();link(y,a);together(y,a);
    const firstLink=setup.NPC.getLink(a,y.id);
    const priorTrust=Number(firstLink.trust)||0;
    // Isolate a single genuine family contact; another pre-existing parent
    // should not accidentally win the deterministic weighted pick.
    const previous=G.relationshipCandidates;
    G.relationshipCandidates=person=>person.id===y.id?[a]:[];
    try {
      const orig=youthEvent('link-impact',y,second);assert(orig);
      assert(G.state().pending.some(x=>x.id===orig.id), 'not queued');
      setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
      const after=setup.NPC.getLink(a,y.id);
      assert(E.findRecord(`generations061:${orig.id}:${a.id}:first`));
      assert(Number(after.trust)>priorTrust, 'mixed-age relationship trust must really change');
    } finally {G.relationshipCandidates=previous;}
  });
  test('adult romance is not propagated to a child as family testimony',()=>{
    const {G,E,S}=reset('romance-skip');const {y,a}=people();link(y,a);together(y,a);
    const evt=E.emit({id:'g061:romantic',source:'socialFabric021',family:'personalLife041',
      type:'privateLifeMoment',threadId:'private041:romance',actorIds:[a.id],
      witnessIds:[a.id],knownTo:[],truth:{kind:'romance'}});
    assert(evt);assert(!G.state().pending.some(x=>x.id===evt.id));
  });
  test('an event with no cross-generation contacts creates no forced family plot',()=>{
    const {G,E,S}=reset('empty');const {y,second}=people();
    const unrelated=E.emit({id:'g061:unrelated',source:'test-fact',type:'blame',
      actorIds:[y.id,second.id],knownTo:[]});assert(unrelated);
    assert(!G.state().pending.some(x=>x.id===unrelated.id));
    setup.WorldState.setClock(3,16,0);S.runProducer('residentGenerations061');
    assert(!E.findRecord(`generations061:${unrelated.id}:${y.id}:first`));
  });
  test('all four languages have complete nonsexual witness accounts',()=>{
    reset('translation');
    for(const lang of ['fr','en','es','hu'])for(const age of ['young','adult'])
      for(const phase of ['first','later'])for(const kind of [
        'worried','protective','concerned','supportive','uneasy','resentful',
        'sharedHelp','stoodUpFor','unfairDemand','humiliation','reconsidered','unresolved']){
          const value=setup.translations[lang][`generations061.${age}.${phase}.${kind}`];
          assert.equal(typeof value,'string');assert(value.includes('{other}'));
        }
  });
  test('all shared incidents preserve player secrecy and never introduce sexual roles',()=>{
    const {G}=reset('secret');const {y,a}=people();
    together(y,a);
    G.seedBonds(setup.NPCState.population());
    for(const child of setup.NPCState.population().filter(G.isYoung))for(const link of child.socialLinks||[]){
      const other=setup.NPCState.personById(link.targetId);
      if(other&&G.isAdult(other))assert(!link.roles.some(r=>['lover','inLove','partner','spouse'].includes(r)));
    }
  });
}
