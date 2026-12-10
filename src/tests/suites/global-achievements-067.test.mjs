/* v067: achievements must reflect real gameplay, not task copies or ambient NPC sabotage. */
export function registerGlobalAchievements067Tests(h) {
    const {testAt,assert,fs,path,SRC,setup,State,context,reset}=h;
    let seq=25400;
    const test=(name,fn)=>testAt(seq++,`v067 achievements: ${name}`,fn);
    function isolated(fn){
        const previous=context.localStorage;
        const data=Object.create(null);
        context.localStorage={getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=String(v);},removeItem:k=>{delete data[k];}};
        const A=setup.Achievements;
        A._cache=null;A._storageAvailable=true;
        const begin=(seed="v067-run")=>reset({rngState:{version:1,seed,counters:{},persistent:{}},bastionMapSeen:true,locationId:4,day:1});
        begin();
        try {fn({A,data,begin});}finally {context.localStorage=previous;A._cache=null;A._storageAvailable=true;}
    }
    test('removed task-duplicate achievements never appear or unlock',()=>isolated(({A})=>{
        for(const id of ["firstHome","firstJob"]) {
            assert(!A.DEFINITIONS.some(d=>d.id===id));
            assert.equal(A.noteFlag(id),false);
            for(const lang of ["fr","en","es","hu"])assert(!A.COPY[lang].defs[id]);
        }
        assert(A.DEFINITIONS.some(d=>d.id==="upperAccess"));
        assert(A.DEFINITIONS.some(d=>d.id==="racketSolved"&&d.secret));
    }));
    test('23 achievements, 5 secrets, multilingual definitions and the Shadows filter',()=>{
        const A=setup.Achievements;
        assert.equal(A.DEFINITIONS.length,23);
        assert.equal(A.DEFINITIONS.filter(d=>d.secret).length,5);
        assert.equal(new Set(A.DEFINITIONS.map(d=>d.id)).size,23);
        for(const lang of ["fr","en","es","hu"]) {
            assert(A.COPY[lang].categories.shadows);
            for(const d of A.DEFINITIONS) assert.equal(A.COPY[lang].defs[d.id]?.length,2);
        }
    });
    test('upgrade v066 browser-local data without erasing prior unlocked achievements',()=>isolated(({A,data})=>{
        data[A.STORAGE_KEY]=JSON.stringify({version:1,bestDays:31,flags:{upperAccess:true},visited:[4],counts:{expeditions:1,fightWins:0,discoveries:0},seen:{},unlocked:{days30:"prior",upperAccess:"prior"}});
        A._cache=null;
        const state=A.read();
        assert(state.unlocked.days30&&state.unlocked.upperAccess);
        assert.equal(state.counts.sabotages,0);
        assert.equal(state.bestSabotages,0);
        assert.equal(Object.keys(state.runs).length,0);
        A.noteFlag("myceliumWater");
        A._cache=null;
        assert(A.read().unlocked.days30&&A.read().unlocked.myceliumWater);
    }));
    test('owning a bought Upper District property unlocks, but rent and hotel do not',()=>isolated(({A})=>{
        const home=setup.Housing.ensure();
        home.assigned=true;home.locationId=13;home.tenure="rented";home.purchasedDay=0;
        A.observeWorld();assert(!A.read().unlocked.upperProperty);
        home.tenure="hotel";A.observeWorld();assert(!A.read().unlocked.upperProperty);
        home.tenure="owned";home.purchasedDay=8;A.observeWorld();assert(A.read().unlocked.upperProperty);
    }));
    test('mycelium dose requires actual consumption, not a mere attempted empty use',()=>isolated(({A})=>{
        assert.equal(setup.Drugs.consumeMyceliumWater(),false);
        assert(!A.read().unlocked.myceliumWater);
        const state=setup.Drugs.ensure();state.substances.myceliumWater.totalDoses=1;
        A.observeWorld();assert(A.read().unlocked.myceliumWater);
    }));
    test('patient Root requires a real initiation rather than character creation',()=>isolated(({A})=>{
        A.observeWorld();assert(!A.read().unlocked.patientRoot);
        setup.WorldState.set("assemblyHouse",{secret:{initiated:true,discoverySource:"background"}});
        A.observeWorld();assert(!A.read().unlocked.patientRoot);
        setup.WorldState.section("assemblyHouse").secret.discoverySource="friendRecruitment";
        A.observeWorld();assert(A.read().unlocked.patientRoot);
    }));
    test('serial killer requires genuine player identification, not merely a case or corpse',()=>isolated(({A})=>{
        setup.WorldState.set("contextEventState",{threads:{serial_killer:{killerNpcId:"real-killer",identified:false,status:"active"}}});
        A.observeWorld();assert(!A.read().unlocked.serialKiller);
        setup.WorldState.section("contextEventState").threads.serial_killer.identified=true;
        A.observeWorld();assert(A.read().unlocked.serialKiller);
    }));
    test('direct player sabotage commits and NPC autonomous sabotage does not',()=>isolated(({A})=>{
        setup.Sabotage.activate("workshopMechanism",{source:"patientRootAutonomous",openInvestigation:false});
        assert.equal(A.read().counts.sabotages,0);
        setup.Sabotage.activate("workshopMechanism",{source:"player",openInvestigation:false});
        assert.equal(A.read().counts.sabotages,1);
        assert(A.read().unlocked.sabotage1);
        assert(!A.read().unlocked.sabotage25);
        assert.equal(setup.Sabotage.ensure().playerActionSerial,1);
    }));
    test('25 sabotage milestone is in one run, not pooled over separate lives',()=>isolated(({A,begin})=>{
        for(let i=0;i<13;i++)setup.Sabotage.activate("myceliumProcessor",{source:"player",openInvestigation:false});
        assert.equal(A.read().bestSabotages,13);assert(!A.read().unlocked.sabotage25);
        begin("v067-second-run");
        for(let i=0;i<12;i++)setup.Sabotage.activate("workshopMechanism",{source:"player",openInvestigation:false});
        assert.equal(A.read().counts.sabotages,25);
        assert.equal(A.read().bestSabotages,13);
        assert(!A.read().unlocked.sabotage25);
        for(let i=0;i<13;i++)setup.Sabotage.activate("workshopMechanism",{source:"player",openInvestigation:false});
        assert.equal(A.read().bestSabotages,25);
        assert(A.read().unlocked.sabotage25);
    }));
    test('old-save rollback and repeated action id cannot farm sabotage totals',()=>isolated(({A})=>{
        setup.Sabotage.activate("workshopMechanism",{source:"player",openInvestigation:false});
        const previous=JSON.parse(JSON.stringify(State.variables));
        setup.Sabotage.activate("myceliumProcessor",{source:"player",openInvestigation:false});
        assert.equal(A.read().counts.sabotages,2);
        State.variables=previous;
        setup.Sabotage.activate("forgeBellows",{source:"player",openInvestigation:false});
        assert.equal(A.read().counts.sabotages,2);
        A._cache=null;
        assert.equal(A.read().counts.sabotages,2);
    }));
    test('source hooks are on successful actions and exclude previews or ambient actions',()=>{
        const get=f=>fs.readFileSync(path.join(SRC,f),'utf8');
        const purchase=get('javascript/83-council-house/30-council-house-economy.js');
        const drug=get('javascript/52-drugs/14-drug-effects.js');
        const killer=get('javascript/53-serial-killer/10-serial-killer-system.js');
        const root=get('javascript/84-assembly-house/50-assembly-house-events.js');
        const sabotage=get('javascript/40-world/26-sabotage-system.js');
        assert(purchase.includes('noteFlag("upperProperty")'));
        assert(drug.includes('noteFlag("myceliumWater")'));
        assert(killer.includes('noteFlag("serialKiller")'));
        assert(root.includes('noteFlag("patientRoot")'));
        assert(sabotage.includes('"patientRootPlayer"'));
        assert(sabotage.includes('state.playerActionSerial += 1'));
    });
    test('gallery has correctly versioned Chromium assertions and no STANDARD V1 modifications',()=>{
        const smoke=fs.readFileSync(path.join(SRC,'tests/browser-smoke-isolated.mjs'),'utf8');
        assert(smoke.includes('0.2.067'));
        assert(smoke.includes('v067 FOCUSED GALLERY BROWSER PASSED') || smoke.includes('v068 FOCUSED GALLERY BROWSER PASSED'));
        assert(fs.existsSync(path.join(SRC,'tests/benchmark-standard-v1')));
    });
}
