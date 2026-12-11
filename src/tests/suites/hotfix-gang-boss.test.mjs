/* v0.2.102 — user-reproduced underworld whisper crash, recruitment goal and meals. */
export function registerHotfix102Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    const S=setup.UnderworldSociety,R=setup.UnderworldRecruitment;
    const C=setup.CommunalRestaurant;
    let seq=0;
    const test=(name,fn)=>testAt(38000+(++seq),`v102 hotfix: ${name}`,fn);
    function start(tag,day=17,hour=1,locationId=10) {
        resetExpeditionWorld({day,hour,minute:0,locationId,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v102:'+tag,counters:{},persistent:{}}});
        State.passage=locationId===10?'BastionLowerBar':'BastionCommunalRestaurant';
        setup.NPC.updateAllLocations();
    }
    const forced=(fn)=>{
        const original=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:true,outcome:'success'});
        try{return fn();}finally{setup.InteractionResolution.resolve=original;}
    };
    function introduced(tag) {
        start(tag);
        const person=E.barContact();
        assert(person&&E.isNetworkPerson(person));
        const scene=R.state();
        scene.scene={contactId:person.id,type:'fee',stage:'fee',targetId:null,
            fee:3,moneyTaken:0,verified:false,originDay:U.day()};
        const response=R.finish(person,'introduced',{method:'recognizedScam',respect:5});
        assert(response&&response.text&&E.introduced()&&U.known());
        return U.ensure();
    }
    test('asking the boss about gang tensions never dereferences a missing gang record',()=>{
        start('whisper-boss');
        const boss=U.boss();assert(E.isNetworkPerson(boss));
        S.staff();assert.equal(S.state().gang[boss.id],undefined);
        const answer=forced(()=>S.inspectWhisper(boss));
        assert(answer&&answer.text===setup.t('underworld073.whisperLeader',{name:U.name(boss)}));
        assert.equal(S.state().gang[boss.id],undefined,'no fake gang entry for the boss');
        assert(S.inspectWhisper(boss).text===setup.t('underworld073.tomorrow'));
    });
    test('real gang members still give their own loyal or resentful answer',()=>{
        start('whisper-crew');const person=S.staff()[0];assert(person);
        S.state().gang[person.id].resentment=71;
        const answer=forced(()=>S.inspectWhisper(person));
        assert.equal(answer.text,setup.t('underworld073.whisperDanger',{name:U.name(person)}));
    });
    test('successful introduction immediately writes a no-deadline task to the normal ledger',()=>{
        const s=introduced('invited');
        const t=setup.WorldState.tasks().find(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId);
        assert(t&&t.status==='active'&&t.type==='openGoal');
        assert.equal(t.deadline,null);
        assert.equal(t.locationId,10);
        assert.equal(t.descriptionValues.dateDay,s.invitedDay);
        assert.equal(s.metBoss,false);
        assert(!setup.WorldState.tasks().some(t=>t.id===U.TASK_ID));
    });
    test('a waiting task is restored from an older save when open goals resynchronize',()=>{
        const s=introduced('migration');
        const tasks=setup.WorldState.tasks();
        tasks.splice(tasks.findIndex(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId),1);
        setup.Tasks.syncOpenGoals();
        assert(tasks.some(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId&&t.status==='active'));
        assert.equal(tasks.filter(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId).length,1);
    });
    test('returning to the bar for an escort does not complete the audience',()=>{
        const s=introduced('escort');
        setup.WorldState.setClock(s.invitedDay,1,0);
        setup.NPC.updateAllLocations();
        const V=setup.UnderworldVenues;
        assert(V&&U.barOpen());
        const originalTravel=setup.World.travel;
        setup.World.travel=id=>{setup.World.arrive(id);State.passage='BastionUpperDistrict';};
        try{assert(V.escort());}finally{setup.World.travel=originalTravel;}
        assert.equal(s.metBoss,false);
        assert.equal(setup.WorldState.tasks().find(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId).status,'active');
        const originalModal=setup.GameModal.open;
        setup.GameModal.open=()=>true;
        try{assert(V.meet());}finally{setup.GameModal.open=originalModal;}
        assert(s.metBoss);
        assert.equal(setup.WorldState.tasks().find(t=>t.id===U.INTRO_TASK_PREFIX+s.bossId).status,'completed');
    });
    test('a gang boss succession withdraws an obsolete pending invitation',()=>{
        const s=introduced('changed-boss');
        const oldId=s.bossId, oldTask=U.INTRO_TASK_PREFIX+oldId;
        // Only an actual documented change can make the old appointment obsolete.
        s.bossKnown=false;s.invitedDay=0;s.bossId=null;
        U.syncIntroductionTask();
        assert(!setup.WorldState.tasks().some(t=>t.id===oldTask&&t.status==='active'));
    });
    test('a non-introduced outsider never acquires a secret boss from the Tasks panel',()=>{
        start('secret');
        assert(!U.known());
        setup.Tasks.syncOpenGoals();
        assert(!U.known());
        assert(!setup.WorldState.tasks().some(t=>t.id.startsWith(U.INTRO_TASK_PREFIX)));
    });
    test('lunch does not consume the evening communal meal allowance',()=>{
        start('communal',12,12,9);
        const noon=C.mealPurchaseContext();assert(noon&&noon.window==='midday');
        noon.state.mealsTaken[noon.key]=true;
        assert.equal(C.mealPurchaseContext(),null,'same service is limited');
        setup.WorldState.setClock(12,17,30);
        const night=C.mealPurchaseContext();
        assert(night&&night.window==='evening'&&night.key!==noon.key);
        assert.equal(night.state.mealsTaken[night.key],undefined);
    });
    test('two actual paid meals can be taken on the same day in different services',()=>{
        start('two-real-meals',19,12,9);
        const original={perform:C.perform,queue:C.queueMinutes,refresh:C.refresh,
            poisoning:setup.Survival.maybeFoodPoisoning,refreshUI:setup.Survival.refreshUI};
        C.perform=()=>({interrupted:false});
        C.queueMinutes=()=>15;
        C.refresh=()=>true;
        setup.Survival.maybeFoodPoisoning=()=>false;
        setup.Survival.refreshUI=()=>{};
        try {
            assert(C.eatMeal());
            assert(C.ensure().mealsTaken['19:midday']);
            setup.WorldState.setClock(19,18,0);
            assert(C.eatMeal());
            assert(C.ensure().mealsTaken['19:evening']);
        } finally {
            C.perform=original.perform;C.queueMinutes=original.queue;
            C.refresh=original.refresh;
            setup.Survival.maybeFoodPoisoning=original.poisoning;
            setup.Survival.refreshUI=original.refreshUI;
        }
    });
    test('communal and Lower District restaurant rules are distinct and translated in four languages',()=>{
        start('meal-copy',12,12,9);
        for(const lang of ['fr','en','es','hu']){
            assert(setup.translations[lang]['restaurant.meal.serviceGuide'].includes('6'));
            assert(setup.translations[lang]['restaurant.meal.serviceUsed']);
            assert(setup.translations[lang]['underworld102.audience.title']);
            assert(setup.translations[lang]['underworld102.audience.description'].includes('{date}'));
            assert(setup.translations[lang]['underworld073.whisperLeader']);
        }
        assert(!/restaurantMeals\s*(?:>=|===|>)/.test(String(setup.LowerDistrict.eatRestaurantMeal)),
            'the clandestine venue has no one-meal-per-day restriction');
    });
}
