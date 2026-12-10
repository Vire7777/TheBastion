import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from '../runtime-fixture.mjs';

const {setup, State} = createRuntime(createBundle(loadAndValidateManifest()));
const reset = (options={}) => { State.variables = baseVariables(setup,{day:12,hour:12,minute:0,locationId:4,money:100,inventory:[],foodRations:0,rondePortions:0,waterFlasks:0,...options}); State.passage='BastionCentralSquare'; };
const ids=setup.Items.all();
const categories={}; for(const x of ids) categories[x.category]=(categories[x.category]||0)+1;
const material=ids.filter(x=>x.category==='material');
const art=ids.filter(x=>x.giftTags.includes('art-scrap'));
const relic=ids.filter(x=>x.category==='relic');
const gear=ids.filter(x=>x.equippable);
const prov=ids.filter(x=>x.consumable);
assert.equal(ids.length,83,'83 active items after outdated city map retired');
assert.equal(material.length,14,'14 construction materials');
assert.equal(art.length,8,'8 artistic salvage parts');
assert.equal(relic.length,10,'10 functional relics');
assert.equal(gear.length,38,'twelve worn items plus 25 ordinary active tools and the compass');
assert.equal(prov.length,14,'six foods, six existing drinks and two new substances');
assert.equal(material.filter(x=>x.rarity<=2).length>=8,true);
for (const id of material) assert.equal(id.giftable,false,`${id.id}: construction is never a gift`);
for (const id of ids.filter(x=>x.category!=='material')) assert.equal(id.giftable,true,`${id.id}: non-material is giftable`);
for(const slot of setup.Inventory.SLOTS.filter(x=>x!=='tool')) assert.equal(gear.filter(x=>x.effects.slot===slot).length,2,`two tiers: ${slot}`);
assert.equal(gear.filter(x=>x.effects.slot==='tool').length,26,'25 ordinary tools plus rare compass');
assert.equal(setup.Items.get('sturdySatchel').effects.capacity,4);
assert.equal(setup.Items.get('backpack').effects.capacity,8);
assert.deepEqual({...setup.Items.get('toolRoll').effects.skillBonuses},{mechanics:1,crafting:1},'Repair tool has two skill points rather than a second tool tier');
assert.equal(setup.Items.validate().length,0);
for(const recipe of Object.values(setup.Housing.PROJECTS)) for(const id of Object.keys(recipe.materials||{})) assert(material.some(x=>x.id===id),`Housing recipe requires unused ${id}`);
for(const recipe of [...Object.values(setup.ArtCareer.RECIPES),...Object.values(setup.ArtCareer.COLLAB_RECIPES)]) for(const id of recipe.parts) assert(art.some(x=>x.id===id),`Artist recipe requires unavailable ${id}`);
for(const item of ids){
 for (const lang of ['fr','en','es','hu']) {
  const t=setup.translations[lang]||{};
  assert(t[item.nameKey] && !t[item.nameKey].startsWith('['),`${item.id} requires ${lang} name`);
  assert(t['item.hint.'+item.id],`${item.id} requires ${lang} item description`);
 }
}
console.log('PASS: 83 catalog identities, 38 equipment, 14 materials, 8 salvage, 10 relics, 14 provisions, all names/hints in four languages');

reset({inventory:['protectiveGloves','wire','peddlerCompass','mushroomBroth','backpack','cutSpiritFlask']});
const adult=setup.NPC.ensurePopulation().find(x=>x.alive&&Number(x.age)>=18);
assert(adult);
const gifts=setup.SocialActions.availableGifts(adult);
for(const id of ['protectiveGloves','wire','peddlerCompass','mushroomBroth','backpack','cutSpiritFlask']) assert(gifts.some(x=>x.id===id),`Missing item gift ${id}`);
assert(!setup.SocialActions.giftCatalog?.planks);
const oldRes=setup.InteractionResolution.score;
setup.InteractionResolution.score=(_,opts)=>({total:opts.baseModifier});
try {
 const original=adult.occupation;
 adult.occupation='blacksmith'; const smith=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('protectiveGloves'));
 adult.occupation='hunter'; const hunter=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('protectiveGloves'));
 assert(smith>hunter,'Blacksmith prefers forge gloves over an unrelated profession');
 adult.occupation='guard'; const rejected=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('wire'));
 adult.occupation='artist'; const welcomed=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('wire'));
 assert(rejected<-2,`Scrap unwelcome to guard: ${rejected}`);
 assert(welcomed>6,`Art material welcome to artist: ${welcomed}`);
 adult.occupation='guard'; const valuable=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('peddlerCompass'));
 assert(valuable>=7,'An authentic functional relic is always appreciated');
 const oneFood=setup.SocialActions.giftScore(adult,setup.SocialActions.giftDefinition('mushroomBroth'));
 assert(oneFood<valuable,`Basic food gift ${oneFood} should be below relic gift ${valuable}`);
 adult.occupation=original;
}finally{setup.InteractionResolution.score=oldRes;}
console.log('PASS: Every non-construction item giftable, occupation-based tastes and high-value relic vs ordinary food');

