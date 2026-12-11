/* World discovery paths, sound interruption, knowledge gate and grounded cast. */
export function registerWorldDiscoveries042Tests(h){
  const {testAt,assert,setup,resetExpeditionWorld,State,context}=h;
  let serial=12000;
  const test=(name,fn)=>testAt(serial++,`v042 world discoveries: ${name}`,fn);
  const fresh=seed=>{
    resetExpeditionWorld({day:2,hour:12,minute:0,locationId:4,bastionMapSeen:true,
      rngState:{version:1,seed:`discoveries042:${seed}`,counters:{},persistent:{}}});
    return {D:setup.WorldDiscoveries,V:setup.WorldDiscoveryVoices,S:setup.SocialFabric};
  };
  const clock=(d,h=12)=>setup.WorldState.setClock(d,h,0);
  const sampleReport=(kind,seed)=>{
    const yard=setup.ExpeditionYard.ensure({skipRelics:true});
    const entry=yard.expeditionCalendar.expeditions.find(e=>e.manifestId===
      (kind==="map"?"salvageSweep":"huntingParty")&&e.status==="scheduled");
    assert(entry,`missing ${kind} expedition`);
    const people=setup.NPCState.population().filter(p=>p.alive!==false&&Number(p.age)>=18);
    return {entry,report:{id:`report-test-${seed}`,expeditionId:entry.id,
      manifestId:entry.manifestId,returnAbsolute:setup.WorldState.absoluteMinute(),
      outcome:"success",leaderId:people[0].id,crewIds:[people[0].id,people[1].id]}};
  };
  test('four-language conversation strings, roles and no unknown translation placeholders',()=>{
    fresh('i18n');for(const lang of ['fr','en','es','hu']){
      const t=setup.translations[lang];
      for(const k of ['hum.ask','hum.fear','hum.hope','hum.rational','hum.ash','hum.listener','hum.circle',
        'hum.flame','hum.child','hum.follower','specimen.ask','specimen.examined','specimen.lost',
        'map.ask','map.request','map.confirmed','belief.ask','belief.circle','belief.critic',
        'report.specimen','report.map','site.depot'])
        assert.equal(typeof t[`world042.${k}`],'string',`${lang} ${k}`);
    }
    assert(setup.translations.fr['world042.hum.ask'].includes('Bourdon'));
  });
  test('an actual Hum silence emits a physical incident without premature knowledge',()=>{
    const {D}=fresh('physical');
    // The audio bridge is not a display observer unless a real world scene exists.
    const doc=context.document;context.document=undefined;
    let state;try{state=setup.HumActivity.applyShift('silence');}finally{context.document=doc;}
    const h=D.state().hum[0];assert(h&&state.mode==='silence');
    assert(setup.EventLedger.findRecord(h.id));
    assert(!setup.EventLedger.knows(h.id,'player'));
    assert.equal(D.recentHum(),null);
    assert.equal(setup.WorldDiscoveryVoices.available(setup.NPCState.population()[0]).filter(a=>a.kind==='hum').length,0);
  });
  test('a real observed silence reveals the question, no arbitrary future prophecy',()=>{
    const {D,V}=fresh('observed');
    const doc=context.document;context.document=undefined;
    try{setup.HumActivity.applyShift('silence');}finally{context.document=doc;}
    const h=D.state().hum[0];assert(!h.observed);
    assert(D.observeHum());assert(h.observed);assert(setup.EventLedger.knows(h.id,'player'));
    const person=setup.NPCState.population().find(p=>p.alive!==false);
    assert(V.available(person).some(a=>a.id.includes(h.id)));
    clock(13);assert.equal(D.recentHum(),null);
  });
  test('the physical Hum audio predicate responds to spontaneous shifts and restoration',()=>{
    const {D}=fresh('audio');
    assert.equal(setup.SceneAudio.humSilenceActive(),false);
    setup.HumActivity.applyShift('silence');
    assert.equal(setup.SceneAudio.humSilenceActive(),true);
    clock(3);assert.equal(setup.SceneAudio.humSilenceActive(),false);
  });
  test('music and Hum tracks stop and resume without changing saved audio level',()=>{
    const {D}=fresh('audio-music');
    const A=setup.SceneAudio;
    const original={unlocked:A._unlocked,tracks:A._tracks,create:A.createTrack,
      world:A.isPlayingWorld,level:A.level,weather:A.weatherForScene,
      district:A.districtForScene,music:A.musicForScene,Audio:context.Audio};
    let plays=0,pauses=0;
    try{
      context.Audio=function FakeAudio(){};
      A._unlocked=true;A._tracks={};
      A.createTrack=key=>A._tracks[key]||(A._tracks[key]={paused:true,
        play(){this.paused=false;plays++;return Promise.resolve();},
        pause(){this.paused=true;pauses++;},volume:0});
      A.isPlayingWorld=()=>true;A.level=()=>.7;
      A.weatherForScene=()=>null;A.districtForScene=()=>null;A.musicForScene=()=>"piano";
      A.sync();assert(!A._tracks.hum.paused);assert(!A._tracks.piano.paused);
      const preferencesBefore=A.level('music');
      setup.HumActivity.applyShift('silence');
      assert(A._tracks.hum.paused);assert(A._tracks.piano.paused);
      assert.equal(A.level('music'),preferencesBefore);
      clock(3);A.sync();assert(!A._tracks.hum.paused);assert(!A._tracks.piano.paused);
      assert(plays>=4&&pauses>=2);
    }finally{
      A._unlocked=original.unlocked;A._tracks=original.tracks;A.createTrack=original.create;
      A.isPlayingWorld=original.world;A.level=original.level;A.weatherForScene=original.weather;
      A.districtForScene=original.district;A.musicForScene=original.music;context.Audio=original.Audio;
    }
  });
  test('four residents may respond differently to the same real interruption',()=>{
    const {D,V}=fresh('voices');setup.HumActivity.applyShift('silence');D.observeHum();
    const population=setup.NPCState.population().filter(p=>Number(p.age)>=18);
    assert(population.length>10);
    const tones=new Set(population.map(p=>V.tone(p,D.recentHum())));
    assert(tones.size>=3,`too few reactions: ${[...tones]}`);
  });
  test('a question does not teach or record the answer before its rendered text',()=>{
    const {D,V}=fresh('spoken');setup.HumActivity.applyShift('silence');D.observeHum();
    const h=D.recentHum(),person=setup.NPCState.population().find(p=>p.alive!==false);
    const action=V.available(person).find(a=>a.kind==='hum');assert(action);
    const reply=V.act(person,action.id);assert(reply._world042);
    assert(!setup.EventLedger.has(`${h.id}:heard:${person.id}`));
    assert(!V.observeDisplayed(reply,reply.text+'x',person));
    assert(!setup.EventLedger.has(`${h.id}:heard:${person.id}`));
    assert(V.observeDisplayed(reply,reply.text,person));
    assert(setup.EventLedger.has(`${h.id}:heard:${person.id}`));
    assert(!V.observeDisplayed(reply,reply.text,person));
    assert(!V.available(person).some(a=>a.kind==='hum'));
  });
  test('new belief is caused by the observed physical absence, uses real adults and existing cults',()=>{
    const {D,S}=fresh('belief'); const number=setup.NPCState.population().length;
    setup.HumActivity.applyShift('silence');const h=D.state().hum[0];
    clock(3);D.advance(3);
    const b=D.state().beliefs[0];assert(b);assert.equal(b.humId,h.id);
    assert(S.present(S.person(b.founderId)));assert(Number(S.person(b.founderId).age)>=18);
    assert(setup.NPC.PUBLIC_CULTS.includes(S.person(b.founderId).cultAffiliation));
    assert.equal(setup.NPCState.population().length,number);
    assert(!setup.EventLedger.knows(b.id,'player'));
    for(let d=4;d<=23;d++){clock(d);D.advance(d);}
    assert(['circle','faded'].includes(b.status));
    assert(b.followers.every(id=>S.person(id)&&Number(S.person(id).age)>=18));
  });
  test('specimen exists only after an actual eligible return record and passes through genuine researcher',()=>{
    const {D,S}=fresh('specimen');const {entry,report}=sampleReport('specimen','specimen');
    const count=setup.NPCState.population().length;
    const f=D.newFind(report,'specimen');assert(f);
    assert.equal(report.worldDiscovery042,f.id);assert.equal(f.status,'found');
    clock(f.day+3);assert(D.examineSpecimen(f,f.day+3));
    assert(D.researcher());assert(S.present(S.person(f.expertId)));
    clock(f.day+9);assert(D.concludeSpecimen(f,f.day+9));
    assert(['catalogued','lost'].includes(f.status));
    assert.equal(setup.NPCState.population().length,count);
    assert(!setup.EventLedger.knows(f.id,'player'));
  });
  test('map is physical evidence in a real return, not an invented Bastion district',()=>{
    const {D}=fresh('map');const before=Object.keys(setup.World.locations).length;
    const {report}=sampleReport('map','map');const f=D.newFind(report,'map');assert(f);
    assert(f.site && f.status==='found');
    assert.equal(Object.keys(setup.World.locations).length,before);
    assert(setup.EventLedger.findRecord(f.id).truth.physicalEvidence);
    assert.equal(f.verifiedBy,null);
  });
  test('map is checked only after an existing scheduled salvage expedition actually returns',()=>{
    const {D}=fresh('verify');const {report}=sampleReport('map','verify');
    const f=D.newFind(report,'map');assert(f);
    const id=D.planMapVerification(f);assert(id);
    assert.equal(f.verifiedBy,null);
    const yard=setup.ExpeditionYard.ensure({skipRelics:true});
    const entry=yard.expeditionCalendar.expeditions.find(e=>e.id===id);assert(entry);
    assert.equal(entry.worldDiscoveryMap042,f.id);
    const before=Object.keys(setup.World.locations).length;
    const result=setup.ExpeditionYard.pushReport(entry,{manifestId:'salvageSweep',
      departureAbsolute:setup.WorldState.absoluteMinute(),returnAbsolute:setup.WorldState.absoluteMinute()+900,
      outcome:'success',crewIds:entry.crewIds||[],leaderId:entry.leaderId,
      playerParticipated:false,rewards:[],consequences:[],incidentIds:[]});
    assert.equal(f.verifiedBy,result.id);
    assert(['confirmed','ruined'].includes(f.status));
    assert.equal(Object.keys(setup.World.locations).length,before);
    assert(setup.EventLedger.findRecord(`${f.id}:checked`).truth.navigableOnBastionMap===false);
  });
  test('no public debate is manufactured without a real finished gathering with a participant',()=>{
    const {D}=fresh('public');const {report}=sampleReport('map','public');
    const f=D.newFind(report,'map');assert(f);
    const p={id:'public040:madeup',type:'expedition',status:'finished',
      participants:[],actorIds:[],locationId:2};
    assert.equal(D.onPublicGathering(p),false);
    p.participants=[f.ownerId];p.actorIds=[f.ownerId];
    assert(D.onPublicGathering(p));
    assert(setup.EventLedger.has(`${f.id}:public:${p.id}`));
  });
  test('new world conversations share existing provider / renderer, no leaks on previews',()=>{
    const {D,V}=fresh('provider');const {report}=sampleReport('map','provider');
    const f=D.newFind(report,'map');const person=setup.NPCState.personById(f.ownerId);
    const group=setup.ConversationProviders.actionGroups(person);
    const question=group.flatMap(x=>x.actions||[]).find(a=>a.id.includes(f.id));assert(question);
    const reply=setup.ConversationProviders.resolveAction(person,question.id).result;
    assert(reply&&reply._world042);
    assert(!setup.EventLedger.knows(f.id,'player'));
    const wrong={id:'not-speaker'};
    assert.equal(V.observeDisplayed(reply,reply.text,wrong),false);
    assert(!setup.EventLedger.knows(f.id,'player'));
    assert(V.observeDisplayed(reply,reply.text,person));
    assert(setup.EventLedger.knows(f.id,'player'));
  });
  test('save data for discovery state is JSON-serializable with event IDs',()=>{
    const {D}=fresh('save');setup.HumActivity.applyShift('silence');
    const state=D.state(),clone=JSON.parse(JSON.stringify(state));
    assert.equal(clone.version,1);assert.equal(clone.hum.length,1);
    assert(setup.EventLedger.findRecord(clone.hum[0].id));
  });
}
