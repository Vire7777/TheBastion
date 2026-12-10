/* V019: firsthand stories follow actually visible cues, never unseen knowledge. */
export function registerNarrativeDiscovery019Tests(h) {
    const {testAt, assert, setup, State, context, resetExpeditionWorld} = h;
    let order = 8970;
    const test = (label, fn) => testAt(order++, `v019 discovery: ${label}`, fn);
    const reset = (seed = 'discovery019') => {
        resetExpeditionWorld({day: 2, hour: 9, minute: 0, locationId: 4, bastionMapSeen: true,
            rngState: {version: 1, seed, counters: {}, persistent: {}}});
        return setup.NarrativeDiscovery;
    };
    const day = d => setup.WorldState.setClock(d, 16, 0);
    const scenario = (seed='discovery019-example') => {
        const D=reset(seed), Y=setup.YouthLives;
        const pair=Y.candidates(2)[0];assert(pair);
        const ep=Y.start(pair.a,pair.b,'sharedWork');assert(ep);
        const old=Y.roll;Y.roll=()=>0.9;
        try {day(ep.nextDay);assert(Y.advanceEpisode(ep,ep.nextDay));} finally {Y.roll=old;}
        // In v055 an unobserved ordinary youth episode expires within 30 days.
        day(25);
        return {D,Y,ep,a:pair.a,b:pair.b};
    };
    function withCues(f) {
        const D=setup.NarrativeDiscovery, P=setup.TwoPerspectives;
        const dr=D.roll,pr=P.roll;D.roll=()=>0;P.roll=()=>1;
        try{return f();} finally {D.roll=dr;P.roll=pr;}
    }
    function opening(s) {
        return withCues(()=>{
            const cue=s.D.openingAddon(s.b); assert(cue);
            const result={text:setup.NPC.conversationOpening(s.b)+'\n\n'+cue};
            assert.equal(s.D.actionGroups(s.b).length,0);
            assert(s.D.observeOpening(s.b,result,result.text));
            return result;
        });
    }
    test('a real incident produces a non-nominative cue but no player fact',()=>{
        const s=scenario();withCues(()=>{
            const cue=s.D.cue(s.b);assert(cue);assert.equal(cue.id,s.ep.lastEventId);
            assert(!cue.text.includes(s.a.firstName));
            assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
            assert.equal(s.D.actionGroups(s.b).length,0);
        });
    });
    test('an opening preview does not unlock the question',()=>{
        const s=scenario();withCues(()=>{
            const cue=s.D.openingAddon(s.b);assert(cue);
            assert.equal(s.D.actionGroups(s.b).length,0);
            assert.equal(s.D.observeOpening(s.b,{text:cue},'unrelated text'),false);
            assert.equal(s.D.actionGroups(s.b).length,0);
        });
    });
    test('actual displayed cue unlocks a contextual but optional question',()=>{
        const s=scenario();opening(s);
        const groups=s.D.actionGroups(s.b);
        assert.equal(groups.length,1);
        assert.equal(groups[0].actions[0].id,`discovery019:ask:${s.ep.lastEventId}`);
        assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
    });
    test('the witness account commits only after the response reaches the DOM',()=>{
        const s=scenario();opening(s);
        const Y=s.Y,old=Y.roll;Y.roll=()=>0.99;
        try{
            const action=s.D.actionGroups(s.b)[0].actions[0].id;
            const answer=setup.GameModal.dispatchConversationAction(s.b,action,{text:'talk'});
            assert(answer._youth209?.phase==='account');
            assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
            const vis=setup.GameModal.conversationPersonVisible;
            setup.GameModal.conversationPersonVisible=()=>true;
            try{
                const root=context.document.createElement('div');
                setup.GameModal.renderConversationContent(root,s.b,answer,true,4,()=>{});
                assert(root.children.some(el=>el.className==='conversation-opening'&&el.textContent===answer.text));
            } finally {setup.GameModal.conversationPersonVisible=vis;}
            // A resolved episode unfolds in chapters. Only the actually rendered
            // beginning becomes firsthand knowledge, never the unseen outcome.
            assert.equal(answer._youth209.eventId,`${s.ep.id}:begin`);
            const known=setup.EventLedger.findRecord(answer._youth209.eventId).perceptions.player;
            assert.equal(known.firsthand,true);assert.equal(known.sourceId,s.b.id);
            assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
            assert.equal(s.D.actionGroups(s.b).length,0);
        } finally {Y.roll=old;}
    });
    test('attempting a different event identifier cannot release information',()=>{
        const s=scenario();opening(s);
        const answer=s.D.answer(s.b,'discovery019:ask:not-the-event');
        assert(!answer._youth209);assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
    });
    test('an expired session never carries its conversational hint to the next day',()=>{
        const s=scenario();opening(s);assert(s.D.available(s.b));
        day(26);assert.equal(s.D.available(s.b),null);
    });
    test('the cue and follow-up do not consume global gameplay RNG',()=>{
        const s=scenario();const before=JSON.stringify(State.variables.rngState.counters);
        opening(s);s.D.actionGroups(s.b);
        assert.equal(JSON.stringify(State.variables.rngState.counters),before);
    });
    test('another bystander sees conduct, but cannot transmit a hidden fact',()=>{
        const s=scenario();const adult=setup.NPCState.population().find(p=>p.alive && p.age>=18 && p.id!==s.a.id && p.id!==s.b.id);
        assert(adult);
        adult.workLocation=s.a.workLocation||s.b.workLocation||4;
        s.a.workLocation=adult.workLocation;
        const c=s.D.bystanderFor(adult);assert(c&&c.id===s.ep.id);
        withCues(()=>{
            const cue=s.D.openingAddon(adult);assert(cue);
            assert(s.D.observeOpening(adult,{text:cue},cue));
        });
        const result=s.D.answer(adult,`discovery019:ask:${s.ep.lastEventId}`);
        assert(result?.text && !result._youth209 && !result._npcAftermath017);
        assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
    });
    test('a witness who arrived after the incident cannot be a past coworker',()=>{
        const s=scenario();const adult=setup.NPCState.population().find(p=>p.alive&&p.age>=18);
        adult.workLocation=s.a.workLocation||4;s.a.workLocation=adult.workLocation;
        adult.immigrant={arrivedDay:20};
        assert.equal(s.D.bystanderFor(adult),null);
    });
    test('a removed participant cannot offer the first-person conversation',()=>{
        const s=scenario();s.b.alive=false;
        assert.equal(s.D.candidate(s.b),null);
        assert.equal(s.D.actionGroups(s.b).length,0);
    });
    test('a known event cannot be sold as an undiscovered cue',()=>{
        const s=scenario();setup.EventLedger.teach(s.ep.lastEventId,'player',{
            sourceId:s.b.id,firsthand:true,reliability:'personalAccount'});
        assert.equal(s.D.episodeFor(s.b),null);
    });
    test('a later encounter after saving has no ghost follow-up',()=>{
        const s=scenario();opening(s);const id=s.b.id;
        State.variables=JSON.parse(JSON.stringify(State.variables));day(26);
        const restored=setup.NPCState.personById(id);
        assert.equal(s.D.actionGroups(restored).length,0);
    });
    test('an earlier firsthand account remains cross-examinable after the story resolves',()=>{
        const D=reset('discovery-019-old-testimony'), Y=setup.YouthLives;
        const pair=Y.candidates(2)[0];assert(pair);
        const ep=Y.start(pair.a,pair.b,'sharedWork');assert(ep);
        day(4);
        const old=Y.roll;Y.roll=()=>0.99;
        try {
            const first=Y.account(pair.a);
            assert(first?._youth209?.eventId === `${ep.id}:begin`);
            assert(Y.observeDisplayed(first,first.text));
        } finally {Y.roll=old;}
        assert(setup.EventLedger.knows(`${ep.id}:begin`,'player'));
        day(ep.nextDay);const roll=Y.roll;Y.roll=()=>0.91;
        try{assert(Y.advanceEpisode(ep,ep.nextDay));}finally{Y.roll=roll;}
        day(35);
        assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
        const actions=setup.TwoPerspectives.actionGroups(pair.b);
        assert.equal(actions[0].actions[0].id,`perspective018:ask:${ep.id}:begin`);
        const answer=setup.TwoPerspectives.answer(pair.b,actions[0].actions[0].id);
        assert(answer?._npcPerspective018);
        assert(setup.TwoPerspectives.observeDisplayed(answer,answer.text));
        const original=setup.EventLedger.findRecord(`${ep.id}:begin`);
        assert.equal(original.perceptions.player.corroboratingAccounts[0].sourceId,pair.b.id);
        assert.equal(setup.EventLedger.knows(ep.lastEventId,'player'),false);
    });
    test('four languages contain non-empty invitation and response translations',()=>{
        reset();for(const lang of ['fr','en','es','hu']){
            const dict=setup.translations[lang];
            for(const key of ['ask.youth','ask.mentor','ask.bystander','cue.youth.work.a',
              'cue.youth.strain.b','cue.bystander.strain.b','observer.strain','unavailable'])
                assert(typeof dict[`discovery019.${key}`]==='string'&&dict[`discovery019.${key}`].length>9);
        }
    });
    test('the installed provider appears exactly once',()=>{
        assert.equal(setup.ConversationProviders.list().filter(p=>p.id==='narrative-discovery-019').length,1);
    });
}
