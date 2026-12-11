/* Claude audit: É10/É13 and P4-P6/P8, with real domain APIs. */
export function registerAuditDailyLife197Tests(h) {
    const { testAt, assert, setup, resetExpeditionWorld, setAbsoluteMinute } = h;
    const fresh = (locationId = 7, hour = 12, minute = 0) => {
        resetExpeditionWorld({ day: 12, hour, minute, locationId, infirmaryStage: 'finished',
            money: 100, hunger: 0, thirst: 0, fatigue: 0 });
        return setup.NPCState.population();
    };
    const CW = setup.CasualWork;

    testAt(920, 'audit É10: each existing casual work board uses one shared duration and closing-time rule', () => {
        fresh();
        for (const [id, jobId] of [
            [1, ''], [2, ''], [3, ''], [5, 'scrape'], [6, ''], [7, 'unloadCart'],
            [9, 'washBowls'], [10, ''], [13, 'cleanAsh']
        ]) {
            const ids = {
                1: Object.keys(setup.EntranceBarracks.CASUAL_JOBS),
                2: Object.keys(setup.ExpeditionYard.JOBS),
                3: Object.keys(setup.InfirmaryDistrict.SMALL_JOBS),
                5: Object.keys(setup.InsectWorks.casualJobs()),
                6: Object.keys(setup.MyceliumWorks.SMALL_JOBS),
                7: Object.keys(setup.Warehouses.SMALL_JOBS),
                9: Object.keys(setup.CommunalRestaurant.SMALL_JOBS),
                10: Object.keys(setup.LowerDistrict.SMALL_JOBS),
                13: Object.keys(setup.UpperDistrict.SMALL_JOBS)
            }[id];
            const candidate = jobId || ids[0];
            const job = CW.jobDefinition(id, candidate);
            assert(job && Number(job.duration ?? job.minutes) > 0, `defined job for ${id}`);
            const window = CW.workWindow(id);
            assert(window && window[1] > window[0], `defined opening hours for ${id}`);
            const duration = Number(job.duration ?? job.minutes);
            setAbsoluteMinute((12 - 1) * 1440 + window[1] - duration, id);
            if (id !== 13) assert.equal(CW.canFitJob(id, candidate), true, `last legal start for district ${id}`);
            setAbsoluteMinute((12 - 1) * 1440 + window[1] - duration + 1, id);
            assert.equal(CW.canFitJob(id, candidate), false, `reject a job ending one minute late in ${id}`);
        }
    });

    testAt(921, 'audit É10: a closed job cannot consume an offer or change money', () => {
        fresh(7, 21, 30);
        const id = 'unloadCart';
        const state = CW.ensure();
        const initialMoney = setup.Economy.tokens();
        const offered = CW.generate(7, Object.keys(setup.Warehouses.SMALL_JOBS));
        offered.ids = [id];
        assert.equal(CW.canAccept(7, id, Object.keys(setup.Warehouses.SMALL_JOBS)), false);
        assert.equal(CW.claim(7, id, Object.keys(setup.Warehouses.SMALL_JOBS)), false);
        assert.equal(state.accepted.length, 0);
        assert.equal(setup.Economy.tokens(), initialMoney);
    });

    testAt(922, 'audit É10: work time rule also respects early opening', () => {
        fresh(5, 5, 59);
        assert.equal(CW.fitsBeforeClosing(5, 120), false);
        setAbsoluteMinute((12 - 1) * 1440 + 360, 5);
        assert.equal(CW.fitsBeforeClosing(5, 120), true);
    });

    testAt(923, 'audit É13: lower restaurant aid cannot start in the middle of the night', () => {
        fresh(10, 23, 59);
        const before = setup.Economy.tokens();
        assert.equal(setup.LowerDistrict.helpRestaurant(true), false);
        assert.equal(setup.Economy.tokens(), before);
        assert.equal(CW.canAcceptRevealed(10, 'restaurantHelp'), true);
    });

    testAt(924, 'audit É13: lower restaurant work is accepted at most once a day', () => {
        fresh(10, 12, 0);
        assert(CW.fitsBeforeClosing(10, 90));
        assert(CW.claimRevealed(10, 'restaurantHelp'));
        const initial = setup.Economy.tokens();
        assert.equal(setup.LowerDistrict.helpRestaurant(true), false);
        assert.equal(setup.Economy.tokens(), initial);
        setAbsoluteMinute(12 * 1440 + 12 * 60, 10);
        assert.equal(CW.canAcceptRevealed(10, 'restaurantHelp'), true, 'new day permits new job');
    });

    testAt(925, 'audit É13: rejected warehouse requisition never takes payment or stock', () => {
        fresh(7, 11);
        const state = setup.Warehouses.ensure();
        const id = Object.keys(setup.Warehouses.REQUISITIONS)[0];
        assert(id);
        state.requisitionStock[id] = 2;
        state.requisitionsBoughtToday = 0;
        const price = setup.Warehouses.requisitionPrice(id);
        assert(price > 0);
        setup.Economy.setTokens(Math.max(1000, price + 1));
        const before = setup.Economy.tokens();
        const originalCanAdd = setup.Inventory.canAdd;
        const originalAdd = setup.Inventory.addItem;
        try {
            setup.Inventory.canAdd = () => true;
            setup.Inventory.addItem = () => false;
            assert.equal(setup.Warehouses.buyRequisition(id), false);
            assert.equal(setup.Economy.tokens(), before);
            assert.equal(state.requisitionStock[id], 2);
            assert.equal(state.requisitionsBoughtToday, 0);
        } finally { setup.Inventory.canAdd = originalCanAdd; setup.Inventory.addItem = originalAdd; }
    });

    testAt(925.5, 'audit É13: warehouse result feedback expires on the next day', () => {
        fresh(7, 11);
        const state = setup.Warehouses.ensure();
        setup.Warehouses.setResult('warehouses.result.requisitionBought', { item: 'tool', price: 3 }, 'good');
        assert(state.lastResult);
        setup.Warehouses.ensure();
        assert(state.lastResult, 'still visible during the same day');
        setAbsoluteMinute(12 * 1440 + 11 * 60, 7);
        setup.Warehouses.ensure();
        assert.equal(state.lastResult, null, 'old result cleared on the next day');
    });

    testAt(926, 'audit P4: a minor cannot acquire a biological parent younger than birth age plus 18', () => {
        fresh();
        const adults = [{ id: 'a', age: 21, lastName: 'A', partnerId: null }];
        const minors = [{ id: 'm', age: 16, lastName: 'M' }];
        setup.NPC.assignMinorsToFamilies(minors, adults, new Set());
        assert(!adults[0].socialLinks?.some(link => (link.roles || []).includes('parent')));
        assert(/^family_unaccompanied_/.test(minors[0].familyId));
    });

    testAt(927, 'audit P4: grouped siblings cannot be assigned a parent who is too young for the second child', () => {
        fresh();
        const adults = [{ id: 'p', age: 34, lastName: 'P', partnerId: null, socialLinks: [] }];
        const minors = [{ id: 'young', age: 12, lastName: 'Y', socialLinks: [], knowledge: {} }, { id: 'older', age: 17, lastName: 'O', socialLinks: [], knowledge: {} }];
        setup.NPC.assignMinorsToFamilies(minors, adults, new Set());
        assert(adults[0].socialLinks?.some(link => link.targetId === 'young'));
        assert(!adults[0].socialLinks?.some(link => link.targetId === 'older'));
    });

    testAt(928, 'audit P5: repeated encounters use ordinary per-day relationship caps', () => {
        const people = fresh(10, 11);
        const person = people.find(p => p && p.alive && !p.isMinor && Number(p.age) >= 18);
        assert(person);
        const original = setup.GameTime.advance;
        const originalNote = setup.NPCDesires?.noteIntimacy;
        try {
            setup.GameTime.advance = () => true;
            if (setup.NPCDesires) setup.NPCDesires.noteIntimacy = () => null;
            for (let i = 0; i < 7; i++) {
                assert.equal(setup.RomanceDates.finalizeEncounter({ personId: person.id, source: 'immediate', ending: 'shared' }), true);
            }
            const after = setup.Reputation.individual.ensure(person);
            const budget = setup.SocialActions.ensureProfile(person).memory.relationGainBudget;
            assert((budget.positive.affinity || 0) <= 10);
            assert((budget.positive.romance || 0) <= 10);
            assert((budget.positive.trust || 0) <= 6);
            assert(after);
        } finally {
            setup.GameTime.advance = original;
            if (setup.NPCDesires) setup.NPCDesires.noteIntimacy = originalNote;
        }
    });

    testAt(929, 'audit P6: a restaurant appointment and its 90 minute duration end before closing', () => {
        fresh();
        const times = setup.RomanceDates.venueDefinitions({ traits: [] }).find(v => v.id === 'communalRestaurant').times;
        assert(times.length > 0);
        for (const time of times) assert(time + setup.RomanceDates.APPOINTMENT_DURATION_MINUTES <= setup.CommunalRestaurant.CLOSE_MINUTE);
    });

    testAt(930, 'audit P8: a dead killer is not silently replaced and murders do not continue', () => {
        const people = fresh(12);
        const adult = people.find(p => p && p.alive && !p.isMinor && Number(p.age) >= 18);
        assert(adult);
        const thread = setup.SerialKiller.ensure();
        thread.killerNpcId = adult.id;
        setup.NPCState.markDead(adult, 'incident');
        assert.equal(setup.SerialKiller.ensureKiller(thread), adult);
        assert.equal(thread.killerNpcId, adult.id);
        assert.equal(setup.SerialKiller.canBodyAppear('barracks'), false);
    });

    testAt(931, 'audit P8: the final deduction never exposes a broken button without an identified actor', () => {
        fresh(12);
        const thread = setup.SerialKiller.ensure();
        thread.killerNpcId = 'deleted-person';
        thread.clues = Array.from({ length: setup.SerialKiller.BODY_COUNT }, (_, i) => ({ id: `clue-${i}` }));
        assert.equal(setup.SerialKiller.canDeduce(), false);
        assert.equal(setup.SerialKiller.deduce(), false);
        assert.equal(thread.killerNpcId, 'deleted-person', 'do not substitute a new killer');
    });
}
