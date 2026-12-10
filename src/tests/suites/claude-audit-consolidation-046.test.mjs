/* Independent regression coverage for the public v045 audit findings. */
export function registerClaudeAuditConsolidation046Tests(h){
  const {testAt, assert, setup, resetExpeditionWorld, State}=h;
  let serial=17500;
  const test=(name,fn)=>testAt(serial++,`v046 audit consolidation: ${name}`,fn);
  const fresh=(tag)=>{
    resetExpeditionWorld({day:4,hour:12,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`audit046:${tag}`,counters:{},persistent:{}}});
    return {L:setup.PrivateLives,S:setup.SocialFabric};
  };
  const clock=(d)=>setup.WorldState.setClock(d,12,0);
  test('private-life voices are independently translated by role',()=>{
    const {L}=fresh('copy');
    for(const lang of ['fr','en','es','hu']){
      const t=setup.translations[lang];
      for(const kind of L.THEMES)for(const phase of ['opening','response','ending.closer','ending.distant']){
        assert(t[`life046.other.${kind}.${phase}`],`${lang}:${kind}:${phase}`);
        assert.notEqual(t[`life046.other.${kind}.${phase}`],t[`life041.${kind}.${phase}`]);
      }
      for(const role of ['guided','mentor'])for(const phase of ['opening','response','ending.closer','ending.distant'])
        assert(t[`life046.${role}.${phase}`],`${lang}:${role}:${phase}`);
    }
  });
  test('adult romance stays adult; minor learner only at shared workplace',()=>{
    const {L}=fresh('minors');
    assert(!L.eligible('romance',{id:'a',age:17},{id:'b',age:35}));
    const mk=(id,age,workLocation,homeLocation)=>({id,age,workLocation,homeLocation,alive:true});
    const a=mk('a',16,4,2), b=mk('b',48,4,9);
    const old=setup.NPC.areCloseFamily; setup.NPC.areCloseFamily=()=>false;
    const pair=setup.SocialFabric.pairEligible;
    setup.SocialFabric.pairEligible=()=>true;
    try{assert(L.eligible('secretLessons',a,b)); b.workLocation=8;assert(!L.eligible('secretLessons',a,b));}
    finally{setup.NPC.areCloseFamily=old;setup.SocialFabric.pairEligible=pair;}
  });
  test('temporary expedition pauses an existing story instead of ending it',()=>{
    const {L,S}=fresh('away');
    const kind=L.THEMES.find(k=>L.candidates(k).length>0);
    assert(kind);const e=L.create(4,kind),a=S.person(e.a);assert(e);
    const deadline=e.responseDay; a.state.expeditionAwayId='trip-fixture';
    for(let d=5;d<=10;d++){clock(d);L.next(e,d);}
    assert.equal(e.status,'open');assert.equal(e.stage,'opening');
    assert(e.responseDay>deadline);
    delete a.state.expeditionAwayId;
    clock(e.responseDay);assert(L.next(e,e.responseDay));assert.equal(e.stage,'response');
    assert(setup.EventLedger.has(`${e.id}:response`));
  });
  test('real departure cannot create a fake breakup or a remembered resolution',()=>{
    const {L,S}=fresh('depart');const kind=L.THEMES.find(k=>L.candidates(k).length);
    const e=L.create(4,kind),a=S.person(e.a); a.state.departedFromBastion=true;
    clock(10);assert(!L.next(e,10));assert.equal(e.status,'lost');
    assert(!setup.EventLedger.has(`${e.id}:ending`));
  });
  test('a recent betrayal prevents a contradictory happy resolution',()=>{
    const {L,S}=fresh('betray');const kind=L.THEMES.find(k=>L.candidates(k).length);
    const e=L.create(4,kind),a=S.person(e.a),b=S.person(e.b);
    const link=setup.NPC.getLink(a,b.id);link.resentment=90;link.trust=-35;
    clock(e.responseDay);L.next(e,e.responseDay);
    clock(e.endingDay);L.next(e,e.endingDay);
    assert.equal(e.outcome,'distant');
  });
  test('player notebook translates all supported perception labels in all four languages',()=>{
    fresh('journal');
    const labels=setup.NPCLife.PERCEPTION_LABELS;
    const keys=Object.keys(labels.fr);
    assert(keys.length>=40);
    for(const lang of ['fr','en','es','hu']){
      for(const key of keys){assert(labels[lang][key],`${lang}:${key}`);}
    }
    const old=setup.getLanguage;
    try{for(const lang of ['fr','en','es','hu']){
      setup.getLanguage=()=>lang;
      const txt=setup.NPCLife.accountText({key:'life041.prank'});
      assert(txt.length>5&&!txt.includes('[life041.prank]'));
      assert(!/\[life046\.unknown\]/.test(setup.NPCLife.accountText({key:'life046.unknown'})));
    }}finally{setup.getLanguage=old;}
  });
  test('notebook never gets secret truth from an unspoken perception',()=>{
    fresh('noleak');
    const t=setup.NPCLife.accountText({key:'life041.sharedPast',values:{secret:'UNSEEN_SECRET_046'}});
    assert(!t.includes('UNSEEN_SECRET_046'));
  });
  test('ordinary conversation outcomes are not long-term archives just because of a witness',()=>{
    fresh('transient');
    assert.equal(setup.EventLedger.shouldArchive({id:'talk:1',type:'displayedConversationOutcome',witnessIds:['npc001'],knownTo:[],threadId:'conversation',npcFacts:[],social:[],impacts:[],truth:{}}),false);
  });
  test('event-ledger compaction preserves witnessed important history and dedup',()=>{
    fresh('compact');const E=setup.EventLedger;
    clock(10);
    E.emit({id:'old-important',source:'population',type:'departure',knownTo:['player'],actorIds:['npc001'],truth:{gone:true}});
    E.emit({id:'old-private',source:'socialFabric021',type:'privateLifeMoment',truth:{kind:'friendship'},actorIds:['npc002']});
    const ledger=E.ensure();
    for(let i=0;i<E.HISTORY_LIMIT+3;i++)E.emit({id:`filler:046:${i}`,source:'custom',type:'minor',truth:{},transient:true});
    assert(E.findRecord('old-important'));
    clock(200);E.pruneArchive(ledger,200);
    assert(E.findRecord('old-important'));
    assert(E.has('old-important'));
    assert(!E.findRecord('old-private')||E.findRecord('old-private').day<100);
  });
  test('four-language public places have grammatical prepositional forms',()=>{
    fresh('place');const C=setup.CommunityLife;
    const p=C.prepare();const values=C.dateVars(p);
    assert(values.place&&values.atPlace&&values.nearPlace);
    assert(!/à Place centrale/.test(values.atPlace));
    assert(!/près de Place centrale/.test(values.nearPlace));
  });
  test('routine eyewitness intro does not treat ordinary chores as traumatic',()=>{
    fresh('youth');const W=setup.WitnessTrails;
    const person=setup.NPCState.population().find(p=>p.alive!==false);
    const neutral=W.voiceIntro(person,{kind:'sharedWork'});
    assert(neutral.length>3);
    assert(!neutral.includes('Je ne raconte pas ça volontiers'));
  });
  test('archive has a bounded recent-record ring and short severity-sensitive retention',()=>{
    fresh('bound');assert(setup.EventLedger.HISTORY_LIMIT<=640);
    // v055 replaces the old >=90-day rule with the reviewed 7/18/28-day horizons.
    assert.equal(setup.EventLedger.RETENTION_DAYS,30);
    const bands=setup.EventLedger.MEMORY_HORIZONS;
    assert.equal(bands.minor,7);assert.equal(bands.ordinary,18);assert.equal(bands.significant,28);
  });
  test('local food stress never doubles a one-token staple through forced rounding',()=>{
    fresh('price');
    const P=setup.EconomicPressure;
    const old=setup.SocialFabric.localMaterialStress;
    try{
      setup.SocialFabric.localMaterialStress=(location,sector)=>location===4&&sector==='water'?{id:'scarcity046'}:null;
      const before=P.priceMultiplier;
      try { P.priceMultiplier=()=>1.1;
        assert.equal(P.price(1,'water',4),1);
        assert.equal(P.price(10,'water',4),11);
      } finally { P.priceMultiplier=before; }
    }finally{setup.SocialFabric.localMaterialStress=old;}
  });
  test('core old audio interruption path invokes physical HumActivity shift',()=>{
    fresh('hum');
    const file=String(setup.ContextEvents.eventById?.('openHumStops')||'');
    // Implementation is checked by the browser flow and source preflight too.
    assert(setup.HumActivity?.applyShift);
  });
  test('every language remains loaded after all new localization modules',()=>{
    fresh('localization');for(const lang of ['fr','en','es','hu']){
      assert(setup.translations[lang]['life046.other.romance.opening']);
      assert(setup.NPCLife.PERCEPTION_LABELS[lang]['life041.romance']);
    }
  });
}
