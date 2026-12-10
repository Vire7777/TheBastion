import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';

const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
let count=0;
function check(name,fn){ fn(); count++; console.log('PASS:',name); }
State.variables=baseVariables(setup,{day:6,hour:20,minute:0,locationId:13,money:120});
setup.World.ensure();
const U=setup.UpperDistrict;

check('background is registered and exists in assets',()=>{
 assert.equal(setup.SceneBackgrounds.venues.BastionUpperGamingHouse,
    'assets/backgrounds/copper-ledger-gambling-hall.webp');
 assert(fs.existsSync(path.join(src,'assets/backgrounds/copper-ledger-gambling-hall.webp')));
 const assets=JSON.parse(fs.readFileSync(path.join(src,'build/assets-manifest.json'),'utf8'));
 assert(assets.assets.some(a=>a.path==='backgrounds/copper-ledger-gambling-hall.webp'&&a.required));
});
check('casino and boss tracks are fixed, distinct and localized',()=>{
 State.passage='BastionUpperGamingHouse';
 assert.equal(setup.SceneAudio.musicForScene(),'gramophoneNights');
 State.passage='BastionBossResidence';
 assert.equal(setup.SceneAudio.musicForScene(),'gramophoneJazz');
 for(const lang of ['fr','en','es','hu']){
   assert(setup.translations[lang]['upper.gaming.feeling.label']);
   for(const kind of ['bad','anotherTime','rebound','lucky','sure','random.blur','random.swing','random.coin'])
     assert(setup.translations[lang]['upper.gaming.feeling.'+kind],`${lang}/${kind}`);
 }
});
const skill=setup.InteractionResolution.playerSkill;
const trait=setup.GamingLuck.hasTrait;
check('without skill or lucky trait an uninformed hint is unrelated to real odds',()=>{
 setup.InteractionResolution.playerSkill=()=>0;
 setup.GamingLuck.hasTrait=()=>false;
 const f=U.gamingFeeling('ledgerCards',5);
 assert(f && f.reliable===false && f.key.startsWith('upper.gaming.feeling.'));
 assert.equal(f.key,U.gamingFeeling('ledgerCards',5).key);
 const origRisk=U.gamingRisk;
 U.gamingRisk=(id,bet)=>({jackpot:35,win:45,push:10,loss:10});
 assert.equal(U.gamingFeeling('ledgerCards',5).key,f.key,'uninformed feeling must not leak odds');
 U.gamingRisk=origRisk;
});
check('adequate card skills produce an informed hint',()=>{
 setup.InteractionResolution.playerSkill=()=>5;
 setup.GamingLuck.hasTrait=()=>false;
 const f=U.gamingFeeling('ledgerCards',5);
 assert(f && f.reliable===true);
});
check('bones rely on luck trait and not on ordinary skill',()=>{
 setup.InteractionResolution.playerSkill=()=>9;
 setup.GamingLuck.hasTrait=()=>false;
 assert.equal(U.gamingFeeling('ashBones',5).reliable,false);
 setup.GamingLuck.hasTrait=()=>true;
 assert.equal(U.gamingFeeling('ashBones',5).reliable,true);
});
check('render function uses standard open groups without numerical odds panels',()=>{
 const ui=fs.readFileSync(path.join(src,'javascript/82-upper-district/60-upper-district-interface.js'),'utf8');
 const start=ui.indexOf('setup.UpperDistrict.renderGamingPanel = function');
 const end=ui.indexOf('Macro.add("upperdistrictpanel"',start);
 assert(start>=0&&end>start);
 const section=ui.slice(start,end);
 assert(!section.includes('document.createElement("details")'));
 assert(!section.includes('upper.gaming.odds.'));
 assert(section.includes('setup.UpperDistrict.renderGroup('));
 assert(section.includes('setup.UpperDistrict.gamingFeeling('));
 assert(section.includes('betActions.className = "upper-gaming-bets"'), 'stakes require a dedicated row');
 assert(section.includes('setup.UpperDistrict.addButton(betActions,'), 'stake buttons must render in the dedicated row');
 const css=fs.readFileSync(path.join(src,'styles/82-upper-district/00-upper-district.css'),'utf8');
 assert(css.includes('.upper-gaming-panel .upper-gaming-bets'), 'bet row must have explicit responsive styling');
});
setup.InteractionResolution.playerSkill=skill;
setup.GamingLuck.hasTrait=trait;
console.log(`PASS ${count}/${count} — Copper Ledger v0.3.9`);
