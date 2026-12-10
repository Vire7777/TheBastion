/* Follow-up to Claude's 0.1.209 counter-audit: N1, N2 and N3. */
export function registerAuditCounteraudit210Tests(h) {
    const { testAt, assert, fs, path, SRC, PASSAGES, setup, State, context, reset, runtime } = h;
    const makeStorage = entries => {
        const data = new Map(entries);
        return { get length() { return data.size; }, key: i => Array.from(data.keys())[i] || null,
            getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k, String(v)),
            removeItem: k => data.delete(k), entries: () => Array.from(data.entries()) };
    };
    testAt(1090, 'Counteraudit N1: preserve story settings, age consent, live slots and session while cleaning explicit old versions', () => {
        const prevLocal=context.localStorage,prevSession=context.sessionStorage;
        const local=makeStorage([
            ['soupir-the-bastion.settings','{"soupirLanguage":"Français"}'],
            ['soupir-the-bastion.adult-consent.v1','confirmed'],
            ['soupir-the-bastion.saves','real-manual-slots'],
            ['soupir-the-bastion-save-v2.saves','old'],
            ['soupir-the-bastion-v0-1.saves','old'],
            ['soupir-the-bastion.player-preferences','other-live-data']
        ]);
        const session=makeStorage([['soupir-the-bastion.state','current'],['soupir-the-bastion-v0-0.state','old']]);
        context.localStorage=local;context.sessionStorage=session;
        try {
            assert.equal(setup.SaveSystem.removeRetiredStorageKeys(),3);
            assert.equal(local.getItem('soupir-the-bastion.settings'),' {'.trim()+'"soupirLanguage":"Français"}');
            assert.equal(local.getItem('soupir-the-bastion.adult-consent.v1'),'confirmed');
            assert.equal(local.getItem('soupir-the-bastion.saves'),'real-manual-slots');
            assert.equal(local.getItem('soupir-the-bastion.player-preferences'),'other-live-data');
            assert.equal(session.getItem('soupir-the-bastion.state'),'current');
            assert.equal(local.getItem('soupir-the-bastion-save-v2.saves'),null);
            assert.equal(local.getItem('soupir-the-bastion-v0-1.saves'),null);
            assert.equal(session.getItem('soupir-the-bastion-v0-0.state'),null);
        } finally {context.localStorage=prevLocal; context.sessionStorage=prevSession;}
    });
    testAt(1091,'Counteraudit N1: the bare current story namespace cannot be a retired id',() => {
        assert(!setup.SAVE_FORMAT_RETIRED_IDS.includes('soupir-the-bastion'));
        assert(setup.SAVE_FORMAT_RETIRED_IDS.includes('soupir-the-bastion-save-v2'));
    });
    testAt(1092,'Counteraudit N2: punish actual quarantine navigation choices and never mere passage render',() => {
        reset({guardAttitude:0,stress:37,arrivalKnowledge:0,calledGuard:false,observedArrivals:false});
        State.passage='QuarantineCallGuard';
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineDemandRelease'),true);
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        assert.equal(setup.PlayerState.get('stress'),39);
        // Reconstructing the same passage from the saved state is not a choice.
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineAskTime'),false);
        assert.equal(setup.PlayerState.get('stress'),39);
        // The first protest is remembered; re-entering the dialogue cannot farm penalties.
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineDemandRelease'),false);
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        State.passage='QuarantineNeighbour';
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineNeighbourOrigin'),true);
        assert.equal(setup.PlayerState.get('arrivalKnowledge'),1);
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineNeighbourContaminated'),true);
        assert.equal(setup.PlayerState.get('arrivalKnowledge'),2);
        State.passage='BastionCentralSquare';
        assert.equal(setup.Admission.applyQuarantineChoice('QuarantineDemandRelease'),false);
        assert.equal(setup.PlayerState.get('guardAttitude'),-1);
    });
    testAt(1093,'Counteraudit N2: i18nlink applies pre-navigation effect in click capture and prologue passages are display-only',() => {
        const originalWikifier=context.Wikifier;
        let preNavigation=null;let link=null;
        context.Wikifier={...originalWikifier,createInternalLink(_target,_destination,_label){
            link={dataset:{},addEventListener(_type,fn,opts){preNavigation={fn,opts};}};return link;
        }};
        try {
            const handler=runtime.macroHandlers.get('i18nlink').handler;
            handler.call({args:['guard.demandRelease','QuarantineDemandRelease'],output:{}});
            assert(preNavigation && preNavigation.opts.capture===true);
            reset({guardAttitude:0,stress:35});
            State.passage='Quarantine';
            preNavigation.fn({button:0,defaultPrevented:false});
            assert.equal(setup.PlayerState.get('guardAttitude'),-1);
            assert.equal(setup.PlayerState.get('stress'),37);
            preNavigation.fn({button:0,ctrlKey:true,defaultPrevented:false});
            assert.equal(setup.PlayerState.get('guardAttitude'),-1);
        } finally {context.Wikifier=originalWikifier;}
        const passage=fs.readFileSync(path.join(PASSAGES,'10-prologue','10-quarantine.twee'),'utf8');
        for(const raw of ['$guardAttitude -= 1','$stress += 2','$arrivalKnowledge += 1','$calledGuard = true','$observedArrivals = true']) {
            assert(!passage.includes(`<<set ${raw}`),`Rendering still changes gameplay: ${raw}`);
        }
    });
    testAt(1094,'Counteraudit N3: selected world events and paid lodging searches persist the opening state',()=>{
        const modal=fs.readFileSync(path.join(SRC,'javascript/40-world/10-world-system.js'),'utf8');
        const events=fs.readFileSync(path.join(SRC,'javascript/40-world/35-context-events-system.js'),'utf8');
        const housing=fs.readFileSync(path.join(SRC,'javascript/81-lower-district/60-lower-district-interface.js'),'utf8');
        assert(modal.includes('settings.persistOnOpen === true'));
        assert(events.includes('{ locked: true, persistOnOpen: true }'));
        assert(housing.includes('"lower-lodging-modal", null, { persistOnOpen: true }'));
        assert(events.includes('if (current.activeEvent)'));
        assert(events.includes('definition.open(current.activeEvent)'));
        assert(!events.includes('state.pendingEvent = state.activeEvent;'));
    });
    testAt(1095,'Counteraudit N3: recovery of an active event does not count it as a fresh roll',async()=>{
        reset({contextEventState:{}});
        State.passage='BastionCentralSquare';
        const entry='qa-counteraudit-reopened';
        let opens=0;
        setup.ContextEvents.REGISTRY[entry]={id:entry,open:()=>{opens+=1;}};
        const state=setup.ContextEvents.ensure();
        state.activeEvent={instanceId:'one',eventId:entry};state.eventCount=7;
        setup.ContextEvents._openRetryScheduled=false;
        const oldQuery=context.document.querySelector;
        context.document.querySelector=()=>null;
        try {
            setup.ContextEvents.resumeInterrupted();
            await new Promise(resolve=>setTimeout(resolve,8));
            assert.equal(opens,1);
            assert.equal(setup.ContextEvents.ensure().eventCount,7);
            assert.equal(setup.ContextEvents.ensure().activeEvent.instanceId,'one');
        } finally {
            context.document.querySelector=oldQuery;
            delete setup.ContextEvents.REGISTRY[entry];
            setup.ContextEvents._openRetryScheduled=false;
        }
    });
}
