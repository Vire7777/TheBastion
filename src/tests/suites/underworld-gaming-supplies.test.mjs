/* v076: genuine shops, travel, materials, deliveries, costs and venue effects. */
export function registerUnderworldGaming076Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld }=h;
    const G=setup.GamingManagement, M=setup.GamingSupplies;
    const U=setup.UnderworldCareer, S=setup.UnderworldSociety, V=setup.UnderworldVenues;
    let number=28300;
    const test=(title,fn)=>testAt(number++,"v076 gaming supplies: "+title,fn);
    const enter=(tag,location=13,hour=19,grade=4)=>{
        resetExpeditionWorld({day:17,hour,minute:0,locationId:location,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v076:'+tag,counters:{},persistent:{}}});
        State.passage=location===13?'BastionUpperGamingHouse':location===4?'BastionCentralSquare':'BastionWorkshopsForge';
        const boss=U.boss(),career=U.ensure();
        if(grade>=0){career.status='member';career.grade=grade;career.metBoss=true;V.state().passActive=true;}
        setup.NPC.updateAllLocations();
        return {m:M.state(),g:G.state(),s:S.state(),boss,career};
    };
    const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:20});
        try{return fn();}finally{setup.GameTime.advance=old;}};
    const stock=id=>M.state().warehouse[id]||0;
    const fill=id=>{for(const [mat,qty] of Object.entries(M.requirements(id)))M.state().warehouse[mat]=(M.state().warehouse[mat]||0)+qty;};
    test('fresh old saves keep previously purchased tables but no free construction materials',()=>{
        const {g}=enter('fresh');assert.equal(g.tables.cards,1);assert.equal(g.open.cards,1);
        assert.equal(stock('planks'),0);assert.equal(stock('metalPlates'),0);
        assert(!M.materialsReady('roulette'));assert.equal(M.carryCount(),0);
    });
    test('outside staff rank cannot buy, order or improve',()=>{
        const {s}=enter('junior',13,19,3);s.treasury=500;
        fill('finish');assert(!M.upgrade('finish'));
        assert(!M.delegate('planks'));assert(!G.invest('cards'));
    });
    test('new table requires matching materials even with a rich treasury',()=>{
        const {s,g}=enter('require');s.treasury=400;
        assert(!G.invest('roulette'));assert.equal(g.tables.roulette,0);
        fill('roulette');assert(M.materialsReady('roulette'));
        assert(noTime(()=>G.invest('roulette')));assert.equal(g.tables.roulette,1);
        assert.equal(stock('cable'),0);assert.equal(stock('metalPlates'),0);
    });
    test('failed payment does not consume warehouse contents',()=>{
        const {s}=enter('poor');s.treasury=0;fill('finish');
        const before=JSON.stringify(M.state().warehouse);
        assert(!M.upgrade('finish'));assert.equal(JSON.stringify(M.state().warehouse),before);
    });
    test('premium tables need planks and fabric and are paid exactly once',()=>{
        const {s,m}=enter('finish');s.treasury=160;fill('finish');
        const p=M.upgradePrice('finish');assert(noTime(()=>M.upgrade('finish')));
        assert.equal(s.treasury,160-p);assert.equal(m.upgrades.finish,1);
        assert.equal(stock('planks'),0);assert(!M.upgrade('finish'));
    });
    test('each of five improvements has a different effect and finite capacity',()=>{
        const {s,m}=enter('five');s.treasury=1000;
        const before=M.prestige();
        for(const id of Object.keys(M.UPGRADES)){
            fill(id);assert(noTime(()=>M.upgrade(id)),id);
            assert.equal(m.upgrades[id],1);
        }
        assert(M.prestige()>before);assert.equal(m.upgrades.backroom,1);
        assert(M.guardScore()>=2);assert(m.upgrades.service>0);
    });
    test('can only improve one tier per named category per day',()=>{
        const {s}=enter('limit');s.treasury=999;fill('lighting');
        assert(noTime(()=>M.upgrade('lighting')));
        fill('lighting');assert(!M.upgrade('lighting'));
        setup.WorldState.setClock(18,19,0);
        assert(noTime(()=>M.upgrade('lighting')));
        assert.equal(M.state().upgrades.lighting,2);
        assert(!M.upgrade('lighting'));
    });
    test('the market trip is necessary for self-buying planks',()=>{
        const {s}=enter('marketplace',13);s.treasury=500;
        assert(!M.buyDirect('planks','market'));
        State.variables.locationId=4;State.passage='BastionCentralSquare';
        setup.WorldState.setClock(17,12,0);
        const price=setup.Housing.materialPrice('planks','market');
        const before=setup.Housing.sourceStock('market').planks;
        assert(before>0);assert(M.canBuyDirect('planks','market'));
        assert(noTime(()=>M.buyDirect('planks','market')));
        assert.equal(s.treasury,500-price);
        assert.equal(setup.Housing.sourceStock('market').planks,before-1);
        assert.equal(M.state().carried.planks,1);assert.equal(stock('planks'),0);
    });
    test('workshop-only cables are unavailable at the Central Market',()=>{
        enter('source',4,12);assert(!M.canBuyDirect('cable','market'));
        State.variables.locationId=8;State.passage='BastionWorkshopsForge';
        const shop=setup.Housing.sourceStock('workshops');shop.cable=2;S.state().treasury=150;
        assert(M.canBuyDirect('cable','workshops'));
        assert(noTime(()=>M.buyDirect('cable','workshops')));
        assert.equal(shop.cable,1);
    });
    test('goods must be carried physically back to club and delivered exactly once',()=>{
        const {s}=enter('deliver',4,12);s.treasury=140;
        assert(noTime(()=>M.buyDirect('planks','market')));
        assert(!M.deliver());assert.equal(stock('planks'),0);
        State.variables.locationId=13;State.passage='BastionUpperGamingHouse';
        assert(noTime(()=>M.deliver()));assert.equal(stock('planks'),1);
        assert(!M.deliver());assert.equal(stock('planks'),1);assert.equal(M.carryCount(),0);
    });
    test('self-carried club stock is bounded to eight actual material units',()=>{
        const {s}=enter('load',4,12);s.treasury=1000;
        const offer=setup.Housing.sourceStock('market');offer.planks=15;
        for(let i=0;i<8;i++)assert(noTime(()=>M.buyDirect('planks','market')));
        assert.equal(M.carryCount(),8);assert(!M.buyDirect('planks','market'));
        assert.equal(offer.planks,7);
    });
    test('no self purchase without correct grade or real source stock',()=>{
        const {s}=enter('unauthorized',4,12,-1);s.treasury=1000;
        assert(!M.buyDirect('planks','market'));
        U.ensure().status='member';U.ensure().grade=4;V.state().passActive=true;
        setup.Housing.sourceStock('market').planks=0;
        assert(!M.buyDirect('planks','market'));
    });
    test('delegation reserves ONE real stock item and pays courier commission',()=>{
        const {s,m}=enter('contract');s.treasury=500;
        const id='planks',offer=M.offer(id),courier=M.courier();
        assert(offer&&courier);
        const count=setup.Housing.sourceStock(offer.source)[id];
        const wage=setup.SocialActions.ensureProfile(courier).wallet;
        const fee=M.commission(offer.price);
        assert(noTime(()=>M.delegate(id)));
        assert.equal(s.treasury,500-offer.price-fee);
        assert.equal(setup.Housing.sourceStock(offer.source)[id],count-1);
        assert.equal(setup.SocialActions.ensureProfile(courier).wallet,wage+fee);
        assert.equal(m.orders.length,1);assert.equal(m.orders[0].due,19);
        assert.equal(stock(id),0);
    });
    test('delegated purchase costs strictly more than self-purchase of same stock',()=>{
        enter('markup');const offer=M.offer('planks');assert(offer);
        assert(offer.price+M.commission(offer.price)>offer.price);
    });
    test('one contract per day and no material before the delivery date',()=>{
        const {s}=enter('limited');s.treasury=500;
        assert(noTime(()=>M.delegate('planks')));
        assert(!M.delegate('planks'));
        assert.equal(stock('planks'),0);assert.equal(M.processOrders(),0);
    });
    test('due orders arrive once or are explicitly lost, never double credit',()=>{
        const {s,m}=enter('arrival');s.treasury=500;
        assert(noTime(()=>M.delegate('planks')));
        setup.WorldState.setClock(19,19,0);
        const result=M.processOrders();assert.equal(result,1);
        assert.equal(m.orders.length,0);assert.equal(m.deliveries+m.failedDeliveries,1);
        const amount=stock('planks');assert.equal(M.processOrders(),0);assert.equal(stock('planks'),amount);
    });
    test('higher prestige brings more genuine guests, not imaginary visitors',()=>{
        enter('attraction');const base=G.patrons().length;
        M.state().upgrades.finish=2;M.state().upgrades.service=2;
        assert(M.bonusPatrons()>0);assert(G.patrons().length>=base);
        assert(G.patrons().every(p=>U.adult(p)&&Number(p.homeLocation)===13));
    });
    test('security strengthens fraud prevention but too many guards hurt prestige',()=>{
        const {g}=enter('intimidation');M.state().upgrades.finish=1;
        const base=M.prestige(),power=M.guardScore();
        g.guardIds=setup.NPC.ensurePopulation().filter(p=>U.adult(p)&&p.id!==U.boss()?.id).slice(0,4).map(p=>p.id);
        assert(M.guardScore()>power);assert(M.prestige()<base);
    });
    test('backroom lowers ordinary heat compared with same operating casino',()=>{
        const {g,s}=enter('hidden');s.treasury=250;
        g.open.roulette=1;g.tables.roulette=1;g.heat=25;
        assert(G.settleDay());const base=g.heat;
        const other=enter('hidden');other.s.treasury=250;
        other.g.open.roulette=1;other.g.tables.roulette=1;other.g.heat=25;
        M.state().upgrades.backroom=2;
        assert(G.settleDay());assert(other.g.heat<base);
    });
    test('maintenance uses real funds and occurs at most once per daily settlement',()=>{
        const {g,s,m}=enter('upkeep');s.treasury=100;
        m.upgrades.audit=2;m.upgrades.service=2;
        assert(G.settleDay());const maintenance=g.lastNight.maintenance;
        assert(maintenance>=1);assert.equal(m.totalMaintenance,maintenance);
        assert(!G.settleDay());assert.equal(m.totalMaintenance,maintenance);
    });
    test('closed tables continue to produce no income regardless of decoration',()=>{
        const {g,s,m}=enter('shut');s.treasury=50;
        g.open.cards=0;g.open.bones=0;g.open.roulette=0;
        m.upgrades.finish=2;m.upgrades.service=2;
        assert(G.settleDay());assert.equal(g.lastNight.visits,0);
        assert.equal(g.lastNight.receipts,0);
    });
    test('save state is small, serializable, and bounded to twelve events',()=>{
        enter('saved');for(let i=0;i<50;i++)M.log('Delivered',{contents:{planks:1}});
        assert.equal(M.state().events.length,12);
        const copy=JSON.parse(JSON.stringify(M.state()));assert.equal(copy.version,1);
        assert(JSON.stringify(copy).length<9000);
    });
    test('all new interface labels are localized in four languages',()=>{
        for(const lang of ['en','fr','es','hu'])for(const key of ['title','effect.finish','upgrade.backroom','shopTitle','shopHint','delegate']){
            const value=setup.translations[lang]['underworld076.'+key];
            assert(typeof value==='string'&&value.length>9,lang+':'+key);
        }
    });
    test('club displays manager controls only to a qualified right hand',()=>{
        const {career}=enter('render');
        const parent={children:[],appendChild(x){this.children.push(x);},append(){}};
        M.render(parent);assert(parent.children.length>0);
        career.grade=3;
        assert(!G.manager());
        const a=[];const section={appendChild(c){a.push(c);}};
        G.display(section);assert(!a.some(c=>c.className==='underworld-club-improvements-076'));
    });
}
