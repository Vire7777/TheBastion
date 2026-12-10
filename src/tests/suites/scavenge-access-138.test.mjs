/* v0.2.138 — Searches have no daily quota; show truthful blocking reasons. */
export function registerScavengeAccess138Tests(h) {
    const {testAt, assert, setup, State, reset} = h;
    let seq = 0;
    const test = (label, fn) => testAt(43500 + ++seq, `v138 scavenging access: ${label}`, fn);
    const enter = (hour=12, minute=0, site='warehouses') => {
        const destinations = {
            warehouses:['BastionWarehouses',7],
            forge:['BastionWorkshopsForge',8],
            presses:['BastionMyceliumWorks',6],
            yard:['BastionExpeditionYard',2]
        };
        const [passage, location] = destinations[site];
        reset({day:26,hour,minute,locationId:location,location:'warehouses',money:25,
            inventory:[],housing:'none',employment:'none',bastionStatus:'resident'});
        State.passage=passage;
        setup.WorldState.setLocationId(location);
        return setup.ArtSites;
    };
    test('source and translations expose no daily quota for any of four sites', () => {
        const R=enter();
        assert.equal(Object.keys(R.SITES).length,4);
        for (const lang of ['fr','en','es','hu']) {
            const d=setup.translations[lang];
            for(const key of ['art123.scavenge.rules','art123.scavenge.blocked.hours','art123.scavenge.blocked.place'])
                assert(d[key], `${lang} missing ${key}`);
            assert(d['art123.scavenge.blocked.hours'].includes('{open}'));
            assert(d['art123.scavenge.blocked.hours'].includes('{last}'));
        }
    });
    test('20 searches in warehouses are permitted during opening hours despite daily counter', () => {
        const R=enter(12,0), s=R.state();
        s.day=26;s.dailyAttempts=6;
        const originalRandom=setup.Utils.randomInt,originalAdvance=setup.GameTime.advance;
        let elapsed=0;
        try {
            setup.Utils.randomInt=(lo,hi)=>hi;
            setup.GameTime.advance=n=>{elapsed+=n;};
            for(let i=0;i<20;i++) assert(R.scavenge('warehouses'),`search ${i+1} blocked`);
            assert.equal(s.dailyAttempts,26);
            assert.equal(elapsed,300);
            assert.equal(R.blockedReason('warehouses'),'');
        } finally {setup.Utils.randomInt=originalRandom;setup.GameTime.advance=originalAdvance;}
    });
    test('exactly six searches fit between 20:30 and 22:00; closing time is not quota', () => {
        const R=enter(20,30), clockFn=setup.WorldState.minuteOfDay,
            advanceFn=setup.GameTime.advance, randomFn=setup.Utils.randomInt;
        let clock=20*60+30, elapsed=0;
        try {
            setup.WorldState.minuteOfDay=()=>clock;
            setup.GameTime.advance=n=>{clock+=n;elapsed+=n;};
            setup.Utils.randomInt=(lo,hi)=>hi;
            for(let i=0;i<6;i++)assert(R.scavenge('warehouses'),`search ${i+1} not allowed`);
            assert.equal(clock,22*60);
            assert.equal(elapsed,90);
            assert.equal(R.canScavenge('warehouses'),false);
            const reason=R.blockedReason('warehouses');
            assert(reason.includes('06:00') && reason.includes('21:45'),reason);
            clock=12*60;
            assert(R.canScavenge('warehouses'),'search blocked despite reopening hours');
        } finally {
            setup.WorldState.minuteOfDay=clockFn;setup.GameTime.advance=advanceFn;
            setup.Utils.randomInt=randomFn;
        }
    });
    test('inventory full produces a visible, non-quota reason', () => {
        const R=enter(),canAdd=setup.Inventory.canAdd,count=setup.Inventory.count,capacity=setup.Inventory.capacity;
        try {
            setup.Inventory.canAdd=()=>false;
            setup.Inventory.count=()=>10;
            setup.Inventory.capacity=()=>10;
            assert.equal(R.canScavenge('warehouses'),false);
            assert(R.blockedReason('warehouses').includes('10'));
            let button;
            R.renderScavenge(h.context.document.createElement('div'),'warehouses',(actions,label,fn,settings)=>{
                button={label,settings};
            });
            assert(button && button.settings.disabled);
            assert(button.settings.disabledReason.includes('10'));
        } finally {
            setup.Inventory.canAdd=canAdd;setup.Inventory.count=count;setup.Inventory.capacity=capacity;
        }
    });
    test('all four sites show their own opening times and have no six-attempt cap', () => {
        const R=enter(12,0),timing=[
            ['warehouses','BastionWarehouses',7,'06:00','21:45'],
            ['forge','BastionWorkshopsForge',8,'06:00','21:45'],
            ['presses','BastionMyceliumWorks',6,'06:00','21:45'],
            ['yard','BastionExpeditionYard',2,'04:30','20:45']
        ];
        const clockFn=setup.WorldState.minuteOfDay;
        try {
            for(const [site,passage,location,start,end] of timing) {
                State.passage=passage;setup.WorldState.setLocationId(location);
                R.state().dailyAttempts=500;
                setup.WorldState.minuteOfDay=()=>12*60;
                assert(R.canScavenge(site),`${site} quota reappeared`);
                setup.WorldState.minuteOfDay=()=>23*60;
                const reason=R.blockedReason(site);
                assert(reason.includes(start)&&reason.includes(end),`${site}: ${reason}`);
            }
        } finally {setup.WorldState.minuteOfDay=clockFn;}
    });
    test('v313: unlimited searches have diminishing same-day yield, not a hard quota', () => {
        const R=enter(12,0),s=R.resetDaily();
        const first=R.findChance('warehouses');
        s.siteAttempts.warehouses=20;
        const depleted=R.findChance('warehouses');
        assert(depleted<first,`daily yield did not diminish: ${first} vs ${depleted}`);
        assert(depleted>=2,'the location must still offer a slim chance');
        assert.equal(R.canScavenge('warehouses'),true,'search remains available after 20 attempts');
        setup.WorldState.setClock(27,12,0);
        assert.equal(R.findChance('warehouses'),first,'fresh day must restore normal yield');
    });
    test('v313: extreme hunger or exhaustion stops digging without imposing a quota', () => {
        const R=enter(12,0);
        setup.PlayerState.setHunger(86);
        assert.equal(R.canScavenge('warehouses'),false);
        assert(R.blockedReason('warehouses').length>0);
        setup.PlayerState.setHunger(10);
        setup.PlayerState.setFatigue(88);
        assert.equal(R.canScavenge('warehouses'),false);
        setup.PlayerState.setFatigue(10);
        assert.equal(R.canScavenge('warehouses'),true);
    });
    test('button is enabled even after 100 attempts if time and space allow', () => {
        const R=enter(),s=R.state();s.day=26;s.dailyAttempts=100;
        let settings;
        const root=h.context.document.createElement('div');
        R.renderScavenge(root,'warehouses',(actions,label,handler,options)=>{settings=options;});
        assert(settings && !settings.disabled);
        assert.equal(settings.disabledReason,'');
    });
}
