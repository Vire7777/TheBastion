#!/usr/bin/env node
import { CAREERS } from '../benchmark-standard-v3/profiles-v3.mjs';
import { loadAndValidateManifest,createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime,baseVariables } from '../runtime-fixture.mjs';
const {setup,State} = createRuntime(createBundle(loadAndValidateManifest()));
State.variables=baseVariables(setup,{money:24,infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',day:1,hour:8,minute:0,location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
const known=new Set(setup.CharacterCreation.data.skills.map(s=>s.id));
const out=[];
for(const c of CAREERS.filter(c=>c.kind==='employment')){
 const [provider,type]=String(c.adapter||'').split(':');let grades=[];
 try{
  if(provider==='central')grades=type==='market'?setup.CentralSquare.MARKET_GRADES:setup.CentralSquare.COURIER_GRADES;
  if(provider==='workshops')grades=setup.Workshops.careerData(type).grades;
  if(provider==='myceliumWorks')grades=setup.MyceliumWorks.careerData(type).grades;
  if(provider==='insectWorks')grades=setup.InsectWorks.CAREER_GRADES;
  if(provider==='warehouses')grades=setup.Warehouses.careerData(type).grades;
  if(provider==='communalRestaurant')grades=setup.CommunalRestaurant.careerData(type).grades;
  if(provider==='infirmary')grades=setup.InfirmaryDistrict.careerData(type).grades;
  if(provider==='entranceBarracks')grades=setup.EntranceBarracks.GRADES;
  if(provider==='councilHouse')grades=setup.CouncilHouse.INSPECTOR_GRADES;
 }catch(e){out.push({id:c.id,error:String(e)});continue;}
 const gradeArray=Array.isArray(grades)?grades:Object.values(grades||{});
 out.push({id:c.id,kind:c.kind,firstGrade:gradeArray[0]?.skills,unavailableFirstGrade:(gradeArray[0]?.skills||[]).filter(id=>!known.has(id)), unavailableAcrossAll:[...new Set(gradeArray.flatMap(g=>g.skills||[]).filter(id=>!known.has(id)))],gradeCount:gradeArray.length});
}
console.log(JSON.stringify({gameVersion:setup.GAME_VERSION,skills:[...known],careers:out},null,2));
