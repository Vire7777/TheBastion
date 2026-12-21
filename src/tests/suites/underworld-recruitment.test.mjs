/* v072: a genuine multi-step mafia approach is required for an audience. */
export function registerUnderworldRecruitment072Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const U=setup.UnderworldCareer,E=setup.UnderworldEthos,R=setup.UnderworldRecruitment;
    let n=26700;
    const test=(name,fn)=>testAt(n++,`v072 underworld recruitment: ${name}`,fn);
    function start(tag) {
        resetExpeditionWorld({day:17,hour:1,minute:0,locationId:10,money:180,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v072:'+tag,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        setup.NPC.updateAllLocations(); // v073: genuine nightly attendance.
        const contact=E.barContact();assert(contact && U.adult(contact) && E.isNetworkPerson(contact));
        return contact;
    }
    // v0.4.0: in some portrait-bank worlds the contact sleeps elsewhere on the chosen
    // night; seat them at the bar the way a nightly visit does, before the talk starts.
    const seat=x=>{if(x&&!R.present(x)){x.state=x.state||{};x.state.currentLocation=10;x.state.underworldBarVisit073=setup.WorldState.currentDay();}};
    function force(result,action) {
        const old=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:result,outcome:result?'success':'failure'});
        try{return action();}finally{setup.InteractionResolution.resolve=old;}
    }
    function type(tag,wanted) {
        const p=start(tag);setup.NPC.revealPublicOccupation(p);
        for(let d=17;d<44 && R.testType(p)!==wanted;d++){setup.WorldState.setClock(d+1,1,0);setup.NPC.updateAllLocations();}
        assert.equal(R.testType(p),wanted);
        seat(p);
        assert(R.start(p).text);assert.equal(R.state().scene.type,wanted);
        return p;
    }
    function finishForLegacy(p) {
        const s=R.state().scene;
        if(s.type==='fee') {
            const outcome=R.resolve(p,'reject');
            if(s.stage==='counter')force(true,()=>R.resolve(p,'challenge'));
            return outcome;
        }
        if(s.type==='debt') {
            assert(R.verify(U.person(s.targetId)).text);
            return R.resolve(p,'refuseDebt');
        }
        return force(true,()=>R.resolve(p,'keepSecret'));
    }
    test('bar patrons are actual living residents; network actors do not appear as category labels',()=>{
        const p=start('actual');const patrons=R.patrons();
        assert(patrons.some(x=>x.id===p.id));assert(patrons.every(x=>U.adult(x)));
        assert.equal(R.state().scene,null);
    });
    test('non-smuggler must know occupation before the work proposition',()=>{
        const p=start('knowledge');
        const old=setup.Careers.playerFormerOccupation;
        setup.Careers.playerFormerOccupation=()=>'';
        try {
            const k=setup.NPC.ensureKnowledge(p);k.occupationLevel=0;k.occupation=false;
            p.state.currentLocation=10;p.workLocation=-1;
            assert(!R.canAsk(p));assert(!R.start(p).text.includes(U.name(U.boss())));
            assert(!R.state().scene);
            setup.NPC.workDisclosure(p,true);
            assert(R.canAsk(p));assert(R.start(p).text);
        }finally {setup.Careers.playerFormerOccupation=old;}
    });
    test('former smuggler recognizes the gang and may approach without learning occupation',()=>{
        const p=start('smuggler'),old=setup.Careers.playerFormerOccupation;
        setup.Careers.playerFormerOccupation=()=>"smuggler";
        try {
            const k=setup.NPC.ensureKnowledge(p);k.occupationLevel=0;k.occupation=false;
            p.state.currentLocation=10;p.workLocation=-1;
            assert(E.showKnife(p));assert(R.canAsk(p));
            assert(R.start(p).text);assert(R.state().scene);
        }finally {setup.Careers.playerFormerOccupation=old;}
    });
    test('asking an ordinary patron about work never reveals a mafia boss',()=>{
        start('civilian');
        const civilian=R.patrons().find(p=>!E.isNetworkPerson(p));assert(civilian);
        setup.NPC.revealPublicOccupation(civilian);
        const reply=R.start(civilian);
        assert(reply.text);assert(!E.introduced());assert(!U.known());
        assert(!R.state().scene);
    });
    test('a known boss name does not waive the introduction test',()=>{
        const p=start('knownBoss');const boss=U.boss();
        assert(U.discover(boss,'housingCase'));setup.NPC.revealPublicOccupation(p);
        assert(R.start(p).text);assert(!E.introduced());
        assert.equal(U.openMeeting(),false);
    });
    test('three contact trials vary deterministically across nights, without leaking cast',()=>{
        const p=start('variety'),seen=new Set();
        for(let d=17;d<=32;d++){setup.WorldState.setClock(d,1,0);setup.NPC.updateAllLocations();seen.add(R.testType(p));}
        assert(seen.has('fee')&&seen.has('debt')&&seen.has('secret'));
        assert.equal(R.testType(p),R.testType(p));
    });
    test('calling out an obvious scam can earn an audience without paying',()=>{
        const p=type('refuse','fee'),before=setup.Economy.tokens();
        p.personality=p.personality||{};p.personality.suspicion=12;
        const answer=R.resolve(p,'reject');assert(answer.text);
        assert(E.introduced()&&U.known());assert.equal(setup.Economy.tokens(),before);
        assert.equal(U.ensure().source,'barMember:'+p.id);
        assert.equal(U.ensure().invitedDay,U.day()+1);
        assert.equal(U.ensure().status,'outsider');
    });
    test('a paranoid mafioso demands an extra skill check after refusal',()=>{
        const p=type('counter','fee');p.personality=p.personality||{};
        p.personality.suspicion=99;setup.SocialActions.changeRelation(p,{trust:-50});
        assert(R.resolve(p,'reject').text);assert.equal(R.state().scene.stage,'counter');
        assert(!E.introduced());force(true,()=>R.resolve(p,'challenge'));
        assert(E.introduced());
    });
    test('paying is a genuine transfer, not a fabricated cost or immediate success',()=>{
        const p=type('paid','fee'),fee=R.state().scene.fee;
        const before=setup.Economy.tokens(),personBefore=setup.SocialActions.ensureProfile(p).wallet;
        assert(R.resolve(p,'pay').text);
        assert.equal(setup.Economy.tokens(),before-fee);
        assert.equal(setup.SocialActions.ensureProfile(p).wallet,personBefore+fee);
        assert.equal(R.state().scammedTotal,fee);assert(!E.introduced());
        assert.equal(R.state().scene.stage,'denial');
        assert.equal(R.resolve(p,'pay').text,setup.t('underworld072.unavailable'));
        assert.equal(setup.Economy.tokens(),before-fee);
    });
    test('the money denial requires a second real player choice',()=>{
        const p=type('denial','fee');R.resolve(p,'pay');
        assert(R.resolve(p,'where').text);assert.equal(R.state().scene.stage,'denial2');
        assert(!E.introduced());
    });
    test('a successful persuasion following the scam earns intro but cannot rewind the loss',()=>{
        const p=type('challenge','fee');R.resolve(p,'pay');const balance=setup.Economy.tokens();
        force(true,()=>R.resolve(p,'challenge'));
        assert(E.introduced());assert.equal(setup.Economy.tokens(),balance);
    });
    test('failed challenge does not reveal the boss, even if money was lost',()=>{
        const p=type('challenge-fail','fee');R.resolve(p,'pay');
        force(false,()=>R.resolve(p,'challenge'));
        assert(!E.introduced());assert.equal(R.state().lastOutcome.outcome,'failedChallenge');
    });
    test('the fight is the real FightMinigame with an actual resident and a callback',()=>{
        const p=type('fight','fee');R.resolve(p,'pay');
        const answer=R.resolve(p,'fight');
        assert(answer.launchFight&&answer.fight&&answer.fight.opponent.id===p.id);
        assert.equal(answer.fight.context,'underworldRecruitment072');
        assert.equal(typeof answer.fight.onFinish,'function');
        assert(!E.introduced());answer.fight.onFinish({outcome:'win'});
        assert(E.introduced());assert.equal(U.ensure().invitedDay,U.day());
        assert(!answer.fight.onFinish({outcome:'win'}));
    });
    test('losing the real fight never grants access',()=>{
        const p=type('fight-loss','fee');R.resolve(p,'pay');
        const fight=R.resolve(p,'fight');fight.fight.onFinish({outcome:'loss'});
        assert(!E.introduced());assert.equal(R.state().lastOutcome.outcome,'lostFight');
    });
    test('a real bartender can invalidate a fictitious debt before the recruiter is confronted',()=>{
        const p=type('verify','debt'),scene=R.state().scene,person=U.person(scene.targetId);
        assert(U.adult(person));assert(R.verify(person).text);
        assert(scene.verified);assert(R.resolve(p,'refuseDebt').text);
        assert(E.introduced());assert.equal(R.state().lastOutcome.outcome,'introduced');
    });
    test('v0.4.0: the contact does not walk off in the middle of the conversation',()=>{
        const p=type('stays','debt');
        p.state.currentLocation=13;p.state.underworldBarVisit073=0;p.state.underworldBarVisit074=0;
        assert(!R.present(p));assert(R.inTalk(p),'someone mid-talk stays for it');
        assert.notEqual(R.resolve(p,'leave').text,undefined);
        assert.notEqual(R.state().lastOutcome,null,'the choice is resolved, not refused as absent');
    });
    test('refusing without proof uses observation and is not an automatic success',()=>{
        const p=type('refuse-debt','debt');force(false,()=>R.resolve(p,'refuseDebt'));
        assert(!E.introduced());assert.equal(R.state().lastOutcome.outcome,'failedChallenge');
    });
    test('harassing the actual innocent employee damages relations, not a fabricated wallet',()=>{
        const p=type('debt-bad','debt'),target=U.person(R.state().scene.targetId);
        const before=setup.Economy.tokens(),wallet=setup.SocialActions.ensureProfile(target).wallet;
        assert(R.resolve(p,'acceptDebt').text);
        assert(R.extort(target).text);
        assert(!E.introduced());assert.equal(setup.Economy.tokens(),before);
        assert.equal(setup.SocialActions.ensureProfile(target).wallet,wallet);
        assert.equal(R.state().lastOutcome.outcome,'harassedInnocent');
    });
    test('a genuinely cautious answer to fake secret-keeping can unlock a meeting',()=>{
        const p=type('silence','secret');force(true,()=>R.resolve(p,'keepSecret'));
        assert(E.introduced());assert.equal(R.state().lastOutcome.outcome,'introduced');
    });
    test('betraying a real known patron to a gang member triggers rejection',()=>{
        const p=type('betray','secret'),target=U.person(R.state().scene.targetId);
        assert(U.adult(target));setup.NPC.revealPublicName(target);
        assert(R.resolve(p,'betray').text);assert(!E.introduced());
        assert.equal(R.state().lastOutcome.outcome,'betrayed');
    });
    test('same-day retries and saved scene replay cannot duplicate a fee',()=>{
        const p=type('antispam','fee');R.resolve(p,'pay');
        const before=setup.Economy.tokens(),snapshot=JSON.parse(JSON.stringify(R.state()));
        assert.equal(snapshot.scene.moneyTaken>0,true);
        assert.equal(R.resolve(p,'pay').text,setup.t('underworld072.unavailable'));
        assert.equal(setup.Economy.tokens(),before);
        R.resolve(p,'leave');
        assert(R.start(p).text);assert.equal(R.state().lastOutcome.outcome,'walked');
        assert.equal(setup.Economy.tokens(),before);
    });
    test('all four game languages expose actual branch labels and replies',()=>{
        const p=start('locales');
        for(const lang of ['fr','en','es','hu']) {
            const d=setup.translations[lang];
            for(const k of ['underworld072.work.ask','underworld072.choice.pay','underworld072.scene.fee',
                'underworld072.scene.debt','underworld072.scene.secret','underworld072.introduced'])
                assert(typeof d[k]==='string'&&d[k].length>8,lang+':'+k);
        }
        assert(p);
    });
    test('the public bar conversation uses the standard provider and never names the boss automatically',()=>{
        const p=start('provider');const prov=setup.ConversationProviders.list().find(x=>x.id==='underworld072');
        assert(prov);setup.NPC.revealPublicOccupation(p);
        const list=prov.actionGroups(p).flatMap(g=>g.actions);
        assert(list.some(x=>x.id==='underworld072:work'));
        assert(!E.introduced()&&!U.known());
    });
}
