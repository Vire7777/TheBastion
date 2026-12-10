export function registerOngoingStories056Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld, setAbsoluteMinute } = h;
    const L = setup.LivingStories;
    const C = setup.ContextEvents;
    let number = 0;
    const test = (name, fn) => testAt(8400 + number++, `ongoing stories 056: ${name}`, fn);
    const passageFor = id => setup.World.locations[id].passage;
    const reset = () => {
        resetExpeditionWorld({day:20,hour:12,minute:0,money:200,employment:"barracksGuard2",infirmaryStage:"finished"});
        State.passage = passageFor(4);
        setup.WorldState.setLocationId(4);
    };
    const contextFor = (story, stage, cast) => {
        const loc = stage.locations[0];
        State.passage = passageFor(loc);
        setup.WorldState.setLocationId(loc);
        for (const role of stage.present || ["a"]) {
            const person = L.person(cast[role]);
            assert(person);
            person.state.currentLocation = loc;
            person.state.currentVenue = null;
            person.state.investigationMissing = false;
            delete person.state.storyUnavailableUntilDay;
        }
        return {source:"travel", passage:State.passage, locationId:loc, elapsedMinutes:15, completed:true};
    };
    const castFor = story => {
        const used = new Set(), cast = {};
        for (const [role, spec] of Object.entries(story.cast)) {
            const p = setup.NPCState.population().find(person => L.adult(person) && !used.has(person.id)
                && (!spec.occupations || spec.occupations.includes(person.occupation))
                && (!spec.minAge || person.age >= spec.minAge) && (!spec.sex || person.sex === spec.sex));
            assert(p, `No real cast for ${story.id}/${role}`);
            cast[role] = p.id; used.add(p.id);
        }
        return cast;
    };
    const withUiMocks = fn => {
        const oldOpen=C.openScene, oldButton=C.addButton, oldResult=C.showResult;
        C.openScene=(_title, render)=>render(context.document.createElement('div'));
        C.addButton=()=>({});
        C.showResult=()=>null;
        try { return fn(); } finally {
            C.openScene=oldOpen;C.addButton=oldButton;C.showResult=oldResult;
        }
    };
    const stageStory = (id="borrowed_coat") => {
        reset();
        const story = L.STORIES[id];
        const cast = castFor(story);
        const ctx = contextFor(story, story.stages.opening, cast);
        assert(L.pool(story.family, ctx).some(s => s.id === id));
        const instance = C.createInstance(C.definition(`living_${story.family}`), ctx);
        // Use the selected story itself, not an unrelated draw in the opening family.
        const opened = Object.assign(instance, { storyId:id,stageId:"opening",cast,actorIds:Object.values(cast) });
        C.ensure().activeEvent = opened;
        withUiMocks(() => {
            assert(L.open(opened));
            const choice = story.stages.opening.choices.find(c => c.next && L.allowed(c,L.thread(id)));
            assert(choice);
            assert(L.choose(opened,choice.id));
        });
        return {story,cast,thread:L.thread(id)};
    };
    test("empty ongoing family is not an eligible event", () => {
        reset();
        const ctx={source:"travel",locationId:4,passage:State.passage,elapsedMinutes:15,completed:true};
        assert.equal(L.pool(L.ONGOING_FAMILY,ctx).length,0);
        assert(!C.matchesTrigger(C.definition('living_ongoing_stories'),ctx));
        assert(!C.eligibleDefinitions(ctx).some(def => def.id==='living_ongoing_stories'));
        assert.equal(C.TRIGGER_CHANCE,5);
    });
    test("a prepared but not displayed opening stays in its original family", () => {
        reset();const story=L.STORIES.borrowed_coat,cast=castFor(story),ctx=contextFor(story,story.stages.opening,cast);
        assert(L.prepare(story.id,ctx));
        assert.equal(L.thread(story.id),null);
        assert(L.pool(story.family,ctx).some(s=>s.id===story.id));
        assert(!L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));
    });
    test("after playing an opening, next stage only belongs to ongoing pool", () => {
        const {story,cast,thread} = stageStory();
        setAbsoluteMinute(thread.readyMinute);
        const ctx=contextFor(story,story.stages[thread.stage],cast);
        assert(L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));
        assert(!L.pool(story.family,ctx).some(s=>s.id===story.id));
        const next=L.select(L.ONGOING_FAMILY,ctx);
        assert.equal(next.storyId,story.id);
        assert.equal(next.stageId,thread.stage);
    });
    test("ongoing weight is immune to BOTH recency penalties",()=>{
        reset();const def=C.definition('living_ongoing_stories'), ordinary=C.definition('living_relations');
        const ctx={source:'travel',locationId:4,passage:State.passage};
        const state=C.ensure();
        state.recentEvents=[];state.recentFamilies=[];
        const before=C.eventWeight(def,ctx), normalBefore=C.eventWeight(ordinary,ctx);
        state.recentEvents=[def.id,ordinary.id];state.recentFamilies=[def.family,ordinary.family];
        assert.equal(C.eventWeight(def,ctx),before);
        assert(C.eventWeight(ordinary,ctx)<normalBefore);
        assert.equal(def.weight,20);assert.equal(ordinary.weight,8);assert.equal(def.weight/ordinary.weight,2.5);
    });
    test("not due or wrong location excludes ongoing WITHOUT expiring the thread",()=>{
        const {story,thread,cast}=stageStory();
        let ctx=contextFor(story,story.stages[thread.stage],cast);
        assert(!L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));
        setAbsoluteMinute(thread.readyMinute);
        const wrongLoc=story.stages[thread.stage].locations.find(loc=>loc!==ctx.locationId);
        if(wrongLoc){ctx={...ctx,locationId:0,passage:'NotAPublicPassage'};assert(!L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));}
        assert.equal(thread.status,'active');
    });
    test("older than one year and restored JSON still keeps story active",()=>{
        const {story,thread,cast}=stageStory();
        setAbsoluteMinute(thread.readyMinute + 366*1440);
        L.reconcile();assert.equal(thread.status,'active');
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const restored=L.thread(story.id);
        assert.equal(restored.status,'active');
        const ctx=contextFor(story,story.stages[restored.stage],cast);
        assert(L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));
    });
    test("v055 save with missed_encounter is migrated without changing cast or stage",()=>{
        const {story,thread}=stageStory();
        const before={stage:thread.stage,cast:JSON.stringify(thread.cast),history:JSON.stringify(thread.history)};
        thread.status='expired';thread.outcome='missed_encounter';thread.closedAt={day:50};
        State.variables=JSON.parse(JSON.stringify(State.variables));
        L.reconcile();const restored=L.thread(story.id);
        assert.equal(restored.status,'active');assert.equal(restored.closedAt,undefined);
        assert.equal(restored.stage,before.stage);assert.equal(JSON.stringify(restored.cast),before.cast);
        assert.equal(JSON.stringify(restored.history),before.history);
    });
    test("completed story never reappears and its outcome remains final",()=>{
        const {story,thread,cast}=stageStory();
        setAbsoluteMinute(thread.readyMinute);
        let ctx=contextFor(story,story.stages[thread.stage],cast);
        const item=L.prepare(story.id,ctx);const instance={...item,instanceId:'final-056',eventId:'living_ongoing_stories',family:'living_ongoing_stories',context:ctx};
        C.ensure().activeEvent=instance;
        withUiMocks(() => {
            assert(L.open(instance));
            const ending=story.stages[thread.stage].choices.find(c=>!c.next&&L.allowed(c,thread));assert(ending);
            assert(L.choose(instance,ending.id));
        });
        assert.equal(thread.status,'closed');
        assert(!L.pool(L.ONGOING_FAMILY,ctx).some(s=>s.id===story.id));
        assert(!L.pool(story.family,ctx).some(s=>s.id===story.id));
        const outcome=thread.outcome;L.reconcile();assert.equal(thread.outcome,outcome);
    });
    test("dead actor interrupts a thread instead of respawning it",()=>{
        const {story,thread}=stageStory();const id=thread.cast.a;L.person(id).alive=false;
        L.reconcile();assert.equal(thread.status,'interrupted');
        assert(!L.active().some(t=>t.storyId===story.id));
        assert.equal(thread.cast.a,id);
    });
    test("old six story cap never blocks an unrelated opening",()=>{
        reset();
        const all=Object.values(L.STORIES).filter(s=>s.stages.opening);
        const existing=all.filter(s=>s.id!=='lost_spoon').slice(0,10);
        const p=setup.NPCState.population().filter(L.adult);
        for(const [i,story] of existing.entries()) {
            const cast={};for(const role of Object.keys(story.cast)) cast[role]=p[(i*3+Object.keys(cast).length)%p.length].id;
            L.start({storyId:story.id,cast});
        }
        assert(L.active().length>=10);
        const story=L.STORIES.lost_spoon,cast=castFor(story),ctx=contextFor(story,story.stages.opening,cast);
        assert(L.eligible(story,ctx));
        assert(L.pool(story.family,ctx).some(s=>s.id===story.id));
    });
    test("all ongoing pool candidates have equal draw weight",()=>{
        const {story,thread,cast}=stageStory();setAbsoluteMinute(thread.readyMinute);
        const ctx=contextFor(story,story.stages[thread.stage],cast);
        const originalPool=L.pool, originalRandom=setup.RNG.volatileNext, originalPrepare=L.prepare;
        const other=Object.values(L.STORIES).find(x=>x.id!==story.id);
        let ticket=0;
        try {
            L.pool=()=>[story,other];
            L.prepare=(function(orig){return (id,context)=>({storyId:id,stageId:'test',context});})(L.prepare);
            setup.RNG.volatileNext=()=>ticket;
            ticket=0.24;assert.equal(L.select(L.ONGOING_FAMILY,ctx).storyId,story.id);
            ticket=0.74;assert.equal(L.select(L.ONGOING_FAMILY,ctx).storyId,other.id);
        } finally {L.pool=originalPool;L.prepare=originalPrepare;setup.RNG.volatileNext=originalRandom;}
    });
}
