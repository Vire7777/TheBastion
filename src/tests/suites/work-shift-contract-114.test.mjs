/* SOUPIR v0.2.114 — a worked shift is not the same as a successful outcome. */
export function registerWorkShiftContract114Tests(h) {
    const { testAt, assert, setup, reset } = h;
    const test = (id, fn) => testAt(42200 + id, `v114 shift accounting: ${id}`, fn);
    const ready = locationId => {
        reset({ day: 11, hour: 10, minute: 0, locationId, bastionStatus: 'resident',
            infirmaryAssessmentComplete: true, infirmaryStage: 'finished',
            money: 200, housing: 'private', npcPopulation: [], employment: 'none' });
        setup.NPC.ensurePopulation();
    };
    const withFailure = (owner,advanceName,callback) => {
        const originalResolve = setup.InteractionResolution.resolve;
        const originalAdvance = owner[advanceName];
        const originalInjury = setup.Survival.maybeWorkInjury;
        const originalRefresh = setup.Navigation.refresh;
        try {
            setup.InteractionResolution.resolve = () => ({ outcome: 'failure', success: false });
            owner[advanceName] = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
            setup.Survival.maybeWorkInjury = () => null;
            setup.Navigation.refresh = () => {};
            return callback();
        } finally {
            setup.InteractionResolution.resolve = originalResolve;
            owner[advanceName] = originalAdvance;
            setup.Survival.maybeWorkInjury = originalInjury;
            setup.Navigation.refresh = originalRefresh;
        }
    };
    for (const [i,type] of ['forge','repair'].entries()) test(i+1, () => {
        ready(8);
        const owner = setup.Workshops;
        const state = owner.ensure();
        state.activeCareer = type;
        const career = owner.careerData(type).career;
        career.grade = 0; career.lastWorkedDay = 0;
        withFailure(owner,'advance',() => {
            assert.equal(owner.workShift(type,true),true,`${type} completed shift must return true`);
            assert.equal(career.shifts,1);
            assert.equal(owner.workShift(type,true),false,'double shift refused');
        });
    });
    for (const [i,type] of ['press','cutter'].entries()) test(i+3, () => {
        ready(6);
        const owner = setup.MyceliumWorks;
        const state=owner.ensure(); state.activeCareer=type;
        const career=owner.careerData(type).career;
        career.grade=0; career.lastWorkedDay=0;
        withFailure(owner,'advance',() => {
            assert.equal(owner.workShift(type,true),true,`${type} completed shift must return true`);
            assert.equal(career.shifts,1);
            assert.equal(owner.workShift(type,true),false,'double shift refused');
        });
    });
    for (const [i,type] of ['market','courier'].entries()) test(i+5, () => {
        ready(4);
        const owner=setup.CentralSquare;
        const state=owner.ensure(); state.activeCareer=type;
        const career=type==='market'?state.marketCareer:state.courierCareer;
        career.grade=0; career.lastWorkedDay=0;
        withFailure(owner,'advanceAction',() => {
            const countBefore=type==='market'?career.shifts:career.routes;
            const fn=type==='market'?'workMarketShift':'workCourierRoute';
            assert.equal(owner[fn](true),true,`${type} completed shift must return true`);
            assert.equal(type==='market'?career.shifts:career.routes,countBefore+1);
            assert.equal(owner[fn](true),false,'double shift refused');
        });
    });
}
