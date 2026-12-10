import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';

const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const reset=(items=[],equipment={})=>{
 State.variables=baseVariables(setup,{day:9,hour:12,minute:0,locationId:4,money:500,inventory:items,equipment,foodRations:0,rondePortions:0,waterFlasks:0});
 State.passage='BastionCentralSquare'; setup.CharacterCreation.ensureCharacter();
};
const all=setup.Items.all();
const slots=all.filter(x=>x.equippable && x.effects?.slot==='tool');
const skillIds=setup.CharacterCreation.data.skills.map(x=>x.id);
assert.equal(skillIds.length,32,'entire real character skill registry');
assert.equal(all.length,83,'outdated city map retired; original compass remains');
assert.equal(slots.length,26,'25 ordinary tools plus old-world compass');
const ordinary=slots.filter(x=>x.category!=='relic');
assert.equal(ordinary.length,25,'only ordinary active tools count toward quota');
assert.equal(all.filter(x=>x.category==='relic').length,10,'no extra old world relic was fabricated');
const coverage=new Map(skillIds.map(id=>[id,[]]));
for(const tool of slots){
 const bonus=tool.effects.skillBonuses||{};
 assert(Object.keys(bonus).length>=1 && Object.keys(bonus).length<=2,`${tool.id} must benefit one or two skills`);
 assert.equal(Object.values(bonus).reduce((a,b)=>a+b,0),2,`${tool.id} exactly +2 in total`);
 assert(tool.giftable && tool.encumbrance>0,`${tool.id} tangible, giveable object`);
 for(const [skill,amount] of Object.entries(bonus)){
   assert(coverage.has(skill),`${tool.id} references a nonexistent character skill ${skill}`);
   assert(amount>=1 && amount<=2,`${tool.id} points must be precise integers`);
   if(tool.category!=='relic') coverage.get(skill).push({id:tool.id,amount});
 }
 for(const lang of ['fr','en','es','hu']){
   const name=setup.translations[lang][`item.${tool.id}`];
   const hint=setup.translations[lang][`item.hint.${tool.id}`];
   assert(typeof name==='string'&&name.length>=9,`${lang}: ${tool.id} long descriptive label`);
   assert(typeof hint==='string'&&hint.length>=35,`${lang}: ${tool.id} contextual literary description`);
   assert(!/(?:\+\s*[12]|skillBonus|activeSkillValue|\bXP\b)/i.test(hint),`${lang}: ${tool.id} hint must be indirect`);
 }
 reset([tool.id]);
 const native=Object.fromEntries(Object.keys(bonus).map(skill=>[skill,setup.CharacterCreation.skillValue(skill)]));
 assert.equal(setup.Inventory.equip(tool.id),true,`${tool.id}: equip through real inventory`);
 for(const [skill,amount] of Object.entries(bonus)) {
  assert.equal(setup.CharacterCreation.effectiveSkillValue(skill)-native[skill],amount,`${tool.id}: real temporary effect ${skill}`);
  assert.equal(setup.CharacterCreation.skillValue(skill),native[skill],`${tool.id}: no learnt XP`);
 }
 assert.equal(setup.Inventory.unequip('tool'),true);
 for(const skill of Object.keys(bonus)) assert.equal(setup.CharacterCreation.effectiveSkillValue(skill),native[skill],`${tool.id}: unequip cleans ${skill}`);
}
for(const [id,things] of coverage) assert(id==='navigation'?things.length===0:(things.length>=1 && things.length<=2),`${id}: ordinary tools count ${things.length}`);
assert.equal(ordinary.length<=32,true,'no more than 32 ordinary skill tools');
console.log('PASS: 31 skills covered by 25 non-relic tools, Navigation by existing compass relic only, +2 temporary points');
for(const id of ['scavengerProbe','learningSlate','listeningCone','forgedPasses','escortBadge']){
 const tool=setup.Items.get(id);
 assert(tool&&(tool.markets.central||tool.markets.workshopOrders),`${id}: available through market or workshop`);
 assert.equal(setup.SocialActions.TOOL_GIFT_FIT[id].ideal.length>0,true);
 for(const job of [...setup.SocialActions.TOOL_GIFT_FIT[id].ideal,...setup.SocialActions.TOOL_GIFT_FIT[id].related])
  assert(setup.NPC.OCCUPATIONS[job],`${id}: gift match must use a real NPC job: ${job}`);
}
reset(['peddlerCompass']);
assert.equal(setup.Items.get('peddlerCompass').category,'relic');
assert.equal(setup.OldWorldRelics.skillBonus('navigation'),0,'original compass does not stack passive extra point');
assert.equal(setup.CharacterCreation.effectiveSkillValue('navigation')-setup.CharacterCreation.skillValue('navigation'),0,'compass in bag alone is not an active tool');
assert(setup.Inventory.equip('peddlerCompass'));
assert.equal(setup.CharacterCreation.effectiveSkillValue('navigation')-setup.CharacterCreation.skillValue('navigation'),2);
assert.equal(setup.InteractionResolution.playerSkill('navigation')-setup.CharacterCreation.skillValue('navigation'),2,'no double bonus in NPC/social skill checks');
assert.equal(setup.SocialActions.toolGiftFit({occupation:'rondeCutter'},setup.SocialActions.giftDefinition('peddlerCompass')),null,'valuable relic keeps its generous gift logic');
assert(setup.SocialActions.availableGifts().some(x=>x.id==='peddlerCompass'),'even equipped objects remain giveable gifts');
assert.equal(setup.Inventory.removeAt(0,{silent:true}),'peddlerCompass');
assert.equal(setup.Inventory.equippedInSlot('tool'),null,'giving/removing equipped compass cleans its slot');
assert.equal(setup.CharacterCreation.effectiveSkillValue('navigation')-setup.CharacterCreation.skillValue('navigation'),0,'removing compass stops its bonus');
for(const lang of ['fr','en','es','hu']){
 assert(!/\+1\b/.test(setup.translations[lang]['relic.utility.peddlerCompass.description']),`${lang}: no obsolete passive +1 promise`);
}
assert.equal(setup.translations.fr['item.hint.peddlerCompass'],'Même lorsque tous les chemins ont disparu sous la cendre, elle continue de pointer le nord.');
console.log('PASS: original compass remains a rare gift, is now an active +2 Navigation tool, no passive stacking, poetic hint preserved');