reset({inventory:['reinforcedBag','workGloves','coarseSoap'],money:12});
setup.Inventory.ensureState();
assert(setup.Economy.inventory().includes('backpack'),'old advanced bag migrated to new backpack');
assert(!setup.Economy.inventory().includes('coarseSoap'));
const after=setup.Economy.tokens();setup.Inventory.ensureState(); assert.equal(setup.Economy.tokens(),after,'migration should not repeatedly refund');
assert(setup.Inventory.equip('backpack'));
assert.equal(setup.Inventory.capacity(),18);
console.log('PASS: old inventory migration, refund idempotence, advanced bag +8 capacity');

reset({inventory:['insectBar','cutSpiritFlask'],money:50,hunger:75,thirst:10,stress:20,intoxication:0});
let oldTime=setup.WorldState.currentMinute();
assert.equal(setup.Inventory.consumeProvision('insectBar',0),true);
assert(!setup.Economy.inventory().includes('insectBar'));
assert(setup.PlayerState.hunger()<75,'Eating must reduce hunger');
assert.equal(setup.Inventory.consumeProvision('cutSpiritFlask',0),true);
assert(!setup.Economy.inventory().includes('cutSpiritFlask'));
assert(setup.PlayerState.intoxication()>0,'Alcohol must affect existing intoxication');
assert(setup.GameTime && setup.WorldState.currentMinute()>oldTime,'Consuming must pass world time');
console.log('PASS: physical food and alcohol consume correctly, affect survival and time');

reset({inventory:[],money:20});
setup.CharacterCreation.ensureCharacter();
const a=setup.ArtCareer;
const work={id:'gift-v330',recipe:Object.keys(a.RECIPES)[0],quality:2,status:'home',madeDay:12};
a.state().works.push(work);
assert(a.placeWork(work),'A unique work must be in inventory');
const token=a.token(work);
assert(setup.SocialActions.availableGifts().some(x=>x.id===token),'Unique artwork must be offered as a gift');
const original=setup.InteractionResolution.score;
setup.InteractionResolution.score=(_,opts)=>({total:opts.baseModifier});
try{
 const recipient=adult;
 assert(setup.SocialActions.giftScore(recipient,setup.SocialActions.giftDefinition(token))>=7,'Finished art welcomed');
 setup.SocialActions.resolveGift(recipient,token);
 assert.equal(work.status,'gifted','Gifts are transferred, not treated as commercial art sales');
 assert.equal(work.giftedTo,recipient.id,'Gift recipient persisted');
 assert(!setup.Economy.inventory().includes(token),'Art token physically transferred');
 assert(!setup.SocialActions.availableGifts().some(x=>x.id===token),'Art cannot be given twice');
}finally{setup.InteractionResolution.score=original;}
console.log('PASS: real artwork ownership transfer and repeat-gift protection');


reset({inventory:[],money:50});
const pit=setup.UnderworldPitManagement;
const pitState=pit.state();
pitState.warehouse.wire=4;pitState.carried.wire=2;
pitState.orders=[{id:1,item:'wire',day:12,eta:15,delivered:false}];
assert.equal(pit.state().warehouse.wire,undefined,'Old pit building wire must be converted');
assert.equal(pit.state().warehouse.cable,4);
assert.equal(pit.state().carried.cable,2);
assert.equal(pit.state().orders[0].item,'cable');
assert.equal(pit.state().warehouse.cable,4,'Pit conversion idempotent');
assert.equal(pit.MATERIALS?.wire,undefined);
const club=setup.GamingSupplies;
const clubState=club.state();clubState.warehouse.wire=3;clubState.carried.wire=1;
clubState.orders=[{serial:1,id:'wire',day:12,due:15}];
assert.equal(club.state().warehouse.cable,3);
assert.equal(club.state().carried.cable,1);
assert.equal(club.state().orders[0].id,'cable');
assert.equal(club.state().warehouse.cable,3,'Club conversion idempotent');
for(const id of ['finish','lighting','backroom','service','audit','roulette','cards','bones','lounge','oversight'])
 for(const materialId of Object.keys(club.requirements(id)||{}))
  assert(material.some(x=>x.id===materialId),`Club construction still needs obsolete ${materialId}`);
for(const id of Object.keys(pit.UPGRADES)) for(const materialId of Object.keys(pit.UPGRADES[id].needs))
  assert(material.some(x=>x.id===materialId),`Insect pit still needs obsolete ${materialId}`);
console.log('PASS: casino and insect-pit construction use the shared material catalog, including legacy stock and orders');

console.log('PASS: v0.3.30 item ecology independent regression');
