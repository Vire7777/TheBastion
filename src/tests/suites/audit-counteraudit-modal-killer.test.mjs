/* v0.1.212: Claude counter-audit N4 (modal save clones) and P8 (culprit death). */
export function registerAuditCounteraudit212Tests(h) {
    const { testAt, assert, setup, State, context, reset } = h;

    testAt(1120, 'Counteraudit 212 N4: only enabled actions inside a modal are commit candidates', () => {
        const overlay = { contains: node => node && node.inside === true };
        const make = (kind, opts = {}) => {
            const node = { inside: true, disabled: false, matches: selector => selector === '.soupir-modal-close' && !!opts.close };
            return { closest: () => kind ? Object.assign(node, opts) : null };
        };
        assert.equal(setup.GameModal.isActionTarget(make(null), overlay), false, 'clicking the title must not save');
        assert.equal(setup.GameModal.isActionTarget(make('button'), overlay), true);
        assert.equal(setup.GameModal.isActionTarget(make('button', {disabled: true}), overlay), false);
        assert.equal(setup.GameModal.isActionTarget(make('button', {close: true}), overlay), false);
        assert.equal(setup.GameModal.isActionTarget(make('personCard'), overlay), true);
        const exterior = make('button');
        exterior.closest = () => ({ inside: false, disabled: false });
        assert.equal(setup.GameModal.isActionTarget(exterior, overlay), false);
    });

    testAt(1121, 'Counteraudit 212 N4: one modal action commits once; decorative click and already committed navigation do not', () => {
        const previous = {
            createElement: context.document.createElement, querySelector: context.document.querySelector,
            appendChild: context.document.body.appendChild, commit: setup.SaveSystem.commitActiveState,
            active: State.active, passage: State.passage, modalKind: setup.GameModal._modalKind,
            onClose: setup.GameModal._onClose
        };
        let overlay = null;
        const fakeElement = tag => {
            const listeners = [];
            const node = {
                tagName: tag.toUpperCase(), className:'', children: [], disabled:false, isConnected:true,
                classList: {add(){},remove(){}}, setAttribute(){}, focus(){},
                addEventListener(type,fn,capture) { listeners.push({type,fn,capture:!!capture}); },
                _listeners: listeners,
                appendChild(child) { child._parent=node; node.children.push(child); return child; },
                append(...args) { args.forEach(arg => node.appendChild(arg)); },
                remove() { node.isConnected=false; if(node===overlay) overlay=null; },
                contains(child) { for(let p=child;p;p=p._parent) if(p===node)return true; return false; },
                matches(selector) { return selector === '.soupir-modal-close' && node.className === 'soupir-modal-close'; },
                closest() { for(let p=node;p;p=p._parent){
                    if(p.tagName==='BUTTON'||p.tagName==='INPUT'||p.tagName==='SELECT'||p.tagName==='TEXTAREA'||p.tagName==='A'||p.className==='person-card is-interactive')return p;
                } return null; }
            };
            return node;
        };
        const oldState = State.variables;
        let commits=0;
        try {
            reset();
            State.passage='BastionCentralSquare';
            State.active={ variables:State.variables, token:0 };
            context.document.createElement=fakeElement;
            context.document.querySelector=selector => selector==='.soupir-modal-backdrop' ? overlay : null;
            context.document.body.appendChild=node => { overlay=node; return node; };
            setup.SaveSystem.commitActiveState=() => { commits++; State.active={ variables:State.variables, token:commits }; return true; };
            let action;
            setup.GameModal.open('Actions', content => {
                action=fakeElement('button'); content.appendChild(action);
            },'example-modal');
            const heading = overlay.children[0].children[0].children[0];
            const fire=(target,fn)=>{
                const ev={target};
                for(const entry of overlay._listeners.filter(e=>e.type==='click'&&e.capture))entry.fn(ev);
                if(fn)fn();
                for(const entry of overlay._listeners.filter(e=>e.type==='click'&&!e.capture))entry.fn(ev);
            };
            fire(heading);
            assert.equal(commits,0,'click on the title used to write a costly session snapshot');
            fire(action);
            assert.equal(commits,1,'one active gameplay button should commit exactly once');
            fire(action,()=>setup.SaveSystem.commitActiveState());
            assert.equal(commits,2,'a handler which has committed must not be committed again');
            fire(action,()=>{ State.active={variables:State.variables, token: 999}; });
            assert.equal(commits,2,'a SugarCube passage refresh already wrote its own moment');
            fire(action,()=>{ State.passage='BastionUpperDistrict'; });
            assert.equal(commits,2,'navigation to another passage must not save an old passage again');
        } finally {
            setup.GameModal._onClose=null; setup.GameModal._modalKind=null;
            context.document.createElement=previous.createElement;
            context.document.querySelector=previous.querySelector;
            context.document.body.appendChild=previous.appendChild;
            setup.SaveSystem.commitActiveState=previous.commit;
            State.active=previous.active; State.passage=previous.passage; State.variables=oldState;
        }
    });

    const freshKiller = () => {
        reset({ day:5, hour:11, minute:0, npcPopulation:[] });
        const thread=setup.SerialKiller.ensure();
        const killer=setup.SerialKiller.ensureKiller(thread);
        assert(killer && killer.alive!==false);
        thread.nextMurderDay=5;
        setup.SerialKiller.recordBody('central');
        return {thread,killer};
    };
    testAt(1122, 'Counteraudit 212 P8: death of the fixed killer closes the arc without replacing him', () => {
        const {thread,killer}=freshKiller();
        const oldId=thread.killerNpcId;
        const clues=JSON.stringify(thread.clues);
        assert.equal(setup.NPCState.markDead(killer,'accident'), true);
        assert.equal(thread.status,'closed');
        assert.equal(thread.outcome,'killerDead');
        assert.equal(thread.killerNpcId,oldId);
        assert.equal(JSON.stringify(thread.clues),clues);
        assert.equal(thread.killerDeathDay,5);
        assert.equal(setup.SerialKiller.canBodyAppear('warehouses'),false);
        assert.equal(setup.SerialKiller.canDeduce(),false);
        assert.equal(setup.SerialKiller.recordBody('warehouses'),thread);
        assert.equal(JSON.stringify(thread.clues),clues,'a stale event may not add a body');
        assert.equal(setup.SerialKiller.ensureKiller(thread),killer);
        const closedAt=JSON.stringify(thread.closedAt);
        setup.SerialKiller.ensure();
        assert.equal(JSON.stringify(thread.closedAt),closedAt,'closure is idempotent across saves');
    });
    testAt(1123, 'Counteraudit 212 P8: no murderer thread is spawned by an unrelated death', () => {
        reset({ day:2, npcPopulation:[] });
        setup.NPC.ensurePopulation();
        const existing=setup.ContextEvents.thread('serial_killer');
        assert.equal(existing,null);
        const adult=setup.NPC.ensurePopulation().find(p=>p && p.alive && Number(p.age)>=18);
        assert(adult);
        assert.equal(setup.NPCState.markDead(adult,'illness'),true);
        assert.equal(setup.ContextEvents.thread('serial_killer'),null);
    });
    testAt(1124, 'Counteraudit 212 P8: loaded v3 with previously dead culprit is closed lazily', () => {
        const {thread,killer}=freshKiller();
        killer.alive=false;
        killer.death={day:5,cause:'historicalSave'};
        assert.equal(setup.SerialKiller.ensure(),thread);
        assert.equal(thread.status,'closed');
        assert.equal(thread.outcome,'killerDead');
        assert.equal(setup.SerialKiller.canDeduce(),false);
    });
    testAt(1125, 'Counteraudit 212 P8: already identified killer is preserved and the case ends after his death', () => {
        const {thread,killer}=freshKiller();
        thread.status='identified'; thread.identified=true;
        assert.equal(setup.NPCState.markDead(killer,'retribution'),true);
        assert.equal(thread.status,'closed');
        assert.equal(thread.identified,true);
        assert.equal(thread.outcome,'killerDead');
    });
    testAt(1126, 'Counteraudit 212 P8: all four translations close the case without leaked culprit name', () => {
        for(const language of ['en','fr','es','hu']){
            const messages=setup.translations[language];
            for(const key of ['serial.case.closedUnknown','serial.case.closedIdentified']){
                assert.equal(typeof messages[key],'string',`${language} missing ${key}`);
                assert(messages[key].length>40);
                assert(!messages[key].includes('{name}'), 'closure text cannot reveal culprit from save data');
            }
        }
    });
}
