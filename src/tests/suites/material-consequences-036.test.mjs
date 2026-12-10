/* v036: materially real unsafe food and local supply costs, with no forced discovery. */
export function registerMaterialConsequences036Tests(h){
    const {testAt,assert,setup,resetExpeditionWorld}=h;
    let serial=9700;
    const test=(name,fn)=>testAt(serial++,`v036 material: ${name}`,fn);
    const reset=(seed='food-036')=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const begin=(seed='batch-036',cause='poorStorage')=>{
        const S=reset(seed),batch=S.startFoodBatch(2,null,cause);
        assert(batch);
        setup.WorldState.setLocationId(batch.locationId);
        const residents=batch.affectedIds.map(id=>S.person(id));
        return {S,batch,residents,speaker:residents[0]};
    };
    const hear=ctx=>{
        const {S,batch,speaker}=ctx;
        const response=S.act(speaker,`social021:batchAsk:${batch.id}`);
        assert.equal(response._social021.phase,'batchAsk');
        assert(S.observeDisplayed(response,response.text,speaker));
    };
    test('one unsafe batch affects two real local residents without mandatory age quota, while truth remains private',()=>{
        const {S,batch,residents}=begin('both-ages');
        assert.equal(setup.NPCState.population().length,180);
        assert.equal(residents.length,2);
        assert.equal(new Set(residents.map(p=>p.id)).size,2);
        assert(residents.every(x=>x.state.illness?.type==='stomach'));
        assert(residents.every(x=>Number(x.homeLocation)===batch.locationId));
        assert.equal(setup.EventLedger.findRecord(batch.id).truth.cause,'poorStorage');
        assert(!setup.EventLedger.knows(batch.id,'player'));
        assert(!S.foodBatchHeard(batch));
        assert(!setup.WorldState.has('neighborhoodFood036'));
    });
    test('prepared speech and another speaker never teach symptoms',()=>{
        const ctx=begin('spoken');const {S,batch,speaker,residents}=ctx;
        const response=S.act(speaker,`social021:batchAsk:${batch.id}`);
        assert(!S.observeDisplayed(response,'different text',speaker));
        assert(!S.observeDisplayed(response,response.text,residents[1]));
        assert(!S.foodBatchHeard(batch));
        assert(S.observeDisplayed(response,response.text,speaker));
        assert(S.foodBatchHeard(batch));
        assert(!setup.EventLedger.knows(batch.id,'player'));
        assert(!S.observeDisplayed(response,response.text,speaker));
    });
    test('inspection needs both actual spoken information and the inhabited district',()=>{
        const ctx=begin('district');const {S,batch,speaker}=ctx;
        assert.equal(S.foodBatchInvestigation(speaker,'storage'),null);
        hear(ctx);
        assert.equal(S.foodBatchInvestigation(speaker,'storage')?.id,batch.id);
        setup.WorldState.setLocationId(batch.locationId===10?9:10);
        assert.equal(S.foodBatchInvestigation(speaker,'storage'),null);
    });
    test('wrong preparation hypothesis cannot prove storage spoilage',()=>{
        const ctx=begin('wrong','poorStorage');hear(ctx);
        const {S,batch,speaker}=ctx,old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const action=S.act(speaker,`social021:batchKitchen:${batch.id}`);
            assert.equal(action._social021.identified,false);
            assert.equal(S.observeDisplayed(action,action.text,speaker),true);
            assert.equal(S.interventions().cases[batch.id].diagnosed,false);
            assert.equal(setup.EventLedger.findRecord(`${batch.id}:inspection:2`).truth.cause,'unconfirmed');
            assert.equal(S.foodBatchInvestigation(speaker,'withdraw'),null);
        }finally{S.batchRoll=old;}
    });
    test('true storage cause can be diagnosed only after rendered dialogue',()=>{
        const ctx=begin('correct');hear(ctx);const {S,batch,speaker}=ctx,old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const action=S.act(speaker,`social021:batchStorage:${batch.id}`);
            assert(action._social021.identified);
            assert(!S.interventions().cases[batch.id]);
            assert(!S.observeDisplayed(action,'cancelled',speaker));
            assert(S.observeDisplayed(action,action.text,speaker));
            assert.equal(S.interventions().cases[batch.id].diagnosedCause,'poorStorage');
            assert.equal(S.foodBatchInvestigation(speaker,'withdraw')?.id,batch.id);
        }finally{S.batchRoll=old;}
    });
    test('dirty preparation is independent truth; storage does not prove it',()=>{
        const ctx=begin('dirty','dirtyPreparation');hear(ctx);const {S,batch,speaker}=ctx,old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const wrong=S.act(speaker,`social021:batchStorage:${batch.id}`);
            assert(!wrong._social021.identified);
            assert(S.observeDisplayed(wrong,wrong.text,speaker));
            setup.WorldState.setDay(3);
            const correct=S.act(speaker,`social021:batchKitchen:${batch.id}`);
            assert(correct._social021.identified);
            assert(S.observeDisplayed(correct,correct.text,speaker));
            assert.equal(S.interventions().cases[batch.id].diagnosedCause,'dirtyPreparation');
        }finally{S.batchRoll=old;}
    });
    test('quarantine is temporary, prevents new illness and cannot rewrite the cause',()=>{
        const ctx=begin('quarantine');hear(ctx);const {S,batch,speaker}=ctx,old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const before=batch.affectedIds.length;
            const answer=S.act(speaker,`social021:batchQuarantine:${batch.id}`);
            assert(answer._social021.success);
            assert.equal(batch.status,'unsafe');
            assert(S.observeDisplayed(answer,answer.text,speaker));
            assert.equal(batch.status,'quarantined');
            setup.WorldState.setDay(3);S.advanceFoodBatches(3);
            assert.equal(batch.affectedIds.length,before);
            assert.equal(S.foodBatchCause(batch),'poorStorage');
        }finally{S.batchRoll=old;}
    });
    test('discarding a proved batch ends exposure without magically healing anyone',()=>{
        const ctx=begin('discard');hear(ctx);const {S,batch,speaker,residents}=ctx,old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const inspect=S.act(speaker,`social021:batchStorage:${batch.id}`);
            assert(S.observeDisplayed(inspect,inspect.text,speaker));
            const answer=S.act(speaker,`social021:batchWithdraw:${batch.id}`);
            assert(answer._social021.success);
            assert.equal(batch.status,'unsafe');
            assert(!S.observeDisplayed(answer,'not seen',speaker));
            assert(S.observeDisplayed(answer,answer.text,speaker));
            assert.equal(batch.status,'withdrawn');
            assert.equal(batch.removedById,'player');
            assert(residents.every(x=>x.state.illness?.type==='stomach'));
            assert(speaker.playerMemory.entries.some(x=>x.type==='spoiledBatchRemoved'));
            assert(!S.foodBatchInvestigation(speaker,'withdraw'));
            assert(!S.observeDisplayed(answer,answer.text,speaker));
        }finally{S.batchRoll=old;}
    });
    test('an existing shop worker can remove the unsafe batch with no player knowledge',()=>{
        const {S,batch}=begin('worker');const old=S.batchRoll;
        S.batchRoll=key=>key.includes(':withdraw:')?0:key.includes(':exposure:')?0.99:old(key);
        try{
            setup.WorldState.setDay(6);S.advanceFoodBatches(6);
            assert.equal(batch.status,'withdrawn');
            const rec=setup.EventLedger.findRecord(`${batch.id}:withdrawn`);
            assert(rec && !rec.truth.byPlayer && S.person(rec.truth.actorId));
            assert(!setup.EventLedger.knows(rec.id,'player'));
        }finally{S.batchRoll=old;}
    });
    test('a resident recovery is not immediate and can only be learned after speech',()=>{
        const {S,batch,residents,speaker}=begin('recovery');
        const old=S.batchRoll;S.batchRoll=()=>0.99;
        try{
            assert(S.withdrawFoodBatch(batch,speaker,2,false));
            setup.WorldState.setDay(3);
            S.advanceFoodBatches(3);
            assert(!setup.EventLedger.has(`${batch.id}:recovery:${speaker.id}`));
            speaker.state.illness=null;
            setup.WorldState.setDay(4);S.advanceFoodBatches(4);
            const rec=setup.EventLedger.findRecord(`${batch.id}:recovery:${speaker.id}`);
            assert(rec && !setup.EventLedger.knows(rec.id,'player'));
            const result=S.act(speaker,`social021:batchRecovery:${batch.id}`);
            assert(!S.observeDisplayed(result,result.text,residents[1]));
            assert(S.observeDisplayed(result,result.text,speaker));
            assert(setup.EventLedger.knows(rec.id,'player'));
        }finally{S.batchRoll=old;}
    });
    test('local sanitation changes resident food and water stock, never the player bag',()=>{
        const S=reset('local-economy'),w=S.startWaterIncident(2,null,'filterMeshBlocked');
        assert(w);const f=S.startFoodBatch(2,w.locationId,'poorStorage');assert(f);
        const adult=S.waterResidents(w.locationId).find(p=>p.age>=18);assert(adult);
        const beforeFood=setup.Economy.supply('foodRations'),beforeWater=setup.Economy.supply('waterFlasks');
        const old=S.batchRoll;S.batchRoll=()=>0;
        try{
            const pressure=S.localMaterialPressure(adult,3);
            assert(pressure&&pressure.foodLoss===1&&pressure.waterLoss===1&&pressure.cashDelta===-1);
            const econ=setup.NPCEconomy.ensure(adult);
            econ.foodStock=2;econ.waterStock=2;econ.lastProcessedDay=2;
            setup.WorldState.setDay(3);
            setup.NPCEconomy.processPersonDay(adult,3);
            assert(econ.foodStock<=1 && econ.waterStock<=1);
            assert.equal(setup.Economy.supply('foodRations'),beforeFood);
            assert.equal(setup.Economy.supply('waterFlasks'),beforeWater);
            assert.equal(S.localMaterialStress(w.locationId,'water')?.id,w.id);
            assert.equal(S.localMaterialStress(w.locationId,'food')?.id,f.id);
        }finally{S.batchRoll=old;}
    });
    test('price pressure is local; a repaired water supply has no continuing surcharge',()=>{
        const S=reset('prices'),b=S.startWaterIncident(2,null,'cisternSediment');assert(b);
        const price=id=>setup.EconomicPressure.priceMultiplier('water',id,{ignoreNewArrival:true});
        const elsewhere=b.locationId===10?9:10;
        const beforeHere=price(b.locationId),beforeElsewhere=price(elsewhere);
        assert(beforeHere>beforeElsewhere+0.05);
        const worker=setup.NPCState.population().find(p=>S.present(p)&&p.age>=18);
        assert(S.repairWaterIncident(b,worker,2));
        assert(Math.abs(price(b.locationId)-price(elsewhere))<.0001);
    });
    test('a repaired installation still causes historical costs during a later household catch-up',()=>{
        const S=reset('historical'),b=S.startWaterIncident(2,null,'filterMeshBlocked');
        const repairer=S.waterResidents(b.locationId).find(p=>p.age>=18);
        assert(repairer);
        setup.WorldState.setDay(5);
        assert(S.repairWaterIncident(b,repairer,5));
        assert.equal(S.localMaterialStress(b.locationId,'water',3)?.id,b.id);
        assert.equal(S.localMaterialStress(b.locationId,'water',5),null);
        const original=S.batchRoll;S.batchRoll=()=>0;
        try {
            const historical=S.localMaterialPressure(repairer,3);
            assert(historical && historical.waterLoss===1);
            assert.equal(S.localMaterialPressure(repairer,5),null);
        }finally{S.batchRoll=original;}
    });
    test('all languages describe each food action without new age-specific engine',()=>{
        reset('translations');for(const lang of ['fr','en','es','hu'])for(const key of
            ['batchAsk','batchSymptoms','batchRecovery','batchRecovered','batchStorage',
            'batchKitchen','batchQuarantine','batchWithdraw','batchStorageFound',
            'batchKitchenFound','batchInconclusive','batchRemoved'])
            assert(String(setup.translations[lang][`social021.${key}`]||'').length>=15,`${lang}:${key}`);
        assert.equal(setup.SocialFabric.producers && typeof setup.SocialFabric.producers,'object');
        assert.equal(setup.WorldState.has('neighborhoodFood036'),false);
    });
}
