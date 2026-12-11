/* Claude's 0.1.209 counter-audit: A3/N13, N7, N5/N11, N6. */
export function registerAuditCounteraudit211Tests(h) {
    const { testAt, assert, setup, State, context, reset } = h;
    function storage(initial = []) {
        const values = new Map(initial);
        return { get length() { return values.size; }, key: index => Array.from(values.keys())[index] || null,
            getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)),
            removeItem: key => values.delete(key) };
    }
    testAt(1100, 'Counteraudit 211 A3: invalid player age refuses immediate intimacy without mutating the save', () => {
        for (const age of [16, 17, null, 'not-an-age', Number.NaN]) {
            reset({ character: { ...setup.CharacterCreation.newCharacter(), age } });
            assert.equal(setup.Utils.isAdultPlayer(), false, `Raw age ${age} must fail closed`);
            const former = setup.NPC.personById;
            setup.NPC.personById = () => ({ id: 'safe-adult', age: 28, romanceEligible: true, sexualContentEligible: true, alive: true });
            try {
                assert.equal(setup.RomanceDates.openIntimacy('safe-adult'), false);
                assert.equal(setup.PlayerState.character().age, age);
            } finally { setup.NPC.personById = former; }
        }
        reset({ character: { ...setup.CharacterCreation.newCharacter(), age: 24 } });
        assert.equal(setup.Utils.isAdultPlayer(), true);
    });
    testAt(1101, 'Counteraudit 211 A3: malformed/missing/minor NPC ages never receive desire profiles or initiatives', () => {
        reset();
        for (const age of [undefined, 'undefined', Number.NaN, 17.5]) {
            const person = { id: 'test-minor', age, alive: true, sexualContentEligible: true };
            assert.equal(setup.Utils.isAdult(person), false);
            assert.equal(setup.NPCDesires.ensure(person), null);
            assert.equal(setup.NPCInitiatives.personAvailable(person), false);
        }
        const person = { id: 'flagged', age: 34, alive: true, isMinor: true, sexualContentEligible: true };
        assert.equal(setup.NPCDesires.ensure(person), null);
        assert.equal(setup.NPCInitiatives.personAvailable(person), false);
    });
    testAt(1102, 'Counteraudit 211 N13: age gate blocks imported save before adult confirmation', () => {
        const oldLocal = context.localStorage;
        const store = storage();
        context.localStorage = store;
        const save = { bastionSaveFormat: setup.SAVE_FORMAT.marker, bastionSaveFormatVersion: 3,
            state: { history: [{ variables: {} }] } };
        try {
            setup.AgeGate._approvedThisRun = false; setup.AgeGate._declinedThisRun = false;
            assert.equal(setup.AgeGate.requiresConfirmation(), true);
            assert.throws(() => context.Config.saves.onLoad(save), /Adult confirmation/);
            store.setItem(setup.AgeGate.STORAGE_KEY, 'confirmed');
            assert.equal(setup.AgeGate.requiresConfirmation(), false);
            assert.doesNotThrow(() => context.Config.saves.onLoad(save));
        } finally { context.localStorage = oldLocal; setup.AgeGate._approvedThisRun = false; setup.AgeGate._declinedThisRun = false; }
    });
    testAt(1103, 'Counteraudit 211 N13: declining erases dead-end session and stays in exit until reload', () => {
        const oldSession=context.sessionStorage;
        const session=storage([[setup.SAVE_FORMAT.sessionStateKey, 'stale']]); context.sessionStorage=session;
        try {
            setup.AgeGate._approvedThisRun = false;
            setup.AgeGate._declinedThisRun = false;
            setup.AgeGate.decline();
            assert.equal(session.getItem(setup.SAVE_FORMAT.sessionStateKey),null);
            assert.equal(setup.AgeGate.requiresConfirmation(),true);
            assert.equal(context.Engine.play('AgeGateExit'),null);
        } finally { context.sessionStorage=oldSession; setup.AgeGate._declinedThisRun = false; }
    });
    testAt(1104, 'Counteraudit 211 N7: silent navigation finalizes a conversation exactly once', () => {
        let callbacks=0;
        const oldQuery=context.document.querySelector;
        context.document.querySelector = () => ({ remove() {} });
        try {
            setup.GameModal._modalKind='conversation-modal';
            setup.GameModal._onClose=() => { callbacks++; };
            setup.GameModal.close({ silent:true, finalizeConversation:true });
            assert.equal(callbacks,1);
            setup.GameModal.close({ silent:true, finalizeConversation:true });
            assert.equal(callbacks,1);
            setup.GameModal._modalKind='conversation-modal';
            setup.GameModal._onClose=() => { callbacks++; };
            setup.GameModal.close({ silent:true }); // redraw is not a conversation end
            assert.equal(callbacks,1);
        } finally { context.document.querySelector=oldQuery; setup.GameModal._modalKind=null;setup.GameModal._onClose=null; }
    });
    testAt(1109, 'Counteraudit 211 N7: orphaned conversation after F5 bills once and never repeats', () => {
        reset({ activeConversationId:'orphan-person' });
        const originalQuery=context.document.querySelector;
        const originalById=setup.NPC.personById;
        const originalFinish=setup.NPC.finishConversation;
        const originalCommit=setup.SaveSystem.commitActiveState;
        let charged=0, commits=0;
        context.document.querySelector=() => null;
        setup.NPC.personById=id => ({id,age:29,alive:true});
        setup.NPC.finishConversation=() => { charged++; };
        setup.SaveSystem.commitActiveState=() => { commits++; };
        try {
            assert.equal(setup.GameModal.settleOrphanedConversation('orphan-person'),true);
            assert.equal(setup.PlayerState.get('activeConversationId', null),null);
            assert.equal(charged,1);
            assert.equal(commits,1);
            assert.equal(setup.GameModal.settleOrphanedConversation('orphan-person'),false);
            assert.equal(charged,1);
            assert.equal(commits,1);
        } finally {
            context.document.querySelector=originalQuery;
            setup.NPC.personById=originalById;
            setup.NPC.finishConversation=originalFinish;
            setup.SaveSystem.commitActiveState=originalCommit;
        }
    });
    testAt(1110, 'Counteraudit 211 N7: still-open conversation is not charged on passage refresh', () => {
        reset({ activeConversationId:'still-open' });
        const originalQuery=context.document.querySelector;
        const originalFinish=setup.NPC.finishConversation;
        let charged=0;
        context.document.querySelector=selector => selector === '.conversation-modal' ? {} : null;
        setup.NPC.finishConversation=() => { charged++; };
        try {
            assert.equal(setup.GameModal.settleOrphanedConversation('still-open'),false);
            assert.equal(setup.PlayerState.get('activeConversationId',null),'still-open');
            assert.equal(charged,0);
        } finally {
            context.document.querySelector=originalQuery;
            setup.NPC.finishConversation=originalFinish;
        }
    });
    testAt(1105, 'Counteraudit 211 N5: sleep outside never returns to a district after terminal expulsion', () => {
        reset({playerHousing:{assigned:false,type:'none',billing:{}}, survivalState:{expelled:false,dead:false}, money:20});
        const oldAdvance=setup.GameTime.advance, oldRefresh=setup.LowerDistrict.refresh;
        let refreshed=0;
        setup.GameTime.advance=()=> { setup.Survival.ensure().expelled=true;return {elapsedMinutes:480}; };
        setup.LowerDistrict.refresh=()=> { refreshed++; };
        try { assert.equal(setup.Housing.sleepOutside(8),true); assert.equal(refreshed,0); assert.equal(setup.Survival.ensure().expelled,true); }
        finally { setup.GameTime.advance=oldAdvance;setup.LowerDistrict.refresh=oldRefresh; }
    });
    testAt(1106, 'Counteraudit 211 N11: sleeping at home does not grant recovery after expulsion', () => {
        reset({ playerHousing:{assigned:true,type:'private',locationId:10,billing:{}},
            survivalState:{expelled:false,dead:false}, fatigue:68, stress:30, health:70 });
        const oldAdvance=setup.GameTime.advance, oldRefresh=setup.Housing.refreshHome;
        let refreshed=0;
        setup.GameTime.advance=()=> { setup.Survival.ensure().expelled=true;return {elapsedMinutes:480}; };
        setup.Housing.refreshHome=()=> { refreshed++; };
        try { const before=setup.PlayerState.fatigue();setup.Housing.rest(8);
            assert.equal(setup.PlayerState.fatigue(),before);assert.equal(refreshed,0); }
        finally {setup.GameTime.advance=oldAdvance;setup.Housing.refreshHome=oldRefresh;}
    });
    testAt(1107, 'Counteraudit 211 N6: active roommate, housing doctor, and story actors are protected from random recruitment', () => {
        reset({playerHousing:{ assigned:true, type:'shared', roommateId:'a', doctorId:'b', landlordId:'c'},
            housingDoctorId:'d', contextEventState:{threads:{one:{status:'active',actorIds:['e'],ownerId:'f',cast:{client:'g'}}}} });
        const ids=setup.ExpeditionYard.protectedCrewIds();
        for(const id of ['a','b','c','d','e','f','g'])assert(ids.has(id),`Missing protected actor ${id}`);
        assert.equal(setup.ExpeditionYard.isAdultCrewCandidate({id:'unknown-age',alive:true}),false);
        assert.equal(setup.ExpeditionYard.isAdultCrewCandidate({id:'adult',alive:true,age:29,occupation:'scout'}),true);
    });
    testAt(1108,'Counteraudit 211 N6: legacy expedition disasters do not kill protected roommates',()=> {
        reset();
        const people = {
            roommate:{id:'roommate',age:30,alive:true,state:{}},
            scout:{id:'scout',age:30,alive:true,state:{}}
        };
        const originalEntry=setup.ExpeditionYard.entryPerson;
        const originalProtected=setup.ExpeditionYard.protectedCrewIds;
        const originalMark=setup.NPCState.markDead;
        const deaths=[];
        setup.ExpeditionYard.entryPerson=id=>people[id];
        setup.ExpeditionYard.protectedCrewIds=()=>new Set(['roommate']);
        setup.NPCState.markDead=person=> {deaths.push(person.id);person.alive=false;return true;};
        try {
            const report=setup.ExpeditionYard.releaseCrew({id:'old-expedition',historical:false,crewIds:['roommate','scout']}, 'disaster');
            assert.deepEqual(deaths,['scout']);
            assert(report.some(value=>value.personId==='scout'&&value.type==='crewDeath'));
            assert.equal(people.roommate.alive,true);
        } finally {setup.ExpeditionYard.entryPerson=originalEntry;setup.ExpeditionYard.protectedCrewIds=originalProtected;setup.NPCState.markDead=originalMark;}
    });
}
