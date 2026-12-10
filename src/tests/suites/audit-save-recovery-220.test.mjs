/* v220: targeted save regressions from the narrative-planning counter-audit.
 * IndexedDB here is simulated; this suite is not physical Android QA. */
export function registerAuditSaveRecovery220Tests(h) {
    const { testAt, assert, setup, State, context, reset } = h;
    const durable = setup.SaveSystem.Durable;
    function memoryStore() {
        const data = new Map();
        return {
            get length() { return data.size; }, key:i => [...data.keys()][i] ?? null,
            getItem:k => data.has(k) ? data.get(k) : null,
            setItem:(k,v) => data.set(k,String(v)), removeItem:k => data.delete(k),
            clear:() => data.clear()
        };
    }
    function fakeIndexedDB() {
        const records = new Map();
        const db = {objectStoreNames:{contains:()=>true}, createObjectStore(){}, close(){},
            transaction() {
                const transaction = {oncomplete:null,onabort:null,onerror:null,objectStore(){
                    return {
                        put(value,key) {
                            Promise.resolve().then(()=>{records.set(key,value);transaction.oncomplete?.();});
                        },
                        get(key) {
                            const request = {};
                            Promise.resolve().then(()=>{request.result=records.get(key);request.onsuccess?.();});
                            return request;
                        }
                    };
                }};
                return transaction;
            }};
        return {records,api:{open(){const r={};Promise.resolve().then(()=>{r.result=db;r.onsuccess?.();});return r;}}};
    }
    function saveApi(slots, autosave=null) {
        return {slots:{get length(){return slots.length;},get:index=>slots[index] || null},
            autosave:{get:()=>autosave}};
    }
    testAt(1250,'v220 inventory: modal action must be captured before its own button is removed',()=>{
        const original = {createElement:context.document.createElement,querySelector:context.document.querySelector,
            appendChild:context.document.body.appendChild,active:State.active,passage:State.passage,
            commit:setup.SaveSystem.commitActiveState, modalKind:setup.GameModal._modalKind,
            onClose:setup.GameModal._onClose};
        let overlay = null;
        const elem = tag => {
            const node = {tagName:tag.toUpperCase(),className:'',children:[],disabled:false,isConnected:true,
                classList:{add(){},remove(){}},setAttribute(){},focus(){},
                _listeners:[],addEventListener(type,cb,capture){this._listeners.push({type,cb,capture:!!capture});},
                appendChild(child){child._parent=this;this.children.push(child);return child;},
                append(...items){items.forEach(child=>this.appendChild(child));},
                remove(){this.isConnected=false;if(this._parent){this._parent.children=this._parent.children.filter(c=>c!==this);this._parent=null;}if(this===overlay)overlay=null;},
                contains(other){for(let p=other;p;p=p._parent){if(p===this && p.isConnected)return true;}return false;},
                matches(q){return q==='.soupir-modal-close' && this.className==='soupir-modal-close';},
                closest(){for(let p=this;p;p=p._parent)if(p.tagName==='BUTTON')return p;return null;}};
            return node;
        };
        try {
            reset();State.passage='BastionCentralSquare'; State.active={token:'prior',variables:State.variables};
            context.document.createElement=elem;
            context.document.querySelector=q=>q==='.soupir-modal-backdrop'?overlay:null;
            context.document.body.appendChild=node=>{overlay=node;return node;};
            let commits=0;
            setup.SaveSystem.commitActiveState=()=>{commits++;State.active={token:commits};return true;};
            let action;
            setup.GameModal.open('Inventory', content=>{action=elem('button');content.appendChild(action);},'inventory-modal');
            const ev={target:action};
            for(const entry of overlay._listeners.filter(x=>x.type==='click' && x.capture))entry.cb(ev);
            action.remove();
            assert.equal(overlay.contains(action),false,'action must really be detached after the click');
            for(const entry of overlay._listeners.filter(x=>x.type==='click' && !x.capture))entry.cb(ev);
            assert.equal(commits,1,'rerendered inventory action must commit despite detached button');
        } finally {
            context.document.createElement=original.createElement; context.document.querySelector=original.querySelector;
            context.document.body.appendChild=original.appendChild;
            setup.SaveSystem.commitActiveState=original.commit;
            setup.GameModal._modalKind=original.modalKind;setup.GameModal._onClose=original.onClose;
            State.active=original.active;State.passage=original.passage;
        }
    });
    testAt(1251,'v220 backup comparison: overwritten slot newer in IndexedDB is eligible, older backup is not',()=>{
        const snap=(sequence,date)=>({slots:[{id:setup.SAVE_FORMAT.id,sequence,date}],autosave:null});
        assert.equal(durable.compareSnapshots(snap(110,1),snap(100,2)),1);
        assert.equal(durable.compareSnapshots(snap(100,3),snap(110,2)),-1);
        assert.equal(durable.compareSnapshots(snap(110,3),snap(110,3)),0);
        assert.equal(durable.compareSnapshots({slots:[{id:'v3',sequence:110,date:3},{id:'v3',sequence:90,date:3}]},
            {slots:[{id:'v3',sequence:100,date:3},{id:'v3',sequence:100,date:3}]}),0,
            'mixed newer and older slots must not trigger whole-store replacement');
        assert.equal(durable.compareSnapshots(null,snap(100,2)),0);
    });
    testAt(1252,'v220 backup: newer durable copy survives a stale overwritten local slot and requires explicit restoration',async()=>{
        const original={db:context.indexedDB,local:context.localStorage,location:context.location,
            slots:context.Save.slots,autosave:context.Save.autosave,hash:durable._lastHash};
        const f=fakeIndexedDB(), store=memoryStore();let reloads=0;
        context.indexedDB=f.api;context.localStorage=store;context.location={reload(){reloads++;}};
        try {
            const old={id:setup.SAVE_FORMAT.id,date:100, bastionWriteSequence:1000};
            context.Save.slots=saveApi([old]).slots;context.Save.autosave=saveApi([old]).autosave;
            const fresh={slots:[{id:setup.SAVE_FORMAT.id,date:200,sequence:2000}],autosave:null};
            assert.equal(await durable.write('newer-durable-slot-data-2222222',fresh),true);
            store.setItem(setup.SAVE_FORMAT.manualStoreKey,'older-reverted-local-slot-data-1');
            const candidate=await durable.candidate();
            assert.equal(candidate?.reason,'newer');
            assert.equal(store.getItem(setup.SAVE_FORMAT.manualStoreKey),'older-reverted-local-slot-data-1',
                'reading candidate must never overwrite local saves');
            assert.equal(await durable.applyRecovery(candidate),true);
            assert.equal(store.getItem(setup.SAVE_FORMAT.manualStoreKey),'newer-durable-slot-data-2222222');
            assert.equal(reloads,1);
        } finally {
            context.indexedDB=original.db;context.localStorage=original.local;context.location=original.location;
            context.Save.slots=original.slots;context.Save.autosave=original.autosave;durable._lastHash=original.hash;
        }
    });
    testAt(1253,'v220 deletion: deliberate clear writes a tombstone and cannot offer ghost restoration',async()=>{
        const original={db:context.indexedDB,local:context.localStorage,hash:durable._lastHash};
        const f=fakeIndexedDB(),store=memoryStore();context.indexedDB=f.api;context.localStorage=store;
        try {
            assert.equal(await durable.write('old-save-slots-that-must-not-return-0123'),true);
            store.setItem(setup.SAVE_FORMAT.manualStoreKey,'old-save-slots-that-must-not-return-0123');
            durable.markDeletion();store.removeItem(setup.SAVE_FORMAT.manualStoreKey);
            assert.equal(await durable.candidate(),null,'delete marker blocks stale backup immediately');
            assert.equal(await durable.captureNow(),true);
            assert.equal(f.records.get(durable.ENTRY_KEY).deleted,true,'IndexedDB must retain delete tombstone');
            assert.equal(await durable.latest(),null);
            assert.equal(await durable.restoreMissing(false),false);
            assert(store.getItem(durable.DELETION_KEY),'deletion intent survives until a new valid save');
        } finally {
            context.indexedDB=original.db;context.localStorage=original.local;durable._lastHash=original.hash;
        }
    });
    testAt(1254,'v220 deletion: save dialog clear and slot-delete buttons signal consent BEFORE SugarCube runs',async()=>{
        const original={local:context.localStorage,db:context.indexedDB,listener:context.document.addEventListener,
            installed:durable._deleteWatcherInstalled};
        const store=memoryStore(),f=fakeIndexedDB();context.localStorage=store;context.indexedDB=f.api;
        let callback=null;
        try {
            durable._deleteWatcherInstalled=false;
            context.document.addEventListener=(event,listener,capture)=>{if(event==='click' && capture) callback=listener;};
            durable.watchSaveDeletions();assert.equal(typeof callback,'function');
            const button={id:'saves-delete-2',disabled:false};
            callback({target:{closest:()=>button}});
            assert(store.getItem(durable.DELETION_KEY),'single-slot deletion is marked before the DOM handler');
            await new Promise(resolve=>setTimeout(resolve,15));await durable._queued;
            store.removeItem(durable.DELETION_KEY);
            callback({target:{closest:()=>({id:'saves-clear',disabled:false})}});
            assert(store.getItem(durable.DELETION_KEY),'clear all also signals delete intent');
            await new Promise(resolve=>setTimeout(resolve,15));await durable._queued;
            const journal = f.records.get(durable.DELETION_INTENTS_KEY);
            assert(journal && journal.intents.some(x => x.action === 'clear'));
            assert(journal.intents.some(x => x.action === 'slot' && x.index === 2),
                'slot deletion intent has an independent IndexedDB record');
        } finally {
            context.localStorage=original.local;context.indexedDB=original.db;
            context.document.addEventListener=original.listener;durable._deleteWatcherInstalled=original.installed;
        }
    });
    testAt(1255,'v220 recovery: in-game modal replaces window.confirm and never overwrites without user click',async()=>{
        const original={db:context.indexedDB,local:context.localStorage,ask:setup.GameModal.open,confirm:context.confirm};
        const f=fakeIndexedDB(),store=memoryStore();context.indexedDB=f.api;context.localStorage=store;
        let dialog=null;
        try {
            await durable.write('backup-payload-requiring-user-consent-1');
            setup.GameModal.open=(title,render)=>{const content={children:[],appendChild(x){this.children.push(x);}};render(content);dialog={title,content};};
            context.confirm=()=>{throw Error('The native WebView confirm must not be called');};
            assert.equal(await durable.restoreMissing(true),true);
            assert(dialog?.title && dialog.content.children.length===2);
            assert.equal(store.getItem(setup.SAVE_FORMAT.manualStoreKey),null,'dialog does not automatically restore data');
        } finally {context.indexedDB=original.db;context.localStorage=original.local;
            setup.GameModal.open=original.ask;context.confirm=original.confirm;
            durable._recoveryPending=false;
        }
    });
    testAt(1256,'v220 onSave: each manual/autosave carries a monotonic write sequence without changing v3 format',()=>{
        reset();const before=durable._sequence;
        try {
            const one={state:{index:0,history:[{variables:{}}]}};
            context.Config.saves.onSave(one);
            const two={state:{index:0,history:[{variables:{}}]}};
            context.Config.saves.onSave(two);
            assert(Number.isSafeInteger(one.bastionWriteSequence));
            assert(two.bastionWriteSequence>one.bastionWriteSequence);
            assert.equal(two.bastionSaveFormatVersion,3);
            assert.equal(context.Config.saves.id,setup.SAVE_FORMAT.id);
        } finally {durable._sequence=before;}
    });
    testAt(1257,'v135 crash recovery: deleted slot is not resurrected by a rolled-back local store',async()=>{
        const orig={db:context.indexedDB,local:context.localStorage,slots:context.Save.slots,
            hash:durable._lastHash,queued:durable._queued};
        const f=fakeIndexedDB(),store=memoryStore(),slot={id:setup.SAVE_FORMAT.id,date:100,bastionWriteSequence:8};
        let exists=true,removeCount=0;
        const before='a-complete-serialized-store-with-slot-0';
        store.setItem(setup.SAVE_FORMAT.manualStoreKey,before);
        context.indexedDB=f.api;context.localStorage=store;
        context.Save.slots={length:2,has:i=>i===0&&exists,get:i=>i===0&&exists?slot:null,
            delete:i=>{if(i!==0||!exists)return false;exists=false;removeCount++;store.setItem(setup.SAVE_FORMAT.manualStoreKey,'store-after-deleting-slot-0');return true;}};
        try {
            assert(durable.markDeletion('saves-delete-0'));
            assert(await durable.persistDeletionIntent());
            // SugarCube deletes; the user closes the browser before its next backup.
            context.Save.slots.delete(0);
            store.setItem(setup.SAVE_FORMAT.manualStoreKey,before);
            exists=true;
            assert.equal(await durable.reconcileDeletionDurably(),true);
            assert.equal(exists,false,'ghost slot must be removed again');
            assert.equal(removeCount,2);
        } finally {context.indexedDB=orig.db;context.localStorage=orig.local;
            context.Save.slots=orig.slots;durable._lastHash=orig.hash;durable._queued=orig.queued;}
    });
    testAt(1258,'v135 crash recovery: independent intent must not erase a newer, deliberately saved slot',async()=>{
        const orig={db:context.indexedDB,local:context.localStorage,slots:context.Save.slots};
        const f=fakeIndexedDB(),store=memoryStore(),slot={id:setup.SAVE_FORMAT.id,date:100,bastionWriteSequence:8};
        let current=slot,deletes=0;
        store.setItem(setup.SAVE_FORMAT.manualStoreKey,'store-before-deletion');
        context.indexedDB=f.api;context.localStorage=store;
        context.Save.slots={length:2,has:i=>i===0&&!!current,get:i=>i===0?current:null,
            delete:()=>{deletes++;current=null;return true;}};
        try {
            assert(durable.markDeletion('saves-delete-0'));
            assert(await durable.persistDeletionIntent());
            // Genuine new save in that slot: new date and write sequence.
            current={id:setup.SAVE_FORMAT.id,date:200,bastionWriteSequence:29};
            store.setItem(setup.SAVE_FORMAT.manualStoreKey,'a-new-user-save');
            assert.equal(await durable.reconcileDeletionDurably(),false);
            assert.equal(deletes,0,'replay must preserve a newer slot');
        } finally {context.indexedDB=orig.db;context.localStorage=orig.local;context.Save.slots=orig.slots;}
    });

}
