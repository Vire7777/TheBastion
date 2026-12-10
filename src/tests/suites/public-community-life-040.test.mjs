/* v040: actual public gatherings, Gazette observation and optional schedules. */
export function registerPublicCommunity040Tests(h) {
    const {testAt,assert,setup,State,context,resetExpeditionWorld}=h;
    let serial=11200;
    const test=(title,fn)=>testAt(serial++,`v040 public: ${title}`,fn);
    const fresh=(seed='public040')=>{
        resetExpeditionWorld({day:2,hour:9,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        State.passage='BastionCentralSquare';
        setup.NPC.updateAllLocations();
        return setup.CommunityLife;
    };
    const onTime=(C,p,minute=15)=>{
        setup.WorldState.setClock(p.day,p.hour,minute);
        setup.WorldState.setLocationId(p.locationId||4);
        const room=setup.World.location(p.locationId||4);
        State.passage=room && room.passage||'BastionCentralSquare';
        setup.NPC.updateAllLocations();
        C.tick();
    };
    test('the first scripted satire has a real future date and location',()=>{
        const C=fresh('launch');const p=C.prepare();
        assert(p && p.type==='satire');assert.equal(p.day,8);
        assert.equal(p.hour,18);assert.equal(p.locationId,4);
        assert.equal(p.status,'announced');
        assert.equal(p.noticeKnown,false);
        assert(!setup.WorldState.has('communityGatherings040'));
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)));
        assert(!setup.EventLedger.knows(`${p.id}:noticeRead`,'player'));
    });
    test('the Gazette carries a published factual notice in capped real articles',()=>{
        const C=fresh('gazette');const p=C.prepare();
        const entries=setup.Rumours.gazetteEntries();
        assert(entries.length>=3&&entries.length<=5);
        const notice=entries.find(f=>f.id===`public040:notice:${p.id}`);
        assert(notice);
        assert(notice.values.date&&notice.values.time==='18:00');
        assert.equal(p.noticeKnown,false);
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)));
    });
    test('the player diary changes ONLY after a visibly displayed Gazette',()=>{
        const C=fresh('seenGazette');const p=C.prepare();
        const entries=setup.Rumours.gazetteEntries();
        C.onGazetteDisplayed(entries);
        assert.equal(p.noticeKnown,false);
        assert.equal(setup.WorldState.tasks().length,0);
        const old=context.document.querySelector;
        context.document.querySelector=selector=>selector==='.rumour-gazette-list'?{isConnected:true}:null;
        try{C.onGazetteDisplayed(entries);}finally{context.document.querySelector=old;}
        assert.equal(p.noticeKnown,true);
        const task=setup.WorldState.tasks().find(t=>t.id===C.taskId(p));
        assert(task&&task.meetingDay===8&&task.locationId===4&&task.deadline.day===8);
        assert.equal(task.status,'active');
        assert(setup.EventLedger.knows(`${p.id}:noticeRead`,'player'));
        assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
    });
    test('street rumour discovery also waits for the modal to be visible',()=>{
        const C=fresh('rumour');const p=C.prepare();
        const result={candidate:{id:`public040:notice:${p.id}`}};
        C.onRumourDisplayed(result);assert(!p.noticeKnown);
        const old=context.document.querySelector;
        context.document.querySelector=selector=>selector==='.rumour-listen-lead'?{isConnected:true}:null;
        try{C.onRumourDisplayed(result);}finally{context.document.querySelector=old;}
        assert(p.noticeKnown);
        assert.equal(setup.WorldState.tasks().filter(x=>x.id===C.taskId(p)).length,1);
    });
    test('the gathering uses real inhabitants physically present on the day',()=>{
        const C=fresh('present');const p=C.prepare();onTime(C,p);
        assert.equal(p.status,'happening');
        assert(p.actorIds.length>=2);
        const present=new Set(C.people(p.locationId).map(x=>x.id));
        assert(p.actorIds.every(id=>present.has(id)));
        assert(p.participants.every(id=>present.has(id)));
        assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
        assert(C.getReady({locationId:p.locationId}));
    });
    test('the player can encounter a public event without any Gazette notice',()=>{
        const C=fresh('walkup');const p=C.prepare();
        onTime(C,p);
        assert(!p.noticeKnown);
        const instance=setup.ContextEvents.checkNow({source:'smallAction',completed:true,
            locationId:p.locationId,passage:State.passage});
        assert(instance && instance.planId===p.id);
    });
    test('wrong place and wrong day never make a scheduled public gathering available',()=>{
        const C=fresh('wrongPlace');const p=C.prepare();
        assert(!C.getReady({locationId:4}));
        onTime(C,p);assert(!C.getReady({locationId:10}));
        setup.WorldState.setLocationId(10);
        assert(!C.getReady({locationId:10}));
    });
    test('a Gazette read is not the same as attending the event',()=>{
        const C=fresh('readNotAttended');const p=C.prepare();
        C.discover(p,'gazette');assert(p.noticeKnown&&!p.seenByPlayer);
        onTime(C,p);
        setup.WorldState.setClock(p.day,p.hour+3,0);
        C.tick();
        assert.equal(p.status,'finished');
        assert.equal(p.seenByPlayer,false);
        assert(!setup.EventLedger.knows(`${p.id}:ended`,'player'));
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)&&t.status==='active'));
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)&&t.status==='failed'));
    });
    test('an entirely skipped time window never casts actors present in the future',()=>{
        const C=fresh('skip');const p=C.prepare();
        setup.WorldState.setClock(23,17,0);setup.NPC.updateAllLocations();
        C.tick();
        assert.equal(p.status,'lapsed');
        assert(!setup.EventLedger.findRecord(`${p.id}:began`));
        assert(!setup.EventLedger.findRecord(`${p.id}:ended`));
    });
    test('the performance scene has actual choices and private firsthand knowledge',()=>{
        const C=fresh('scene');const p=C.prepare();onTime(C,p);
        const instance={instanceId:`${p.id}:test`,planId:p.id,context:{locationId:4},actorIds:p.actorIds.slice()};
        let modalTitle='',buttons=[];
        const oldOpen=setup.ContextEvents.openScene,oldAdd=setup.ContextEvents.addButton;
        setup.ContextEvents.openScene=(title,render)=>{modalTitle=title;render(context.document.createElement('div'));};
        setup.ContextEvents.addButton=(container,label,fn)=>{buttons.push({label,fn});};
        try{C.open(instance);}finally{setup.ContextEvents.openScene=oldOpen;setup.ContextEvents.addButton=oldAdd;}
        assert(modalTitle && buttons.length===4,`title ${modalTitle}, buttons ${buttons.length}`);
        assert(p.seenOnSite&&p.seenByPlayer);
        assert(setup.EventLedger.knows(`${p.id}:playerPresent`,'player'));
        assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
    });
    test('watching a public performance is a completed real-time choice, not a mandatory quest',()=>{
        const C=fresh('choose');const p=C.prepare();onTime(C,p);
        p.seenOnSite=true;p.seenByPlayer=true;
        const inst={planId:p.id,actorIds:p.actorIds.slice()};
        const oldShow=setup.ContextEvents.showResult,oldAdvance=setup.GameTime.advance;
        let result;
        setup.ContextEvents.showResult=(_instance,detail)=>(result=detail);
        setup.GameTime.advance=()=>{};
        try{C.resolve(inst,'watch');}finally{setup.ContextEvents.showResult=oldShow;setup.GameTime.advance=oldAdvance;}
        assert(result&&result.outcome==='witnessed');
        assert.equal(p.choice,'watch');
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)));
    });
    test('both supporting and contesting the satirists use actual player skills',()=>{
        const C=fresh('intervene');const p=C.prepare();onTime(C,p);p.seenOnSite=true;
        const oldShow=setup.ContextEvents.showResult,oldAdvance=setup.GameTime.advance;
        let result;setup.ContextEvents.showResult=(_i,d)=>(result=d);setup.GameTime.advance=()=>{};
        try{C.resolve({planId:p.id,actorIds:p.actorIds.slice()},'oppose');}
        finally{setup.ContextEvents.showResult=oldShow;setup.GameTime.advance=oldAdvance;}
        assert(result&&result.details.publicChoice==='oppose');
        assert.equal(result.details.skill,'persuasion');
        assert(['good','bad'].includes(result.tone));
    });
    test('all nine categories have authored copy in four game languages',()=>{
        const C=fresh('translations');
        for(const language of ['en','fr','es','hu']){
            const dictionary=setup.translations[language];
            for(const type of C.TYPES){
                for(const ending of ['title','scene','result.witnessed','result.join_success','result.oppose_failure']){
                    assert(dictionary[`public040.${type}.${ending}`],`${language}:${type}.${ending}`);
                }
                if(type!=='humSilence')assert(dictionary[`public040.${type}.gazette`]);
            }
        }
    });
    test('an unannounced Bourdon silence never creates a future Gazette task',()=>{
        const C=fresh('hum');const s=C.section();
        s.plans=[];
        const today=setup.WorldState.currentDay();
        const p={id:'public040:hum-test',type:'humSilence',day:today,hour:15,
            locationId:0,begin:C.absolute(today,15),end:C.absolute(today,17,15),
            status:'announced',actorIds:[],participants:[],noticePublished:false,
            noticeKnown:false,seenByPlayer:false};
        s.plans.push(p);
        assert(!C.includeGazette([],[]).length);
        setup.WorldState.setClock(today,15,1);C.tick();
        assert.equal(p.status,'happening');
        assert.equal(C.humSilentNow(),true);
        assert(!p.noticeKnown);
        assert.equal(setup.WorldState.tasks().length,0);
        assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
        setup.WorldState.setClock(today,18,0);C.tick();
        assert.equal(C.humSilentNow(),false);
    });
    test('an organizer-free performance cannot conjure a crowd',()=>{
        const C=fresh('noCrowd');const p=C.prepare();
        const old=setup.NPC.presentAt;
        setup.NPC.presentAt=()=>[];
        try{setup.WorldState.setClock(p.day,p.hour,0);C.tick();
            assert.equal(p.status,'cancelled');
            assert(!setup.EventLedger.findRecord(`${p.id}:began`));
        }finally{setup.NPC.presentAt=old;}
    });
    test('a later Gazette recap can inform the player of an unattended spectacle',()=>{
        const C=fresh('recap');const p=C.prepare();onTime(C,p);
        setup.WorldState.setClock(p.day,p.hour+3,0);C.tick();
        assert.equal(p.status,'finished');
        assert(!setup.EventLedger.knows(`${p.id}:ended`,'player'));
        const recapId=`public040:recap:${p.id}`;
        assert(setup.Rumours.candidates(0,'gazette').some(x=>x.id===recapId));
        C.onGazetteDisplayed([{id:recapId}]);
        assert(!setup.EventLedger.knows(`${p.id}:ended`,'player'));
        const old=context.document.querySelector;
        context.document.querySelector=selector=>selector==='.rumour-gazette-list'?{}:null;
        try{C.onGazetteDisplayed([{id:recapId}]);}finally{context.document.querySelector=old;}
        assert(setup.EventLedger.knows(`${p.id}:ended`,'player'));
        assert(!setup.WorldState.tasks().some(t=>t.id===C.taskId(p)));
    });
    test('all nine public themes can play out without the player over 120 days',()=>{
        const C=fresh('tenPublic');const report=[];
        for(let index=0;index<9;index++){
            const p=C.prepare();assert(p);
            setup.WorldState.setClock(p.day,p.hour,15);
            setup.WorldState.setLocationId(p.locationId||4);
            setup.NPC.updateAllLocations();C.tick();
            assert.equal(p.status,'happening',`${p.type} did not begin`);
            const present=C.people(p.locationId||4);
            assert(p.type==='humSilence'||p.actorIds.every(id=>present.some(x=>x.id===id)));
            setup.WorldState.setClock(p.day,p.hour+Math.floor(C.spec(p.type).duration/60)+1,0);
            C.tick();
            assert.equal(p.status,'finished',`${p.type} did not end`);
            assert(!setup.EventLedger.knows(`${p.id}:began`,'player'));
            assert(!setup.EventLedger.knows(`${p.id}:ended`,'player'));
            report.push(p.type);
        }
        assert.equal(new Set(report).size,9);
        assert(report.includes('humSilence')&&report.includes('fauna')&&report.includes('satire'));
    });
    test('the Haven patch is never misrepresented as supplying its absent bestiary',()=>{
        const C=fresh('lore');
        assert(C.TYPES.includes('fauna'));
        assert(setup.t('public040.fauna.scene',{count:2,place:'Square'}).includes('Voilard'));
        assert(!String(setup.t('public040.fauna.scene')).includes('Haven patch'));
    });
}
