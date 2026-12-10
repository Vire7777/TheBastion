/* v051: cold exact-once identifiers and strictly disposable unobserved
 * social anecdotes. These tests protect gameplay identity and information. */
export function registerTransitionPerformance051Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let serial=19900;
    const test=(label,fn)=>testAt(serial++,`v051 transition memory: ${label}`,fn);
    const fresh=seed=>{
        resetExpeditionWorld({day:1,hour:12,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed:`perf051:${seed}`,counters:{},persistent:{}}});
        return setup.EventLedger.ensure();
    };
    const stub=(source,type,extras={})=>({id:`perf051:${source}:${type}`,
        source,type,day:3,knownTo:['npc:npc_001'],actorIds:['npc_001'],
        ...extras});
    test('recent history is bounded while all learned facts can be archived',()=>{
        fresh('window');
        assert.equal(setup.EventLedger.HISTORY_LIMIT,384);
        assert(setup.EventLedger.HISTORY_LIMIT>=300);
    });
    test('cold exact-once IDs are preserved and queryable after packing',()=>{
        const ledger=fresh('cold');
        for(let i=0;i<100;i++)ledger.processed[`perf051:past:${i}`]=true;
        const before=setup.EventLedger.processedCount(ledger);
        assert.equal(setup.EventLedger.packProcessed(ledger),100);
        assert.equal(Object.keys(ledger.processed).length,0);
        assert.equal(setup.EventLedger.processedCount(ledger),before);
        assert(setup.EventLedger.has('perf051:past:78'));
        assert(!setup.EventLedger.has('perf051:never'));
        assert.equal(setup.EventLedger.emit({id:'perf051:past:78',source:'test',type:'duplicate'}),null);
    });
    test('new events remain writable after older IDs were packed',()=>{
        const ledger=fresh('write');
        for(let i=0;i<64;i++)ledger.processed[`old:${i}`]=true;
        setup.EventLedger.packProcessed(ledger);
        assert(setup.EventLedger.emit({id:'fresh:event',source:'test',type:'new'}));
        assert(setup.EventLedger.has('old:2'));
        assert(setup.EventLedger.has('fresh:event'));
        assert.equal(setup.EventLedger.emit({id:'fresh:event',source:'test',type:'duplicate'}),null);
    });
    test('packed ID survives JSON save/reload without an auxiliary cache',()=>{
        const ledger=fresh('reload');
        for(let i=0;i<44;i++)ledger.processed[`old:${i}`]=true;
        setup.EventLedger.packProcessed(ledger);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const newLedger=setup.EventLedger.ensure();
        assert.notEqual(ledger,newLedger);
        assert(setup.EventLedger.has('old:17'));
        assert.equal(setup.EventLedger.emit({id:'old:17',source:'test',type:'dup'}),null);
    });
    test('deleting a previously packed temporary processed ID removes it exactly',()=>{
        const ledger=fresh('forget');
        for(let i=0;i<50;i++)ledger.processed[`old:${i}`]=true;
        setup.EventLedger.packProcessed(ledger);
        assert(setup.EventLedger.forgetProcessed(ledger,'old:25'));
        assert(!setup.EventLedger.has('old:25'));
        assert(setup.EventLedger.has('old:24'));
        assert(!setup.EventLedger.forgetProcessed(ledger,'missing'));
        assert(setup.EventLedger.emit({id:'old:25',source:'test',type:'allowed'}));
    });
    test('legacy v050 dictionaries migrate additively without losing IDs',()=>{
        const ledger=fresh('legacy');
        for(let i=0;i<80;i++)ledger.processed[`legacy:${i}`]=true;
        delete ledger.processedPacked;
        const migrated=setup.EventLedger.ensure();
        assert.equal(migrated.processedPacked,'[]');
        assert(setup.EventLedger.has('legacy:17'));
        setup.EventLedger.packProcessed(migrated);
        assert(setup.EventLedger.has('legacy:17'));
    });
    test('routine youth incidents expire but the List and survivor reactions do not',()=>{
        fresh('youth');
        assert(setup.EventLedger.canForgetResolvedLife(stub('youth209','sharedWork'),120));
        assert(setup.EventLedger.canForgetResolvedLife(stub('youth209','blame'),120));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','companionTaken'),360));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','companionReflection'),360));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('burnerPopulation','taken'),360));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','blame',{knownTo:['player']}),360));
    });
    test('old unlearned illness accounts expire but recent or learned accounts survive',()=>{
        fresh('illness');
        // An illness cannot be declared resolved from age alone.
        const ill=stub('socialFabric021','waterSymptoms');
        assert(!setup.EventLedger.canForgetResolvedLife(ill,120));
        const patient=setup.SocialFabric.person('npc_001');
        assert(patient);
        const root='perf051:resolved-water';
        setup.SocialFabric.waterState().incidents.push({id:root,day:3,
            status:'repaired',affectedIds:[patient.id],repairedDay:7});
        const resolved={...ill,threadId:root,actorIds:[patient.id],
            truth:{originId:root}};
        assert(setup.EventLedger.canForgetResolvedLife(resolved,120));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('socialFabric021','waterSymptoms',{day:100}),120));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('socialFabric021','waterSymptoms',{knownTo:['player']}),120));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('world042','discovered'),120));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('council','verdict'),120));
    });
    test('ring and archive age pruning leave exact-once markers and known facts',()=>{
        const ledger=fresh('prune');
        const forgotten=setup.EventLedger.emit({id:'perf051:old-private',source:'youth209',
            type:'sharedWork',actorIds:['npc_001'],witnessIds:['npc_001']});
        const important=setup.EventLedger.emit({id:'perf051:known-story',source:'youth209',
            type:'sharedWork',actorIds:['npc_001'],knownTo:['player']});
        assert(forgotten&&important);
        ledger.archive[forgotten.id]={...forgotten};
        ledger.archive[important.id]={...important};
        ledger.records=[];ledger.lastArchivePruneDay=0;
        setup.WorldState.setClock(121,12,0);
        setup.EventLedger.pruneArchive(ledger,121);
        assert.equal(setup.EventLedger.findRecord(forgotten.id),null);
        assert(setup.EventLedger.findRecord(important.id));
        assert(setup.EventLedger.has(forgotten.id),'effects must remain exactly-once');
    });
    test('a protected active task or diary receipt never becomes disposable',()=>{
        fresh('protect');
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','sharedWork',{task:{action:'upsert'}}),1000));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','sharedWork',{player:{key:'diary.key'}}),1000));
        assert(!setup.EventLedger.canForgetResolvedLife(stub('youth209','sharedWork',{perceptions:{player:{text:'heard'}}}),1000));
    });
}
