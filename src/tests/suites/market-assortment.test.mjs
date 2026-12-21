/* SOUPIR v0.2.110 — four discoverable stalls, strict merchandise separation. */
export function registerMarketAssortment110Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let n = 0;
    const test = (name, fn) => testAt(41700 + (++n), `v110 market assortments: ${name}`, fn);
    const reset = () => {
        resetExpeditionWorld({day:30,hour:10,minute:0,locationId:4,money:300,
            inventory:[],bastionStatus:'resident',bastionMapSeen:true,employment:'none'});
        State.passage = 'BastionCentralSquare';
        return setup.CentralSquare;
    };
    const sig = obj => JSON.stringify(obj);
    test('the current catalogue is split exactly once, with weak alcohol at food stall', () => {
        const C = reset();
        const foods = C.marketAssortment110('food').map(item => item.id);
        const objects = C.marketAssortment110('objects').map(item => item.id);
        assert.equal(sig(foods),sig(['foodRation','rondePortion','waterFlask','mushroomBeerFlask','cutSpiritFlask','smokedMushroomRoll']));
        assert(objects.length >= 6, 'useful equipment and crafting goods remain on the market after item pruning');
        for (const id of ['workGloves','utilityBelt','backpack','patchedCoat','dentedBowl']) {
            assert(objects.includes(id), `The objects stall must carry ${id}`);
            assert(!foods.includes(id));
        }
        assert(!objects.some(id => setup.Items.isRetired(id)), 'retired merchandise is absent');
        assert.equal(new Set([...foods,...objects]).size,C.MARKET_ITEMS.length);
        assert.equal(sig([...foods,...objects].sort()),sig(C.MARKET_ITEMS.map(i=>i.id).sort()));
    });
    test('four discoveries are in food, materials, objects, art order', () => {
        const C = reset();
        const found = [];
        for(let i=0;i<4;i++) found.push(C.exploreStalls109());
        assert.equal(sig(found),sig(['food','materials','objects','art']));
        assert.equal(C.canExploreStalls109(),false);
        assert.equal(C.stallDiscovery109().searches,4);
    });
    test('all four discoveries cost exactly one quarter-hour each', () => {
        const C = reset(); const before = setup.WorldState.absoluteMinute();
        for(let i=0;i<4;i++) C.exploreStalls109();
        assert.equal(setup.WorldState.absoluteMinute()-before,60);
        assert.equal(C.exploreStalls109(),null);
        assert.equal(setup.WorldState.absoluteMinute()-before,60);
    });
    test('goods stock, daily prices and common negotiation are not cloned', () => {
        const C=reset();
        const before=JSON.stringify(C.ensure().stock);
        const prices=Object.fromEntries(C.MARKET_ITEMS.map(item=>[item.id,C.dailyPrice(item.id)]));
        for(let i=0;i<4;i++) C.exploreStalls109();
        assert.equal(JSON.stringify(C.ensure().stock),before);
        for(const item of C.MARKET_ITEMS) assert.equal(C.dailyPrice(item.id),prices[item.id]);
        assert.strictEqual(C.marketAssortment110('food').find(x=>x.id==='foodRation'),C.MARKET_ITEMS.find(x=>x.id==='foodRation'));
        assert.strictEqual(C.marketAssortment110('objects').find(x=>x.id==='workGloves'),C.MARKET_ITEMS.find(x=>x.id==='workGloves'));
    });
    test('several units are bought in one visit, for the exact price, stock and time', () => {
        const C=reset(), stock=C.ensure().stock;
        stock.waterFlask=5;
        const price=C.dailyPrice('waterFlask'), water=setup.Economy.supply('waterFlasks');
        const tokens=setup.Economy.tokens(), minute=setup.WorldState.absoluteMinute();
        const each=C.item('waterFlask').amount;
        assert.equal(C.buyItem('waterFlask',3),true);
        assert.equal(setup.Economy.supply('waterFlasks')-water,3*each);
        assert.equal(tokens-setup.Economy.tokens(),3*price);
        assert.equal(stock.waterFlask,2);
        assert.equal(setup.WorldState.absoluteMinute()-minute,15);
        assert.equal(C.ensure().lastResult.key,'central.result.boughtMany');
        assert.equal(C.buyItem('waterFlask',3),false,'never more than the stock');
        assert.equal(stock.waterFlask,2);
    });
    test('the quantity is limited by stock, purse and bag', () => {
        const C=reset(), stock=C.ensure().stock;
        stock.workGloves=4;
        assert.equal(C.maxPurchase('workGloves'),Math.min(4,setup.Inventory.freeSpace()));
        const price=C.dailyPrice('workGloves');
        setup.Economy.changeTokens(2*price+price-1-setup.Economy.tokens());
        assert.equal(C.maxPurchase('workGloves'),Math.min(2,setup.Inventory.freeSpace()));
        assert.equal(C.buyItem('workGloves',3),false);
        assert.equal(C.buyItem('workGloves',2),true);
        assert.equal(setup.Economy.inventory().filter(id=>id==='workGloves').length,2);
        stock.workGloves=0;
        assert.equal(C.maxPurchase('workGloves'),0);
    });
    test('a result shown inside the open stall is not shown again in a separate window', () => {
        const C=reset(), A=setup.ActionResults, saved=A._transaction;
        const queued=A.state().queue.length;
        const transaction={label:'',results:[],identities:new Set(),before:A.snapshot()};
        A._transaction=transaction;
        try {
            C.ensure().stock.waterFlask=5;
            C.buyItem('waterFlask',2);
            const taken=A.takeInline();
            assert.equal(taken.length,1);
            assert.equal(taken[0].key,'central.result.boughtMany');
            A.end(transaction);
            assert.equal(A.state().queue.length,queued);
        } finally { A._transaction=saved; }
    });
    test('objects counter is unavailable until discovered, unlike the food counter', () => {
        const C=reset();
        assert.equal(C.openMarketModal('objects'),false);
        assert.equal(C.knownStalls109().length,0);
        C.exploreStalls109();C.exploreStalls109();
        assert.equal(C.knownStalls109().includes('objects'),false);
        assert.equal(C.openMarketModal('objects'),false);
    });
    test('v109 partial discovery survives and misses only genuinely unknown shops', () => {
        const C=reset();
        C.ensure().stallDiscovery109={found:['food','art'],searches:2,lastFound:'art',lastFoundAt:0};
        const saved=JSON.parse(JSON.stringify(State.variables.centralSquare));
        State.variables.centralSquare=saved;
        assert.equal(sig(C.knownStalls109()),sig(['food','art']));
        assert.equal(C.exploreStalls109(),'materials');
        assert.equal(C.exploreStalls109(),'objects');
        assert.equal(sig(C.knownStalls109()),sig(['food','materials','objects','art']));
    });
    test('v109 three known counters retain access; only miscellaneous objects remain', () => {
        const C=reset();
        C.ensure().stallDiscovery109={found:['food','art','materials'],searches:3,lastFound:null,lastFoundAt:0};
        assert.equal(sig(C.knownStalls109()),sig(['food','materials','art']));
        assert.equal(C.exploreStalls109(),'objects');
        assert(!C.canExploreStalls109());
    });
    test('the personal purchased stall stays separate from the four sellers', () => {
        const C=reset();
        assert.equal(C.STALL_PRICE,120);
        const stall=C.ensure().stall;
        stall.owned=true;stall.stock.push({id:'market-test'});
        C.exploreStalls109();C.exploreStalls109();C.exploreStalls109();C.exploreStalls109();
        assert.equal(C.ensure().stall.owned,true);
        assert.equal(C.ensure().stall.stock.length,1);
    });
    test('food credit and general item resale services are preserved', () => {
        const C=reset();
        assert.equal(typeof C.canBuyItemOnCredit,'function');
        assert.equal(typeof C.buyItemOnCredit,'function');
        assert.equal(typeof C.sellItem,'function');
        assert(C.marketAssortment110('objects').every(item=>item.type==='item'));
        assert(C.marketAssortment110('food').filter(item=>['foodRation','rondePortion','waterFlask'].includes(item.id)).every(item=>item.type==='resource'));
        assert(C.marketAssortment110('food').filter(item=>['mushroomBeerFlask','cutSpiritFlask','smokedMushroomRoll'].includes(item.id)).every(item=>item.type==='item'));
        assert(!C.MARKET_ITEMS.some(item=>['strongSpiritFlask','whiteDeathRakiaFlask'].includes(item.id)), 'strong alcohol never reaches market');
    });
    test('food and objects modal keys exist with separate titles and descriptions in four languages', () => {
        for(const lang of ['fr','en','es','hu']) {
            const d=setup.translations[lang];
            for(const kind of ['food','objects']) {
                assert(d[`central.stalls110.modal.${kind}.title`],lang+'/'+kind+'/title');
                assert(d[`central.stalls110.modal.${kind}.lead`],lang+'/'+kind+'/lead');
            }
            assert(d['central.stalls109.found.objects']&&d['central.stalls109.open.objects']);
            assert(d['central.stalls109.allFound']);
        }
    });
}
