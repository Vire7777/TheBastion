/* v0.2.130 — No daily cap for ordinary 15-minute salvage searches. */
export function registerUnlimitedSalvage130Tests(h) {
    const {testAt, assert, setup, State, reset} = h;
    let serial=0;
    const test=(name,fn)=>testAt(42790+(++serial),`v130 unlimited salvage: ${name}`,fn);
    const start=(day=16, location=8, passage='BastionWorkshopsForge')=>{
        reset({day,hour:12,minute:0,locationId:location,location:'workshops',money:100,
            inventory:[],housing:'none',employment:'none',bastionStatus:'resident'});
        State.passage=passage;
        setup.WorldState.setLocationId(location);
        return setup.ArtSites;
    };
    test('translation labels have no obsolete daily-remaining counter',()=>{
        start();
        for (const lang of ['fr','en','es','hu']) {
            const label=setup.translations[lang]['art123.scavenge.search'];
            assert(label,`missing ${lang}`);
            assert(!label.includes('{remaining}'),`${lang} still has remaining counter`);
            assert(/15/.test(label),`${lang} lost 15-minute cost`);
        }
    });
    test('old saved day counter of 6 or more never blocks scavenging',()=>{
        const R=start();
        const s=R.state();s.day=16;s.dailyAttempts=200;s.attempts=220;
        assert(R.canScavenge('forge'));
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        try {
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=()=>{};
            assert(R.scavenge('forge'));
            assert.equal(s.dailyAttempts,201);
            assert.equal(s.attempts,221);
            assert.doesNotThrow(()=>JSON.parse(JSON.stringify(s)));
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('20 failed searches remain possible, all costing fifteen minutes and no cash',()=>{
        const R=start();
        const before=setup.Economy.tokens();
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        let elapsed=0;
        try {
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=(n)=>{elapsed+=n;};
            for (let i=0;i<20;i++) {
                const result=R.scavenge('forge');
                assert(result && !result.found,`search ${i+1} did not execute or unexpectedly succeeded`);
            }
            assert(R.canScavenge('forge'));
            assert.equal(elapsed,300);
            assert.equal(R.state().dailyAttempts,20);
            assert.equal(R.state().attempts,20);
            assert.equal(setup.Economy.tokens(),before);
            assert.equal(setup.Economy.inventory().length,0);
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('limit does not reappear when changing between all three locations',()=>{
        const R=start();
        const oldRandom=setup.Utils.randomInt,oldTime=setup.GameTime.advance;
        try {
            setup.Utils.randomInt=(min,max)=>max;
            setup.GameTime.advance=()=>{};
            for (const [site,passage,location] of [
                ['forge','BastionWorkshopsForge',8],
                ['warehouses','BastionWarehouses',7],
                ['presses','BastionMyceliumWorks',6]
            ]) {
                State.passage=passage;setup.WorldState.setLocationId(location);
                assert(R.canScavenge(site),`unable to search ${site}`);
                for(let i=0;i<7;i++)assert(R.scavenge(site),`${site} blocked after ${i} attempts`);
            }
            assert.equal(R.state().dailyAttempts,21);
            assert.equal(R.state().attempts,21);
        } finally {setup.Utils.randomInt=oldRandom;setup.GameTime.advance=oldTime;}
    });
    test('normal time-window and inventory gates still apply',()=>{
        const R=start();
        const oldCanFit=setup.Workshops.canFit,oldCanAdd=setup.Inventory.canAdd;
        try {
            R.state().dailyAttempts=99;
            setup.Workshops.canFit=()=>false;
            assert.equal(R.canScavenge('forge'),false);
            setup.Workshops.canFit=()=>true;
            assert.equal(R.canScavenge('forge'),true);
            setup.Inventory.canAdd=()=>false;
            assert.equal(R.canScavenge('forge'),false);
            assert.equal(R.scavenge('forge'),null);
        } finally {setup.Workshops.canFit=oldCanFit;setup.Inventory.canAdd=oldCanAdd;}
    });
    test('action button stays enabled after 99 searches and shows no quota',()=>{
        const R=start();
        const s=R.state();s.day=16;s.dailyAttempts=99;s.attempts=99;
        let lastButton=null;
        const container=h.context.document.createElement('div');
        R.renderScavenge(container,'forge',(parent,label,callback,opts)=>{
            lastButton={label,callback,opts};
        });
        assert(lastButton,'missing search action');
        assert.equal(lastButton.opts.disabled,false);
        assert(!lastButton.label.includes('remaining'));
        assert(!lastButton.label.includes('99'));
    });
}
