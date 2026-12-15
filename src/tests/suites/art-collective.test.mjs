/* v139: temporary district reports, recovery skill and the real collective studio. */
export function registerArtCollective139Tests(h) {
    const {testAt,assert,setup,State,reset} = h;
    let serial=0;
    const test=(name,fn)=>testAt(43390+(++serial),'v139 collective studio: '+name,fn);
    const start=(day=20,hour=12)=>{
        reset({day,hour,minute:0,locationId:10,location:'lowerDistrict',money:160,
            inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
            infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
        setup.NPC.ensurePopulation();
        setup.Housing.ensure().assigned=false;
        setup.LowerDistrict.discoverPlace('artStudio');
        State.passage='BastionLowerArtStudio';
        setup.WorldState.setLocationId(10);
        setup.NPC.updateAllLocations();
        return {S:setup.ArtStudio,A:setup.ArtCareer};
    };
    test('four search places share observation, recovery and artistic trait chance',()=>{
        start();
        const R=setup.ArtSites,A=setup.ArtCareer;
        const skill=A.skill,trait=A.hasArtMind;
        try {
            A.skill=id=>id==='observation'?2:id==='scavenging'?3:0;
            A.hasArtMind=()=>false;
            for(const site of Object.keys(R.SITES))assert.equal(R.findChance(site),62,site);
            A.hasArtMind=()=>true;
            for(const site of Object.keys(R.SITES))assert.equal(R.findChance(site),86,site);
            A.skill=()=>10;
            assert.equal(R.findChance('warehouses'),88);
            A.skill=id=>id==='observation'?2:0;
            A.hasArtMind=()=>false;
            assert.equal(R.findChance('warehouses'),38,'existing Observation 2 is never nerfed');
        }finally{A.skill=skill;A.hasArtMind=trait;}
    });
    test('action results disappear from departed passage, without losing outcomes',()=>{
        start();
        const restaurant=setup.CommunalRestaurant.ensure();
        restaurant.lastResult={key:'restaurant.result.meal',values:{},tone:'neutral'};
        const warehouse=setup.Warehouses.ensure();
        warehouse.lastResult={key:'warehouses.result.work',tone:'good'};
        const permanent={incidentId:'incident-44'};
        restaurant.reservation=permanent;
        setup.DistrictUI.clearPassageFeedback139('BastionCommunalRestaurant');
        assert.equal(restaurant.lastResult,null);
        assert.equal(warehouse.lastResult.key,'warehouses.result.work');
        assert.deepEqual(restaurant.reservation,permanent);
        setup.DistrictUI.clearPassageFeedback139('BastionWarehouses');
        assert.equal(warehouse.lastResult,null);
    });
    test('four-scavenge feedback is similarly local to each site',()=>{
        start();
        const R=setup.ArtSites;
        R.state().last={site:'warehouses',day:20,found:true,id:'wire'};
        setup.DistrictUI.clearPassageFeedback139('BastionWarehouses');
        assert.equal(R.state().last,null);
        R.state().last={site:'forge',day:20,found:true,id:'wire'};
        setup.DistrictUI.clearPassageFeedback139('BastionWarehouses');
        assert(R.state().last,'another venue must not lose its result');
        setup.DistrictUI.clearPassageFeedback139('BastionWorkshopsForge');
        assert.equal(R.state().last,null);
    });
    test('shared stock is populated by actual artist shifts, capped and stable on revisit',()=>{
        const {S}=start(20,12);
        S.restock();
        assert(S.stockTotal()>0,'artists contributed items from prior working days');
        assert(S.stockTotal()<=S.STOCK_CAP);
        const snapshot=JSON.stringify(S.state().sharedStock);
        S.restock();assert.equal(JSON.stringify(S.state().sharedStock),snapshot);
        assert.equal(S.state().lastStockDay,19);
        assert(S.regulars().every(p=>p.alive&&p.occupation==='artist'&&p.age>=18));
    });
    test('deposit-all physically transfers carried objects with a single 15-minute action',()=>{
        const {S}=start();
        S.state().sharedStock={};S.state().lastStockDay=20;
        setup.Economy.inventory().push('wire','wire','scrapCloth','radioShell');
        const time=setup.WorldState.absoluteMinute();
        const money=setup.Economy.tokens();
        assert.equal(S.depositAll(),4);
        assert.equal(S.stockTotal(),4);
        assert.equal(S.state().donated,4);
        assert.equal(S.state().standing,4);
        assert.equal(setup.Economy.inventory().length,0);
        assert.equal(setup.WorldState.absoluteMinute(),time+15);
        assert.equal(setup.Economy.tokens(),money);
    });
    test('shared ingredients make one physical inventory artwork without duplication',()=>{
        const {S,A}=start();
        S.state().sharedStock={wire:1,salvagedMetal:1};S.state().lastStockDay=20;
        A.state().tools=true;
        assert(A.canCraft('hangingIron'));
        const before=setup.Economy.tokens();
        const roll=A.craftCheck;A.craftCheck=()=>({outcome:'success',chance:100});
        let art;try{art=A.craft('hangingIron');}finally{A.craftCheck=roll;}
        assert(art && art.recipe==='hangingIron');
        assert.equal(S.stockTotal(),0);
        assert.equal(S.state().used,2);
        assert.equal(S.state().standing,-2);
        assert.deepEqual(setup.Economy.inventory(),[A.token(art)],
            'a finished piece belongs in the carried-object inventory');
        assert.equal(setup.Economy.tokens(),before-1);
    });
    test('warning at 15 net withdrawals precedes exclusion at 30',()=>{
        const {S,A}=start();
        S.state().sharedStock={wire:4};S.state().lastStockDay=20;
        S.state().standing=-14;
        assert(S.withdraw('wire'));
        assert.equal(S.state().standing,-15);
        assert(S.state().warned);
        assert.equal(S.state().lastFeedback.key,'art139.warning');
        assert.equal(S.isBanned(),false);
        S.state().standing=-29;
        assert(S.withdraw('wire'));
        assert.equal(S.state().standing,-30);
        assert(S.isBanned());
        assert.equal(S.state().lastFeedback.key,'art139.expelled');
        assert.equal(A.atPublicBench(),false);
        assert.equal(S.withdraw('wire'),false);
        assert.equal(S.banDaysRemaining(),7);
        setup.WorldState.setClock(27,12,0);
        assert.equal(S.isBanned(),false);
        assert.equal(S.state().warned,false);
        assert.equal(S.state().standing,-30,'unrepaid use remains on the ledger');
    });
    test('donations reverse deficits and stop exclusion',()=>{
        const {S}=start();
        S.state().sharedStock={wire:10};S.state().lastStockDay=20;
        S.state().standing=-15;S.state().warned=true;
        setup.Economy.inventory().push('scrapCloth','scrapCloth','scrapCloth');
        assert.equal(S.deposit('scrapCloth',true),3);
        assert.equal(S.state().standing,-12);
        for(let i=0;i<3;i++)assert(S.withdraw('wire'));
        assert.equal(S.isBanned(),false,'the player stays above -30');
        S.onContribution(20);
        assert.equal(S.state().warned,false,'clearing the debt re-arms future warning');
    });
    test('inventory capacity and stock capacity are enforced without losing units',()=>{
        const {S}=start();
        S.state().sharedStock={wire:1};S.state().lastStockDay=20;
        setup.Economy.inventory().push(...Array(10).fill('scrapCloth'));
        const oldStock=S.stockTotal();
        assert.equal(S.withdraw('wire'),false);
        assert.equal(S.stockTotal(),oldStock);
        S.state().sharedStock={wire:S.STOCK_CAP};
        const before=setup.Economy.inventory().length;
        assert.equal(S.depositAll(),0);
        assert.equal(setup.Economy.inventory().length,before);
    });
    test('a pre-existing v117 save is upgraded lazily without losing its state',()=>{
        start();
        setup.WorldState.set('artistStudio117',{exchanged:{p1:18},collaborated:{p2:19}});
        const S=setup.ArtStudio,s=S.state();
        assert.equal(s.exchanged.p1,18);
        assert.equal(s.collaborated.p2,19);
        assert.equal(JSON.stringify(s.sharedStock),'{}');
        assert.equal(s.standing,0);
        assert.equal(s.banUntilDay,0);
    });
    test('district departures also clear nested gaming and civic results, not their histories',()=>{
        start();
        const U=setup.UpperDistrict.ensure(), C=setup.CouncilHouse.ensure();
        U.gaming.lastResult={key:'upper.gaming.result.drink'};
        U.gaming.wins=8;
        const politics=setup.CouncilHouse.ensurePolitics();
        politics.lastResult={key:'council.politics.bribe.refused'};
        politics.civic={lastResultKey:'council.civic.joined',lastResultParams:{fee:2},joinedDay:10};
        setup.DistrictUI.clearPassageFeedback139('BastionUpperDistrict');
        assert.equal(U.gaming.lastResult,null);
        assert.equal(U.gaming.wins,8);
        setup.DistrictUI.clearPassageFeedback139('BastionCouncilHouse');
        assert.equal(politics.lastResult,null);
        assert.equal(politics.civic.lastResultKey,null);
        assert.equal(Object.keys(politics.civic.lastResultParams).length,0);
        assert.equal(politics.civic.joinedDay,10);
    });
    test('expulsion return time has a natural singular and plural in every language',()=>{
        const {S}=start();
        S.state().banUntilDay=21;
        const one=S.banDurationLabel();
        assert.equal(one,setup.t('art139.oneDay'));
        S.state().banUntilDay=27;
        assert.equal(S.banDurationLabel(),setup.t('art139.days',{days:7}));
    });
    test('all new strings are translated with matched placeholders',()=>{
        start();
        const names=['title','intro','status','row','depositAll','depositOne','takeOne',
            'leave','group','deposited','taken','warning','expelled','denied','return','oneDay','days'];
        const placeholders=s=>[...String(s).matchAll(/\{([^}]+)\}/g)].map(m=>m[1]).sort().join(',');
        for(const key of names) {
            const pattern=placeholders(setup.translations.fr['art139.'+key]);
            for(const lang of ['fr','en','es','hu']) {
                const text=setup.translations[lang]['art139.'+key];
                assert(text,`${lang}/${key}`);
                assert.equal(placeholders(text),pattern,`${lang}/${key} placeholders`);
            }
        }
    });
    test('separate studio buttons and translated stock thresholds are available',()=>{
        const {A}=start();
        const ui=A.renderPublicBenchAction.toString();
        assert(ui.includes('art139.open') && ui.includes('art107.workshop.open'));
        assert(!A.openWorkshop.toString().includes('studio.depositAll()'));
        assert(A.openReserve.toString().includes('studio.depositAll()'));
        assert(A.addRecipeDetails.toString().includes('count<=2?"low":count<=4?"medium":"high"'));
        for(const lang of ['fr','en','es','hu']) {
            for(const key of ['art139.open','art107.workshop.sharedCount','art107.workshop.stockLegend',
                'art107.status.reserve'])assert(setup.translations[lang][key],`${lang}:${key}`);
        }
    });
    test('an artwork is a real unique inventory item and cannot be consumed by generic removal',()=>{
        const {S,A}=start();
        S.state().sharedStock={};S.state().lastStockDay=A.day();
        setup.Economy.inventory().push('wire','salvagedMetal');
        A.state().tools=true;
        const roll=A.craftCheck;A.craftCheck=()=>({outcome:'success',chance:100});
        let work;try{work=A.craft('hangingIron');}finally{A.craftCheck=roll;}assert(work);
        const token=A.token(work);
        assert.deepEqual(setup.Economy.inventory(),[token]);
        assert.equal(setup.Inventory.itemName(token),A.name(work));
        assert.equal(setup.Items.has(token),true);
        assert.equal(setup.Inventory.findRemovableIndex(token),-1);
        assert.equal(setup.Inventory.removeAt(0,{silent:true}),null,
            'ordinary trades and gifts cannot orphan an artwork');
        assert.equal(S.deposit(token),1);
        assert.equal(work.status,'reserve');
        assert.equal(setup.Economy.inventory().length,0);
        assert.equal(S.sharedCount(token),1);
        assert(S.withdraw(token));
        assert.equal(work.status,'home');
        assert.deepEqual(setup.Economy.inventory(),[token]);
    });
    test('automatic artwork donation at full capacity is reversed by withdrawal',()=>{
        const {S,A}=start();
        S.state().sharedStock={wire:1,salvagedMetal:1};S.state().lastStockDay=A.day();
        A.state().tools=true;
        setup.Economy.inventory().push(...Array(10).fill('glassMarbles'));
        assert.equal(setup.Inventory.canAdd(1),false);
        const before=S.state().standing;
        const work=A.craft('hangingIron');assert(work);
        const token=A.token(work);
        assert.equal(work.status,'reserve');
        assert.equal(S.sharedCount(token),1);
        assert.equal(S.state().donated,1);
        assert.equal(S.state().used,2);
        assert.equal(S.state().standing,before-1,
            'using two communal ingredients costs two and the donated artwork restores one');
        setup.Economy.inventory().pop();
        assert(S.withdraw(token));
        assert.equal(work.status,'home');
        assert(setup.Economy.inventory().includes(token));
        assert.equal(S.state().standing,before-2,
            'taking back the artwork cancels its contribution without extra debt');
        for(let n=0;n<3;n++){
            const standing=S.state().standing;
            assert.equal(S.deposit(token),1);
            assert.equal(S.state().standing,standing+1);
            assert(S.withdraw(token));
            assert.equal(S.state().standing,standing,
                'deposit/withdraw may not farm respect or invent a net loss');
        }
    });
    test('home crafting cannot consume materials if the bag and shared reserve are full',()=>{
        const {S,A}=start();
        S.state().sharedStock={radioShell:48};S.state().lastStockDay=A.day();
        const house=setup.Housing.ensure();house.assigned=true;
        house.levels.storage=1;
        house.storedItems.push('wire','salvagedMetal');
        State.passage='BastionHome';
        A.state().tools=true;
        setup.Economy.inventory().push(...Array(10).fill('glassMarbles'));
        const money=setup.Economy.tokens(),before=house.storedItems.slice();
        assert.equal(S.committedStockTotal(),48);
        assert(!A.canCraft('hangingIron'));
        assert.equal(A.craft('hangingIron'),null);
        assert.deepEqual(house.storedItems,before);
        assert.equal(setup.Economy.tokens(),money);
    });
    test('legacy owned works are materialized once without minting a duplicate',()=>{
        const {S,A}=start();
        A.state().works=[];
        setup.WorldState.set('artistCareer107',{
            serial:3,works:[{id:'w3',recipe:'hangingIron',quality:2,status:'home'}]
        });
        const first=A.state().works[0],token=A.token(first);
        assert(setup.Economy.inventory().includes(token));
        A.state();A.state();
        assert.equal(setup.Economy.inventory().filter(id=>id===token).length,1);
        assert.equal(S.sharedCount(token),0);
    });

}
