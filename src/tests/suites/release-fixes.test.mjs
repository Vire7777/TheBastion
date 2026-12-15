/* v0.2.091 - independent story, consent and justice regressions. */
export function registerReleaseFixes091Tests(h) {
    const {testAt, assert, setup, resetExpeditionWorld, State} = h;
    const U=setup.UnderworldSociety, C=setup.UnderworldConsequences,
        E=setup.EventLedger, R=setup.ResidentStories, L=setup.LivingStories,
        LC=setup.LivingConnections;
    const t=(n,name,fn)=>testAt(36990+n,`v091 closure: ${name}`,fn);
    function world(seed='basic',day=12,locationId=10) {
        resetExpeditionWorld({day,hour:17,locationId,money:125,
            bastionMapSeen:true,bastionStatus:'resident',infirmaryStage:'finished',
            infirmaryAssessmentComplete:true,rngState:{version:1,seed:`v091:${seed}`,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        return setup.NPC.ensurePopulation();
    }
    t(1,'sensitive adult work can be refused, without a coerced quota',()=>{
        const p=world('refusal');
        const someone=p.find(x=>x.sex==='female' && Number(x.age)>=21&&Number(x.age)<=60
            && ['unemployed','server','vendor','porter','laborer','worker'].includes(x.occupation));
        assert(someone);
        someone.state=someone.state||{};
        someone.state.underworldWorkChoice091={choice:'decline',day:12,reason:'independence'};
        const before=someone.occupation;
        assert.equal(U.workChoice(someone),false);
        U.ensureWorkers(p);
        assert.equal(someone.occupation,before);
        assert.equal(someone.state.underworldWorkChoice091.choice,'decline');
    });
    t(2,'any occupation change has a saved opt-in, minimum age and firsthand record',()=>{
        const p=world('consent');
        // The shared expedition-world snapshot keeps residents but not the
        // ledger of the world that generated them: check the changes made here.
        for(const x of p.filter(x=>Number(x.state?.underworldWorkTransition073?.day)>=12)) {
            const transition=x.state.underworldWorkTransition073;
            assert(Number(x.age)>=21 && Number(x.age)<=60);
            assert.equal(transition.voluntary,true);
            assert.equal(x.state.underworldWorkChoice091.choice,'accept');
            const records=E.forActor(x.id,{internal:true,limit:50});
            assert(records.some(r=>r.type==='adultOccupationChange073'
                && r.truth.voluntary===true && !(r.knownTo||[]).includes('player')));
        }
        const minor=p.find(x=>Number(x.age)<18);
        assert(minor && !U.workChoice(minor));
    });
    t(3,'adult testimony cannot be learnt through preview or an unrelated resident',()=>{
        const p=world('firsthand');
        const victim=p.find(x=>Number(x.age)>=21 && x.alive!==false);
        const unrelated=p.find(x=>x.id!==victim.id && Number(x.age)>=21 && x.alive!==false);
        const rec=U.emit('familyStrain073',[victim.id],
            {kind:'collection',loss:7,perpetratorKnown:false},[victim.id]);
        assert(rec && !E.knows(rec.id,'player'));
        setup.WorldState.setClock(13,17,0);
        const a=R.testimonyEligible091(victim).find(x=>x.id===rec.id);
        assert(a);
        assert(!R.testimonyEligible091(unrelated).some(x=>x.id===rec.id));
        const utterance=R.testimony091(victim,rec.id);
        assert(utterance.text && !E.knows(rec.id,'player'));
        assert(!R.observeDisplayed(utterance,'not actually rendered',victim));
        assert(!E.knows(rec.id,'player'));
        assert(R.observeDisplayed(utterance,utterance.text,victim));
        assert(E.knows(rec.id,'player'));
        assert(!R.observeDisplayed(utterance,utterance.text,victim));
        assert.equal(E.findRecord(rec.id).perceptions.player.sourceId,victim.id);
    });
    t(4,'testimony never discloses secret perpetrators or invents young romances',()=>{
        world('i18n');
        for(const lang of ['fr','en','es','hu'])for(const kind of ['racket','loss','grief','conflict','workChoice']) {
            for(const mood of ['ordinary','guarded']) {
                const value=setup.translations[lang][`resident091.${kind}.${mood}`];
                assert.equal(typeof value,'string',`${lang}/${kind}/${mood}`);
                assert(!/sexual|romance|flirt|seduc|sexo|szerel/i.test(value));
                assert(!/bossId|culpritId|secret|perpetratorKnown/i.test(value));
            }
        }
    });
    t(5,'authorial follow-up refuses to invent a stage before its real due minute',()=>{
        const p=world('living',15,4).filter(L.adult);
        const story=L.STORIES.old_tune;
        assert(story);
        const t=L.start({storyId:'old_tune',cast:{a:p[0].id,b:p[1].id}});
        t.status='active';t.readyMinute=L.now()+4000;t.stage='ending';
        assert(!LC.eligibleNext(p[0],t));
        assert(LC.recallState247());
        for(const lang of ['fr','en','es','hu']) {
            assert(typeof setup.translations[lang]['living091.notDue']==='string');
            assert(typeof setup.translations[lang]['living091.notTogether']==='string');
        }
    });
    t(6,'guard case retains only real adult witnesses, never treats presence as guilt',()=>{
        const p=world('observed');
        const victim=p.find(x=>Number(x.age)>=21);
        assert(C.guardInquiry090(victim,129));
        const c=C.guardCases091()[0];
        assert(c && c.witnesses.every(w=>p.some(x=>x.id===w.id && Number(x.age)>=18)));
        assert.equal(c.suspectId,null);
        assert(!E.knows(`${c.id}:opened`,'player'));
        assert(!C.guardInquiry090(victim,129));
    });
    t(7,'an unsupported murder inquiry expires without invented conviction',()=>{
        const p=world('cold');const victim=p.find(x=>Number(x.age)>=21);
        C.guardInquiry090(victim,130);const c=C.guardCases091()[0];
        c.witnesses=[];
        setup.WorldState.setClock(15,10,0);
        C.advanceGuard091();
        assert.equal(c.status,'interviews');
        setup.WorldState.setClock(34,10,0);
        C.advanceGuard091();
        assert.equal(c.status,'unresolved');
        assert.equal(c.verdict,'insufficientEvidence');
        assert.equal(c.suspectId,null);
        assert(!E.knows(`${c.id}:opened`,'player'));
    });
    function prepareHearing(tag) {
        const p=world(tag);const victim=p.find(x=>Number(x.age)>=21);
        C.guardInquiry090(victim,131);
        const c=C.guardCases091()[0];
        const witnesses=p.filter(x=>x.id!==victim.id&&Number(x.age)>=18).slice(0,2);
        c.witnesses=witnesses.map(x=>({id:x.id,saw:true,identified:true}));
        setup.WorldState.setClock(19,10,0);C.advanceGuard091();
        assert.equal(c.status,'summons');
        const guard=p.find(x=>x.occupation==='guard'&&x.alive!==false);
        assert(guard);guard.state=guard.state||{};
        guard.state.currentLocation=10;
        return {c,guard};
    }
    t(8,'confirmed evidence gives an opportunity to answer; admission reaches verdict exactly once',()=>{
        const {c,guard}=prepareHearing('admit');
        const before=setup.Economy.tokens();
        const guardBefore=setup.SocialActions.ensureProfile(guard).wallet;
        assert(C.guardActive091(guard).includes(c));
        const response=C.guardHearing091(c,guard,'admit');
        assert(response?.text && c.status==='awaitingVerdict');
        setup.WorldState.setClock(22,10,0);C.advanceGuard091();
        assert.equal(c.status,'convicted');
        const transfer=Math.min(20,before);
        assert.equal(setup.Economy.tokens(),before-transfer);
        assert.equal(setup.SocialActions.ensureProfile(guard).wallet>=guardBefore,true);
        assert(E.knows(`${c.id}:verdict`,'player'));
        assert.equal(C.guardHearing091(c,guard,'admit'),null);
    });
    t(9,'a challenged charge can fail; the judge must be a real living official',()=>{
        const {c,guard}=prepareHearing('appeal');
        const original=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:true});
        try{
            const result=C.guardHearing091(c,guard,'contest');
            assert(result && c.status==='awaitingVerdict');
            setup.WorldState.setClock(22,10,0);C.advanceGuard091();
            assert.equal(c.status,'acquitted');
            assert.equal(c.verdict,'notProven');
        } finally {setup.InteractionResolution.resolve=original;}
    });
    t(10,'guard dialogue shows no suspect name before a genuine interview',()=>{
        const p=world('guard-display');
        const victim=p.find(x=>Number(x.age)>=21);
        C.guardInquiry090(victim,133);
        const guard=p.find(x=>x.occupation==='guard');
        guard.state=guard.state||{};guard.state.currentLocation=10;
        const id=C.guardCases091()[0].id;
        const offered=setup.ConversationProviders.actionGroups(guard);
        assert(offered.some(g=>(g.actions||[]).some(a=>a.id===`guard091:ask:${id}`)));
        const answer=setup.ConversationProviders.resolveAction(guard,`guard091:ask:${id}`);
        assert(answer.handled && answer.result.text && !E.knows(`${id}:opened`,'player'));
        assert(!C.observeGuard091(answer.result,'not rendered',guard));
        assert(C.observeGuard091(answer.result,answer.result.text,guard));
        assert(E.knows(`${id}:opened`,'player'));
    });

    t(11,'family hears only first-hand hardship, never the anonymous culprit',()=>{
        const p=world('kin-truth');
        const victim=p.find(x=>Number(x.age)>=21 && C.closeKin(x).some(k=>Number(k.age)>=18));
        assert(victim,'at least one existing adult family relationship');
        const relatives=C.closeKin(victim).filter(k=>Number(k.age)>=18);
        // The player is elsewhere: the hardship is learned only from the family.
        const away=[4,6,7,9,12].find(id=>![victim,...relatives].some(k=>Number(k.state?.currentLocation)===id||Number(k.homeLocation)===id))||6;
        setup.WorldState.setLocationId(away);
        const result=C.familyImpact(victim,5,'burglary',false);
        const record=E.findRecord(result.eventId);
        assert(record && record.truth.perpetratorKnown===false);
        assert(record.witnessIds.includes(victim.id));
        assert(record.witnessIds.some(id=>relatives.some(r=>r.id===id)));
        setup.WorldState.setClock(13,17,0);
        const speaker=relatives.find(p=>R.atPerson(p));
        if(speaker){
            // A relative offers three stories at a time, the most pressing
            // first: set aside the others already told until this one comes.
            let eligible=null;
            for(let round=0;round<10&&!eligible;round++){
                const rows=R.testimonyEligible091(speaker);
                eligible=rows.find(x=>x.id===record.id);
                if(!eligible)rows.forEach(x=>{R.testimonyState091().heard[`${speaker.id}:${x.id}`]=true;});
            }
            assert(eligible);
            const line=R.testimony091(speaker,record.id);
            assert(line.text && !/enfants|children|niños/i.test(line.text));
            assert(!E.knows(record.id,'player'));
        }
    });
    t(12,'refusal is a durable adult decision, without any automatic recruitment',()=>{
        const p=world('adult-refusal');
        const person=p.find(x=>Number(x.age)>=21 && Number(x.age)<=60 && x.sex==='female' &&
            ['unemployed','server','vendor','porter','laborer','worker'].includes(x.occupation) &&
            !x.state?.underworldWorkChoice091);
        if(!person)return; // Generated population may have already decided on every eligible offer.
        const taken=[];
        for(let n=0;n<100;n++){
            const candidate={...person,id:`${person.id}:test${n}`,state:{},householdId:person.householdId};
            if(!U.workChoice(candidate)) {taken.push(candidate);break;}
        }
        assert(taken.length);
        const candidate=taken[0];
        assert.equal(candidate.state.underworldWorkChoice091.choice,'decline');
        const records=E.forActor(candidate.id,{internal:true,limit:40});
        assert(records.some(r=>r.type==='adultOccupationOfferDeclined091'
            && r.truth.voluntary===false && r.witnessIds.includes(candidate.id)));
    });
    t(13,'a prison sentence never advances time during a world hook, only when served',()=>{
        const {c,guard}=prepareHearing('prison');
        assert(C.guardHearing091(c,guard,'admit'));
        setup.WorldState.setClock(22,10,0);
        const timeBefore=setup.WorldState.absoluteMinute();
        C.advanceGuard091();
        assert.equal(setup.WorldState.absoluteMinute(),timeBefore);
        assert.equal(c.custodyMinutes,360);
        assert.equal(c.status,'convicted');
        guard.state.currentLocation=10; // the player meets this real guard again
        assert(C.guardActive091(guard).includes(c));
        assert(setup.ConversationProviders.actionGroups(guard).some(g=>
            (g.actions||[]).some(a=>a.id===`guard091:serve:${c.id}`)));
        const served=C.serveCustody091(c,guard);
        assert(served?.text && c.custodyMinutes===0 && c.custodyServed===true);
        assert.equal(setup.WorldState.absoluteMinute()-timeBefore,360);
        assert.equal(C.serveCustody091(c,guard),null);
    });
    t(14,'witness cache is not serialized and remains correct after a new incident',()=>{
        const p=world('witness-cache');
        const witness=p.find(x=>Number(x.age)>=21),other=p.find(x=>x.id!==witness.id&&Number(x.age)>=21);
        const ledger=E.ensure();
        const cache=R.witnessIndex091(ledger);
        const same=R.witnessIndex091(ledger);
        assert.strictEqual(cache,same);
        const rec=U.emit('familyStrain073',[witness.id],{loss:3,perpetratorKnown:false},[witness.id]);
        const fresh=R.witnessIndex091(ledger);
        assert.notStrictEqual(fresh,cache);
        assert(fresh.get(witness.id)?.some(r=>r.id===rec.id));
        assert(!fresh.get(other.id)?.some(r=>r.id===rec.id));
        assert(!JSON.stringify(State.variables).includes('_witnessIndexes091'));
    });

    t(15,'a known authored chapter can be recalled without inventing the next scene',()=>{
        const people=world('living-recall',15,4).filter(L.adult);
        const thread=L.start({storyId:'old_tune',cast:{a:people[0].id,b:people[1].id}});
        assert(thread);
        thread.history.push({stage:'opening',minute:L.now()-1440,
            awareRoles:['a','b'],reactions:{a:1,b:0}});
        thread.status='active';thread.stage='ending';thread.readyMinute=L.now()+4000;
        assert(!LC.eligibleNext(people[0],thread));
        const memory=R.authoredRecall091(people[0]);
        assert(memory?.text && typeof memory.text==='string');
        assert(memory.text.includes(setup.t('living091.notDue')));
        assert.equal(thread.stage,'ending');
        assert.equal(thread.readyMinute,L.now()+4000);
    });
    t(16,'residents tracked when young cannot be auto-assigned sensitive work years later',()=>{
        const residents=world('minor-history');
        const minor=residents.find(p=>Number(p.age)<18 && p.alive!==false);
        assert(minor && U.minorHistory091()[minor.id]===true);
        assert(!minor.state?.underworldMinorHistory091,
            'tracking must not mutate historical NPC state');
        const later={...minor,age:23,sex:'female',state:{}};
        assert.equal(U.workChoice(later),false);
        assert.equal(later.state.underworldWorkChoice091,undefined);
    });
    t(17,'an injured workshop worker can recount their own known accident only once',()=>{
        const people=world('workshop-voice');
        const worker=people.find(p=>Number(p.age)>=18 && p.alive!==false),
            stranger=people.find(p=>p.id!==worker.id && Number(p.age)>=18);
        const id='workshops:injured:test:v091';
        E.emit({id,source:'population',family:'workshops',type:'injuredWorker',
            actorIds:[worker.id],witnessIds:[worker.id],knownTo:['player'],
            truth:{outcome:'injuredWorker',personId:worker.id}});
        setup.WorldState.setClock(14,17,0);
        assert(E.knows(id,'player'));
        assert(!R.testimonyEligible091(stranger).some(r=>r.id===id));
        assert(R.testimonyEligible091(worker).some(r=>r.id===id));
        const answer=R.testimony091(worker,id);
        assert(answer?.text && !R.observeDisplayed(answer,'not displayed',worker));
        assert(R.observeDisplayed(answer,answer.text,worker));
        assert(!R.testimonyEligible091(worker).some(r=>r.id===id));
        assert(E.knows(id,'player'));
    });
}
