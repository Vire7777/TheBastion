/* v069: criminal career is anchored to real NPCs/receipts and the existing bar. */
export function registerUnderworldCareer069Tests(h) {
    const {testAt,assert,fs,path,SRC,setup,State,resetExpeditionWorld}=h;
    let n=25800;
    const test=(name,fn)=>testAt(n++,`v069 underworld: ${name}`,fn);
    const U=setup.UnderworldCareer;
    function start(tag) {
        resetExpeditionWorld({day:17,hour:1,minute:0,locationId:10,money:150,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v069:'+tag,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        setup.NPC.updateAllLocations(); // v073: genuine bar attendance.
        return U.ensure();
    }
    function joined(tag) {
        const s=start(tag),boss=U.boss();assert(U.adult(boss));
        assert(U.discover(boss,'test-informant'));
        // The first introduction is arranged for a later night.
        assert.equal(U.join(),false);
        setup.WorldState.setClock(18,1,0);
        setup.UnderworldEthos.state().introduced=true;s.metBoss=true; // The audience callback has shown the player the boss.
        assert(U.join());
        assert.equal(s.status,'member');assert.equal(s.grade,0);
        return {s,boss};
    }
    function forceOutcome(success,fn) {
        const prior=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success,outcome:success?'success':'failure'});
        try {return fn();} finally {setup.InteractionResolution.resolve=prior;}
    }
    test('there are 6 successive career ranks with exact non-automatic requirements',()=>{
        assert.equal(U.GRADES.length,6);
        assert.equal(JSON.stringify(U.GRADES.slice(0,4).map(g=>[g.jobs,g.tribute,g.crime])),
            JSON.stringify([[2,8,0],[5,25,1],[9,55,3],[14,100,5]]));
        const s=start('fresh');assert.equal(s.grade,-1);assert.equal(s.status,'outsider');
        assert.equal(setup.Careers.providers.filter(p=>p.id==='underworld').length,1);
        assert.equal(U.canPromote(),false);
    });
    test('ordinary career observation does not create a mafia state or leak a boss',()=>{
        resetExpeditionWorld({day:12,hour:11,locationId:4,money:25,
            employment:'none',tasks:[],bastionMapSeen:true});
        assert(setup.PlayerState.section('underworldCareer069')==null);
        setup.Careers.active();
        assert(setup.PlayerState.section('underworldCareer069')==null);
    });
    test('boss is the actual persistent housing-racket boss, and not one of the collectors',()=>{
        start('shared-actor');const boss=U.boss();assert(U.adult(boss));
        assert.equal(setup.HousingRacket.ensure().bossId,boss.id);
        const h=setup.HousingRacket.ensure();
        assert(!h.crewIds.includes(boss.id));
        assert.equal(U.boss().id,boss.id);
    });
    test('bar ownership excludes an already identified racket boss without rewriting a save',()=>{
        const career=start('owner-before128');
        const racket=setup.HousingRacket.ensure();
        const boss=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&U.CRIMINAL.includes(p.occupation));
        assert(boss);
        career.bossId=boss.id;racket.bossId=boss.id;
        const lower=setup.LowerDistrict.ensure();
        lower.placeOwners={};
        setup.LowerDistrict.ensureVenueOwners(lower);
        const owner=setup.LowerDistrict.venueOwner('bar');
        assert(owner && owner.id!==boss.id);
        const keep=JSON.stringify(lower.placeOwners);
        setup.LowerDistrict.ensureVenueOwners(lower);
        assert.equal(JSON.stringify(lower.placeOwners),keep);
        // An older save with the disputed identity retains it: migration is non-destructive.
        lower.placeOwners.bar=boss.id;
        setup.LowerDistrict.ensureVenueOwners(lower);
        assert.equal(lower.placeOwners.bar,boss.id);
    });
    test('contact identity is never revealed simply by casting the boss',()=>{
        const s=start('secret');const boss=U.boss();assert(boss);
        assert.equal(s.bossKnown,false);assert.equal(U.known(),false);
        assert(!s.metBoss);assert.equal(s.source,null);
    });
    test('an honest existing informant can disclose a name, but the appointment is not immediate',()=>{
        const s=start('informed'),boss=U.boss();
        const contact=setup.UnderworldEthos.barContact();
        assert(contact,'a real adult member present in the bar');
        setup.SocialActions.changeRelation(contact,{trust:20,familiarity:8});
        setup.NPC.revealPublicOccupation(contact);
        const R=setup.UnderworldRecruitment;
        const reply=U.askContact(contact);assert(reply&&reply.text);
        assert(!U.known(),'asking for work must not bypass the test');
        const trial=R.state().scene;assert(trial);
        if(trial.type==='fee'){
            R.resolve(contact,'reject');
            if(trial.stage==='counter')forceOutcome(true,()=>R.resolve(contact,'challenge'));
        }else if(trial.type==='debt'){
            R.verify(U.person(trial.targetId));R.resolve(contact,'refuseDebt');
        }else forceOutcome(true,()=>R.resolve(contact,'keepSecret'));
        assert(U.known());assert.equal(s.bossId,boss.id);
        assert.equal(s.invitedDay,U.day()+1);
        assert.equal(s.metBoss,false);assert.equal(U.openMeeting(),false);
    });
    test('bar rumours can lead to meeting through the real open bar',()=>{
        const s=start('bar-rumour');assert(U.barOpen());
        forceOutcome(true,()=>assert(U.listen()));
        assert(!U.known(),'bar gossip cannot create an invitation on its own');
        assert(!setup.UnderworldEthos.introduced());
        assert.equal(s.invitedDay,0);assert(!s.metBoss);
    });
    test('join has a genuine first meeting, a registered exclusive career and an open task',()=>{
        const {s,boss}=joined('recruitment');
        assert.equal(setup.WorldState.employment(),'underworld');
        const active=setup.Careers.active();assert(active && active.district==='underworld' && active.grade===0);
        assert.equal(setup.Careers.canAcceptNewEmployment(),false);
        assert.equal(U.boss().id,boss.id);
        const task=setup.WorldState.tasks().find(t=>t.id===U.TASK_ID);
        assert(task&&task.status==='active'&&task.deadline===null);
        assert.equal(s.jobsCompleted,0);
    });
    test('recruitment is refused if another permanent job is held',()=>{
        const s=start('exclusive'),boss=U.boss();U.discover(boss,'test');
        setup.WorldState.setClock(18,1,0);
        setup.WorldState.setEmployment('centralMarket0');
        s.metBoss=true;
        assert.equal(U.join(),false);assert.equal(s.status,'outsider');
        assert.notEqual(setup.WorldState.employment(),'underworld');
    });
    test('crime jobs cannot be fulfilled from passive ownership or from another player sale',()=>{
        const {s}=joined('receipt');
        assert(U.startMission('water'));assert(s.mission);
        assert.equal(U.onDrugSale(null,0),false);
        assert.equal(U.completeOperation('pickpocket',null,10),false);
        assert.equal(s.mission.done,false);
        assert(U.onDrugSale(null,12));assert(s.mission.done);
        assert.equal(s.mission.gross,12);assert.equal(s.mission.due,4);
        assert.equal(s.jobsCompleted,0,'work does not count before reporting');
        assert.equal(U.onDrugSale(null,12),false,'cannot count same receipt twice');
    });
    test('reporting a genuinely completed job remits tokens and records career progression',()=>{
        const {s,boss}=joined('report');
        assert(U.startMission('water'));assert(U.onDrugSale(null,20));
        const before=setup.Economy.tokens();
        assert(U.reportMission());
        assert.equal(setup.Economy.tokens(),before-6);
        assert.equal(s.totalTribute,6);assert.equal(s.jobsCompleted,1);
        assert.equal(s.crimes,1);assert.equal(s.sales,1);
        assert.equal(s.mission,null);assert.equal(U.boss().id,boss.id);
        assert.equal(U.canPromote(),false);
    });
    test('promotions require completed actual jobs, tribute, crime jobs, and a return to the bar',()=>{
        const {s}=joined('promotion');
        s.jobsCompleted=2;s.totalTribute=7;s.crimes=0;assert(!U.canPromote());
        s.totalTribute=8;assert(U.canPromote());assert.equal(s.grade,0);
        assert(U.promote());assert.equal(s.grade,1);
        assert(!U.canPromote());
        s.jobsCompleted=5;s.totalTribute=25;s.crimes=0;assert(!U.canPromote());
        s.crimes=1;assert(U.canPromote());
        assert(U.promote());assert.equal(s.grade,2);
        State.passage='BastionLowerDistrict';assert.equal(U.promote(),false);
    });
    test('a real courier requires the named actual target, pays once and can fail',()=>{
        const {s}=joined('courier');
        setup.UnderworldSociety.state().treasury=100;
        assert(U.startMission('courier'));
        const target=U.person(s.mission.targetId);assert(U.adult(target));
        const other=setup.NPC.ensurePopulation().find(p=>U.adult(p) && p.id!==target.id);
        assert(U.deliverCourier(other).text);
        assert.equal(s.mission.done,false);
        const before=setup.Economy.tokens();
        forceOutcome(true,()=>assert(U.deliverCourier(target).text));
        assert(s.mission.done);assert.equal(s.mission.gross,24);
        assert.equal(setup.Economy.tokens(),before+24);
        assert.equal(setup.UnderworldSociety.state().treasury,76);
        assert.equal(s.couriers,1);
    });
    test('picking a victim does not create full social-action profiles for the whole population',()=>{
        const {s}=joined('small-saves');
        const population=setup.NPC.ensurePopulation();
        const count=()=>population.filter(p=>p.socialActionProfile).length;
        const before=count();
        assert(U.startMission('burglary'));assert(s.mission.targetId);
        assert.equal(count(),before,'target search must not inflate saves');
    });
    test('real burglary targets a named resident, deducts their wallet, and creates proceeds',()=>{
        const {s}=joined('burglary');
        assert(U.startMission('burglary'));
        const target=U.person(s.mission.targetId);assert(U.adult(target));
        const wallet=setup.SocialActions.ensureProfile(target),before=wallet.wallet;
        const beforeTokens=setup.Economy.tokens();
        State.passage='BastionLowerDistrict';
        forceOutcome(true,()=>assert(U.performBurglary()));
        assert(s.mission.done);assert(s.mission.gross>0);
        assert.equal(wallet.wallet,before-s.mission.gross);
        assert.equal(setup.Economy.tokens(),beforeTokens+s.mission.gross);
        assert.equal(s.burglaries,1);
    });
    test('a failed burglary changes risk and relationships, and does not invent success',()=>{
        const {s}=joined('burgle-fail');assert(U.startMission('burglary'));
        const target=U.person(s.mission.targetId);
        const wallet=setup.SocialActions.ensureProfile(target),before=wallet.wallet;
        State.passage='BastionLowerDistrict';
        forceOutcome(false,()=>assert(U.performBurglary()));
        assert.equal(wallet.wallet,before);assert.equal(s.jobsFailed,1);
        assert(!s.mission.done);assert.equal(s.burglaries,0);
    });
    test('price reduction is only granted to members, for existing underworld networks',()=>{
        start('discount-before');assert.equal(U.discount('lowerBar'),0);
        const {s}=joined('discount-after');
        s.grade=4;
        assert.equal(U.discount('lowerBar'),0.10);
        assert.equal(U.discount('streetDealers'),0.10);
        assert.equal(U.discount('councilHouse'),0);
    });
    test('coup is unavailable before the right-hand grade, regardless of prior work',()=>{
        const {s}=joined('coup-no');assert.equal(U.coup('ambush'),false);
        s.grade=3;assert.equal(U.coup('mutiny'),false);
    });
    test('successful non-lethal coup replaces the boss, preserves the actor and settles racket',()=>{
        const {s,boss}=joined('coup-mutiny');s.grade=4;
        const racket=setup.HousingRacket.ensure();
        racket.phase='active';
        forceOutcome(true,()=>assert(U.coup('mutiny')));
        assert.equal(s.status,'leader');assert.equal(s.grade,5);
        assert.equal(s.takeover.oldBossId,boss.id);
        assert(boss.alive!==false);assert.equal(U.boss(),null);
        assert.equal(racket.phase,'resolved');
        assert.equal(setup.Careers.active().grade,5);
        assert.equal(setup.WorldState.tasks().find(t=>t.id===U.TASK_ID).status,'completed');
        assert(!setup.HousingRacket.maybeSchedule({assigned:true},setup.WorldState.currentDay()+90));
    });
    test('a successful fatal coup marks the actual existing NPC dead, not a duplicate',()=>{
        const {s,boss}=joined('coup-killing');s.grade=4;
        const bossId=boss.id;
        forceOutcome(true,()=>assert(U.coup('ambush')));
        assert.equal(s.status,'leader');assert.equal(s.grade,5);
        assert.equal(s.takeover.oldBossId,bossId);
        assert.equal(boss.alive,false);
        assert.equal(setup.NPC.personById(bossId).death.cause,'underworldCoup069');
        assert.equal(setup.HousingRacket.ensure().bossId,bossId);
    });
    test('a failed attempt has persistent consequences and cannot be repeated for free',()=>{
        const {s,boss}=joined('coup-fail');s.grade=4;
        forceOutcome(false,()=>assert(U.coup('ambush')));
        assert.equal(s.status,'exiled');assert.equal(s.grade,-1);
        assert.equal(setup.WorldState.employment(),'none');
        assert.equal(U.coup('ambush'),false);
        assert.equal(s.takeover,null);
        assert.equal(U.boss().id,boss.id);
    });
    test('translations, menu, real NPC conversation and base benchmark are wired',()=>{
        for(const lang of ['fr','en','es','hu'])for(const key of [
            'underworld.rank.0','underworld.rank.5','underworld.bar.listen','underworld.meeting.join',
            'underworld.mission.courier','underworld.mission.water','underworld.mission.burglary',
            'underworld.coup.ambushWin','underworld.coup.failed']) {
            assert(setup.translations[lang][key],`${lang} ${key}`);
        }
        assert(fs.existsSync(path.join(SRC,'tests/benchmark-standard-v1')));
        const code=fs.readFileSync(path.join(SRC,'javascript/81-lower-district/60-lower-district-interface.js'),'utf8');
        assert(code.includes('setup.UnderworldCareer.actions(content)'));
        assert(code.includes('setup.UnderworldCareer.renderDistrictOpportunity(district)'));
        const sale=fs.readFileSync(path.join(SRC,'javascript/52-drugs/15-clandestine-conversation.js'),'utf8');
        assert.equal((sale.match(/setup\.UnderworldCareer\.onDrugSale\(person, payment\)/g)||[]).length,2);
        const theft=fs.readFileSync(path.join(SRC,'javascript/60-social/21-social-actions-builtins.js'),'utf8');
        assert(theft.includes('setup.UnderworldCareer.onPickpocket(person, amount)'));
    });
    test('v0.3.93: burglary is an apprentice job up to rank 2, and a partial break-in pays half',()=>{
        assert.deepEqual([0,1,2,3,4].map(g=>U.burglaryDifficulty(g)),[4,5,6,9,10]);
        const {s}=joined('partial-burglary');
        s.grade=2;
        assert(U.startMission('burglary'));
        const target=U.person(s.mission.targetId);
        setup.SocialActions.ensureProfile(target).wallet=100;
        State.passage='BastionLowerDistrict';
        const before=setup.Economy.tokens(),crimes=s.crimes;
        const prior=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:false,outcome:'partial'});
        try {assert(U.performBurglary());} finally {setup.InteractionResolution.resolve=prior;}
        assert.equal(setup.Economy.tokens()-before,Math.round((18+2*6)/2));
        assert(s.mission.done,'a partial break-in completes the job');
        State.passage='BastionLowerBar';setup.WorldState.setLocationId(10);
        assert(U.reportMission());
        assert.equal(s.crimes,crimes+1,'and counts as a crime once reported');
    });
    test('v0.3.93: an office holder and a player parrain take a daily share from real treasury coins',()=>{
        const {s}=joined('share');
        const L=setup.UnderworldSuccession,S=setup.UnderworldSociety;
        assert.equal(L.shareRate(),0,'a plain member has no share');
        L.ensure().playerOffice='casino';
        assert.equal(L.shareRate(),L.SHARE_RATES.office3);
        S.state().treasury=5;
        const before=setup.Economy.tokens();
        assert.equal(L.dailyShare(),5,'an almost empty treasury pays what it holds');
        assert.equal(S.state().treasury,0);
        assert.equal(setup.Economy.tokens(),before+5);
        assert.equal(L.dailyShare(),0,'only once a day');
        s.status='leader';s.grade=5;L.ensure().playerOffice=null;
        assert.equal(L.shareRate(),L.SHARE_RATES.leader);
        const crew=S.staff();
        if(crew.length){
            for(const member of crew){setup.SocialActions.ensureProfile(member).wallet=20;S.state().gang[member.id].resentment=0;}
            const paid=S.leaderTribute();
            assert.equal(paid,crew.length*S.LEADER_TRIBUTE,'each member hands in the tribute from their own purse');
            assert.equal(S.state().treasury,paid);
        }
    });

    test('v0.3.93: the parrain\'s fondness does not help overthrow him; crew support does',()=>{
        const {s,boss}=joined('coup-harder');
        s.grade=4;
        const IR=setup.InteractionResolution;
        boss.playerRelation=Object.assign(boss.playerRelation||{},{trust:90,affinity:90,respect:90});
        const opts=U.coupOptions('mutiny',boss);
        assert.equal(opts.includeRelation,false);
        assert(opts.difficulty>=16);
        const liked=IR.score(boss,Object.assign({},opts,{randomRange:0})).components;
        assert.equal(Number(liked.individualReputation)||0,0,'affection is not counted');
        const priorSupport=setup.UnderworldSociety.support;
        try{
            setup.UnderworldSociety.support=()=>83;
            assert.equal(U.coupOptions('mutiny',boss).baseModifier,12);
            setup.UnderworldSociety.support=()=>0;
            assert.equal(U.coupOptions('mutiny',boss).baseModifier,-6);
        }finally{setup.UnderworldSociety.support=priorSupport;}
    });

}
