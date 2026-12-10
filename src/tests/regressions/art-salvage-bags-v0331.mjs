import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from '../runtime-fixture.mjs';

const {setup, State} = createRuntime(createBundle(loadAndValidateManifest()));
const R = setup.ArtSites;
const expected = {
    warehouses:['scrapCloth','wire','dentedBowl'],
    forge:['wire','salvagedMetal','mechanicalParts'],
    presses:['scrapCloth','salvagedMetal','glassMarbles'],
    yard:['mechanicalParts','radioShell','deadTelephone']
};
const frequency = new Map();
for (const [site, parts] of Object.entries(expected)) {
    assert.deepEqual([...R.SITES[site].parts],parts,`${site} must have three location-specific components`);
    assert.equal(new Set(parts).size,3,`${site}: no duplicate visual entries`);
    for (const id of parts) {
        assert(setup.Items.get(id),`${site}/${id}: definition exists`);
        assert(setup.ArtCareer.YARD_IDS.includes(id),`${site}/${id}: used in artistic ecosystem`);
        frequency.set(id,(frequency.get(id)||0)+1);
    }
}
assert.equal(frequency.size,8,'exactly eight distinct art materials');
assert.equal([...frequency.values()].reduce((a,b)=>a+b,0),12,'exactly three per location');
assert.deepEqual([...frequency.entries()].filter(([,n])=>n===2).map(([id])=>id).sort(),
    ['scrapCloth','wire','salvagedMetal','mechanicalParts'].sort());
assert.deepEqual([...frequency.entries()].filter(([,n])=>n===1).map(([id])=>id).sort(),
    ['dentedBowl','glassMarbles','radioShell','deadTelephone'].sort());
assert.equal(R.SCAVENGE_MINUTES,15);
console.log('PASS: 4 locations x 3 components = 12 appearances, 4 shared + 4 unique');

const oldRandom = setup.Utils.randomInt;
try {
    for (const [site, parts] of Object.entries(expected)) {
        const weight = id => Math.max(1,Number(R.SITES[site].weights?.[id]||1));
        const weighted = parts.flatMap(id=>Array.from({length:weight(id)},()=>id));
        for(let ticket=0;ticket<weighted.length;ticket++) {
            setup.Utils.randomInt=(min,max)=>{assert.equal(min,0);assert.equal(max,weighted.length-1);return ticket;};
            assert.equal(R.pickPart(site),weighted[ticket],`${site} ticket ${ticket}`);
        }
    }
} finally {setup.Utils.randomInt=oldRandom;}
assert.deepEqual({...R.SITES.yard.weights},{mechanicalParts:3,radioShell:2,deadTelephone:1});
console.log('PASS: deterministic weighted selection, rare yard finds still weighted 3:2:1');

const reset=(options={})=>{
    State.variables=baseVariables(setup,{day:12,hour:12,minute:0,locationId:4,money:100,inventory:[],foodRations:0,rondePortions:0,waterFlasks:0,...options});
    State.passage='BastionCentralSquare';
};
reset({inventory:['sturdySatchel','backpack']});
assert.equal(setup.Inventory.capacity(),10,'initial bag capacity');
assert(setup.Inventory.equip('sturdySatchel'));
assert.equal(setup.Inventory.capacity(),14,'small bag +4');
assert(setup.Inventory.equip('backpack'));
assert.equal(setup.Inventory.capacity(),18,'advanced bag +8, not cumulative +12');
assert(setup.Inventory.unequip('back'));
assert.equal(setup.Inventory.capacity(),10,'unequipping must restore base capacity');
reset({inventory:['sturdySatchel'],equipment:{back:'sturdySatchel'}});
assert.equal(setup.Inventory.capacity(),14,'existing saved bag automatically uses improved capacity');
reset({inventory:['backpack'],equipment:{back:'backpack'}});
assert.equal(setup.Inventory.capacity(),18,'existing saved advanced bag automatically uses improved capacity');
console.log('PASS: equipped bags +4/+8, one back slot, old saves retain IDs and new capacity');
