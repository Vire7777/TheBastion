/* v034: one real material problem can affect adult and young residents; the
 * player's diagnosis and repair are skills, not a new quest or a revelation. */
export function registerNeighborhoodWater034Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let serial=9400;
    const test=(label,fn)=>testAt(serial++,`v034 water: ${label}`,fn);
    const prepare=(seed='water-034')=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const start=(seed='water-034')=>{
        const S=prepare(seed),item=S.startWaterIncident(2);
        assert(item, 'the start must select a real inhabited district');
        setup.WorldState.setLocationId(item.locationId);
        const people=item.affectedIds.map(id=>S.person(id));
        return {S,item,people,speaker:people[0]};
    };
    const hear=({S,item,speaker})=>{
        const result=S.act(speaker,`social021:waterAsk:${item.id}`);
        assert(result._social021?.phase==='waterAsk');
        assert(S.observeDisplayed(result,result.text,speaker));
        return result;
    };
    test('material incident affects actual residents of different ages, not synthetic characters',()=>{
        const {S,item,people}=start('cross-age');
        assert.equal(setup.NPCState.population().length,180);
        assert(people.length>=2 && people.every(p=>p.alive && p.homeLocation===item.locationId));
        // The district chosen houses adults and minors; the two victims are
        // drawn among them without always targeting a child.
        const district=S.waterResidents(item.locationId);
        assert(district.some(p=>p.age>=18) && district.some(p=>p.age<18));
        assert(people.every(p=>p.state.illness?.type==='stomach' && p.state.illness.remainingMinutes>0));
        assert(setup.EventLedger.findRecord(item.id).truth.filterState==='broken');
        assert(!setup.EventLedger.knows(item.id,'player'));
        assert(people.every(p=>!setup.EventLedger.knows(`${item.id}:symptom:${p.id}`,'player')));
        assert.equal(setup.WorldState.has('neighborhoodWater034'),false);
    });
    test('only the affected speaker can stage a real firsthand account',()=>{
        const {S,item,speaker,people}=start('observed');
        const result=S.act(speaker,`social021:waterAsk:${item.id}`);
        assert(!setup.EventLedger.knows(`${item.id}:symptom:${speaker.id}`,'player'));
        assert.equal(S.observeDisplayed(result,'never shown',speaker),false);
        assert.equal(S.observeDisplayed(result,result.text,people[1]),false);
        assert(!S.waterHeard(item));
        assert(S.observeDisplayed(result,result.text,speaker));
        assert(S.waterHeard(item));
        assert.equal(S.observeDisplayed(result,result.text,speaker),false);
        assert(!setup.EventLedger.knows(item.id,'player'),'the broken filter is still hidden');
    });
    test('symptoms can be heard in any venue but investigation requires the real district',()=>{
        const ctx=start('district');hear(ctx);
        const {S,item,speaker}=ctx;
        setup.WorldState.setLocationId(item.locationId===10?13:10);
        assert.equal(S.waterInvestigationFor(speaker),null);
        assert(!S.actionGroups(speaker).flatMap(g=>g.actions).some(a=>a.id.includes('waterInspect')));
        setup.WorldState.setLocationId(item.locationId);
        assert.equal(S.waterInvestigationFor(speaker)?.id,item.id);
    });
    test('strong Observation/Medicine/Reasoning reveals the real fault only after display',()=>{
        const ctx=start('diagnosis');hear(ctx);
        const {S,item,speaker}=ctx;const original=S.waterRoll;
        S.waterRoll=k=>k.includes(':diagnosis:')?0:original(k);
        try{
            const result=S.act(speaker,`social021:waterInspect:${item.id}`);
            assert(result._social021?.identified);
            assert.equal(S.interventions().cases[item.id],undefined);
            assert.equal(S.observeDisplayed(result,'the player never read it',speaker),false);
            assert.equal(S.observeDisplayed(result,result.text,ctx.people[1]),false);
            assert(!setup.EventLedger.knows(`${item.id}:inspection:2`,'player'));
            assert(S.observeDisplayed(result,result.text,speaker));
            assert(S.interventions().cases[item.id].diagnosed);
            assert.equal(setup.EventLedger.findRecord(`${item.id}:inspection:2`).truth.cause,'filterMeshBlocked');
            assert.equal(S.observeDisplayed(result,result.text,speaker),false);
        }finally{S.waterRoll=original;}
    });
    test('failed investigation is inconclusive and can only be retried after a day',()=>{
        const ctx=start('inconclusive');hear(ctx);
        const {S,item,speaker}=ctx;const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':diagnosis:')?0.999:old(k);
        try{
            const result=S.act(speaker,`social021:waterInspect:${item.id}`);
            assert(!result._social021.identified);
            assert(S.observeDisplayed(result,result.text,speaker));
            assert.equal(S.interventions().cases[item.id].diagnosed,false);
            assert.equal(S.waterInvestigationFor(speaker),null);
            assert.equal(setup.EventLedger.findRecord(`${item.id}:inspection:2`).truth.cause,'unconfirmed');
            setup.WorldState.setDay(3);
            assert(S.waterInvestigationFor(speaker));
        }finally{S.waterRoll=old;}
    });
    test('a successful mechanical repair is a real delayed world change, not instant healing',()=>{
        const ctx=start('repair');hear(ctx);
        const {S,item,speaker,people}=ctx;const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':diagnosis:')||k.includes(':repairPlayer:')?0:old(k);
        try{
            const diagnostic=S.act(speaker,`social021:waterInspect:${item.id}`);
            assert(S.observeDisplayed(diagnostic,diagnostic.text,speaker));
            const repair=S.act(speaker,`social021:waterRepair:${item.id}`);
            assert(repair._social021.success);
            assert.equal(item.status,'faulty');
            assert.equal(S.observeDisplayed(repair,'incorrect text',speaker),false);
            assert.equal(item.status,'faulty');
            const illness=people[0].state.illness;
            assert(S.observeDisplayed(repair,repair.text,speaker));
            assert.equal(item.status,'repaired');
            assert.equal(item.repairedById,'player');
            assert.equal(people[0].state.illness,illness,'sick inhabitants do not instantly recover');
            const record=setup.EventLedger.findRecord(`${item.id}:repaired`);
            assert(record && record.truth.byPlayer && record.truth.repairerId==='player');
            assert.equal(S.observeDisplayed(repair,repair.text,speaker),false);
            assert(!S.waterInvestigationFor(speaker));
            assert(people[0].playerMemory.entries.some(m=>m.type==='filterRepaired'));
        }finally{S.waterRoll=old;}
    });
    test('failed repair leaves the fault in place and consumes the day attempt',()=>{
        const ctx=start('bad-repair');hear(ctx);
        const {S,item,speaker}=ctx;const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':repairPlayer:')?0.999:k.includes(':diagnosis:')?0:old(k);
        try{
            const diagnosis=S.act(speaker,`social021:waterInspect:${item.id}`);
            assert(S.observeDisplayed(diagnosis,diagnosis.text,speaker));
            const repair=S.act(speaker,`social021:waterRepair:${item.id}`);
            assert(!repair._social021.success);
            assert(S.observeDisplayed(repair,repair.text,speaker));
            assert.equal(item.status,'faulty');
            assert.equal(S.waterInvestigationFor(speaker,'repair'),null);
        }finally{S.waterRoll=old;}
    });
    test('illness can propagate while broken but stops immediately after repair',()=>{
        const ctx=start('exposure');const {S,item}=ctx;
        const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':exposure:')?0:k.includes(':repair:')?0.999:old(k);
        try{
            setup.WorldState.setDay(3);
            S.advanceWaterIncidents(3);
            assert(item.affectedIds.length>ctx.people.length);
            const affected=item.affectedIds.length;
            const mechanic=setup.NPCState.population().find(p=>S.present(p)&&p.age>=18);
            assert(S.repairWaterIncident(item,mechanic,3));
            setup.WorldState.setDay(4);
            S.advanceWaterIncidents(4);
            assert.equal(item.affectedIds.length,affected);
        }finally{S.waterRoll=old;}
    });
    test('real mechanic or repairer can fix the filter without the player learning it',()=>{
        const {S,item}=start('self-repair');
        const workers=setup.NPCState.population().filter(p=>S.present(p)
            && ['mechanic','repairer'].includes(p.occupation));
        assert(workers.length>0);
        const old=S.waterRoll;S.waterRoll=k=>k.includes(':repair:')?0:k.includes(':exposure:')?0.999:old(k);
        try{
            setup.WorldState.setDay(8);S.advanceWaterIncidents(8);
            assert.equal(item.status,'repaired');
            assert(!setup.EventLedger.knows(`${item.id}:repaired`,'player'));
            assert(item.repairedById && item.repairedById!=='player');
        }finally{S.waterRoll=old;}
    });
    test('world state and first-hand testimony persist through JSON save/load',()=>{
        const ctx=start('water-save');hear(ctx);
        const id=ctx.item.id,personId=ctx.speaker.id;
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const S=setup.SocialFabric,item=S.waterIncident(id);
        assert(item && item.status==='faulty');
        assert(S.waterHeard(item));
        assert(S.waterSymptomRecord(item,personId));
        assert.equal(S.waterInvestigationFor(S.person(personId))?.id,id);
    });
    test('four translated texts are present without a third narrative engine',()=>{
        for(const language of ['fr','en','es','hu']) {
            const tr=setup.translations[language];
            for(const key of ['waterAsk','waterSymptoms','waterInspect','waterRepair','waterIdentified',
                'waterUnknown','waterFixed','waterFailed'])
                assert(tr[`social021.${key}`]?.length>10,`${language} ${key}`);
        }
        assert.equal(Object.keys(setup.SocialFabric.producers).length,3);
        assert.equal(setup.WorldTimeHooks.entries?.filter?.(x=>x.id==='water034')?.length||0,0);
    });
}
