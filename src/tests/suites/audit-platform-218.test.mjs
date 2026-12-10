import { createRuntime } from "../runtime-fixture.mjs";

/* Regression coverage for strict bundle, v3 schema migration and optional
 * WebView durable backups. No fake IndexedDB result is labelled device QA. */
export function registerAuditPlatform218Tests(h) {
    const {testAt,assert,setup,State,context,reset,validation}=h;
    const durable=setup.SaveSystem.Durable;
    function memoryStore() {
        const data=new Map();
        return {get length(){return data.size;},key:i=>Array.from(data.keys())[i]??null,
            getItem:k=>data.has(k)?data.get(k):null,
            setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
    }
    function fakeDatabase(strictSupported=true) {
        const records=new Map(),modes=[],puts=[];
        const db={objectStoreNames:{contains:()=>true},createObjectStore:()=>{},close:()=>{},
            transaction(_name, mode, options) {
                if (!strictSupported && options) throw Error('strict durability not supported');
                modes.push({mode,options});
                const transaction={oncomplete:null,onabort:null,onerror:null,
                    objectStore:()=>({put(record,key) {puts.push({record,key});
                        Promise.resolve().then(()=>{records.set(key,record);transaction.oncomplete?.();});},
                        get(key) {const request={};Promise.resolve().then(()=>{
                            request.result=records.get(key);request.onsuccess?.();});return request;}})};
                return transaction;
            }};
        return {records,modes,puts,api:{open() {
            const request={};Promise.resolve().then(()=>{
                request.result=db;request.onsuccess?.();});return request;}}};
    }
    testAt(1230,'E6 strict: the generated bundle enters strict mode BEFORE all modules and generated version declarations',()=>{
        // The probe shares the bundle's directive prologue, not a separate eval.
        const script=h.bundle;
        const start=script.indexOf('"use strict";');
        const version=script.indexOf('setup.GAME_VERSION =');
        const firstModule=script.indexOf('===== BEGIN MODULE:');
        assert(start>=0 && start<version && version<firstModule);
        assert(script.slice(0,start).replace(/\/\*[\s\S]*?\*\//g,'').trim()==='');
        const inserted = script.replace('setup.GAME_VERSION =',
            'setup.__strictProbe = (function(){ return this === undefined; })();\nsetup.GAME_VERSION =');
        const isolated = createRuntime(inserted);
        assert.equal(isolated.setup.__strictProbe, true, 'generated metadata cannot terminate strict scope');
    });
    testAt(1231,'E12 save revisions: legacy v3 save gets additive archive migration, never resets the existing facts',()=>{
        const save={bastionSaveFormat:setup.SAVE_FORMAT.marker,bastionSaveFormatVersion:3,
            state:{history:[{variables:{saveFormatVersion:3,eventLedger:{records:[{id:'witness'}],processed:{witness:true}}}}]}};
        context.Config.saves.onLoad(save);
        assert.equal(save.bastionSchemaRevision,2);
        const ledger=save.state.history[0].variables.eventLedger;
        assert.deepEqual(Array.from(ledger.records,x=>x.id),['witness']);
        assert(ledger.processed.witness);
        assert.deepEqual(Object.keys(ledger.archive),[]);
        const first=JSON.stringify(save);
        context.Config.saves.onLoad(save);
        assert.equal(JSON.stringify(save),first,'migration is idempotent');
    });
    testAt(1232,'E12 save revisions: future and invalid schemas fail closed before partially mutating story history',()=>{
        for(const revision of [0,3,'invalid',2.5]) {
            const save={bastionSchemaRevision:revision,state:{history:[{variables:{saveFormatVersion:3,
                eventLedger:{records:[{id:'original'}]}}}]}};
            const original=JSON.stringify(save.state);
            assert.throws(()=>setup.SaveSystem.migrateSave(save),/schema revision/);
            assert.equal(JSON.stringify(save.state),original);
        }
        const save={state:{history:[{variables:{saveFormatVersion:3,eventLedger:{records:[]}}},
            {variables:{saveFormatVersion:2,eventLedger:{records:[]}}}]}};
        assert.throws(()=>setup.SaveSystem.migrateSave(save),/incompatible/);
        assert.equal(save.state.history[0].variables.eventLedger.archive,undefined);
    });
    testAt(1233,'E12 saves: current v3 onSave stamps schema revision but retains identical SugarCube payload id',()=>{
        reset();const saved={state:{index:0,history:[{variables:{}}]}};
        context.Config.saves.onSave(saved);
        assert.equal(saved.bastionSaveFormatVersion,3);
        assert.equal(saved.bastionSchemaRevision,2);
        assert.equal(context.Config.saves.id,'soupir-the-bastion-save-v3');
        assert.equal(saved.state.history[0].variables.saveFormatVersion,3);
    });
    testAt(1234,'WebView checkpoint autosaves: new day or new location only, never a repeated redraw',()=>{
        const original=durable._lastCheckpoint;
        const oldAgeCheck=setup.AgeGate.requiresConfirmation;
        setup.AgeGate.requiresConfirmation=()=>false;
        try {
            durable._lastCheckpoint=null;
            reset({character:{creationComplete:true,age:30,sex:'male'},day:4,locationId:2});
            assert.equal(context.Config.saves.autosave(),false);
            assert.equal(context.Config.saves.autosave(),false);
            setup.WorldState.setLocationId(3);
            assert.equal(context.Config.saves.autosave(),true);
            assert.equal(context.Config.saves.autosave(),false);
            setup.WorldState.setClock(5,8,0);
            assert.equal(context.Config.saves.autosave(),true);
            reset({character:{creationComplete:false},day:6,locationId:4});
            assert.equal(context.Config.saves.autosave(),false);
        } finally {durable._lastCheckpoint=original;setup.AgeGate.requiresConfirmation=oldAgeCheck;}
    });
    testAt(1235,'WebView backup: completed IndexedDB strict transaction stores the exact post-save raw SugarCube container',async()=>{
        const beforeLocal=context.localStorage,beforeDB=context.indexedDB,beforeHash=durable._lastHash;
        const fake=fakeDatabase();const local=memoryStore();
        context.indexedDB=fake.api;context.localStorage=local;durable._lastHash=null;
        try {
            local.setItem(setup.SAVE_FORMAT.manualStoreKey,'old-localstore-saves-payload-00001');
            durable.scheduleBackup();
            local.setItem(setup.SAVE_FORMAT.manualStoreKey,'new-after-onSave-localstore-00002');
            await new Promise(resolve=>setTimeout(resolve,12));
            await durable._queued;
            assert.equal(fake.puts.length,1);
            assert.equal(fake.puts[0].record.raw,'new-after-onSave-localstore-00002');
            assert.equal(fake.modes[0].options.durability,'strict');
            assert.equal((await durable.latest()).raw,'new-after-onSave-localstore-00002');
        } finally {context.localStorage=beforeLocal;context.indexedDB=beforeDB;durable._lastHash=beforeHash;}
    });
    testAt(1236,'WebView backup: older IndexedDB without strict option degrades gracefully',async()=>{
        const prev=context.indexedDB;const fake=fakeDatabase(false);context.indexedDB=fake.api;
        try {
            assert.equal(await durable.write('valid-sugarcube-backup-data-not-small'),true);
            assert.equal(fake.modes[0].options,undefined);
        } finally {context.indexedDB=prev;}
    });
    testAt(1237,'WebView restore: corrupted backup is ignored and current localStorage is never overwritten',async()=>{
        const prevLocal=context.localStorage,prevDB=context.indexedDB,prevLocation=context.location;
        const fake=fakeDatabase();const local=memoryStore();let reloads=0;
        context.indexedDB=fake.api;context.localStorage=local;
        context.location={reload(){reloads++;}};
        try {
            assert.equal(await durable.write('valid-recovery-payload-compressed-data'),true);
            fake.records.get(durable.ENTRY_KEY).checksum='corrupted';
            assert.equal(await durable.restoreMissing(false),false);
            assert.equal(local.getItem(setup.SAVE_FORMAT.manualStoreKey),null);
            assert.equal(await durable.write('valid-recovery-payload-compressed-data'),true);
            local.setItem(setup.SAVE_FORMAT.manualStoreKey,'newer-live-sugarcube-local-storage');
            assert.equal(await durable.restoreMissing(false),false);
            assert.equal(local.getItem(setup.SAVE_FORMAT.manualStoreKey),'newer-live-sugarcube-local-storage');
            local.removeItem(setup.SAVE_FORMAT.manualStoreKey);
            assert.equal(await durable.restoreMissing(false),true);
            assert.equal(reloads,1);
            assert.equal(local.getItem(setup.SAVE_FORMAT.manualStoreKey),'valid-recovery-payload-compressed-data');
        } finally {context.localStorage=prevLocal;context.indexedDB=prevDB;context.location=prevLocation;}
    });
    testAt(1238,'WebView backup: no IndexedDB or blocked localStorage degrades without breaking manual saves',async()=>{
        const prevLocal=context.localStorage,prevDB=context.indexedDB;
        context.localStorage={getItem(){throw Error('privacy');}};context.indexedDB=undefined;
        try {
            assert.equal(durable.scheduleBackup(),false);
            assert.equal(await durable.captureNow(),false);
            assert.equal(await durable.restoreMissing(false),false);
        } finally {context.localStorage=prevLocal;context.indexedDB=prevDB;}
    });
}
