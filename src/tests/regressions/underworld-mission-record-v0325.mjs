import assert from 'node:assert/strict';
import {loadAndValidateManifest, createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';

const {setup, State} = createRuntime(createBundle(loadAndValidateManifest()));
const U=setup.UnderworldCareer, V=setup.UnderworldVenues;
const T=setup.UnderworldStreet, B=setup.UnderworldBusinessStreet;
const S=setup.UnderworldSociety, F=setup.UnderworldBranches;
let count=0;
function check(label,callback){callback();count++;console.log(`PASS ${count}: ${label}`);}
function reset(tag){
    State.variables=baseVariables(setup,{day:45,hour:18,minute:0,locationId:13,money:200,
        bastionMapSeen:true,bastionStatus:'resident',employment:'underworld',
        rngState:{version:1,seed:'task325:'+tag,counters:{},persistent:{}}});
    State.passage='BastionBossResidence';
    setup.World.ensure();setup.NPC.updateAllLocations();
    const boss=U.boss();assert(U.adult(boss),'real boss');
    const s=U.ensure();s.status='member';s.grade=2;s.bossKnown=true;s.metBoss=true;
    V.state().passActive=true;
    return s;
}
const getTasks=()=>setup.WorldState.tasks().filter(x=>x && String(x.id).startsWith('goal:underworld:mission:'));
const active=()=>getTasks().filter(x=>x.status==='active');
const noTime=fn=>{
    const old=setup.GameTime.advance;
    setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
    try{return fn();}finally{setup.GameTime.advance=old;}
};

check('accepting a courier mission creates one active record, including a real contact',()=>{
    const s=reset('accept');
    assert(U.startMission('courier'));assert.equal(active().length,1);
    const task=active()[0];
    assert.equal(task.titleKey,'boss035.task.courier');
    assert.equal(task.titleValues.name,U.name(U.person(s.mission.targetId)));
    assert(s.mission.taskId035===task.id);
    U.syncMissionTask035();U.syncMissionTask035();
    assert.equal(active().length,1,'no duplicate on refresh');
});
check('a failed attempt is still active while it can be retried; abandonment fails it',()=>{
    const s=reset('retry');assert(U.startMission('courier'));
    const task=active()[0],target=U.person(s.mission.targetId);
    const priorFails=s.jobsFailed;
    U.failOperation(s.mission,target,'courier');
    assert.equal(s.jobsFailed,priorFails+1);
    U.syncMissionTask035();assert.equal(task.status,'active');
    assert(U.cancelMission());assert.equal(task.status,'failed');
    assert(task.failed && task.failed.reason==='abandoned');
    U.syncMissionTask035();assert.equal(task.status,'failed');
});
check('performing a delivery makes the task ready, but only the boss report completes it',()=>{
    const s=reset('success');assert(U.startMission('courier'));
    const task=active()[0];
    s.mission.done=true;s.mission.gross=12;s.mission.due=3;
    U.syncMissionTask035();
    assert.equal(task.descriptionKey,'boss035.task.ready');assert.equal(task.status,'active');
    assert(U.reportMission());
    assert.equal(task.status,'completed');assert(task.completed);
    assert.equal(getTasks().length,1);
    assert(!U.reportMission(),'cannot report twice');
});
check('rejected moral report is failed even when the report button returns success',()=>{
    const s=reset('rejected');
    s.mission={id:++s.missionSerial,kind:'levy',targetId:null,startedDay:U.day(),done:true,
        outcome:'unpaid',gross:0,due:0};
    U.syncMissionTask035();const task=active()[0];
    assert(U.reportMission(),'the boss accepts the report but marks the job unsuccessful');
    assert.equal(task.status,'failed');
    assert.equal(task.failed?.reason,'reportedUnsuccessful');
});
check('an old save lacking a task receives one when Record opens, without reassigning it',()=>{
    const s=reset('legacy');
    s.mission={id:++s.missionSerial,kind:'courier',targetId:U.pickTarget('courier').id,
        startedDay:U.day()-2,done:false,gross:0,due:0};
    const id=s.mission.id,person=s.mission.targetId;
    assert.equal(active().length,0);
    setup.Tasks.syncOpenGoals();
    assert.equal(active().length,1);
    assert.equal(s.mission.id,id);assert.equal(s.mission.targetId,person);
    setup.Tasks.syncOpenGoals();assert.equal(active().length,1);
});
check('a task becomes failed when the player loses membership and no mission survives',()=>{
    const s=reset('exiled');assert(U.startMission('courier'));const task=active()[0];
    s.status='exiled';s.mission=null;U.syncTask();
    assert.equal(task.status,'failed');
    assert.equal(task.failed?.reason,'networkMembershipEnded');
});
check('a report refused for lack of tribute never closes the task prematurely',()=>{
    const s=reset('unpaid');assert(U.startMission('courier'));
    const task=active()[0],m=s.mission;
    m.done=true;m.due=setup.Economy.tokens()+100;
    U.syncMissionTask035();assert.equal(U.reportMission(),false);
    assert.equal(task.status,'active');assert.equal(s.mission,m);
    m.due=0;assert(U.reportMission());assert.equal(task.status,'completed');
});
check('the task id survives a change of boss and is not duplicated',()=>{
    const s=reset('succession');assert(U.startMission('courier'));
    const task=active()[0];s.bossId='successor-with-a-different-id';
    U.syncMissionTask035();
    assert.equal(active().length,1);assert.equal(active()[0].id,task.id);
});
check('a failed job reported to the boss becomes completed when its specific leniency is credited',()=>{
    const s=reset('favourite');
    const favourite=U.pickTarget('courier');assert(U.adult(favourite));
    setup.UnderworldEthos.state().favoriteId=favourite.id;
    s.mission={id:++s.missionSerial,kind:'escortLevy',targetId:favourite.id,
        startedDay:U.day(),done:true,outcome:'unpaid',gross:0,due:0};
    U.syncMissionTask035();const task=active()[0],jobs=s.jobsCompleted;
    assert(U.reportMission());
    assert.equal(s.jobsCompleted,jobs+1,'the boss explicitly credited the job');
    assert.equal(task.status,'completed');
});
check('street lieutenant assignments start and finish as individual tasks',()=>{
    const s=reset('street');
    const original=T.onDuty;
    try{
        State.passage='BastionLowerBar';setup.WorldState.setLocationId(10);
        S.staff();F.state().allegiance='street';const officer=T.officer();assert(U.adult(officer));
        T.onDuty=p=>Boolean(p && p.id===officer.id);
        assert(noTime(()=>T.start('collect',officer)));
        assert.equal(active().length,1);assert.equal(active()[0].titleValues.kind,setup.t('underworld080.street.type.collect'));
        const task=active()[0];s.mission.done=true;s.mission.due=0;s.mission.outcome='spared';
        assert(noTime(()=>T.report(officer)));assert.equal(task.status,'completed');
        assert(noTime(()=>T.start('track',officer)));
        const next=active()[0];assert(next && next.id!==task.id);
        assert(T.cancel(officer));assert.equal(next.status,'failed');
    } finally{T.onDuty=original;}
});
check('mycelium lieutenant assignment remains active until report and fails if abandoned',()=>{
    const s=reset('mycelium');
    const original=setup.UnderworldStreet.onDuty;
    try{
        State.passage='BastionLowerBar';setup.WorldState.setLocationId(10);
        S.staff();F.state().allegiance='street';const officer=T.officer();assert(U.adult(officer));
        T.onDuty=p=>Boolean(p && p.id===officer.id);
        assert(noTime(()=>B.startMission('liaison',officer)));assert.equal(active().length,1);
        const task=active()[0];
        // Dialogue may have settled the encounter, but the report is pending.
        assert(B.finish(s.mission,U.person(s.mission.targetId),'protected'));
        assert.equal(task.status,'active');
        assert(noTime(()=>B.reportMission()));assert.equal(task.status,'completed');
        assert(noTime(()=>B.startMission('quality',officer)));const next=active()[0];
        assert(noTime(()=>B.cancelMission()));assert.equal(next.status,'failed');
    } finally{T.onDuty=original;}
});
console.log(`PASS ${count}/${count} mission lifecycle cases`);
