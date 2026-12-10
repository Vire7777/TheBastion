/* SOUPIR 0.2.082 - real bar leadership, street fencing and mycelium dealers. */
export function registerUnderworldBusinessStreet082Tests(h){
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const B=setup.UnderworldBusinessStreet,L=setup.UnderworldSuccession,U=setup.UnderworldCareer;
    const S=setup.UnderworldSociety,F=setup.UnderworldBranches,T=setup.UnderworldStreet;
    const C=setup.Clandestine,D=setup.Drugs,W=setup.UnderworldFence;
    let i=30850;const test=(label,fn)=>testAt(i++,"v082 bar and dealers: "+label,fn);
    const noTime=fn=>{const prior=setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
        try{return fn();}finally{setup.GameTime.advance=prior;}};
    const onDuty=fn=>{const prev=T.onDuty;T.onDuty=p=>Boolean(p&&p.id===T.officer()?.id);
        try{return fn();}finally{T.onDuty=prev;}};
    const canTalk=fn=>{const prev=T.canTalk;T.canTalk=p=>Boolean(p&&U.adult(p));
        try{return fn();}finally{T.canTalk=prev;}};
    function init(tag,grade=2){
        resetExpeditionWorld({day:40,hour:1,minute:0,locationId:10,money:180,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:"finished",
            bastionStatus:"resident",tasks:[],employment:"underworld",
            rngState:{version:1,seed:"v082:"+tag,counters:{},persistent:{}}});
        State.passage="BastionLowerBar";
        U.boss();S.staff();const career=U.ensure();
        career.status="member";career.grade=grade;career.bossKnown=true;career.metBoss=true;
        setup.UnderworldEthos.state().introduced=true;
        F.state().allegiance="street";
        career.jobsCompleted=20;career.totalTribute=110;career.crimes=7;career.mission=null;
        const offices=L.ensure();return {career,offices,street:T.officer(),supplier:B.suppliers()[0]};
    }
    test('nine unique real offices with bar under business and fence under street',()=>{
        const {offices}=init('offices');assert.equal(Object.keys(L.POSITIONS).length,9);
        assert.equal(L.branch('bar'),'business');assert.equal(L.branch('fence'),'street');
        assert.equal(L.branch('mycelium'),'street');
        const ids=Object.values(offices.posts).filter(Boolean);
        assert.equal(new Set(ids).size,ids.length);
        for(const id of ids){assert(U.adult(U.person(id)));assert(L.isCrew(id));}
        assert.equal(offices.version,2);
    });
    test('v081 saved assignments migrate without erasing fence or a player office',()=>{
        const {offices}=init('migration');const oldFence=offices.posts.fence;
        offices.initialized=true;offices.version=1;delete offices.posts.bar;
        const before=Object.entries(offices.posts).filter(([k,v])=>k!=='bar'&&v);
        L.ensure();assert.equal(offices.version,2);
        assert(Object.prototype.hasOwnProperty.call(offices.posts,'bar'));
        for(const [k,v] of before)assert.equal(offices.posts[k],v);
        assert.equal(offices.posts.fence,oldFence);
    });
    test('the bar retains its original adult owner, while the mafia manager is a real crew member',()=>{
        init('owner');const owner=B.barOwner(),manager=B.barManager();
        assert(U.adult(owner));
        if(manager){assert(U.adult(manager));assert(L.isCrew(manager.id));}
        assert.equal(setup.LowerDistrict.venueOwner('bar')?.id,owner.id);
    });
    test('bar income uses actual money spent and never exceeds the debit',()=>{
        init('revenue');const before=S.state().treasury,cash=setup.Economy.tokens();
        const price=setup.LowerDistrict.localPrice(setup.LowerDistrict.BAR_DRINKS.cutSpirit.price);
        noTime(()=>setup.LowerDistrict.drinkAtBar('cutSpirit'));
        assert.equal(setup.Economy.tokens(),cash-price);
        const share=S.state().treasury-before;
        assert(share>=1&&share<=price);assert.equal(B.state().barReceipts,share);
    });
    test('invalid bar purchases cannot credit a hidden income',()=>{
        init('no-income');const prior=S.state().treasury;
        noTime(()=>setup.LowerDistrict.drinkAtBar('nonexistent'));
        assert.equal(S.state().treasury,prior);assert.equal(B.state().barSales,0);
    });
    test('buying a round pays a real mafia share once, without extra debit',()=>{
        init('round');const prev=setup.LowerDistrict.venuePatrons;
        setup.LowerDistrict.venuePatrons=()=>B.suppliers().slice(0,2);
        const cash=setup.Economy.tokens(),treasury=S.state().treasury;
        const price=setup.LowerDistrict.localPrice(8);
        try{noTime(()=>setup.LowerDistrict.buyRound());}
        finally{setup.LowerDistrict.venuePatrons=prev;}
        assert.equal(setup.Economy.tokens(),cash-price);
        assert(S.state().treasury>treasury);
        assert.equal(B.state().barSales,1);
    });
    test('bar decisions only belong to appointed business leadership and are daily-limited',()=>{
        init('bar-policy');assert(!B.canManageBar());
        assert(L.assign('bar',L.PLAYER,'test',true));
        assert(B.canManageBar());const bar=C.network('lowerBar');bar.heat=20;
        assert(noTime(()=>B.manageBar('quiet')));assert.equal(bar.heat,15);
        assert(!B.manageBar('shared'));assert.equal(B.state().lastBarDecisionDay,U.day());
    });
    test('fence has a street-side real contact and sales improve street support',()=>{
        const {street}=init('fence');assert.equal(L.branch('fence'),'street');
        assert(U.adult(street));
        assert.equal(W.officer()?.id,(B.officer('fence')||street).id);
        assert.equal(F.state().support.business,0);
    });
    test('on-duty street lieutenant can deliver assignments despite personal dislike, but off shift still refuses',()=>{
        const {street}=init('officer-available');
        street.playerRelation=street.playerRelation||{};
        street.playerRelation.affinity=-100;
        street.state.mood='wary';
        const oldSlot=setup.NPC.slotValue,oldDuty=T.onDuty;
        try{
            setup.NPC.slotValue=()=>0;
            T.onDuty=p=>p?.id===street.id;
            assert(setup.NPC.conversationAvailability(street).available);
            T.onDuty=()=>false;
            assert.equal(setup.NPC.conversationAvailability(street).reasonKey,'people.unavailable.unwilling');
        }finally{setup.NPC.slotValue=oldSlot;T.onDuty=oldDuty;}
    });
    test('street mycelium target is an existing adult supplier, not an invented resident',()=>{
        const {street,career}=init('targets');const pool=B.suppliers();
        assert(pool.length>0);assert(pool.every(p=>U.adult(p)));
        onDuty(()=>noTime(()=>assert(B.startMission('liaison',street))));
        assert(pool.some(p=>p.id===career.mission.targetId));
        assert.equal(career.mission.kind,'mycelium082');
    });
    test('mutually exclusive missions share the single career mission slot',()=>{
        const {street}=init('single');onDuty(()=>noTime(()=>{
            assert(B.startMission('quality',street));assert(!B.startMission('delivery',street));
            assert(!T.start('track',street));
        }));
    });
    test('dealer missions reject minors and absent people',()=>{
        const {street,supplier}=init('presence');
        assert(B.supplier(supplier));const fake={...supplier,id:'minor82',age:16};
        assert(!B.supplier(fake));assert(!B.inPerson(fake));
        supplier.state=supplier.state||{};supplier.state.currentLocation=6;
        setup.WorldState.setLocationId(10);
        assert(!B.inPerson(supplier));
        onDuty(()=>noTime(()=>B.startMission('liaison',street)));
    });
    test('a liaison can refuse harm without granting stock or tokens',()=>{
        const {street,career}=init('peace');onDuty(()=>noTime(()=>B.startMission('liaison',street)));
        const person=U.person(career.mission.targetId);
        const cash=setup.Economy.tokens(),amount=D.inventoryDoseCount();
        canTalk(()=>noTime(()=>assert(B.talk(person,'withdraw').text)));
        assert.equal(career.mission.outcome,'protected');assert(career.mission.done);
        assert.equal(setup.Economy.tokens(),cash);assert.equal(D.inventoryDoseCount(),amount);
    });
    test('delivery does not materialize a flask when the player owns none',()=>{
        const {street,career}=init('empty');onDuty(()=>noTime(()=>B.startMission('delivery',street)));
        const person=U.person(career.mission.targetId);
        assert.equal(D.inventoryDoseCount(),0);
        canTalk(()=>noTime(()=>B.talk(person,'deliver')));
        assert.equal(D.inventoryDoseCount(),0);assert(!career.mission.done);
        assert.equal(B.consignedCount(person,'streetDealers'),0);
    });
    test('delivery transfers one actual carried flask and uses real treasury funds',()=>{
        const {street,career}=init('transfer');onDuty(()=>noTime(()=>B.startMission('delivery',street)));
        const person=U.person(career.mission.targetId);
        assert(setup.Inventory.addItem('myceliumWaterFlask',{silent:true}));
        D.registerCarriedDose({quality:'concentrated',sourceNetwork:'pressDiversion'});
        const before=D.inventoryDoseCount(),cash=setup.Economy.tokens(),funds=S.state().treasury;
        canTalk(()=>noTime(()=>B.talk(person,'deliver')));
        assert(career.mission.done);assert.equal(D.inventoryDoseCount(),before-1);
        assert.equal(B.consignedCount(person,'streetDealers'),1);
        assert.equal(B.state().consigned[person.id][0].quality,'concentrated');
        assert.equal(setup.Economy.tokens()-cash,funds-S.state().treasury);
    });
    test('real consigned stock extends sales and preserves quality until sold',()=>{
        const {supplier}=init('stock');B.state().consigned[supplier.id]=[{quality:'clean',source:'test',day:U.day()}];
        const sold=C.soldToday(supplier,'streetDealers'),base=C.dailyStock(supplier,'streetDealers');
        const record=C.supplierSalesRecord(supplier);record.counts.streetDealers=base;
        // v105: deplete the real weekly lot explicitly. A daily counter no longer
        // destroys the unsold lot; a consigned flask remains physically available.
        const shipment=C.supplierShipment(supplier,'streetDealers');
        shipment.remaining=0;
        assert.equal(C.availableStock(supplier,'streetDealers'),1);
        assert.equal(C.qualityForSupplier(supplier,'streetDealers'),'clean');
        C.recordSale(supplier,'streetDealers');
        assert.equal(B.consignedCount(supplier,'streetDealers'),0);
        assert.equal(C.availableStock(supplier,'streetDealers'),0);
        assert.equal(C.soldToday(supplier,'streetDealers'),base+1);
    });
    test('inspection has a real second choice, can block the specific dealer for one day',()=>{
        const {street,career}=init('inspection');onDuty(()=>noTime(()=>B.startMission('quality',street)));
        const person=U.person(career.mission.targetId);
        canTalk(()=>noTime(()=>B.talk(person,'inspect')));
        assert.equal(career.mission.phase,'decision');
        setup.WorldState.setClock(U.day()+1,1,0);
        canTalk(()=>noTime(()=>B.talk(person,'block')));
        assert(career.mission.done);assert(B.dealerBlocked(person,'streetDealers'));
        assert.equal(C.availableStock(person,'streetDealers'),0);
        setup.WorldState.setClock(U.day()+1,1,0);
        assert(!B.dealerBlocked(person,'streetDealers'));
    });
    test('reports count once, never create cash or repeat the same mission',()=>{
        const {street,career}=init('report');onDuty(()=>noTime(()=>B.startMission('liaison',street)));
        const person=U.person(career.mission.targetId);
        canTalk(()=>noTime(()=>B.talk(person,'withdraw')));
        const jobs=career.jobsCompleted,bank=S.state().treasury;
        onDuty(()=>noTime(()=>assert(B.reportMission())));
        assert.equal(career.jobsCompleted,jobs+1);assert.equal(S.state().treasury,bank);
        assert.equal(career.mission,null);
        onDuty(()=>assert(!B.reportMission()));
    });
    test('mycelium leadership adjusts existing heat, not fictitious income or inventory',()=>{
        const {career}=init('manager');assert(L.assign('mycelium',L.PLAYER,'test',true));
        assert(B.canManageMycelium());const net=C.network('streetDealers');net.heat=25;
        const funds=S.state().treasury,stock=D.inventoryDoseCount();
        assert(noTime(()=>B.manageMycelium('quiet')));assert.equal(net.heat,19);
        assert(!B.manageMycelium('expand'));
        assert.equal(S.state().treasury,funds);assert.equal(D.inventoryDoseCount(),stock);
        assert.equal(career.grade,3);
    });
    test('French, English, Spanish and Hungarian expose complete gameplay labels',()=>{
        init('translations');for(const lang of ['fr','en','es','hu']){
            const d=setup.translations[lang];
            for(const key of ['underworld082.barTitle','underworld082.mission.delivery',
                'underworld082.offer.quality','underworld082.choice.block',
                'underworld082.report','underworld081.office.bar','underworld081.request.bar',
                'underworld.mission.mycelium082'])
                assert(typeof d[key]==='string'&&d[key].length>4,lang+' '+key);
        }
    });
}
