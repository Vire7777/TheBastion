import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const code=createBundle(loadAndValidateManifest());
const {setup:S,State,engineCalls}=createRuntime(code);
const clone=x=>JSON.parse(JSON.stringify(x));
function init(opts={}){
    State.variables=baseVariables(S,{day:4,hour:12,minute:0,locationId:2,money:0,bastionStatus:'resident',infirmaryAssessmentComplete:true,infirmaryStage:'finished',inventory:[],rngState:{version:1,seed:12345,counters:{},persistent:{}},...opts});
    State.passage='BastionExpeditionYard';engineCalls.length=0;
}
function expire(){const t=S.WorldState.absoluteMinute();S.Survival.medicalDebt().invoices=[{amount:5,deadlineMinute:t+15,rescueNumber:1}];return t;}
function assertTerminal(t){assert.equal(S.GameTime.terminalState(),'expelled');assert.equal(S.WorldState.absoluteMinute(),t+15);assert.equal(engineCalls.at(-1)?.title,'BastionExpelled');}
function test(name,fn){fn();console.log('PASS '+name);}
// Test the true action with a forced successful roll. Expulsion is genuine and
// triggered by the real clock/debt system, not a mock of GameTime.advance.
test('salvage interrupted before reward or training',()=>{
    init({locationId:8,location:'workshops'});State.passage='BastionWorkshopsForge';
    assert(S.ArtSites.canScavenge('forge'));const oldRandom=S.Utils.randomInt;const t=expire();
    const before=clone(S.Economy.inventory()), oldAttempts=S.ArtSites.resetDaily().attempts;
    try{S.Utils.randomInt=(min)=>min;assert.equal(S.ArtSites.scavenge('forge'),null);}
    finally{S.Utils.randomInt=oldRandom;}
    assertTerminal(t);assert.deepEqual(clone(S.Economy.inventory()),before);assert.equal(S.ArtSites.state().attempts,oldAttempts);
});
test('water handover interrupted without losing supplies or changing levy',()=>{
    init();S.Economy.setSupply('waterFlasks',3);const t=expire();const before=clone(S.ExpeditionYard.ensure().levy);
    assert.equal(S.ExpeditionYard.giveWater(),false);assertTerminal(t);assert.equal(S.Economy.supply('waterFlasks'),3);assert.deepEqual(clone(S.ExpeditionYard.ensure().levy),before);
});
for(const method of ['inspectLevy','questionLevyClerk'])test(`${method} interrupted without recording a completed action`,()=>{
    init();const before=clone(S.ExpeditionYard.ensure().levy),t=expire();assert.equal(S.ExpeditionYard[method](),false);assertTerminal(t);assert.deepEqual(clone(S.ExpeditionYard.ensure().levy),before);
});
for(const method of ['wait','observe'])test(`infirmary ${method} interrupted without advancing admission queue`,()=>{
    init({locationId:3,infirmaryAssessmentComplete:false,infirmaryStage:'waiting',infirmaryQueueActive:true,infirmaryWaitRequired:150,infirmaryWaitElapsed:30});
    State.passage='BastionInfirmary';S.InfirmaryAdmission.ensureVisit();assert(S.InfirmaryAdmission.isWaiting());
    const t=expire();const elapsed=S.WorldState.number('infirmaryWaitElapsed',0),seen=clone(S.WorldState.list('infirmarySeenObservations'));
    assert.equal(S.InfirmaryAdmission[method](),false);assertTerminal(t);assert.equal(S.WorldState.number('infirmaryWaitElapsed',0),elapsed);assert.deepEqual(clone(S.WorldState.list('infirmarySeenObservations')),seen);
});
test('thermal blanket interruption grants no completion recovery',()=>{
    init({fatigue:50,stress:50});const id='peddlerThermalBlanket';assert(S.Inventory.addItem(id,{silent:true}));S.OldWorldRelics.initialize(id);const t=expire();
    assert.equal(S.OldWorldRelics.useThermalBlanket(),false);assertTerminal(t);assert(S.PlayerState.fatigue()>=50);assert(S.PlayerState.stress()>=50);
});
test('hand crank interruption does not recharge a device',()=>{
    init();for(const id of ['peddlerHandCrank','peddlerPocketTorch']){assert(S.Inventory.addItem(id,{silent:true}));S.OldWorldRelics.initialize(id);}
    S.OldWorldRelics.state('peddlerPocketTorch').charges=1;const t=expire();assert.equal(S.OldWorldRelics.rechargeDevice(),false);assertTerminal(t);assert.equal(S.OldWorldRelics.charges('peddlerPocketTorch'),1);
});
for(const [module,method,jobId,duration,location,passage,rollName,progressKey] of [
 ['ExpeditionYard','doJob','loadCarts',90,2,'BastionExpeditionYard','rollJob','workCompleted'],
 ['EntranceBarracks','doCasualJob','carryBarricades',75,1,'BastionEntranceDistrict','roll','jobsCompleted']
])test(`${module}: terminal state at the end of casual work prevents a new success roll`,()=>{
    init({locationId:location});State.passage=passage;const M=S[module],before=Number(M.ensure()[progressKey])||0;
    const defs=M.JOBS||M.CASUAL_JOBS,oldRandom=S.Utils.randomInt;let offered;
    try{S.Utils.randomInt=(min)=>min;offered=S.CasualWork.offerIds(location,Object.keys(defs))[0];}finally{S.Utils.randomInt=oldRandom;}
    assert(offered);const minutes=defs[offered].minutes,t=S.WorldState.absoluteMinute();S.Survival.medicalDebt().invoices=[{amount:5,deadlineMinute:t+minutes,rescueNumber:1}];
    const old=M[rollName];let rolls=0;try{M[rollName]=()=>{rolls++;return 'exceptional';};M[method](offered);}finally{M[rollName]=old;}
    assert.equal(S.GameTime.terminalState(),'expelled');assert.equal(S.WorldState.absoluteMinute(),t+minutes);assert.equal(rolls,0);assert.equal(S.Economy.tokens(),0);assert.equal(Number(M.ensure()[progressKey])||0,before);
});
test('terminal state at end of training prevents experience gain',()=>{
    init({money:20,locationId:1});State.passage='BastionEntranceDistrict';const t=S.WorldState.absoluteMinute();S.Survival.medicalDebt().invoices=[{amount:100,deadlineMinute:t+90,rescueNumber:1}];
    const old=S.Learning.grantSkillSet;let grants=0;try{S.Learning.grantSkillSet=(...args)=>{grants++;return old(...args);};assert.equal(S.Learning.train('strength'),false);}finally{S.Learning.grantSkillSet=old;}
    assert.equal(S.GameTime.terminalState(),'expelled');assert.equal(S.WorldState.absoluteMinute(),t+90);assert.equal(grants,0);
});
init();const P=S.ExpeditionLab;P.render=()=>{};const realSkill=P.skill;P.skill=()=>0;
let serial=0;P.newSeed=()=>((++serial)*2654435761)>>>0;
const campaign=JSON.stringify(State.variables);
// Reproduce both old failures using the real lab resolution and completion paths.
test('delivered cargo remains immutable after a damaging return encounter',()=>{
    const r=P.start('supplyRun',3);r.phase='delivery';r.cargo=80;assert(P.deliver());assert.equal(r.deliveredCargo,80);
    const oldRand=P.rand;try{P.rand=()=>0;r.pending=P.makeEvent('cExplosion');const oldVehicle=r.vehicle;assert(P.resolve('rush'));assert(r.vehicle<oldVehicle);assert.equal(r.deliveredCargo,80);assert.equal(r.cargo,80);}finally{P.rand=oldRand;}
    assert.equal(P.roadMaterial(r),'partial');
});
test('loss before delivery is recorded and empty cargo cannot be marked delivered',()=>{
    const r=P.start('supplyRun',3);r.cargo=0;r.phase='delivery';assert(P.deliver());assert(!r.delivered);assert.equal(r.deliveredCargo,0);assert.equal(r.notes[0],P.t('notDelivered360'));
    r.eventsSeen=r.quota;assert(P.nextRoad());assert.equal(r.outcome,'failed');
});
test('successful hex objective with deaths or rescued injuries is not a flawless return',()=>{
    for(const [status,n] of [['dead',1],['safe',1],['dead',4]]){
        const r=P.start('rondeHarvest',0);r.objectiveLoot=2;r.loot=2;
        for(let i=1;i<=n;i++)r.crew[i].status=status;
        assert(P.endHex());assert.equal(r.materialResult,'full');assert.equal(r.outcome,n===4?'disaster':'partial');
        const toll=P.humanToll(r);assert.equal(toll.dead,status==='dead'?n:0);assert.equal(toll.injured,status==='safe'?n:0);
    }
});
test('timely undamaged convoy with a full delivery and no losses remains complete',()=>{
    const r=P.start('supplyRun',0);assert.equal(r.quota,3);assert.equal(r.outboundEvents,1);assert.equal(r.returnEvents,2);
    r.hours=1;r.phase='delivery';assert(P.deliver());r.hours=5;r.eventsSeen=r.quota;assert(P.nextRoad());assert.equal(r.outcome,'completed');
});
test('late delivery and late return are distinct from the material and human results',()=>{
    const r=P.start('supplyRun',3);r.hours=r.deliveryDue+1;r.phase='delivery';assert(P.deliver());r.hours=r.returnDue+2;r.eventsSeen=r.quota;assert(P.nextRoad());assert.equal(r.outcome,'partial');assert.equal(P.roadMaterial(r),'full');assert.equal(P.humanToll(r).fit,5);
});
const stats=[];
for(const difficulty of [0,1,2,3]){
    for(const skilled of [false,true]){
        let count=0,perfect=0,late=0,fullCargo=0,totalHours=0;
        for(const id of ['merchantCaravan','supplyRun','aidConvoy','burnerTribute'])for(let i=0;i<50;i++){
            P.skill=()=>skilled?5:0;
            P.newSeed=()=>((1+i+100*difficulty+1000*['merchantCaravan','supplyRun','aidConvoy','burnerTribute'].indexOf(id))*2654435761)>>>0;
            const r=P.start(id,difficulty);let loop=0;
            // v0.3.62: this historical calibration concerns the generic driving layer alone.
            // The complete new narrative routes have their own 1,600-run regression.
            // Companions depend on the narrative log; disable both layers in
            // this deliberately isolated, pre-narrative driving fixture.
            // Production departures always keep both layers (see 362-366).
            r.narrative362=null;r.companions363=null;r.deliveryDue-=6;r.returnDue-=8;
            const eventKeys=P.MISSIONS.find(m=>m.id===id).eventKeys;
            r.roadEvents=P.shuffle(r,Array.from({length:r.quota},(_,j)=>eventKeys[j%eventKeys.length]));
            while(!r.ended&&loop++<30){
                if(r.phase==='delivery'){assert(P.deliver());continue;}
                assert(P.nextRoad());if(r.pending){const candidates=r.pending.choices.filter(c=>P.available(c)&&['safe','repair'].includes(c.effect));assert(candidates.length);candidates.sort((a,b)=>(a.skill?0:1)-(b.skill?0:1));assert(P.resolve(candidates[0].id));}
            }
            assert(r.ended);assert.equal(r.vehicle,100);assert.equal(r.deliveredCargo,100);assert.equal(P.humanToll(r).fit,5);count++;perfect+=r.outcome==='completed';late+=r.deliveryAt>r.deliveryDue||r.returnAt>r.returnDue;fullCargo+=r.deliveredCargo===100;totalHours+=r.hours;
        }
        stats.push({difficulty,skilled,count,perfect,late,fullCargo,averageHours:Math.round(totalHours/count*10)/10});
    }
}
assert.equal(stats.find(s=>s.difficulty===0&&!s.skilled).perfect,200);
assert.equal(stats.find(s=>s.difficulty===3&&!s.skilled).perfect,0);
assert.equal(stats.find(s=>s.difficulty===3&&s.skilled).perfect,200);
assert.equal(JSON.stringify(State.variables),campaign,'Lab must not change campaign');
console.log('PASS 1,600 isolated generic driving-layer simulations; campaign isolated');console.log(JSON.stringify(stats,null,2));
P.skill=realSkill;
for(const lang of ['fr','en','es','hu'])for(const key of ['human360','humanSummary360','deliveryCargo360','safeDelay360','notDelivered360','material360','materialFull360','materialPartial360','materialFailed360','deliveryDue360','returnDue360','late360','onTime360','notReturned360','returned360'])assert(P.COPY[lang][key],`${lang}/${key}`);
console.log('PASS all four prototype languages');
