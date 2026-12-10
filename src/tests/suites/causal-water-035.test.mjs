/* v035: two physical causes, false hypotheses, provisional isolation,
 * multiple resolution paths and genuinely observed resident recovery. */
export function registerCausalWater035Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let serial=9500;
    const test=(name,fn)=>testAt(serial++,`v035 causal water: ${name}`,fn);
    const prepare=(seed='water-035')=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const start=(seed='water-035',cause='cisternSediment')=>{
        const S=prepare(seed),item=S.startWaterIncident(2,null,cause);
        assert(item,'an inhabited location must be available');
        setup.WorldState.setLocationId(item.locationId);
        const people=item.affectedIds.map(id=>S.person(id));
        return {S,item,people,speaker:people[0]};
    };
    const hear=({S,item,speaker})=>{
        const action=S.act(speaker,`social021:waterAsk:${item.id}`);
        assert.equal(action._social021.phase,'waterAsk');
        assert(S.observeDisplayed(action,action.text,speaker));
    };
    const inspect=(ctx,phase='waterInspectTank',n=0)=>{
        const {S,item,speaker}=ctx,old=S.waterRoll;
        S.waterRoll=k=>k.includes(':diagnosis:')?n:old(k);
        try {
            const action=S.act(speaker,`social021:${phase}:${item.id}`);
            assert(action._social021,`inspection ${phase} must be staged`);
            return action;
        } finally { S.waterRoll=old; }
    };
    test('filter and cistern are distinct pre-existing physical truths in EventLedger',()=>{
        for(const cause of ['filterMeshBlocked','cisternSediment']) {
            const {S,item}=start(`cause-${cause}`,cause);
            const record=setup.EventLedger.findRecord(item.id);
            assert.equal(record.truth.cause,cause);
            assert.equal(S.waterCause(item),cause);
            assert.equal(record.type,cause==='cisternSediment'?'waterCisternContamination':'waterFilterFault');
            assert.equal(setup.EventLedger.knows(item.id,'player'),false);
            assert.equal(setup.WorldState.has('neighborhoodWater035'),false);
        }
    });
    test('a wrong filter hypothesis does not fabricate proof for a dirty cistern',()=>{
        const ctx=start('wrong-site');hear(ctx);
        const {S,item,speaker}=ctx;
        const action=inspect(ctx,'waterInspect',0);
        assert.equal(action._social021.identified,false);
        assert.equal(action.text,setup.t('social021.waterWrongSite'));
        assert(S.observeDisplayed(action,action.text,speaker));
        const evidence=setup.EventLedger.findRecord(`${item.id}:inspection:2`);
        assert(evidence && evidence.truth.inspectedSite==='filterMeshBlocked');
        assert.equal(evidence.truth.cause,'unconfirmed');
        assert.equal(S.interventions().cases[item.id].diagnosed,false);
        assert.equal(S.waterInvestigationFor(speaker,'repair'),null);
    });
    test('after examining the wrong installation the cistern may be investigated on a later day',()=>{
        const ctx=start('later-day');hear(ctx);
        const {S,item,speaker}=ctx;
        const wrong=inspect(ctx,'waterInspect',0);
        assert(S.observeDisplayed(wrong,wrong.text,speaker));
        assert.equal(S.waterInvestigationFor(speaker,'inspectTank'),null);
        setup.WorldState.setDay(3);
        assert.equal(S.waterInvestigationFor(speaker,'inspectTank')?.id,item.id);
        const correct=inspect(ctx,'waterInspectTank',0);
        assert.equal(correct._social021.identified,true);
        assert(!S.interventions().cases[item.id].diagnosed);
        assert.equal(S.observeDisplayed(correct,'not what was rendered',speaker),false);
        assert.equal(S.observeDisplayed(correct,correct.text,ctx.people[1]),false);
        assert(!setup.EventLedger.knows(`${item.id}:inspection:3`,'player'));
        assert(S.observeDisplayed(correct,correct.text,speaker));
        const evidence=setup.EventLedger.findRecord(`${item.id}:inspection:3`);
        assert(evidence.truth.identified && evidence.truth.cause==='cisternSediment');
        assert.equal(S.interventions().cases[item.id].diagnosedCause,'cisternSediment');
        assert.equal(S.waterInvestigationFor(speaker,'repair'),null);
        assert.equal(S.waterInvestigationFor(speaker,'cleanTank')?.id,item.id);
    });
    test('a staged investigation from an earlier day cannot apply retroactively',()=>{
        const ctx=start('time-gate');hear(ctx);
        const {S,item,speaker}=ctx;
        const action=inspect(ctx,'waterInspectTank',0);
        setup.WorldState.setDay(3);
        assert.equal(S.observeDisplayed(action,action.text,speaker),false);
        assert.equal(setup.EventLedger.findRecord(`${item.id}:inspection:3`),null);
        assert(!S.interventions().cases[item.id]);
    });
    test('a cistern is cleaned with the correct skill, not by repairing a sound filter',()=>{
        const ctx=start('tank-clean');hear(ctx);
        const {S,item,speaker,people}=ctx;
        const action=inspect(ctx,'waterInspectTank');
        assert(S.observeDisplayed(action,action.text,speaker));
        assert.equal(S.waterInvestigationFor(speaker,'repair'),null);
        const old=S.waterRoll;S.waterRoll=k=>k.includes(':cleanPlayer:')?0:old(k);
        try {
            const clean=S.act(speaker,`social021:waterCleanTank:${item.id}`);
            assert(clean._social021.success);
            assert.equal(item.status,'faulty');
            assert.equal(S.observeDisplayed(clean,'cancelled',speaker),false);
            assert.equal(item.status,'faulty');
            const priorIllness=people[0].state.illness;
            assert(S.observeDisplayed(clean,clean.text,speaker));
            assert.equal(item.status,'repaired');
            assert.equal(item.repairedById,'player');
            assert.equal(people[0].state.illness,priorIllness);
            assert.equal(setup.EventLedger.findRecord(`${item.id}:repaired`).type,'waterCisternCleaned');
            assert(speaker.playerMemory.entries.some(e=>e.type==='cisternCleaned'));
            assert(!speaker.playerMemory.entries.some(e=>e.type==='filterRepaired'));
            assert(!S.waterInvestigationFor(speaker,'cleanTank'));
        } finally {S.waterRoll=old;}
    });
    test('isolation is a separate precaution that stops new exposure without fixing the fault',()=>{
        const ctx=start('isolation');hear(ctx);
        const {S,item,speaker}=ctx;
        assert(!S.interventions().cases[item.id]);
        const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':isolatePlayer:')?0:k.includes(':exposure:')?0:k.includes(':repair:')?0.99:old(k);
        try {
            const action=S.act(speaker,`social021:waterIsolate:${item.id}`);
            assert(action._social021.success);
            assert.equal(item.isolatedDay,0,'preparation cannot cut the supply');
            assert.equal(S.observeDisplayed(action,'not displayed',speaker),false);
            assert.equal(item.isolatedDay,0);
            assert(S.observeDisplayed(action,action.text,speaker));
            assert.equal(item.isolatedDay,2);
            assert.equal(item.status,'faulty');
            assert(setup.EventLedger.has(`${item.id}:isolated`));
            const affected=item.affectedIds.length;
            setup.WorldState.setDay(3);S.advanceWaterIncidents(3);
            assert.equal(item.affectedIds.length,affected);
            assert.equal(item.status,'faulty','isolation is not physical repair');
        } finally {S.waterRoll=old;}
    });
    test('a failed isolation attempt leaves the supply dangerous until another attempt',()=>{
        const ctx=start('failed-isolation');hear(ctx);
        const {S,item,speaker}=ctx,old=S.waterRoll;
        S.waterRoll=k=>k.includes(':isolatePlayer:')?0.999:old(k);
        try {
            const action=S.act(speaker,`social021:waterIsolate:${item.id}`);
            assert(!action._social021.success);
            assert(S.observeDisplayed(action,action.text,speaker));
            assert(!item.isolatedDay);
            assert(!setup.EventLedger.has(`${item.id}:isolated`));
            assert.equal(S.waterInvestigationFor(speaker,'isolate'),null);
            setup.WorldState.setDay(3);
            assert(S.waterInvestigationFor(speaker,'isolate'));
        } finally {S.waterRoll=old;}
    });
    test('an actual mechanic can independently clean the cistern while the player remains ignorant',()=>{
        const {S,item}=start('autonomous-clean');const old=S.waterRoll;
        S.waterRoll=k=>k.includes(':repair:')?0:k.includes(':exposure:')?0.999:old(k);
        try {
            setup.WorldState.setDay(8);S.advanceWaterIncidents(8);
            assert.equal(item.status,'repaired');
            assert.equal(setup.EventLedger.findRecord(`${item.id}:repaired`).type,'waterCisternCleaned');
            assert.equal(setup.EventLedger.knows(`${item.id}:repaired`,'player'),false);
        } finally {S.waterRoll=old;}
    });
    test('a recovery record requires real recovery and never automatically teaches the player',()=>{
        const ctx=start('healing-clock');
        const {S,item,speaker}=ctx;
        setup.WorldState.setDay(3);S.advanceWaterIncidents(3);
        assert(!setup.EventLedger.has(`${item.id}:recovery:${speaker.id}`));
        speaker.state.illness=null; // simulates the existing NPC health clock completing
        setup.WorldState.setDay(4);S.advanceWaterIncidents(4);
        const rec=setup.EventLedger.findRecord(`${item.id}:recovery:${speaker.id}`);
        assert(rec && rec.truth.originId===item.id);
        assert.equal(S.waterAccountFor(speaker),null,'a recovered resident cannot describe current illness');
        assert.equal(setup.EventLedger.knows(rec.id,'player'),false);
        assert.equal(S.waterRecoveryFor(speaker)?.id,item.id);
    });
    test('recovered NPC can give a later first-hand account, only once shown',()=>{
        const ctx=start('recovery-dialogue');
        const {S,item,speaker,people}=ctx;
        speaker.state.illness=null;
        setup.WorldState.setDay(5);S.advanceWaterIncidents(5);
        const action=S.act(speaker,`social021:waterRecovery:${item.id}`);
        assert.equal(action._social021.phase,'waterRecovery');
        assert.equal(action._social021.thanked,false);
        const id=`${item.id}:recovery:${speaker.id}`;
        assert(!setup.EventLedger.knows(id,'player'));
        assert.equal(S.observeDisplayed(action,'fake text',speaker),false);
        assert.equal(S.observeDisplayed(action,action.text,people[1]),false);
        assert(!setup.EventLedger.knows(id,'player'));
        assert(S.observeDisplayed(action,action.text,speaker));
        assert(setup.EventLedger.knows(id,'player'));
        assert.equal(S.observeDisplayed(action,action.text,speaker),false);
    });
    test('collaborating patient may thank the player after recovering, but other patients cannot',()=>{
        const ctx=start('real-gratitude');hear(ctx);
        const {S,item,speaker,people}=ctx;
        const diagnosis=inspect(ctx,'waterInspectTank',0);
        assert(S.observeDisplayed(diagnosis,diagnosis.text,speaker));
        const old=S.waterRoll;S.waterRoll=k=>k.includes(':cleanPlayer:')?0:old(k);
        try {
            const action=S.act(speaker,`social021:waterCleanTank:${item.id}`);
            assert(S.observeDisplayed(action,action.text,speaker));
        }finally{S.waterRoll=old;}
        for(const p of people)p.state.illness=null;
        setup.WorldState.setDay(4);S.advanceWaterIncidents(4);
        const grateful=S.act(speaker,`social021:waterRecovery:${item.id}`);
        assert(grateful._social021.thanked);
        assert.equal(grateful.text,setup.t('social021.waterRecoveryThanks'));
        const other=S.act(people[1],`social021:waterRecovery:${item.id}`);
        assert.equal(other._social021.thanked,false);
        assert.equal(other.text,setup.t('social021.waterRecoveryNeutral'));
        assert(!setup.EventLedger.knows(`${item.id}:recovery:${people[1].id}`,'player'));
    });
    test('the two possible causes survive a save/restore without new roots',()=>{
        const ctx=start('save-two-causes');hear(ctx);
        const {S,item,speaker}=ctx;
        const inspectTank=inspect(ctx,'waterInspectTank',0);
        assert(S.observeDisplayed(inspectTank,inspectTank.text,speaker));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const saved=setup.SocialFabric,reloaded=saved.waterIncident(item.id),person=saved.person(speaker.id);
        assert.equal(saved.waterCause(reloaded),'cisternSediment');
        assert.equal(saved.interventions().cases[item.id].diagnosedCause,'cisternSediment');
        assert(saved.waterInvestigationFor(person,'cleanTank'));
        assert.equal(setup.WorldState.has('neighborhoodWater035'),false);
    });
    test('ordinary daily scheduling can select the cistern with a fixed random seed',()=>{
        const S=prepare('scheduler-cause');
        const state=S.waterState();state.nextFaultDay=20;
        const old=S.waterRoll;
        S.waterRoll=k=>k.startsWith('cause:')?0.999:old(k);
        try {
            setup.WorldState.setDay(20);S.advanceWaterIncidents(20);
            const item=state.incidents[0];
            assert(item && S.waterCause(item)==='cisternSediment');
            assert(item.affectedIds.length>=2);
            assert(item.affectedIds.every(id=>S.person(id)?.homeLocation===item.locationId));
        }finally{S.waterRoll=old;}
    });
    test('four languages cover all action and recovery variants without a new producer',()=>{
        for(const lang of ['fr','en','es','hu'])for(const key of [
            'waterInspectTank','waterCleanTank','waterIsolate','waterRecovery','waterTankIdentified',
            'waterWrongSite','waterIsolated','waterIsolationFailed','waterTankCleaned',
            'waterTankCleanFailed','waterRecoveryThanks','waterRecoveryNeutral'])
            assert((setup.translations[lang][`social021.${key}`]||'').length>35,`${lang}:${key}`);
        assert.equal(Object.keys(setup.SocialFabric.producers).length,3);
        assert.equal(setup.WorldTimeHooks.entries?.filter?.(x=>x.id==='water035')?.length||0,0);
    });
}
