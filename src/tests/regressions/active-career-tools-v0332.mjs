import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadAndValidateManifest, createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {CAREERS} from '../benchmark-standard-v3/profiles-v3.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const catalogue=JSON.parse(readFileSync(new URL('../../docs/current/CAREER-ACTIVE-TOOLS-v0.3.36.json',import.meta.url),'utf8'));
assert.equal(Object.keys(catalogue.careers).length,26);
assert.deepEqual(Object.keys(catalogue.careers).sort(),CAREERS.map(x=>x.id).sort());
const reset=(inventory,gear={})=>{State.variables=baseVariables(setup,{day:5,locationId:4,money:100,inventory,equipment:gear,foodRations:0,rondePortions:0,waterFlasks:0});State.passage='BastionCentralSquare';};
const tools=setup.Items.all().filter(x=>x.equippable && x.effects.slot==='tool');
assert.equal(tools.length,26,'25 ordinary tools and the rare compass');
assert.equal(new Set(tools.map(x=>x.id)).size,26);
assert.equal(setup.Items.all().length,83,'outdated map retired; original compass kept');
assert.equal(setup.Items.all().filter(x=>x.category==='material').length,14);
assert.equal(setup.Items.all().filter(x=>x.category==='relic').length,10);
assert.equal(setup.Items.all().filter(x=>x.giftTags.includes('art-scrap')).length,8);
assert.equal(setup.Items.all().filter(x=>x.consumable).length,14);
assert.equal(setup.Items.all().filter(x=>x.equippable && x.effects.slot!=='tool').length,12);
const allIds=new Set(tools.map(x=>x.id));
for (const [career,{item,skills}] of Object.entries(catalogue.careers)) {
 assert(allIds.has(item),`${career}: tool not available`);
 assert.deepEqual({...setup.Items.get(item).effects.skillBonuses},skills,`${career}: skill contract mismatch`);
}
for(const item of tools){
 const bonus=item.effects.skillBonuses||{};
 assert.equal(Object.values(bonus).reduce((a,b)=>a+b,0),2,`${item.id}: two skill points`);
 assert(Object.keys(bonus).length<=2,`${item.id}: max two skills`);
 assert(item.giftable && item.equippable);
 assert(item.markets.central||item.markets.workshopOrders||item.markets.expeditionRelics,`${item.id}: acquisition route`);
 for (const skill of Object.keys(bonus))assert(setup.CharacterCreation.data.skills.some(s=>s.id===skill),`${item.id}: unknown ${skill}`);
 for (const lang of ['fr','en','es','hu']) {
   const t=setup.translations[lang];
   assert(t[item.nameKey] && !t[item.nameKey].includes('['),`${item.id}: ${lang} label`);
   assert(t[`item.hint.${item.id}`],`${item.id}: ${lang} contextual hint`);
 }
}
assert.equal(setup.Items.get('repairKit'),null,'old repairKit removed instead of creating an irrelevant second tier');
assert.equal(setup.Items.validate().length,0);
console.log('PASS: 26 professional career routes, one specialist each, burglary extra, accessible and localized in four languages');
for (const tool of tools) {
 reset([tool.id]);
 const native={...setup.CharacterCreation.ensureCharacter().skillAllocations};
 assert.equal(setup.Inventory.equippedInSlot('tool'),null);
 const original=Object.fromEntries(Object.keys(tool.effects.skillBonuses).map(s=>[s,setup.CharacterCreation.effectiveSkillValue(s)]));
 assert(setup.Inventory.equip(tool.id),`${tool.id} equipped`);
 assert.equal(setup.Inventory.equippedInSlot('tool'),tool.id);
 for (const [skill,bonus] of Object.entries(tool.effects.skillBonuses)){
   const boosted=setup.CharacterCreation.effectiveSkillValue(skill);
   assert.equal(boosted-original[skill],bonus,`${tool.id}: actual skill bonus on ${skill}`);
   assert.equal(setup.Survival.activitySkillValue(skill),boosted,`${tool.id}: workplace shares effective skill`);
   assert.equal(setup.FightMinigame.skill(skill),boosted,`${tool.id}: combat check shares active tool`);
 }
 assert.deepEqual({...setup.CharacterCreation.ensureCharacter().skillAllocations},native,`${tool.id}: no permanent skill points`);
 assert(setup.Inventory.unequip('tool'));
 for(const [skill,before] of Object.entries(original))assert.equal(setup.CharacterCreation.effectiveSkillValue(skill),before,`${tool.id}: unequip resets modifier`);
}
console.log('PASS: all 26 equipable tools including rare compass grant +2 temporarily and revert immediately');
reset(['foldingKnife','pryBar','smithingHammer']);
assert(setup.Inventory.equip('foldingKnife'));
assert.equal(setup.CharacterCreation.effectiveSkillValue('combat')-setup.CharacterCreation.skillValue('combat'),1);
assert(setup.Inventory.equip('pryBar'));
assert.equal(setup.CharacterCreation.effectiveSkillValue('combat'),setup.CharacterCreation.skillValue('combat'),'switch removes knife combat effect');
assert.equal(setup.CharacterCreation.effectiveSkillValue('stealth')-setup.CharacterCreation.skillValue('stealth'),1,'pry bar enables burglary stealth');
assert.equal(setup.CharacterCreation.effectiveSkillValue('agility')-setup.CharacterCreation.skillValue('agility'),1,'pry bar enables burglary agility');
assert(setup.Inventory.equip('smithingHammer'));
assert.equal(setup.CharacterCreation.effectiveSkillValue('metalworking')-setup.CharacterCreation.skillValue('metalworking'),2);
reset(['pryBar'],{tool:'pryBar'});
assert.equal(setup.CharacterCreation.effectiveSkillValue('stealth')-setup.CharacterCreation.skillValue('stealth'),1,'loaded old equipped pry bar works');
reset(['repairKit'],{tool:'repairKit'});
setup.Inventory.ensureState();
assert.equal(setup.Inventory.equippedInSlot('tool'),'toolRoll','legacy kit equipment migrated');
assert.deepEqual([...setup.Economy.inventory()],['toolRoll']);
reset(['toolRoll'],{tool:'toolRoll'});
assert.equal(setup.CharacterCreation.effectiveSkillValue('mechanics')-setup.CharacterCreation.skillValue('mechanics'),1);
setup.Economy.setInventory([]);
assert.equal(setup.CharacterCreation.effectiveSkillValue('mechanics'),setup.CharacterCreation.skillValue('mechanics'),'ghost equipped tool cannot grant skills');
console.log('PASS: switching, old-save migration, no phantom tool bonuses, burglary and combat branches');
