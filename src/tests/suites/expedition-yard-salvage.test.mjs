/* v0.2.131 — Rare artist components recovered through unlimited 15-min yard rummaging. */
export function registerExpeditionYardSalvage131Tests(h) {
    const {testAt, assert, setup, State, reset, context, flattenDom, fs, path, JAVASCRIPT} = h;
    let serial = 0;
    const test = (name, fn) => testAt(42820 + (++serial), `v131 expedition yard rummaging: ${name}`, fn);
    const start = (hour = 12, minute = 0) => {
        reset({day:18, hour, minute, locationId:2, location:'expedition', money:100,
            inventory:[], housing:'none', employment:'none', bastionStatus:'resident',
            infirmaryAssessmentComplete:true, infirmaryStage:'finished'});
        State.passage = 'BastionExpeditionYard';
        setup.WorldState.setLocationId(2);
        return setup.ArtSites;
    };
    test('yard is a separate real location containing precisely the three rare artist ingredients', () => {
        const R = start();
        assert(R.SITES.yard);
        assert.equal(R.SITES.yard.location, 2);
        assert.equal(R.SITES.yard.passage, 'BastionExpeditionYard');
        assert.deepEqual([...new Set(R.SITES.yard.parts)].sort(),
            ['mechanicalParts','radioShell','deadTelephone'].sort());
        for (const id of new Set(R.SITES.yard.parts)) {
            assert(setup.Items.get(id), `item ${id} is unregistered`);
            assert(setup.ArtCareer.YARD_IDS.includes(id), `item ${id} not available to artist`);
        }
    });
    test('all four languages describe the new yard section', () => {
        start();
        for (const lang of ['fr','en','es','hu']) {
            for (const key of ['art123.scavenge.yard.title','art123.scavenge.yard.description'])
                assert(setup.translations[lang][key], `${lang}: ${key}`);
        }
    });
    test('new section is wired into the actual yard panel', () => {
        start();
        const container = context.document.createElement('div');
        setup.ExpeditionYard.renderPanel(container);
        const found = flattenDom(container).filter(n => String(n.className || '').includes('art123-scavenge'));
        assert.equal(found.length, 1, 'yard must have exactly one scavenging section');
        assert(flattenDom(found[0]).some(n => n.textContent === setup.t('art123.scavenge.yard.title')));
    });
    test('yard shares the identical success chance while Observation and Artistic Mind help', () => {
        const R = start(), A = setup.ArtCareer;
        const oldSkill = A.skill, oldTrait = A.hasArtMind;
        try {
            A.skill = () => 0; A.hasArtMind = () => false;
            assert.equal(R.findChance(),16);
            assert.equal(R.findChance('forge'),16);
            assert.equal(R.findChance('yard'),16);
            A.hasArtMind = () => true;
            assert.equal(R.findChance('yard'),40);
            A.hasArtMind = () => false; A.skill = id => id === 'observation' ? 4 : 0;
            assert.equal(R.findChance('yard'),60);
            A.hasArtMind = () => true;
            assert.equal(R.findChance('yard'),84);
            A.skill = () => 20;
            assert.equal(R.findChance('yard'),88);
        } finally {A.skill=oldSkill; A.hasArtMind=oldTrait;}
    });
    test('each of the three rare objects can be found as a real inventory item for 15 min', () => {
        const R = start(), oldRandom = setup.Utils.randomInt, oldAdvance = setup.GameTime.advance;
        let elapsed=0;
        try {
            setup.GameTime.advance = n => {elapsed+=n;};
            const desired = [['mechanicalParts',0],['radioShell',3],['deadTelephone',5]];
            for (const [attempt,[expected,index]] of desired.entries()) {
                let call=0;
                setup.Utils.randomInt = (min,max) => (++call === 1 ? 1 : index);
                const result=R.scavenge('yard');
                assert(result?.found,`no success for ${expected}`);
                assert.equal(result.id,expected);
                assert(setup.Economy.inventory().includes(expected));
                assert.equal(result.chance,Math.round(16*Math.pow(0.86,attempt)), "repeated rummaging progressively lowers discovery chance");
            }
            assert.equal(elapsed,45);
            assert.equal(R.state().attempts,3);
            assert.equal(R.state().finds,3);
        } finally {setup.Utils.randomInt=oldRandom; setup.GameTime.advance=oldAdvance;}
    });
    test('no purchase, counterfeit money or expedition stock is created by searching', () => {
        const R=start(), oldRandom=setup.Utils.randomInt, oldAdvance=setup.GameTime.advance;
        const tokens=setup.Economy.tokens();
        const beforeStock=JSON.stringify(setup.ExpeditionYard.ensure({skipRelics:true}).relicMarket.stock);
        const beforeSupply=JSON.stringify(setup.ArtCareer.state().yardStock);
        try {
            setup.Utils.randomInt = (min,max)=>min;
            setup.GameTime.advance = ()=>{};
            assert(R.scavenge('yard').found);
            assert.equal(setup.Economy.tokens(),tokens);
            assert.equal(JSON.stringify(setup.ExpeditionYard.ensure({skipRelics:true}).relicMarket.stock),beforeStock);
            assert.equal(JSON.stringify(setup.ArtCareer.state().yardStock),beforeSupply);
        } finally {setup.Utils.randomInt=oldRandom; setup.GameTime.advance=oldAdvance;}
    });
    test('40 unsuccessful tries remain possible despite the old saved daily cap', () => {
        const R=start(), state=R.state(); state.day=18; state.dailyAttempts=89; state.attempts=100;
        const before=setup.Economy.tokens(),oldRandom=setup.Utils.randomInt,oldAdvance=setup.GameTime.advance;
        let minutes=0;
        try {
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=n=>{minutes+=n;};
            for(let i=0;i<40;i++) {
                const result=R.scavenge('yard');
                assert(result && !result.found, `attempt ${i+1}`);
            }
            assert(R.canScavenge('yard'));
            assert.equal(minutes,600);
            assert.equal(state.dailyAttempts,129);
            assert.equal(state.attempts,140);
            assert.equal(setup.Economy.tokens(),before);
            assert.equal(setup.Economy.inventory().length,0);
            assert.doesNotThrow(()=>JSON.parse(JSON.stringify(state)));
        } finally {setup.Utils.randomInt=oldRandom; setup.GameTime.advance=oldAdvance;}
    });
    test('the yard obeys its public hours, the exact location and the inventory gate', () => {
        const R=start();
        assert(R.canScavenge('yard'));
        State.passage='BastionWarehouses';
        assert.equal(R.canScavenge('yard'),false);
        State.passage='BastionExpeditionYard'; setup.WorldState.setLocationId(7);
        assert.equal(R.canScavenge('yard'),false);
        setup.WorldState.setLocationId(2);
        setup.WorldState.setClock(18,4,29); assert.equal(R.canScavenge('yard'),false);
        setup.WorldState.setClock(18,4,30); assert(R.canScavenge('yard'));
        setup.WorldState.setClock(18,20,45); assert(R.canScavenge('yard'));
        setup.WorldState.setClock(18,20,46); assert.equal(R.canScavenge('yard'),false);
        const oldCanAdd=setup.Inventory.canAdd;
        try {
            setup.WorldState.setClock(18,12,0);
            setup.Inventory.canAdd=()=>false;
            assert.equal(R.canScavenge('yard'),false);
            assert.equal(R.scavenge('yard'),null);
        } finally {setup.Inventory.canAdd=oldCanAdd;}
    });
    test('button stays enabled after many searches; no profession is required', () => {
        const R=start(), s=R.state(); s.day=18; s.dailyAttempts=200;
        const section=context.document.createElement('div');
        let button=null;
        R.renderScavenge(section,'yard',(parent,label,callback,options)=>{
            button={label,callback,options};
        });
        assert(button);
        assert.equal(button.options.disabled,false);
        assert(/15/.test(button.label));
        assert(!button.label.includes('200'));
    });
    test('the other three sites use the new three-part salvage pools and identical success chances', () => {
        const R=start();
        assert.deepEqual([...R.SITES.warehouses.parts],['scrapCloth','wire','dentedBowl']);
        assert.deepEqual([...R.SITES.forge.parts],['wire','salvagedMetal','mechanicalParts']);
        assert.deepEqual([...R.SITES.presses.parts],['scrapCloth','salvagedMetal','glassMarbles']);
        assert.equal(R.findChance('warehouses'),R.findChance());
        assert.equal(R.findChance('forge'),R.findChance());
        assert.equal(R.findChance('presses'),R.findChance());
    });
}
