/* v073: real, finite adult workforce; social rivalries, autonomous network,
 * paid political protection, player-directed management and no omniscience. */
export function registerUnderworldSociety073Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const S=setup.UnderworldSociety,U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    let number=26900;
    const test=(label,callback)=>testAt(number++,`v073 underworld society: ${label}`,callback);
    function start(tag,day=17) {
        resetExpeditionWorld({day,hour:1,minute:0,locationId:10,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v073:'+tag,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        const population=setup.NPC.ensurePopulation();
        setup.NPC.updateAllLocations();
        return {population,state:S.state(),career:U.ensure()};
    }
    function becomeLeader(tag) {
        const world=start(tag),boss=U.boss();
        const career=world.career;
        assert(U.discover(boss,'test'));
        E.state().introduced=true;
        setup.WorldState.setClock(18,1,0);
        setup.NPC.updateAllLocations();
        career.metBoss=true;
        assert(U.join());
        career.grade=4;
        const former=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:true,outcome:'success'});
        try{assert(U.coup('mutiny'));}finally{setup.InteractionResolution.resolve=former;}
        assert.equal(career.status,'leader');
        return world;
    }
    test('voluntary resignation is neither exile nor a second employment, even after reload',()=>{
        const {career}=start('resignation128');
        const boss=U.boss();assert(U.adult(boss));
        assert(U.discover(boss,'v128-test'));
        E.state().introduced=true;
        setup.WorldState.setClock(U.day()+1,1,0);
        setup.NPC.updateAllLocations();
        career.metBoss=true;assert(U.join());
        const before=setup.WorldState.tasks().find(t=>t.id===U.TASK_ID);
        assert(before && before.status==='active');
        assert(S.leaveMafia());
        assert.equal(career.status,'resigned');
        assert.equal(career.grade,-1);
        assert.equal(setup.WorldState.employment(),'none');
        assert.equal(setup.UnderworldVenues.hasPass(),false);
        // Open-ended objectives are removed, not marked as failures.
        assert(!setup.WorldState.tasks().some(t=>t.id===U.TASK_ID));
        const withdrawal=setup.EventLedger.findRecord(`task:${U.TASK_ID}:withdraw:${U.day()}`);
        assert(withdrawal && withdrawal.truth?.reason==='voluntaryResignation');
        assert(!U.isMember());assert(!U.openMeeting());assert(!U.join());
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(U.ensure().status,'resigned');
        assert.equal(setup.UnderworldVenues.hasPass(),false);
        assert(!S.leaveMafia());
        for(const lang of ['fr','en','es','hu'])for(const key of ['underworld.bar.resigned','underworld.meeting.resigned',
            'underworld.meeting.progressNoCrime','underworld071.track.outOfSight'])
            assert(typeof setup.translations[lang][key]==='string',`${lang}:${key}`);
    });
    test('three living adult workers occupy existing population slots on every new world',()=>{
        for(const tag of ['minimum-a','minimum-b','minimum-c','minimum-d']){
            const {population}=start(tag);
            assert(S.workerCount(population)>=3);
            assert(population.filter(p=>p.occupation==='escort'&&p.alive!==false).every(p=>Number(p.age)>=18));
            assert.equal(new Set(population.map(p=>p.id)).size,population.length);
            // v0.3.94: women and men alike work at the bar.
            assert(population.filter(p=>p.occupation==='escort'&&p.alive!==false).length>=3);
        }
    });
    test('running the workforce audit again does not consume a gameplay roll or reassign occupations',()=>{
        const {population}=start('idempotent');
        const snapshot=population.map(p=>p.id+':'+p.occupation).join('|');
        const rng=JSON.stringify(setup.RNG.ensure());
        assert.equal(S.ensureWorkers(population),0);
        assert.equal(S.ensureWorkers(population),0);
        assert.equal(population.map(p=>p.id+':'+p.occupation).join('|'),snapshot);
        assert.equal(JSON.stringify(setup.RNG.ensure()),rng);
    });
    test('death of an adult worker is replaced using an existing eligible adult, without reincarnation',()=>{
        const {population}=start('death');
        const victim=population.find(p=>p.alive!==false&&p.occupation==='escort'&&p.sex==='female');
        const count=population.length;
        assert(victim);
        assert(setup.NPCState.markDead(victim,'qa'));
        assert.equal(victim.alive,false);
        assert.equal(population.length,count);
        // Replacements are volunteers: a short crew means candidates said no.
        if (S.workerCount(population)<3)
            assert(population.some(p=>p.state?.underworldWorkChoice091?.choice==='decline'),'a missing worker needs a recorded refusal');
        assert(!population.some(p=>Number(p.age)<18&&p.occupation==='escort'));
    });
    test('work transitions preserve the original household and never change an essential job',()=>{
        const {population}=start('worker-households');
        for(const p of population.filter(p=>p.state?.underworldWorkTransition073)){
            assert(Number(p.age)>=18 && p.sex==='female' && p.workLocation===10);
            assert(['unemployed','server','vendor','porter','laborer','worker'].includes(p.state.underworldWorkTransition073.from));
            assert(p.familyId!==undefined&&p.householdId!==undefined);
        }
        const counts={};for(const p of population.filter(p=>p.alive!==false))counts[p.occupation]=(counts[p.occupation]||0)+1;
        for(const [key,minimum] of Object.entries(setup.NPC.MINIMUM_OCCUPATIONS))if(key!=='escort')assert((counts[key]||0)>=minimum,key);
    });
    test('a real network member attends only after the scheduled night-time movement',()=>{
        const world=start('scheduled');
        const scheduled=S.nightlyMember();assert(scheduled);
        assert.equal(scheduled.state.currentLocation,10);
        assert.equal(scheduled.state.underworldBarVisit073,U.day());
        assert(S.barRoster('bar',5,[]).some(p=>p.id===scheduled.id));
        const outsider=S.crew().find(p=>p.id!==scheduled.id);assert(outsider);
        const previous=outsider.state.currentLocation;
        S.barRoster('bar',5,[]);
        assert.equal(outsider.state.currentLocation,previous);
        setup.WorldState.setClock(18,12,0);
        // No scheduled crew member is added to the daytime (closed) bar.
        assert(!S.barRoster('bar',5,[]).length);
    });
    test('the player never learns the boss or a secret automatically from passive casting',()=>{
        start('secret');
        S.staff();
        assert(!U.known());assert(!E.state().favoriteKnown);
        const partner=S.rival();assert(partner);
        assert(!S.state().stories.some(x=>x.publicKnowledge));
    });
    test('internal roles are stable and their rivalries exist between real NPC identities',()=>{
        const {state}=start('rival');
        const crew=S.staff();assert(crew.length>1);
        const first=S.rival(),deputy=U.person(state.deputyId);
        assert(U.adult(first)&&U.adult(deputy)&&first.id!==deputy.id);
        assert(setup.NPC.getLink(first,deputy.id).roles.includes('rival'));
        const saved=JSON.stringify(state.gang);
        S.staff();assert.equal(JSON.stringify(state.gang),saved);
        assert(Object.values(state.gang).every(r=>r.loyalty>=5&&r.ambition>=0));
    });
    test('daily pulse is once per world day and does not mint tokens on idle days',()=>{
        start('pulse',18);S.pulse();
        const old=S.state().operations,day=S.state().lastPulseDay,treasury=S.state().treasury;
        S.pulse();S.pulse();
        assert.equal(S.state().operations,old);
        assert.equal(S.state().lastPulseDay,day);
        assert.equal(S.state().treasury,treasury);
    });
    test('independent crime transfers real cash and harms real adult households',()=>{
        const {population}=start('autonomy',18);
        S.staff();S.pulse();
        const stories=S.state().stories;
        assert(stories.length<=24);
        if(stories.length){
            const record=stories[stories.length-1];
            assert(U.adult(U.person(record.actorId))&&U.adult(U.person(record.targetId)));
            const events=setup.EventLedger.forActor(record.actorId,{internal:true,sinceDay:18,limit:30});
            assert(events.some(e=>e.type.startsWith('autonomous')&&!(e.knownTo||[]).includes('player')));
        }
    });
    test('paid protection is not an infinite immunity for all criminals and may fail if cash is exhausted',()=>{
        start('politics',21);const boss=U.boss();const state=S.state();
        const wallet=setup.SocialActions.ensureProfile(boss);
        state.treasury=0;wallet.wallet=0;state.protectionUntil=0;
        S.weeklyPayment();
        assert(!E.protectedFromList(boss));
        wallet.wallet=20;
        S.weeklyPayment();
        assert.equal(wallet.wallet,15);
        assert(state.protectionUntil>=21);
        const outcome=E.protectedFromList(boss);
        assert.equal(E.protectedFromList(boss),outcome,'protected status is stable within a List week');
        const p=setup.NPC.ensurePopulation().find(p=>Number(p.age)<18);
        assert(p && !E.protectedFromList(p));
    });
    test('financial protection pays actual NPC wallets rather than inventing funds',()=>{
        start('political-wallet',21);const boss=U.boss(),state=S.state();
        state.treasury=5;state.protectionUntil=0;
        const source=setup.SocialActions.ensureProfile(boss);source.wallet=0;
        const official=S.official(),previous=official?setup.SocialActions.ensureProfile(official).wallet:0;
        S.weeklyPayment();assert.equal(state.treasury,0);
        if(official)assert.equal(setup.SocialActions.ensureProfile(official).wallet,previous+5);
        assert.equal(source.wallet,0);
    });
    test('higher grades also require network support in addition to mission counts',()=>{
        start('promotion');const s=U.ensure();s.status='member';s.grade=2;
        s.jobsCompleted=20;s.totalTribute=110;s.crimes=6;s.mission=null;
        S.staff();for(const rec of Object.values(S.state().gang)){rec.loyalty=5;rec.resentment=85;}
        assert(!U.canPromote());
        for(const rec of Object.values(S.state().gang)){rec.loyalty=80;rec.resentment=0;}
        assert(U.canPromote());
    });
    test('player-run mafia has a real treasury and selectable deputy',()=>{
        const {state,career}=becomeLeader('boss');assert.equal(career.status,'leader');
        S.staff();const old=state.deputyId;
        assert(S.chooseDeputy());
        assert.notEqual(state.deputyId,old);
        assert(!S.chooseDeputy());
    });
    test('orders spend actual treasury and never repeat in the same day',()=>{
        const {state}=becomeLeader('orders');
        state.treasury=60;
        const before=state.treasury;
        assert(S.memberOrder('relief'));assert.equal(state.treasury,before-6);
        assert(!S.memberOrder('relief'));assert.equal(state.treasury,before-6);
        assert(S.memberOrder('bribe'));assert.equal(state.treasury,before-12);
        assert(!S.memberOrder('bribe'));
        assert(S.memberOrder('collect'));
        assert(state.treasury>=before-12);
    });
    test('members with a genuine grievance can be reconciled, but the conflict is not erased by force',()=>{
        const {state}=becomeLeader('peace');const rival=S.rival(),record=state.gang[rival.id];assert(record);
        record.resentment=65;
        assert(S.memberOrder('peace'));
        assert.equal(record.resentment,53);
        assert(!S.memberOrder('peace'));
    });
    test('new boss can fund protection of real crew members from new Burner Lists',()=>{
        const {state}=becomeLeader('player-shield');const member=S.crew()[0];
        assert(member);
        state.treasury=12;state.protectionUntil=0;
        assert(!E.protectedFromList(member));
        assert(S.memberOrder('bribe'));
        const outcome=E.protectedFromList(member);
        assert.equal(E.protectedFromList(member),outcome,'bribed protection is not guaranteed');
        assert.equal(state.treasury,6);
        const outsider=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&!E.isNetworkPerson(p));
        assert(outsider && !E.protectedFromList(outsider));
        setup.WorldState.setClock(state.protectionUntil+1,8,0);
        assert(!E.protectedFromList(member));
    });
    test('an adult civilian can request real assistance after becoming familiar with the player',()=>{
        const {state}=becomeLeader('aid');
        const civilian=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&!E.isNetworkPerson(p));
        state.treasury=10;setup.SocialActions.changeRelation(civilian,{familiarity:25},{ignoreSocialCaps:true});
        const wallet=setup.SocialActions.ensureProfile(civilian),cash=wallet.wallet;
        const response=S.grantProtection(civilian);
        assert(response.text);assert.equal(wallet.wallet,cash+4);assert.equal(state.treasury,6);
        S.grantProtection(civilian);assert.equal(wallet.wallet,cash+4);
    });
    test('the criminal network leaves minors outside its duties, favours and recruitment',()=>{
        start('adult-only');
        assert(S.crew().every(p=>Number(p.age)>=18));
        assert(S.workerCount(setup.NPC.ensurePopulation())>=3);
        assert(!S.crew().some(p=>p.sex==='child'));
        const child=setup.NPC.ensurePopulation().find(p=>Number(p.age)<18);
        assert(!S.grantProtection(child).text.includes('4'));
    });
    test('thirty days of autonomous network activity preserve residents, workers and bounded memory',()=>{
        for(const seed of ['autonomous-a','autonomous-b']) {
            const {population}=start(seed,1),startCount=population.length;
            const identity=population.map(p=>p.id).join('|');
            const visits=new Set();
            for(let day=1;day<=30;day++) {
                setup.WorldState.setClock(day,1,0);
                setup.NPC.updateAllLocations();
                const contact=S.nightlyMember();
                if(contact?.state?.underworldBarVisit073===day)visits.add(contact.id);
                S.pulse();
                assert(S.workerCount(population)>=3,'Worker deficit on day '+day);
                assert.equal(population.length,startCount);
                assert.equal(population.map(p=>p.id).join('|'),identity);
                assert(S.state().stories.length<=24);
                assert(Object.values(S.state().gang).every(r=>r.loyalty>=0&&r.loyalty<=100&&r.resentment>=0&&r.resentment<=100));
            }
            assert(S.state().operations>=2,'Crime network must perform work autonomously');
            assert(visits.size>=1,'At least one existing member must visit');
        }
    });
    test('new workers remain in the persisted family after a simulated save/reload',()=>{
        const {population}=start('workforce-save');
        const workers=population.filter(p=>p.sex==='female'&&p.occupation==='escort'&&p.alive!==false);
        const families=workers.map(p=>[p.id,p.householdId,p.familyId]);
        const save=JSON.parse(JSON.stringify(State.variables));
        State.variables=save;
        const restored=setup.NPC.ensurePopulation();
        for(const [id,household,family] of families){
            const person=restored.find(p=>p.id===id);assert(person);
            assert.equal(person.occupation,'escort');
            assert.equal(person.householdId,household);
            assert.equal(person.familyId,family);
        }
        assert(S.workerCount(restored)>=3);
    });
    test('all four languages contain the new dialogue, leadership and aid labels',()=>{
        start('translations');
        for(const lang of ['en','fr','es','hu']){
            const source=setup.translations[lang];
            for(const key of ['underworld073.leaderOverview','underworld073.askLoyalty','underworld073.order.bribe','underworld073.protectionGranted'])
                assert(source[key]&& !source[key].includes('undefined'),lang+':'+key);
        }
    });
    // v0.3.94: the bar employs men too, and its texts agree with each person.
    test('a man working at the bar counts, and the texts agree with him',()=>{
        const {population}=start('men-at-the-bar');
        const man=population.find(p=>p.alive!==false&&p.sex==='male'&&Number(p.age)>=18&&p.occupation!=='escort');
        const before=S.workerCount(population);
        man.occupation='escort';
        assert.equal(S.workerCount(population),before+1);
        const previous=State.variables.settings?.soupirLanguage;
        try{
            setup.setLanguage('Français');
            assert.equal(setup.NPC.professionLabel(man),'Accompagnateur');
            const woman=population.find(p=>p.sex==='female'&&Number(p.age)>=18);
            woman.occupation='escort';
            assert.equal(setup.NPC.professionLabel(woman),'Accompagnatrice');
            const told=setup.t('underworld071.gossip.missed',{genders:{fav:'male'}});
            assert(told.includes('Le protégé')&&!told.includes('[['),told);
            setup.setLanguage('English');
            assert(setup.t('underworld071.gossip.found',{name:'X',genders:{fav:'female'}}).includes('protective of her'));
        }finally{if(previous)setup.setLanguage(previous);}
    });
}
