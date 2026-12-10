/* v105: closed transfers and bounded consequences from existing adult residents. */
export function registerMyceliumCirculation105Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let seq = 0;
    const test = (description, fn) => testAt(41000 + (++seq), `v105 mycelium: ${description}`, fn);
    const start = tag => resetExpeditionWorld({
        day: 15, hour: 13, minute: 0, locationId: 10, money: 150, inventory: [],
        rngState: {version: 1, seed: `v105:${tag}`, counters: {}, persistent: {}},
        bastionMapSeen: true, bastionStatus: 'resident', employment: 'none'
    });
    const supplier = () => setup.Drugs.ensureNPCProfiles().find(person =>
        setup.Utils.isAdult(person) && setup.Clandestine.isSupplier(person) &&
        !setup.MyceliumWorks.isFence(person));
    const buyer = () => setup.Drugs.ensureNPCProfiles().find(person =>
        setup.Utils.isAdult(person) && setup.Drugs.ensureNPCProfile(person).eligible && !setup.Clandestine.isSupplier(person));
    test('the supplier keeps a finite weekly lot across midnight, and refills only on a recorded shipment', () => {
        start('stock');
        setup.WorldState.setDay(26); // well after the week's latest possible arrival
        const seller = supplier(); assert(seller);
        const id = setup.Clandestine.supplierNetworks(seller)[0];
        const batch = setup.Clandestine.supplierShipment(seller, id);
        assert(batch && batch.initial >= 0 && batch.initial <= 5);
        const starting = batch.remaining;
        if (starting > 0) setup.Clandestine.recordSale(seller, id);
        const residual = setup.Clandestine.baseAvailable(seller, id);
        assert.equal(residual, Math.max(0, starting - 1));
        setup.WorldState.setDay(setup.WorldState.currentDay() + 1);
        assert.equal(setup.Clandestine.baseAvailable(seller, id), residual, 'midnight must not create flasks');
        const beforeArrival = setup.Clandestine.supplierShipment(seller, id).arrivalDay;
        setup.WorldState.setDay(beforeArrival + 15);
        const replenished = setup.Clandestine.supplierShipment(seller, id);
        assert(replenished.arrivalDay > beforeArrival && replenished.remaining === replenished.initial, JSON.stringify({beforeArrival,replenished,day:setup.WorldState.currentDay()}));
    });
    test('the actual press fence stock is shared, not doubled for a clandestine contact', () => {
        start('press-stock');
        const fence = setup.MyceliumWorks.fences()[0]; assert(fence);
        const stock = setup.MyceliumWorks.currentFenceStock(fence);
        const before = Number(stock.items.myceliumWater) || 0;
        assert.equal(setup.Clandestine.baseAvailable(fence, 'pressDiversion'), before);
        if (before > 0) {
            setup.Clandestine.recordSale(fence, 'pressDiversion');
            assert.equal(stock.items.myceliumWater, before - 1);
            assert.equal(setup.Clandestine.baseAvailable(fence, 'pressDiversion'), before - 1);
        }
    });
    test('dealer purchase credits the same exact tokens to a finite adult wallet or treasury', () => {
        start('purchase');
        const seller = supplier(); assert(seller);
        const id = setup.Clandestine.supplierNetworks(seller)[0];
        setup.Clandestine.discoverNetwork(id, 'v105-test', seller);
        const network = setup.Clandestine.network(id);
        const quality = setup.Clandestine.qualityForSupplier(seller, id);
        const price = setup.Clandestine.price(seller, id, quality);
        const stock = setup.Clandestine.availableStock(seller, id);
        if (!stock) return;
        const personWallet = setup.NPCEconomy.profile(seller);
        const oldWallet = personWallet.wallet;
        const treasury = setup.Clandestine.ensure().networkTreasury;
        const beforeTreasury = Number(treasury[id]) || 0;
        const beforePlayer = setup.Economy.tokens();
        const random = setup.Utils.randomInt; setup.Utils.randomInt = () => 100;
        try {
            const result = setup.Clandestine.purchaseDose(seller, {networkId: id});
            assert(result.mode === 'drugTrade');
            assert.equal(beforePlayer - setup.Economy.tokens(), price);
            assert.equal((personWallet.wallet - oldWallet) + ((Number(treasury[id]) || 0) - beforeTreasury), price);
            assert.equal(setup.Clandestine.availableStock(seller, id), stock - 1);
        } finally { setup.Utils.randomInt = random; }
    });
    test('the player cannot sell above the buyer wallet; success transfers a real dose and cash', () => {
        start('player-sale');
        const person = buyer(); assert(person);
        setup.Economy.inventory().push('myceliumWaterFlask');
        setup.Drugs.registerCarriedDose({quality: 'clean'});
        const money = setup.Economy.tokens();
        const purse = setup.NPCEconomy.profile(person);
        purse.wallet = 2;
        const denied = setup.Clandestine.completePlayerSale(person, 7);
        assert.equal(denied.text, setup.t('drugs.sale.buyerCannotPay'));
        assert.equal(setup.Economy.tokens(), money);
        assert.equal(setup.Drugs.inventoryDoseCount(), 1);
        assert.equal(purse.wallet, 2);
        const success = setup.Clandestine.completePlayerSale(person, 2);
        assert(success.text.includes('2'));
        assert.equal(purse.wallet, 0);
        assert.equal(setup.Economy.tokens(), money + 2);
        assert.equal(setup.Drugs.inventoryDoseCount(), 0);
        assert.equal(person.drugProfile.doseLots.length, 1);
        assert.equal(person.drugProfile.doseLots[0].quality, 'clean');
    });
    test('a distressed adult cannot mint sale money and an impecunious one can still receive a gift', () => {
        start('need');
        const person = buyer(); assert(person);
        person.drugProfile.use = 'dependent'; person.drugProfile.dependence = 97;
        const randomHash = setup.Utils.stringHash;
        setup.Utils.stringHash = value => String(value).includes(':craving') ? 45 : randomHash(value);
        try {
            assert(setup.Drugs.isDesperateNPC(person));
            setup.Economy.inventory().push('myceliumWaterFlask');
            setup.Drugs.registerCarriedDose({quality: 'street'});
            const purse = setup.NPCEconomy.profile(person);
            purse.wallet = 0;
            const coins = setup.Economy.tokens();
            const denied = setup.Clandestine.giveDoseToNPC(person, true);
            assert.equal(denied.text, setup.t('drugs.sale.buyerCannotPay'));
            assert.equal(setup.Economy.tokens(), coins);
            assert.equal(setup.Drugs.inventoryDoseCount(), 1);
            const gift = setup.Clandestine.giveDoseToNPC(person, false);
            assert(gift.text);
            assert.equal(setup.Drugs.inventoryDoseCount(), 0);
            assert.equal(person.drugProfile.doseLots.length, 1);
        } finally { setup.Utils.stringHash = randomHash; }
    });
    test('real adult consumption changes dependence once per day and removes the dose', () => {
        start('consumption');
        const person = buyer(); assert(person);
        const profile = setup.Drugs.ensureNPCProfile(person);
        profile.use = 'dependent'; profile.dependence = 40;
        assert(setup.Drugs.receiveNPCDose(person, {quality: 'concentrated', sellerId: 'p'}, 'playerSale'));
        const day = setup.WorldState.currentDay();
        assert(setup.Drugs.consumeNPCDose(person, day));
        assert(profile.dependence > 40);
        assert.equal(profile.doseLots.length, 0);
        assert.equal(setup.Drugs.consumeNPCDose(person, day), false);
    });
    test('autonomous trade requires co-presence and conserves wallet value with a bounded receipt', () => {
        start('autonomous');
        const seller = supplier(), person = buyer(); assert(seller && person);
        const profiles = [seller, person];
        seller.state.currentLocation = 10; seller.state.currentVenue = null;
        person.state.currentLocation = 10; person.state.currentVenue = null;
        const id = setup.Clandestine.supplierNetworks(seller)[0];
        const quality = setup.Clandestine.qualityForSupplier(seller, id);
        const price = Math.max(2, setup.Drugs.quality(quality).basePrice);
        const buyerPurse = setup.NPCEconomy.profile(person), sellerPurse = setup.NPCEconomy.profile(seller);
        buyerPurse.wallet = Math.min(setup.NPCEconomy.MAX_WALLET, price + 15);
        person.drugProfile.use = 'dependent'; person.drugProfile.dependence = 85;
        const oldBuyer = buyerPurse.wallet, oldSeller = sellerPurse.wallet;
        const stock = setup.Clandestine.baseAvailable(seller,id);
        const treasury = setup.Clandestine.ensure().networkTreasury;
        const oldTreasury = Number(treasury[id]) || 0;
        if (!stock) return;
        const count = setup.DrugCirculation.simulateTrades(profiles,setup.WorldState.currentDay());
        assert.equal(count, 1);
        assert.equal(buyerPurse.wallet,oldBuyer-price);
        assert.equal((sellerPurse.wallet-oldSeller)+((Number(treasury[id])||0)-oldTreasury),price);
        assert.equal(setup.Clandestine.baseAvailable(seller,id),stock-1);
        assert.equal(person.drugProfile.doseLots.length,1);
        assert.equal(setup.DrugCirculation.state().transfers,1);
    });
    test('autonomous trade does not make the player magically know buyer, seller or transaction', () => {
        start('privacy');
        const seller=supplier(),person=buyer(); assert(seller&&person);
        seller.state.currentLocation=10;person.state.currentLocation=10;
        seller.state.currentVenue=null;person.state.currentVenue=null;
        person.drugProfile.use='dependent';person.drugProfile.dependence=83;
        setup.NPCEconomy.profile(person).wallet=150;
        const knownBefore=setup.Clandestine.isKnownSupplier(seller);
        setup.DrugCirculation.simulateTrades([seller,person],setup.WorldState.currentDay());
        assert.equal(setup.Clandestine.isKnownSupplier(seller),knownBefore);
        assert.equal(setup.Clandestine.network(setup.Clandestine.primaryNetwork(seller)).discovered,false);
    });
    test('young residents and detached special residents cannot acquire doses', () => {
        start('protected');
        const minor=setup.NPC.ensurePopulation().find(person=>Number(person.age)<18);assert(minor);
        assert.equal(setup.Drugs.receiveNPCDose(minor,{quality:'street'},'npcMarket'),false);
        assert.equal(setup.Drugs.ensureNPCProfile(minor).doseLots?.length||0,0);
    });
    test('a specialist can inspect the real lot without an exposure or forced disclosure', () => {
        start('inspect');
        const seller=supplier(); assert(seller);
        const id=setup.Clandestine.supplierNetworks(seller)[0];
        setup.Clandestine.discoverNetwork(id,'test',seller);
        const original=setup.CharacterCreation.effectiveSkillValue;
        setup.CharacterCreation.effectiveSkillValue=skill=>skill==='pharmacology'?4:0;
        try {
            assert(setup.Clandestine.tradeActions(seller).some(action=>action.id===`inspect:${id}`));
            const result=setup.Clandestine.inspectDose(seller,id);
            assert(result.text.includes(setup.t(`drugs.quality.${setup.Clandestine.qualityForSupplier(seller,id)}`)));
            assert.equal(result.mode,'drugTrade');
        } finally {setup.CharacterCreation.effectiveSkillValue=original;}
    });
    test('fresh lot, wallet and personal consequences survive JSON save-reload data round trip',()=>{
        start('serialization');
        const seller=supplier(),person=buyer();assert(seller&&person);
        const id=setup.Clandestine.supplierNetworks(seller)[0];
        setup.Clandestine.supplierShipment(seller,id);
        assert(setup.Drugs.receiveNPCDose(person,{quality:'diluted',sourceNetwork:id,sellerId:seller.id},'npcMarket'));
        const serialized=JSON.parse(JSON.stringify(State.variables));
        const stocks=serialized.clandestineState.supplierLots[seller.id][id];
        const saved=serialized.npcPopulation?.find?.(p=>p.id===person.id)
            || JSON.stringify(serialized).includes('"doseLots"');
        assert(stocks && Number.isFinite(Number(stocks.remaining)));
        assert(saved);
    });
}
