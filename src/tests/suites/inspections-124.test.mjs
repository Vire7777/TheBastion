/* v0.2.124 — inspections: unclutter locations without removing careers or clues. */
export function registerInspections124Tests(h) {
    const {testAt, assert, setup, State, context, reset} = h;
    let serial=0;
    const test = (label,fn) => testAt(43000+(++serial),`v124 inspections: ${label}`,fn);
    const start = (locationId,location,passage) => {
        reset({day:10,hour:10,minute:0,locationId,location,bastionStatus:'resident',
            infirmaryAssessmentComplete:true,playerHousing:{assigned:true,type:'shared',locationId:10},
            money:50,inventory:[],npcPopulation:[]});
        State.passage=passage;
        setup.WorldState.setLocationId(locationId);
    };
    const flatten=node=>[node,...(node.children||[]).flatMap(flatten)];
    const buttons=node=>flatten(node).filter(x=>x.tagName==='BUTTON').map(x=>x.textContent);
    test('art salvage heading has same H2 markup as all location action groups',()=>{
        start(8,'workshops','BastionWorkshopsForge');
        const root=context.document.createElement('div');
        setup.ArtSites.renderScavenge(root,'forge');
        const heading=flatten(root).find(x=>x.textContent===setup.t('art123.scavenge.title'));
        assert(heading && heading.tagName==='H2','New salvage heading must use district H2 style');
        assert(flatten(root).some(x=>String(x.className||'').includes('central-action-group')));
    });
    test('warehouse sections vanish for good after a completed inspection',()=>{
        start(7,'warehouses','BastionWarehouses');
        const work=setup.Warehouses, state=work.ensure();
        const original={perform:work.perform,refresh:work.refresh};
        let calls=0;
        try{
            work.perform=()=>{calls++;return {interrupted:false};};work.refresh=()=>{};
            assert.equal(work.inspectSector('receiving'),true);
            assert.equal(state.inspectedSectors.receiving,true);
            assert.equal(work.inspectSector('receiving'),false);
            assert.equal(calls,1);
            const root=context.document.createElement('div');work.renderPanel(root);
            assert(!buttons(root).includes(setup.t('warehouses.sector.receiving.action')));
            assert(buttons(root).includes(setup.t('warehouses.sector.rations.action')));
        } finally{work.perform=original.perform;work.refresh=original.refresh;}
    });
    test('sealed stores can be retried after permission but not spammed on the same day',()=>{
        start(7,'warehouses','BastionWarehouses');
        const work=setup.Warehouses,state=work.ensure();
        const original={perform:work.perform,refresh:work.refresh};
        try{
            work.perform=()=>({interrupted:false});work.refresh=()=>{};
            assert.equal(work.inspectSector('sealed'),true);
            assert(!state.inspectedSectors.sealed);
            assert.equal(state.deniedSealedDay,10);
            assert.equal(work.inspectSector('sealed'),false);
            let root=context.document.createElement('div');work.renderPanel(root);
            assert(!buttons(root).includes(setup.t('warehouses.sector.sealed.action')));
            state.restrictedAccessDay=10;
            root=context.document.createElement('div');work.renderPanel(root);
            assert(buttons(root).includes(setup.t('warehouses.sector.sealed.action')));
            assert.equal(work.inspectSector('sealed'),true);
            assert.equal(state.inspectedSectors.sealed,true);
            root=context.document.createElement('div');work.renderPanel(root);
            assert(!buttons(root).includes(setup.t('warehouses.sector.sealed.action')));
        }finally{work.perform=original.perform;work.refresh=original.refresh;}
    });
    test('old saves falsely flagged sealed stores as inspected are migrated safely',()=>{
        start(7,'warehouses','BastionWarehouses');
        const state=setup.Warehouses.ensure();
        state.inspectedSectors.sealed=true;
        state.inspectionMigration124=false;
        assert(!setup.Warehouses.ensure().inspectedSectors.sealed);
        assert.equal(state.inspectionMigration124,true);
        state.inspectedSectors.sealed=true;
        assert.equal(setup.Warehouses.ensure().inspectedSectors.sealed,true);
    });
    test('workshop observations hide after a single visit but reset next day',()=>{
        start(8,'workshops','BastionWorkshopsForge');
        const work=setup.Workshops,state=work.ensure();
        const original={advance:work.advance,refresh:work.refresh,tryDiscoverSmallJob:work.tryDiscoverSmallJob,randomInt:setup.Utils.randomInt};
        let calls=0;
        try{
            work.advance=()=>{calls++;return {interrupted:false};};
            work.refresh=()=>{};work.tryDiscoverSmallJob=()=>false;
            setup.Utils.randomInt=(min,max)=>max;
            assert(work.canObserveSector('metalwork'));
            work.observeSector('metalwork');
            assert.equal(state.observedSectorDays.metalwork,10);
            assert.equal(work.observeSector('metalwork'),false);
            assert.equal(calls,1);
            let root=context.document.createElement('div');work.renderPanel(root);
            assert(!buttons(root).includes(setup.t('workshops.action.observe.metalwork')));
            assert(buttons(root).includes(setup.t('workshops.action.observe.repair')));
            setup.WorldState.setClock(11,10,0);
            assert(work.canObserveSector('metalwork'));
            work.observeSector('metalwork');assert.equal(calls,2);
        } finally {work.advance=original.advance;work.refresh=original.refresh;
            work.tryDiscoverSmallJob=original.tryDiscoverSmallJob;setup.Utils.randomInt=original.randomInt;}
    });
    test('insect observations hide for the day, but allow retries until their clue is found',()=>{
        start(5,'insectWorks','BastionInsectWorks');
        const works=setup.InsectWorks,state=works.ensure();
        const original={perform:works.perform,refresh:works.refresh,chance:works.discoveryClueChance,randomInt:setup.Utils.randomInt};
        let calls=0;
        try{
            works.perform=()=>{calls++;return {interrupted:false};};works.refresh=()=>{};
            works.discoveryClueChance=()=>0;setup.Utils.randomInt=()=>100;
            assert(works.canObserveArea('cages'));
            assert.equal(works.observe('cages'),true);
            assert.equal(works.observe('cages'),false);
            assert.equal(calls,1);
            let root=context.document.createElement('div');works.renderPanel(root);
            assert(!buttons(root).includes(setup.t('insect.action.observe.cages')));
            setup.WorldState.setClock(11,10,0);
            assert(works.canObserveArea('cages'));
            state.clues.fighterCages=true;state.pit.clueProgress=1;
            assert(!works.canObserveArea('cages'));
            assert(works.canObserveArea('feed'));
            state.pit.clueProgress=3;
            assert(!works.canObserveArea('feed'));
        }finally{works.perform=original.perform;works.refresh=original.refresh;
            works.discoveryClueChance=original.chance;setup.Utils.randomInt=original.randomInt;}
    });
    test('all four languages explain inspection limits and the gameplay purpose',()=>{
        for(const lang of ['fr','en','es','hu']){
            for(const key of ['warehouses.group.sectors.description','workshops.group.sectors.description','insect.group.areas.description']){
                const value=setup.translations[lang][key];
                assert(value && value.length>45,`${lang}/${key}`);
            }
        }
    });
    test('inspection state remains serializable for saving and loading',()=>{
        start(8,'workshops','BastionWorkshopsForge');
        const obj=setup.Workshops.ensure();obj.observedSectorDays.forge=10;
        assert.equal(JSON.parse(JSON.stringify(obj)).observedSectorDays.forge,10);
        start(5,'insectWorks','BastionInsectWorks');
        const insects=setup.InsectWorks.ensure();insects.observedAreaDays.feed=10;
        assert.equal(JSON.parse(JSON.stringify(insects)).observedAreaDays.feed,10);
        start(7,'warehouses','BastionWarehouses');
        const warehouses=setup.Warehouses.ensure();warehouses.inspectedSectors.ledgers=true;
        assert.equal(JSON.parse(JSON.stringify(warehouses)).inspectedSectors.ledgers,true);
    });
}
