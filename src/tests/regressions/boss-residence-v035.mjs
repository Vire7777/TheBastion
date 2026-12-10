import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {context,setup,State,engineCalls}=createRuntime(createBundle(loadAndValidateManifest()));
const U=setup.UnderworldCareer,V=setup.UnderworldVenues;
const checks=[];
function verify(name,fn){fn();checks.push(name);}
State.variables=baseVariables(setup,{day:6,hour:19,minute:0,locationId:13,money:100,employment:'underworld'});
State.passage='BastionUpperDistrict';
setup.World.ensure();setup.NPC.updateAllLocations();
const boss=U.boss();assert(U.adult(boss));
const s=U.ensure();s.status='member';s.grade=0;s.metBoss=true;V.state().passActive=true;
verify('eligible member enters existing boss residence',()=>{
 assert.equal(V.canEnterResidence(),true);
 assert.equal(V.enterResidence(),true);
 assert.equal(engineCalls.at(-1).title,'BastionBossResidence');
 State.passage='BastionBossResidence';
 assert.equal(V.atAudience(),true);
});
verify('upper private venues keep their dedicated backgrounds and fixed gramophone tracks',()=>{
 assert.equal(setup.SceneBackgrounds.venues.BastionBossResidence,'assets/backgrounds/boss-residence.webp');
 assert.equal(setup.SceneBackgrounds.venues.BastionUpperGamingHouse,'assets/backgrounds/copper-ledger-gambling-hall.webp');
 assert.equal(setup.SceneAudio.SOURCES.gramophoneJazz,'assets/audio/gramophone-night-jazz.ogg');
 assert.equal(setup.SceneAudio.SOURCES.gramophoneNights,'assets/audio/gramophone-new-orleans-nights.ogg');
 assert.equal(setup.SceneAudio.musicForScene(),'gramophoneJazz');
 State.passage='BastionUpperGamingHouse';
 assert.equal(setup.SceneAudio.musicForScene(),'gramophoneNights');
 State.passage='BastionBossResidence';
});
verify('mission is entered in Tasks immediately with target and district',()=>{
 assert.equal(U.startMission('courier'),true);
 assert(s.mission);
 const task=setup.WorldState.tasks().find(x=>String(x.id).startsWith('goal:underworld:mission:')&&x.status==='active');
 assert(task,'Active mission entry');
 assert(task.titleKey.endsWith('.courier'));
 assert(task.titleValues?.name,'Actual recipient name');
 assert.equal(task.descriptionKey,'boss035.task.description');
 assert(Number.isInteger(task.locationId));
});
verify('completed work stays pending until its report is accepted',()=>{
 s.mission.done=true;s.mission.due=0;U.syncMissionTask035();
 let task=setup.WorldState.tasks().find(x=>String(x.id).startsWith('goal:underworld:mission:'));
 assert.equal(task.descriptionKey,'boss035.task.ready');
 assert.equal(task.status,'active','an unreported result is not a completed mission');
 assert.equal(U.reportMission(),true);
 assert.equal(task.status,'completed','accepting the report completes the task');
});
verify('outsiders cannot enter residence after membership withdrawn',()=>{
 s.status='outsider';assert.equal(V.canEnterResidence(),false);
});
verify('four translations and asset bytes exist',()=>{
 for(const lang of ['en','fr','es','hu'])for(const key of ['boss035.title','boss035.enter','boss035.task.courier'])assert(setup.translations[lang]?.[key],`${lang}/${key}`);
 for(const name of ['backgrounds/boss-residence.webp','backgrounds/copper-ledger-gambling-hall.webp','audio/gramophone-night-jazz.ogg','audio/gramophone-new-orleans-nights.ogg'])assert(fs.existsSync(path.join(src,'assets',name)),name);
});
console.log(`PASS ${checks.length}/${checks.length}: ${checks.join('; ')}`);
