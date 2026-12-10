/* v0.2.089: regression contracts for the Claude 086 audit correction. */
export function registerClaudeStabilization089Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    const U = setup.UnderworldCareer;
    const C = setup.UnderworldConsequences;
    const test = (n, label, fn) => testAt(36000+n, 'v089 audit stabilization: '+label, fn);
    let serial=0;
    function fresh(tag,joined=false) {
        resetExpeditionWorld({day:17,hour:1,minute:0,locationId:10,money:180,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v089:'+tag+':'+(++serial),counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        setup.NPC.updateAllLocations();
        const s=U.ensure(),boss=U.boss();
        assert(U.adult(boss));
        if(joined) {
            U.discover(boss,'test');setup.WorldState.setClock(18,1,0);
            setup.UnderworldEthos.state().introduced=true;s.metBoss=true;
            assert(U.join());
        }
        return {s,boss};
    }
    function resolved(ok,fn) {
        const original=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:ok,outcome:ok?'success':'failure'});
        try{return fn();}finally{setup.InteractionResolution.resolve=original;}
    }
    test(1,'violent contract requires actual network funds',()=>{
        const {s}=fresh('hit-funding',true);s.grade=3;
        const bank=setup.UnderworldSociety.state();bank.treasury=0;
        assert.equal(U.startMission('hit'),false);
        bank.treasury=100;
        assert(U.startMission('hit'));
        assert.equal(bank.treasury,100,'no premature reward');
    });
    test(2,'completed violent contract transfers money exactly once and blocks daily repeats',()=>{
        const {s}=fresh('hit-paid',true);s.grade=3;
        const bank=setup.UnderworldSociety.state();bank.treasury=100;
        assert(U.startMission('hit'));
        const victim=U.person(s.mission.targetId),old=setup.Economy.tokens();
        resolved(true,()=>C.hit(victim,'kill'));
        assert.equal(victim.alive,false);
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(bank.treasury,76);assert.equal(setup.Economy.tokens(),old+24);
        assert.equal(U.reportMission(),false);
        assert.equal(U.startMission('hit'),false);
    });
    test(3,'a courier is paid from gang treasury rather than newly minted tokens',()=>{
        const {s}=fresh('courier',true);
        const bank=setup.UnderworldSociety.state();bank.treasury=100;
        assert(U.startMission('courier'));
        const victim=U.person(s.mission.targetId),before=setup.Economy.tokens();
        resolved(true,()=>U.deliverCourier(victim));
        assert.equal(bank.treasury,90);
        assert.equal(setup.Economy.tokens(),before+10);
    });
    test(4,'reading the dead boss does not silently crown a replacement',()=>{
        const {s,boss}=fresh('dead-boss');
        const old=boss.id;
        boss.alive=false;
        assert.equal(U.boss(),null);
        assert.equal(s.bossId,old);
        assert.equal(U.resolveSuccession(),true);
        const successor=U.boss();
        assert(successor&&successor.id!==old);
        assert.equal(setup.HousingRacket.ensure().bossId,successor.id);
        assert.equal(s.bossKnown,false);
        const event=setup.EventLedger.findRecord(`underworld089:bossSuccession:${old}:${successor.id}`);
        assert(event&&event.type==='bossSuccession');
        assert(!event.knownTo.includes('player'));
    });
    test(5,'escort collection has no compulsory-service option',()=>{
        const {s}=fresh('labor-guard',true);s.grade=2;
        const target=U.targets('escortLevy')[0];
        if (!target) return;
        assert(U.startMission('escortLevy'));
        const p=U.person(s.mission.targetId);
        assert.equal(setup.UnderworldEthos.collect(p,'labor').text,
            setup.t('underworld070.unavailable'));
    });
    test(6,'rumours and all language dictionaries include the corrected texts',()=>{
        for(const lang of ['fr','en','es','hu']){
            const dictionary=setup.translations[lang];
            for(const key of ['underworld.rank.-1','underworld089.unknownPerson',
                'underworld089.contract.noFunds','underworld089.courier.noFunds',
                'everyday.gambling.result.leave','upper.access.underworld074'])
                assert(dictionary[key],`${lang}:${key}`);
            const line=dictionary['rumour.event.humStopped'];
            assert(line && !/quelques secondes|only seconds|solo segundos|másodpercekig/.test(line),lang);
        }
    });
    test(7,'Council data ensure never automatically reveals case actors',()=>{
        fresh('council-visibility');
        const C=setup.CouncilHouse;
        const original=C.revealCaseActors;
        let invoked=0;C.revealCaseActors=()=>{invoked++;return [];};
        try{C.ensure();assert.equal(invoked,0);}finally{C.revealCaseActors=original;}
    });
    test(8,'mentor disclosure is committed only after its dialogue is actually rendered',()=>{
        fresh('mentor-visibility');
        setup.Mentors.ensureAssignments();
        const mentor=setup.Mentors.person('metalworking');
        assert(mentor);
        mentor.alive=true;
        mentor.playerRelation={familiarity:30,affinity:15,trust:10,respect:10,fear:0,resentment:0};
        assert.equal(setup.NPC.playerRelationKey(mentor),'friendly');
        assert.equal(setup.Mentors.isDiscovered('metalworking'),false);
        const preview=setup.ConversationProviders.decorateResult(mentor,{text:'Bonjour.'},{});
        assert(preview._mentorFriendly089);
        assert.equal(setup.Mentors.isDiscovered('metalworking'),false,'preparing a dialogue is not hearing it');
        assert.equal(setup.Mentors.observeDisplayed(preview,'Other text',mentor),false);
        assert.equal(setup.Mentors.isDiscovered('metalworking'),false);
        assert.equal(setup.Mentors.observeDisplayed(preview,preview.text,mentor),true);
        assert.equal(setup.Mentors.isDiscovered('metalworking'),true);
        assert.equal(setup.Mentors.observeDisplayed(preview,preview.text,mentor),false,'must reveal once');
    });
}
