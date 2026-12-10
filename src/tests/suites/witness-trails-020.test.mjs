/* v020: conversational leads, on-screen commit and distinct, grounded voices. */
export function registerWitnessTrails020Tests(h) {
    const { testAt, assert, setup, State, context, resetExpeditionWorld } = h;
    let order = 8990;
    const test = (name, fn) => testAt(order++, `v020 witness trails: ${name}`, fn);
    const day = n => setup.WorldState.setClock(n, 16, 0);
    function scenario(seed='witness-020-fixture') {
        resetExpeditionWorld({ day: 2, hour: 9, minute: 0, locationId: 4,
            bastionMapSeen: true, rngState: { version: 1, seed, counters: {}, persistent: {} } });
        const W=setup.WitnessTrails,Y=setup.YouthLives,P=setup.TwoPerspectives;
        const pair=Y.candidates(2)[0]; assert(pair);
        const ep=Y.start(pair.a,pair.b,'sharedWork');assert(ep);
        const old=Y.roll;Y.roll=()=>0.9;
        try {day(ep.nextDay);assert(Y.advanceEpisode(ep,ep.nextDay));}
        finally {Y.roll=old;}
        // v055 unobserved youth stories stop being freshly discoverable by day 30.
        day(25);
        return {W,Y,P,a:pair.a,b:pair.b,ep};
    }
    function onScreen(person,result,location=4) {
        const old=setup.GameModal.conversationPersonVisible;
        setup.GameModal.conversationPersonVisible=()=>true;
        try {
            const root=context.document.createElement('div');
            setup.GameModal.renderConversationContent(root,person,result,true,location,()=>{});
            const opening=root.children.find(e=>e.className==='conversation-opening');
            assert(opening && opening.textContent===result.text);
            return opening.textContent;
        } finally { setup.GameModal.conversationPersonVisible=old; }
    }
    function first(s) {
        const old=s.Y.roll;s.Y.roll=()=>0.99;
        try {const account=s.Y.account(s.b);assert(account?._youth209?.phase==='account');
            assert.equal(s.W.actionGroups(s.b).length,0);
            onScreen(s.b,account);
            // The first visible chapter is the episode beginning, not its unseen outcome.
            assert.equal(account._youth209.eventId,`${s.ep.id}:begin`);
            assert(setup.EventLedger.knows(account._youth209.eventId,'player'));
            assert.equal(setup.EventLedger.knows(s.ep.lastEventId,'player'),false);
            return account;
        } finally {s.Y.roll=old;}
    }
    test('no first-hand testimony means no place, no witness trail',()=>{
        const s=scenario();
        assert.equal(s.W.candidate(s.b),null);
        assert.equal(s.W.actionGroups(s.b).length,0);
        assert.equal(Object.keys(s.W.state().leads).length,0);
    });
    test('a rendered firsthand account unlocks a voluntary lead question',()=>{
        const s=scenario();first(s);
        const c=s.W.candidate(s.b);assert(c);
        assert.equal(c.ep.id,s.ep.id);
        assert.equal(c.locationId,s.ep.locationId);
        assert.equal(s.W.actionGroups(s.b)[0].actions[0].id,`witness020:where:${s.ep.id}:begin`);
        assert.equal(Object.keys(s.W.state().leads).length,0);
    });
    test('rumour or speculative hearsay cannot offer a target or location',()=>{
        const s=scenario();
        setup.EventLedger.teach(s.ep.lastEventId,'player',{firsthand:false,sourceId:s.b.id,reliability:'rumoured'});
        assert.equal(s.W.actionGroups(s.b).length,0);
        assert.equal(Object.keys(s.W.state().leads).length,0);
    });
    test('an action preview or wrong DOM text never adds a lead',()=>{
        const s=scenario();first(s);
        const id=s.W.actionGroups(s.b)[0].actions[0].id;
        const response=s.W.answer(s.b,id);assert(response._witnessTrail020);
        assert.equal(Object.keys(s.W.state().leads).length,0);
        assert.equal(s.W.observeDisplayed(response,'not the text displayed'),false);
        assert.equal(Object.keys(s.W.state().leads).length,0);
        assert.equal(s.W.answer(s.b,'witness020:where:fake')._witnessTrail020,undefined);
    });
    test('real DOM shows the actual shared place and only then saves the lead',()=>{
        const s=scenario();first(s);
        const id=s.W.actionGroups(s.b)[0].actions[0].id;
        const action=setup.GameModal.dispatchConversationAction(s.b,id,{text:'talk'});
        assert(action?._witnessTrail020);
        assert(action.text.includes(setup.World.locationName(s.ep.locationId)));
        assert.equal(Object.keys(s.W.state().leads).length,0);
        onScreen(s.b,action);
        const lead=s.W.state().leads[s.ep.id];assert(lead);
        assert.equal(lead.otherId,s.a.id);assert.equal(lead.locationId,s.ep.locationId);
        assert.equal(lead.fromId,s.b.id);assert.equal(lead.dayHeard,25);
        assert.equal(s.W.actionGroups(s.b).length,0);
        assert.equal(s.W.observeDisplayed(action,action.text),false);
    });
    test('the lead or hint cannot reveal the second testimony until actually rendered',()=>{
        const s=scenario();first(s);
        const action=s.W.answer(s.b,s.W.actionGroups(s.b)[0].actions[0].id);
        onScreen(s.b,action);
        const opener=s.W.openingAddon(s.a);assert(opener);
        assert(!opener.includes(s.ep.actorId)&&!opener.includes(s.ep.targetId));
        const item=s.P.find(s.a);assert(item && item.episode.id===s.ep.id);
        assert.equal(setup.EventLedger.findRecord(item.record.id).perceptions.player.corroboratingAccounts,undefined);
        const answer=s.P.answer(s.a,`perspective018:ask:${item.record.id}`);
        assert(answer._npcPerspective018);
        assert(!setup.EventLedger.findRecord(item.record.id).perceptions.player.corroboratingAccounts);
        onScreen(s.a,answer,s.ep.locationId);
        assert.equal(setup.EventLedger.findRecord(item.record.id).perceptions.player.corroboratingAccounts[0].sourceId,s.a.id);
        assert.equal(s.W.openingAddon(s.a),null);
    });
    test('an old incident that resolved after a first account remains traceable',()=>{
        const s=scenario('witness-020-earlier');
        const ep=s.ep;
        const begin=setup.EventLedger.findRecord(`${ep.id}:begin`);assert(begin);
        setup.EventLedger.teach(begin.id,'player',{firsthand:true,sourceId:s.b.id,reliability:'personalAccount'});
        assert(s.W.candidate(s.b));
    });
    test('the second participant gone or unavailable means no invented encounter',()=>{
        const s=scenario();first(s);
        s.a.alive=false;
        assert.equal(s.W.candidate(s.b),null);
        assert.equal(s.W.actionGroups(s.b).length,0);
    });
    test('leads survive JSON saves, but do not expose a live GPS position',()=>{
        const s=scenario();first(s);
        const action=s.W.answer(s.b,s.W.actionGroups(s.b)[0].actions[0].id);
        onScreen(s.b,action);
        const original=s.W.state().leads[s.ep.id];
        assert(!('currentLocation' in original));
        assert(!('currentTime' in original));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(s.W.state().leads[s.ep.id].otherId,s.a.id);
        assert.equal(s.W.actionGroups(setup.NPCState.personById(s.b.id)).length,0);
    });
    test('an old lead expires and does not resurrect a resolved testimony',()=>{
        const s=scenario();first(s);
        const action=s.W.answer(s.b,s.W.actionGroups(s.b)[0].actions[0].id);
        onScreen(s.b,action);
        day(125);
        assert.equal(s.W.activeLeadFor(s.a),null);
        assert.equal(s.W.openingAddon(s.a),null);
    });
    test('four personality patterns change phrasing without changing the facts',()=>{
        const s=scenario();first(s);
        const person=s.a, original={...person.personality};
        const counter=JSON.stringify(State.variables.rngState.counters);
        const variants=[];
        for(const personality of [
            {suspicion:90,courage:22,aggression:20,empathy:20},
            {suspicion:18,courage:90,aggression:92,empathy:25},
            {suspicion:22,courage:80,aggression:24,empathy:92},
            {suspicion:48,courage:52,aggression:48,empathy:48,sociability:50}
        ]) {person.personality={...original,...personality};
            variants.push(s.W.voiceIntro(person,s.ep));}
        person.personality=original;
        assert.equal(new Set(variants).size,4);
        assert.equal(JSON.stringify(State.variables.rngState.counters),counter);
        assert.equal(s.W.candidate(s.b)?.locationId,s.ep.locationId);
    });
    test('four languages have complete lead, encounter and voice lines',()=>{
        const s=scenario();
        for(const lang of ['en','fr','es','hu']){
            for(const style of ['guarded','brusque','warm','measured'])
                for(const prefix of ['voice','place','encounter'])
                    assert(String(setup.translations[lang][`witness020.${prefix}.${style}`]||'').length>(prefix==='voice'?12:20),
                        `${lang}:${prefix}.${style}`);
            assert(String(setup.translations[lang]['witness020.ask']||'').length>20);
            assert(String(setup.translations[lang]['witness020.unavailable']||'').length>10);
        }
        assert(s.W);
    });
}
