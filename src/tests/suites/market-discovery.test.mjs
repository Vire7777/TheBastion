/* SOUPIR v0.2.109 — central market exploration, persistent stall discovery. */
export function registerMarketDiscovery109Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let n=0;
    const test=(name, fn)=>testAt(41600+(++n),`v109 market discovery: ${name}`,fn);
    const reset=()=>{
        resetExpeditionWorld({day:30,hour:10,minute:0,locationId:4,money:300,
            inventory:[],bastionStatus:'resident',bastionMapSeen:true,employment:'none'});
        State.passage='BastionCentralSquare';
        return setup.CentralSquare;
    };
    test('empty and ordered four real stalls initially',()=>{
        const C=reset();
        assert.equal(JSON.stringify([...C.STALL_DISCOVERY_ORDER_109]),JSON.stringify(['food','materials','objects','art']));
        assert.equal(C.knownStalls109().length,0);
        assert(C.canExploreStalls109());
    });
    test('first exploration reliably discovers food and costs time',()=>{
        const C=reset();
        const m=setup.WorldState.absoluteMinute();
        assert.equal(C.exploreStalls109(),'food');
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food']));
        assert.equal(setup.WorldState.absoluteMinute()-m,15);
        assert.equal(C.stallDiscovery109().searches,1);
        assert.equal(C.stallDiscovery109().lastFoundAt,setup.WorldState.absoluteMinute());
    });
    test('materials, miscellaneous objects and art are progressively found',()=>{
        const C=reset();
        assert.equal(C.exploreStalls109(),'food');
        assert.equal(C.exploreStalls109(),'materials');
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','materials']));
        assert.equal(C.exploreStalls109(),'objects');
        assert.equal(C.exploreStalls109(),'art');
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','materials','objects','art']));
        assert.equal(C.stallDiscovery109().lastFound,'art');
        assert(!C.canExploreStalls109());
    });
    test('after all counters known, further exploration cannot consume time or create goods',()=>{
        const C=reset();
        for(let i=0;i<4;i++) C.exploreStalls109();
        const m=setup.WorldState.absoluteMinute();
        const stock=JSON.stringify(C.ensure().stock);
        assert.equal(C.exploreStalls109(),null);
        assert.equal(setup.WorldState.absoluteMinute(),m);
        assert.equal(JSON.stringify(C.ensure().stock),stock);
    });
    test('discovery persists across scene refresh and save round trip',()=>{
        const C=reset(); C.exploreStalls109(); C.exploreStalls109();
        const json=JSON.stringify(State.variables.centralSquare);
        const snapshot=JSON.parse(json);
        State.variables.centralSquare=snapshot;
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','materials']));
        assert.equal(C.exploreStalls109(),'objects');
        assert.equal(C.exploreStalls109(),'art');
        assert.equal(C.stallDiscovery109().searches,4);
    });
    test('no discovery while market closed',()=>{
        const C=reset();
        setup.WorldState.setClock(30,23,0);
        assert(!C.marketIsOpen());
        assert(!C.canExploreStalls109());
        assert.equal(C.exploreStalls109(),null);
        assert.equal(C.knownStalls109().length,0);
    });
    test('old or invalid save discovery data is sanitised and cannot duplicate finds',()=>{
        const C=reset();
        C.ensure().stallDiscovery109={found:['food','food','unknown','art'],searches:-10,lastFound:'unknown'};
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','art']));
        assert.equal(C.stallDiscovery109().searches,2);
        assert.equal(C.stallDiscovery109().lastFound,null);
    });
    test('v127 older save keeps its previously accessible four market counters',()=>{
        const C=reset();
        const legacy=C.ensure();
        delete legacy.stallDiscovery109;
        legacy.version=7;
        const money=setup.Economy.tokens();
        const stock=JSON.stringify(legacy.stock);
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','materials','objects','art']));
        assert.equal(setup.Economy.tokens(),money);
        assert.equal(JSON.stringify(C.ensure().stock),stock);
        assert(!C.canExploreStalls109());
        const restored=JSON.parse(JSON.stringify(State.variables));
        State.variables=restored;
        assert.equal(JSON.stringify(C.knownStalls109()),JSON.stringify(['food','materials','objects','art']));
    });
    test('existing food, materials, art and stall functions are retained',()=>{
        const C=reset();
        assert.equal(typeof C.openMarketModal,'function');
        assert.equal(typeof setup.Housing.openMaterialShop,'function');
        assert.equal(typeof setup.ArtCareer.openDealer,'function');
        assert.equal(typeof setup.ArtCareer.toStall,'function');
        assert.equal(typeof C.openArtStall109,'function');
        assert.equal(typeof C.openStallModal,'function');
    });
    test('art counter stays inaccessible before discovery',()=>{
        const C=reset();
        assert.equal(C.openArtStall109(),false);
        C.exploreStalls109();
        assert.equal(C.openArtStall109(),false);
    });
    test('translations cover separate group and discovery in all four languages',()=>{
        for(const lang of ['fr','en','es','hu']) {
            const d=setup.translations[lang];
            for(const k of ['central.stalls109.rumours','central.stalls109.allFound',
                'central.stalls109.open.food','central.stalls109.open.art','central.stalls109.open.materials','central.stalls109.open.objects',
                'central.stalls109.found.food','central.stalls109.found.art','central.stalls109.found.materials','central.stalls109.found.objects',
                'central.stalls109.art.title','central.stalls109.art.lead']) assert(d[k],`${lang}/${k}`);
        }
    });
}
