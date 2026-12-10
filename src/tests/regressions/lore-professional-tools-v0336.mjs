import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const ids=new Set(setup.Items.ids());
const skills=setup.CharacterCreation.data.skills.map(s=>s.id);
const tool=setup.Items.all().filter(i=>i.equippable&&i.effects.slot==='tool');
const regular=tool.filter(i=>i.category!=='relic');
assert.equal(ids.size,83);
assert.equal(regular.length,25);
assert.equal(tool.length,26);
assert.equal(skills.length,32);
assert.equal(setup.Items.get('peddlerCompass').category,'relic');
assert.equal(setup.Items.all().filter(x=>x.category==='relic').length,10);
for(const id of ['courierRouteMap','insectTongs','measuringSpoon','medicineVials'])assert(!ids.has(id),`retired item ${id} still active`);
const expected={snareKit:{trapping:2},patientRootTreatise:{mycology:2},herbalismBook:{pharmacology:2},peddlerCompass:{navigation:2},shortClub:{combat:2},hookedKnife:{trapping:1,agility:1}};
for(const [id,bonuses] of Object.entries(expected)){
 const item=setup.Items.get(id);assert(item,`Missing ${id}`);
 assert.deepEqual({...item.effects.skillBonuses},bonuses,`${id} skill mismatch`);
 for(const lang of ['fr','en','es','hu']){
  const label=setup.translations[lang][`item.${id}`];
  const hint=setup.translations[lang][`item.hint.${id}`];
  assert(label?.length>10&&hint?.length>50,`${lang}/${id} lacks literary naming or hint`);
  assert(!/\+\s*\d|XP|bonus/i.test(hint),`${lang}/${id} exposes numbers instead of flavor`);
 }
}
assert(setup.translations.fr['item.hint.snareKit'].includes('rongeurs'));
assert(setup.translations.fr['item.hint.patientRootTreatise'].includes('Racine Patiente'));
assert(setup.translations.fr['item.hint.patientRootTreatise'].includes('Mort Blanche'));
assert(setup.translations.fr['item.hint.patientRootTreatise'].includes('Crocheuses'));
assert(setup.translations.fr['item.hint.patientRootTreatise'].includes('Rondes'));
for(const lang of ['fr','en','es','hu']) {
 const line=setup.translations[lang]['item.hint.patientRootTreatise'];
 assert(line.includes('Crocheuses'),`${lang}: Crocheuses are a canonical proper name`);
 assert(!/Hookers|Ganchudas|Kamp.sok/.test(line),`${lang}: forbidden creature alias`);
}
assert(setup.translations.fr['item.hint.herbalismBook'].includes('plantes'));
assert(setup.translations.fr['item.hint.hookedKnife'].includes('rongeur'));
assert(setup.translations.fr['item.shortClub'].includes('acier'));
assert.equal(setup.translations.fr['item.hint.peddlerCompass'],'M\u00eame lorsque tous les chemins ont disparu sous la cendre, elle continue de pointer le nord.');
for(const id of ['snareKit','patientRootTreatise','herbalismBook']){
 const i=setup.Items.get(id);
 assert(i.giftable && i.markets?.central || i.giftable && i.markets?.workshopOrders,`${id} cannot be obtained`);
 assert(setup.SocialActions.TOOL_GIFT_FIT[id],`${id} has no gift preferences`);
}
assert.equal(setup.SocialActions.toolGiftFit({occupation:'hunter'},setup.SocialActions.giftDefinition('snareKit')),'ideal');
assert.equal(setup.SocialActions.toolGiftFit({occupation:'insectKeeper'},setup.SocialActions.giftDefinition('snareKit')),'mismatch');
assert.equal(setup.SocialActions.toolGiftFit({occupation:'myceliumWorker'},setup.SocialActions.giftDefinition('patientRootTreatise')),'ideal');
assert.equal(setup.SocialActions.toolGiftFit({occupation:'pharmacist'},setup.SocialActions.giftDefinition('herbalismBook')),'ideal');
assert.equal(setup.SocialActions.toolGiftFit({occupation:'rondeCutter'},setup.SocialActions.giftDefinition('peddlerCompass')),null,'valuable relic gifts must stay special');
const ordinaryCoverage=Object.fromEntries(skills.map(s=>[s,0]));
for(const item of regular){
 assert.equal(Object.values(item.effects.skillBonuses).reduce((a,b)=>a+b,0),2);
 for(const s of Object.keys(item.effects.skillBonuses))ordinaryCoverage[s]++;
}
for(const [s,n] of Object.entries(ordinaryCoverage))assert(s==='navigation'?n===0:(n>=1&&n<=2),`${s} unexpectedly covered ${n} times`);
const allCoverage={...ordinaryCoverage,navigation:ordinaryCoverage.navigation+1};
assert(Object.values(allCoverage).every(n=>n>=1&&n<=2),'all 32 skills must have a real item, including excluded relic compass');
const aliases={courierRouteMap:'peddlerCompass',insectTongs:'snareKit',measuringSpoon:'patientRootTreatise',medicineVials:'herbalismBook',insectCage:'notebook',doseVial:'herbalismBook'};
for(const [oldId,newId] of Object.entries(aliases)){
 State.variables=baseVariables(setup,{day:2,locationId:4,money:23,inventory:[oldId],equipment:{tool:oldId},pendingInventoryRewards:[{id:'v36',itemId:oldId,locationKey:'BastionCentralSquare',day:2}]});
 State.passage='BastionCentralSquare';
 setup.CharacterCreation.ensureCharacter();setup.Inventory.ensureState();
 assert.deepEqual([...setup.Economy.inventory()],[newId],`${oldId} inventory migration`);
 assert.equal(setup.Inventory.equippedInSlot('tool'),newId,`${oldId} equip migration`);
 assert.equal(setup.Economy.get('pendingInventoryRewards')[0].itemId,newId,`${oldId} queued reward migration`);
 assert.equal(setup.Economy.tokens(),23,`${oldId} should not charge/refund`);
 setup.Inventory.ensureState();
 assert.deepEqual([...setup.Economy.inventory()],[newId],`${oldId} duplicated on second ensure`);
}
console.log('PASS v0.3.36: 81 items, 25 regular tools, compass-relic Navigation, six lore-correct objects, four languages, skill and save migrations, realistic gifting');
