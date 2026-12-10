import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {CAREERS} from '../benchmark-standard-v3/profiles-v3.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const skills=setup.CharacterCreation.data.skills.map(x=>x.id);
const tools=setup.Items.all().filter(i=>i.equippable && i.effects?.slot==='tool' && i.category!=='relic');
const relics=setup.Items.all().filter(i=>i.category==='relic');
const counts=Object.fromEntries(skills.map(s=>[s,0]));
assert.equal(skills.length,32);
assert.equal(tools.length,25);
assert(tools.length<=32);
assert.equal(relics.length,10);
assert.equal(setup.Items.all().length,83);
for(const t of tools){
 assert(t.giftable,`Gift denied: ${t.id}`);
 assert(['central','workshopOrders'].some(x=>t.markets[x]),`No ordinary acquisition: ${t.id}`);
 const b=t.effects.skillBonuses;
 assert(Object.keys(b).length>=1 && Object.keys(b).length<=2,`${t.id}: skill count`);
 assert.equal(Object.values(b).reduce((a,v)=>a+v,0),2,`${t.id}: temporary points`);
 for(const [s,v] of Object.entries(b)) {assert(s in counts,`unknown skill ${s}`);assert(Number.isInteger(v)&&v>=1&&v<=2);counts[s]++;}
 for(const lang of ['fr','en','es','hu']){
  const tset=setup.translations[lang];
  assert((tset[t.nameKey]||'').length>8,`${lang}/${t.id} label`);
  assert((tset[`item.hint.${t.id}`]||'').length>=30,`${lang}/${t.id} hint`);
  assert(!/\+\s*[12]/.test(tset[`item.hint.${t.id}`]),`${lang}/${t.id}: numeric hints`);
 }
}
for(const [s,n] of Object.entries(counts))assert(s==='navigation'?n===0:(n>=1&&n<=2),`${s}: ${n} ordinary tools; the sole navigator is the excluded old-world compass`);
const careerTable=JSON.parse(readFileSync(new URL('../../docs/current/CAREER-ACTIVE-TOOLS-v0.3.36.json',import.meta.url),'utf8'));
assert.deepEqual(Object.keys(careerTable.careers).sort(),CAREERS.map(c=>c.id).sort());
for(const [career,entry] of Object.entries(careerTable.careers)){
 const tool=setup.Items.get(entry.item);
 assert(tool?.equippable && tool.effects?.slot==='tool',`${career} missing active tool`);
 assert.deepEqual({...tool.effects.skillBonuses},entry.skills,`${career}: stale skill mapping`);
}
const replace={writingKit:'notebook',insectCage:'notebook',doseVial:'herbalismBook',worryStone:'escortBadge',cordCoil:'ropeCoil',merchantLedger:'magnifyingLens',courierRouteMap:'peddlerCompass',insectTongs:'snareKit',measuringSpoon:'patientRootTreatise',medicineVials:'herbalismBook'};
const originalRelic=setup.Items.get('peddlerMultitool');
assert.deepEqual({...originalRelic.effects.skillBonuses},{crafting:1,scavenging:1},'Relic unchanged from v0.3.34');
assert.deepEqual({...setup.Items.get('peddlerCompass').effects.skillBonuses},{navigation:2},'Compass unchanged');
for(const [oldId,newId] of Object.entries(replace)){
 assert.equal(setup.Items.get(oldId),null,`${oldId} must be absent`);
 assert(setup.Items.get(newId)?.equippable,`${newId} replacement unavailable`);
 State.variables=baseVariables(setup,{day:2,locationId:4,money:90,
    inventory:[oldId],equipment:{tool:oldId},pendingInventoryRewards:[{id:'old',itemId:oldId,source:'test',locationKey:'BastionCentralSquare',day:2}],
    foodRations:0,rondePortions:0,waterFlasks:0});State.passage='BastionCentralSquare';
 setup.CharacterCreation.ensureCharacter();
 setup.Inventory.ensureState();
 assert.deepEqual(setup.Economy.inventory(),[newId],`${oldId} inventory migration`);
 assert.equal(setup.Inventory.equippedInSlot('tool'),newId,`${oldId} equipped migration`);
 assert.equal(setup.Economy.get('pendingInventoryRewards',[])[0].itemId,newId,`${oldId} pending reward migration`);
 assert.equal(setup.Economy.tokens(),90,`${oldId} migration should not refund or charge unexpectedly`);
 setup.Inventory.ensureState();
 assert.deepEqual(setup.Economy.inventory(),[newId],`${oldId} idempotent`);
 const gift=setup.SocialActions.giftDefinition(newId);
 assert(gift && (setup.SocialActions.TOOL_GIFT_FIT[newId] || setup.Items.get(newId).category==='relic'),`${newId} missing professional gift behavior`);
}
console.log('PASS v0.3.36: 25 ordinary active tools cover 31 skills, rare compass alone covers Navigation; all careers, gifts, ten save migrations');
