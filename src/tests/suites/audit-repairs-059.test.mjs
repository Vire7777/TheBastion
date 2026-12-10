/* v059 targeted audit repairs. No long NPC or player simulation. */
export function registerAuditRepairs059Tests(h) {
  const {testAt,assert,setup,resetExpeditionWorld}=h;
  let order=22000;
  const test=(name,fn)=>testAt(order++,`v059 audit repairs: ${name}`,fn);
  const reset=(tag='default',day=15,locationId=4)=>{
    resetExpeditionWorld({day,hour:12,minute:0,locationId,bastionMapSeen:true,
      rngState:{version:1,seed:`v059:${tag}`,counters:{},persistent:{}}});
    return {S:setup.SocialFabric,E:setup.EventLedger,L:setup.PrivateLives};
  };
  test('silence description never pretends the Hum came back immediately in all four languages',()=>{
    reset('hum');
    for(const lang of ['fr','en','es','hu']){
      const dict=setup.translations[lang];
      const lines=['lead','result.observe_failure','result.listened','result.ignored']
        .map(k=>dict[`story.humStops.${k}`]);
      assert(lines.every(s=>typeof s==='string'&&s.length>60));
      assert(!/quelques secondes|for a few seconds|durante unos segundos|néhány másodpercre/i.test(lines.join(' ')));
    }
    assert.equal(setup.HumActivity.DURATION_MINUTES,180);
  });
  test('spoiled food samples distinct eligible residents without fixed age quota',()=>{
    const {S}=reset('food',2);
    const eligible=[...new Set(setup.NPCState.population().map(p=>Number(p.homeLocation)))].map(id=>({id,people:S.waterResidents(id).filter(p=>!p.state?.illness&&!p.state?.injury)}))
      .find(g=>g.people.filter(p=>Number(p.age)>=18).length>=2&&g.people.filter(p=>Number(p.age)<18).length>=2);
    assert(eligible,'a populated district with both age groups');
    const old=S.batchRoll;
    try {
      S.batchRoll=k=>k.startsWith('victim:')?.999999:old(k);
      const batch=S.startFoodBatch(2,eligible.id);
      assert(batch);
      const eligiblePeople=eligible.people.slice().sort((a,b)=>a.id.localeCompare(b.id));
      assert.equal(batch.affectedIds.join(','),[eligiblePeople.at(-1).id,eligiblePeople.at(-2).id].join(','));
      assert.equal(new Set(batch.affectedIds).size,2);
    }finally{S.batchRoll=old;}
  });
  test('known chapters cache is invalidated by new facts and rendered testimony',()=>{
    const {S,E}=reset('cache');
    const a=S.followedSocialThreads();
    assert.strictEqual(S.followedSocialThreads(),a);
    const people=setup.NPCState.population();
    const id='test059:cache:opening';
    E.emit({id,source:'socialFabric021',type:'privateLifeMoment',threadId:'test059:cache',
      actorIds:[people[0].id,people[1].id],knownTo:[]});
    assert(!S.followedSocialThreads().has('private:test059:cache'));
    E.teach(id,'player',{sourceId:people[0].id,firsthand:true});
    const b=S.followedSocialThreads();
    assert.notStrictEqual(b,a);
    assert(b.has('private:test059:cache'));
    assert.strictEqual(S.followedSocialThreads(),b);
    E.emit({id:'test059:cache:other',source:'socialFabric021',type:'materialSocialEncounter',
      threadId:'test059:other',actorIds:[people[0].id,people[1].id],knownTo:['player']});
    assert(S.followedSocialThreads().has('material:test059:other'));
  });
  test('private life cannot reveal a second act of same story to same or other witness today',()=>{
    const {S,L}=reset('private',14,4);
    const kind=L.THEMES.find(k=>L.candidates(k).length);
    assert(kind);
    const episode=L.create(14,kind);
    assert(episode);
    const speaker=S.person(episode.a);
    setup.WorldState.setLocationId(episode.locationId);
    const answer=S.act(speaker,`social021:life041:hear:${episode.id}:opening`);
    assert(answer?._life041);
    assert.equal(episode.lastHeardByPlayerDay,undefined);
    assert(S.observeDisplayed(answer,answer.text,speaker));
    assert.equal(episode.lastHeardByPlayerDay,14);
    const next=S.act(speaker,`social021:life041:hear:${episode.id}:opening`);
    assert(!next._life041);
    const other=S.person(episode.b);
    assert(!L.available(other) || L.available(other)?.e?.id!==episode.id);
    setup.WorldState.setClock(15,12,0);
    assert.notEqual(episode.lastHeardByPlayerDay,setup.WorldState.currentDay());
  });
  test('open-ended listening uses only genuine offered social producer actions after consent',()=>{
    const {S,E}=reset('listen');
    const person=setup.NPCState.population().find(p=>Number(p.age)>=18 && p.alive!==false);
    const B=setup.NPCBiographyEpisodes;
    assert(person);
    const registry=setup.ResidentStories;
    const priorSelect=registry.select,priorRoll=setup.RNG.unitFrom;
    let called=0;
    try {
      registry.select=(p,options)=>{called++;assert.equal(p.id,person.id);
        assert.equal(options.followedOnly,false);
        return {text:'A real witnessed account',chronicle:false};};
      setup.RNG.unitFrom=()=>0;
      const answer=B.listen054(person,'bio254:listen');
      assert.equal(answer.text,'A real witnessed account');
      assert.equal(called,1);
      assert.equal(E.observedRecords('player').filter(r=>r.type==='privateLifeMoment').length,0);
    } finally {registry.select=priorSelect;setup.RNG.unitFrom=priorRoll;}
  });
  test('public French location phrases agree with every named district',()=>{
    reset('places');
    const C=setup.CommunityLife,original=setup.getLanguage;
    try {
      setup.getLanguage=()=> 'fr';
      for(let locationId=1;locationId<=13;locationId++){
        const phrase=C.dateVars({day:2,hour:15,locationId});
        assert(phrase.atPlace && phrase.nearPlace);
        assert(!/^au manufacture|^à place|^à Place/.test(phrase.atPlace));
        assert(!/^près du manufacture/.test(phrase.nearPlace));
      }
      assert(C.dateVars({day:2,hour:15,locationId:5}).atPlace.startsWith('à la manufacture'));
    } finally {setup.getLanguage=original;}
  });
  test('scarcity does not impose 100 percent surcharge on 1-token base goods',()=>{
    reset('economy');const P=setup.EconomicPressure,old=P.priceMultiplier;
    try { P.priceMultiplier=()=>1.1;
      assert.equal(P.price(1,'food',4),1);
      assert.equal(P.price(10,'food',4),11);
    } finally {P.priceMultiplier=old;}
  });
  test('actor sampling is stable regardless of input order and draws from actual people',()=>{
    reset('actors');const people=[{id:'a'},{id:'b'},{id:'c'},{id:'d'},{id:'e'}];
    const E=setup.EverydayEvents,S=setup.StoryEvents;
    for(const picker of [E.choose,S.choose]){
      const once=picker(people,'one',3).map(p=>p.id);
      const again=picker(people.slice().reverse(),'one',3).map(p=>p.id);
      assert.deepEqual(again,once);
      assert.equal(new Set(once).size,3);
    }
  });
  test('address labels for adult and younger residents exist in four languages',()=>{
    reset('politeness');
    for(const language of ['fr','en','es','hu']){
      assert(setup.translations[language]['opinion050.ask']);
      assert(setup.translations[language]['opinion050.askYoung']);
      assert(setup.translations[language]['story254.listen.ask']);
      assert(setup.translations[language]['story254.listen.askYoung']);
    }
    assert(/vous/i.test(setup.translations.fr['opinion050.ask']));
    assert(/tu/i.test(setup.translations.fr['opinion050.askYoung']));
    assert(/opina/i.test(setup.translations.es['opinion050.ask']));
    assert(/piensas/i.test(setup.translations.es['opinion050.askYoung']));
    const provider=setup.ConversationProviders.list().find(p=>p.id==='opinions050');
    assert(provider);
    assert(setup.translations.fr['opinion050.introYoung'].includes('veux-tu'));
    assert(setup.translations.fr['opinion050.intro'].includes('voulez-vous'));
    assert(setup.translations.hu['opinion050.introYoung'].includes('szeretnél'));
    assert(setup.translations.hu['opinion050.intro'].includes('szeretne'));
  });
  test('Cendriers belong to exactly one existing novel-canon term',()=>{
    reset('canon');const matches=setup.Canon.terms().filter(t=>t.id==='cendriers');
    assert.equal(matches.length,1);
    assert(setup.Canon.entry('world.haven041.cendriers'));
  });
}
