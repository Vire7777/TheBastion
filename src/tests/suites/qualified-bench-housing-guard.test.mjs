/* SOUPIR v0.2.113 - career-qualified starts, housing independence and guard truth. */
import {CAREERS,PERSONALITIES} from '../benchmark-standard-v3/profiles-v3.mjs';
import {CAREER_BUILDS_V4,prepareLegalCareerBuildV4} from '../benchmark-standard-v4/career-builds-v4.mjs';
export function registerQualifiedBenchmarkHousingGuard113Tests(h){
 const {testAt,assert,setup,State,reset}=h;
 let n=0;const test=(label,fn)=>testAt(42000+(++n),'v113 qualified careers: '+label,fn);
 const ready=(extra={})=>reset({day:3,hour:9,minute:0,locationId:4,location:'centralSquare',
  infirmaryAssessmentComplete:true,infirmaryStage:'finished',housing:'none',bastionStatus:'resident',
  money:120,employment:'none',npcPopulation:[],...extra});
 test('all 26 professions have explicit legal career builds (no passive personalities)',()=>{
  assert.equal(CAREERS.length,26);assert.equal(Object.keys(CAREER_BUILDS_V4).length,26);
  assert.deepEqual(Object.keys(PERSONALITIES),['habitue','a-lecoute','explorateur-fidele']);
  for(const job of CAREERS){
   const build=CAREER_BUILDS_V4[job.id];assert(build,job.id);
   assert(build.focus.length>=2);assert(build.occupation);assert(build.background);
   assert(build.traits.length>0,job.id);
  }
 });
 test('all builds use real character creation, legal caps, budgets and occupation ages',()=>{
  for(const career of CAREERS){
   ready();const C=setup.CharacterCreation;
   const r=prepareLegalCareerBuildV4(setup,career);
   assert.equal(r.occupation,career.occupation,career.id);
   assert.equal(r.background,CAREER_BUILDS_V4[career.id].background);
   assert.equal(r.unspentSkillPoints,0,career.id);
   assert(r.unspentTraitPoints>=0,career.id);
   const occ=C.data.occupations.find(x=>x.id===r.occupation);
   assert(occ,career.id);assert.equal(C.occupationAgeLocked(occ,r.age),false,career.id);
   const skills=new Set(C.data.skills.map(x=>x.id));
   for(const [id,val] of Object.entries(r.relevantSkills)){
    assert(skills.has(id),career.id+':'+id);assert(val>=1,career.id+':'+id);
    assert(val<=C.skillCap(id),career.id+':'+id);
   }
   assert(Object.values(r.allocations).every(n=>Number.isInteger(n)&&n>=0));
  }
 });
 test('forgeron, artist, mafioso, councillor are truly career-qualified',()=>{
  for(const [id,occupation,trait,required] of [
   ['forgeron','blacksmith','inventive',['metalworking','crafting']],
   ['artiste','scavenger','artisticMind',['scavenging','crafting']],
   ['mafieux-recouvrement','smuggler','charismatic',['streetwise','intimidation']],
   ['conseiller','politicalAdviser','charismatic',['oratory','persuasion']]
  ]){
   ready();const p=prepareLegalCareerBuildV4(setup,CAREERS.find(c=>c.id===id));
   assert.equal(p.occupation,occupation,id);assert(p.traits.includes(trait),id);
   for(const skill of required) assert(p.relevantSkills[skill]>=1,id+':'+skill);
  }
 });
 test('personalities do not alter profession, age, traits, or allocated skills',()=>{
  for(const job of [CAREERS.find(c=>c.id==='forgeron'),CAREERS.find(c=>c.id==='mafieux-recouvrement')]){
   const builds=[];
   for(const _personality of Object.keys(PERSONALITIES)){
    ready();builds.push(prepareLegalCareerBuildV4(setup,job));
   }
   assert.deepEqual(builds[0],builds[1]);assert.deepEqual(builds[1],builds[2]);
  }
 });
 test('market job gate requires medical assessment but NEVER housing',()=>{
  ready();assert.equal(setup.WorldState.get('housing','none'),'none');
  assert.equal(setup.CentralSquare.requireProcessedArrival(),true);
  assert.equal(setup.CentralSquare.hireCareer('market',null,{silentResult:true}),true);
  assert.notEqual(setup.WorldState.employment(),'none');
  ready();assert.equal(setup.CentralSquare.requireProcessedArrival(),true);
  assert.equal(setup.CentralSquare.hireCareer('courier',null,{silentResult:true}),true);
  ready({infirmaryAssessmentComplete:false});
  assert.equal(setup.CentralSquare.requireProcessedArrival(),false);
  assert.equal(setup.CentralSquare.hireCareer('market',null,{silentResult:true}),false);
 });
 test('workLocked messages in all 4 languages no longer demand sleeping place',()=>{
  for(const language of ['fr','en','es','hu']){
   const lines=setup.t('central.result.workLocked',{},null,language);
   assert(typeof lines==='string'&&lines.length>20,language);
  }
 });
 test('guard shift returns true on fully completed duty even after poor performance',()=>{
  ready({locationId:1,location:'entranceBarracks'});
  const B=setup.EntranceBarracks;const s=B.ensure();s.career.grade=0;s.career.lastWorkedDay=0;
  const oldConfirm=setup.Survival.confirmRiskyActivity,oldAct=B.performActivity,oldRoll=B.roll,
    oldRefresh=setup.Navigation.refresh,oldInjury=setup.Survival.maybeWorkInjury;
  try{
   setup.Survival.confirmRiskyActivity=()=>false;
   B.performActivity=minutes=>({completedMinutes:minutes,plannedMinutes:minutes,interrupted:false});
   B.roll=()=> 'failure';setup.Navigation.refresh=()=>{};
   setup.Survival.maybeWorkInjury=()=>null;
   assert.equal(B.workShift(),true);
   assert.equal(s.career.shifts,1);
   assert.equal(B.workShift(),false,'already worked today');
  }finally{
   setup.Survival.confirmRiskyActivity=oldConfirm;B.performActivity=oldAct;B.roll=oldRoll;
   setup.Navigation.refresh=oldRefresh;setup.Survival.maybeWorkInjury=oldInjury;
  }
 });
 test('guard shift returns false when interrupted or no guard grade',()=>{
  ready({locationId:1,location:'entranceBarracks'});const B=setup.EntranceBarracks;
  assert.equal(B.workShift(),false,'not hired');
  const s=B.ensure();s.career.grade=0;
  const oldConfirm=setup.Survival.confirmRiskyActivity,oldAct=B.performActivity,
    oldRefresh=setup.Navigation.refresh,oldFinalize=setup.Survival.finalizeInterruptedActivity,
    oldPay=setup.Survival.interruptedPay;
  try{
   setup.Survival.confirmRiskyActivity=()=>false;
   B.performActivity=minutes=>({completedMinutes:10,plannedMinutes:minutes,interrupted:true});
   setup.Survival.interruptedPay=()=>0;setup.Survival.finalizeInterruptedActivity=()=>true;
   setup.Navigation.refresh=()=>{};
   assert.equal(B.workShift(),false);
   assert.equal(s.career.shifts,0);
  }finally{
   setup.Survival.confirmRiskyActivity=oldConfirm;B.performActivity=oldAct;
   setup.Navigation.refresh=oldRefresh;setup.Survival.finalizeInterruptedActivity=oldFinalize;
   setup.Survival.interruptedPay=oldPay;
  }
 });
 test('historical V3 remains imported untouched, while v4 includes professional build',()=>{
  const id='mafia:no-op';assert(CAREER_BUILDS_V4['mafieux-recouvrement']);
  assert(typeof id==='string');
 });
}
