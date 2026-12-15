/* SOUPIR v0.2.108: expedition-backed supply and artistic value, conserved once. */
export function registerExpeditionArt108Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let number=0;
    const test = (name, fn) => testAt(41500+(++number),`v108 expeditions / art: ${name}`,fn);
    const reset = (seed='return') => {
        resetExpeditionWorld({day:28,hour:10,minute:0,locationId:2,money:300,
            inventory:[],bastionStatus:'resident',bastionMapSeen:true,employment:'none',
            rngState:{version:1,seed:`108:${seed}`,counters:{},persistent:{}}});
        State.passage='BastionExpeditionYard';
        setup.ArtCareer.state().yardStock={};
        setup.ArtCareer.state().yardSpecials={};
        const market=setup.ExpeditionYard.ensure({skipRelics:true}).relicMarket;
        market.stock={};market.offeringCount=0;market.art108Serial=0;
        market.receivedExpeditions108=[];market.lastArrival108=null;
        return {A:setup.ArtCareer,E:setup.ExpeditionArt,X:setup.ExpeditionYard,market};
    };
    const arrive = (id,manifestId='salvageSweep',outcome='success') => {
        const entry={id,manifestId,status:'completed'};
        const report={id:`report-${id}`,expeditionId:id,outcome,returnAbsolute:0};
        return {entry,report};
    };
    const stockSum = values => Object.values(values).reduce((n,v)=>n+(Number(v)||0),0);
    test('both salvage sweeps and scouts have different real manifests',()=>{
        const {X}=reset('manifest');
        assert(X.MANIFESTS.salvageSweep);
        assert(X.MANIFESTS.scoutRecon);
        assert.equal(X.MANIFESTS.scoutRecon.category,'salvage');
        assert(X.MANIFESTS.scoutRecon.professions.includes('scout'));
        assert(X.MANIFEST_WEIGHTS.includes('scoutRecon'));
        for(const l of ['fr','en','es','hu']) {
            assert(setup.translations[l]['expedition.manifest.scoutRecon.name']);
            assert(setup.translations[l]['art108.relic.insight']);
        }
    });
    test('successful actual returns add finite scrap and relics',()=>{
        const {A,E,market}=reset('success');
        const {entry,report}=arrive('v108-win');
        assert(E.onReport(report,entry));
        assert.equal(entry.art108Delivered,true);
        assert(stockSum(A.yardStock())>=4&&stockSum(A.yardStock())<=6);
        assert(E.relicUnits(market)>=1&&E.relicUnits(market)<=3);
        assert.equal(report.art108Cargo.scraps,stockSum(A.yardStock()));
    });
    test('failed, partial, hunt, trade and Burner expeditions never supply art',()=>{
        const {A,E,market}=reset('exclude');
        for(const [i,kind,outcome] of [
            ['1','burnerTribute','success'],['2','merchantCaravan','success'],
            ['3','huntingParty','exceptional'],['4','rondeHarvest','success'],
            ['5','salvageSweep','failure'],['6','scoutRecon','partial'],
            ['7','scoutRecon','disaster']]) {
            const {entry,report}=arrive('v108-no'+i,kind,outcome);
            assert.equal(E.onReport(report,entry),false);
        }
        assert.equal(stockSum(A.yardStock()),0);
        assert.equal(E.relicUnits(market),0);
    });
    test('one report never supplies a second time even when it is re-emitted',()=>{
        const {A,E,market}=reset('repeat');
        const {entry,report}=arrive('v108-double','scoutRecon');
        assert(E.onReport(report,entry));
        const original=JSON.stringify({stock:A.yardStock(),market:market.stock,serial:market.art108Serial});
        assert(!E.onReport(report,entry));
        const duplicate={id:entry.id,manifestId:entry.manifestId,status:'completed'};
        assert(!E.onReport(report,duplicate));
        assert.equal(JSON.stringify({stock:A.yardStock(),market:market.stock,serial:market.art108Serial}),original);
    });
    test('no stock comes from opening market or waiting three weeks',()=>{
        const {A,X,E,market}=reset('passive');
        const {entry,report}=arrive('v108-first');
        assert(E.onReport(report,entry));
        const first=JSON.stringify({scraps:A.yardStock(),relics:market.stock});
        setup.WorldState.setDay(49);
        for(let i=0;i<7;i++) X.refreshRelics();
        A.yardStock();
        assert.equal(JSON.stringify({scraps:A.yardStock(),relics:market.stock}),first);
    });
    test('artistic probability is exactly 12 percent over 100 actual unit assignments',()=>{
        const {E,market}=reset('rate');
        let distinctive=0;
        for(let i=0;i<100;i++) if(E.isArtisticUnit(market)) distinctive++;
        assert.equal(distinctive,12);
        assert.equal(market.art108Serial,100);
        assert.equal(market.art108Highlights,12);
    });
    test('hidden value does not reroll when the shop is inspected',()=>{
        const {A,E,market}=reset('locked');
        const {entry,report}=arrive('v108-lock');assert(E.onReport(report,entry));
        const initial=JSON.stringify(market.stock), serial=market.art108Serial;
        for(let i=0;i<4;i++) {
            E.relicUnits(market);A.yardStock();Xreturn();
        }
        function Xreturn(){setup.ExpeditionYard.refreshRelics();}
        assert.equal(JSON.stringify(market.stock),initial);
        assert.equal(market.art108Serial,serial);
    });
    test('artistic finds are unique owned objects, paid once without extra inventory',()=>{
        const {A,E,market}=reset('found');
        setup.CharacterCreation.ensureCharacter().traits.push('artisticMind');
        market.stock.peddlerPocketTorch={quantity:1,price:28,lots:[{price:28,artistic:true,reportId:'report-real'}]};
        const wallet=setup.Economy.tokens();
        const oldOpen=setup.ExpeditionYard.openRelicMarket;setup.ExpeditionYard.openRelicMarket=()=>{};
        try{assert(setup.ExpeditionYard.buyRelic('peddlerPocketTorch'));}finally{setup.ExpeditionYard.openRelicMarket=oldOpen;}
        assert.equal(setup.Economy.tokens(),wallet-28);
        assert.equal(market.stock.peddlerPocketTorch.quantity,0);
        assert(!setup.Economy.inventory().includes('peddlerPocketTorch'));
        const found=A.state().works.filter(w=>w.kind==='foundRelic');
        assert.equal(found.length,1);
        assert.equal(found[0].sourceItemId,'peddlerPocketTorch');
        assert(A.buyoutPrice(found[0])>found[0].paidPrice);
        assert.equal(setup.ExpeditionYard.buyRelic('peddlerPocketTorch'),false);
    });
    test('ordinary players can buy the same hidden find without artistic insight',()=>{
        const {A,market}=reset('no-trait');
        market.stock.peddlerPocketTorch={quantity:1,price:28,lots:[{price:28,artistic:true,reportId:'real'}]};
        const oldOpen=setup.ExpeditionYard.openRelicMarket;setup.ExpeditionYard.openRelicMarket=()=>{};
        try{assert(setup.ExpeditionYard.buyRelic('peddlerPocketTorch'));}finally{setup.ExpeditionYard.openRelicMarket=oldOpen;}
        assert(setup.Economy.inventory().includes('peddlerPocketTorch'));
        assert.equal(A.state().works.filter(w=>w.kind==='foundRelic').length,0);
    });
    test('artist may spot a small salvaged fragment and resell it profitably',()=>{
        const {A,E}=reset('small');
        setup.CharacterCreation.ensureCharacter().traits.push('artisticMind');
        A.state().yardStock.wire=1;A.state().yardSpecials.wire=1;
        const before=setup.Economy.tokens();
        const oldAdvance=setup.GameTime.advance;setup.GameTime.advance=()=>{};
        try{assert(A.buyYard('wire'));}finally{setup.GameTime.advance=oldAdvance;}
        const work=A.state().works.find(w=>w.kind==='foundRelic');
        assert(work);
        assert(A.buyoutPrice(work)>work.paidPrice);
        assert.equal(setup.Economy.tokens(),before-work.paidPrice);
        assert.equal(A.yardStock().wire,0);
        assert.equal(A.state().yardSpecials.wire,0);
        assert(!A.buyYard('wire'));
    });
    test('insolvent real reseller refuses rare piece, solvent reseller transfers money',()=>{
        const {A,E}=reset('wallet');
        setup.CharacterCreation.ensureCharacter().traits.push('artisticMind');
        const work=E.keepFind('peddlerCompass',28,'report-proof');assert(work);
        State.passage='BastionCentralSquare';setup.WorldState.setLocationId(4);
        const people=setup.NPC.ensurePopulation().filter(p=>p.alive&&Number(p.age)>=21&&!p.isMinor);
        const dealer=people[0],buyer=people[1];assert(dealer&&buyer);
        const old=setup.CentralSquare.presentPeople;
        setup.CentralSquare.presentPeople=()=>[dealer,buyer];
        try{
            A.state().resellerId=dealer.id;
            const purse=setup.NPCEconomy.profile(dealer),reward=A.buyoutPrice(work);
            purse.wallet=0;assert.equal(A.offer(work.id,'buyout'),null);
            const previous=setup.Economy.tokens();purse.wallet=reward+3;
            assert(A.offer(work.id,'buyout'));
            assert.equal(setup.Economy.tokens(),previous+reward);
            // The reseller paid the price; time passes during the sale and he
            // may also buy his own bread, so at most 3 tokens remain.
            assert(purse.wallet<=3&&purse.wallet>=0,`wallet ${purse.wallet}`);
            assert.equal(work.status,'reseller');
            assert.equal(A.offer(work.id,'buyout'),null);
        } finally {setup.CentralSquare.presentPeople=old;}
    });
    test('save contains a unique find, expedition receipt and current physical quantities',()=>{
        const {A,E,market}=reset('persistence');
        const {entry,report}=arrive('v108-persist');assert(E.onReport(report,entry));
        setup.CharacterCreation.ensureCharacter().traits.push('artisticMind');
        assert(E.keepFind('peddlerPocketTorch',12,report.id));
        const output=JSON.parse(JSON.stringify(State.variables));
        assert(JSON.stringify(output).includes('foundRelic'));
        assert(JSON.stringify(output).includes('receivedExpeditions108'));
        assert(JSON.stringify(output).includes('yardStock'));
        assert(JSON.stringify(output).includes('art108Serial'));
    });
}
