/* v0.2.141: two real, persistent artist studio contextual investigations. */
export function registerArtStudioIncidents141Tests(h) {
    const {testAt,assert,setup,State,reset}=h;
    let serial=0;
    const test=(name,fn)=>testAt(43500+(++serial),'v141 atelier cases: '+name,fn);
    const start=(day=20)=>{
        reset({day,hour:12,minute:0,locationId:10,location:'lowerDistrict',money:150,
            inventory:[],housing:'none',employment:'none',bastionStatus:'resident',
            infirmaryAssessmentComplete:true,infirmaryStage:'finished'});
        setup.NPC.ensurePopulation();
        setup.Housing.ensure().assigned=false;
        setup.LowerDistrict.discoverPlace('artStudio');
        State.passage='BastionLowerArtStudio';
        setup.WorldState.setLocationId(10);
        setup.NPC.updateAllLocations();
        const S=setup.ArtStudio,E=setup.ArtIncidents;
        S.state().sharedStock={wire:5,scrapCloth:5,salvagedMetal:3};
        S.state().lastStockDay=day;
        const people=S.regulars();
        assert(people.length>=2,'requires two real artists');
        people.forEach(p=>{p.state.currentLocation=10;p.state.currentVenue='artStudio';p.state.activity='working';});
        return {S,E,people};
    };
    const instance=(id,people)=>({instanceId:`unit-${id}`,eventId:`studio_${id}_141`,
        accuserId:people[0].id,counterpartId:people[1].id,actorIds:[people[0].id],family:'studio_investigations'});
    test('both events registered once, studio-only and no extra fictional NPCs',()=>{
        const {E,people}=start();
        assert.equal(E.IDS.length,2);
        for(const id of E.IDS) assert(setup.ContextEvents.definition(`studio_${id}_141`));
        assert(E.marek() && E.marek().specialRole==='lostMarek','uses the existing lost-station resident');
        assert.equal(people.every(p=>Number(p.age)>=18),true);
        assert.equal(E.eligible('reserve'),true);
        State.passage='BastionLowerDistrict';
        assert.equal(E.eligible('reserve'),false);
    });
    test('the missing reserve takes real items once and creates a persistent task',()=>{
        const {E,S,people}=start();
        const before=S.stockTotal();
        const c=E.start('reserve',instance('reserve',people));
        assert.equal(c.status,'active');
        assert.equal(S.stockTotal(),before-3);
        assert.equal(Object.values(c.heldMissing).reduce((n,v)=>n+v,0),3);
        E.start('reserve',instance('reserve',people));
        assert.equal(S.stockTotal(),before-3,'reopening must never take stock again');
        const task=setup.WorldState.tasks().find(t=>t.id==='art141MissingSupplies');
        assert(task && task.status==='active' && task.deadline==null);
        assert.equal(E.eligible('artworks'),false,'no overlapping suspicion story');
    });
    test('an evidence-based resolution returns exactly the three held materials',()=>{
        const {E,S,people}=start();
        const total=S.stockTotal();
        const c=E.start('reserve',instance('reserve',people));
        c.clues.traces=true;c.clues.witness=true;
        assert.equal(E.canResolveReserve(),true);
        assert.equal(E.finish('reserve','proved'),true);
        assert.equal(S.stockTotal(),total);
        assert.equal(E.finish('reserve','proved'),false,'outcome settled only once');
        assert.equal(setup.WorldState.tasks().find(t=>t.id==='art141MissingSupplies').status,'completed');
        assert.equal(S.state().standing,0,'false accusations cannot change the collective donation ledger');
    });
    test('compensation removes exactly three real materials, and never fabricates tokens',()=>{
        const {E,S,people}=start();
        E.start('reserve',instance('reserve',people));
        setup.Economy.inventory().push('wire','salvagedMetal','scrapCloth');
        const money=setup.Economy.tokens(),before=S.stockTotal();
        assert.equal(E.compensate(),true);
        assert.equal(setup.Economy.inventory().length,0);
        assert.equal(S.stockTotal(),before+3,'only the three sequestered originals return; replacements are consumed by the interrupted work');
        assert.equal(setup.Economy.tokens(),money);
        assert.equal(S.state().standing,0,'compensation is not a free donation reward');
    });
    test('missing stock reserves three physical shelf slots until returned',()=>{
        const {E,S,people}=start();
        S.state().sharedStock={wire:45};
        E.start('reserve',instance('reserve',people));
        assert.equal(S.stockTotal(),42);
        assert.equal(E.reservedStockSlots(),3);
        setup.Economy.inventory().push(...Array(8).fill('scrapCloth'));
        assert.equal(S.depositAll(),3,'cannot refill the reserved three places');
        assert.equal(S.stockTotal(),45);
        assert.equal(S.committedStockTotal(),48);
        assert.equal(E.compensationAvailable(),true,'replacements can be spent without occupying six extra slots');
        const tokens=setup.Economy.tokens();
        assert.equal(E.compensate(),true);
        assert.equal(S.stockTotal(),48,'only the original sequestered pieces fill the capacity');
        assert.equal(setup.Economy.tokens(),tokens,'no money created');
        assert.equal(E.reservedStockSlots(),0);
        assert.equal(setup.Economy.inventory().length,2,'three real replacements were used');
    });
    test('unfinished accusations warn before exclusion and can be cleared afterwards',()=>{
        const {E,S,people}=start();
        const c=E.start('reserve',instance('reserve',people));
        setup.WorldState.setClock(23,12,0);E.tick();
        assert.equal(c.warned,true);assert.equal(c.status,'active');
        assert.equal(S.isBanned(),false);
        setup.WorldState.setClock(25,12,0);E.tick();
        assert.equal(c.status,'accused');
        assert.equal(S.isBanned(),true);
        assert.equal(setup.WorldState.tasks().find(t=>t.id==='art141MissingSupplies').status,'active');
        c.clues.traces=true;c.clues.witness=true;
        assert.equal(E.finish('reserve','proved'),true);
        assert.equal(S.isBanned(),false,'being exonerated lifts the accusation-only exclusion');
    });
    test('a case-imposed exclusion still allows evidence gathering but not ordinary craft',()=>{
        const {E,S,people}=start();
        const c=E.start('reserve',instance('reserve',people));
        setup.WorldState.setClock(25,12,0);E.tick();
        assert.equal(c.status,'accused');assert.equal(S.isBanned(),true);
        assert.equal(E.canInvestigateWhileBanned(),true);
        assert.equal(setup.ArtCareer.atPublicBench(),true,'investigations still inspect the actual studio');
        assert.equal(S.canManage(),false,'ordinary stock movement remains sanctioned');
        assert.equal(E.inspect('reserve')!==null,true,'evidence can be examined during the ban');
    });
    test('the culprit can be questioned again after physical traces are uncovered',()=>{
        const {E,people}=start();
        const c=E.start('reserve',instance('reserve',people));
        assert.equal(E.question('reserve',people[1].id)!=='admission',true);
        assert.equal(c.questionedIds.includes(people[1].id),false,'premature question must not consume confession');
        c.clues.traces=true;
        assert.equal(E.question('reserve',people[1].id),'admission');
        assert.equal(c.clues.admission,true);
    });
    test('the accusation expires and releases both the saved task and physical escrow',()=>{
        const {E,S,people}=start();
        const initial=S.stockTotal();
        const c=E.start('reserve',instance('reserve',people));
        setup.WorldState.setClock(25,12,0);E.tick();
        assert.equal(c.status,'accused');
        setup.WorldState.setClock(40,12,0);E.tick();
        assert.equal(c.status,'solved');assert.equal(c.outcome,'expired');
        assert.equal(E.anyActive(),false);
        assert.equal(S.stockTotal(),initial);
        assert.equal(E.reservedStockSlots(),0);
        assert.equal(setup.WorldState.tasks().find(t=>t.id==='art141MissingSupplies').status,'completed');
    });
    test('missing works are collective works, not a theft of player-created art',()=>{
        const {E,people}=start();
        const works=setup.ArtCareer.state().works;
        works.push({id:'myArtwork',recipe:'hangingIron',status:'home'});
        const before=JSON.stringify(works),marekId=E.marek().id;
        const c=E.start('artworks',instance('artworks',people));
        assert.equal(E.state().sharedWorks,1);
        assert.equal(c.heldWorks,2);
        assert.equal(c.marekId,marekId);
        assert.equal(JSON.stringify(works),before,'player owned works are untouched');
        assert.equal(E.eligible('reserve'),false);
        assert.equal(E.finish('artworks','kind'),true);
        assert.equal(E.state().sharedWorks,3);
    });
    test('asking present artists gives separate real testimony, not automatic omniscience',()=>{
        const {E,people}=start();
        const c=E.start('artworks',instance('artworks',people));
        const answer=E.question('artworks',people[0].id);
        assert.equal(answer,'witness');
        assert.equal(c.clues.witness,true);
        assert.equal(E.question('artworks',people[0].id),null,'cannot repeat testimony');
        assert.equal(E.canSearchMarek(),false,'a witness alone is not enough');
        c.clues.traces=true;
        assert.equal(E.canSearchMarek(),true,'two clues identify a practical trail');
    });
    test('Marek investigation can end without force and reconnects stolen works',()=>{
        const {E,people}=start();
        const c=E.start('artworks',instance('artworks',people));
        c.clues.traces=true;c.clues.witness=true;c.foundMarek=true;
        const old=E.showText;E.showText=()=>true;
        try {
            assert.equal(E.recover('patient'),true);
            assert.equal(c.status,'solved');
            assert.equal(E.state().sharedWorks,3);
            assert.equal(setup.WorldState.tasks().find(t=>t.id==='art141MissingArtworks').status,'completed');
        }finally{E.showText=old;}
    });
    test('if Marek has left the Bastion the works can be recovered from his abandoned bundle',()=>{
        const {E,people}=start();
        const c=E.start('artworks',instance('artworks',people));
        c.clues.traces=true;c.clues.witness=true;
        const marek=E.marek();
        marek.alive=false; // the already-known resident has died or departed permanently
        State.passage='BastionLowerDistrict';
        setup.WorldState.setLocationId(10);
        const old=E.showText;E.showText=()=>true;
        try {
            assert.equal(E.findMarek(),true);
            assert.equal(c.outcome,'stash');
            assert.equal(c.status,'solved');
            assert.equal(E.state().sharedWorks,3);
            assert.equal(marek.alive,false,'never revive a vanished resident');
        } finally {E.showText=old;}
    });
    test('all 4 languages have both cases and every player-facing choice',()=>{
        start();
        const keys=["reserve.title","artworks.title","reserve.opening","artworks.opening",
            "reserve.task.description","artworks.task.description","artworks.recover.kind",
            "artworks.findMarek","reserve.action.repay","opening.inspect", "artworks.ask"];
        for(const lang of ['fr','en','es','hu']) for(const key of keys) {
            assert.equal(typeof setup.translations[lang][`art141.${key}`],'string',`${lang}:${key}`);
            assert(setup.translations[lang][`art141.${key}`].length>0);
        }
    });
}
