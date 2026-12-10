/* v0.3.47: police confiscation must remove ONE physical flask and ONE matching
 * metadata lot, preserving the precise identities/properties of other flasks.
 * Includes original P1 reproduction plus 0/1/2/3 doses, interleaved objects,
 * successive seizures, JSON save-state round trip, and actual supplier sale. */
export function registerClandestineConfiscation347Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 500347;
    const test = (name, fn) => testAt(order++, `v347 clandestine confiscation: ${name}`, fn);
    const id = 'myceliumWaterFlask';
    const lots = () => JSON.parse(JSON.stringify(setup.Drugs.ensure().carriedLots));
    const physical = () => setup.Economy.inventory().filter(item => item === id).length;
    const confiscate = () => {
        const oldRandom = setup.Utils.randomInt;
        const oldAdverse = setup.Difficulty.adverseChance;
        setup.Utils.randomInt = () => 1;
        setup.Difficulty.adverseChance = () => 100;
        try { return setup.Clandestine.maybeEnforcement('streetDealers', null); }
        finally { setup.Utils.randomInt = oldRandom; setup.Difficulty.adverseChance = oldAdverse; }
    };
    const seed = (n, prefix = '') => {
        resetExpeditionWorld({ day: 6, hour: 13, minute: 0, locationId: 4, inventory: Array.from({ length: n }, () => id), money: 120, bastionMapSeen: false });
        const qualities = ['concentrated', 'clean', 'adulterated'];
        for (let i = 0; i < n; i++) setup.Drugs.registerCarriedDose({
            quality: qualities[i % qualities.length],
            contaminated: i % 3 === 2,
            sourceNetwork: `${prefix}source-${i}`,
            sellerId: `${prefix}seller-${i}`
        });
        assert.equal(physical(), n);
        assert.equal(lots().length, n);
        return lots();
    };

    for (const n of [0, 1, 2, 3]) {
        test(`${n} doses, one enforcement, all surviving properties aligned`, () => {
            const before = seed(n);
            assert.equal(confiscate().caught, true);
            assert.equal(physical(), Math.max(0, n - 1));
            assert.deepEqual(lots(), before.slice(0, Math.max(0, n - 1)),
                'only the last physical dose and its own metadata may disappear');
        });
    }

    test('interleaved inventory removes last physical copy and leaves other IDs intact', () => {
        const before = seed(3, 'interleaved-');
        State.variables.inventory = [id, 'toolRoll', id, 'smokedMushroomRoll', id];
        const oldInventory = JSON.parse(JSON.stringify(State.variables.inventory));
        assert.equal(confiscate().caught, true);
        assert.deepEqual(JSON.parse(JSON.stringify(State.variables.inventory)), oldInventory.slice(0, -1));
        assert.deepEqual(lots(), before.slice(0, -1));
        assert.equal(physical(), lots().length);
    });

    test('two successive confiscations preserve the first untouched lot and its contamination', () => {
        const before = seed(3, 'multiple-');
        assert.equal(confiscate().caught, true);
        assert.equal(confiscate().caught, true);
        assert.equal(physical(), 1);
        assert.deepEqual(lots(), [before[0]]);
        assert.equal(lots()[0].quality, 'concentrated');
    });

    test('JSON save and reload retain IDs, quality, contamination, provenance after seizure', () => {
        const before = seed(3, 'json-');
        assert.equal(confiscate().caught, true);
        State.variables = JSON.parse(JSON.stringify(State.variables));
        assert.equal(physical(), 2);
        assert.deepEqual(lots(), before.slice(0, -1));
        assert.deepEqual(lots().map(lot => [lot.quality,lot.contaminated,lot.sourceNetwork,lot.sellerId]),
            before.slice(0,-1).map(lot => [lot.quality,lot.contaminated,lot.sourceNetwork,lot.sellerId]));
    });

    test('ordinary untriggered enforcement does not change inventory or metadata', () => {
        const before = seed(3, 'safe-');
        const oldRandom = setup.Utils.randomInt;
        const oldAdverse = setup.Difficulty.adverseChance;
        setup.Utils.randomInt = () => 100;
        setup.Difficulty.adverseChance = () => 0;
        try { assert.equal(setup.Clandestine.maybeEnforcement('streetDealers', null).caught, false); }
        finally { setup.Utils.randomInt = oldRandom; setup.Difficulty.adverseChance = oldAdverse; }
        assert.equal(physical(), 3);
        assert.deepEqual(lots(), before);
    });

    test('real supplier purchase and immediate confiscation leave earlier carried lots intact', () => {
        const before = seed(2, 'purchase-');
        const seller = setup.Drugs.ensureNPCProfiles().find(person => person.age >= 18
            && setup.Clandestine.isSupplier(person) && !setup.MyceliumWorks.isFence(person));
        assert(seller, 'Expected at least one valid drug supplier');
        const networkId = setup.Clandestine.supplierNetworks(seller)[0];
        setup.Clandestine.discoverNetwork(networkId, 'regression-347', seller);
        const oldRandom = setup.Utils.randomInt;
        const oldAdverse = setup.Difficulty.adverseChance;
        setup.Utils.randomInt = () => 1;
        setup.Difficulty.adverseChance = () => 100;
        try {
            const result = setup.Clandestine.purchaseDose(seller, { networkId });
            assert.equal(result.mode, 'drugTrade');
            assert(result.text && result.text !== setup.t('drugs.trade.denied'),
                'purchase must reach a successful sale and its enforcement');
        } finally { setup.Utils.randomInt = oldRandom; setup.Difficulty.adverseChance = oldAdverse; }
        assert.equal(physical(), 2, 'bought flask is confiscated; earlier flasks remain');
        assert.deepEqual(lots(), before, 'earlier lot IDs and properties are unchanged by purchase+seizure');
    });
}
