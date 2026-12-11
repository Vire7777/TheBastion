/* Stabilization regressions: no new narrative system or save-format change. */
export function registerStability231Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld } = h;
    let order = 4400;
    const test = (name, fn) => testAt(order++, `v231 stability: ${name}`, fn);
    const durable = setup.SaveSystem.Durable;
    const store = () => {
        const values = new Map();
        return { getItem: k => values.has(k) ? values.get(k) : null,
            setItem: (k,v) => values.set(k, String(v)), removeItem: k => values.delete(k) };
    };
    const indexed = () => {
        const values = new Map();
        const db = { close() {}, transaction() {
            const tx = { oncomplete:null, onabort:null, onerror:null, objectStore() {
                return { put(value,key) { queueMicrotask(() => { values.set(key, value); tx.oncomplete?.(); }); },
                    get(key) { const req = {}; queueMicrotask(() => { req.result = values.get(key); req.onsuccess?.(); }); return req; } };
            } };
            return tx;
        } };
        return { values, api: { open() { const req = {}; queueMicrotask(() => {req.result=db;req.onsuccess?.();});return req; } } };
    };
    const guard = async run => {
        const old = {local:context.localStorage, db:context.indexedDB, slots:context.Save.slots,
            autosave:context.Save.autosave, cached:durable._cached, pending:durable._pendingWrite,
            target:durable._pendingTarget, hash:durable._lastHash, queue:durable._queued,
            after:durable._explicitSaveAfterDeletion};
        try { durable._queued=Promise.resolve(false); durable._cached=null;
            durable._pendingWrite=null;durable._pendingTarget=null;durable._lastHash=null;
            durable._explicitSaveAfterDeletion=false;await run(); }
        finally { context.localStorage=old.local;context.indexedDB=old.db;
            context.Save.slots=old.slots;context.Save.autosave=old.autosave;
            durable._cached=old.cached;durable._pendingWrite=old.pending;
            durable._pendingTarget=old.target;durable._lastHash=old.hash;
            durable._queued=old.queue;durable._explicitSaveAfterDeletion=old.after; }
    };
    test('eight occupied slots are not decompressed when one slot changes', async () => guard(async () => {
        const storage=store(), db=indexed();context.localStorage=storage;context.indexedDB=db.api;
        const previous='valid-old-store-with-eight-slots-0123456789';
        const next='valid-new-store-with-eight-slots-0123456789';
        const slots=Array.from({length:8},(_,i)=>({id:setup.SAVE_FORMAT.id,date:200+i,sequence:1000+i}));
        durable._cached={raw:previous,summary:{slots,autosave:{id:setup.SAVE_FORMAT.id,date:250,sequence:999}}};
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,previous);
        let decompress=0;
        context.Save.slots={length:8,get(){decompress++;throw Error('full slot decompression on save');}};
        context.Save.autosave={get(){decompress++;throw Error('autosave decompression on save');}};
        durable._pendingTarget={type:'slot',index:3};
        durable.noteSave({id:setup.SAVE_FORMAT.id,date:500,bastionWriteSequence:3000});
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,next);
        assert.equal(await durable.captureNow(),true);
        const row=db.values.get(durable.ENTRY_KEY);
        assert.equal(row.summary.slots[3].sequence,3000);
        assert.equal(row.summary.slots[2].sequence,1002);
        assert.equal(row.summary.autosave.sequence,999);
        assert.equal(decompress,0,'old save slots must never be opened in the hot path');
    }));
    test('autosave updates only its metadata and preserves eight manual slots', async () => guard(async () => {
        const storage=store(), db=indexed();context.localStorage=storage;context.indexedDB=db.api;
        const a='eight-slots-before-autosave-0123456789', b='eight-slots-after-autosave-0123456789';
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,a);
        durable._cached={raw:a,summary:{slots:Array(8).fill(null).map((_,i)=>({id:'v3',date:i,sequence:i})),autosave:null}};
        context.Save.slots={length:8,get(){throw Error('slot decompression');}};
        context.Save.autosave={get(){throw Error('autosave decompression');}};
        durable._pendingTarget={type:'autosave'};
        durable.noteSave({id:'v3',date:600,bastionWriteSequence:9001});
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,b);
        assert.equal(await durable.captureNow(),true);
        const summary=db.values.get(durable.ENTRY_KEY).summary;
        assert.equal(summary.slots[7].sequence,7);
        assert.equal(summary.autosave.sequence,9001);
    }));
    test('a deletion survives immediate capture and blocks ghost recovery', async () => guard(async () => {
        const storage=store(), db=indexed();context.localStorage=storage;context.indexedDB=db.api;
        const old='eight-saves-before-a-user-deletion-0123456789';
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,old);
        assert(durable.markDeletion('saves-delete-2'));
        assert.equal(await durable.captureNow(),false,'do not save the pre-deletion bytes');
        assert(storage.getItem(durable.DELETION_KEY));
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,'seven-saves-after-a-user-deletion-0123456789');
        context.Save.slots={length:8,get:()=>null};context.Save.autosave={get:()=>null};
        assert.equal(await durable.captureNow(),true);
        assert(storage.getItem(durable.DELETION_KEY),'ordinary capture cannot erase user deletion intent');
        assert.equal(await durable.candidate(),null,'recovery cannot reintroduce older removed slots');
    }));
    test('exact pre-deletion rollback re-applies only the requested deletion', async () => guard(async () => {
        const storage=store();context.localStorage=storage;
        const before='pre-delete-store-reappeared-after-a-hard-kill-0123456789';
        storage.setItem(setup.SAVE_FORMAT.manualStoreKey,before);
        durable.markDeletion('saves-delete-4');
        let removed=-1;context.Save.slots={delete(n){removed=n;storage.setItem(setup.SAVE_FORMAT.manualStoreKey,'clean-after-reapplied-delete-0123456789');}};
        assert.equal(durable.reconcileDeletion(),true);
        assert.equal(removed,4);
        assert.equal(durable.reconcileDeletion(),false,'must never delete a newer save at the same slot');
    }));
    test('locked recovery cannot be closed by generic modal navigation', () => {
        const old={locked:setup.GameModal._locked,kind:setup.GameModal._modalKind,close:setup.GameModal._onClose};
        try {setup.GameModal._locked=true;setup.GameModal._modalKind='backup-recovery-modal';
            assert.equal(setup.GameModal.close(),false);
            assert.equal(setup.GameModal._locked,true);
        } finally {setup.GameModal._locked=old.locked;setup.GameModal._modalKind=old.kind;
            setup.GameModal._onClose=old.close;}
    });
    test('old NPC profiles gain individual fear without losing six existing scores', () => {
        resetExpeditionWorld({day:4});
        const resident=setup.NPCState.population()[0];
        const p={...resident.personality};
        try {
            resident.personality={...p,courage:10,suspicion:95,aggression:12};
            const frightened=setup.NPCBehaviour.compute(resident).dimensions.fearfulness;
            resident.personality={...p,courage:95,suspicion:10,aggression:95};
            const brave=setup.NPCBehaviour.compute(resident).dimensions.fearfulness;
            assert(frightened>brave+20);
            resident.behaviourProfile={version:setup.NPCBehaviour.VERSION,
                dimensions:{opportunism:21,loyalty:64,vindictiveness:45,riskTolerance:61,dominance:32,compassion:76},
                motivations:['money','security','family']};
            assert(Number.isFinite(setup.NPCBehaviour.dimension(resident,'fearfulness')));
            assert.equal(setup.NPCBehaviour.dimension(resident,'opportunism'),21);
        } finally {resident.personality=p;}
    });
    test('absent and officially banned adults cannot perform autonomous social acts', () => {
        resetExpeditionWorld({day:7});const [a,b]=setup.NPCState.population();
        const action={actor:a,target:b,kind:'quarrel',amount:0};
        a.state=a.state||{};
        a.state.expeditionAwayId='convoy';
        assert.equal(setup.NPCAutonomy.available(a,7),false);
        assert.equal(setup.NPCAutonomy.perform(action,7),null);
        delete a.state.expeditionAwayId;
        a.state.scapegoatWorkBanUntil=9;
        assert.equal(setup.NPCAutonomy.available(a,7),false);
        delete a.state.scapegoatWorkBanUntil;
        a.state.storyUnavailableUntilDay=10;
        assert.equal(setup.NPCAutonomy.available(a,7),false);
    });
    test('suspicion and sentencing have separate starting scores', () => {
        resetExpeditionWorld({day:20,hour:10,locationId:4,bastionMapSeen:true});
        const c=setup.Scapegoat.openIncident({id:'v231-separate-verdict',locationId:6,kind:'myceliumCollapse'});
        assert(c && c.suspicionScore >= c.pressure+2);
        assert(c.pressure>=4 && c.pressure<=12);
        assert.equal(setup.EventLedger.findRecord(`${c.id}:charge`).truth.guilt,'unproven');
    });
    test('a former accused resident is not made more suspect merely by that judgement', () => {
        resetExpeditionWorld({day:21,hour:10,locationId:4,bastionMapSeen:true});
        const p=setup.NPCState.population().find(x=>setup.Scapegoat.adult(x));
        assert(p);const incident={id:'v231:prior-case',locationId:p.workLocation||6};
        const first=setup.Scapegoat.npcSuspicion(p,incident);
        setup.Scapegoat.ensure().cases.push({id:'scapegoat:prior',day:18,accusedId:p.id,status:'closed'});
        assert(setup.Scapegoat.npcSuspicion(p,incident)<first);
    });
    test('a resident cannot resent an unrelated silent player for a Council judgement', () => {
        resetExpeditionWorld({day:20,hour:10,locationId:4,bastionMapSeen:true});
        const record=setup.Scapegoat.openIncident({id:'v231-no-player-blame',locationId:6});
        assert(record);
        record.pressure=80;record.stance='none';
        assert(setup.Scapegoat.settle(record.id));
        assert.equal(record.aftershock.kind,null);
    });
    test('actual disclosure substitutes observation for literal translation placeholders', () => {
        const sample=setup.t('npc.autonomy.rumour.loan',{actor:'Mara',target:'Davor',amount:3});
        assert(sample.includes('Mara') && sample.includes('Davor'));
        assert(!/\{(?:actor|amount|target)\}/.test(sample));
    });
}
