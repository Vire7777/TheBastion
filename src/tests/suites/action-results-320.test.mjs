/* v0.3.20: action results must be scoped to the CLICK, not all result objects
 * cloned into the next SugarCube history state. Upper-lane observations are
 * finite discoveries rather than indefinitely repeatable 30-minute actions. */
export function registerActionResults320Tests(h) {
    const {testAt, assert, setup, State, reset}=h;
    testAt(490320, 'v320 action result only: State clone cannot replay past casino, drink or gang results',()=>{
        reset({day:4,hour:12,minute:0,locationId:13,money:100});
        const U=setup.UpperDistrict.ensure();
        U.gaming.lastResult={key:'upper.gaming.result.ledgerCards.win',values:{bet:5,payout:10},tone:'good'};
        setup.WorldState.section('housing',{}).lastResult={key:'housing.result.flask',values:{},tone:'good'};
        setup.WorldState.section('lowerDistrict',{}).lastResult={key:'housing.result.flask',values:{},tone:'good'};
        const open=setup.GameModal.open;
        setup.GameModal.open=()=>true;
        try {
            const tx=setup.ActionResults.begin('Inspect residences');
            assert(tx);
            State.variables=JSON.parse(JSON.stringify(State.variables));
            setup.UpperDistrict.setResult('upper.explore.residences.3');
            setup.ActionResults.end(tx);
            const q=setup.ActionResults.state().queue;
            assert.equal(q.length,1);
            assert.equal(q[0].results.length,1);
            assert.equal(q[0].results[0].key,'upper.explore.residences.3');
            const second=setup.ActionResults.begin('Redraw');
            State.variables=JSON.parse(JSON.stringify(State.variables));
            setup.UpperDistrict.ensure().lastResult._actionModal318=true;
            setup.ActionResults.end(second);
            assert.equal(setup.ActionResults.state().queue.length,1,'no duplicate from UI marker');
        } finally {setup.GameModal.open=open;}
    });
    testAt(490322, 'guard recruitment retains queued action results until the quiz exits',()=>{
        reset({day:4,hour:12,minute:0,locationId:1,money:100});
        const open=setup.GameModal.open, kind=setup.GameModal._modalKind;
        let opened=0;
        setup.GameModal.open=()=>{opened++;return true;};
        try {
            const tx=setup.ActionResults.begin('Guard application');
            setup.EntranceBarracks.setResult('barracks.result.application.testInvited',{},'neutral');
            for(const phase of ['intro','quiz','feedback','result']){
                setup.GameModal._modalKind='barracks-recruitment-'+phase+'-modal';
                if(phase==='intro') setup.ActionResults.end(tx);
                else assert.equal(setup.ActionResults.showNext(),false);
                assert.equal(opened,0);
                assert.equal(setup.ActionResults.state().queue.length,1);
            }
            setup.GameModal._modalKind=null;
            assert.equal(setup.ActionResults.showNext(),true);
            assert.equal(opened,1);
        } finally {setup.GameModal.open=open;setup.GameModal._modalKind=kind;}
    });
    testAt(490321, 'v320 upper lanes: one 30-minute use per location, persistent and interruption-safe',()=>{
        reset({day:4,hour:12,minute:0,locationId:13,money:100});
        const U=setup.UpperDistrict;
        const originalPerform=U.perform, originalRefresh=U.refresh;
        let charged=0, refreshed=0;
        U.perform=(minutes)=>{charged+=minutes;return {interrupted:false,elapsedMinutes:minutes};};
        U.refresh=()=>{refreshed+=1;};
        try {
            delete U.ensure().exploredLanes; // migration from old saves
            assert(U.canExploreLane('residences'));
            assert.equal(U.explore('residences'),true);
            assert.equal(U.explore('residences'),false);
            assert.equal(charged,30);
            assert.equal(refreshed,1);
            assert(U.canExploreLane('servants'));
            State.variables=JSON.parse(JSON.stringify(State.variables));
            assert.equal(U.canExploreLane('residences'),false);
            assert.equal(U.canExploreLane('cistern'),true);
        } finally {U.perform=originalPerform; U.refresh=originalRefresh;}
    });
}
