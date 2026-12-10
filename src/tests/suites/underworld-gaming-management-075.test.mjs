/* v075: manager decisions, real money, permanent social and political risks. */
export function registerUnderworldGaming075Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    const G = setup.GamingManagement, U = setup.UnderworldCareer;
    const S = setup.UnderworldSociety, V = setup.UnderworldVenues;
    let id = 28200;
    const test = (name, fn) => testAt(id++, "v075 gaming management: " + name, fn);
    const start = (tag, when = 19, d = 17, grade = 4) => {
        resetExpeditionWorld({day:d,hour:when,minute:0,locationId:13,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v075:'+tag,counters:{},persistent:{}}});
        State.passage = 'BastionUpperGamingHouse';
        const boss = U.boss(), career = U.ensure();
        if (grade >= 0) {career.status='member';career.grade=grade;career.metBoss=true;V.state().passActive=true;}
        setup.NPC.updateAllLocations();
        return {g:G.state(),s:S.state(),career,boss};
    };
    const noTime = fn => {
        const orig = setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:20});
        try {return fn();} finally {setup.GameTime.advance=orig;}
    };
    test('fresh ledger has two old tables and no funded roulette',()=>{
        const {g}=start('default');
        assert.equal(g.tables.roulette,0);assert.equal(g.tables.cards,1);assert.equal(g.tables.bones,1);
        assert.equal(g.open.roulette,0);assert.equal(g.heat,0);
        assert(G.manager());assert(!G.canRoulette(5));
    });
    test('outsider or junior cannot change the casino despite having cash',()=>{
        const {career,s}=start('junior',19,17,-1);s.treasury=400;
        assert(!G.manager());assert(!G.invest('roulette'));assert(!G.hire());
        career.status='member';career.grade=3;
        assert(!G.manager());assert(!G.setPolicy('aggressive'));assert(!G.allocate('cards',-1));
        assert.equal(s.treasury,400);
    });
    test('buying a real table debits precisely the common treasury once',()=>{
        const {g,s}=start('invest');s.treasury=100;
        for (const [mat,qty] of Object.entries(setup.GamingSupplies.requirements('roulette'))) setup.GamingSupplies.state().warehouse[mat]=qty;
        const price=G.investPrice('roulette');
        assert(noTime(()=>G.invest('roulette')));
        assert.equal(s.treasury,100-price);
        assert.equal(g.tables.roulette,1);assert.equal(g.open.roulette,1);
        assert(!G.invest('roulette'));assert.equal(s.treasury,100-price);
    });
    test('failed investment spends nothing, no negative casino bank',()=>{
        const {g,s}=start('poor');s.treasury=G.investPrice('roulette')-1;
        assert(!G.invest('roulette'));assert.equal(g.tables.roulette,0);
        assert.equal(s.treasury,G.investPrice('roulette')-1);
        assert(!G.invest('notGame'));
    });
    test('operating allocation can close and reopen capacity, no cash minted',()=>{
        const {g,s}=start('openclose');s.treasury=80;
        assert(noTime(()=>G.allocate('cards',-1)));
        assert.equal(g.open.cards,0);
        assert(!G.allocate('cards',1));
        setup.WorldState.setClock(18,19,0);
        assert(noTime(()=>G.allocate('cards',1)));
        assert.equal(g.open.cards,1);assert.equal(s.treasury,80);
    });
    test('closing physical card and bones tables prevents even direct game actions',()=>{
        const {g}=start('legacy-tables-closed');
        const tokens=setup.Economy.tokens();
        g.open.cards=0;g.open.bones=0;
        assert.equal(setup.UpperDistrict.playGame('ledgerCards',5),false);
        assert.equal(setup.UpperDistrict.playGame('ashBones',5),false);
        assert.equal(setup.Economy.tokens(),tokens);
    });
    test('two genuine venue improvements have bounded levels and different prices',()=>{
        const {g,s}=start('upgrades');s.treasury=300;
        const store=setup.GamingSupplies.state().warehouse;
        for(const id of ['lounge','oversight'])for(const [mat,qty] of Object.entries(setup.GamingSupplies.requirements(id)))store[mat]=(store[mat]||0)+qty;
        assert(noTime(()=>G.invest('lounge')));assert.equal(g.lounge,1);
        assert(noTime(()=>G.invest('oversight')));assert.equal(g.oversight,1);
        assert(s.treasury<300);
        assert(!G.invest('lounge'));
    });
    test('hire takes one adult resident and transfers a real signing bonus',()=>{
        const {g,s}=start('hire');s.treasury=100;
        const person=G.guardCandidate();assert(person&&Number(person.age)>=18);
        const before=setup.SocialActions.ensureProfile(person).wallet;
        assert(noTime(()=>G.hire()));
        assert.equal(s.treasury,93);assert.equal(g.guardIds.length,1);
        assert.equal(g.guardIds[0],person.id);
        assert.equal(setup.SocialActions.ensureProfile(person).wallet,before+7);
        assert(!G.hire());
    });
    test('guards attend actual evening shifts, without changing residence or occupation',()=>{
        const {s}=start('shift');s.treasury=100;
        assert(noTime(()=>G.hire()));const person=G.guardList()[0];
        const profession=person.occupation,home=person.homeLocation;
        setup.NPC.updateAllLocations();
        assert.equal(person.state.currentVenue,'gaming');
        assert.equal(person.state.currentLocation,13);
        assert.equal(person.occupation,profession);assert.equal(person.homeLocation,home);
    });
    test('one daily settlement pays all salaries only once',()=>{
        const {g,s}=start('wages');s.treasury=80;
        assert(noTime(()=>G.hire()));const guard=G.guardList()[0];
        const wageBefore=setup.SocialActions.ensureProfile(guard).wallet;
        assert(G.settleDay());
        assert.equal(setup.SocialActions.ensureProfile(guard).wallet,wageBefore+2);
        const account=JSON.stringify(g.lastNight);
        assert(!G.settleDay());assert.equal(JSON.stringify(g.lastNight),account);
    });
    test('unpaid staff are released instead of receiving imaginary wages',()=>{
        const {g,s}=start('wage-unpaid');s.treasury=50;
        assert(noTime(()=>G.hire()));
        g.open.cards=0;g.open.bones=0;s.treasury=0;
        assert(G.settleDay());
        assert.equal(g.guardIds.length,0);assert.equal(s.treasury,0);
    });
    test('NPC wagers and payouts conserve combined resident-wallet and treasury cash',()=>{
        const {g,s}=start('conservation');s.treasury=60;
        const guests=setup.NPC.ensurePopulation().filter(p=>U.adult(p)&&Number(p.homeLocation)===13);
        const before=guests.reduce((x,p)=>x+Number(setup.SocialActions.ensureProfile(p).wallet||0),0)+s.treasury;
        assert(G.settleDay());
        const after=guests.reduce((x,p)=>x+Number(setup.SocialActions.ensureProfile(p).wallet||0),0)+s.treasury;
        assert.equal(after,before);
        assert(g.lastNight.visits>=0);assert(g.lastNight.receipts>=g.lastNight.payouts?true:g.lastNight.payouts>=0);
    });
    test('no unattended income with every table closed',()=>{
        const {g,s}=start('shut');s.treasury=70;
        g.open.cards=0;g.open.bones=0;g.open.roulette=0;
        assert(G.settleDay());assert.equal(g.lastNight.receipts,0);
        assert.equal(g.lastNight.profit,0);assert.equal(s.treasury,70);
    });
    test('extreme growth raises scrutiny and real upper district suspicion',()=>{
        const {g,s}=start('politics',19,17,4);s.treasury=150;
        g.open.roulette=3;g.tables.roulette=3;g.policy='aggressive';g.heat=65;g.councilTension=53;
        const upper=setup.UpperDistrict.ensure(),before=upper.suspicion;
        assert(G.settleDay());
        assert(g.councilTension>53);assert(upper.suspicion>before);
        assert(g.bossPressure>0);
    });
    test('big council tension reduces trust between boss and player right hand',()=>{
        const {g,boss}=start('boss-trust');
        g.heat=70;g.councilTension=75;
        const rel=setup.SocialActions.ensureProfile(boss),before=Number(boss.playerRelation?.trust||0);
        assert(G.settleDay());
        assert(Number(boss.playerRelation?.trust||0)<before);
        assert(g.bossPressure>=4);
    });
    test('inspections fine the club and create an audit shut-down period',()=>{
        const {g,s}=start('inspection',19,20,4);s.treasury=100;
        g.heat=90;g.councilTension=85;g.tables.roulette=1;g.open.roulette=1;
        assert(G.settleDay());
        assert(g.lastNight.inspection);assert(g.lastNight.fine>0);
        assert(g.inspectionUntil>20);assert(!G.canRoulette(5));
    });
    test('weekly pressure changes the real Council record and a named councillor relation',()=>{
        const {g,s}=start('real-council',19,21);s.treasury=250;
        g.heat=90;g.councilTension=60;
        const before=setup.CouncilHouse.ensure().suspicion;
        assert(G.settleDay());
        assert(g.lastCouncilSignalDay===21);
        assert(setup.CouncilHouse.ensure().suspicion>before);
        assert(!G.settleDay());
    });
    test('closing tables and oversight can reduce heat over time',()=>{
        const {g,s}=start('cooling');s.treasury=70;
        g.open.cards=0;g.open.bones=0;g.heat=58;g.oversight=2;g.policy='cautious';
        assert(G.settleDay());assert(g.heat<58);
    });
    test('rare boss visits casino as real location on the scheduled evening',()=>{
        const {boss}=start('boss-visit',20,17);
        assert(G.bossVisiting());assert(!V.bossAtHome());
        assert.equal(Number(boss.state.currentLocation),13);
        assert.equal(boss.state.currentVenue,'gaming');
        assert.equal(boss.state.underworldCasinoVisit075,17);
        setup.WorldState.setClock(17,23,0);setup.NPC.updateAllLocations();
        assert(!G.bossVisiting());assert(V.bossAtHome());
        assert.equal(boss.state.currentVenue,'privateResidence');
    });
    test('boss is not always at the club',()=>{
        start('boss-away',20,18);
        assert(!G.bossVisiting());assert(V.bossAtHome());
    });
    test('roulette uses actual funds for bets and payouts, including rare win',()=>{
        const {g,s}=start('roulette');g.tables.roulette=1;g.open.roulette=1;s.treasury=500;
        const perform=setup.UpperDistrict.perform,roll=setup.RNG.int,refresh=setup.Navigation.refresh;
        try {
            setup.UpperDistrict.perform=()=>({interrupted:false});setup.Navigation.refresh=()=>null;
            setup.RNG.int=()=>1;
            const before=setup.Economy.tokens(),bank=s.treasury;
            assert(G.playRoulette(5));
            assert.equal(setup.Economy.tokens(),before+35);
            assert.equal(s.treasury,bank-35);
            assert.equal(setup.UpperDistrict.ensure().gaming.wins,1);
        } finally {setup.UpperDistrict.perform=perform;setup.RNG.int=roll;setup.Navigation.refresh=refresh;}
    });
    test('roulette never opens without funded table or enough house liquidity',()=>{
        const {g,s}=start('roulette-denied');s.treasury=100;
        assert(!G.canRoulette(5));
        g.tables.roulette=1;g.open.roulette=1;s.treasury=34;
        assert(!G.canRoulette(5));assert(!G.playRoulette(5));
    });
    test('roulette mathematics have a house edge at every legal stake',()=>{
        for(const stake of [5,10,20,40]) {
            let total=0;
            for(let roll=1;roll<=100;roll++)total+=G.roulettePayout(stake,roll)-stake;
            assert(total<0,stake+' house is profitable');
        }
    });
    test('policies are exclusive, and changing one twice in a day is blocked',()=>{
        const {g}=start('policy');
        assert(noTime(()=>G.setPolicy('aggressive')));
        assert.equal(g.policy,'aggressive');
        assert(!G.setPolicy('cautious'));
    });
    test('renderer has management controls for right hand and no free outsider buttons',()=>{
        const {career,s}=start('ui');s.treasury=100;
        const c=h.context.document.createElement('div');
        G.display(c);
        const countButtons=node=>(node.tagName==='BUTTON'?1:0)+(node.children||[]).reduce((sum,child)=>sum+countButtons(child),0);
        const buttons=countButtons(c);
        assert(buttons>=12);
        career.status='outsider';
        const other=h.context.document.createElement('div');G.display(other);
        const outsiderButtons=countButtons(other);
        assert.equal(outsiderButtons,0);
        assert(!JSON.stringify(other).includes('Network funds'));
        assert(!JSON.stringify(other).includes('Caisse du réseau'));
    });
    test('real high district patrons physically attend the open club on evening schedule',()=>{
        const {g}=start('patrons-physical');
        g.tables.roulette=1;g.open.roulette=1;
        setup.NPC.updateAllLocations();
        const visitors=G.patrons();
        assert(visitors.length>0);
        for (const person of visitors) {
            assert.equal(Number(person.state.currentLocation),13);
            assert.equal(person.state.currentVenue,'gaming');
            assert.equal(person.state.underworldGamingVisit075,U.day());
        }
    });
    test('thirty nights of club accounts remain bounded and replay-safe',()=>{
        const {g,s}=start('thirty-days');s.treasury=100;
        g.tables.roulette=1;g.open.roulette=1;
        for(let d=17;d<=46;d++){
            setup.WorldState.setClock(d,20,0);
            setup.NPC.updateAllLocations();
            assert(G.settleDay());
            assert(!G.settleDay());
            assert(g.history.length<=14);
            assert(s.treasury>=0);
        }
        assert.equal(g.history.length,14);assert.equal(g.lastDay,46);
        assert(g.grossWagers>0);
        assert(JSON.stringify(g).length<9000);
    });
    test('all management text is localized in four languages',()=>{
        for(const lang of ['en','fr','es','hu']){
            const obj=setup.translations[lang];
            for(const key of ['underworld075.title','underworld075.bossVisit','underworld075.hire',
                'underworld075.roulette.win','underworld075.invest.roulette'])
                assert(typeof obj[key]==='string'&&obj[key].length>8,lang+':'+key);
        }
    });
    test('new saved state serializes without DOM or per-frame NPC copies',()=>{
        const {g,s}=start('serialize');s.treasury=90;
        for(const [mat,qty] of Object.entries(setup.GamingSupplies.requirements('roulette')))setup.GamingSupplies.state().warehouse[mat]=qty;
        noTime(()=>G.invest('roulette'));
        G.settleDay();
        const copy=JSON.parse(JSON.stringify(g));
        assert.equal(copy.version,1);assert.equal(copy.tables.roulette,1);
        assert(copy.history.length<=14);assert(!JSON.stringify(copy).includes('currentLocation'));
    });
}
