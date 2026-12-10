/* v0.2.132 — indefinite lower-junk searches and player-owned murder dossier. */
export function registerChroniclesJunk132Tests(h) {
    const {testAt, assert, setup, State, reset, context, flattenDom, fs, path, JAVASCRIPT} = h;
    let serial = 0;
    const test = (name, fn) => testAt(42840 + (++serial), `v132 scavenging and clues: ${name}`, fn);
    const lower = () => {
        reset({day:15,hour:18,minute:0,locationId:10,location:'lower',money:90,inventory:[],
            bastionStatus:'resident',bastionMapSeen:true,employment:'none'});
        State.passage='BastionLowerJunkRoom';
        setup.WorldState.setLocationId(10);
        return setup.ArtCareer;
    };
    const caseStart = () => {
        reset({day:21,hour:13,minute:15,locationId:12,location:'assembly',money:80,inventory:[],tasks:[],
            bastionStatus:'resident',bastionMapSeen:true,employment:'none'});
        State.passage='BastionAssemblyHouse';
        return setup.SerialKiller;
    };
    const flattenedText = node => flattenDom(node).map(item=>String(item.textContent||'')).join(' | ');
    test('the four surviving sites have the same 16-to-88 percent chance',()=>{
        const A=lower(),R=setup.ArtSites;
        const oldSkill=A.skill, oldTrait=A.hasArtMind;
        try {
            A.skill=()=>0; A.hasArtMind=()=>false;
            for(const site of ['warehouses','forge','presses','yard'])
                assert.equal(R.findChance(site),16,site);
            A.skill=id=>id==='observation'?4:0; A.hasArtMind=()=>true;
            for(const site of ['warehouses','forge','presses','yard'])
                assert.equal(R.findChance(site),84,site);
            A.skill=()=>20;
            for(const site of ['warehouses','forge','presses','yard'])
                assert.equal(R.findChance(site),88,site);
        } finally {A.skill=oldSkill; A.hasArtMind=oldTrait;}
    });
    test('lower junk searches are disabled without deleting the junk shop or legacy state',()=>{
        const A=lower(),s=A.state();
        s.junkAttempts=40;s.junkLastDay=15;s.junkLeft=0;
        const before=JSON.stringify(s);
        assert.equal(A.junkReady(),false);
        assert.equal(A.searchJunk(),null);
        assert.equal(JSON.stringify(A.state()),before);
        assert.equal(setup.ArtSites.SITES.junk,undefined);
        assert.equal(Object.keys(setup.ArtSites.SITES).length,4);
        const code=fs.readFileSync(path.join(JAVASCRIPT,'81-lower-district','60-lower-district-interface.js'),'utf8');
        assert(!code.includes('renderJunkAction('));
        assert(code.includes('renderSupplyShop(content, "junk")'), 'junk shop should stay open');
    });
    test('no visible scavenging option remains in the Lower District junk room',()=>{
        lower();
        const shop=setup.LowerDistrict;
        shop.ensure().knownPlaces.junk=true;
        const node=context.document.createElement('div');
        shop.renderJunkShop(node);
        const text=flattenedText(node);
        assert(!text.includes(setup.t('art107.junk.search')));
        assert(!text.includes(setup.t('art107.junk.title')));
    });
    test('case and tab remain hidden before first real clue, with no murderer task',()=>{
        const SK=caseStart();
        assert.equal(SK.knownCase(),null);
        assert.equal(SK.syncInvestigationTask(),null);
        const original=setup.GameModal.open;let captured=null;
        try{
            setup.GameModal.open=(title,callback)=>{captured=context.document.createElement('div');callback(captured);};
            setup.GameModal.openChronicle('clues');
            assert(!flattenedText(captured).includes(setup.t('chronicle.filter.clues')));
        } finally{setup.GameModal.open=original;}
        assert(!setup.WorldState.tasks().some(t=>t.id===SK.TASK_ID));
    });
    test('first real clue opens one no-deadline investigation with no spoiler',()=>{
        const SK=caseStart(), t=SK.recordBody('assembly');
        assert.equal(t.clues.length,1);
        const matches=setup.WorldState.tasks().filter(x=>x.id===SK.TASK_ID);
        assert.equal(matches.length,1);
        assert.equal(matches[0].status,'active');
        assert.equal(matches[0].deadline,null);
        assert.equal(matches[0].locationId,0);
        assert.equal(matches[0].progressValues.count,1);
        assert(!JSON.stringify(matches[0]).includes(String(t.killerNpcId)),'task must not reveal killer id');
        assert(!setup.t('serial.task.description').includes(SK.personName(SK.person(t.killerNpcId))));
    });
    test('more clues update the same task and remain saved across reload',()=>{
        const SK=caseStart(); SK.recordBody('assembly');
        const received=JSON.stringify(setup.WorldState.tasks().find(x=>x.id===SK.TASK_ID).received);
        SK.recordBody('warehouses');
        assert.equal(setup.WorldState.tasks().filter(x=>x.id===SK.TASK_ID).length,1);
        const task=setup.WorldState.tasks().find(x=>x.id===SK.TASK_ID);
        assert.equal(task.progressValues.count,2);
        assert.equal(JSON.stringify(task.received),received);
        const save=JSON.parse(JSON.stringify(State.variables));
        State.variables=save;
        assert.equal(SK.syncInvestigationTask().progressValues.count,2);
        assert.equal(SK.knownCase().clues.length,2);
    });
    test('old saves with a case and no task repair on first view',()=>{
        const SK=caseStart(); SK.recordBody('central');
        const idx=setup.WorldState.tasks().findIndex(t=>t.id===SK.TASK_ID);
        setup.WorldState.tasks().splice(idx,1);
        assert(!setup.WorldState.tasks().some(t=>t.id===SK.TASK_ID));
        const original=setup.GameModal.open;
        try{
            setup.GameModal.open=(title,callback)=>{callback(context.document.createElement('div'));};
            setup.GameModal.openTasks();
        } finally{setup.GameModal.open=original;}
        assert.equal(setup.WorldState.tasks().filter(t=>t.id===SK.TASK_ID).length,1);
    });
    test('Chronicle Clues shows date and source without leaving case in Assembly House',()=>{
        const SK=caseStart();SK.recordBody('assembly');
        const original=setup.GameModal.open;let shown=null;
        try{
            setup.GameModal.open=(title,callback)=>{shown=context.document.createElement('div');callback(shown);};
            setup.GameModal.openChronicle('clues');
            const all=flattenedText(shown);
            assert(all.includes(setup.t('chronicle.filter.clues')));
            assert(all.includes(setup.t('serial.case.title')));
            assert(all.includes(setup.t('serial.clue.missing_sermon_window')));
            assert(all.includes('1/13'));
            assert(!all.includes('13/13'));
            assert(!all.includes(setup.t('serial.case.deduce')));
        } finally {setup.GameModal.open=original;}
        const code=fs.readFileSync(path.join(JAVASCRIPT,'84-assembly-house','60-assembly-house-interface.js'),'utf8');
        assert(!code.includes('SerialKiller.renderCasePanel('));
    });
    test('the 13-clue deduction completes task and keeps culprit hidden until identification',()=>{
        const SK=caseStart();
        for(const id of SK.BODY_KEYS) SK.recordBody(id);
        assert(SK.canDeduce());
        assert.equal(setup.WorldState.tasks().find(t=>t.id===SK.TASK_ID).status,'active');
        const previous=setup.GameModal.open;
        try {setup.GameModal.open=()=>{};
            assert(SK.deduce());
        } finally {setup.GameModal.open=previous;}
        assert.equal(setup.WorldState.tasks().find(t=>t.id===SK.TASK_ID).status,'completed');
    });
    test('a culprit lost before identification closes investigation without naming them',()=>{
        const SK=caseStart(),thread=SK.recordBody('central');
        const murderer=SK.person(thread.killerNpcId);assert(murderer);
        murderer.alive=false; murderer.disappearance=true;
        assert(SK.closeAfterKillerDeath(thread,murderer));
        const task=setup.WorldState.tasks().find(t=>t.id===SK.TASK_ID);
        assert.equal(task.status,'failed');
        assert.equal(thread.identified,false);
        assert(!JSON.stringify(task).includes(murderer.id));
    });
    test('existing Incidents and Missions categories remain in the Chronicle',()=>{
        caseStart();
        assert.equal(setup.translations.fr['chronicle.filter.event'],'Incidents');
        assert.equal(setup.translations.fr['chronicle.filter.mission'],'Missions');
        const first=setup.Chronicle.record({id:'incident-test',title:'Incident',text:'Something happened',kind:'event'});
        const second=setup.Chronicle.note('mission-test','serial.task.title','serial.task.description',{}, {kind:'mission'});
        assert(first&&second);
        assert(setup.Chronicle.entries().some(x=>x.id==='incident-test'&&x.kind==='event'));
        assert(setup.Chronicle.entries().some(x=>x.id==='mission-test'&&x.kind==='mission'));
    });
    test('all four locales define the newly introduced task and Clues tab',()=>{
        caseStart();
        for(const locale of ['fr','en','es','hu']){
            for(const key of ['serial.task.title','serial.task.description','serial.task.progress','serial.task.location','serial.case.clueTitle','chronicle.filter.clues'])
                assert(typeof setup.translations[locale][key]==='string',locale+' '+key);
        }
    });
}
