/* v055: a short-lived account may be forgotten; its applied consequences and
 * the central exact-once receipt may not. Unfinished source episodes are never
 * treated as resolved merely because their record passed a numeric deadline. */
export function registerEventRetention055Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let serial = 21500;
    const test = (name,fn) => testAt(serial++, `v055 retention and resolution: ${name}`, fn);
    const fresh = key => {
        resetExpeditionWorld({day:1,hour:12,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed:`retention055:${key}`,counters:{},persistent:{}}});
        const person = setup.NPCState.population().find(p=>p && p.alive!==false);
        assert(person);
        return { person, ledger:setup.EventLedger.ensure(), S:setup.SocialFabric };
    };
    const rec = (source,type,day=1,extra={})=>({
        id:`v055:${source}:${type}:${day}`,source,type,day,
        knownTo:['npc:npc_001'],actorIds:['npc_001'],
        ...extra
    });
    const forget = (record,day) => setup.EventLedger.canForgetResolvedLife(record,day);
    const clock=day=>setup.WorldState.setClock(day,12,0);
    test('retention bands are 7, 18 and 28 days; no 45-120 day blanket',()=>{
        fresh('horizons');
        assert.equal(setup.EventLedger.MEMORY_HORIZONS.minor,7);
        assert.equal(setup.EventLedger.MEMORY_HORIZONS.ordinary,18);
        assert.equal(setup.EventLedger.MEMORY_HORIZONS.significant,28);
        assert.equal(setup.EventLedger.RETENTION_DAYS,30);
        assert.equal(setup.EventLedger.forgetAfterDays(rec('npcMemory','npcRemembers')),7);
        assert.equal(setup.EventLedger.forgetAfterDays(rec('youth209','sharedWork')),18);
        assert.equal(setup.EventLedger.forgetAfterDays(rec('youth209','blame')),28);
    });
    test('minor opinion mirror expires only AFTER 7 days',()=>{
        fresh('minor');const e=rec('npcMemory','npcRemembers',2);
        assert(!forget(e,9));assert(forget(e,10));
    });
    test('private jokes require a truly closed episode; active episodes survive',()=>{
        fresh('private');const L=setup.PrivateLives;
        const episode={id:'v055:prank',status:'open',startDay:1};
        L.state().episodes.push(episode);
        const e=rec('socialFabric021','privateLifeMoment',1,{threadId:episode.id,
            truth:{kind:'prank',phase:'ending'}});
        assert.equal(setup.EventLedger.forgetAfterDays(e),7);
        assert(!forget(e,200)); episode.status='closed';episode.closedDay=13;
        assert(forget(e,200));
    });
    test('ordinary private ambition closes after 18 days and romantic rifts after 28',()=>{
        fresh('private-bands');const L=setup.PrivateLives;
        const a={id:'v055:ambition',status:'closed'},b={id:'v055:romance',status:'closed'};
        L.state().episodes.push(a,b);
        const ordinary=rec('socialFabric021','privateLifeMoment',1,{threadId:a.id,truth:{kind:'ambition'}});
        const important=rec('socialFabric021','privateLifeMoment',1,{threadId:b.id,truth:{kind:'romance'}});
        assert(!forget(ordinary,19));assert(forget(ordinary,20));
        assert(!forget(important,29));assert(forget(important,30));
    });
    test('unknown private-life kind and missing proof of closure never get guessed away',()=>{
        fresh('unknown');
        assert(!forget(rec('socialFabric021','privateLifeMoment',1,{threadId:'unknown',truth:{kind:'romance'}}),300));
        assert(!forget(rec('socialFabric021','privateLifeMoment',1,{threadId:'unknown',truth:{kind:'legacy'}}),300));
    });
    test('youth conflict remains while active, expires after explicit resolution',()=>{
        fresh('youth');
        const thread='v055:youth:case';
        const ep={id:thread,day:1,status:'open',actorId:'npc_001',targetId:'npc_002'};
        setup.YouthLives.state().episodes.push(ep);
        const e=rec('youth209','blame',1,{threadId:thread});
        assert(!forget(e,250));ep.status='resolved';ep.endDay=10;
        assert(!forget(e,29));assert(forget(e,30));
    });
    test('unresolved or interrupted youth episodes, and every Burner sequel, endure',()=>{
        fresh('burners');
        const ep={id:'v055:burner-episode',status:'interrupted'};
        setup.YouthLives.state().episodes.push(ep);
        assert(!forget(rec('youth209','blame',1,{threadId:ep.id}),300));
        for(const type of ['companionTaken','companionAftershock','companionReflection'])
            assert(!forget(rec('youth209',type,1),999));
        assert(!forget(rec('burnerPopulation','taken',1),999));
    });
    test('an old youth episode without a terminal receipt is NOT presumed resolved',()=>{
        fresh('lost-youth');const thread='v055:missing-youth';
        const e=rec('youth209','blame',1,{threadId:thread});
        assert(!forget(e,800));
        setup.EventLedger.ensure().processed[`${thread}:outcome`]=true;
        assert(forget(e,800));
    });
    test('material aftermath and decision must wait out the original 48-day case',()=>{
        const {S}=fresh('material');
        const root='v055:water-case';
        S.waterState().incidents.push({id:root,day:1,status:'repaired',affectedIds:[]});
        const first=rec('socialFabric021','materialSocialEncounter',2,{threadId:root,
            truth:{originId:root,kind:'rationShare',phase:'response'}});
        assert(!forget(first,25)); assert(!forget(first,49)); assert(forget(first,50));
    });
    test('material conflict still in an active mediation case remains, then may expire',()=>{
        const {S}=fresh('material-mediation');const root='v055:old-water';
        const record=rec('socialFabric021','materialSocialEncounter',1,{id:'v055:mediation',threadId:root,
            truth:{originId:root,kind:'unprovedBlame',phase:'decision'}});
        S.interventions().cases[record.id]={status:'pending'};
        assert(!forget(record,100));S.interventions().cases[record.id].status='resolved';
        assert(forget(record,100));
    });
    test('unresolved water incidents are preserved even beyond 120 days',()=>{
        const {S,person}=fresh('water-open');const root='v055:untreated-water';
        S.waterState().incidents.push({id:root,day:1,status:'faulty',affectedIds:[person.id]});
        const symptom=rec('socialFabric021','waterSymptoms',1,{threadId:root,
            actorIds:[person.id],truth:{originId:root}});
        assert(!forget(symptom,300));
    });
    test('water repair alone does not resolve ongoing illness',()=>{
        const {S,person}=fresh('water-ill');const root='v055:repaired-water';
        const i={id:root,day:1,status:'repaired',affectedIds:[person.id]};
        S.waterState().incidents.push(i);
        const symptom=rec('socialFabric021','waterSymptoms',1,{threadId:root,
            actorIds:[person.id],truth:{originId:root}});
        person.state.illness={type:'stomach',severity:20};
        assert(!forget(symptom,30)); delete person.state.illness;
        assert(forget(symptom,30));
    });
    test('symptom with an unfinished biographical sequel remains until its window ends',()=>{
        const {S,person}=fresh('water-bio');const root='v055:water-bio-root';
        S.waterState().incidents.push({id:root,day:1,status:'repaired',affectedIds:[person.id]});
        const symptom=rec('socialFabric021','waterSymptoms',1,{id:'v055:water-bio-symptom',threadId:root,
            actorIds:[person.id],truth:{originId:root}});
        clock(22);
        setup.EventLedger.emit({id:`${symptom.id}:bio039:response`,source:'socialFabric021',
            type:'biographicalEncounter',truth:{originId:symptom.id,phase:'response',domain:'illness'}});
        assert(!forget(symptom,30)); assert(forget(symptom,38));
    });
    test('unsafe food and ill victims remain until withdrawn and recovered',()=>{
        const {S,person}=fresh('food');const root='v055:food';
        const b={id:root,day:1,status:'unsafe',affectedIds:[person.id]};
        S.batchState().batches.push(b);
        const record=rec('socialFabric021','foodBatchSymptoms',1,{threadId:root,
            actorIds:[person.id],truth:{originId:root}});
        assert(!forget(record,30));b.status='withdrawn';
        person.state.illness={type:'stomach',severity:18};
        assert(!forget(record,30));delete person.state.illness;
        assert(forget(record,30));
    });
    test('a discovered health incident is not removed simply by being old',()=>{
        const {S,person}=fresh('health-known');const root='v055:known-water';
        S.waterState().incidents.push({id:root,day:1,status:'repaired',affectedIds:[person.id]});
        const known=rec('socialFabric021','waterSymptoms',1,{threadId:root,
            actorIds:[person.id],truth:{originId:root},knownTo:['player']});
        assert(!forget(known,700));
        assert(!forget({...known,knownTo:[],perceptions:{player:{text:'heard'}}},700));
    });
    test('routine repair receipts do not live for months after technical closure',()=>{
        fresh('repairs');
        assert(!forget(rec('socialFabric021','waterCisternCleaned',1,{truth:{originId:'water'}}),8));
        assert(forget(rec('socialFabric021','waterCisternCleaned',1,{truth:{originId:'water'}}),9));
        assert(forget(rec('socialFabric021','spoiledBatchWithdrawn',1,{truth:{originId:'food'}}),9));
    });
    test('a normal rumour expires after its source fact but a historic one persists',()=>{
        const {S}=fresh('rumours');const r=setup.Rumours.ensure();
        r.facts.push({id:'small',day:1,expiresDay:8,historic:false},
            {id:'historic',day:1,expiresDay:0,historic:true});
        const small=rec('rumours','rumourExists',1,{id:'rumour:small'});
        const historic=rec('rumours','rumourExists',1,{id:'rumour:historic'});
        assert(!forget(small,8));assert(forget(small,10));
        assert(!forget(historic,1000));
        assert(!forget(rec('rumours','rumourExists',1,{id:'rumour:public-decision',truth:{source:'playerDecision'}}),1000));
    });
    test('unrecognized event types, investigative facts and permanent selection reactions survive',()=>{
        fresh('permanent');
        for(const e of [rec('world042','discovered',1),rec('council','verdict',1),
            rec('socialFabric021','adultBondAfterSelection',1),
            rec('socialFabric021','privateLifeMoment',1,{truth:{kind:'unknown'}}),
            rec('socialFabric021','materialSocialEncounter',1,{truth:{kind:'mystery'}})])
            assert(!forget(e,1000), `${e.source}/${e.type} must survive`);
    });
    test('purging the ring and archive preserves deduplication and other state sections',()=>{
        const {ledger}=fresh('prune');
        clock(2);
        const a=setup.EventLedger.emit({id:'v055:forget-npc-memory',source:'npcMemory',type:'npcRemembers',actorIds:['npc_001']});
        const b=setup.EventLedger.emit({id:'v055:known-npc-memory',source:'npcMemory',type:'npcRemembers',
            actorIds:['npc_001'],knownTo:['player']});
        assert(a&&b);
        ledger.archive[a.id]={...a};ledger.archive[b.id]={...b};
        const before=JSON.stringify(State.variables.npcPopulation);
        clock(12);ledger.lastArchivePruneDay=0;
        const count=setup.EventLedger.pruneArchive(ledger,12);
        assert(count>=2);
        assert(!setup.EventLedger.findRecord(a.id));assert(setup.EventLedger.findRecord(b.id));
        assert(setup.EventLedger.has(a.id));
        assert.equal(setup.EventLedger.emit({id:a.id,source:'npcMemory',type:'duplicate'}),null);
        assert.equal(JSON.stringify(State.variables.npcPopulation),before);
    });
    test('old saves migrate without rewriting facts outside EventLedger',()=>{
        const {ledger}=fresh('load');
        ledger.archive['v055:old']={id:'v055:old',source:'npcMemory',type:'npcRemembers',
            day:1,knownTo:['npc:npc_001']};
        ledger.processed['v055:old']=true;
        delete ledger.processedPacked;
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const loaded=setup.EventLedger.ensure();
        assert.equal(loaded.processedPacked,'[]');
        clock(25);setup.EventLedger.pruneArchive(loaded,25);
        assert(!setup.EventLedger.findRecord('v055:old'));
        assert(setup.EventLedger.has('v055:old'));
    });
}
