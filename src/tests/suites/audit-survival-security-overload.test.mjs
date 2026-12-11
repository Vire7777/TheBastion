/* Claude audit v0.1.189, second stabilisation pass: real behavioral tests. */
export function registerAuditSurvival192Tests(h) {
    const { testAt, assert, setup, State, context, reset, fs, path, JAVASCRIPT } = h;

    testAt(809, 'audit security i18n: interpolated saved names cannot become wiki macros or HTML', () => {
        reset({ bastionName: '<<run $exploited = true>>' });
        const payload = '<<run $exploited = true>> [[Click|Secret]] <img src=x onerror=alert(1)>';
        const key = 'creation.complete.archive';
        const rendered = setup.tWiki(key, { name: payload });
        assert(rendered.includes('&#60;&#60;'), 'SugarCube macro opener must be inert entities');
        assert(!rendered.includes(payload), 'Untrusted string must not appear as wikifier source');
        assert(!rendered.includes('[[Click|Secret]]'), 'Untrusted links must stay inert');
        assert.equal(setup.t(key, { name: payload }).includes(payload), true, 'Plain text translations keep their original values');
        assert(!rendered.includes('<img'), 'HTML must not be embedded in the wiki source');
        const keys = Object.keys(setup.translations.en);
        assert(keys.includes(key));
        assert.equal(setup.escapeWikiValue('Été'), '&#201;&#116;&#233;');
    });

    testAt(810, 'audit security i18n: the actual macro calls the safe wikifier translation', () => {
        reset();
        const macro = h.runtime.macroHandlers.get('i18n');
        assert(macro);
        let wikified = null;
        let translatedNode = null;
        const originalWikifier = context.Wikifier;
        try {
            context.Wikifier = function(element, value) {
                translatedNode = element;
                wikified = String(value);
            };
            const output = { appendChild(element) { translatedNode = element; } };
            macro.handler.call({ args: ['creation.complete.archive', { name: '<<run State.variables.hacked = true>>' }], output });
            assert(wikified && wikified.includes('&#60;&#60;'));
            assert(!wikified.includes('<<run'));
            assert.equal(translatedNode.dataset.soupirI18nKind, 'wiki');
            assert.equal(translatedNode.dataset.soupirI18nKey, 'creation.complete.archive');
            assert.equal(State.variables.hacked, undefined);
        } finally {
            context.Wikifier = originalWikifier;
        }
    });

    testAt(811, 'audit S4: removing an item reduces an existing overload instead of trapping all items', () => {
        reset({ inventory: ['toolRoll', 'toolRoll'], foodRations: 10 });
        const before = setup.Inventory.count();
        assert(before > setup.Inventory.capacity(), 'Test setup must begin overloaded');
        assert.equal(setup.Inventory.canRemoveAt(0, { silent: true }), true);
        assert.equal(setup.Inventory.removeAt(0, { silent: true }), 'toolRoll');
        assert.equal(setup.Inventory.count(), before - 1);
        assert.equal(setup.Inventory.canRemoveAt(-1, { silent: true }), false);
        assert.equal(setup.Inventory.canRemoveAt(999, { silent: true }), false);
        assert.equal(setup.Inventory.canRemoveAt(NaN, { silent: true }), false);
    });

    testAt(812, 'audit S4: removing an equipped capacity item remains forbidden if it worsens overload', () => {
        reset({ inventory: ['backpack', 'toolRoll'], foodRations: 19 });
        // The backpack is not assured to exist in this item catalogue; determine a real capacity item.
        const capacityItem = Object.keys(setup.Inventory.ITEM_RULES).find(id => Number(setup.Inventory.ITEM_RULES[id].capacity) > 0);
        assert(capacityItem, 'Inventory must offer an equipable capacity item');
        reset({ inventory: [capacityItem, 'toolRoll'], foodRations: 19 });
        setup.Inventory.ensureState().equipment[setup.Inventory.itemSlot(capacityItem)] = capacityItem;
        assert(setup.Inventory.count() > setup.Inventory.capacity());
        assert.equal(setup.Inventory.canRemoveAt(0, { silent: true }), false);
        assert.equal(setup.Inventory.canRemoveAt(1, { silent: true }), true);
    });

    testAt(813, 'audit S5: injury at zero HP cannot restore the player to nearly full health', () => {
        reset({ health: 0, injuries: [] });
        const baseline = setup.PlayerState.health();
        assert.equal(baseline, 0);
        setup.Survival.addInjury('bruise', 10, { bodyPart: 'arm', skipTraitReduction: true, skipTraitIncrease: true });
        assert.equal(setup.PlayerState.health(), 0);
        for (const source of ['35-survival/10-survival-system.js', '35-survival/09-survival-activity-system.js', '80-housing/12-housing-expansion-state.js']) {
            assert(!fs.readFileSync(path.join(JAVASCRIPT, source), 'utf8').includes('Number(setup.PlayerState.health()) || 100'));
        }
    });

    testAt(814, 'audit S1: street sleeping works without a room, costs time, and gives inferior recovery', () => {
        reset({ day: 3, hour: 22, fatigue: 85, stress: 15, health: 83, hunger: 20, thirst: 20, money: 0 });
        const originalAdvance = setup.GameTime.advance;
        const originalRandomInt = setup.Utils.randomInt;
        const originalRefresh = setup.LowerDistrict.refresh;
        const originalVenueOwners = setup.LowerDistrict.ensureVenueOwners;
        let minutes = 0;
        try {
            setup.Utils.randomInt = () => 100;
            setup.LowerDistrict.ensureVenueOwners = () => null;
            setup.GameTime.advance = amount => { minutes += amount; return { elapsedMinutes: amount }; };
            setup.LowerDistrict.refresh = () => true;
            assert.equal(setup.Housing.sleepOutside(8), true);
            assert.equal(minutes, 480);
            assert.equal(setup.PlayerState.fatigue(), 57);
            assert(setup.PlayerState.stress() > 15);
            assert.equal(setup.PlayerState.health(), 83, 'Outdoor sleep must not heal wounds');
            assert.equal(setup.Survival.ensure().sleeping, false);
            assert.equal(setup.LowerDistrict.ensure().lastResult.key, 'housing.outside.rest');
        } finally {
            setup.GameTime.advance = originalAdvance;
            setup.Utils.randomInt = originalRandomInt;
            setup.LowerDistrict.refresh = originalRefresh;
            setup.LowerDistrict.ensureVenueOwners = originalVenueOwners;
        }
    });

    testAt(815, 'audit S1: outdoor theft cannot spend more money than the player has', () => {
        reset({ money: 2, health: 50, fatigue: 75 });
        const originals = [setup.GameTime.advance, setup.Utils.randomInt, setup.LowerDistrict.refresh, setup.LowerDistrict.ensureVenueOwners];
        try {
            setup.GameTime.advance = amount => ({ elapsedMinutes: amount });
            setup.Utils.randomInt = () => 1;
            setup.LowerDistrict.ensureVenueOwners = () => null;
            setup.LowerDistrict.refresh = () => true;
            assert.equal(setup.Housing.sleepOutside(4), true);
            assert.equal(setup.Economy.tokens(), 0);
            assert.equal(setup.LowerDistrict.ensure().lastResult.key, 'housing.outside.robbed');
            assert.equal(setup.LowerDistrict.ensure().lastResult.values.amount, 2);
        } finally {
            [setup.GameTime.advance, setup.Utils.randomInt, setup.LowerDistrict.refresh, setup.LowerDistrict.ensureVenueOwners] = originals;
        }
    });

    testAt(816, 'audit S1: street sleep cannot be used when the player already owns a bed', () => {
        reset({ money: 20 });
        setup.Housing.configureResidence({ type: 'private', tenure: 'assigned' });
        const previous = setup.GameTime.advance;
        let advances = 0;
        try {
            setup.GameTime.advance = () => { advances++; return {}; };
            assert.equal(setup.Housing.sleepOutside(8), false);
            assert.equal(advances, 0);
        } finally { setup.GameTime.advance = previous; }
    });

    testAt(817, 'audit S2: overdue rent results in eviction after grace period and persistent debt', () => {
        reset({ money: 0, day: 2, playerHousing: null });
        setup.Housing.configureResidence({ type: 'private', tenure: 'rented',
            billing: { mode: 'weekly', rate: 7, periodDays: 7, nextDueDay: 3 } });
        const housing = setup.Housing.ensure();
        for (let day = 3; day < 17; day += 1) {
            setup.Housing.processBillingDay(housing, day);
            assert.equal(housing.assigned, true, `Unexpected eviction on day ${day}`);
        }
        setup.Housing.processBillingDay(housing, 17);
        assert.equal(housing.assigned, false);
        assert.equal(housing.type, 'none');
        assert.equal(setup.WorldState.housingStatus(), 'none');
        assert(setup.Housing.evictionDebt() >= 14);
        assert.equal(setup.PlayerState.get('housingSearchNeeded', false), true);
        const debt = setup.Housing.evictionDebt();
        setup.Housing.configureResidence({ type: 'private', tenure: 'rented' });
        assert.equal(setup.Housing.evictionDebt(), debt, 'Changing apartments cannot erase the old debt');
    });

    testAt(818, 'audit S2: pay old debt exactly once, no free tokens and no negative balance', () => {
        reset({ money: 0, housingEvictionDebt: 23 });
        assert.equal(setup.Housing.payEvictionDebt(), false);
        assert.equal(setup.Housing.evictionDebt(), 23);
        setup.Economy.setTokens(23);
        assert.equal(setup.Housing.payEvictionDebt(), true);
        assert.equal(setup.Economy.tokens(), 0);
        assert.equal(setup.Housing.evictionDebt(), 0);
        assert.equal(setup.Housing.payEvictionDebt(), false);
    });

    testAt(819, 'audit S2: rent enforcement is registered with world-time hooks', () => {
        const hook = setup.WorldTimeHooks.list().find(entry => entry.id === 'housingRent');
        assert(hook && typeof hook.callback === 'function');
        reset({ money: 0, day: 2 });
        setup.Housing.configureResidence({ type: 'private', tenure: 'rented',
            billing: { mode: 'nightly', rate: 1, periodDays: 1, nextDueDay: 3 } });
        const housing = setup.Housing.ensure();
        const previous = Number(housing.lastDailyUpdate) || 0;
        setup.WorldState.setClock(5, 12, 0);
        hook.callback(15);
        assert(Number(housing.lastDailyUpdate) >= 5 && Number(housing.lastDailyUpdate) > previous);
        assert(housing.billing.arrears >= 3, 'Unvisited rooms must still accrue rent');
    });

    testAt(819.5, 'audit S2: voluntary relocation carries old unpaid rent instead of cancelling it', () => {
        reset({ money: 0, day: 7, housingEvictionDebt: 4 });
        setup.Housing.configureResidence({ type: 'private', tenure: 'rented',
            billing: { mode: 'weekly', rate: 9, periodDays: 7, nextDueDay: 8 } });
        const firstHousing = setup.Housing.ensure();
        setup.Housing.processBillingDay(firstHousing, 8);
        assert.equal(firstHousing.billing.arrears, 9);
        setup.Housing.configureResidence({ type: 'shared', tenure: 'rented',
            billing: { mode: 'weekly', rate: 6, periodDays: 7, nextDueDay: 15 } });
        assert.equal(setup.Housing.evictionDebt(), 13);
        assert.equal(setup.Housing.ensure().billing.arrears, 0);
        assert.equal(setup.Housing.ensure().billing.rate, 6);
        setup.Economy.setTokens(13);
        assert.equal(setup.Housing.payEvictionDebt(), true, 'Prior rent may be settled in a new home');
        assert.equal(setup.Housing.evictionDebt(), 0);
    });

    testAt(819.7, 'v313 housing: automatic arrears recovery prevents eviction of solvent tenant', () => {
        reset({ money: 0, day: 7, playerHousing: null });
        setup.Housing.configureResidence({ type: 'private', tenure: 'rented',
            billing: { mode: 'weekly', rate: 12, periodDays: 7, nextDueDay: 8 } });
        const housing = setup.Housing.ensure();
        setup.Housing.processBillingDay(housing, 8);
        assert.equal(housing.billing.arrears, 12);
        assert.equal(housing.billing.overdueSinceDay, 8);
        setup.Economy.setTokens(27);
        setup.Housing.processBillingDay(housing, 15);
        assert.equal(housing.assigned, true);
        assert.equal(housing.billing.arrears, 0);
        assert.equal(housing.billing.overdueSinceDay, 0);
        assert.equal(setup.Economy.tokens(), 3, 'Pay both overdue and current rent exactly once');
        assert.equal(housing.lastResult.key, 'housing.rent.autoPaid');
        setup.Economy.setTokens(20);
        setup.Housing.processBillingDay(housing, 22);
        assert.equal(housing.assigned, true, 'A cleared overdue week must not trigger an old eviction');
        assert.equal(housing.billing.arrears, 0);
        assert.equal(setup.Economy.tokens(), 8);
    });

    testAt(819.8, 'v313 economy: receiver pays from an actual wallet and respects a daily demand cap', () => {
        reset({ money: 0, day: 10, locationId: 10, inventory: ['glassMarbles'], inventoryUnlocked: true });
        const receiver=setup.NPC.ensurePopulation().find(p=>p.alive!==false && p.age>=18);
        assert(receiver);
        const profile=setup.SocialActions.ensureProfile(receiver);
        profile.wallet=5;
        const originals=[setup.LowerDistrict.venueOwner,setup.InteractionResolution.resolve,
            setup.GameTime.advance,setup.LowerDistrict.refresh];
        try {
            setup.LowerDistrict.venueOwner=()=>receiver;
            setup.InteractionResolution.resolve=()=>({success:false,outcome:'failure'});
            setup.GameTime.advance=()=>{};
            setup.LowerDistrict.refresh=()=>{};
            const total=setup.Economy.tokens()+profile.wallet;
            const beforeCount=setup.Economy.inventory().length;
            setup.LowerDistrict.sellToReceiver(0);
            assert.equal(setup.Economy.inventory().length,beforeCount-1);
            assert.equal(setup.Economy.tokens()+profile.wallet,total,'No tokens may be created by the fence');
            assert.equal(setup.LowerDistrict.receiverDemandRemaining(),4);
            setup.Inventory.addItem('glassMarbles',{silent:true});
            const stock=setup.Economy.inventory().length, money=setup.Economy.tokens();
            setup.LowerDistrict.ensure().receiverBoughtToday=5;
            assert.equal(setup.LowerDistrict.receiverDemandRemaining(),0);
            assert.equal(setup.LowerDistrict.sellToReceiver(0),false);
            assert.equal(setup.Economy.inventory().length,stock);
            assert.equal(setup.Economy.tokens(),money);
        } finally {
            [setup.LowerDistrict.venueOwner,setup.InteractionResolution.resolve,
                setup.GameTime.advance,setup.LowerDistrict.refresh]=originals;
        }
    });
    testAt(819.9, 'v313 economy: objects stall buybacks never create currency', () => {
        reset({ money: 0, day: 10, locationId: 4, inventory:['toolRoll'], inventoryUnlocked: true });
        const seller=setup.NPC.ensurePopulation().find(p=>p.alive!==false && p.age>=18);
        assert(seller);
        const profile=setup.SocialActions.ensureProfile(seller);
        profile.wallet=3;
        const originals=[setup.CentralSquare.marketSupervisor,setup.CentralSquare.marketIsOpen,
            setup.GameTime.advance,setup.CentralSquare.refresh];
        try {
            setup.CentralSquare.marketSupervisor=()=>seller;
            setup.CentralSquare.marketIsOpen=()=>true;
            setup.GameTime.advance=()=>{};
            setup.CentralSquare.refresh=()=>{};
            const total=setup.Economy.tokens()+profile.wallet;
            const initial=setup.Economy.inventory().length;
            assert.equal(setup.CentralSquare.sellItem('toolRoll','objects'),true);
            assert.equal(setup.Economy.inventory().length,initial-1);
            assert.equal(setup.Economy.tokens()+profile.wallet,total);
            assert.equal(setup.CentralSquare.ensure().objectsBuybackToday,1);
            profile.wallet=0;
            setup.Inventory.addItem('toolRoll',{silent:true});
            const money=setup.Economy.tokens();
            assert.equal(setup.CentralSquare.sellItem('toolRoll','objects'),false);
            assert.equal(setup.Economy.tokens(),money);
        } finally {
            [setup.CentralSquare.marketSupervisor,setup.CentralSquare.marketIsOpen,
                setup.GameTime.advance,setup.CentralSquare.refresh]=originals;
        }
    });

    testAt(820, 'audit S1 & S2: four languages include the new street sleep and eviction labels', () => {
        for (const lang of ['en', 'fr', 'es', 'hu']) {
            for (const key of ['housing.outside.action', 'housing.outside.rest', 'housing.outside.robbed', 'housing.outside.evicted', 'housing.outside.payDebt', 'housing.outside.debtPaid']) {
                assert.equal(typeof setup.translations[lang][key], 'string', `${lang}: ${key}`);
            }
        }
    });
}
