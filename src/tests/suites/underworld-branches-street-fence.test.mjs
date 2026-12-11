/* The Bastion 0.2.080: single mafia, rival lieutenants, player-driven street
 * assignments, real warehouse inventory/treasury exchange. */
export function registerUnderworldBranchesStreetFence080Tests(h){
    const {testAt,assert,setup,State,resetExpeditionWorld,flattenDom}=h;
    const F=setup.UnderworldBranches,T=setup.UnderworldStreet,W=setup.UnderworldFence;
    const U=setup.UnderworldCareer,S=setup.UnderworldSociety,E=setup.UnderworldEthos;
    let index=29000;const test=(name,fn)=>testAt(index++,"v080 mafia branches: "+name,fn);
    const noTime=fn=>{const prior=setup.GameTime.advance;setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
        try{return fn();}finally{setup.GameTime.advance=prior;}};
    function reset(tag){
        resetExpeditionWorld({day:20,hour:1,minute:0,locationId:10,money:150,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:"finished",
            bastionStatus:"resident",tasks:[],employment:"underworld",
            rngState:{version:1,seed:"v080:"+tag,counters:{},persistent:{}}});
        State.passage="BastionLowerBar";
        U.boss();S.staff();const career=U.ensure();career.status="member";career.grade=2;
        E.state().introduced=true;S.state().treasury=100;
        for(let day=20;day<35;day++){
            setup.WorldState.setClock(day,1,0);setup.NPC.updateAllLocations();
            if(T.onDuty(T.officer()))break;
        }
        return {career,roles:F.roles(),officer:T.officer(),society:S.state()};
    }
    function withTarget(tag,kind){
        const r=reset(tag);assert(T.onDuty(r.officer));
        assert(noTime(()=>T.start(kind,r.officer)));
        const target=U.person(r.career.mission.targetId);
        const previous=T.canTalk;T.canTalk=p=>Boolean(p&&p.id===target.id);
        return {...r,target,restore:()=>{T.canTalk=previous;}};
    }
    test('two separate real adult lieutenants inside the SAME existing gang',()=>{
        const r=reset('two-real');assert(r.roles.business&&r.roles.street);
        assert.notEqual(r.roles.business.id,r.roles.street.id);
        assert(E.cast().crewIds.includes(r.roles.business.id));assert(E.cast().crewIds.includes(r.roles.street.id));
        assert.equal(F.roles().business.id,S.state().deputyId);
        assert.equal(r.society,S.state());assert.equal(F.state().businessId,r.roles.business.id);
    });
    test('outsiders and exiles cannot issue an order, choose sides or open fence',()=>{
        const r=reset('not-a-member');r.career.status='outsider';
        assert(!noTime(()=>T.start('track',r.officer)));
        assert(!noTime(()=>F.choose('street')));assert(!W.canMeet());
        r.career.status='exiled';assert(!noTime(()=>T.start('collect',r.officer)));
    });
    test('street lieutenant has an actual bar attendance, never a menu teleport',()=>{
        const r=reset('schedule');assert(T.onDuty(r.officer));
        assert(setup.LowerDistrict.venuePatrons('bar',5).some(p=>p.id===r.officer.id));
        State.passage='BastionLowerDistrict';assert(!T.onDuty(r.officer));
        State.passage='BastionLowerBar';
        assert(!noTime(()=>T.start('track',r.roles.business)));
    });
    test('each of five orders selects an existing adult and has no deadline',()=>{
        for(const kind of T.KINDS){const r=reset('order:'+kind);
            assert(noTime(()=>T.start(kind,r.officer)));
            const m=T.mission(),target=U.person(m.targetId);
            assert(target&&Number(target.age)>=18);assert(!('deadline' in m));
            assert.equal(m.kind,'street080');assert.equal(m.streetKind,kind);assert(!m.done);
            assert(!noTime(()=>T.start(kind,r.officer)));
        }
    });
    test('locating a target requires in-person encounter; double spotting is idempotent',()=>{
        const r=withTarget('locate','track');try{
            const m=T.mission();const before=r.career.jobsCompleted;
            assert(!m.done);assert(T.spot(r.target).text);assert(m.done);assert.equal(m.outcome,'located');
            assert.equal(r.career.jobsCompleted,before);assert(T.spot(r.target).text);
            assert.equal(m.outcome,'located');
        }finally{r.restore();}
    });
    test('informant grants only an earned, potentially stale location clue',()=>{
        const r=reset('informant');assert(noTime(()=>T.start('investigate',r.officer)));
        const person=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&p.id!==r.career.mission.targetId
            &&!E.isNetworkPerson(p));assert(person);
        const old=T.canTalk,resolve=setup.InteractionResolution.resolve;
        T.canTalk=()=>true;setup.InteractionResolution.resolve=()=>({success:true});
        try{noTime(()=>T.askInformant(person));const m=T.mission();assert(m.clue);
            assert(m.clueLocation>0);assert(!m.done);assert.equal(m.phase,'assigned');
            assert.equal(m.lastQueryDay,U.day());
            const first=m.clueLocation;noTime(()=>T.askInformant(person));assert.equal(m.clueLocation,first);
        }finally{T.canTalk=old;setup.InteractionResolution.resolve=resolve;}
    });
    test('investigation has a choice and actual social roll, no guaranteed testimony',()=>{
        const r=withTarget('investigation','investigate');const resolve=setup.InteractionResolution.resolve;
        try{noTime(()=>T.spot(r.target));setup.InteractionResolution.resolve=()=>({success:false});
            noTime(()=>T.interrogate(r.target));assert(!T.mission().done);
            setup.WorldState.setClock(U.day()+1,1,0);setup.InteractionResolution.resolve=()=>({success:true});
            noTime(()=>T.interrogate(r.target));assert(T.mission().done);assert(T.mission().evidence);
        }finally{r.restore();setup.InteractionResolution.resolve=resolve;}
    });
    test('violent order starts the tactical fight, not a fake click-to-win',()=>{
        const r=withTarget('fight','assault');try{
            noTime(()=>T.spot(r.target));const output=noTime(()=>T.assault(r.target,'fight'));
            assert(output.launchFight);assert(output.fight&&typeof output.fight.onFinish==='function');
            assert(!T.mission().done);
            assert(!output.fight.onFinish({outcome:'loss'}));assert(!T.mission().done);
            setup.WorldState.setClock(U.day()+1,1,0);
            const retry=noTime(()=>T.assault(r.target,'fight'));
            assert(retry.launchFight);assert(retry.fight.onFinish({outcome:'win'}));
            assert(T.mission().done);assert(!retry.fight.onFinish({outcome:'win'}));
        }finally{r.restore();}
    });
    test('violent order can be refused with a persistent outcome',()=>{
        const r=withTarget('spare-blows','assault');try{
            noTime(()=>T.spot(r.target));noTime(()=>T.assault(r.target,'refuse'));
            assert(T.mission().done);assert.equal(T.mission().outcome,'refused');
        }finally{r.restore();}
    });
    test('extortion takes only existing victim tokens, with no phantom money',()=>{
        const r=withTarget('collection','racket');const old=setup.InteractionResolution.resolve;
        try{noTime(()=>T.spot(r.target));const wallet=setup.SocialActions.ensureProfile(r.target);wallet.wallet=4;
            const cash=setup.Economy.tokens();setup.InteractionResolution.resolve=()=>({success:true});
            noTime(()=>T.demand(r.target,'pressure'));
            assert.equal(wallet.wallet,0);assert.equal(setup.Economy.tokens(),cash+4);
            assert(T.mission().done);assert.equal(T.mission().due,3);
        }finally{r.restore();setup.InteractionResolution.resolve=old;}
    });
    test('a zero-wallet debtor never generates tokens and remains unresolved',()=>{
        const r=withTarget('empty-wallet','collect');const old=setup.InteractionResolution.resolve;
        try{noTime(()=>T.spot(r.target));setup.SocialActions.ensureProfile(r.target).wallet=0;
            const cash=setup.Economy.tokens();setup.InteractionResolution.resolve=()=>({success:true});
            noTime(()=>T.demand(r.target,'negotiate'));
            assert.equal(setup.Economy.tokens(),cash);assert(!T.mission().done);
        }finally{r.restore();setup.InteractionResolution.resolve=old;}
    });
    test('player can pay from own tokens instead of extorting a debtor, without double tribute',()=>{
        const r=withTarget('pay-for-debtor','collect');try{
            noTime(()=>T.spot(r.target));
            const wallet=setup.SocialActions.ensureProfile(r.target);wallet.wallet=11;
            const initialCash=setup.Economy.tokens(),before=S.state().treasury;
            noTime(()=>T.demand(r.target,'cover'));
            assert(T.mission().done);assert.equal(T.mission().outcome,'covered');
            assert.equal(T.mission().coveredByPlayer,8);assert.equal(T.mission().due,0);
            assert.equal(wallet.wallet,11);assert.equal(setup.Economy.tokens(),initialCash-8);
            assert.equal(S.state().treasury,before+8);
            assert(noTime(()=>T.report(r.officer)));
            assert.equal(setup.Economy.tokens(),initialCash-8);
            assert.equal(S.state().treasury,before+8);
        }finally{r.restore();}
    });
    test('unaffordable player-paid settlement does not use time or exhaust attempts',()=>{
        const r=withTarget('poor-benefactor','collect');try{
            noTime(()=>T.spot(r.target));
            setup.Economy.changeTokens(-setup.Economy.tokens());
            const previous=r.career.mission.lastAttemptDay;
            const before=setup.WorldState.clock();
            assert(T.demand(r.target,'cover').text);
            assert.equal(r.career.mission.lastAttemptDay,previous);
            assert.equal(setup.Economy.tokens(),0);
            assert(!T.mission().done);
            assert.deepEqual(setup.WorldState.clock(),before);
        }finally{r.restore();}
    });
    test('letting a debtor go is a valid choice without invented debt repayment',()=>{
        const r=withTarget('spare-debtor','collect');try{
            noTime(()=>T.spot(r.target));const before=setup.Economy.tokens();
            noTime(()=>T.demand(r.target,'spare'));
            assert.equal(T.mission().outcome,'spared');assert.equal(setup.Economy.tokens(),before);
        }finally{r.restore();}
    });
    test('report transfers due coins to the SINGLE network treasury exactly once',()=>{
        const r=withTarget('report','racket');const old=setup.InteractionResolution.resolve;
        try{noTime(()=>T.spot(r.target));const wallet=setup.SocialActions.ensureProfile(r.target);wallet.wallet=6;
            setup.InteractionResolution.resolve=()=>({success:true});noTime(()=>T.demand(r.target,'pressure'));
            const due=T.mission().due,cash=setup.Economy.tokens(),treasury=S.state().treasury;
            assert(noTime(()=>T.report(r.officer)));
            assert.equal(setup.Economy.tokens(),cash-due);assert.equal(S.state().treasury,treasury+due);
            assert.equal(r.career.jobsCompleted,1);assert(!T.mission());
            assert(!noTime(()=>T.report(r.officer)));assert.equal(r.career.jobsCompleted,1);
        }finally{r.restore();setup.InteractionResolution.resolve=old;}
    });
    test('a street mission blocks the old career mission system',()=>{
        const r=reset('exclusive');assert(noTime(()=>T.start('track',r.officer)));
        assert(!noTime(()=>U.startMission('courier')));assert(T.mission());
        assert(!noTime(()=>T.cancel(r.roles.business)));
        assert(noTime(()=>T.cancel(r.officer)));assert(!T.mission());
    });
    test('an expedition does not silently replace the mission lieutenant',()=>{
        const r=reset('temporarily-away');const id=r.officer.id;
        assert(noTime(()=>T.start('track',r.officer)));
        const p=U.person(id);p.state.expeditionAwayId='test-expedition';
        assert.equal(F.roles().street.id,id);assert(!T.onDuty(p));
        delete p.state.expeditionAwayId;
    });
    test('pledges are deliberate, recorded and limited to one per day',()=>{
        const r=reset('pledge');const s=F.state();
        assert(noTime(()=>F.choose('business')));assert.equal(s.allegiance,'business');
        assert(s.support.business>0);assert(!noTime(()=>F.choose('street')));
        setup.WorldState.setClock(U.day()+1,1,0);
        assert(noTime(()=>F.choose('street')));assert.equal(s.allegiance,'street');
        assert(s.support.business<8);assert(s.history.length>=2);
    });
    test('no automatic coup: leader can consciously mediate or confront',()=>{
        reset('leader');const career=U.ensure();career.status='leader';career.grade=5;
        const st=F.state(),initial=st.tension;
        assert(noTime(()=>F.leaderDecision('mediate')));assert(st.tension<initial);
        assert(!noTime(()=>F.leaderDecision('confront')));
        setup.WorldState.setClock(U.day()+1,1,0);
        assert(noTime(()=>F.leaderDecision('confront')));assert(st.succession?.disputed);
        assert.equal(career.status,'leader');
    });
    test('a declared succession dispute can be deliberately settled without an automatic coup',()=>{
        reset('succession-resolution');const career=U.ensure();career.status='leader';career.grade=5;
        assert(noTime(()=>F.leaderDecision('confront')));
        const old=F.state().succession;assert(old.disputed);
        setup.WorldState.setClock(U.day()+1,1,0);
        assert(noTime(()=>F.leaderDecision('backStreet')));
        const settled=F.state().succession;
        assert.equal(settled.disputed,false);assert.equal(settled.outcome,'street');
        assert.equal(settled.settledDay,U.day());assert.equal(career.status,'leader');
        assert.equal(F.roles().street.id,old.streetId);
        assert.equal(F.roles().business.id,old.businessId);
    });
    function warehouse(tag){const r=reset(tag);
        // The appointed warehouse contact may have a respiratory illness (severity 64)
        // on day 20. Model an actual recovered staff member for trading tests.
        // An unwell/departed warehouse contact must stay unavailable in production.
        const contact=W.officer();assert(contact);contact.state.illness=null;contact.state.injury=null;
        setup.WorldState.setClock(U.day(),12,0);
        setup.WorldState.setLocationId(7);State.passage='BastionWarehouses';setup.NPC.updateAllLocations();
        assert(W.canMeet());return r;}
    test('real appointed street-side contact attends warehouses in day shift',()=>{
        warehouse('attendance');const person=W.officer();
        const assigned=setup.UnderworldSuccession.state().posts.fence;
        assert.equal(person.id,assigned||setup.UnderworldStreet.officer()?.id);
        assert.equal(person.state.currentLocation,7);
        assert(setup.NPC.presentAt(7).some(p=>p.id===person.id));
        State.passage='BastionLowerDistrict';assert(!W.canMeet());
    });
    test('fence sells only carried goods for real tokens from the existing treasury',()=>{
        warehouse('sale');const id=Object.keys(setup.Warehouses.REQUISITIONS)[0];
        assert(setup.Inventory.addItem(id,{silent:true}));const price=W.price(id);
        const cash=setup.Economy.tokens(),treasury=S.state().treasury,oldCount=setup.Inventory.count();
        assert(noTime(()=>W.sell(W.offers().find(o=>o.itemId===id).index)));
        assert.equal(setup.Economy.tokens(),cash+price);assert.equal(S.state().treasury,treasury-price);
        assert.equal(setup.Inventory.count(),oldCount-1);assert.equal(W.state().stock[0].itemId,id);
        assert(!noTime(()=>W.sell(0)));
    });
    test('buyback returns exactly the stocked object, costs real player cash',()=>{
        warehouse('buyback');const id=Object.keys(setup.Warehouses.REQUISITIONS)[0];
        setup.Inventory.addItem(id,{silent:true});assert(noTime(()=>W.sell(0)));
        const serial=W.state().stock[0].id,cost=W.state().stock[0].paid+2;
        const cash=setup.Economy.tokens(),treasury=S.state().treasury;
        assert(noTime(()=>W.buyBack(serial)));assert.equal(setup.Economy.tokens(),cash-cost);
        assert.equal(S.state().treasury,treasury+cost);assert(setup.Economy.inventory().includes(id));
        assert.equal(W.state().stock.length,0);assert(!noTime(()=>W.buyBack(serial)));
    });
    test('fence refuses to make counterfeit cash when treasury is empty',()=>{
        warehouse('broke');const id=Object.keys(setup.Warehouses.REQUISITIONS)[0];
        setup.Inventory.addItem(id,{silent:true});S.state().treasury=0;
        const original=setup.Economy.tokens();assert(!noTime(()=>W.sell(0)));
        assert.equal(setup.Economy.tokens(),original);assert.equal(W.state().stock.length,0);
        assert(setup.Economy.inventory().includes(id));
    });
    test('warehouse is unavailable for nonmember and outside the appointment',()=>{
        warehouse('closed');setup.WorldState.setClock(U.day(),18,0);setup.NPC.updateAllLocations();
        assert(!W.canMeet());setup.WorldState.setClock(U.day(),12,0);
        U.ensure().status='outsider';assert(!W.canMeet());
    });
    test('street and warehouse UIs render without replacing existing panels',()=>{
        warehouse('render');const root=h.context.document.createElement('section');
        setup.Warehouses.renderPanel(root);assert(flattenDom(root).length>6);
        setup.WorldState.setLocationId(10);State.passage='BastionLowerBar';setup.WorldState.setClock(U.day(),1,0);
        setup.NPC.updateAllLocations();const missionRoot=h.context.document.createElement('section');
        U.renderMission(missionRoot);assert(flattenDom(missionRoot).length>3);
    });
    test('all 90 new text keys are translated in all four supported languages',()=>{
        const keys=Object.keys(setup.translations.fr).filter(k=>k.startsWith('underworld080.'));
        assert.equal(keys.length,90);
        const placeholders=s=>[...String(s).matchAll(/\{([A-Za-z]+)\}/g)].map(x=>x[1]).sort().join(',');
        for(const lang of ['fr','en','es','hu'])assert(typeof setup.translations[lang]['underworld.mission.street080']==='string');
        for(const key of keys){const base=placeholders(setup.translations.fr[key]);
            for(const lang of ['en','es','hu']){
                assert(typeof setup.translations[lang][key]==='string',lang+':'+key);
                assert.equal(placeholders(setup.translations[lang][key]),base,lang+':'+key);
            }
        }
    });
    test('state stays serializable, bounded, and does not mutate the standard benchmark',()=>{
        const r=warehouse('save');for(let i=0;i<35;i++)F.record('check',{number:i});
        assert(F.state().history.length<=24);
        const fenceState=W.state();for(let i=0;i<35;i++)fenceState.history.push({day:U.day(),kind:'check'});
        assert(fenceState.history.length>24);W.state();assert(W.state().history.length<=24);
        assert.doesNotThrow(()=>JSON.stringify(State.variables));
        assert.equal(r.society,S.state());
    });
    test('tension pulse is once per day and never grants an automatic promotion',()=>{
        reset('pulse');const s=F.state(),grade=U.ensure().grade;
        F.pulse();const first=s.tension;F.pulse();assert.equal(s.tension,first);
        assert.equal(U.ensure().grade,grade);
    });
}
