import assert from 'node:assert/strict';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from '../runtime-fixture.mjs';

const { setup, State } = createRuntime(createBundle(loadAndValidateManifest()));
const reset = (o = {}) => {
    State.variables = baseVariables(setup, {
        day: 12, hour: 19, minute: 0, locationId: 10,
        money: 100, inventory: [], foodRations: 0, rondePortions: 0, waterFlasks: 0,
        stress: 40, thirst: 30, intoxication: 0, ...o
    });
    State.passage = 'BastionLowerBar';
};

const marketIds = new Set(setup.CentralSquare.MARKET_ITEMS.map(x => x.id));
for (const id of ['mushroomBeerFlask','cutSpiritFlask']) {
    assert(marketIds.has(id), `${id} should be sold at central market`);
    assert.equal(setup.CentralSquare.marketStallForItem110({ id }), 'food');
}
for (const id of ['strongSpiritFlask','whiteDeathRakiaFlask']) {
    assert(!marketIds.has(id), `${id} must be bar-exclusive`);
}
assert.deepEqual(
    Object.keys(setup.LowerDistrict.BAR_DRINKS),
    ['mushroomBeer','cutSpirit','houseMix','strongSpirit','whiteDeathRakia']
);
assert.deepEqual(Object.keys(setup.LowerDistrict.BAR_BOTTLES),
    ['mushroomBeer','cutSpirit','strongSpirit','whiteDeathRakia']);
assert.equal(setup.LowerDistrict.BAR_BOTTLES.houseMix, undefined);
assert.equal(setup.Items.all().length, 83);
assert.equal(setup.Items.all().filter(x=>x.consumable).length,14);
for (const id of ['mushroomBeerFlask', 'whiteDeathRakiaFlask']) {
    assert.equal(setup.Items.get(id)?.giftable,true);
    assert.equal(setup.Items.get(id)?.consumable,true);
    for (const lang of ['fr','en','es','hu']) {
        const dict = setup.translations[lang];
        assert(dict[setup.Items.get(id).nameKey], `${lang} name for ${id}`);
        assert(dict['item.hint.'+id], `${lang} indirect hint for ${id}`);
    }
}
for(const lang of ['fr','en','es','hu']){
    for(const suffix of [
        'mushroomBeer','mushroomBeer.description',
        'whiteDeathRakia','whiteDeathRakia.description',
        'buyBottle','effects.hydrating'
    ]) assert(setup.translations[lang]['lower.bar.'+(suffix==='buyBottle' ? 'buyBottle' : suffix==='effects.hydrating' ? 'drink.effects.hydrating' : 'drink.'+suffix)], `${lang}: bar ${suffix}`);
}
console.log('PASS: market low-strength only, four sealed bar bottles, five bar services, four-language labels');

reset({ inventory:['mushroomBeerFlask'], thirst:30, intoxication:0 });
assert(setup.Inventory.consumeProvision('mushroomBeerFlask',0));
assert(setup.PlayerState.thirst() < 30, 'weak beer should slightly hydrate');
assert(setup.PlayerState.intoxication() > 0, 'weak beer remains alcoholic');
reset({ inventory:['whiteDeathRakiaFlask'], thirst:30, intoxication:0 });
assert(setup.Inventory.consumeProvision('whiteDeathRakiaFlask',0));
assert(setup.PlayerState.thirst() > 30, 'strong rakia should increase thirst');
assert(setup.PlayerState.intoxication() >= 25, 'strong rakia should intoxicate more');
console.log('PASS: inventory consumption differentiates weak beer and strong rakia');

reset();
// Model tests do not render a DOM; silence only the venue refresh action.
const originalRefresh=setup.LowerDistrict.refresh;
setup.LowerDistrict.refresh=()=>{};
try {
    const moneyBefore=setup.Economy.tokens();
    const bottlePrice=setup.LowerDistrict.localPrice(Math.max(
        setup.Items.get('whiteDeathRakiaFlask').baseValue,
        setup.LowerDistrict.BAR_DRINKS.whiteDeathRakia.price));
    assert.equal(setup.LowerDistrict.buyBarBottle('whiteDeathRakia'),true);
    assert(setup.Economy.inventory().includes('whiteDeathRakiaFlask'));
    assert.equal(setup.Economy.tokens(), moneyBefore-bottlePrice);
    assert.equal(setup.LowerDistrict.buyBarBottle('houseMix'),false);
    assert.equal(setup.LowerDistrict.buyBarBottle('unknown'),false);
} finally { setup.LowerDistrict.refresh=originalRefresh; }
console.log('PASS: bar bottle purchase transfers physical goods, charges once, and rejects unsupported drinks');
