export function registerLivingConnections246Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld, setAbsoluteMinute} = h;
    const L = setup.LivingStories, C = setup.LivingConnections;
    let order = 2490;
    const test = (name, fn) => testAt(order++, `story coverage 246: ${name}`, fn);
    function fixture(storyId='borrowed_coat') {
        resetExpeditionWorld({day:19,hour:10,minute:0,infirmaryStage:'finished',money:50});
        State.passage = 'BastionCentralSquare';
        setup.WorldState.setLocationId(4);
        const adults = setup.NPC.ensurePopulation().filter(L.adult).slice(0,2);
        assert.equal(adults.length,2);
        for(const p of adults) {p.state.currentLocation = 4;p.state.currentVenue = null;p.state.investigationMissing=false;delete p.state.storyUnavailableUntilDay;}
        const cast={a:adults[0].id,b:adults[1].id};
        const story=L.STORIES[storyId];
        const thread=L.start({storyId, cast});
        thread.history=[{stage:'opening',choice:'accept',minute:L.now()-1440,resultKey:story.stages.opening.choices[0].resultKey,
            awareRoles:['a'],reactions:{a:1}}];
        thread.stage=story.stages.owner?'owner':'opening';
        thread.readyMinute=L.now()-60;
        thread.openInstance=null;
        return {story,thread,cast,a:adults[0],b:adults[1]};
    }
    test('50 authored story threads keep the same runtime and 5 percent roll',()=>{
        assert.equal(Object.keys(L.STORIES).length,50);
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE,5);
        assert.equal(Object.keys(C.PUBLIC).length,18);
        assert(setup.ConversationProviders.list().some(x=>x.id==='living-connections-246'));
    });
    test('no story is seeded by merely previewing dialogue topics',()=>{
        resetExpeditionWorld({day:19}); const person=setup.NPC.ensurePopulation().find(L.adult);
        const before=JSON.stringify(setup.RNG.ensure());
        assert.equal(C.topicsFor(person).length,0);
        assert.equal(JSON.stringify(setup.RNG.ensure()),before);
        assert.equal(Object.keys(setup.ContextEvents.ensure().threads).length,0);
    });
    test('an adult involved in an already due second scene may reopen that real stage',()=>{
        const {thread,b}=fixture();
        const topics=C.topicsFor(b);
        assert(topics.some(item=>item.thread===thread&&item.next));
        const provider=setup.ConversationProviders.list().find(x=>x.id==='living-connections-246');
        const group=provider.actionGroups(b);
        assert(group[0].actions.some(x=>x.id==='living246:continue:borrowed_coat'));
        assert.equal(provider.resolveAction(b,'living246:continue:borrowed_coat').launchLiving246.storyId,'borrowed_coat');
    });
    test('v313: a due participant can request a continuation outside the meeting place',()=>{
        const {thread,b}=fixture();
        // The story is due, but the next scene cannot take place at this location.
        State.passage='BastionLowerDistrict';
        setup.WorldState.setLocationId(10);
        b.state.currentLocation=10;
        const story=L.STORIES[thread.storyId];
        assert.equal(L.eligible(story,C.context()),false);
        assert.equal(C.eligibleNext(b,thread),true);
        const provider=setup.ConversationProviders.list().find(x=>x.id==='living-connections-246');
        const result=provider.resolveAction(b,'living246:continue:borrowed_coat');
        assert(result && typeof result.text==='string');
        assert(result.text.length>10);
        assert.equal(thread.followUpRequested,true);
        assert.equal(thread.stage,'owner','Request must not skip or auto-play the real scene');
        assert.equal(setup.ContextEvents.ensure().pendingEvent,null);
    });
    test('a future scene cannot be forced before its stored date',()=>{
        const {thread,b}=fixture();thread.readyMinute=L.now()+1440;
        assert.equal(C.topicsFor(b).filter(x=>x.next).length,0);
        assert.equal(C.openNext('borrowed_coat',b.id),false);
    });
    test('stage continuation reuses the genuine ContextEvents instance and cast',()=>{
        const {thread,b,cast}=fixture();
        const oldClose=setup.GameModal.close,oldPending=setup.ContextEvents.openPending;
        let opened=null,closed=0;
        try {
            setup.GameModal.close=()=>{closed++;return true;};
            setup.ContextEvents.openPending=()=>{
                const state=setup.ContextEvents.ensure();opened=state.pendingEvent;
                assert(opened);state.pendingEvent=null;state.activeEvent=opened;return true;
            };
            assert.equal(C.openNext('borrowed_coat',b.id),true);
            assert.equal(closed,1);assert.equal(opened.stageId,'owner');
            assert.equal(opened.eventId,'living_ongoing_stories');
            assert.equal(JSON.stringify(opened.cast),JSON.stringify(cast));
            assert.equal(C.openNext('borrowed_coat',b.id),false);
            assert.equal(thread.history.length,1);
            assert.equal(thread.stage,'owner');
        } finally {setup.GameModal.close=oldClose;setup.ContextEvents.openPending=oldPending;}
    });
    test('participant receives only witnessed past stages and no inaccessible names',()=>{
        const {thread,a,b}=fixture();thread.readyMinute=L.now()+100;
        assert(C.topicsFor(a).length===1);assert(C.topicsFor(b).length===0);
        const response=C.recall(a,'borrowed_coat');
        assert(response.text);assert(!response.text.includes('undefined'));
        assert.equal(response.chronicle,false);
    });
    test('public stage classifications do not include private ledger or intimate episodes',()=>{
        for (const id of ['bottle_ledger','borrowed_name','shared_key','price_of_silence','sealed_list','ronde_manifest',
                'last_joke','dry_corner','quarantine_mark','clean_apron'])
            assert.equal(C.PUBLIC[id],undefined,`No public rumour about ${id}`);
        for(const [id,stages] of Object.entries(C.PUBLIC)) for (const stage of Object.keys(stages))
            assert(L.STORIES[id]&&L.STORIES[id].stages[stage],`${id}/${stage}`);
    });
    test('rumour only appears after a real public scene choice, without revealing hidden outcomes',()=>{
        resetExpeditionWorld({day:20,hour:10,infirmaryStage:'finished'});
        const story=L.STORIES.soup_turn, p=setup.NPC.ensurePopulation().filter(L.adult).slice(0,2);
        const thread=L.start({storyId:story.id,cast:{a:p[0].id,b:p[1].id}});
        assert.equal(setup.Rumours.ensure().facts.some(f=>f.id==='living246:soup_turn:opening'),false);
        const old=L.now();
        const fact=C.afterChoice({storyId:'soup_turn',stageId:'opening',context:{locationId:9}},thread);
        assert(fact);assert.equal(fact.key,'living246.rumour.food');
        assert.equal(fact.day,setup.WorldState.currentDay());
        assert.equal(Object.keys(fact.values).sort().join(','),'name,place');
        assert(!JSON.stringify(fact).includes('secretCulpritId'));
        assert.equal(setup.Rumours.knowledge(fact.id),null);
        assert.equal(old,L.now());
    });
    test('private scenes cannot produce local gossip through this bridge',()=>{
        resetExpeditionWorld({day:20});
        const p=setup.NPC.ensurePopulation().filter(L.adult).slice(0,2);
        const thread=L.start({storyId:'borrowed_name',cast:{a:p[0].id,b:p[1].id}});
        const before=setup.Rumours.ensure().facts.length;
        assert.equal(C.afterChoice({storyId:'borrowed_name',stageId:'opening',context:{locationId:4}},thread),null);
        assert.equal(setup.Rumours.ensure().facts.length,before);
    });
    test('all new translations exist in four languages and preserve parameters',()=>{
        const keys=Object.keys(setup.translations.fr).filter(key=>key.startsWith('living246.'));
        assert(keys.length>=19);
        const p=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m=>m[1]).sort().join(',');
        for(const key of keys) for(const lang of ['fr','en','es','hu']){
            const value=setup.translations[lang][key];assert.equal(typeof value,'string',`${lang}/${key}`);
            assert.equal(p(value),p(setup.translations.fr[key]),`${lang}/${key}`);
        }
    });
}
