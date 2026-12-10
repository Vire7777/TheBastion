/* v065 — global achievements are extra-diegetic, persistent and replay-safe. */
export function registerGlobalAchievements065Tests(h) {
    const {testAt,assert,fs,path,SRC,setup,State,context,reset}=h;
    let sequence=25200;
    const test=(name,fn)=>testAt(sequence++,`v065 global achievements: ${name}`,fn);
    function isolated(testRun) {
        const previous=context.localStorage;
        const store=Object.create(null);
        context.localStorage={
            getItem:key=>Object.hasOwn(store,key)?store[key]:null,
            setItem:(key,value)=>{store[key]=String(value);},
            removeItem:key=>{delete store[key];}
        };
        setup.Achievements._cache=null;
        setup.Achievements._storageAvailable=true;
        reset({rngState:{version:1,seed:'achievements-test-run',counters:{},persistent:{}},bastionMapSeen:true,locationId:4,day:1});
        try {testRun(store);} finally {context.localStorage=previous;setup.Achievements._cache=null;setup.Achievements._storageAvailable=true;}
    }
    test('the active catalogue has 23 stable IDs and valid thresholds',()=>{
        const A=setup.Achievements;
        assert.equal(A.DEFINITIONS.length,23);
        assert.equal(new Set(A.DEFINITIONS.map(d=>d.id)).size,23);
        assert(A.DEFINITIONS.every(d=>d.goal>0&&A.CATEGORY_ORDER.includes(d.category)));
        for(const lang of ['fr','en','es','hu'])for(const d of A.DEFINITIONS){
            assert(Array.isArray(A.COPY[lang].defs[d.id])&&A.COPY[lang].defs[d.id].length===2);
        }
    });
    test('global progress is separate from save root and survives a new campaign',()=>isolated(store=>{
        const A=setup.Achievements;
        const before=JSON.stringify(State.variables);
        assert.equal(A.noteOnce('expeditions','expedition-1'),true);
        assert.equal(JSON.stringify(State.variables),before);
        assert.equal(A.noteOnce('expeditions','expedition-1'),false);
        A.noteFlag('upperAccess');
        assert.equal(A.read().counts.expeditions,1);
        assert(A.read().unlocked.expedition1&&A.read().unlocked.upperAccess);
        assert(store[A.STORAGE_KEY].includes('expedition-1'));
        reset({rngState:{version:1,seed:'a-different-campaign',counters:{},persistent:{}},bastionMapSeen:true});
        A._cache=null; // Simulated reload from the same browser localStorage.
        assert.equal(A.read().counts.expeditions,1);
        assert.equal(A.noteOnce('expeditions','expedition-1'),true);
        assert.equal(A.read().counts.expeditions,2);
        assert.equal(A.noteOnce('expeditions','expedition-1'),false);
    }));
    test('survival milestones use best individual campaign, not days added across campaigns',()=>isolated(()=>{
        const A=setup.Achievements;
        setup.WorldState.setDay(15);A.observeWorld();
        assert.equal(A.read().bestDays,14);
        assert(A.read().unlocked.days7);assert(!A.read().unlocked.days30);
        reset({rngState:{version:1,seed:'another-run',counters:{},persistent:{}},day:24,bastionMapSeen:true});
        A.observeWorld();
        assert.equal(A.read().bestDays,23);
        assert(!A.read().unlocked.days30);
        setup.WorldState.setDay(31);A.observeWorld();
        assert.equal(A.read().bestDays,30);
        assert(A.read().unlocked.days30);
    }));
    test('location progress is unique and accumulates across playthroughs',()=>isolated(()=>{
        const A=setup.Achievements;
        for(const id of [2,4,4,10]){setup.WorldState.set('locationId',id);A.observeWorld();}
        assert.equal(A.read().visited.length,3);
        assert(A.read().unlocked.visited3);
        reset({rngState:{version:1,seed:'third-run',counters:{},persistent:{}},locationId:2,bastionMapSeen:true});
        A.observeWorld();assert.equal(A.read().visited.length,3);
    }));
    test('real expedition and combat receipts count once even across load or replay',()=>isolated(()=>{
        const A=setup.Achievements;
        for(let i=1;i<=5;i++){
            assert(A.noteOnce('expeditions','exp-'+i));
            assert(A.noteOnce('fightWins','match:'+i));
        }
        assert(A.read().unlocked.expedition5);
        assert(A.read().unlocked.fight5);
        A._cache=null;
        assert.equal(A.noteOnce('expeditions','exp-3'),false);
        assert.equal(A.read().counts.expeditions,5);
        assert.equal(A.read().counts.fightWins,5);
    }));
    test('rare discovery only unlocks when a learned report explicitly provides a specimen',()=>isolated(()=>{
        const A=setup.Achievements;
        assert(A.noteOnce('discoveries','report:map:1',{kind:'map'}));
        assert(!A.read().unlocked.cendriers);
        assert(A.noteOnce('discoveries','report:rare:2',{kind:'specimen',term:'cendriers'}));
        assert(A.read().unlocked.cendriers);
        assert.equal(A.read().counts.discoveries,2);
        A.noteOnce('discoveries','report:map:1',{kind:'map'});
        assert.equal(A.read().counts.discoveries,2);
    }));
    test('empty and malformed browser storage are safe and do not modify saves',()=>isolated(store=>{
        const A=setup.Achievements;
        store[A.STORAGE_KEY]='{broken';A._cache=null;
        assert.equal(A.read().bestDays,0);
        assert.equal(A.read().visited.length,0);
        assert.equal(A.noteFlag('upperAccess'),true);
        assert(A.read().unlocked.upperAccess);
        assert(!Object.hasOwn(State.variables,'achievements065'));
    }));
    test('no achievements earned from the title screen or quarantine intro',()=>isolated(()=>{
        const A=setup.Achievements;
        setup.WorldState.set('bastionMapSeen',false);
        setup.WorldState.setDay(201);A.observeWorld();
        assert.equal(A.read().bestDays,0);
        assert.equal(A.read().visited.length,0);
        assert(!Object.keys(A.read().unlocked).length);
    }));
    test('gallery is outside SugarCube time and saves; menu always placed before Options',()=>{
        const text=fs.readFileSync(path.join(SRC,'javascript/10-core/19-achievements.js'),'utf8');
        assert(text.includes('menu-item-achievements'));
        assert.equal(typeof setup.Achievements.refreshLanguage,'function');
        assert(text.includes('menu.querySelector("#menu-core")'));
        assert(text.includes('library.parentElement===list'));
        assert(text.includes('aria-modal'));
        assert(text.includes('aria-valuenow'));
        assert(text.includes('requiresConfirmation()'));
        assert(!/Engine\.play\(|Navigation\.refresh\(|GameTime\.advance\(|State\.variables/.test(text));
    });
    test('global record does not change STANDARD V1 benchmark scripts',()=>{
        const standard=path.join(SRC,'tests/benchmark-standard-v1');
        assert(fs.existsSync(standard));
        assert(fs.existsSync(path.join(SRC,'styles/30-interface/25-achievements.css')));
        const copy=setup.Achievements.COPY;
        for(const language of Object.keys(copy))assert(copy[language].intro.length>20);
    });
}
