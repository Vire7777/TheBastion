import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const reset=(opts={})=>{
  State.variables=baseVariables(setup,{day:16,hour:11,minute:10,locationId:10,money:250,inventory:[],...opts});
  State.passage='BastionLowerBar';
};
reset();
assert.equal(setup.Items.all().length,83);
assert.equal(new Set(setup.Items.ORDER).size,83,'all 83 catalogue items have stable order identifiers');
for (const id of ['protectiveGloves','sturdySatchel']) {
 const item=setup.Items.get(id);
 assert(item && Object.keys(item.markets||{}).length>0,`${id} can be re-obtained`);
 assert(item.resaleValue < item.baseValue,'no instant base-value arbitrage');
}
const ordinary=setup.CentralSquare.MARKET_ITEMS.map(item=>item.id);
for(const id of ['stimulantPowderSachet','strongSpiritFlask','whiteDeathRakiaFlask'])
 assert(!ordinary.includes(id),`${id} is never sold at the central market`);
for(const id of ['mushroomBeerFlask','cutSpiritFlask','smokedMushroomRoll'])
 assert(ordinary.includes(id),`${id} available at central market`);
const seller=setup.NPC.ensurePopulation().find(p=>p.alive&&p.age>=18&&setup.Clandestine.supplierNetworks(p).length);
assert(seller,'a real adult supplier exists');
const supplierNetwork=setup.Clandestine.supplierNetworks(seller)[0];
assert(setup.Clandestine.discoverNetwork(supplierNetwork,'test',seller)!==null);
assert(setup.Clandestine.isKnownSupplier(seller));
const offers=setup.Clandestine.tradeActions(seller);
for(const id of ['stimulantPowderSachet']) {
 assert(offers.some(x=>x.id===`buyOther:${id}`),`${id} offered by existing supplier`);
 const beforeMoney=setup.Economy.tokens();
 const beforeLength=setup.Economy.inventory().length;
 const beforeStock=setup.Substances.otherStock(seller,id);
 const action=setup.Substances.purchaseOther(seller,id);
 assert.equal(action.mode,'drugTrade');
 assert.equal(setup.Economy.inventory().length,beforeLength+1,'bought a real item');
 assert(setup.Economy.inventory().includes(id));
 assert.equal(setup.Economy.tokens(),beforeMoney-setup.Substances.SUBSTANCES[id].price,'exactly one purchase');
 assert.equal(setup.Substances.otherStock(seller,id),beforeStock-1,'stock really diminished');
}
// A full inventory must neither be charged nor be given another item.
setup.Economy.setInventory(Array(25).fill('workGloves'));
const beforeFullMoney=setup.Economy.tokens();
const beforeFullInventory=setup.Economy.inventory().slice();
setup.Substances.purchaseOther(seller,'stimulantPowderSachet');
assert.equal(setup.Economy.tokens(),beforeFullMoney);
assert.deepEqual(setup.Economy.inventory(),beforeFullInventory);
// No contraband presented as a gift to children.
const minor=setup.NPC.ensurePopulation().find(p=>p.alive&&p.age<18);
assert(minor,'minor fixture exists');
setup.Economy.setInventory(['smokedMushroomRoll','stimulantPowderSachet','mushroomBeerFlask','whiteDeathRakiaFlask']);
const minorGifts=setup.SocialActions.availableGifts(minor);
for(const id of ['smokedMushroomRoll','stimulantPowderSachet','mushroomBeerFlask','whiteDeathRakiaFlask'])
 assert(!minorGifts.some(g=>g.id===id),`no restricted gift to a minor: ${id}`);
console.log('PASS: all 83 ordered objects, market supply, real clandestine purchases, full bags, no minors');
