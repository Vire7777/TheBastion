/* v064: open goals and a continuing *housing* racket. The Lower District
 * street extortion event must remain a separate, untouched incident. */
export function registerOpenObjectivesHousingRacket064Tests(h) {
    const {testAt,assert,setup,resetExpeditionWorld}=h;
    let serial=24100;
    const test=(name,fn)=>testAt(serial++,`v064 open goals and housing racket: ${name}`,fn);
    function start(tag, day=15) {
        resetExpeditionWorld({day,hour:17,minute:0,locationId:10,money:100,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            housing:'none',bastionStatus:'resident',tasks:[],
            rngState:{version:1,seed:`v064:${tag}`,counters:{},persistent:{}}});
        const H=setup.Housing;
        const housing=H.configureResidence({type:'private',tenure:'rented',source:'lowerDistrict',
            riskProfile:'cheapTrap',condition:50,comfort:30,privacy:70,billing:{mode:'none',rate:0,periodDays:0}});
        return {H,housing,R:setup.HousingRacket,T:setup.Tasks};
    }
    function firstVisit(ctx,day=15) {
        setup.WorldState.setClock(day+4,18,0);
        ctx.housing.lastHomeEventDay=0;
        ctx.housing.homeEvent=null;
        ctx.H.maybeHomeEvent();
        assert(ctx.housing.homeEvent,'the same first-home story must appear');
        assert.equal(ctx.housing.homeEvent.type,'racket');
        return ctx.housing.homeEvent;
    }
    test('first housing schedules a visit, but no task is imposed before the encounter',()=>{
        const x=start('initial',12);
        assert.equal(x.R.ensure().firstHousingDay,12);
        assert.equal(x.R.ensure().nextVisitDay,16);
        assert(!setup.WorldState.tasks().some(t=>t.id===x.R.TASK_ID));
        const event=firstVisit(x,12);
        assert.equal(event.recurring,false);
        assert.equal(new Set(event.actorIds).size,3);
        assert(event.actorIds.every(id=>Number(x.R.person(id).age)>=18));
        assert(event.actorIds.every(id=>x.R.person(id).sex==='male'), 'the three collectors are men');
        assert(!event.actorIds.includes(x.R.ensure().bossId));
    });
    test('v313: a sitting councillor is not employed by the housing racket',()=>{
        const x=start('council-exclusion');
        const first=x.R.cast(x.housing);
        assert.equal(first.length,3);
        const selected=x.R.person(first[0]);
        const prior=selected.councilRole;
        try {
            selected.councilRole='councillor';
            const replacement=x.R.cast(x.housing);
            assert.equal(replacement.length,3);
            assert(!replacement.includes(selected.id));
            assert(replacement.every(id=>x.R.person(id).councilRole!=='councillor'));
        } finally {selected.councilRole=prior;}
    });
    test('street extortion and housing have distinct persistent casts',()=>{
        const x=start('street-distinct');
        const street=x.R.streetIds();
        const event=firstVisit(x);
        assert(event.actorIds.every(id=>!street.includes(id)));
        assert(event.actorIds.every(id=>!setup.LowerDistrict.hasExtortionTrait(x.R.person(id))),
            'home collectors must remain outside the street gang casting pool');
        assert.equal(x.R.ensure().crewIds.join(','),event.actorIds.join(','));
    });
    test('one payment creates an open task, does not end the problem or add a deadline',()=>{
        const x=start('pay');firstVisit(x);
        x.H.resolveHomeEvent('pay');
        const state=x.R.ensure();
        assert.equal(state.phase,'active');
        assert.equal(state.visits,1);
        const task=setup.WorldState.tasks().find(t=>t.id===x.R.TASK_ID);
        assert(task);
        assert.equal(task.status,'active');
        assert.equal(task.deadline,null);
        assert.equal(state.nextVisitDay,26);
        assert.equal(state.payments,3);
    });
    test('weekly demand reuses the same cast and never regenerates an anonymous crew',()=>{
        const x=start('revisit');firstVisit(x);
        const ids=x.housing.homeEvent.actorIds.slice();x.H.resolveHomeEvent('pay');
        setup.WorldState.setClock(25,12,0);x.housing.homeEvent=null;x.H.maybeHomeEvent();
        assert(!x.housing.homeEvent || x.housing.homeEvent.type!=='racket');
        setup.WorldState.setClock(26,12,0);x.housing.homeEvent=null;x.H.maybeHomeEvent();
        assert.equal(x.housing.homeEvent.type,'racket');
        assert.deepEqual(x.housing.homeEvent.actorIds,ids);
        assert.equal(x.housing.homeEvent.recurring,true);
    });
    test('three real consenting adult allies can end the extortion on a later visit',()=>{
        const x=start('friends');firstVisit(x);
        const gang=x.housing.homeEvent.actorIds.slice();x.H.resolveHomeEvent('pay');
        const population=setup.NPCState.population().filter(p=>p.age>=18&&p.alive!==false&&!gang.includes(p.id)&&p.id!==x.R.ensure().bossId);
        const friends=population.slice(0,3);assert.equal(friends.length,3);
        friends.forEach(p=>{p.playerRelation=p.playerRelation||{};p.playerRelation.trust=35;p.playerRelation.affinity=35;
            assert(x.R.friendEligible(p));x.R.askAlly(p);});
        assert.equal(x.R.supporters().length,3);
        setup.WorldState.setClock(x.R.ensure().nextVisitDay,18,0);
        x.housing.homeEvent=null;x.H.maybeHomeEvent();
        assert.equal(x.housing.homeEvent.type,'racket');
        assert(x.R.standWithFriends(x.housing,x.housing.homeEvent));
        assert.equal(x.R.ensure().phase,'resolved');
        assert.equal(setup.WorldState.tasks().find(t=>t.id===x.R.TASK_ID).status,'completed');
        setup.WorldState.setClock(70,18,0);x.housing.homeEvent=null;x.H.maybeHomeEvent();
        assert(!x.housing.homeEvent || x.housing.homeEvent.type!=='racket');
    });
    test('boss is a different adult NPC and one-time agreement resolves the open case',()=>{
        const x=start('boss');firstVisit(x);x.H.resolveHomeEvent('pay');
        const boss=x.R.person(x.R.ensure().bossId);
        assert(x.R.adult(boss));assert(!x.R.ensure().crewIds.includes(boss.id));
        x.R.ensure().bossKnown=true;
        x.housing.homeEvent={type:'racket',resolved:false,actorIds:x.R.ensure().crewIds.slice(),day:19};
        const response=x.R.askBoss(boss,'pay');
        assert(response.text);
        assert.equal(x.R.ensure().phase,'resolved');
        assert.equal(x.R.ensure().resolution,'paidBoss');
        assert.equal(x.housing.homeEvent.resolved,true,'the pending weekly visit is cancelled after settlement');
    });
    test('job and upper-district goals have no time limit and do not reveal solutions',()=>{
        const x=start('goals');
        x.T.syncOpenGoals();
        const work=setup.WorldState.tasks().find(t=>t.id==='goal:firstJob');
        assert(work && work.deadline===null);
        x.T.syncUpperGoal064(true);
        const upper=setup.WorldState.tasks().find(t=>t.id==='goal:upperAccess');
        assert(upper && upper.deadline===null);
        for(const lang of ['fr','en','es','hu']){
            assert(setup.translations[lang]['goal064.racket.title']);
            const description=setup.translations[lang]['goal064.racket.description'];
            assert(description && !/combat|friendship|fight|persuad|persuasi|amigos|chef|25 tokens/i.test(description));
        }
    });
    test('career resignation removes the aspiration instead of marking failure',()=>{
        start('resign');
        const id='goal:career:central:market';
        setup.Tasks.goal(id,'goal064.career.title','goal064.career.description',4,{grade:'4'});
        assert(setup.Tasks.withdrawOpenGoal(id,'resigned'));
        assert(!setup.WorldState.tasks().some(t=>t.id===id));
        assert(!setup.WorldState.tasks().some(t=>t.id===id&&t.status==='failed'));
    });
    test('career goals use the actual localized last rank instead of a guessed number',()=>{
        start('rank');
        const market=setup.Tasks.careerFinalRank064({district:'central',type:'market',state:setup.CentralSquare.ensure(),grade:0});
        const courier=setup.Tasks.careerFinalRank064({district:'central',type:'courier',state:setup.CentralSquare.ensure(),grade:0});
        const guard=setup.Tasks.careerFinalRank064({district:'entranceBarracks',type:'default',grade:0});
        const inspector=setup.Tasks.careerFinalRank064({district:'councilHouse',type:'inspector',grade:1});
        assert.equal(market.number,setup.CentralSquare.MARKET_GRADES.length-1);
        assert.equal(courier.number,setup.CentralSquare.COURIER_GRADES.length-1);
        assert.equal(guard.number,setup.EntranceBarracks.GRADES.length-1);
        assert.equal(inspector.number,4);
        assert.equal(setup.t(market.nameKey).length>3,true);
    });
    test('replacing a dead racketeer recasts only the unavailable role, not the street gang',()=>{
        const x=start('loss');firstVisit(x);
        const old=x.R.ensure().crewIds.slice();
        x.R.person(old[1]).alive=false;
        const next=x.R.cast(x.housing);
        assert.equal(next.length,3);
        assert.equal(new Set(next).size,3);
        assert(!next.includes(old[1]));
        assert(next.includes(old[0]) && next.includes(old[2]));
        assert(next.every(id=>!x.R.streetIds().includes(id)));
    });
    test('the gang boss must be discovered through a real trusted informant',()=>{
        const x=start('informant');firstVisit(x);x.H.resolveHomeEvent('pay');
        const boss=x.R.person(x.R.ensure().bossId);assert(boss);
        const informant=setup.NPCState.population().find(p=>x.R.informantEligible(p));
        assert(informant,'a genuinely eligible informant should exist');
        assert.equal(x.R.ensure().bossKnown,false);
        informant.playerRelation=informant.playerRelation||{};
        informant.playerRelation.trust=20;informant.playerRelation.familiarity=15;
        const answer=x.R.askInformant(informant);
        assert(answer && answer.text);
        assert.equal(x.R.ensure().bossKnown,true);
        assert.equal(x.R.ensure().bossId,boss.id);
    });
    test('replacing a missing boss resets knowledge of that identity',()=>{
        const x=start('boss-missing');firstVisit(x);
        const state=x.R.ensure();const old=state.bossId;
        setup.UnderworldCareer.boss(); // Canonical network casting before its chief is lost.
        state.bossKnown=true;x.R.person(old).alive=false;
        assert(setup.UnderworldCareer.resolveSuccession());
        x.R.cast(x.housing);
        assert(state.bossId && state.bossId!==old);
        assert.equal(state.bossKnown,false);
    });

}
