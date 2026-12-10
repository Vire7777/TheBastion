/* v068: water achievement is earned by actual consumption OR completed player sale. */
export function registerWaterSalesAchievements068Tests(h) {
    const {testAt,assert,fs,path,SRC,setup,State,context,reset}=h;
    let seq=25600;
    const test=(name,fn)=>testAt(seq++,`v068 water achievement: ${name}`,fn);
    function isolated(fn){
        const prior=context.localStorage;
        const data=Object.create(null);
        context.localStorage={getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=String(v);},removeItem:k=>{delete data[k];}};
        const A=setup.Achievements;
        A._cache=null;A._storageAvailable=true;
        reset({rngState:{version:1,seed:'water-achievement-v068',counters:{},persistent:{}},bastionMapSeen:true,locationId:4,day:1});
        try {fn({A,data});}
        finally {context.localStorage=prior;A._cache=null;A._storageAvailable=true;}
    }
    const adult=()=>setup.Drugs.ensureNPCProfiles().find(p=>Number(p.age)>=18);
    const carry=quality=>{
        setup.Economy.inventory().push('myceliumWaterFlask');
        setup.Drugs.registerCarriedDose({quality:quality||'street',sourceNetwork:'streetDealers'});
    };
    test('catalogue remains 23 / 5 secret with four languages documenting both successful choices',()=>{
        const A=setup.Achievements;
        assert.equal(A.DEFINITIONS.length,23);
        assert.equal(A.DEFINITIONS.filter(x=>x.secret).length,5);
        for(const [lang,expressions] of Object.entries({fr:['Consommer','vendre'],en:['Consume','sell'],es:['Consume','vende'],hu:['Fogyassz','adj el']})){
            const sentence=A.COPY[lang].defs.myceliumWater[1];
            for(const expression of expressions)assert(sentence.includes(expression),`${lang}: ${sentence}`);
        }
        assert(!A.DEFINITIONS.some(d=>['criminalMember','councilMember'].includes(d.id)));
    });
    test('empty inventory cannot create a sale or award the badge',()=>isolated(({A})=>{
        const person=adult();assert(person);
        const result=setup.Clandestine.completePlayerSale(person,8);
        assert(result);assert.equal(setup.Clandestine.ensure().playerSales,0);
        assert(!A.read().unlocked.myceliumWater);
    }));
    test('successful paid player sale transfers flask, credits payment and unlocks badge',()=>isolated(({A})=>{
        carry('clean');const person=adult();assert(person);
        const before=setup.Economy.tokens();
        const sale=setup.Clandestine.completePlayerSale(person,9);
        assert(sale);assert.equal(setup.Drugs.inventoryDoseCount(),0);
        assert.equal(setup.Economy.tokens(),before+9);
        assert.equal(setup.Clandestine.ensure().playerSales,1);
        assert(A.read().unlocked.myceliumWater);
        assert.equal(setup.Drugs.substanceState().totalDoses,0,'no consumption required');
    }));
    test('no purchase or mere possession unlocks the badge',()=>isolated(({A})=>{
        carry('concentrated');
        A.observeWorld();
        assert.equal(setup.Clandestine.ensure().playerSales,0);
        assert(!A.read().unlocked.myceliumWater);
    }));
    test('reported offer does not unlock badge or increment paid-sales counter',()=>isolated(({A})=>{
        carry('street');const person=adult();
        const report=setup.Clandestine.reportPlayerSaleAttempt(person);
        assert(report);A.observeWorld();
        assert.equal(setup.Clandestine.ensure().playerSales,0);
        assert(!A.read().unlocked.myceliumWater);
    }));
    test('selling to desperate adult is a genuine paid transfer, and is saved as a sale',()=>isolated(({A})=>{
        carry('street');const person=adult();assert(person);
        const previous=setup.Drugs.isDesperateNPC;
        setup.Drugs.isDesperateNPC=()=>true;
        const before=setup.Economy.tokens();
        try {
            const sold=setup.Clandestine.giveDoseToNPC(person,true);
            assert(sold);
            assert.equal(setup.Drugs.inventoryDoseCount(),0);
            assert(setup.Economy.tokens()>before);
            assert.equal(setup.Clandestine.ensure().playerSales,1);
            assert(A.read().unlocked.myceliumWater);
        } finally {setup.Drugs.isDesperateNPC=previous;}
    }));
    test('giving dose away to desperate adult does not count as a paid sale',()=>isolated(({A})=>{
        carry('street');const person=adult();assert(person);
        const previous=setup.Drugs.isDesperateNPC;
        setup.Drugs.isDesperateNPC=()=>true;
        try {
            const given=setup.Clandestine.giveDoseToNPC(person,false);
            assert(given);assert.equal(setup.Drugs.inventoryDoseCount(),0);
            assert.equal(setup.Clandestine.ensure().playerSales,0);
            assert(!A.read().unlocked.myceliumWater);
        } finally {setup.Drugs.isDesperateNPC=previous;}
    }));
    test('backfill from saved playerSales works without consumption and without action replay',()=>isolated(({A})=>{
        setup.WorldState.set('clandestineState',{playerSales:1});
        A.observeWorld();
        assert(A.read().unlocked.myceliumWater);
        const prior=A.read().unlocked.myceliumWater;
        A._cache=null;
        A.observeWorld();assert.equal(A.read().unlocked.myceliumWater,prior);
    }));
    test('old consumption path still works and cannot double-unlock after a sale',()=>isolated(({A})=>{
        const state=setup.Drugs.ensure();state.substances.myceliumWater.totalDoses=1;
        A.observeWorld();assert(A.read().unlocked.myceliumWater);
        const prior=A.read().unlocked.myceliumWater;
        carry('street');setup.Clandestine.completePlayerSale(adult(),9);
        assert.equal(A.read().unlocked.myceliumWater,prior);
    }));
    test('final v068 hook paths are successful-transaction-only',()=>{
        const source=fs.readFileSync(path.join(SRC,'javascript/52-drugs/15-clandestine-conversation.js'),'utf8');
        assert(source.includes('setup.Clandestine.ensure().playerSales += 1;'));
        assert.equal((source.match(/noteFlag\("myceliumWater"\)/g)||[]).length,2);
        assert(source.indexOf('setup.Clandestine.removePlayerSaleDose()')<source.indexOf('state.playerSales += 1;'));
        assert(fs.existsSync(path.join(SRC,'tests/benchmark-standard-v1')));
    });
}
