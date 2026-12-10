/* v118: demand follows the seven-day survival economy, no 21/42-day plateaus. */
export function registerArtistDemand118Tests(h) {
 const {testAt,assert,setup,reset}=h;
 let index=0;
 const test=(name,fn)=>testAt(42655+(++index),'v118 7-day art market: '+name,fn);
 const start=(day=50)=>{
   reset({day,hour:12,minute:0,money:120,inventory:[],housing:'none',employment:'none'});
   return setup.ArtCareer;
 };
 const sold=(A,recipe,day,count)=>{
   for(let i=0;i<count;i++) A.state().works.push({id:`${recipe}-${day}-${i}`,recipe,quality:3,soldDay:day,status:'sold'});
 };
 const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`expected ${b}, got ${a}`);
 test('three repeat sales drop to 70%, then recover daily to 100% at J+7',()=>{
    const A=start(),steps=[];sold(A,'hangingIron',50,3);
    for(let elapsed=0;elapsed<=7;elapsed++){
      setup.WorldState.setClock(50+elapsed,12,0);
      const actual=A.demandMultiplier('hangingIron');
      close(actual,1-0.3*(7-elapsed)/7);
      steps.push(actual);
    }
    for(let i=1;i<steps.length;i++)assert(steps[i]>steps[i-1],`non-increasing recovery on day ${i}`);
    assert.equal(steps[7],1);
 });
 test('four or ten same-day sales saturate at 60% but recover from next day',()=>{
    const A=start(); sold(A,'gearBird',50,10);
    close(A.demandMultiplier('gearBird'),0.6);
    for(let elapsed=1;elapsed<=7;elapsed++){
      setup.WorldState.setClock(50+elapsed,12,0);
      close(A.demandMultiplier('gearBird'),1-0.4*(7-elapsed)/7);
    }
 });
 test('rotating six recipes daily preserves approximately full prices',()=>{
    const A=start();const ids=Object.keys(A.RECIPES);
    assert.equal(ids.length,6);
    for(let i=0;i<6;i++){
      setup.WorldState.setClock(50+i,12,0);
      assert.equal(A.demandMultiplier(ids[i]),1,ids[i]);
      sold(A,ids[i],50+i,1);
    }
    setup.WorldState.setClock(56,12,0);
    close(A.demandMultiplier(ids[0]),1-0.1/7);
    setup.WorldState.setClock(57,12,0);
    close(A.demandMultiplier(ids[0]),1);
 });
 test('sales on other recipes, kept works, and relics never penalize this recipe',()=>{
    const A=start();
    const first={recipe:'hangingIron',quality:3};
    const before=A.value(first);
    sold(A,'patchworkMemory',50,3);
    A.state().works.push({id:'unsold',recipe:'hangingIron',status:'home',quality:3,soldDay:0});
    A.state().works.push({id:'relic',kind:'foundRelic',recipe:null,quality:3,soldDay:50});
    assert.equal(A.value(first),before);
    assert.equal(A.demandMultiplier('hangingIron'),1);
 });
 test('new sale during a recovery causes a new price drop without delaying the older sale',()=>{
    const A=start();sold(A,'deadRadio',50,1);
    setup.WorldState.setClock(53,12,0);
    const before=A.demandMultiplier('deadRadio');
    close(before,1-0.1*4/7);
    sold(A,'deadRadio',53,1);
    close(A.demandMultiplier('deadRadio'),before-0.1);
    setup.WorldState.setClock(57,12,0);
    close(A.demandMultiplier('deadRadio'),1-0.1*3/7);
    setup.WorldState.setClock(60,12,0);
    assert.equal(A.demandMultiplier('deadRadio'),1);
 });
}
