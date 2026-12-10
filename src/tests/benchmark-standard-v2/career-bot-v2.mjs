/* QA only. Three career observers use REAL player-facing gameplay actions.
 * Never grant promotions, jobs, NPC stock, council seats, counterfeit clients,
 * knowledge or discovered story chapters. Refusals are observable results.
 * Social-only clock is a deterministic observer clock, not survival gameplay. */
export function createCareerBotV2(setup,State,{profile}){
  const role={artiste:'artist',mafieux:'mafia',politique:'politics'}[profile]||'none';
  const stats={role,attempts:{},successes:{},failures:{},revenue:0,expenses:0,
    startingTokens:Number(setup.Economy.tokens())||0,netTokens:0,lastTokens:Number(setup.Economy.tokens())||0,events:[],blocked:{},daysActed:0};
  const counts=(target,key)=>target[key]=(target[key]||0)+1;
  const log=(day,action,ok,details={})=>{
    counts(stats.attempts,action);
    counts(ok?stats.successes:stats.failures,action);
    if(stats.events.length<400)stats.events.push({day,action,ok:Boolean(ok),...details});
    return Boolean(ok);
  };
  const enter=(day,hour,location,passage)=>{
    setup.WorldState.setClock(day,hour,0);
    setup.WorldState.setLocationId(location);
    State.passage=passage;
    setup.NPC.updateAllLocations();
  };
  // Standard QA starts after normal admission, with the same cash for every
  // profile. The artist may choose a private room; the others are not given jobs.
  function initialize(){
    const C=setup.CharacterCreation;
    // Real character-creation choices and legal skill allocations. No careers
    // or secrets are written directly into game state.
    const occupation={artist:'scavenger',mafia:'smuggler',politics:'preacher'}[role];
    if(occupation && !C.selectOccupation(occupation))throw Error('Illegal former occupation '+occupation);
    const skills={artist:['scavenging','crafting','appraisal'],mafia:['streetwise','persuasion','observation'],politics:['empathy','persuasion','oratory']}[role]||[];
    for(const id of skills){
      for(let i=0;i<3;i++){
        if(C.skillPointsRemaining()<=0 || C.skillValue(id)>=C.skillCap(id)) break;
        if(!C.addSkillPoint(id))break;
      }
    }
    if(role==='artist'){
      const C=setup.CharacterCreation;
      if(!C.hasTrait('artisticMind')){
        const ok=C.toggleTrait('artisticMind');
        if(!ok||!C.hasTrait('artisticMind')) throw Error('Artist profile cannot legally choose artisticMind');
      }
      if(!setup.Housing.ensure().assigned) setup.Housing.assign('private');
    }
  }
  function artist(day){
    const A=setup.Art107;
    enter(day,10,4,'BastionCentralSquare');
    const pending=A.state().works.filter(w=>w.status==='reseller'&&w.contract?.status==='pending');
    if(pending.length&&pending.some(w=>w.contract.dueDay<=day)){
      const pre=setup.Economy.tokens();
      const result=A.settleReseller();
      log(day,'art.consignmentReview',Boolean(result),{kind:result?.kind});
      stats.revenue+=Math.max(0,setup.Economy.tokens()-pre);
    }
    for(const w of A.homeWorks().slice(0,2)){
      const pre=setup.Economy.tokens();
      const kind=A.state().sales>=2&&A.state().reputation>=3&&day%4===0?'consignment':'buyout';
      const result=A.offer(w.id,kind);
      log(day,'art.offer',Boolean(result),{kind});
      stats.revenue+=Math.max(0,setup.Economy.tokens()-pre);
    }
    // Only buy objects actually delivered by real expeditions; no free stock.
    if(day%5===0){
      enter(day,11,2,'BastionExpeditionYard');
      const item=Object.keys(A.yardStock()).find(id=>A.yardStock()[id]>0&&A.yardPrice(id)>0&&
        setup.Economy.tokens()>=A.yardPrice(id)+4);
      if(item){const pre=setup.Economy.tokens();const ok=A.buyYard(item);
        log(day,'art.expeditionPurchase',ok,{item});stats.expenses+=Math.max(0,pre-setup.Economy.tokens());}
      else counts(stats.blocked,'noExpeditionStock');
    }
    enter(day,16,10,'BastionLowerJunkRoom');
    if(A.junkReady()){
      const result=A.searchJunk();
      if(result) log(day,'art.junkSearch',result.found===true,{item:result.id||null});
      else counts(stats.blocked,'junkExhausted');
    } else counts(stats.blocked,'junkClosed');
    enter(day,19,10,'BastionHome');
    if(A.atHome()){
      if(!A.state().tools){const pre=setup.Economy.tokens();const ok=A.buyTools();
        log(day,'art.buyTools',ok);stats.expenses+=Math.max(0,pre-setup.Economy.tokens());}
      const recipe=Object.keys(A.RECIPES).find(id=>A.canCraft(id));
      if(recipe){const pre=setup.Economy.tokens();const work=A.craft(recipe);
        log(day,'art.craft',Boolean(work),{recipe});stats.expenses+=Math.max(0,pre-setup.Economy.tokens());}
      else counts(stats.blocked,'insufficientCraftParts');
    }else counts(stats.blocked,'noHomeWorkshop');
  }
  function mafia(day){
    const U=setup.UnderworldCareer069,E=setup.UnderworldEthos071;
    enter(day,1,10,'BastionLowerBar');
    const before=U.ensure();
    if(!U.barOpen()){counts(stats.blocked,'barClosed');return;}
    if(!E.introduced()){
      // A smuggler can ask a REAL present gang member for work and face the
      // actual recruitment test (fee scam, false debt, or confidentiality).
      const contact=E.barContact();
      const R=setup.UnderworldRecruitment072;
      if(!contact)counts(stats.blocked,'noPresentNetworkContact');
      else if(R.canAsk(contact)){
        if(!R.scene(contact)){
          R.start(contact);
          log(day,'mafia.askForWork',Boolean(R.scene(contact)));
        }
        const scene=R.scene(contact);
        if(scene){
          const choice=scene.stage==='fee'?'reject':scene.stage==='counter'?'challenge'
            :scene.stage==='debt'?'refuseDebt':scene.stage==='secret'?'keepSecret':null;
          if(choice){R.resolve(contact,choice);
            log(day,'mafia.recruitTrial',E.introduced(),{test:scene.type,choice});}
        }
      } else {
        const listened=U.listen();
        log(day,'mafia.seekContact',Boolean(listened)&&E.introduced());
      }
    }
    if(E.introduced()&&before.status==='outsider'&&day>=before.invitedDay){
      // In v074 the bar meeting is an ESCORT to the Upper District, not the
      // audience itself. The browser changes passage after travel; reproduce
      // that navigation here before asking the real boss for an audience.
      const escorted=U.openMeeting();
      if(escorted&&Number(setup.WorldState.locationId())===13){
        const arrivedHour=setup.WorldState.clock().hour;
        enter(day,arrivedHour,13,'BastionUpperDistrict');
        const audience=U.openMeeting();
        log(day,'mafia.audience',audience&&before.metBoss);
        if(audience&&before.metBoss)log(day,'mafia.join',U.join());
      }else counts(stats.blocked,'awaitingRealEscort');
    }
    if(U.ensure().status==='member'){
      if(U.ensure().mission?.done)log(day,'mafia.report',U.reportMission());
      if(U.canPromote())log(day,'mafia.promote',U.promote());
      if(!U.ensure().mission)log(day,'mafia.acceptCourier',U.startMission('courier'));
    }
    if(U.ensure().status==='member'&&U.ensure().mission?.kind==='courier'&&!U.ensure().mission.done){
      // A courier target is named by the actual assignment. The benchmark
      // still insists on finding them physically in the Lower District.
      enter(day,21,10,'BastionLowerDistrict');
      const mission=U.ensure().mission;
      const person=setup.NPC.presentAt(10).find(p=>p.id===mission.targetId);
      if(person){const preDone=Boolean(mission.done);U.deliverCourier(person);
        log(day,'mafia.deliverCourier',!preDone&&Boolean(mission.done));}
      else counts(stats.blocked,'courierTargetNotPresent');
    }
  }
  function politics(day){
    const V=setup.CouncilCivic088,C=setup.CouncilHouse,S=setup.CouncilSuccession094;
    enter(day,10,4,'BastionCentralSquare');
    // A civic volunteer can purchase a modest reserve to offer help later;
    // even then aid is only possible when a real needy visitor is present.
    for(const [id,supply] of [['foodRation','foodRations'],['waterFlask','waterFlasks']]){
      if(setup.Economy.supply(supply)<1 && setup.Economy.tokens() >= setup.CentralSquare.dailyPrice(id)+5){
        const before=setup.Economy.tokens();
        const bought=setup.CentralSquare.buyItem(id);
        log(day,'politics.buyAid',bought,{item:id});stats.expenses+=Math.max(0,before-setup.Economy.tokens());
      }
    }
    enter(day,11,11,'BastionCouncilHouse');
    if(!V.state().joinedDay)log(day,'politics.begin',V.begin());
    if(V.state().joinedDay){
      const visitor=V.visitor();
      if(visitor){
        const need=V.need(visitor);
        // Listen if no lawful/affordable material aid is available.
        const action=need!=='none'&&V.canService(need)?need:'listen';
        if(V.canService(action))log(day,`politics.serve.${action}`,V.serve(action));
        else counts(stats.blocked,'serviceUnavailable');
      }else counts(stats.blocked,'noPresentVisitor');
      const civic=V.state();
      if(V.canReadReply())log(day,'politics.readReply',V.readReply());
      if(civic.actions.length>=2&&!civic.sponsorId&&!civic.pendingSponsorId){
        const member=C.ensurePolitics().councilIds.map(id=>setup.NPC.personById(id))
          .find(p=>p&&p.alive!==false&&V.canWriteLetter(p.id));
        if(member)log(day,'politics.letter',V.writeLetter(member.id));
      }
      if(S.canStand())log(day,'politics.candidacy',S.stand());
    }
  }
  initialize();
  return {
    step(day){if(role==='none')return;
      const before=setup.Economy.tokens();
      if(role==='artist')artist(day);
      else if(role==='mafia')mafia(day);
      else politics(day);
      stats.daysActed++;
      stats.lastTokens=setup.Economy.tokens();
      stats.netTokens=stats.lastTokens-stats.startingTokens;
      stats.lastDayDelta=stats.lastTokens-before;
    },
    summary(){
      const extra=role==='artist'?{art:((s)=>({created:s.created,sales:s.sales,reputation:s.reputation,pending:s.works.filter(w=>w.status==='reseller').length}))(setup.Art107.state())}
        :role==='mafia'?{mafia:((s)=>({status:s.status,grade:s.grade,jobsCompleted:s.jobsCompleted,failed:s.jobsFailed,known:s.bossKnown,metBoss:s.metBoss}))(setup.UnderworldCareer069.ensure())}
        :role==='politics'?{politics:{services:setup.CouncilCivic088.state().actions.length,sponsor:!!setup.CouncilCivic088.state().sponsorId,
            pendingLetter:!!setup.CouncilCivic088.state().pendingSponsorId,seat:!!setup.CouncilHouse.ensurePolitics().playerCouncilSeat}}:{};
      return {...stats,...extra};
    }
  };
}
