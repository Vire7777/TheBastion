/* v074: the real clandestine bar, upper residence, earned pass and casino. */
export function registerUnderworldVenues074Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    const S=setup.UnderworldSociety,V=setup.UnderworldVenues;
    let n=27000;
    const test=(name,fn)=>testAt(n++,`v074 underworld venues: ${name}`,fn);
    function start(tag,day=17,hour=1,place=10){
        resetExpeditionWorld({day,hour,minute:0,locationId:place,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v074:'+tag,counters:{},persistent:{}}});
        State.passage=place===13?'BastionUpperDistrict':'BastionLowerBar';
        setup.NPC.updateAllLocations();
        return {boss:U.boss(),crew:S.staff(),state:V.state(),career:U.ensure()};
    }
    const withSkill=(value,fn)=>{
        const old=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:value,outcome:value?'success':'failure'});
        try{return fn();}finally{setup.InteractionResolution.resolve=old;}
    };
    function member(tag,day=17,hour=19){
        const world=start(tag,day,hour,13),career=world.career;
        career.status='member';career.grade=4;career.metBoss=true;
        V.state().passActive=true;
        State.passage='BastionUpperGamingHouse';
        setup.NPC.updateAllLocations();
        return world;
    }
    test('the boss is the same adult as the housing-racket boss and lives in the Upper District',()=>{
        const {boss}=start('boss');assert(U.adult(boss));
        assert.equal(Number(boss.homeLocation),13);
        assert(boss.state.underworldResidence074);
        assert.equal(Number(boss.state.currentLocation),13);
        assert(!setup.LowerDistrict.venuePatrons('bar',5).some(p=>p.id===boss.id));
        assert.equal(setup.HousingRacket.ensure().bossId,boss.id);
    });
    test('boss spends most hours at home and makes rare daytime excursions',()=>{
        const {boss}=start('rare',17,1);
        assert(V.bossAtHome());assert.equal(boss.state.currentLocation,13);
        setup.WorldState.setClock(17,12,0);setup.NPC.updateAllLocations();
        assert(!V.bossAtHome());assert.equal(boss.state.currentLocation,1);
        setup.WorldState.setClock(17,19,0);setup.NPC.updateAllLocations();
        assert(!V.bossAtHome());assert.equal(boss.state.currentLocation,13);
        assert.equal(boss.state.currentVenue,'gaming');
    });
    test('two different real crew members attend the nightly bar and the boss does not',()=>{
        const {boss,crew}=start('two');
        const visitors=setup.LowerDistrict.venuePatrons('bar',5).filter(p=>E.isNetworkPerson(p));
        assert(visitors.length>=2,`actual mafia at bar: ${visitors.map(p=>p.id)}`);
        assert.equal(new Set(visitors.map(p=>p.id)).size,visitors.length);
        assert(visitors.every(p=>p.id!==boss.id&&crew.some(c=>c.id===p.id)));
        assert(visitors.every(p=>Number(p.state.currentLocation)===10));
    });
    test('the deputy oversees the existing club during gaming hours rather than meeting at bar',()=>{
        start('deputy',17,19,13);
        const deputy=V.deputy();assert(U.adult(deputy));
        // A seriously ill deputy stays away; test an available deputy.
        deputy.state=deputy.state||{};
        if(deputy.state.injury)deputy.state.injury.severity=0;
        if(deputy.state.illness)deputy.state.illness.severity=0;
        setup.NPC.updateAllLocations();
        assert.equal(Number(deputy.state.currentLocation),13);
        assert.equal(deputy.state.currentVenue,'gaming');
        assert.equal(deputy.state.underworldGamingShift074,U.day());
    });
    test('a bartender gives a real personal lead without automatically introducing the boss',()=>{
        start('bartender');const owner=setup.LowerDistrict.venueOwner('bar');
        assert(V.canTip(owner));
        const response=withSkill(true,()=>V.askTip(owner));
        assert(response.text && V.state().knownNetworkIds.length===1);
        const person=U.person(V.state().knownNetworkIds[0]);
        assert(U.adult(person)&&E.isNetworkPerson(person)&&E.showKnife(person));
        assert(!E.introduced()&&!U.known());
        assert(!V.canTip(owner));
    });
    test('an adult sex worker can give an introduction lead; a minor cannot',()=>{
        const {crew}=start('worker');const worker=setup.NPC.ensurePopulation().find(p=>p.occupation==='escort'&&U.adult(p));
        assert(worker);assert(V.canTip(worker));
        assert(withSkill(true,()=>V.askTip(worker)).text);
        assert(crew.some(c=>V.state().knownNetworkIds.includes(c.id)));
        const minor=setup.NPC.ensurePopulation().find(p=>Number(p.age)<18);
        assert(minor&&!V.canTip(minor));
    });
    test('failed approaches do not leak mafia membership',()=>{
        start('tip-refused');const owner=setup.LowerDistrict.venueOwner('bar');
        assert(withSkill(false,()=>V.askTip(owner)).text);
        assert.equal(V.state().knownNetworkIds.length,0);
        assert(!U.known()&&!E.introduced());
    });
    test('knowing the boss name alone never gives a pass or escorted entry',()=>{
        const {boss}=start('noPass');
        U.discover(boss,'racket');U.ensure().invitedDay=U.day();
        assert.equal(V.escort(),false);
        assert(!V.hasPass());
        assert(!setup.UpperDistrict.hasAccess());
    });
    test('a real contact introduces an escorted visit; acceptance grants a durable pass',()=>{
        const {boss,career}=start('escort');
        E.state().introduced=true;U.discover(boss,'barMember');
        career.invitedDay=U.day();
        const oldTravel=setup.World.travel;
        setup.World.travel=id=>{setup.World.arrive(id);State.passage='BastionUpperDistrict';};
        try{assert(V.escort());}finally{setup.World.travel=oldTravel;}
        assert.equal(setup.WorldState.locationId(),13);
        assert(V.escortValid()&&setup.UpperDistrict.hasAccess());
        assert(!V.hasPass());
        const oldModal=setup.GameModal.open;
        setup.GameModal.open=()=>true;
        try{assert(U.openMeeting());}finally{setup.GameModal.open=oldModal;}
        assert(career.metBoss);
        assert(U.join());
        assert.equal(career.status,'member');assert(V.hasPass());
        V.state().escortUntil=0;
        setup.UpperDistrict.ensure().temporaryAccess.expiresAt=0;
        assert(setup.UpperDistrict.hasAccess());
        assert.equal(setup.UpperDistrict.accessKey(),'underworld074');
        career.status='exiled';
        assert(!V.hasPass());assert(!setup.UpperDistrict.hasAccess());
    });
    test('an upper visit cannot be used to bypass the mafioso introduction',()=>{
        start('uninvited',17,1,13);
        assert(!V.atAudience());assert(!U.join());assert(!U.openMeeting());
    });
    test('a senior mafia member can supervise the real gaming house',()=>{
        member('club-start');
        assert(V.clubEligible());
        const incident=V.clubIncident();
        assert(incident&&U.adult(U.person(incident.targetId)));
        assert.equal(incident.day,U.day());
        assert.equal(V.clubIncident(),incident);
        assert(V.deputy());
    });
    test('a junior member and a nonmember do not receive the gaming house management panel',()=>{
        const {career}=member('junior');career.grade=3;
        assert(!V.clubEligible());assert.equal(V.clubIncident(),null);
        career.grade=4;career.status='outsider';assert(!V.clubEligible());
    });
    function withoutWorldTime(fn) {
        const before=setup.GameTime.advance;
        setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:20});
        try{return fn();}finally{setup.GameTime.advance=before;}
    }
    function seekKind(kind){
        member('incident-'+kind);
        for(let day=17;day<48;day++){
            setup.WorldState.setClock(day,19,0);
            const incident=V.clubIncident();
            if(incident&&incident.kind===kind){
                // Avoid a first daily autonomous payment after a clock-jump
                // affecting an unrelated treasury-transfer assertion.
                S.state().lastPulseDay=U.day();
                // v075 has an independent daily casino-accounting pulse.
                // Keep this legacy test focused on the single incident transfer.
                setup.GamingManagement.state().lastDay=U.day();
                return incident;
            }
        }
        assert.fail('No incident of kind '+kind);
    }
    test('the casino cheater can be investigated before a single binding decision',()=>{
        const event=seekKind('cheat');
        const check=withSkill(true,()=>V.resolveClub('inspect'));
        assert(check.text);assert(event.evidence);
        assert.equal(V.state().club.handled,0);
        const resolution=V.resolveClub('expel');assert(resolution.text);
        assert.equal(V.state().club.handled,1);
        assert.equal(V.clubIncident(),null);
        assert.equal(V.state().club.resolvedDay,U.day());
    });
    test('a ruined gambler can be helped with real treasury money and not minted tokens',()=>{
        const event=seekKind('ruin');const person=U.person(event.targetId);
        S.state().treasury=8;const before=setup.SocialActions.ensureProfile(person).wallet;
        assert(withoutWorldTime(()=>V.resolveClub('help')).text);
        assert.equal(S.state().treasury,3);
        assert.equal(setup.SocialActions.ensureProfile(person).wallet,before+5);
        assert.equal(V.state().club.handled,1);
    });
    test('collecting a gambler debt takes real tokens and affects their household',()=>{
        const event=seekKind('ruin'),person=U.person(event.targetId);
        const profile=setup.SocialActions.ensureProfile(person);profile.wallet=8;
        const cash=S.state().treasury;
        assert(withoutWorldTime(()=>V.resolveClub('collect')).text);
        assert.equal(profile.wallet,3);assert.equal(S.state().treasury,cash+5);
    });
    test('a high-district complaint can be settled with real cash or intimidation',()=>{
        const event=seekKind('complaint'),person=U.person(event.targetId);
        S.state().treasury=8;const before=setup.SocialActions.ensureProfile(person).wallet;
        assert(V.resolveClub('compensate').text);
        // Other live-world obligations may also debit the common treasury.
        assert(S.state().treasury>=0&&S.state().treasury<=4);
        assert.equal(setup.SocialActions.ensureProfile(person).wallet,before+4);
    });
    test('a missing gambling receipt does not require fabricating a thief',()=>{
        const event=seekKind('missingReceipt');assert(event.targetId);
        assert(withSkill(true,()=>V.resolveClub('audit')).text);
        assert.equal(V.state().club.handled,1);
        assert.equal(V.clubIncident(),null);
    });
    test('incidents and contacts remain bounded and serializable for saves',()=>{
        member('persist');V.clubIncident();
        const record=JSON.stringify(V.state());assert(record.includes('club'));
        assert.deepEqual(JSON.parse(record).club.day,U.day());
        assert(Object.keys(V.state().lastTipDay).length===0);
    });
    test('the four language packs contain every new action, response and venue label',()=>{
        start('translation');
        const languages=['en','fr','es','hu'];
        const keys=['bar.escort','bar.brief','homeTitle','homeEnter','tipAsk','ownerTip','workerTip','clubTitle',
            'club.cheat','club.ruin','club.complaint','club.missingReceipt','choice.inspect','choice.compensate',
            'clubProof','clubHelp','clubThreat','clubAuditGood'];
        for(const lang of languages)for(const key of keys){
            const value=setup.translations[lang]['underworld074.'+key];
            assert(typeof value==='string'&&value.length>5,lang+':'+key);
        }
    });
}
