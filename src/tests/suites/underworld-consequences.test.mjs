/* v070 — criminal orders produce real, attributable social and material costs. */
export function registerUnderworldConsequences070Tests(h) {
    const {testAt,assert,fs,path,SRC,setup,State,resetExpeditionWorld}=h;
    const U=setup.UnderworldCareer,C=setup.UnderworldConsequences;
    let number=26200;
    const test=(name,fn)=>testAt(number++,`v070 underworld households: ${name}`,fn);
    function start(tag) {
        resetExpeditionWorld({day:17,hour:1,minute:0,locationId:10,money:250,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
            bastionStatus:'resident',tasks:[],employment:'none',
            rngState:{version:1,seed:'v070:'+tag,counters:{},persistent:{}}});
        State.passage='BastionLowerBar';
        setup.NPC.updateAllLocations(); // v073: the contact must arrive through a real schedule.
        return U.ensure();
    }
    function joined(tag) {
        const s=start(tag),boss=U.boss();assert(U.adult(boss));assert(U.discover(boss,'test'));
        setup.WorldState.setClock(18,1,0);setup.UnderworldEthos.state().introduced=true;s.metBoss=true;assert(U.join());
        return {s,boss};
    }
    function forceOutcome(success,fn) {
        const prior=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success,outcome:success?'success':'failure'});
        try{return fn();}finally{setup.InteractionResolution.resolve=prior;}
    }
    function familyLink(victim) {
        const kin=setup.NPC.ensurePopulation().find(p=>p.id!==victim.id&&p.alive!==false);
        assert(kin);
        const household='test-household-'+victim.id;
        const family='test-family-'+victim.id;
        victim.familyId=kin.familyId=family;
        victim.householdId=kin.householdId=household;
        return kin;
    }
    test('the network offers four new real adult assignments but no immediate membership or duplicate provider',()=>{
        start('roles');
        assert.equal(JSON.stringify(C.DEBTS.slice().sort()),JSON.stringify(['escortLevy','levy','protection'].sort()));
        assert.equal(C.minGrade.hit,3);
        assert.equal(setup.ConversationProviders.list().filter(p=>p.id==='underworld070').length,1);
        assert(!U.startMission('levy'));
        assert(U.targets('levy').every(p=>U.adult(p)));
        assert(U.targets('protection').every(p=>U.adult(p)));
        assert(U.targets('escortLevy').every(p=>U.adult(p)&&p.occupation==='escort'));
        assert(U.targets('hit').every(p=>U.adult(p)));
    });
    test('rank gates are enforced in the operation itself',()=>{
        const {s}=joined('grade-gate');
        assert(!U.startMission('hit'));assert(!U.startMission('escortLevy'));assert(!U.startMission('protection'));
        assert(U.startMission('levy'));
        assert(s.mission.targetId&&U.adult(U.person(s.mission.targetId)));
        assert.equal(s.mission.demand,9);
    });
    test('the collection target is a real adult and its known amount is fixed in the save',()=>{
        const {s}=joined('debt');assert(U.startMission('levy'));
        const target=U.person(s.mission.targetId);
        const demand=s.mission.demand;
        assert(demand>0&&U.adult(target));
        const copy=JSON.parse(JSON.stringify(s.mission));
        assert.equal(U.startMission('levy'),false);
        assert.equal(U.person(copy.targetId).id,target.id);
        assert.equal(s.mission.demand,demand);
    });
    test('paying on someone else\'s behalf is a single actual debit only at reporting',()=>{
        const {s}=joined('cover');assert(U.startMission('levy'));
        const p=U.person(s.mission.targetId);
        const before=setup.Economy.tokens(),amount=s.mission.demand;
        assert(C.collect(p,'cover').text);
        assert.equal(setup.Economy.tokens(),before,'promise is not an immediate debit');
        assert.equal(s.mission.outcome,'covered');assert.equal(s.mission.due,amount);
        assert(C.collect(p,'cover').text);assert.equal(setup.Economy.tokens(),before);
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(setup.Economy.tokens(),before-amount);
        assert.equal(s.totalTribute,amount);assert.equal(s.jobsCompleted,1);assert.equal(s.crimes,0);
        assert.equal(U.reportMission(),false);
        assert(setup.NPCMemory.ensure(p).entries.some(e=>e.type==='playerPaidForMe'));
    });
    test('a penniless player cannot commit to covering a payment',()=>{
        const {s}=joined('poor-player');assert(U.startMission('levy'));
        setup.Economy.changeTokens(-setup.Economy.tokens());
        const p=U.person(s.mission.targetId);
        assert(C.collect(p,'cover').text);
        assert(!s.mission.done&&s.mission.lastAttemptDay===0);
    });
    test('pressuring a poor resident removes only actual tokens and harms household supplies',()=>{
        const {s}=joined('press');assert(U.startMission('levy'));
        const target=U.person(s.mission.targetId),kin=familyLink(target);
        const tWallet=setup.SocialActions.ensureProfile(target);tWallet.wallet=3;
        const kinE=setup.NPCEconomy.ensure(kin);kinE.foodStock=2;
        const prior=setup.Economy.tokens();
        forceOutcome(true,()=>assert(C.collect(target,'press').text));
        assert.equal(tWallet.wallet,0);
        assert.equal(setup.Economy.tokens(),prior+3);
        assert.equal(s.mission.outcome,'stripped');assert.equal(s.mission.due,3);
        assert.equal(kinE.foodStock,2,'small losses do not fabricate household stock loss');
        assert(setup.EventLedger.forActor(kin.id,{internal:true}).some(e=>e.type==='householdAftermath070'));
        assert(!setup.NPCMemory.ensure(kin).entries.some(e=>e.type==='familyHardship070'));
        assert(setup.EventLedger.ensure().records.some(e=>e.type==='householdAftermath070'&&e.actorIds.includes(target.id)));
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(s.crimes,1);assert.equal(s.jobsCompleted,1);
    });
    test('larger losses affect real cohabitants, without attributing anonymous burglary to player',()=>{
        const {s}=joined('household');assert(U.startMission('burglary'));
        const victim=U.person(s.mission.targetId),kin=familyLink(victim);
        setup.SocialActions.ensureProfile(victim).wallet=25;
        const kinEco=setup.NPCEconomy.ensure(kin);kinEco.foodStock=2;
        State.passage='BastionLowerDistrict';
        forceOutcome(true,()=>assert(U.performBurglary()));
        assert(s.mission.done&&s.mission.gross>=7);
        assert.equal(kinEco.foodStock,1);
        const events=setup.EventLedger.ensure().records.filter(e=>e.type==='householdAftermath070');
        assert(events.some(e=>e.actorIds.includes(victim.id)&&e.truth.perpetratorKnown===false));
        assert(setup.EventLedger.forActor(kin.id,{internal:true}).some(e=>e.type==='householdAftermath070'));
        assert(!setup.NPCMemory.ensure(kin).entries.some(e=>e.type==='familyHardship070'));
    });
    test('a direct pickpocket loss reaches the kin graph, even without an active mafia job',()=>{
        const {s}=joined('pickpocket-house');const victim=U.targets('levy')[0];
        assert(victim);const kin=familyLink(victim);
        U.onPickpocket(victim,5);
        assert(setup.EventLedger.forActor(kin.id,{internal:true}).some(e=>e.type==='householdAftermath070'));
        assert(!setup.NPCMemory.ensure(kin).entries.some(e=>e.type==='familyHardship070'));
        assert(!s.mission,'a stolen coin does not fabricate a mafia mission');
    });
    test('no-money extortion and nonpayment reports do not fabricate a successful job',()=>{
        const {s,boss}=joined('empty');assert(U.startMission('levy'));
        const victim=U.person(s.mission.targetId);
        setup.SocialActions.ensureProfile(victim).wallet=0;
        forceOutcome(true,()=>assert(C.collect(victim,'press').text));
        assert(s.mission.done&&s.mission.outcome==='unpaid');
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(s.jobsCompleted,0);assert.equal(s.crimes,0);assert.equal(s.jobsFailed,1);
        assert.equal(s.totalTribute,0);assert.equal(s.mission,null);
        assert(boss.alive!==false);
    });
    test('postponement allows another day without granting revenue or auto-completing',()=>{
        const {s}=joined('delay');assert(U.startMission('levy'));
        const victim=U.person(s.mission.targetId);
        assert(C.collect(victim,'postpone').text);assert(!s.mission.done);
        assert(C.collect(victim,'cover').text);assert(!s.mission.done);
        setup.WorldState.setClock(19,1,0);
        assert(C.collect(victim,'cover').text);assert(s.mission.done);
    });
    test('a refused contract spares the genuine target and costs favor without reward',()=>{
        const {s}=joined('spare');s.grade=3;setup.UnderworldSociety.state().treasury=100;assert(U.startMission('hit'));
        const victim=U.person(s.mission.targetId),wallet=setup.Economy.tokens();
        assert(U.adult(victim));assert(C.hit(victim,'spare').text);
        assert(victim.alive!==false);
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(s.jobsCompleted,0);assert.equal(s.jobsFailed,1);
        assert.equal(setup.Economy.tokens(),wallet);
    });
    test('a completed adult contract is a real death with family loss and a one-time boss payment',()=>{
        const {s}=joined('hit');s.grade=3;setup.UnderworldSociety.state().treasury=100;assert(U.startMission('hit'));
        const target=U.person(s.mission.targetId),kin=familyLink(target);
        const before=setup.Economy.tokens();
        forceOutcome(true,()=>assert(C.hit(target,'kill').text));
        assert.equal(target.alive,false);
        assert.equal(target.death.cause,'underworldContract070');
        assert(setup.EventLedger.forActor(kin.id,{internal:true}).some(e=>e.type==='householdAftermath070'));
        assert.equal(setup.Economy.tokens(),before,'not paid in advance');
        assert(!C.active(target));
        State.passage='BastionLowerBar';assert(U.reportMission());
        assert.equal(setup.Economy.tokens(),before+24);
        assert.equal(setup.UnderworldSociety.state().treasury,76,'a contract transfers real network tokens');
        assert.equal(s.jobsCompleted,1);assert.equal(s.crimes,1);
        assert.equal(U.reportMission(),false);
    });
    test('a failed contract creates no fictitious death or monetary reward',()=>{
        const {s}=joined('hit-fail');s.grade=3;setup.UnderworldSociety.state().treasury=100;assert(U.startMission('hit'));
        const target=U.person(s.mission.targetId),before=setup.Economy.tokens();
        forceOutcome(false,()=>assert(C.hit(target,'kill').text));
        assert(target.alive!==false);assert(!s.mission.done);
        assert.equal(s.jobsFailed,1);assert.equal(setup.Economy.tokens(),before);
    });
    test('an escort levy can only target an adult NPC with the existing escort occupation',()=>{
        const {s}=joined('escort');s.grade=2;
        const candidates=U.targets('escortLevy');
        assert(candidates.every(p=>p.age>=18&&p.occupation==='escort'));
        if (candidates.length) {
            assert(U.startMission('escortLevy'));
            assert.equal(U.person(s.mission.targetId).occupation,'escort');
        } else assert(!U.startMission('escortLevy'));
        // No sexual conduct, intimacy or forced services in this career module.
        const code=fs.readFileSync(path.join(SRC,'javascript/81-lower-district/underworld/43-underworld-consequences.js'),'utf8');
        assert(!code.includes('IntimacyCore'));assert(!code.includes('sexWork.intimacy'));
    });
    test('family members discuss actual household hardship without learning the unseen culprit',()=>{
        const {s}=joined('family-conversation');assert(U.startMission('burglary'));
        const victim=U.person(s.mission.targetId),kin=familyLink(victim);
        setup.SocialActions.ensureProfile(victim).wallet=25;
        State.passage='BastionLowerDistrict';
        forceOutcome(true,()=>assert(U.performBurglary()));
        const e=C.latestFamilyEvent(kin);
        assert(e&&e.type==='householdAftermath070'&&e.truth.perpetratorKnown===false);
        const reply=C.familyReply(kin);
        assert(reply.text&&reply.text.length>20);
        assert(!reply.text.includes('underworld070.'));
        assert(!setup.NPCMemory.ensure(kin).entries.some(x=>x.type==='familyHardship070'));
    });
    test('dialogue actions appear only for a real assigned adult and hardship reactions need an event',()=>{
        const {s}=joined('actual-actions');assert(U.startMission('levy'));
        const provider=setup.ConversationProviders.list().find(p=>p.id==='underworld070');
        const victim=U.person(s.mission.targetId);
        const options=provider.actionGroups(victim).flatMap(g=>g.actions||[]).map(a=>a.id);
        assert(options.includes('underworld070:cover')&&options.includes('underworld070:press'));
        const stranger=U.targets('levy').find(p=>p.id!==victim.id);
        assert(stranger);
        assert(!provider.actionGroups(stranger).flatMap(g=>g.actions||[]).some(a=>a.id==='underworld070:press'));
        assert(!provider.actionGroups(stranger).flatMap(g=>g.actions||[]).some(a=>a.id==='underworld070:family'));
    });
    test('children in the household can witness hardship but never become criminal mission targets',()=>{
        const {s}=joined('young-family');assert(U.startMission('levy'));
        const victim=U.person(s.mission.targetId);
        const child=setup.NPC.ensurePopulation().find(p=>Number(p.age)<18&&p.alive!==false);
        assert(child);
        const household='young-family-'+victim.id;
        victim.householdId=child.householdId=household;
        victim.familyId=child.familyId='young-family-id';
        setup.SocialActions.ensureProfile(victim).wallet=12;
        forceOutcome(true,()=>assert(C.collect(victim,'press').text));
        assert(!U.adult(child));
        const recent=C.latestFamilyEvent(child);
        assert(recent&&recent.type==='householdAftermath070');
        assert(!U.targets('levy').some(p=>p.id===child.id));
        assert(!U.targets('hit').some(p=>p.id===child.id));
        assert(!U.targets('escortLevy').some(p=>p.id===child.id));
    });
    test('translations, source registration, public version and frozen benchmark remain intact',()=>{
        for (const lang of ['fr','en','es','hu']) for (const key of [
            'underworld.mission.levy','underworld.mission.protection','underworld.mission.escortLevy',
            'underworld.mission.hit','underworld070.choice.cover','underworld070.choice.press',
            'underworld070.choice.spare','underworld070.reportNoPay'])
            assert(setup.translations[lang][key],lang+' '+key);
        assert(/^\d+\.\d+\.\d+$/.test(h.GAME_VERSION) && (([a,b,c])=>a>0||b>2||(b===2&&c>=70))(h.GAME_VERSION.split('.').map(Number)));
        assert(fs.existsSync(path.join(SRC,'tests/benchmark-standard-v1')));
    });
}
