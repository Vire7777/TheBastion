/* v077: real employees, households, fraud, violence, debt and guard closure. */
export function registerUnderworldGaming077Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const Q=setup.GamingSociety,G=setup.GamingManagement,M=setup.GamingSupplies;
    const S=setup.UnderworldSociety,U=setup.UnderworldCareer,V=setup.UnderworldVenues;
    let number=28600;
    const test=(title,fn)=>testAt(number++,"v077 club society: "+title,fn);
    const start=(tag,rank=4,day=17,hour=19)=>{
        resetExpeditionWorld({day,hour,minute:0,locationId:13,money:250,bastionMapSeen:true,
            infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',
            tasks:[],employment:'none',rngState:{version:1,seed:'v077:'+tag,counters:{},persistent:{}}});
        State.passage='BastionUpperGamingHouse';
        U.boss();S.staff();const career=U.ensure();
        if(rank>=0){career.status='member';career.grade=rank;career.metBoss=true;V.state().passActive=true;}
        setup.NPC.updateAllLocations();
        return {q:Q.state(),g:G.state(),s:S.state(),career};
    };
    const noTime=fn=>{const old=setup.GameTime.advance;setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:20});
        try{return fn();}finally{setup.GameTime.advance=old;}};
    const player=()=>setup.Economy.tokens();
    const account=p=>setup.SocialActions.ensureProfile(p);
    test('the new save record is compact and requires no second casino',()=>{
        const {q}=start('state');assert.equal(q.version,1);assert.equal(q.staff.dealer.length,0);
        assert.equal(q.orientation,'mixed');assert.equal(q.closureUntil,0);
        assert.equal(G.state().tables.cards,1);assert(Q.state().history.length<=14);
    });
    test('unauthorized members cannot recruit, embezzle or create gambling loans',()=>{
        const {s}=start('low',2);s.treasury=100;
        assert(!Q.hire('dealer'));assert(!Q.skim(5));assert(!Q.hostSpecial('tournament'));
        assert(!Q.setOrientation('popular'));assert(!Q.offerCredit(U.boss()?.id,5));
    });
    test('dealer is a real adult NPC with their own wallet and signed contract',()=>{
        const {q,s}=start('hire');s.treasury=75;const p=Q.candidate('dealer');assert(p&&U.adult(p));
        const w=account(p).wallet;
        assert(noTime(()=>Q.hire('dealer')));assert.equal(q.staff.dealer[0],p.id);
        assert.equal(s.treasury,69);assert.equal(account(p).wallet,w+6);
        assert.equal(p.state.underworldClubContract077.role,'dealer');
        assert(!Q.hire('accountant'));
    });
    test('real workers attend club shifts rather than being created by rendering',()=>{
        const {s}=start('shift');s.treasury=100;
        assert(noTime(()=>Q.hire('host')));const p=Q.active('host')[0];
        setup.NPC.updateAllLocations();assert.equal(p.state.currentLocation,13);
        assert.equal(p.state.currentVenue,'gaming');assert.equal(p.state.underworldGamingDuty077,17);
    });
    test('staff wages leave treasury once and enter the actual wallets',()=>{
        const {s,g}=start('wages');s.treasury=100;
        assert(noTime(()=>Q.hire('dealer')));const p=Q.active('dealer')[0],before=account(p).wallet;
        assert(G.settleDay());assert.equal(account(p).wallet,before+2);
        assert.equal(Q.state().lastNightWages,2);const funds=s.treasury;
        assert(!G.settleDay());assert.equal(s.treasury,funds);
    });
    test('hiring, orientation and special nights are exclusive daily actions',()=>{
        const {q,s}=start('policy');s.treasury=200;
        assert(noTime(()=>Q.setOrientation('popular')));assert.equal(q.orientation,'popular');
        assert(!Q.setOrientation('exclusive'));
        assert(noTime(()=>Q.hostSpecial('tournament')));
        assert.equal(q.special.kind,'tournament');assert(!Q.hostSpecial('community'));
    });
    test('VIP night requires actual lounge and human host',()=>{
        const {s,g}=start('vip');s.treasury=90;
        assert(!Q.hostSpecial('private'));g.lounge=1;
        assert(!Q.hostSpecial('private'));
        assert(noTime(()=>Q.hire('host')));assert(noTime(()=>Q.hostSpecial('private')));
    });
    test('repairs consume real club planks and nails and paid worker money',()=>{
        const {q,s}=start('repair');s.treasury=90;q.maintenance.cards=65;
        M.state().warehouse.planks=1;M.state().warehouse.nails=1;
        assert(noTime(()=>Q.repair('cards')));assert.equal(q.maintenance.cards,20);
        assert.equal(M.state().warehouse.planks,0);assert.equal(M.state().warehouse.nails,0);
        assert.equal(s.treasury,86);assert(!Q.repair('cards'));
    });
    test('an embezzlement transfers actual funds to the player and leaves a discrepancy',()=>{
        const {s,q}=start('skim');s.treasury=100;const before=player();
        assert(noTime(()=>Q.skim(20)));assert.equal(s.treasury,80);
        assert.equal(player(),before+20);assert.equal(q.unexplained,20);
        assert.equal(q.skimmed,20);assert(!Q.skim(5));
    });
    test('skimming is blocked by insufficient real funds and once per day',()=>{
        const {s}=start('skimpool');s.treasury=4;
        assert(!Q.skim(5));assert(!Q.skim(3));
        s.treasury=50;assert(noTime(()=>Q.skim(5)));assert(!Q.skim(20));
    });
    test('skimming remains absent from the player-visible public event ledger',()=>{
        const {s}=start('secrecy');s.treasury=50;
        assert(noTime(()=>Q.skim(5)));const last=Q.state().history.slice(-1)[0];
        assert.equal(last.kind,'Skim');assert.equal(last.ids.length,0);
    });
    test('a successful false ledger reduces but does not refund or create money',()=>{
        const {s,q}=start('false');s.treasury=60;
        assert(noTime(()=>Q.skim(20)));const before=player(),cash=s.treasury;
        const previous=setup.InteractionResolution.resolve;
        try{setup.InteractionResolution.resolve=()=>({success:true});
            assert(noTime(()=>Q.coverBooks()));
        } finally{setup.InteractionResolution.resolve=previous;}
        assert(q.unexplained<20&&q.unexplained>=0);assert.equal(player(),before);
        assert.equal(s.treasury,cash);assert(!Q.coverBooks());
    });
    test('a failed falsification increases suspicion rather than creating evidence-free innocence',()=>{
        const {s,q,g}=start('bad-false');s.treasury=60;
        assert(noTime(()=>Q.skim(10)));
        const prev=setup.InteractionResolution.resolve;
        try{setup.InteractionResolution.resolve=()=>({success:false});
            assert(noTime(()=>Q.coverBooks()));
        } finally{setup.InteractionResolution.resolve=prev;}
        assert(q.unexplained>10);assert(g.bossPressure>=4);
    });
    test('a real accountant makes detection more likely but is never fictitious',()=>{
        const {s}=start('detect');s.treasury=100;const before=Q.integrity();
        assert(noTime(()=>Q.hire('accountant')));assert(Q.integrity()>before);
        assert(Q.active('accountant').every(p=>U.adult(p)));
    });
    test('fraud discovery triggers a boss review and remains persisted',()=>{
        const {q,s,g}=start('fraud');s.treasury=150;
        assert(noTime(()=>Q.skim(20)));g.heat=90;g.councilTension=80;
        let found=false;
        for(let d=18;d<=38;d++){
            setup.WorldState.setClock(d,20,0);
            if(Q.auditFraud()){found=true;break;}
        }
        assert(found);assert.equal(q.unexplained,0);assert(q.exposed>0);
        assert(q.reviewDue>0&&g.bossPressure>=18);
    });
    test('a credit loan moves existing tokens to the exact adult debtor',()=>{
        const {s,q}=start('credit');s.treasury=100;
        const p=G.patrons()[0];assert(p&&U.adult(p));
        q.incident={day:17,expires:19,kind:'ruined',targetId:p.id};
        const before=account(p).wallet;
        assert(noTime(()=>Q.offerCredit(p.id,5)));
        assert.equal(account(p).wallet,before+5);assert.equal(s.treasury,95);
        assert.equal(q.debt[0].due,7);assert(!q.incident);
    });
    test('collecting debt transfers only the wallet amount, no negative balance',()=>{
        const {s,q}=start('collect');s.treasury=100;
        const p=G.patrons()[0];q.incident={day:17,expires:19,kind:'ruined',targetId:p.id};
        assert(noTime(()=>Q.offerCredit(p.id,5)));
        account(p).wallet=3;const money=s.treasury;
        assert(noTime(()=>Q.manageDebt(p.id,'collect')));
        assert.equal(s.treasury,money+3);assert.equal(account(p).wallet,0);
        assert.equal(q.debt[0].due,4);assert(!Q.manageDebt(p.id,'collect'));
    });
    test('forgiving a debt does not mint a payment into the treasury',()=>{
        const {s,q}=start('forgive');s.treasury=100;
        const p=G.patrons()[0];q.incident={day:17,expires:19,kind:'ruined',targetId:p.id};
        assert(noTime(()=>Q.offerCredit(p.id,5)));const money=s.treasury;
        assert(noTime(()=>Q.manageDebt(p.id,'forgive')));
        assert.equal(s.treasury,money);assert.equal(q.debt.length,0);
        assert.equal(q.debtWrites,7);
    });
    test('unattended brawl has real injury and is processed at most once',()=>{
        const {q,g}=start('autobrawl');const p=G.patrons()[0];assert(p);
        q.incident={day:14,expires:16,kind:'brawl',targetId:p.id};
        assert(Q.autoResolve());assert.equal(p.state.injury.source,'clubBrawl077');
        assert(g.heat>=7);assert(!Q.autoResolve());
    });
    test('player may interrupt a fight, with a true skill failure and injury',()=>{
        const {q}=start('fight');const p=G.patrons()[0];q.incident={day:17,expires:19,kind:'brawl',targetId:p.id};
        const old=setup.InteractionResolution.resolve,add=setup.Survival.addInjury;
        let injured=0;
        try{setup.InteractionResolution.resolve=()=>({success:false});
            setup.Survival.addInjury=()=>{injured++;};
            assert(noTime(()=>Q.resolveIncident('separate')));
        }finally{setup.InteractionResolution.resolve=old;setup.Survival.addInjury=add;}
        assert.equal(injured,1);assert(!q.incident);assert(p.state.injury);
    });
    test('cheating allegations require a genuine investigation for proof',()=>{
        const {q}=start('cheat');const p=G.patrons()[0];q.incident={day:17,expires:19,kind:'cheating',targetId:p.id};
        const old=setup.InteractionResolution.resolve;
        try{setup.InteractionResolution.resolve=()=>({success:false});
            assert(noTime(()=>Q.resolveIncident('investigate')));
        }finally{setup.InteractionResolution.resolve=old;}
        assert.equal(q.incident.checked,true);assert.equal(q.incident.evidence,false);
        assert(!Q.resolveIncident('investigate'));
        assert(noTime(()=>Q.resolveIncident('warn')));assert(!q.incident);
    });
    test('guard raid closes all real games and moves a bounded cash fine',()=>{
        const {q,g,s}=start('raid');s.treasury=150;g.heat=100;g.councilTension=100;
        let hit=false;
        for(let d=17;d<42;d++){
            setup.WorldState.setClock(d,20,0);g.heat=100;g.councilTension=100;
            if(Q.raid()){hit=true;break;}
        }
        assert(hit);assert(q.closureUntil>U.day());
        assert(Q.closed());assert(!setup.UpperDistrict.canStartGamingRound());
        assert(!G.canRoulette(5));assert(s.treasury<150);assert(q.raids>=1);
    });
    test('closed house earns no wagers, does not mint money, and still pays retainers',()=>{
        const {q,g,s}=start('closed');s.treasury=150;
        assert(noTime(()=>Q.hire('dealer')));q.closureUntil=21;
        const money=s.treasury;
        assert(G.settleDay());assert.equal(g.lastNight.visits,0);
        assert(g.lastNight.closed);assert.equal(s.treasury,money-1);
        const balance=s.treasury;assert(!G.settleDay());assert.equal(s.treasury,balance);
    });
    test('after closure expires the old casino can reopen automatically',()=>{
        const {q,g}=start('reopen');q.closureUntil=19;
        assert(Q.closed());setup.WorldState.setClock(20,20,0);
        assert(!Q.closed());assert(setup.UpperDistrict.canStartGamingRound());
        assert(g.open.cards>0);
    });
    test('an angry boss can be answered at home even during a guard shutdown',()=>{
        const {q,g,s}=start('review');g.bossPressure=90;q.reviewDue=17;
        q.closureUntil=20;State.passage='BastionUpperDistrict';
        setup.WorldState.setClock(17,23,0);setup.NPC.updateAllLocations();s.treasury=100;
        assert(V.bossAtHome());assert(noTime(()=>Q.review('apologize')));
        assert.equal(q.reviewDue,0);assert(g.bossPressure<90);
    });
    test('unanswered warnings may cost right-hand rank after several days',()=>{
        const {q,g,career,s}=start('demote');s.treasury=100;
        q.reviewDue=17;g.bossPressure=80;
        setup.WorldState.setClock(22,20,0);
        assert(Q.daily());assert.equal(career.grade,3);
    });
    test('three-week simulation stays bounded and does not duplicate nightly settlements',()=>{
        const {q,g,s}=start('long');s.treasury=200;
        for(let d=17;d<=38;d++){
            setup.WorldState.setClock(d,20,0);
            setup.NPC.updateAllLocations();assert(G.settleDay());assert(!G.settleDay());
            assert(s.treasury>=0);assert(q.history.length<=14);assert(q.debt.length<=24);
        }
        assert(g.history.length<=14);assert(JSON.stringify(q).length<11000);
    });
    test('all user-facing texts exist in four languages and management remains private',()=>{
        const {career}=start('translations');
        for(const lang of ['en','fr','es','hu']){
            for(const key of ['underworld077.title','underworld077.incident.brawl',
                'underworld077.skim','underworld077.closed','underworld077.review.argue'])
                assert(typeof setup.translations[lang][key]==='string',lang+':'+key);
        }
        const view=h.context.document.createElement('div');Q.render(view);
        assert(JSON.stringify(view).includes('underworld-gaming-society-077'));
        career.status='outsider';const outsider=h.context.document.createElement('div');G.display(outsider);
        assert(!JSON.stringify(outsider).includes('underworld-gaming-society-077'));
    });
}
