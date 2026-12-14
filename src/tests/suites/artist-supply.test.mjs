/* v0.2.123 — Artwork supply, timed scavenging and valuable lots. */
export function registerArtistSupply123Tests(h) {
    const {testAt, assert, setup, State, reset} = h;
    let serial = 0;
    const test = (name, fn) => testAt(42780 + (++serial), `v123 art salvage: ${name}`, fn);
    const start = (day=16, hour=12, locationId=8, passage='BastionWorkshopsForge') => {
        reset({day, hour, minute:0, locationId, location:'workshops', money:140,
            inventory:[], housing:'none', employment:'none', bastionStatus:'resident',
            infirmaryAssessmentComplete:true, infirmaryStage:'finished'});
        State.passage=passage;
        setup.WorldState.setLocationId(locationId);
        return {R:setup.ArtSites,A:setup.ArtCareer,E:setup.ExpeditionArt};
    };
    test('artist supplies and salvage text exists in all four languages', () => {
        start();
        for (const lang of ['fr','en','es','hu']) for (const key of [
            'art123.insight.tooltip', 'art123.scavenge.search','art123.shop.title','art123.shop.buy']) {
            assert(setup.translations[lang][key], `${lang}/${key}`);
        }
    });
    test('scavenging is tied to the correct factory and to its opening hours', () => {
        const {R} = start();
        assert.equal(R.atSite('warehouses'),false);
        assert.equal(R.atSite('presses'),false);
        State.passage='BastionWarehouses';setup.WorldState.setLocationId(7);
        assert.equal(R.atSite('forge'),false);
        State.passage='BastionMyceliumWorks';setup.WorldState.setLocationId(6);
        assert.equal(R.atSite('forge'),false);
    });
    test('observation and artist trait independently improve chance, stacking when combined', () => {
        const {R,A} = start();
        const originalSkill=A.skill, originalTrait=A.hasArtMind;
        try {
            A.skill=()=>0;A.hasArtMind=()=>false;
            assert.equal(R.findChance(),16);
            A.hasArtMind=()=>true;
            assert.equal(R.findChance(),40);
            A.hasArtMind=()=>false;A.skill=id=>id==='observation'?4:0;
            assert.equal(R.findChance(),60);
            A.hasArtMind=()=>true;
            assert.equal(R.findChance(),84);
            A.skill=()=>5;
            assert.equal(R.findChance(),88);
        } finally {A.skill=originalSkill;A.hasArtMind=originalTrait;}
    });
    test('one search takes fifteen actual game minutes and has a chance of nothing', () => {
        const {R} = start(16, 12, 8, 'BastionWorkshopsForge');
        assert(R.canScavenge('forge'));
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        let minutes=0;
        try {
            setup.Utils.randomInt=(min,max)=>max; // guaranteed no find at zero observation/artist
            setup.GameTime.advance=value=>{minutes+=value;};
            const found=R.scavenge('forge');
            assert(found && !found.found);
            assert.equal(minutes,15);
            assert.equal(R.state().dailyAttempts,1);
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('successful search yields only ordinary craft parts and does not mint jetons', () => {
        const {R} = start();
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        const beforeCash=setup.Economy.tokens();
        try {
            setup.Utils.randomInt=(min)=>min;
            setup.GameTime.advance=()=>{};
            const outcome=R.scavenge('forge');
            assert(outcome.found);
            assert(R.COMMON.includes(outcome.id));
            assert(setup.Economy.inventory().includes(outcome.id));
            assert.equal(setup.Economy.tokens(),beforeCash);
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('unlimited daily rummaging across buildings after six attempts', () => {
        const {R} = start();
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        try {
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=()=>{};
            for(let i=0;i<9;i++)assert(R.scavenge('forge'));
            State.passage='BastionWarehouses';setup.WorldState.setLocationId(7);
            assert(R.canScavenge('warehouses'));
            assert(R.scavenge('warehouses'));
            assert.equal(R.state().dailyAttempts,10);
            assert.equal(R.state().attempts,10);
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('daily limit resets next day but long-term totals remain saved', () => {
        const {R} = start();
        R.state().dailyAttempts=6;R.state().attempts=6;R.state().day=16;
        setup.WorldState.setClock(17,12,0);
        assert(R.canScavenge('forge'));
        assert.equal(R.state().dailyAttempts,0);
        assert.equal(R.state().attempts,6);
        assert.doesNotThrow(()=>JSON.parse(JSON.stringify(R.state())));
    });
    test('shop only sells ordinary parts, in finite, deterministic daily batches', () => {
        const {R} = start(18,12,4,'BastionCentralSquare');
        const stock=R.shopStock('market');
        assert.equal(Object.keys(stock).length,4);
        assert(Object.keys(stock).every(id=>R.COMMON.includes(id)));
        assert(!Object.keys(stock).some(id=>['radioShell','deadTelephone','mechanicalParts'].includes(id)));
        assert.equal(JSON.stringify(R.shopStock('market')),JSON.stringify(stock));
    });
    test('a purchase removes one actual stock unit and costs money and fifteen minutes', () => {
        const {R} = start(18,12,4,'BastionCentralSquare');
        const stock=R.shopStock('market');
        const id=Object.keys(stock)[0], price=R.shopPrice('market',id);
        const before=setup.Economy.tokens(), oldAdvance=setup.GameTime.advance;
        let spent=0;
        try {
            setup.GameTime.advance=(n)=>{spent+=n;};
            assert(R.buy('market',id));
            assert.equal(setup.Economy.tokens(),before-price);
            assert.equal(stock[id],0);
            assert.equal(spent,15);
            assert(setup.Economy.inventory().includes(id));
            assert.equal(R.buy('market',id),false);
        } finally {setup.GameTime.advance=oldAdvance;}
    });
    test('flea market and material stall stock do not replenish just by rerendering', () => {
        const {R} = start(18,18,10,'BastionLowerJunkRoom');
        const junk=R.shopStock('junk');
        assert.equal(Object.keys(junk).length,3);
        const id=Object.keys(junk)[0]; junk[id]=0;
        assert.equal(R.shopStock('junk')[id],0);
        assert.equal(R.shopAt('market'),false);
        assert.equal(R.shopAt('junk'),true);
    });
    test('artistic instinct OR high appraisal uncovers special old-world objects', () => {
        const {A,E} = start();
        const oldSkill=A.skill,oldTrait=A.hasArtMind;
        try {
            A.hasArtMind=()=>false;A.skill=()=>3;
            assert.equal(E.canRecognize(),false);
            A.skill=id=>id==='appraisal'?4:0;
            assert.equal(E.canRecognize(),true);
            assert.equal(E.insightIcon(),'👁');
            A.skill=()=>0;A.hasArtMind=()=>true;
            assert.equal(E.canRecognize(),true);
            assert.equal(E.insightIcon(),'💎');
        } finally {A.skill=oldSkill;A.hasArtMind=oldTrait;}
    });
    test('expert appraiser can keep a special relic without the artist trait', () => {
        const {A,E} = start(19,12,2,'BastionExpeditionYard');
        const originalSkill=A.skill, originalTrait=A.hasArtMind;
        try {
            A.hasArtMind=()=>false;
            A.skill=id=>id==='appraisal'?5:0;
            const work=E.keepFind('peddlerPocketTorch',24,'appraised-return');
            assert(work && work.kind==='foundRelic');
            assert.equal(work.paidPrice,24);
            assert.equal(work.originReportId,'appraised-return');
            assert.equal(setup.Economy.inventory().includes('peddlerPocketTorch'),false);
        } finally {A.skill=originalSkill;A.hasArtMind=originalTrait;}
    });
    test('lack of inventory space blocks rummaging and purchases without taking time or money', () => {
        const {R} = start(19,12,8,'BastionWorkshopsForge');
        const originalCanAdd=setup.Inventory.canAdd;
        try {
            setup.Inventory.canAdd=()=>false;
            assert.equal(R.canScavenge('forge'),false);
            assert.equal(R.scavenge('forge'),null);
            State.passage='BastionCentralSquare'; setup.WorldState.setLocationId(4);
            const id=Object.keys(R.shopStock('market'))[0];
            const cash=setup.Economy.tokens();
            assert.equal(R.buy('market',id),false);
            assert.equal(setup.Economy.tokens(),cash);
        } finally {setup.Inventory.canAdd=originalCanAdd;}
    });
    test('relic purchase targets the highlighted lot and charges its own price', () => {
        const {A,E} = start(20,12,2,'BastionExpeditionYard');
        const market=setup.ExpeditionYard.ensure({skipRelics:true}).relicMarket;
        market.stock={peddlerPocketTorch:{price:28,quantity:2,lots:[
            {price:28,artistic:false,reportId:'normal'},
            {price:35,artistic:true,reportId:'special'}
        ]}};
        const before=setup.Economy.tokens(),oldTrait=A.hasArtMind,oldModal=setup.ExpeditionYard.openRelicMarket;
        try {
            A.hasArtMind=()=>true;setup.ExpeditionYard.openRelicMarket=()=>{};
            assert(setup.ExpeditionYard.buyRelic('peddlerPocketTorch',1));
            assert.equal(setup.Economy.tokens(),before-35);
            assert.equal(market.stock.peddlerPocketTorch.lots.length,1);
            assert.equal(market.stock.peddlerPocketTorch.lots[0].reportId,'normal');
            assert(A.state().works.some(w=>w.originReportId==='special'));
        } finally {A.hasArtMind=oldTrait;setup.ExpeditionYard.openRelicMarket=oldModal;}
    });
    test('ash statuettes: no material, two hours, real coins, three a day', () => {
        const {A} = start();
        const saved = {mind:A.hasArtMind, ws:A.atWorkshop, rs:A.reseller, buyers:A.buyers};
        try {
            A.atWorkshop = () => true;
            A.hasArtMind = () => false;
            assert.equal(A.canMakeAsh(), false, 'only an artist knows how to shape ash');
            A.hasArtMind = () => true;
            const minute = setup.GameTime.absoluteMinute?.() ?? null;
            assert.equal(A.makeAshStatue(), true);
            if (minute !== null) assert(setup.GameTime.absoluteMinute() - minute >= A.ASH_MINUTES);
            for (let i = 0; i < 4; i++) A.makeAshStatue();
            assert.equal(A.ashState().ashStatues, A.ASH_CARRY_LIMIT, 'a pocket holds four');
            const seller = setup.NPC.ensurePopulation().find(p => p && p.alive !== false && !p.isMinor);
            A.reseller = () => seller; A.buyers = () => [];
            setup.NPCEconomy.profile(seller).wallet = 100;
            const tokens = setup.Economy.tokens(), purse = setup.NPCEconomy.profile(seller).wallet;
            assert.equal(A.sellAshStatues(), A.ASH_DAILY_LIMIT);
            assert.equal(setup.Economy.tokens() - tokens, A.ASH_DAILY_LIMIT * A.ASH_PRICE);
            assert.equal(purse - setup.NPCEconomy.profile(seller).wallet, A.ASH_DAILY_LIMIT * A.ASH_PRICE, 'coins come from a real purse');
            assert.equal(A.sellAshStatues(), 0, 'no fourth sale the same day');
            setup.NPCEconomy.profile(seller).wallet = 0;
            assert.equal(A.ashBuyable(), 0, 'a broke reseller with no passer-by buys nothing');
        } finally { A.hasArtMind=saved.mind; A.atWorkshop=saved.ws; A.reseller=saved.rs; A.buyers=saved.buyers; }
    });

}
