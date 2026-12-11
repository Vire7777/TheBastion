/* v079: bounded underground pit management with real people/materials/money. */
export function registerUnderworldInsectPitManagement079Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    const M=setup.UnderworldPitManagement, I=setup.UnderworldInsectPit;
    const U=setup.UnderworldCareer, S=setup.UnderworldSociety;
    const H=setup.Housing, W=setup.InsectWorks;
    let order=28800;
    const test=(name,fn)=>testAt(order++,"v079 pit operations: "+name,fn);
    const reset=(tag,day=2,hour=19)=>{
        resetExpeditionWorld({day,hour,minute:0,locationId:5,money:100,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,
            infirmaryStage:'finished',bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'pit079:'+tag,counters:{},persistent:{}}});
        State.passage='BastionInsectFightPit';U.boss();S.staff();
        S.state().treasury=120;
        return M.state();
    };
    const noTime=fn=>{
        const old=setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
        try{return fn();}finally{setup.GameTime.advance=old;}
    };
    const withOpen=fn=>{
        const prior=I.closed;
        I.closed=()=>M.closed();
        try{return fn();}finally{I.closed=prior;}
    };
    const assigned=tag=>withOpen(()=>{
        const st=reset(tag);
        U.ensure().status='member';U.ensure().grade=2;
        st.assigned=true;
        setup.NPC.updateAllLocations();
        return st;
    });
    test('the position belongs to intermediate mafia grades, not outsiders or deputy',()=>{
        reset('roles');
        assert(!M.role());
        const c=U.ensure();c.status='member';c.grade=1;assert(!M.role());
        c.grade=2;assert(M.role());c.grade=3;assert(M.role());
        c.grade=4;assert(!M.role());c.status='leader';c.grade=5;assert(!M.role());
    });
    test('a real bookmaker must be present and a social test passed before appointment',()=>withOpen(()=>{
        const st=reset('recruit');U.ensure().status='member';U.ensure().grade=2;
        assert(!M.requestPost());
        setup.NPC.updateAllLocations();
        const old=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:true});
        try{assert(noTime(()=>M.requestPost()));}finally{setup.InteractionResolution.resolve=old;}
        assert(st.assigned);assert(!M.requestPost());
    }));
    test('only valid positions can run improvements, even if assigned in a previous save',()=>{
        const st=assigned('grade');st.warehouse.planks=15;st.warehouse.nails=20;
        U.ensure().grade=4;
        assert(!M.canImprove('benches'));assert(!M.improve('benches'));
    });
    test('materials must exist in the pit storeroom, and construction spends them and real tokens',()=>withOpen(()=>{
        const st=assigned('build');
        assert(!M.improve('benches'));
        st.warehouse.planks=2;st.warehouse.nails=3;
        const before=S.state().treasury;
        assert(noTime(()=>M.improve('benches')));
        assert.equal(st.levels.benches,1);
        assert.equal(st.warehouse.planks,0);
        assert.equal(st.warehouse.nails,0);
        assert.equal(S.state().treasury,before-8);
        assert(!M.improve('benches'));
    }));
    test('a manager buys stock at a real market using the mafia treasury, not player tokens',()=>{
        const st=assigned('purchase');
        setup.WorldState.setClock(2,10,0);setup.WorldState.setLocationId(4);State.passage='BastionCentralSquare';
        const stock=H.sourceStock('market');stock.planks=3;
        const cost=H.materialPrice('planks','market');
        const before=S.state().treasury,cash=setup.Economy.tokens();
        assert(noTime(()=>M.purchase('planks','market')));
        assert.equal(stock.planks,2);
        assert.equal(st.carried.planks,1);
        assert.equal(S.state().treasury,before-cost);
        assert.equal(setup.Economy.tokens(),cash);
        assert(!M.purchase('wire','workshops'));
    });
    test('a purchase must be transported to the pit before becoming building stock',()=>withOpen(()=>{
        const st=assigned('deliver');st.carried.planks=2;
        assert.equal(st.warehouse.planks||0,0);
        assert(noTime(()=>M.deliver()));
        assert.equal(st.warehouse.planks,2);
        assert.equal(M.capacity(),0);
        assert(!M.deliver());
    }));
    test('delegated buying reserves a real shop item and pays a real NPC courier',()=>withOpen(()=>{
        const st=assigned('courier'),courier=M.courier();
        assert(courier);
        const offer=M.source('planks');assert(offer);
        const stock=H.sourceStock(offer.source),first=stock.planks;
        const cash=S.state().treasury,oldWallet=setup.SocialActions.ensureProfile(courier).wallet;
        assert(noTime(()=>M.delegate('planks')));
        assert.equal(stock.planks,first-1);
        assert(st.orders.length===1);
        assert.equal(st.orders[0].eta,4);
        assert(S.state().treasury<cash);
        assert(setup.SocialActions.ensureProfile(courier).wallet>oldWallet);
        assert(!M.delegate('planks'));
    }));
    test('courier deposits reserved goods two days later, never on repeated updates',()=>withOpen(()=>{
        const st=assigned('arrival');assert(noTime(()=>M.delegate('planks')));
        setup.WorldState.setClock(4,19,0);
        M.settleOrders();const first=st.warehouse.planks;
        M.settleOrders();assert.equal(st.warehouse.planks,first);
        assert.equal(st.orders.length,0);
    }));
    test('a paid keeper is an existing insect worker and earns real session wages',()=>withOpen(()=>{
        const st=assigned('caretaker'),person=M.candidate('caretaker');
        assert(person&&person.occupation==='insectKeeper');
        const before=setup.SocialActions.ensureProfile(person).wallet;
        assert(noTime(()=>M.hire('caretaker')));
        assert.equal(st.caretakerId,person.id);
        assert.equal(setup.SocialActions.ensureProfile(person).wallet,before+4);
        const purse=S.state().treasury;
        M.wages(5);M.wages(5);
        assert.equal(S.state().treasury,purse-2);
        assert.equal(setup.SocialActions.ensureProfile(person).wallet,before+6);
    }));
    test('unpaid staff quits after repeated sessions instead of receiving invented money',()=>withOpen(()=>{
        const st=assigned('unpaid'),person=M.candidate('caretaker');assert(person);
        assert(noTime(()=>M.hire('caretaker')));
        S.state().treasury=0;
        for(const session of [5,8,11])M.wages(session);
        assert.equal(st.caretakerId,null);
        assert.equal(person.state.pitUnpaid079,3);
    }));
    test('one session is settled only once even if NPC schedules refresh many times',()=>withOpen(()=>{
        const st=assigned('once');const before=st.lastOperationSession;
        setup.NPC.updateAllLocations();
        assert.equal(st.lastOperationSession,2);
        const beforeHeat=st.heat,beforeWages=st.wages;
        setup.NPC.updateAllLocations();
        assert.equal(st.heat,beforeHeat);assert.equal(st.wages,beforeWages);
        assert.equal(before,2);
    }));
    test('spectator expansion only uses existing adults with real wallets',()=>withOpen(()=>{
        const st=assigned('crowd');st.levels.benches=2;st.policy='spectacle';
        const n=setup.NPC.ensurePopulation().length;
        M.spectators(M.manager()).forEach(p=>assert(Number(p.age)>=18));
        I.state().lastCrowdSession=0;st.lastExtraBetsSession=0;
        setup.NPC.updateAllLocations();
        assert.equal(setup.NPC.ensurePopulation().length,n);
        assert(st.extraWagers>=0);
    }));
    test('new bookmaker management still lets players bet only once per original bout',()=>withOpen(()=>{
        const st=assigned('single-bout');st.levels.benches=1;
        const pit=W.ensure();pit.pit.discovered=true;pit.pit.entranceInspected=true;
        assert(W.ensureBout());
        assert(noTime(()=>W.placeBet('left',1))!==undefined);
        assert.equal(W.ensure().pit.bouts,1);
        assert(!W.placeBet('left',1));
    }));
    test('rigging is a one-off payment from mafia cash to a real keeper and changes actual bout',()=>withOpen(()=>{
        const st=assigned('fix');const previous=S.state().treasury;
        const fighter=W.ensureBout();assert(fighter);
        const keeper=M.active('caretaker')||W.insectKeepers().find(p=>U.adult(p));assert(keeper);
        const old=setup.SocialActions.ensureProfile(keeper).wallet;
        assert(noTime(()=>M.rig('right')));
        assert.equal(fighter.riggedSide,'right');assert.equal(fighter.rigged,true);
        assert.equal(st.lastRigSession,2);
        assert.equal(S.state().treasury,previous-5);
        assert.equal(setup.SocialActions.ensureProfile(keeper).wallet,old+5);
        assert(!M.rig('left'));
    }));
    test('brawl results can affect a real adult and are recorded without invented witnesses',()=>{
        const st=assigned('incident');st.pending={kind:'brawl',session:2,personId:M.manager().id,handled:false};
        const original=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:true});
        try{assert(noTime(()=>M.decide('appease')));}finally{setup.InteractionResolution.resolve=original;}
        assert(st.pending.handled);
        assert(!M.decide('appease'));
    });
    test('compensation transfers 4 real tokens and is blocked when the treasury is insolvent',()=>{
        const st=assigned('compensate'),p=M.manager();
        st.pending={kind:'brawl',session:2,personId:p.id,handled:false};
        S.state().treasury=1;
        assert(!M.decide('compensate'));
        S.state().treasury=10;
        const before=setup.SocialActions.ensureProfile(p).wallet;
        assert(noTime(()=>M.decide('compensate')));
        assert.equal(S.state().treasury,6);
        assert.equal(setup.SocialActions.ensureProfile(p).wallet,before+4);
    });
    test('a guard raid confiscates available funds and closes the actual pit',()=>withOpen(()=>{
        const st=assigned('raid'),g=setup.GamingManagement.state();
        st.heat=100;g.councilTension=100;
        let raided=false;
        for(let current=2;current<=28;current++){
            setup.WorldState.setClock(current,19,0);
            if(M.raid()){raided=true;break;}
        }
        assert(raided);assert(st.closureUntil>=U.day());
        assert(M.closed());assert(!W.pitOpen());
        assert.equal(W.placeBet('left',1),false);
        assert(st.closures>0 && st.totalFines>0);
    }));
    test('pit closure does not overwrite the serial-killer closure logic',()=>{
        reset('closure-gate');
        const st=M.state();st.closureUntil=6;
        assert(M.closed());assert(!W.pitOpen());
        st.closureUntil=0;
        assert(!M.closed());
    });
    test('ordinary visitors cannot manipulate wages, policy, construction or rigging',()=>{
        reset('outsider');S.state().treasury=1000;
        M.state().warehouse={planks:100,nails:100};
        assert(!M.hire('caretaker'));assert(!M.improve('benches'));
        assert(!M.setPolicy('spectacle'));assert(!M.rig('right'));
    });
    test('saved histories and delivery queues remain bounded after many actions',()=>{
        const st=assigned('limits');
        for(let j=0;j<35;j++)M.event('test',[M.manager()],{count:j},false);
        assert(st.history.length<=14);
        assert(st.orders.length<=8);
    });
    test('new language keys exist in all four game localizations',()=>{
        reset('translations');
        for(const code of ['en','fr','es','hu']){
            const words=setup.translations[code];
            for(const key of ['insect079.title','insect079.request','insect079.upgrade.cages',
                'insect079.raidClosed','insect079.action.appease','insect079.shopTitle'])assert(words[key],`${code} ${key}`);
        }
    });
}
