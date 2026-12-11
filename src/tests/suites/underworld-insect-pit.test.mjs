/* v078: the original clandestine insect arena belongs to the same underworld,
 * with a named subordinate bookmaker and real wallets / bounded accounts. */
export function registerUnderworldInsectPit078Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    const I = setup.UnderworldInsectPit;
    const S = setup.UnderworldSociety;
    const U = setup.UnderworldCareer;
    const W = setup.InsectWorks;
    let order = 28700;
    const test = (label, fn) => testAt(order++, "v078 mafia insect pit: " + label, fn);
    const reset = (tag, day=2, hour=19) => {
        resetExpeditionWorld({ day, hour, minute:0, locationId:5, money:80,
            bastionMapSeen:true, infirmaryAssessmentComplete:true,
            infirmaryStage:'finished', bastionStatus:'resident', tasks:[],
            employment:'none', rngState:{ version:1,seed:'pit078:'+tag,counters:{},persistent:{} } });
        State.passage='BastionInsectFightPit';
        U.boss(); S.staff();
        return { state:I.state(), gang:S.state() };
    };
    const noTime = fn => {
        const previous = setup.GameTime.advance;
        setup.GameTime.advance = () => ({ interrupted:false,elapsedMinutes:15 });
        try { return fn(); } finally { setup.GameTime.advance=previous; }
    };
    // Dedicated bookmaker scenarios are exercised when the independent
    // serial-killer story has not closed the arena.
    const withOpenPit = fn => {
        const previous=I.closed;I.closed=()=>false;
        try {return fn();} finally {I.closed=previous;}
    };
    test('pit manager is a persistent real adult below boss and deputy', () => {
        reset('manager');
        const manager=I.manager(), deputy=S.state().deputyId;
        assert(manager&&U.adult(manager));
        assert.notEqual(manager.id,U.boss()?.id);
        assert.notEqual(manager.id,deputy);
        assert(S.staff().some(p=>p.id===manager.id));
        assert.equal(I.manager().id,manager.id);
    });
    test('rendering the pit does not summon a mafioso', () => {
        reset('nospawn');
        const manager=I.manager();
        assert(!I.present());
        assert(!manager.state?.insectPitShift078);
        W.renderPitPanel({appendChild(){}});
        assert(!I.present());
    });
    test('real scheduling puts bookmaker at the pit on match evenings', () => withOpenPit(() => {
        reset('shift');
        setup.NPC.updateAllLocations();
        const manager=I.manager();
        assert(I.present());
        assert.equal(manager.state.insectPitShift078,2);
        assert.equal(manager.state.currentLocation,5);
        assert.equal(manager.state.currentVenue,'insectPit');
    }));
    test('visitors to the fight pit are never teleported outside a session', () => {
        reset('offnight',3,19);
        setup.NPC.updateAllLocations();
        assert(!I.present());
        assert(!I.session());
    });
    test('player stakes flow into the shared gang treasury', () => {
        const { gang,state }=reset('stake');
        gang.treasury=40;
        assert(I.acceptStake(5));
        assert.equal(gang.treasury,45);
        assert.equal(state.grossStakes,5);
        I.refundStake(5);
        assert.equal(gang.treasury,40);
    });
    test('real prize payments debit the gang before paying the player', () => {
        const { gang }=reset('pay');
        gang.treasury=40;
        const before=setup.Economy.tokens();
        const paid=I.payPayout(11);
        assert.equal(paid.paid,11);
        assert.equal(paid.owed,0);
        assert.equal(gang.treasury,29);
        assert.equal(setup.Economy.tokens(),before+11);
    });
    test('an insolvent bookie owes money instead of minting tokens', () => {
        const { gang,state }=reset('insolvent');
        gang.treasury=0;
        const manager=I.manager(), boss=U.boss();
        setup.SocialActions.ensureProfile(manager).wallet=0;
        setup.SocialActions.ensureProfile(boss).wallet=0;
        const before=setup.Economy.tokens();
        const paid=I.payPayout(9);
        assert.equal(paid.paid,0);
        assert.equal(paid.owed,9);
        assert.equal(state.unpaid,9);
        assert.equal(setup.Economy.tokens(),before);
    });
    test('unpaid player prizes are collected from real funds later', () => withOpenPit(() => {
        const { gang,state }=reset('arrears');
        setup.NPC.updateAllLocations();
        state.unpaid=7;gang.treasury=10;
        const before=setup.Economy.tokens();
        assert(noTime(()=>I.claimArrears()));
        assert.equal(gang.treasury,3);
        assert.equal(state.unpaid,0);
        assert.equal(setup.Economy.tokens(),before+7);
    }));
    test('the manager earns an accounted commission only from positive net', () => {
        const { gang,state }=reset('cut');
        gang.treasury=20;
        const manager=I.manager();
        const cash=setup.SocialActions.ensureProfile(manager).wallet;
        I.finishBet(8,{paid:0,owed:0});
        assert.equal(gang.treasury,18);
        assert.equal(state.managerCuts,2);
        assert.equal(setup.SocialActions.ensureProfile(manager).wallet,cash+2);
        I.finishBet(8,{paid:0,owed:3});
        assert.equal(state.managerCuts,2);
    });
    test('existing fight-betting clock still allows a single bout per session', () => withOpenPit(() => {
        reset('bout');
        const s=W.ensure();s.pit.discovered=true;s.pit.entranceInspected=true;
        setup.NPC.updateAllLocations();
        const bout=W.ensureBout();
        assert(bout);
        assert(noTime(()=>W.placeBet('left',1))!==undefined);
        assert.equal(W.ensure().pit.bouts,1);
        assert.equal(W.ensureBout(),null);
        assert.equal(W.placeBet('left',1),false);
    }));
    test('background patrons pay their stakes from real personal wallets only once', () => {
        const { state,gang }=reset('crowd');
        setup.NPC.updateAllLocations();
        const first=state.npcWagers, funds=gang.treasury;
        setup.NPC.updateAllLocations();
        assert.equal(state.npcWagers,first);
        assert.equal(gang.treasury,funds);
    });
    test('ordinary visitors cannot audit the mafia bookmaker accounts', () => {
        reset('audit-outside');
        setup.NPC.updateAllLocations();
        assert.equal(I.audit(),false);
    });
    test('higher-ranking mafioso can audit a real subordinate once per bout', () => withOpenPit(() => {
        const {state}=reset('audit-high');
        const career=U.ensure();career.status='member';career.grade=3;
        setup.NPC.updateAllLocations();
        const previous=setup.InteractionResolution.resolve;
        try {
            setup.InteractionResolution.resolve=()=>({success:true});
            assert(noTime(()=>I.audit()));
        } finally {setup.InteractionResolution.resolve=previous;}
        assert.equal(state.lastAuditSession,2);
        assert(!I.audit());
    }));
    test('world scheduling never opens a serial-killer body scene as a side effect', () => {
        reset('serial-side-effects');
        const prior=setup.SerialKiller.openInsectArenaDirect;
        let opened=0;
        try {
            setup.SerialKiller.openInsectArenaDirect=()=>{opened++;return true;};
            setup.NPC.updateAllLocations();
        } finally {setup.SerialKiller.openInsectArenaDirect=prior;}
        assert.equal(opened,0);
    });
    test('manager transfers are bounded in saved records and never create NPCs', () => {
        const {state}=reset('history');
        const count=setup.NPC.ensurePopulation().length;
        for(let j=0;j<30;j++) I.log('test',j,I.manager());
        assert(state.records.length<=16);
        assert.equal(setup.NPC.ensurePopulation().length,count);
    });
}
