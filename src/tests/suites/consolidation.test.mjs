/* v0.2.087: behaviour contracts for architecture consolidation, no save changes. */
export function registerConsolidation087Tests(h) {
    const {testAt, assert, fs, path, SRC, setup, reset} = h;
    const test=(n,label,fn)=>testAt(34000+n,'v087 consolidation: '+label,fn);
    const H=setup.NPCScheduleHooks,W=setup.WorldTimeHooks;
    test(1,'schedule registry replaces eight nested overrides in the original order',()=>{
        const entries=H.list();
        assert(entries.length>=8, "new professions may register additional hooks");
        const original=entries.filter(e=>[10,20,30,40,50,60,70,80].includes(e.priority));
        assert.equal(JSON.stringify(original.map(e=>e.priority)),JSON.stringify([10,20,30,40,50,60,70,80]));
        assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
        const files=[
            '81-lower-district/underworld/49-underworld-society.js',
            '82-upper-district/55-underworld-venues.js',
            '82-upper-district/56-gaming-management.js',
            '82-upper-district/58-gaming-society.js',
            '47-insect-works/65-insect-pit-underworld.js',
            '47-insect-works/67-insect-pit-management.js',
            '81-lower-district/underworld/54-underworld-street.js',
            '81-lower-district/underworld/55-underworld-fence.js'
        ];
        for(const name of files) {
            const body=fs.readFileSync(path.join(SRC,'javascript',name),'utf8');
            assert(body.includes('NPCScheduleHooks.register'),name+' was not migrated');
            assert(!/setup\.NPC\.updateAllLocations\s*=/.test(body),name+' still overrides scheduler');
        }
    });
    test(2,'schedule extensions run exactly once, sorted, with original this and arguments',()=>{
        const original=H._hooks;H._hooks=[];
        const called=[];const scope={marker:1};
        try{
            H.register('later',90,function(a,b){called.push(['later',this,a,b]);});
            H.register('early',5,function(a,b){called.push(['early',this,a,b]);});
            H.run(scope,[2,3]);
            assert.deepEqual(called.map(x=>x[0]),['early','later']);
            for(const result of called)assert.deepEqual(result.slice(1),[scope,2,3]);
        }finally{H._hooks=original;}
    });
    test(3,'duplicate schedule IDs and invalid callbacks fail fast',()=>{
        const original=H._hooks;H._hooks=[];
        try{
            H.register('unique',1,()=>{});
            assert.throws(()=>H.register('unique',2,()=>{}),/Duplicate/);
            assert.throws(()=>H.register('bad',2,null),/callback/);
            assert.throws(()=>H.register('bad',Number.POSITIVE_INFINITY,()=>{}),/finite priority/);
            assert(H.unregister('unique'));
            assert.equal(H.list().length,0);
        }finally{H._hooks=original;}
    });
    test(4,'schedule extension exceptions do not silently swallow a scheduler bug',()=>{
        const original=H._hooks;H._hooks=[];
        try{
            H.register('fails',1,()=>{throw new Error('schedule failure');});
            assert.throws(()=>H.run({},[]),/schedule failure/);
        }finally{H._hooks=original;}
    });
    test(5,'world-time hook errors stay out of story state and may be consumed',()=>{
        reset({day:2,hour:10});
        const original=W._hooks;W._hooks=[];
        const previousConsole=h.context.console;
        h.context.console={...console,error() {}};
        const executed=[];
        try{
            W.register('first',()=>{throw new Error('test failure');},100);
            W.register('second',()=>executed.push('ok'),1);
            W.run(15);
            assert.deepEqual(executed,['ok']);
            assert.equal(W.peekErrors().length,1);
            assert.equal(W.peekErrors()[0].id,'first');
            assert.equal(W.peekErrors()[0].message,'test failure');
            assert.equal(W.consumeErrors().length,1);
            assert.equal(W.peekErrors().length,0);
            assert(!('worldTimeHookErrors' in h.State.variables));
        }finally{W._hooks=original;W.consumeErrors();h.context.console=previousConsole;}
    });
    test(6,'small-job outcome respects payout and social result distinctions',()=>{
        const C=setup.CasualWorkOutcome;
        assert.equal(C.compute(4,'exceptional').pay,5);
        assert.equal(C.compute(4,'exceptional').standing,3);
        assert.equal(C.compute(4,'partial').pay,3);
        assert.equal(C.compute(4,'partial').standing,0);
        assert.equal(C.compute(4,'failure').pay,2);
        assert.equal(C.compute(4,'failure').reputation,-1);
        assert.equal(C.compute(4,'disaster').pay,0);
        assert.equal(C.compute(4,'disaster').reputation,-2);
        assert.equal(C.compute(1,'failure').pay,0);
        assert.equal(C.compute(1,'partial').pay,1);
    });
    test(7,'shared intimate-action filter respects profiles and retains an exit',()=>{
        for(const profileId of ['gentle','rough','mixed']) {
            for(const stage of ['opening','close','follow','lead','rhythm','rising']) {
                const state={profileId,stage};
                const result=setup.IntimacyCore.filteredActions(state);
                assert(result.length>1);
                assert.equal(result.at(-1).id,'runtimeStop');
                assert.equal(new Set(result.map(x=>x.id)).size,result.length);
                assert.equal(JSON.stringify(setup.RomanceDates.filteredEncounterActions(state)),JSON.stringify(result));
                assert.equal(JSON.stringify(setup.LowerDistrict.SexWork.filteredIntimacyActions(state)),JSON.stringify(result));
            }
        }
    });
    test(8,'translations retain aligned keys and valid unicode',()=>{
        const tr=setup.translations,langs=['en','fr','es','hu'];
        const enKeys=Object.keys(tr.en).sort();
        for(const lang of langs) {
            const entries=tr[lang];
            assert.deepEqual(Object.keys(entries).sort(),enKeys,`key set differs: ${lang}`);
            for(const key of enKeys) {
                assert(typeof entries[key]==='string'&&entries[key].trim(),`${lang} empty ${key}`);
                assert(!/[\uFFFD]/.test(entries[key]),`${lang} replacement char ${key}`);
                assert(!/(?:Ã[\u0080-\u00BF]|Â[\u0080-\u00BF])/.test(entries[key]),`${lang} mojibake ${key}`);
            }
        }
    });
    test(10,'shared risk modal preserves fatal warning and continued action',()=>{
        const oldOpen=setup.GameModal.open,oldClose=setup.GameModal.close;
        const oldRescues=setup.Survival.remainingRescues;
        const oldCreate=h.context.document.createElement;
        let root=null,closed=null,acted=0;
        h.context.document.createElement=tag=>({tag,children:[],className:'',textContent:'',listeners:{},
            append(...children){this.children.push(...children);},
            appendChild(child){this.children.push(child);return child;},
            addEventListener(name,handler){this.listeners[name]=handler;}});
        setup.GameModal.open=(title,render)=>{root=h.context.document.createElement('div');render(root);};
        setup.GameModal.close=options=>{closed=options||{};};
        setup.Survival.remainingRescues=()=>0;
        try{
            assert(setup.Survival.showActivityWarningDialog(120,['thirst'],()=>{acted++;},{showFatal:true}));
            assert(root.children.some(x=>x.className.includes('survival-warning-fatal')));
            const actions=root.children.find(x=>x.className==='central-inline-actions');
            assert(actions&&actions.children.length===2);
            actions.children[0].listeners.click();
            assert.equal(acted,1);
            assert.equal(closed.silent,true);
        }finally{
            setup.GameModal.open=oldOpen;setup.GameModal.close=oldClose;
            setup.Survival.remainingRescues=oldRescues;h.context.document.createElement=oldCreate;
        }
    });
    test(11,'street risk modal keeps silent cancel and custom return action',()=>{
        const oldOpen=setup.GameModal.open,oldClose=setup.GameModal.close;
        const oldCreate=h.context.document.createElement;
        let root=null,closeOptions=null,cancelled=0,acted=0;
        h.context.document.createElement=tag=>({tag,children:[],className:'',textContent:'',listeners:{},
            append(...children){this.children.push(...children);},
            appendChild(child){this.children.push(child);return child;},
            addEventListener(name,handler){this.listeners[name]=handler;}});
        setup.GameModal.open=(title,render)=>{root=h.context.document.createElement('div');render(root);};
        setup.GameModal.close=options=>{closeOptions=options||{};};
        try{
            assert(setup.Survival.showActivityWarningDialog(15,['hunger'],()=>{acted++;},
                {silentCancel:true,onCancel:()=>{cancelled++;}}));
            assert(!root.children.some(x=>x.className.includes('survival-warning-fatal')));
            const actions=root.children.find(x=>x.className==='central-inline-actions');
            actions.children[1].listeners.click();
            assert.equal(cancelled,1);
            assert.equal(acted,0);
            assert.equal(closeOptions.silent,true);
        }finally{
            setup.GameModal.open=oldOpen;setup.GameModal.close=oldClose;h.context.document.createElement=oldCreate;
        }
    });
    test(9,'no cross-file overrides remain: former ones are declared extension layers in the original order',()=>{
        const manifest=JSON.parse(fs.readFileSync(path.join(SRC,'build/javascript-manifest.json'),'utf8'));
        assert.equal(manifest.allowedOverrides.length,0);
        const expected={
            'LowerDistrict.venuePatrons':['district.lower-district.underworld-ethos'],
            'LowerDistrict.enterVenue':['district.lower-district.underworld-ethos'],
            'LowerDistrict.venueIsOpen':['district.lower-district.underworld-ethos'],
            'Housing.maybeHomeEvent':['district.lower-district.underworld-ethos'],
            'Housing.openHomeEvent':['district.lower-district.underworld-ethos'],
            'LowerDistrict.renderBar':['district.lower-district.underworld-recruitment'],
            'NPC.generatePopulation':['district.lower-district.underworld-society'],
            'NPC.ensurePopulation':['npc.portraits','district.lower-district.underworld-society'],
            'NPCState.markDead':['district.lower-district.underworld-society'],
            'UpperDistrict.hasAccess':['district.upper-district.underworld-venues'],
            'UpperDistrict.accessKey':['district.upper-district.underworld-venues'],
            'UpperDistrict.renderGamingPanel':['district.upper-district.underworld-venues','district.upper-district.gaming-management'],
            'UpperDistrict.renderDistrict':['district.upper-district.underworld-venues','district.upper-district.gaming-incidents'],
            'Housing.renderMaterialShop':['district.upper-district.gaming-supplies'],
            'UpperDistrict.canStartGamingRound':['district.upper-district.gaming-society'],
            'Warehouses.renderPanel':['district.lower-district.underworld-fence','district.lower-district.underworld-succession'],
            'NPC.conversationAvailability':['district.lower-district.underworld-business-street'],
            'Clandestine.price':['drugs.predation'],
            'Clandestine.giveDoseToNPC':['drugs.predation'],
            'Clandestine.completePlayerSale':['drugs.predation'],
            'Clandestine.purchaseDose':['drugs.reckoning'],
            'Sabotage.aggregateMultiplier':['crises.system'],
            'Sabotage.aggregateModifier':['crises.system'],
            'Sabotage.closed':['crises.system'],
            'Sabotage.expeditionPenalty':['crises.system'],
            'Sabotage.appendDistrictWarnings':['crises.system']
        };
        const ids=new Set(manifest.modules.map(module=>module.id));
        for(const [name,layers] of Object.entries(expected)){
            for(const id of layers) assert(ids.has(id),`unknown module id ${id}`);
            assert.equal(JSON.stringify(setup.Extensions.list(name)),JSON.stringify(layers),name);
            const parts=name.split('.');const owner=parts.slice(0,-1).reduce((o,p)=>o[p],setup);
            assert.equal(owner[parts.at(-1)].extensionPoint,name,`${name} keeps its dispatcher`);
        }
        assert.equal(JSON.stringify(Array.from(setup.Extensions.points()).sort()),JSON.stringify(Object.keys(expected).sort()));
    });
    test(10,'extension layers: order, previous layer and duplicate protection',()=>{
        const host={};setup.ExtensionTest087=host;
        try{
            host.run=function(x){return [this===host,'base',x];};
            setup.Extensions.extensible('ExtensionTest087.run');
            const first=setup.Extensions.current('ExtensionTest087.run');
            setup.Extensions.wrap('ExtensionTest087.run','one',function(x){return ['one',...first.call(this,x)];});
            const second=setup.Extensions.current('ExtensionTest087.run');
            setup.Extensions.wrap('ExtensionTest087.run','two',function(x){return ['two',...second.call(this,x)];});
            assert.equal(JSON.stringify(host.run(5)),JSON.stringify(['two','one',true,'base',5]));
            assert.throws(()=>setup.Extensions.wrap('ExtensionTest087.run','one',()=>0),/already registered/);
            assert.throws(()=>setup.Extensions.wrap('ExtensionTest087.missing','x',()=>0),/not declared extensible/);
            assert.throws(()=>setup.Extensions.extensible('ExtensionTest087.run'),/already declared/);
        }finally{
            setup.Extensions._points.delete('ExtensionTest087.run');
            delete setup.ExtensionTest087;
        }
    });
}
