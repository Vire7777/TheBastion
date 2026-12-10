/* v063: an indirect family echo identifies only its real witness as an
 * available continuation speaker. The affected resident can still tell
 * their own genuinely learned youth/adult story. EventLedger is unchanged. */
export function registerResidentStoryWitness063Tests(h) {
  const {testAt,assert,setup,resetExpeditionWorld}=h;
  let serial=23500;
  const test=(name,fn)=>testAt(serial++,`v063 resident witness: ${name}`,fn);
  const reset=tag=>{
    resetExpeditionWorld({day:2,hour:16,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`resident063:${tag}`,counters:{},persistent:{}}});
    const residents=setup.NPCState.population();
    const young=residents.find(p=>p.age>=6&&p.age<18);
    const adult=residents.find(p=>p.age>=18);
    assert(young&&adult);
    for(const p of [young,adult]){p.state.currentLocation=4;p.state.currentVenue=null;}
    return {young,adult,E:setup.EventLedger,R:setup.ResidentStories};
  };
  const family=(tag,{young,adult,E})=>E.emit({
    id:`v063:family:${tag}`,source:'residentGenerations061',
    type:'intergenerationalEcho',threadId:`generations061:v063:${tag}`,
    actorIds:[young.id,adult.id],witnessIds:[adult.id],knownTo:['player'],
    truth:{phase:'first',speakerId:adult.id,otherId:young.id,kind:'worried'}
  });
  test('hearing parent concern never makes the child a witness to that concern',()=>{
    const ctx=reset('not-actor');const {E,R,young,adult}=ctx;
    assert(!R.knownByPlayer(young));assert(!R.knownByPlayer(adult));
    const rec=family('not-actor',ctx);assert(rec);
    assert(E.knows(rec.id,'player'));
    assert(R.knownByPlayer(adult),'actual witness becomes available');
    assert(!R.knownByPlayer(young),'subject of indirect account is not its witness');
    assert.equal(setup.SocialFabric.storyWeights().ongoing,20);
    assert.equal(setup.SocialFabric.storyWeights().newStory,8);
  });
  test('a child with their own firsthand story remains followable',()=>{
    const ctx=reset('own-account');const {E,R,young,adult}=ctx;
    family('own-account',ctx);
    assert(!R.knownByPlayer(young));
    const self=E.emit({id:'v063:youth-own',source:'youth209',type:'sharedWork',
      threadId:'youth209:v063:own',actorIds:[young.id],witnessIds:[young.id],
      knownTo:['player'],truth:{kind:'sharedWork'}});
    assert(self && E.knows(self.id,'player'));
    assert(R.knownByPlayer(young),'firsthand youth account is still followed');
    assert(R.knownByPlayer(adult));
  });
  test('player knowledge revision refreshes the one weak cache',()=>{
    const ctx=reset('invalidate');const {E,R,young,adult}=ctx;
    assert(!R.knownByPlayer(young));
    family('invalidate',ctx);
    assert(!R.knownByPlayer(young));
    const own=E.emit({id:'v063:adult-news',source:'socialFabric021',
      type:'privateLifeMoment',threadId:'personal041:v063:child-personal',
      actorIds:[young.id],witnessIds:[young.id],knownTo:['player'],truth:{phase:'opening'}});
    assert(own && R.knownByPlayer(young));
    assert(R.knownByPlayer(adult));
  });
}
