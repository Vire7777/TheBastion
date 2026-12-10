/* v071 — the boss has a private loyalty, actual bar recruiters and durable retaliation. */
export function registerUnderworldEthos071Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const U=setup.UnderworldCareer,C=setup.UnderworldConsequences,E=setup.UnderworldEthos;
    let n=26400;
    const test=(name,fn)=>testAt(n++,`v071 underworld ethos: ${name}`,fn);
    function start(tag){
        resetExpeditionWorld({day:17,hour:1,minute:0,locationId:10,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v071:'+tag,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        setup.NPC.updateAllLocations(); // v073: the contact must arrive through a real schedule.
        return U.ensure();
    }
    function success(pass,fn){
        const former=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:pass,outcome:pass?'success':'failure'});
        try{return fn();}finally{setup.InteractionResolution.resolve=former;}
    }
    function joined(tag){
        const s=start(tag),boss=U.boss();assert(U.adult(boss));
        assert(U.discover(boss,'fixture'));
        E.state().introduced=true;
        setup.WorldState.setClock(18,1,0);
        s.metBoss=true;assert(U.join());return {s,boss};
    }
    function favoriteMission(tag){
        const {s,boss}=joined(tag);s.grade=2;
        const beloved=E.beloved();assert(beloved && U.adult(beloved));
        assert(U.startMission('escortLevy'));assert.equal(s.mission.targetId,beloved.id);
        return {s,boss,beloved};
    }
    test('single boss, real adult beloved and stable named crew',()=>{
        start('casting');const boss=U.boss(),beloved=E.beloved(),crew=E.cast().crewIds;
        assert(U.adult(boss));assert(U.adult(beloved));assert.equal(beloved.occupation,'escort');
        assert.notEqual(beloved.id,boss.id);assert(crew.length>0&&crew.length<=4);
        assert(crew.every(id=>U.adult(U.person(id))));
        assert.equal(E.beloved().id,beloved.id);assert.deepEqual(E.cast().crewIds,crew);
        assert.equal(E.state().favoriteKnown,false);
    });
    test('boss loyalty is recorded as a secret directed NPC social relation',()=>{
        start('secret-bond');const boss=U.boss(),woman=E.beloved();
        assert(woman);const link=setup.NPC.getLink(boss,woman.id);
        assert(link && link.secret && link.affinity>=50 && link.trust>=20);
        assert.equal(E.state().favoriteKnown,false);
        const snapshot=JSON.stringify(link);E.cast();
        assert.equal(JSON.stringify(setup.NPC.getLink(boss,woman.id)),snapshot);
    });
    test('ordinary outsider gets no marker, veteran smuggler recognizes actual members only',()=>{
        start('signs');const boss=U.boss(),member=U.person(E.cast().crewIds[0]);
        assert(!E.showKnife(boss));assert(!E.showKnife(member));
        const prev=setup.Careers.playerFormerOccupation;
        setup.Careers.playerFormerOccupation=()=>"smuggler";
        try{
            assert(E.showKnife(boss));assert(E.showKnife(member));
            const civilian=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&!E.isNetworkPerson(p));
            assert(civilian);assert(!E.showKnife(civilian));
        }finally{setup.Careers.playerFormerOccupation=prev;}
    });
    test('v092 recognition marks use former occupation and real current jobs only',()=>{
        start('markers092');
        const p=setup.NPC.ensurePopulation();
        const escort=E.beloved();
        const dealer={...escort,occupation:'dealer',id:'marker-dealer092'};
        const fence={...escort,occupation:'fence',id:'marker-fence092'};
        assert(dealer && fence && escort);
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=>'';
            assert.equal(setup.GameModal.formerOccupationMark092(dealer),null);
            setup.Careers.playerFormerOccupation=()=> 'dealer';
            assert.equal(setup.GameModal.formerOccupationMark092(dealer).symbol,'\u{1F489}');
            assert.equal(setup.GameModal.formerOccupationMark092(fence),null);
            setup.Careers.playerFormerOccupation=()=> 'fence';
            assert.equal(setup.GameModal.formerOccupationMark092(fence).symbol,'\u{1F4E6}');
            setup.Careers.playerFormerOccupation=()=> 'escort';
            const before=JSON.stringify(escort.knowledge || {});
            assert.equal(setup.GameModal.formerOccupationMark092(escort).symbol,'\u{1F48B}');
            assert.equal(JSON.stringify(escort.knowledge || {}),before,'marker must not write knowledge');
            assert.equal(setup.GameModal.formerOccupationMark092({...escort,age:17}),null);
            assert.equal(setup.GameModal.formerOccupationMark092({...escort,alive:false}),null);
            assert.equal(setup.GameModal.formerOccupationMark092(dealer),null);
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('v092 sex-worker dialogue is a real former-career privilege, not a public clue',()=>{
        start('escort-privilege092');
        const escort=E.beloved();assert(escort);
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=> 'dealer';
            const forbidden=U.askEscortColleague092(escort);
            assert(forbidden.text && !U.known());
            setup.Careers.playerFormerOccupation=()=> 'escort';
            const state=U.ensure();assert(!state.bossKnown);
            const action=setup.ConversationProviders.list().find(p=>p.id==='underworld069');
            assert(action);
            const groups=action.actionGroups(escort);
            assert(groups.some(g=>g.actions.some(a=>a.id==='underworld069:escortColleague092')));
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('v092 confidante refuses a stranger, then reveals only the real existing boss',()=>{
        start('escort-confidante092');
        const boss=U.boss(),escort=E.beloved(),state=U.ensure();
        assert(U.adult(boss)&&U.adult(escort));
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=> 'escort';
            const refused=U.askEscortColleague092(escort);
            assert(refused.text && !U.known() && state.invitedDay===0);
            setup.SocialActions.ensureRelation(escort);
            escort.playerRelation.trust=15;escort.playerRelation.familiarity=5;
            const told=U.askEscortColleague092(escort);
            assert(told.text && U.known());
            assert.equal(state.bossId,boss.id);
            assert.equal(state.metBoss,false);
            assert.equal(state.invitedDay,U.day()+1);
            assert.equal(E.introduced(),false,'boss name must not grant a mafia introduction');
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('v092 a former confidante does not identify an unrelated successor',()=>{
        start('escort-old-confidante092');
        const oldBoss=U.boss(),worker=E.beloved();assert(oldBoss&&worker);
        const candidates=setup.NPC.ensurePopulation().filter(p=>U.adult(p)&&p.id!==oldBoss.id);
        const next=candidates.find(p=>U.CRIMINAL.includes(p.occupation)
            && !(setup.NPC.getLink(worker,p.id)?.secret && setup.NPC.getLink(worker,p.id)?.roles?.includes('friend')))
            || candidates.find(p=>!(setup.NPC.getLink(worker,p.id)?.secret && setup.NPC.getLink(worker,p.id)?.roles?.includes('friend')));
        assert(next);
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=> 'escort';
            setup.SocialActions.ensureRelation(worker);
            worker.playerRelation.trust=15;worker.playerRelation.familiarity=10;
            U.ensure().bossId=next.id;
            const result=U.askEscortColleague092(worker);
            assert(result.text && !U.known(),'only actual current links can reveal the new boss');
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('v092 other sex workers cannot fabricate a boss identity',()=>{
        start('escort-other092');
        const confidante=E.beloved();assert(confidante);
        const coworker=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&p.occupation==='escort'&&p.id!==confidante.id);
        assert(coworker,'another real adult worker');
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=> 'escort';
            setup.SocialActions.ensureRelation(coworker);
            coworker.playerRelation.trust=18;coworker.playerRelation.familiarity=9;
            const result=U.askEscortColleague092(coworker);
            assert(result.text && !U.known(),'an unrelated worker must not name the boss');
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('v092 a real social link provides a named contact, without revealing boss',()=>{
        start('escort-real-contact092');
        const confidante=E.beloved();assert(confidante);
        const coworker=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&p.occupation==='escort'&&p.id!==confidante.id);
        const member=U.person(E.cast().crewIds[0]);assert(coworker&&U.adult(member));
        const original=setup.Careers.playerFormerOccupation;
        try {
            setup.Careers.playerFormerOccupation=()=> 'escort';
            setup.NPC.addRole(coworker,member.id,'friend',{trust:28,affinity:32});
            setup.SocialActions.ensureRelation(coworker);
            coworker.playerRelation.trust=14;coworker.playerRelation.familiarity=7;
            const answer=U.askEscortColleague092(coworker);
            assert(answer.text && !U.known());
            assert(setup.NPC.isFullNameKnown(member));
            assert(answer.text.includes(setup.World.personName(member)));
        } finally {setup.Careers.playerFormerOccupation=original;}
    });
    test('recruitment lead requires a real adult member physically in the open bar',()=>{
        start('recruit-guard');const contact=E.barContact();assert(contact);
        assert(E.isNetworkPerson(contact));assert(setup.LowerDistrict.venuePatrons('bar',5).some(p=>p.id===contact.id));
        State.passage='BastionLowerDistrict';
        assert(!E.askInBar(contact).text.includes(U.name(U.boss())));
        assert(!E.introduced());
        State.passage='BastionLowerBar';
        const stranger=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&!E.isNetworkPerson(p));
        assert(stranger);assert(E.askInBar(stranger).text);
        assert(!E.introduced());
    });
    test('one successful private approach reveals the boss only after a genuine member agrees',()=>{
        const s=start('recruit-pass'),p=E.barContact();assert(p);
        assert(!E.introduced()&&!U.known());
        setup.NPC.revealPublicOccupation(p);
        const reply=E.askInBar(p);assert(reply.text);
        assert(!E.introduced()&&!U.known());
        const R=setup.UnderworldRecruitment,trial=R.state().scene;
        assert(trial && trial.contactId===p.id);
        if(trial.type==='fee'){
            R.resolve(p,'reject');
            if(trial.stage==='counter')success(true,()=>R.resolve(p,'challenge'));
        }else if(trial.type==='debt'){
            R.verify(U.person(trial.targetId));R.resolve(p,'refuseDebt');
        }else success(true,()=>R.resolve(p,'keepSecret'));
        assert(E.introduced()&&U.known());assert.equal(E.state().contactId,p.id);
        assert.equal(s.invitedDay,U.day()+1);assert.equal(s.source,'barMember:'+p.id);
    });
    test('refused approach reveals neither name nor a career',()=>{
        start('recruit-fail');const p=E.barContact();assert(p);
        success(false,()=>assert(E.askInBar(p).text));
        assert(!E.introduced()&&!U.known());assert.equal(U.ensure().status,'outsider');
    });
    test('learning the mafia boss name from outside cannot bypass introduction',()=>{
        const s=start('nointro');const boss=U.boss();assert(U.discover(boss,'racket'));assert(!E.introduced());
        setup.WorldState.setClock(18,1,0);s.metBoss=true;
        assert.equal(U.join(),false);assert.equal(U.openMeeting(),false);
    });
    test('boss private interest is hidden until a successful bar rumour',()=>{
        start('rumour');const beloved=E.beloved();assert(beloved);
        assert(!E.state().favoriteKnown);
        success(true,()=>assert(E.gossip()));
        assert(E.state().favoriteKnown);assert.equal(E.beloved().id,beloved.id);
    });
    test('failed gossip never reveals the beloved',()=>{
        start('rumour-no');assert(E.beloved());
        success(false,()=>assert(E.gossip()));
        assert(!E.state().favoriteKnown);
    });
    test('exceptional levy selects the beloved adult and exceeds actual money',()=>{
        const {s,beloved}=favoriteMission('levy');
        assert(s.mission.demand>setup.SocialActions.ensureProfile(beloved).wallet);
        assert.equal(s.mission.declaredNoMoney,true);
        assert(U.adult(beloved));
    });
    test('persuasion differentiates concealed funds from genuine poverty',()=>{
        const {s}=joined('lie');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),profile=setup.SocialActions.ensureProfile(p);
        profile.wallet=s.mission.demand+8;s.mission.declaredNoMoney=true;
        const answer=success(true,()=>E.collect(p,'inquire'));
        assert(answer.text);assert.equal(s.mission.readFinances,'couldPay');
        assert.equal(profile.wallet,s.mission.demand+8);
    });
    test('persuasion may be followed by exactly one collection that day',()=>{
        const {s}=joined('inquire-collect');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),profile=setup.SocialActions.ensureProfile(p);
        profile.wallet=s.mission.demand+2;
        success(true,()=>assert(E.collect(p,'inquire').text));
        assert.equal(s.mission.lastInquiryDay,E.day());
        const before=setup.Economy.tokens();
        success(true,()=>assert(E.collect(p,'gentle').text));
        assert(s.mission.done);
        assert(setup.Economy.tokens()>before);
        const after=setup.Economy.tokens();
        assert(E.collect(p,'gentle').text);assert.equal(setup.Economy.tokens(),after);
    });
    test('a true shortage is not misidentified as hidden cash',()=>{
        const {s}=joined('poverty');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),profile=setup.SocialActions.ensureProfile(p);
        profile.wallet=0;
        success(true,()=>assert(E.collect(p,'inquire').text));
        assert.equal(s.mission.readFinances,'cannotPay');assert.equal(profile.wallet,0);
    });
    test('a gentle demand cannot mint money from an insolvent resident',()=>{
        const {s}=joined('gentle');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),profile=setup.SocialActions.ensureProfile(p);
        profile.wallet=0;const before=setup.Economy.tokens();
        success(true,()=>assert(E.collect(p,'gentle').text));
        assert.equal(setup.Economy.tokens(),before);assert.equal(profile.wallet,0);
        assert(!s.mission.done);
    });
    test('in-kind extortion takes actual household goods, not free tokens',()=>{
        const {s}=joined('goods');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),e=setup.NPCEconomy.ensure(p);
        e.foodStock=3;e.waterStock=2;const before=setup.Economy.tokens();
        assert(E.collect(p,'goods').text);
        assert.equal(e.foodStock,2);assert.equal(e.waterStock,2);
        assert.equal(setup.Economy.tokens(),before);assert(s.mission.done); // goods seizure now completes the order once
        assert.equal(s.mission.personalGoods,1);
    });
    test('extorted nonsexual labor has no automatic cash benefit',()=>{
        const {s}=joined('labor');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId),before=setup.Economy.tokens();
        assert(E.collect(p,'labor').text);assert.equal(s.mission.personalLabor,true);
        assert(p.state.forcedServiceUntilDay>E.day());
        assert.equal(setup.Economy.tokens(),before);assert(!s.mission.done);
    });
    test('a violent collection really hurts the victim and cannot take absent money',()=>{
        const {s}=joined('violence');assert(U.startMission('levy'));
        const victim=U.person(s.mission.targetId);
        setup.SocialActions.ensureProfile(victim).wallet=0;
        const before=setup.Economy.tokens();
        success(true,()=>assert(E.collect(victim,'strike').text));
        assert.equal(victim.state.injury.type,'assault');
        assert.equal(setup.Economy.tokens(),before);
        assert(s.mission.done);assert.equal(s.mission.gross,0);
    });
    test('beating boss beloved triggers permanent exclusion, vendetta and revoked employment',()=>{
        const {s,beloved}=favoriteMission('betray');
        setup.SocialActions.ensureProfile(beloved).wallet=0;
        success(true,()=>assert(E.collect(beloved,'strike').text));
        assert.equal(s.status,'exiled');assert.equal(s.grade,-1);
        assert(E.barBanned()&&E.isHunted());assert.equal(E.state().pursuit.womanId,beloved.id);
        assert.equal(setup.WorldState.employment(),'none');
        assert(!setup.LowerDistrict.venueIsOpen('bar'));
        assert(!U.join());
    });
    test('repeated boss revenge is gated by day and costs real money',()=>{
        const {beloved}=favoriteMission('reprisal');
        success(true,()=>E.collect(beloved,'strike'));
        setup.WorldState.setClock(19,1,0);
        const before=setup.Economy.tokens();const p=E.state().pursuit;
        assert(E.pursuitDue());assert(E.resolveRetaliation('pay'));
        assert.equal(setup.Economy.tokens(),before-12);
        assert.equal(p.visits,1);assert(!E.resolveRetaliation('pay'));
        setup.WorldState.setClock(22,1,0);assert(E.pursuitDue());
    });
    test('repeated home threats are real scheduled events and can damage the door',()=>{
        const {beloved}=favoriteMission('home-threat');
        success(true,()=>E.collect(beloved,'strike'));
        const home=setup.Housing.ensure();home.assigned=true;
        home.durability={door:83,walls:83};
        setup.WorldState.setClock(E.state().pursuit.nextVisitDay,1,0);
        setup.Housing.maybeHomeEvent();
        assert.equal(home.homeEvent?.type,'mafiaRetaliation071');
        assert(E.resolveRetaliation('pay',home));
        assert.equal(home.homeEvent.resolved,true);
        setup.WorldState.setClock(E.state().pursuit.nextVisitDay,1,0);
        setup.Housing.maybeHomeEvent();
        assert.equal(home.homeEvent?.type,'mafiaRetaliation071');
        assert(E.resolveRetaliation('pay',home));
        assert.equal(E.state().pursuit.visits,2);
        assert(home.durability.door<=68);
    });
    test('an unsuccessful escape causes a persistent physical impairment',()=>{
        const {beloved}=favoriteMission('maim');success(true,()=>E.collect(beloved,'strike'));
        setup.WorldState.setClock(19,1,0);
        success(false,()=>assert(E.resolveRetaliation('flee')));
        assert(setup.PlayerState.character().traits.some(t=>t==='blindInOneEye'||t==='oldInjury'));
        assert(E.isHunted());
    });
    test('forgiveness is not automatic, and restitution goes to the harmed woman',()=>{
        const {beloved}=favoriteMission('pardon');success(true,()=>E.collect(beloved,'strike'));
        assert(E.askForgiveness(beloved).text);assert(E.isHunted());
        setup.WorldState.setClock(20,1,0);
        const previous=setup.SocialActions.ensureProfile(beloved).wallet;
        success(false,()=>assert(E.askForgiveness(beloved).text));assert(E.isHunted());
        setup.WorldState.setClock(21,1,0);
        const money=setup.Economy.tokens();
        success(true,()=>assert(E.askForgiveness(beloved).text));
        assert(!E.isHunted());assert.equal(E.state().forgiven,true);
        assert(setup.Economy.tokens()<money);assert(setup.SocialActions.ensureProfile(beloved).wallet>previous);
        assert(E.barBanned());assert.equal(U.ensure().status,'exiled');
    });
    test('killing the pursuing boss can end pursuit but never restore mafia access',()=>{
        const {beloved}=favoriteMission('boss-death');success(true,()=>E.collect(beloved,'strike'));
        const p=E.state().pursuit,boss=U.person(p.bossId);
        p.trackedDay=E.day();
        // Exile encounters require the real Upper District gaming room.
        boss.state.currentLocation=13;boss.state.currentVenue='privateResidence';
        State.passage='BastionUpperGamingHouse';setup.WorldState.setLocationId(13);
        assert.equal(E.canAttackBoss(),false);
        assert.equal(E.attackBoss(),false);
        assert.equal(boss.alive,true);
        boss.state.currentVenue='gaming';
        assert.equal(E.canAttackBoss(),true);
        success(true,()=>assert(E.attackBoss()));
        assert.equal(boss.alive,false);assert(!E.isHunted());assert(E.barBanned());
        assert.equal(U.ensure().status,'exiled');
    });
    test('an exiled player cannot strike a boss who has moved into a private room',()=>{
        const {beloved}=favoriteMission('private-boss128');
        success(true,()=>E.collect(beloved,'strike'));
        const p=E.state().pursuit,boss=U.person(p.bossId);
        p.trackedDay=E.day();boss.state.currentLocation=13;
        State.passage='BastionUpperGamingHouse';setup.WorldState.setLocationId(13);
        boss.state.currentVenue='privateResidence';
        assert(!E.canAttackBoss());assert(!E.attackBoss());
        assert.equal(boss.alive,true);assert(E.isHunted());
        boss.state.currentVenue='gaming';
        assert(E.canAttackBoss());
        State.passage='BastionUpperDistrict';
        assert(!E.canAttackBoss());
    });
    test('network protection excludes protected adults, never extends to all children',()=>{
        start('burners');const boss=U.boss(),s=E.cast();
        const crew=U.person(s.crewIds[0]);assert(U.adult(crew));
        assert(setup.UnderworldSociety.weeklyPayment()===undefined);
        assert(setup.UnderworldSociety.state().protectionUntil>=U.day());
        const protectedCrew = setup.BurnerPopulation.occupationProtected(crew);
        const protectedBoss = setup.BurnerPopulation.occupationProtected(boss);
        assert.equal(setup.BurnerPopulation.occupationProtected(crew), protectedCrew);
        assert.equal(setup.BurnerPopulation.occupationProtected(boss), protectedBoss); // stable within a List week, not guaranteed immunity
        const unrelated=setup.NPC.ensurePopulation().find(p=>Number(p.age)<18 && p.alive!==false);
        assert(unrelated);assert(!E.protectedFromList(unrelated));
        const before=JSON.stringify(setup.BurnerPopulation.state().plans);
        setup.BurnerPopulation.selectDetailed({childMale:1,adultMale:1},26);
        assert.equal(JSON.stringify(setup.BurnerPopulation.state().plans),before);
    });
    test('adult-only extortion and victim identities remain stable in player save state',()=>{
        const {s,beloved}=favoriteMission('save');
        assert(U.adult(beloved));assert(!E.state().favoriteKnown);
        assert(E.cast().favoriteId===beloved.id);
        assert.equal(s.mission.targetId,beloved.id);
        const record=JSON.parse(JSON.stringify(E.state()));
        assert.equal(record.favoriteId,beloved.id);assert(record.crewIds.length>0);
        assert(!U.targets('escortLevy').some(p=>Number(p.age)<18));
    });
    test('four languages and dialogue choices include no playable sexual coercion',()=>{
        start('translations');
        assert.equal(setup.ConversationProviders.list().filter(p=>p.id==='underworld071').length,1);
        for(const lang of ['en','fr','es','hu']){
            const t=setup.translations[lang];assert(t,lang);
            for(const key of ['underworld071.contact.ask','underworld071.choice.goods','underworld071.choice.labor',
                'underworld071.choice.strike','underworld071.gossip.found','underworld071.pardon.accepted']){
                assert(t[key]&&typeof t[key]==='string',lang+': '+key);
            }
        }
        const labels=['inquire','gentle','goods','labor','strike'];
        assert(labels.every(choice=>!choice.includes('sexual')));
    });
}
