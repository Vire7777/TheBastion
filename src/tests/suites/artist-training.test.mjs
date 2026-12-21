/* v0.2.115: a houseless artist keeps a permanent public workbench, while
 * benchmark training plans read the real next-rank requirements. */
import {careerRequirementsV6} from '../benchmark-standard-v6/career-bot-v6.mjs';
export function registerArtistTraining115Tests(h){
  const {testAt,assert,setup,State,reset}=h;
  let n=0;
  const test=(label,fn)=>testAt(42500+(++n),'v115 art and learning: '+label,fn);
  const start=()=>{
    reset({day:20,hour:23,minute:15,locationId:10,location:'lowerDistrict',money:90,
      inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
      infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
    const housing=setup.Housing.ensure();housing.assigned=false;
    State.passage='BastionLowerDistrict';
    return setup.ArtCareer;
  };
  const enterDiscoveredStudio=()=>{
    setup.LowerDistrict.discoverPlace('artStudio');
    State.passage='BastionLowerArtStudio';
  };
  test('public bench is available after discovery at night without housing but cannot be used remotely',()=>{
    const A=start();
    assert.equal(A.atHome(),false);
    assert.equal(A.atPublicBench(),false,'not on the street before discovery');
    enterDiscoveredStudio();
    assert.equal(A.atPublicBench(),true);
    assert.equal(A.atWorkshop(),true);
    State.passage='BastionCentralSquare';setup.WorldState.setLocationId(4);
    assert.equal(A.atWorkshop(),false);
    State.passage='BastionHome';setup.WorldState.setLocationId(10);
    assert.equal(A.atWorkshop(),false,'evicted player cannot pretend to own a home');
  });
  test('evicted artist can buy real tools and craft from carried parts on public bench',()=>{
    const A=start(),inventory=setup.Economy.inventory();
    enterDiscoveredStudio();
    inventory.push('wire','salvagedMetal');
    const cash=setup.Economy.tokens();
    assert.equal(A.canCraft('hangingIron'),false,'tools still required');
    assert.equal(A.buyTools(),true);
    assert.equal(A.state().tools,true);
    assert.equal(A.canCraft('hangingIron'),true);
    // v0.4.0: crafting rolls; these tests check tools and materials, not the roll.
    const work=((fn)=>{const old=A.craftCheck;A.craftCheck=()=>({success:true,outcome:'success'});try{return fn();}finally{A.craftCheck=old;}})(()=>A.craft('hangingIron'));
    assert(work);assert.equal(work.status,'home');
    assert.equal(setup.Economy.tokens(),cash-7,'six for tools plus one fixation');
    assert.equal(inventory.includes('wire'),false);
    assert.equal(inventory.includes('salvagedMetal'),false);
  });
  test('public bench cannot reach supplies locked in former housing',()=>{
    const A=start(),home=setup.Housing.ensure();
    enterDiscoveredStudio();
    // The modern public bench may use genuine shared supplies. Isolate that
    // source so this test checks former *private housing* only.
    const studio=setup.ArtStudio.state();
    studio.sharedStock={}; studio.lastStockDay=A.day();
    home.storedItems.push('salvagedMetal');
    setup.Economy.inventory().push('wire');
    assert(A.buyTools());
    assert.equal(A.canCraft('hangingIron'),false);
    assert.equal(A.available('salvagedMetal'),0);
    setup.Economy.inventory().push('salvagedMetal');
    assert.equal(A.canCraft('hangingIron'),true);
  });
  test('private workshop remains functional for a housed artist',()=>{
    const A=start(),h=setup.Housing.ensure();
    State.passage='BastionHome';h.assigned=true;
    assert.equal(A.atHome(),true);assert.equal(A.atWorkshop(),true);
    h.storedItems.push('wire','salvagedMetal');
    assert(A.buyTools());assert(A.canCraft('hangingIron'));
    // v0.4.0: crafting rolls; these tests check tools and materials, not the roll.
    assert(((fn)=>{const old=A.craftCheck;A.craftCheck=()=>({success:true,outcome:'success'});try{return fn();}finally{A.craftCheck=old;}})(()=>A.craft('hangingIron')));
  });
  test('public bench uses the same action and is translated in all four languages',()=>{
    const A=start();
    enterDiscoveredStudio();
    const wrapper={children:[],appendChild(child){this.children.push(child);}};
    assert.equal(typeof A.renderPublicBenchAction,'function');
    A.renderPublicBenchAction(wrapper);
    assert(wrapper.children.length>=1);
    for(const lang of ['fr','en','es','hu'])assert(setup.translations[lang]['art107.workshop.publicBench']);
  });
  test('v6 plans studies against actual forge, insect and restaurant promotion rules',()=>{
    start();
    const forge=careerRequirementsV6(setup,{adapter:'workshops:forge'},0);
    assert.equal(forge.skills.fireHandling,1);
    assert.equal(forge.skills.metalworking,1);
    const insect=careerRequirementsV6(setup,{adapter:'insectWorks:insect'},1);
    assert.equal(insect.skills.preservation,1);
    const restaurant=careerRequirementsV6(setup,{adapter:'communalRestaurant:kitchen'},0);
    assert(Number(restaurant.skills)>0);
  });
}
