/* v0.1.234: repairs must be tested as behaviours, not just source substrings.
 * Browser smoke additionally covers genuine DOM event propagation. */
export function registerHotfix234Tests(h) {
    const { testAt, assert, setup, resetExpeditionWorld, State, context } = h;
    let index = 4450;
    const test = (name, fn) => testAt(index++, `v234 hotfix: ${name}`, fn);
    test('locked gameplay scenes may replace one another and close on continue', () => {
        const body=context.document.body, previous=body.appendChild;
        body.appendChild=node=>node;
        const make = title => setup.GameModal.open(title, () => {}, 'context-event-modal', null, {locked:true});
        try {
            make('stage A');
            assert.equal(setup.GameModal._locked, true);
            make('stage B');
            assert.equal(setup.GameModal._modalKind, 'context-event-modal');
            assert.equal(setup.GameModal.close({silent:true}), undefined);
            assert.equal(setup.GameModal._locked, false);
        } finally { setup.GameModal.close({silent:true,force:true}); body.appendChild=previous; }
    });
    test('only recovery modal resists replacement, generic close and passage init', () => {
        const body=context.document.body, previous=body.appendChild;
        body.appendChild=node=>node;
        try {
            setup.GameModal.open('Recovery', () => {}, 'backup-recovery-modal', null,
                {locked:true,recoveryLock:true});
            assert.equal(setup.GameModal._recoveryLocked, true);
            assert.equal(setup.GameModal.open('Other panel', () => {}, 'inventory-modal'), false);
            assert.equal(setup.GameModal.close({silent:true}), false);
            assert.equal(setup.GameModal._modalKind, 'backup-recovery-modal');
            setup.GameModal.close({silent:true,force:true});
            assert.equal(setup.GameModal._recoveryLocked, false);
        } finally {setup.GameModal.close({silent:true,force:true});body.appendChild=previous;}
    });
    test('event choices are single-use as a GROUP, and next scene is still actionable', () => {
        const original = setup.DistrictUI.addButton;
        const handlers=[];
        const ctr = {querySelectorAll() { return buttons; }};
        const buttons=[{disabled:false},{disabled:false}];
        try {
            setup.DistrictUI.addButton=(_parent,_label,callback)=>{handlers.push(callback); return {};};
            let reward=0;
            setup.ContextEvents.addButton(ctr,'One dose',()=>{reward+=1;});
            setup.ContextEvents.addButton(ctr,'Three doses',()=>{reward+=3;});
            handlers[0](); handlers[0](); handlers[1]();
            assert.equal(reward,1,'double-click and alternate choice must be inert');
            assert(buttons.every(button=>button.disabled));
            const next={querySelectorAll:()=>[]};
            setup.ContextEvents.addButton(next,'New scene',()=>{reward+=2;});
            handlers[2]();
            assert.equal(reward,3,'legitimate next scene is not blocked');
        } finally {setup.DistrictUI.addButton=original;}
    });
    test('context result cannot be finished or published twice after a stale click', () => {
        resetExpeditionWorld({day:8});
        const instance={instanceId:'hotfix234-once',eventId:'test:repeat',family:'test',actorIds:[]};
        const original=setup.ContextEvents.openScene;
        try {
            setup.ContextEvents.openScene=()=>true;
            setup.ContextEvents.showResult(instance,{title:'Result',text:'Once',outcome:'win'});
            assert.equal(setup.ContextEvents.showResult(instance,{title:'Result',text:'Again',outcome:'win'}),false);
            assert.equal(setup.ContextEvents.ensure().history.filter(item=>item.instanceId===instance.instanceId).length,1);
            assert.equal(setup.EventLedger.forObserver('player').filter(item=>item.id==='scene:hotfix234-once').length,1);
        } finally {setup.ContextEvents.openScene=original;}
    });
    const make=(id,workLocation)=>({
        id,firstName:id,lastName:'Test',age:32,isMinor:false,alive:true,
        occupation:'porter',workLocation,homeLocation:10,sex:'female',romanceEligible:true,
        sexualContentEligible:true,appearance:{height:'average',bodyMass:'average',hairColor:'brown',hairLength:'short',distinguishingFeature:'none'},
        personality:{empathy:60,honesty:50,ambition:45,courage:56,sociability:55,aggression:30,discipline:45,jealousy:25,suspicion:40},
        socialLinks:[],state:{currentLocation:6,activity:'working'},knowledge:{nameLevel:0},playerRelation:{}
    });
    const pair=()=>{
        resetExpeditionWorld({day:20,hour:10,locationId:6});
        const a=make('adult-a-234',6),b=make('adult-b-234',7);
        State.variables.npcPopulation.splice(0,2,a,b);
        const linkA={targetId:b.id,roles:['partner'],trust:70,affinity:70,fear:0,resentment:0};
        const linkB={targetId:a.id,roles:['partner'],trust:70,affinity:70,fear:0,resentment:0};
        a.socialLinks.push(linkA);b.socialLinks.push(linkB);
        const entry={actor:a,target:b,kind:'privateVisit',link:linkA,amount:0};
        return {a,b,linkA,linkB,entry};
    };
    test('past blackmail, fear, resentment, debt or servitude prohibit intimate scenes', () => {
        let v=pair();
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),true);
        v.linkA.fear=90;
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
        v.linkA.fear=0;v.linkB.resentment=90;
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
        v.linkB.resentment=0;
        assert(setup.NPCState.setStatus(v.a,'indebted',{toId:v.b.id,amount:3}));
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
        v=pair();
        v.a.state.bondedBy=v.b.id;v.a.state.bondedUntilDay=25;
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
        v=pair();
        assert(setup.NPCLife.note(v.a.id,{tag:'blackmailed',targetId:v.b.id,eventId:'blackmail-day6'}));
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
        v=pair();
        v.linkA.secret=true;
        assert.equal(setup.NPCDailyVariety.prepare(v.entry,20),false);
    });
    test('every directed adult daily-life fact is retained in life biographies', () => {
        const v=pair();
        for(const kind of setup.NPCDailyVariety.KINDS){
            const facts=setup.NPCDailyVariety.facts({...v.entry,kind});
            assert.equal(facts.length,2);
            for(const fact of facts) {
                assert(setup.NPCLife.FACT_TAGS.includes(fact.tag),`not allowed: ${fact.tag}`);
                const written=setup.NPCLife.note(fact.personId,{...fact,eventId:`daily234:${kind}`});
                assert(written,`not persisted: ${fact.tag}`);
            }
        }
    });
    test('social solidarity records and speaks the real day of the original help',()=>{
        const v=pair();
        v.linkA.roles=['friend'];
        v.linkB.roles=['friend'];
        const record=setup.NPCAutonomy.perform({...v.entry,kind:'solidarity',reasonEventId:'prior:help',reasonDay:8},20);
        assert(record);
        assert.equal(setup.EventLedger.findRecord(record.id).truth.reasonDay,8);
        const result=setup.NPCAutonomy.ask(v.a,record.id);
        assert(result && !String(result.text).includes('{reasonDay}'));
        // The origin remains dated in truth, while speech uses a relative date.
        assert(!/\b(?:on )?day\s*8\b/i.test(String(result.text)), String(result.text));
        assert(/(?:last|ago|yesterday|other day)/i.test(String(result.text)), String(result.text));
    });
}
