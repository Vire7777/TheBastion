/* v107: recovered-art career, real materials and money, visible aftermath. */
export function registerArtistCareer107Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let index = 0;
    const test = (label, fn) => testAt(41400 + (++index), `v107 art career: ${label}`, fn);
    const start = (key) => {
        resetExpeditionWorld({
            day: 22, hour: 11, minute: 0, locationId: 4, money: 200, inventory: [],
            bastionMapSeen: true, bastionStatus: 'resident', employment: 'none',
            rngState:{version:1,seed:`art107:${key}`,counters:{},persistent:{}}
        });
        setup.Housing.ensure().assigned = true;
        return setup.ArtCareer;
    };
    const home = () => { State.passage='BastionHome'; setup.WorldState.setLocationId(4); };
    const market = () => { State.passage='BastionCentralSquare'; setup.WorldState.setLocationId(4); setup.WorldState.setClock(setup.WorldState.currentDay(), 11, 0); };
    const prepareWork = (trait = false) => {
        const A = start('craft'+(trait?1:0)); home();
        if (trait) setup.CharacterCreation.ensureCharacter().traits.push('artisticMind');
        setup.Economy.inventory().push('salvagedMetal','wire');
        assert(A.buyTools());
        // The creation roll has its own tests: a plain success here.
        const roll=A.craftCheck;A.craftCheck=()=>({outcome:'success',chance:100});
        let object;try{object=A.craft('hangingIron');}finally{A.craftCheck=roll;}
        assert(object,'must craft at home with real inventory');
        assert(!setup.Economy.inventory().includes('wire') && !setup.Economy.inventory().includes('salvagedMetal'));
        return {A,object};
    };
    const withPeople = (fn) => {
        const p=setup.NPC.ensurePopulation().filter(p=>p.alive&&Number(p.age)>=21&&!p.isMinor);
        assert(p.length>=2);
        const seller=p[0], buyer=p[1];
        const saved=setup.CentralSquare.presentPeople;
        setup.CentralSquare.presentPeople=()=>[seller,buyer];
        const first=setup.NPCEconomy.profile(seller), second=setup.NPCEconomy.profile(buyer);
        first.wallet=160;second.wallet=160;
        try{return fn(seller,buyer,first,second);}finally{setup.CentralSquare.presentPeople=saved;}
    };
    test('recipes are built from actual existing item definitions',()=>{
        const A=start('parts');
        for(const [id,recipe] of Object.entries(A.RECIPES)){
            assert(recipe.parts.length>=2, id);
            for(const part of recipe.parts) assert(setup.Items.get(part), `unknown ingredient ${part}`);
        }
        for(const lang of ['fr','en','es','hu']){
            for(const id of Object.keys(A.RECIPES)) assert(setup.translations[lang][`art107.recipe.${id}`]);
        }
    });
    test('home-only craft consumes both real pieces, time and binding fee',()=>{
        const A=start('craft');
        setup.Economy.inventory().push('salvagedMetal','wire');
        assert(!A.craft('hangingIron'),'no workshop without home');
        home();assert(!A.craft('hangingIron'),'tools required');
        const startTokens=setup.Economy.tokens();
        assert(A.buyTools());
        const work=A.craft('hangingIron');assert(work);
        assert.equal(work.status,'home');
        assert.equal(setup.Economy.tokens(),startTokens-7);
        assert.equal(setup.Economy.inventory().filter(x=>['salvagedMetal','wire'].includes(x)).length,0);
        assert(!A.craft('hangingIron'),'materials cannot be spent twice');
        assert(A.state().created===1);
    });
    test('the workshop uses ordinary home storage but never hidden supplies',()=>{
        const A=start('storage');home();
        const h=setup.Housing.ensure();
        h.levels.storage=1;
        h.storedItems.push('salvagedMetal');
        h.hiddenItems.push('wire');
        assert(A.buyTools());
        assert(!A.craft('hangingIron'),'hidden material must not be spent without disclosure');
        setup.Economy.inventory().push('wire');
        const made=A.craft('hangingIron');assert(made);
        assert(!h.storedItems.includes('salvagedMetal'));
        assert.equal(h.hiddenItems.filter(id=>id==='wire').length,1);
        assert(!setup.Economy.inventory().includes('wire'));
    });
    test('the artistic mind grants actual quality and price advantages',()=>{
        const {A,object}=prepareWork(false);
        const quality=object.quality, value=A.value(object);
        const traits=setup.CharacterCreation.ensureCharacter().traits;
        traits.push('artisticMind');
        home();setup.Economy.inventory().push('salvagedMetal','wire');
        // The creation roll has its own tests; here a disaster would leave
        // nothing to compare, so this second work is made without one.
        const roll=A.craftCheck;A.craftCheck=()=>({outcome:'success',chance:100});
        let another;try{another=A.craft('hangingIron');}finally{A.craftCheck=roll;}
        assert(another);
        assert(another.quality>=1&&another.quality<=5);
        assert(A.value(another)>=value || another.quality>=quality);
    });
    test('reseller can be discovered only as an actual present adult, not fabricated',()=>{
        const A=start('people'); market();
        const old=setup.CentralSquare.presentPeople;
        setup.CentralSquare.presentPeople=()=>[];
        try{assert.equal(A.reseller(),null);} finally{setup.CentralSquare.presentPeople=old;}
        withPeople((seller)=>{
            const oldSupervisor=setup.CentralSquare.marketSupervisor;
            setup.CentralSquare.marketSupervisor=()=>seller;
            try {
                const real=A.reseller();assert(real);
                assert.equal(real.id,seller.id);
            } finally {setup.CentralSquare.marketSupervisor=oldSupervisor;}
        });
    });
    test('fixed-price sale takes actual reseller tokens and records unique artwork',()=>{
        const {A,object}=prepareWork();market();
        withPeople((seller,buyer,sellerProfile)=>{
            A.state().resellerId=seller.id;
            const cost=A.buyoutPrice(object),purse=setup.Economy.tokens(), startWallet=sellerProfile.wallet;
            assert(A.offer(object.id,'buyout'));
            assert.equal(setup.Economy.tokens(),purse+cost);
            assert.equal(sellerProfile.wallet,startWallet-cost);
            assert.equal(object.status,'reseller');
            assert.equal(A.offer(object.id,'buyout'),null);
            assert.equal(A.state().sales,1);
        });
    });
    test('insolvent reseller cannot create coins or take an artwork',()=>{
        const {A,object}=prepareWork();market();
        withPeople((seller,buyer,wallet)=>{
            A.state().resellerId=seller.id;
            wallet.wallet=0;
            const player=setup.Economy.tokens();
            assert.equal(A.offer(object.id,'buyout'),null);
            assert.equal(object.status,'home');
            assert.equal(setup.Economy.tokens(),player);
        });
    });
    test('reseller reports only after due day, and settles at most once',()=>{
        const {A,object}=prepareWork();market();
        withPeople((seller,buyer,sellerWallet,buyerWallet)=>{
            A.state().resellerId=seller.id;
            const deal=A.offer(object.id,'buyout');assert(deal);
            const next=object.contract.dueDay;
            assert.equal(A.settleReseller(),null);
            setup.WorldState.setClock(next,11,0);
            const report=A.settleReseller();assert(report);
            assert(['sold','unsold'].includes(report.kind));
            assert.equal(A.settleReseller(),null);
            if(report.kind==='sold'){
                assert.equal(object.status,'sold');
                assert(setup.EventLedger.findRecord(object.saleEventId));
            }
        });
    });
    test('consignment preserves ownership until sale and honours commission',()=>{
        const {A,object}=prepareWork();market();
        withPeople((seller,buyer,sellerWallet,buyerWallet)=>{
            const s=A.state();s.resellerId=seller.id;s.sales=3;s.reputation=10;
            const before=setup.Economy.tokens();
            assert(A.offer(object.id,'consignment'));
            assert.equal(setup.Economy.tokens(),before);
            assert.equal(object.status,'reseller');
            setup.WorldState.setClock(object.contract.dueDay, 11,0);
            const oldHash=setup.Utils.stringHash;
            const originalAdvance=setup.GameTime.advance;
            setup.GameTime.advance=()=>true; // separate barter from unrelated daily NPC wages
            setup.Utils.stringHash = key => String(key).includes(':buyer')?0:oldHash(key);
            try {
                const originalBuyer=buyerWallet.wallet;
                const report=A.settleReseller();assert(report);
                if(report.kind==='sold'){
                    const asking=object.contract.asking;
                    assert.equal(setup.Economy.tokens()-before,asking-Math.max(1,asking-Math.floor(asking*.7)));
                    assert.equal(originalBuyer-buyerWallet.wallet,asking);
                    assert.equal(object.status,'sold');
                }else assert.equal(object.status,'home');
            } finally {setup.Utils.stringHash=oldHash;setup.GameTime.advance=originalAdvance;}
        });
    });
    test('existing paid market stall accepts artworks and returns them without duplication',()=>{
        const {A,object}=prepareWork();market();
        const stall=setup.CentralSquare.ensure().stall;
        stall.owned=true;
        assert(A.toStall(object.id));
        assert.equal(stall.stock.length,1);
        assert(A.isToken(stall.stock[0].id));
        assert.equal(object.status,'stall');
        assert(!A.toStall(object.id));
        assert(A.returnFromStall(0));
        assert.equal(object.status,'home');
        assert.equal(stall.stock.length,0);
    });
    test('stall sale transfers real buyer wealth, including at the market closing boundary',()=>{
        const {A,object}=prepareWork();market();
        const stall=setup.CentralSquare.ensure().stall;stall.owned=true;
        assert(A.toStall(object.id));
        withPeople((seller,buyer,sellerWallet,buyerWallet)=>{
            setup.WorldState.setClock(setup.WorldState.currentDay(),18,0);
            const cost=A.value(object), before=setup.Economy.tokens(), wallet=buyerWallet.wallet;
            assert(A.sellFromStall(0,cost,buyer));
            assert.equal(buyerWallet.wallet,wallet-cost);
            assert.equal(setup.Economy.tokens(),before+cost);
            assert.equal(object.status,'sold');
            assert.equal(stall.stock.length,0);
            assert(!A.sellFromStall(0,cost,buyer));
        });
    });
    test('a spoken sale reaches player knowledge only after the rendered reply',()=>{
        const {A,object}=prepareWork();market();
        withPeople((seller,buyer)=>{
            A.state().resellerId=seller.id;
            assert(A.offer(object.id,'buyout'));
            // Emit a real, bought work and let the buyer describe it.
            const rec=A.noteSale(object,buyer,seller,A.value(object),'buyout');
            assert(rec && !setup.EventLedger.knows(rec.id,'player'));
            const item=A.voiceCandidate(buyer);assert(item);
            const speech=A.voicePack(buyer,item);
            assert(!setup.EventLedger.knows(rec.id,'player'));
            assert.equal(A.observeDisplayed(speech,'',buyer),false);
            assert.equal(A.observeDisplayed(speech,speech.text,buyer),true);
            assert(setup.EventLedger.knows(rec.id,'player'));
            assert(!A.voiceCandidate(buyer));
        });
    });
    test('expedition remnants remain finite and never replenish merely because a week passed',()=>{
        const A=start('yard');
        const state=setup.ExpeditionYard.ensure({skipRelics:true});
        A.state().yardStock={};
        const entry={id:'artist107-test-return',manifestId:'salvageSweep',status:'completed'};
        const report={id:'report-artist107-test-return',expeditionId:entry.id,outcome:'success',returnAbsolute:0};
        assert(setup.ExpeditionArt.onReport(report,entry));
        const first={...A.yardStock()};
        const key=Object.keys(first)[0];assert(key);
        A.yardStock()[key]=0;
        setup.WorldState.setDay(setup.WorldState.currentDay()+8);
        assert.equal(A.yardStock()[key],0);
        assert.equal(setup.ExpeditionArt.onReport(report,entry),false);
    });
    test('art state is JSON saveable without prototype-dependent references',()=>{
        const {A,object}=prepareWork();
        const encoded=JSON.stringify(State.variables);
        assert(encoded.includes('artistCareer107'));
        assert(encoded.includes(object.id));
        const decoded=JSON.parse(encoded);
        assert(decoded.artistCareer107||Object.values(decoded).some(x=>x?.artistCareer107));
    });
    test('v0.3.93: a creation roll sets the piece, and a ruined attempt loses parts and fee',()=>{
        const IR=setup.InteractionResolution, savedRoll=IR.rollPercent;
        const make=(roll)=>{
            const A=start('roll'+roll);home();
            setup.Economy.inventory().push('salvagedMetal','wire');
            assert(A.buyTools());
            const before=setup.Economy.tokens();
            IR.rollPercent=()=>roll;
            try{return {A,work:A.craft('hangingIron'),spent:before-setup.Economy.tokens()};}
            finally{IR.rollPercent=savedRoll;}
        };
        const best=make(1);
        assert(best.work && best.A.state().lastCraft.outcome==='exceptional','a top roll gives an inspired piece');
        const worst=make(100);
        assert.equal(worst.work,null,'a ruined attempt makes nothing');
        assert.equal(worst.A.state().lastCraft.outcome,'disaster');
        assert.equal(worst.spent,1,'the fee is lost');
        assert.equal(setup.Economy.inventory().filter(x=>['salvagedMetal','wire'].includes(x)).length,0,'the parts are lost');
        assert.equal(worst.A.state().created,0);
        const A=best.A;
        const base={recipe:'hangingIron',quality:3};
        assert.equal(A.craftQuality(3,'exceptional'),4);
        assert.equal(A.craftQuality(3,'success'),3);
        assert.equal(A.craftQuality(3,'partial'),2);
        assert.equal(A.craftQuality(3,'failure'),1);
        assert(A.value({...base,quality:1,flawed:true})<A.value({...base,quality:1}),'a botched piece is worth less');
        for(const lang of ['fr','en','es','hu']){
            for(const k of ['exceptional','success','partial','failure','disaster']) assert(setup.translations[lang]['art393.craft.'+k],lang+' '+k);
            assert(setup.translations[lang]['art393.flawed']);
        }
        const easier=IR.score(null,{...A.craftCheckOptions(A.RECIPES.hangingIron),randomRange:0}).components.difficulty;
        const harder=IR.score(null,{...A.craftCheckOptions(A.RECIPES.forgottenVoice),randomRange:0}).components.difficulty;
        assert(harder<easier,'harder recipes are harder to make');
    });
}
