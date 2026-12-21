/* v116: discoverable artist venue and slightly more viable immediate sales. */
export function registerArtistStudio116Tests(h){
  const {testAt,assert,setup,State,reset}=h;
  let n=0;
  const test=(label,fn)=>testAt(42580+(++n),'v116 artist studio: '+label,fn);
  const start=()=>{
    reset({day:18,hour:23,minute:15,locationId:10,location:'lowerDistrict',money:100,
      inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
      infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
    setup.Housing.ensure().assigned=false;
    State.passage='BastionLowerDistrict';
    return setup.ArtCareer;
  };
  const visitStudio=()=>{
    setup.LowerDistrict.discoverPlace('artStudio');
    State.passage='BastionLowerArtStudio';
    setup.WorldState.setLocationId(10);
  };
  test('collective studio hidden before street exploration, now registered in the existing venue system',()=>{
    const A=start(),L=setup.LowerDistrict;
    assert.equal(L.VENUE_PASSAGES.artStudio,'BastionLowerArtStudio');
    assert(L.discoverableIds().includes('artStudio'));
    assert(!L.knownVenueIds().includes('artStudio'));
    assert.equal(L.enterVenue('artStudio'),false);
    assert.equal(A.atPublicBench(),false);
    L.discoverPlace('artStudio');
    assert(!L.discoverableIds().includes('artStudio'));
    assert(L.knownVenueIds().includes('artStudio'));
  });
  test('a hidden passage cannot bypass venue discovery gate',()=>{
    const A=start();
    State.passage='BastionLowerArtStudio';
    assert.equal(A.atPublicBench(),false);
    assert.equal(A.buyTools(),false);
    visitStudio();
    assert.equal(A.atPublicBench(),true);
    State.passage='BastionLowerDistrict';
    assert.equal(A.atPublicBench(),false);
  });
  test('studio stays open at all hours and rent arrears do not close it',()=>{
    const A=start(); visitStudio();
    const home=setup.Housing.ensure();home.assigned=false;
    home.billing=home.billing||{};home.billing.arrears=21;
    for(const hour of [0,4,8,14,19,23]){
      setup.WorldState.setClock(18,hour,0);
      assert.equal(setup.LowerDistrict.venueIsOpen('artStudio'),true);
      assert.equal(A.atWorkshop(),true);
    }
  });
  test('the workshop has a real NPC host rather than a synthetic contact',()=>{
    start();
    setup.NPC.ensurePopulation();
    const owner=setup.LowerDistrict.venueOwner('artStudio');
    assert(owner && owner.id && owner.alive && Number(owner.age)>=18);
    assert.equal(setup.NPC.personById(owner.id)?.id,owner.id);
  });
  test('the studio never creates player-owned tools or carried materials',()=>{
    const A=start();visitStudio();
    // Control: no NPC stock delivered during this particular test. Separate
    // tests cover the collective stock and its real transferable units.
    const studio=setup.ArtStudio.state();
    studio.sharedStock={};studio.lastStockDay=A.day();
    assert.equal(A.canCraft('hangingIron'),false);
    assert(A.buyTools());
    assert.equal(setup.Economy.tokens(),94);
    assert.equal(A.canCraft('hangingIron'),false);
    setup.Economy.inventory().push('wire','salvagedMetal');
    assert(A.canCraft('hangingIron'));
    // v0.4.0: crafting rolls; these tests check tools and materials, not the roll.
    const created=((fn)=>{const old=A.craftCheck;A.craftCheck=()=>({success:true,outcome:'success'});try{return fn();}finally{A.craftCheck=old;}})(()=>A.craft('hangingIron'));
    assert(created);
    assert.equal(setup.Economy.tokens(),93);
    assert.equal(setup.Economy.inventory().includes('wire'),false);
    assert.equal(setup.Economy.inventory().includes('salvagedMetal'),false);
  });
  test('direct sale payout is improved but remains below consignment on crafted art',()=>{
    const A=start();
    for(const [recipeId,recipe] of Object.entries(A.RECIPES)){
      for(const quality of [1,2,3,4,5]){
        const work={id:'probe',recipe:recipeId,quality};
        const price=A.buyoutPrice(work),value=A.value(work);
        const old=2+quality+A.level();
        assert(price>old,`no improvement for ${recipeId} Q${quality}: ${price} <= ${old}`);
        assert(price<Math.floor(value*0.7)+1,`buyout must leave meaningful consignment upside ${recipeId}`);
      }
      assert(recipe.parts.every(id=>A.yardPrice(id)>0));
    }
    for(let level=0;level<=4;level++){
      A.state().reputation=level*7;
      for(const [recipe] of Object.entries(A.RECIPES))for(let quality=1;quality<=5;quality++){
        const work={id:'probe',recipe,quality};
        assert(A.buyoutPrice(work)<Math.floor(A.value(work)*0.7),'instant buyout should stay below a successful consignment');
      }
    }
    A.state().reputation=0;
    const work={id:'sample',recipe:'hangingIron',quality:2};
    const fullMaterialCost=A.yardPrice('wire')+A.yardPrice('salvagedMetal')+A.RECIPES.hangingIron.fee;
    assert(A.buyoutPrice(work)>=fullMaterialCost,'a normal-quality cheap piece can break even');
    assert(A.buyoutPrice(work)<=A.value(work));
  });
  test('no change to found-relic sale price',()=>{
    const A=start();
    const relic={kind:'foundRelic',paidPrice:7,quality:3};
    assert.equal(A.buyoutPrice(relic),Math.max(2,Math.round(7*(1.06+3*0.055))));
  });
  test('venue display, discovery and studio help translated in four languages',()=>{
    start();
    for(const lang of ['fr','en','es','hu']){
      const translations=setup.translations[lang];
      for(const key of ['lower.venue.artStudio.name','lower.venue.artStudio.description',
        'lower.venue.artStudio.hours','lower.result.placeFound.artStudio','art107.workshop.publicBench'])
        assert(translations[key],`missing ${lang} ${key}`);
    }
  });
}
