/* v0.2.134: real artist work, exile visits, funded art sales and civic rules. */
export function registerRecoveryFixes134Tests(h) {
  const {testAt, assert, setup, State, resetExpeditionWorld} = h;
  let serial=0;
  const test=(name,fn)=>testAt(44300+(++serial),`v134 corrections: ${name}`,fn);
  const reset=tag=>{
    resetExpeditionWorld({day:30,hour:11,minute:0,locationId:4,money:180,
      bastionMapSeen:true,bastionStatus:'resident',infirmaryAssessmentComplete:true,
      infirmaryStage:'finished',employment:'none',inventory:[],
      rngState:{version:1,seed:`v134:${tag}`,counters:{},persistent:{}}});
    setup.NPC.ensurePopulation();
  };
  test('a visible working artist can discuss work without announcing their profession',()=>{
    reset('artist');State.passage='BastionLowerArtStudio';setup.WorldState.setLocationId(10);
    setup.LowerDistrict.discoverPlace('artStudio');setup.NPC.updateAllLocations();
    const artist=setup.ArtStudio.present()[0];assert(artist);
    artist.knowledge={};
    assert(setup.ArtStudio.isDialogueArtist(artist));
    assert(setup.NPC.isOccupationKnown(artist));
    assert(setup.ArtStudio.canExchange(artist.id));
    State.passage='BastionLowerDistrict';assert(!setup.ArtStudio.isDialogueArtist(artist));
  });
  test('the hunting exile can only attack an actually present boss in the Upper gaming room',()=>{
    reset('boss');const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    const boss=U.boss();assert(U.adult(boss));
    U.ensure().status='exiled';E.state().pursuit={active:true,bossId:boss.id,forgiven:false,
      nextVisitDay:34,trackedDay:30,lastTrackDay:0};
    setup.WorldState.setLocationId(13);State.passage='BastionUpperGamingHouse';
    boss.state.currentLocation=13;boss.state.currentVenue='privateResidence';
    assert(!E.canAttackBoss());boss.state.currentVenue='gaming';assert(E.canAttackBoss());
    State.passage='BastionUpperDistrict';assert(!E.canAttackBoss());
    State.passage='BastionUpperGamingHouse';boss.state.currentLocation=10;
    assert(!E.canAttackBoss());
  });
  test('exile infiltration is earned and short-lived, never a permanent gang pass',()=>{
    reset('gate');const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    const boss=U.boss();U.ensure().status='exiled';
    E.state().pursuit={active:true,bossId:boss.id,forgiven:false,nextVisitDay:34};
    setup.WorldState.setLocationId(13);State.passage='BastionUpperDistrict';
    assert(E.canInfiltrateUpper());
    const old=setup.InteractionResolution.resolve,advance=setup.GameTime.advance;
    setup.InteractionResolution.resolve=()=>({success:true});setup.GameTime.advance=()=>true;
    try{assert(E.infiltrateUpper());}finally{setup.InteractionResolution.resolve=old;setup.GameTime.advance=advance;}
    assert(setup.UpperDistrict.hasTemporaryAccess());assert(!E.canInfiltrateUpper());
    assert.notEqual(U.ensure().status,'member');
  });
  test('independent Council selection excludes fence work and the stored racketeer crew',()=>{
    reset('council');const C=setup.CouncilHouse;
    const pop=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=42);
    const fence=pop.find(x=>x.occupation==='fence');
    if(fence)assert(!C.isIndependentCandidate127(fence,{founding:true}));
    const member=pop.find(p=>!['dealer','smuggler','fence'].includes(p.occupation));assert(member);
    const racket=setup.PlayerState.ensureObject('housingRacketCase064',{crewIds:[]});
    racket.crewIds=[member.id];assert(!C.isIndependentCandidate127(member,{founding:false}));
    racket.crewIds=[];
    const politics=C.ensurePolitics();assert(politics.councilIds.length);
    assert(politics.councilIds.every(id=>Number(setup.NPC.personById(id).age)>=25));
  });
  test('adult escort work alone does not permanently prohibit later cooptation',()=>{
    reset('escort');const e=setup.NPC.ensurePopulation().find(x=>x.occupation==='escort'&&x.alive);
    assert(e);e.age=32;
    const U=setup.UnderworldCareer,boss=U.peekBoss();
    const saved=setup.PlayerState.section('underworldEthos071');
    if(saved){saved.crewIds=[];saved.favoriteId=null;}
    if(e.id!==boss?.id) {
      assert(!setup.CouncilHouse.isIndependentCandidate127(e,{founding:true}));
      assert(setup.CouncilHouse.isIndependentCandidate127(e,{founding:false}));
    }
  });
  test('reseller finds actual high-quarter patrons for expensive consignment',()=>{
    reset('collectors');const A=setup.ArtCareer;
    const wealthy=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=18
      &&(p.homeLocation===13||p.workLocation===13)).slice(0,8);
    assert(wealthy.length>=4);
    for(const p of wealthy)setup.NPCEconomy.profile(p).wallet=30;
    const shares=A.collectorFunding(66,'unlisted');assert(shares?.length>1);
    assert.equal(shares.reduce((s,x)=>s+x.amount,0),66);
    for(const share of shares)assert(share.amount<=18);
  });
  test('collective sale debits every real patron and conserves all tokens',()=>{
    reset('real-sale');const A=setup.ArtCareer;
    State.passage='BastionCentralSquare';setup.WorldState.setLocationId(4);
    const citizens=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=18);
    const seller=citizens.find(p=>p.occupation==='vendor'||p.occupation==='storekeeper')||citizens[0];
    const originals=setup.CentralSquare.presentPeople;
    setup.CentralSquare.presentPeople=()=>[seller];
    const upper=citizens.filter(p=>p.id!==seller.id&&(p.homeLocation===13||p.workLocation===13));
    for(const p of upper)setup.NPCEconomy.profile(p).wallet=35;
    setup.NPCEconomy.profile(seller).wallet=15;
    const work={id:'high134',kind:'crafted',recipe:'forgottenVoice',quality:5,status:'home',soldDay:0};
    A.state().works.push(work);assert(A.placeWork(work), 'consigned artwork must be an actual inventory item');A.state().sales=3;A.state().reputation=22;
    A.state().resellerId=seller.id;
    const oldHash=setup.Utils.stringHash,oldAdvance=setup.GameTime.advance;
    setup.GameTime.advance=()=>true;
    setup.Utils.stringHash=key=>String(key).includes(':buyer')?0:oldHash(key);
    try {
      assert(A.offer(work.id,'consignment'));
      const asking=work.contract.asking;
      assert(asking>=25);
      const patronBefore=new Map(upper.map(p=>[p.id,setup.NPCEconomy.profile(p).wallet]));
      const dealerBefore=setup.NPCEconomy.profile(seller).wallet;
      const playerBefore=setup.Economy.tokens();
      setup.WorldState.setClock(work.contract.dueDay,11,0);
      const result=A.settleReseller();assert(result);
      assert.equal(result.kind,'sold',`unsold when expected a group purchase at ${asking}`);
      assert(work.collectorPayments?.length>1);
      const paid=work.collectorPayments.reduce((s,x)=>s+x.amount,0);
      const totalDeducted=upper.reduce((s,p)=>s+(patronBefore.get(p.id)-setup.NPCEconomy.profile(p).wallet),0);
      assert.equal(paid,asking);assert.equal(totalDeducted,asking);
      const sellerProfit=setup.NPCEconomy.profile(seller).wallet-dealerBefore;
      const playerProfit=setup.Economy.tokens()-playerBefore;
      assert.equal(sellerProfit+playerProfit,asking);
      assert(setup.EventLedger.findRecord(work.saleEventId));
    } finally {setup.Utils.stringHash=oldHash;setup.GameTime.advance=oldAdvance;setup.CentralSquare.presentPeople=originals;}
  });
}
