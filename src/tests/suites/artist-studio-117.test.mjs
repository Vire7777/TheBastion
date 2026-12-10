/* v117: private recipe gate, demand recovery, authentic studio residents and joint economics. */
export function registerArtistStudio117Tests(h) {
 const {testAt,assert,setup,State,reset}=h;
 let index=0;
 const test=(name,fn)=>testAt(42640+(++index),'v117 artist studio: '+name,fn);
 const start=(opts={})=>{
   reset({day:20,hour:12,minute:0,locationId:10,location:'lowerDistrict',money:120,
    inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
    infirmaryAssessmentComplete:true,infirmaryStage:'finished',...opts});
   setup.NPC.ensurePopulation();
   setup.Housing.ensure().assigned=false;
   setup.LowerDistrict.discoverPlace('artStudio');
   State.passage='BastionLowerArtStudio';
   setup.WorldState.setLocationId(10);
   return setup.ArtCareer;
 };
 test('private room allows only two original recipes, even when calling the domain API',()=>{
   const A=start();
   const h=setup.Housing.ensure();h.assigned=true;State.passage='BastionHome';
   A.state().tools=true;
   const all=[...new Set(Object.values(A.RECIPES).flatMap(r=>r.parts))];
   setup.Economy.inventory().push(...all);
   assert.deepEqual([...A.HOME_RECIPES],['hangingIron','patchworkMemory']);
   for(const id of Object.keys(A.RECIPES))assert.equal(A.canCraft(id,{skipTime:true}),A.HOME_RECIPES.includes(id),id);
   assert.equal(A.canCraft('jointAssemblage',{skipTime:true}),false);
 });
 test('all six original recipes remain available at the discovered collective studio',()=>{
   const A=start();A.state().tools=true;
   setup.Economy.inventory().push(...Object.values(A.RECIPES).flatMap(r=>r.parts));
   assert.equal(Object.keys(A.RECIPES).length,6);
   for(const id of Object.keys(A.RECIPES))assert(A.canCraft(id,{skipTime:true}),id);
 });
 test('sales lower only same-recipe demand and recover daily in seven days',()=>{
   const A=start({day:50});
   const first={recipe:'hangingIron',quality:3};
   const other={recipe:'gearBird',quality:3};
   const before=A.value(first),control=A.value(other);
   A.state().works.push({id:'s1',recipe:'hangingIron',soldDay:50,status:'sold'},
     {id:'s2',recipe:'hangingIron',soldDay:50,status:'sold'});
   assert(A.value(first)<before);
   assert.equal(A.value(other),control);
   assert.equal(A.demandMultiplier('hangingIron'),0.8);
   setup.WorldState.setClock(53,12,0);
   assert(Math.abs(A.demandMultiplier('hangingIron')-(1-0.2*4/7))<1e-9);
   setup.WorldState.setClock(57,12,0);
   assert.equal(A.demandMultiplier('hangingIron'),1);
 });
 test('only existing adult artist residents are rostered and each is a persistent NPC',()=>{
   start();
   const pool=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=18&&p.occupation==='artist');
   assert(pool.length>=4,'one host plus three other artists');
   const roster=setup.ArtStudio.regulars();
   assert.equal(roster.length,3);
   assert(roster.every(p=>pool.includes(p)&&setup.NPC.personById(p.id)===p));
   const owner=setup.LowerDistrict.venueOwner('artStudio');
   assert(roster.every(p=>p.id!==owner.id));
 });
 test('daytime schedules place real artists in actual studio venue, night schedule does not',()=>{
   start({day:20,hour:12});
   setup.NPC.updateAllLocations();
   const S=setup.ArtStudio;
   const inside=S.present();
   assert(inside.length>=1,'a daytime regular is present');
   assert(inside.every(p=>p.state.currentLocation===10&&p.state.currentVenue==='artStudio'));
   assert(inside.every(p=>setup.NPC.isVisibleToPlayer(p)));
   setup.WorldState.setClock(20,23,0);
   setup.NPC.updateAllLocations();
   assert.equal(S.present().length,0,'all three go home or elsewhere after workshop hours');
   assert.equal(setup.LowerDistrict.venueIsOpen('artStudio'),true);
 });
 test('sharing ideas requires physical presence and cannot be farmed on the same day',()=>{
   start({day:20,hour:12});
   setup.NPC.updateAllLocations();
   const S=setup.ArtStudio,p=S.present()[0];
   assert(p);
   setup.NPC.revealPublicOccupation(p);
   assert.equal(S.canExchange(p.id),true);
   const result=S.exchange(p.id);
   assert(result);
   assert.equal(S.canExchange(p.id),false);
   assert((p.playerRelation?.familiarity||0)>0);
 });
 test('a joint work requires a present trusted artist and uses real inventory and time',()=>{
   const A=start({day:20,hour:12});
   setup.NPC.updateAllLocations();
   const S=setup.ArtStudio,p=S.present()[0];
   assert(p);
   setup.NPC.revealPublicOccupation(p);
   A.state().tools=true;
   setup.Economy.inventory().push('scrapCloth','glassMarbles','wire');
   assert.equal(A.canCraft('jointAssemblage',{partnerId:p.id}),false,'requires relationship');
   p.playerRelation.familiarity=10;p.playerRelation.trust=4;
   assert(A.canCraft('jointAssemblage',{partnerId:p.id}));
   const money=setup.Economy.tokens();
   const before=setup.WorldState.absoluteMinute();
   const work=A.craft('jointAssemblage',{partnerId:p.id});
   assert(work&&work.partnerId===p.id);
   assert.equal(setup.Economy.tokens(),money-2);
   assert(setup.WorldState.absoluteMinute()>=before+240);
   assert.equal(setup.Economy.inventory().includes('glassMarbles'),false);
   assert.equal(A.canCraft('jointAssemblage',{partnerId:p.id}),false,'one joint session per day');
   assert(setup.t('art117.recipe.jointAssemblage'));
 });
 test('joint proceeds split 70/30 without generating tokens and reject full wallet',()=>{
   const A=start();
   const p=setup.ArtStudio.regulars()[0], work={id:'c1',recipe:'jointAssemblage',quality:3,partnerId:p.id};
   const money=setup.Economy.tokens(),wallet=setup.NPCEconomy.profile(p);
   wallet.wallet=10;
   assert(A.canReceiveSale(work,20));
   assert(A.receiveSale(work,20));
   assert.equal(setup.Economy.tokens(),money+14);
   assert.equal(wallet.wallet,16);
   wallet.wallet=setup.NPCEconomy.MAX_WALLET;
   assert.equal(A.canReceiveSale(work,20),false);
   assert.equal(A.receiveSale(work,20),false);
 });
 test('new scene image is wired and all new copy exists in four languages',()=>{
   start();
   assert.equal(setup.SceneBackgrounds.venues.BastionLowerArtStudio,'assets/backgrounds/lower-district-artist-studio.webp');
   for(const lang of ['fr','en','es','hu'])for(const key of ['home.limit','studio.allRecipes','social.heading',
    'social.exchange','social.collabDesc','social.collabSuccess','recipe.jointAssemblage'])
    assert(setup.translations[lang][`art117.${key}`],`${lang}.${key}`);
 });
}
