/* v0.2.125 — one-time descriptive infirmary inspections, persistent across saves. */
export function registerInfirmaryInspections125Tests(h) {
    const { testAt, assert, setup, State, context, reset } = h;
    let serial = 0;
    const test = (label, fn) => testAt(43100 + (++serial), `v125 infirmary inspections: ${label}`, fn);
    const start = () => {
        reset({ day: 10, hour: 10, minute: 0, locationId: 3, location: 'infirmary',
            bastionStatus: 'resident', infirmaryAssessmentComplete: true,
            playerHousing: { assigned: true, type: 'shared', locationId: 10 },
            money: 50, inventory: [], npcPopulation: [] });
        State.passage = 'BastionInfirmary';
        setup.WorldState.setLocationId(3);
    };
    const flatten = node => [node, ...(node.children || []).flatMap(flatten)];
    const buttons = node => flatten(node).filter(x => x.tagName === 'BUTTON').map(x => x.textContent);
    test('all six descriptive sectors initially available with treatment action', () => {
        start();
        const place = setup.InfirmaryDistrict;
        assert.equal(place.SECTORS.length, 6);
        const root = context.document.createElement('div');
        place.renderPanel(root);
        const labels = buttons(root);
        for (const id of place.SECTORS) {
            assert(place.canInspectSector(id));
            assert(labels.includes(setup.t(`infirmary.district.sector.${id}.action`)), id);
        }
        assert(labels.includes(setup.t('infirmary.district.action.treatments')));
    });
    test('completed inspection is remembered, hidden and blocked before time advances', () => {
        start();
        const place = setup.InfirmaryDistrict;
        const previous = { perform: place.perform, refresh: place.refresh };
        let calls = 0;
        try {
            place.perform = () => { calls++; return { interrupted: false }; };
            place.refresh = () => {};
            assert.equal(place.inspectSector('reception'), true);
            assert.equal(place.ensure().inspectedSectors.reception, true);
            assert.equal(place.canInspectSector('reception'), false);
            assert.equal(place.inspectSector('reception'), false);
            assert.equal(calls, 1);
            const root = context.document.createElement('div');
            place.renderPanel(root);
            const labels = buttons(root);
            assert(!labels.includes(setup.t('infirmary.district.sector.reception.action')));
            assert(labels.includes(setup.t('infirmary.district.sector.curtains.action')));
            assert(labels.includes(setup.t('infirmary.district.action.treatments')));
        } finally { place.perform = previous.perform; place.refresh = previous.refresh; }
    });
    test('completed sector never reappears on a later day', () => {
        start();
        const place = setup.InfirmaryDistrict;
        place.ensure().inspectedSectors.stores = true;
        setup.WorldState.setClock(17, 9, 0);
        assert.equal(place.canInspectSector('stores'), false);
        const root = context.document.createElement('div'); place.renderPanel(root);
        assert(!buttons(root).includes(setup.t('infirmary.district.sector.stores.action')));
    });
    test('interrupted inspection is not marked complete', () => {
        start();
        const place = setup.InfirmaryDistrict;
        const previous = { perform: place.perform, refresh: place.refresh, finalize: setup.Survival.finalizeInterruptedActivity };
        try {
            place.perform = () => ({ interrupted: true });
            place.refresh = () => {};
            setup.Survival.finalizeInterruptedActivity = () => false;
            assert.equal(place.inspectSector('burns'), false);
            assert(!place.ensure().inspectedSectors.burns);
            assert(place.canInspectSector('burns'));
        } finally {
            place.perform = previous.perform;
            place.refresh = previous.refresh;
            setup.Survival.finalizeInterruptedActivity = previous.finalize;
        }
    });
    test('six sectors can be completed once each, leaving treatments and work available', () => {
        start();
        const place = setup.InfirmaryDistrict;
        const previous = { perform: place.perform, refresh: place.refresh };
        let calls = 0;
        try {
            place.perform = () => { calls++; return { interrupted: false }; };
            place.refresh = () => {};
            for (const id of place.SECTORS) assert.equal(place.inspectSector(id), true);
            for (const id of place.SECTORS) assert.equal(place.inspectSector(id), false);
            assert.equal(calls, 6);
            const root = context.document.createElement('div'); place.renderPanel(root);
            const labels = buttons(root);
            for (const id of place.SECTORS) assert(!labels.includes(setup.t(`infirmary.district.sector.${id}.action`)));
            assert(labels.includes(setup.t('infirmary.district.action.treatments')));
            assert(labels.includes(setup.t('infirmary.district.action.smallJobs')));
        } finally { place.perform = previous.perform; place.refresh = previous.refresh; }
    });
    test('old save inspection flags survive JSON serialization and loading', () => {
        start();
        const place = setup.InfirmaryDistrict;
        const oldState = place.ensure();
        oldState.inspectedSectors.isolation = true;
        oldState.inspectedSectors.recovery = true;
        const snapshot = JSON.parse(JSON.stringify(oldState));
        // Mimic a SugarCube state reload using the same state field as 0.2.124.
        setup.WorldState.record().infirmaryDistrict = snapshot;
        assert(!place.canInspectSector('isolation'));
        assert(!place.canInspectSector('recovery'));
        assert(place.canInspectSector('reception'));
        assert(place.canInspectSector('curtains'));
    });
    test('invalid sector is rejected without consuming action time', () => {
        start();
        const place = setup.InfirmaryDistrict;
        const original = place.perform;
        try {
            place.perform = () => { throw new Error('Invalid sector must not advance time'); };
            assert.equal(place.canInspectSector('unknown'), false);
            assert.equal(place.inspectSector('unknown'), false);
        } finally { place.perform = original; }
    });
}
