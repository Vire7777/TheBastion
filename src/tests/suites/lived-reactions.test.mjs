/* v240: integration tests run in the actual bundled JS with a Node DOM fixture;
 * they do not claim a Chromium playthrough or survival-frequency validation. */
export function registerLivedReactions240Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 4910;
    const test = (label, fn) => testAt(order++, `v240 lived reactions: ${label}`, fn);
    const L = setup.NPCLivedReactions;
    function make(id, age = 34) {
        return { id, firstName: id, lastName: 'Test', age, isMinor: age < 18,
            alive: true, occupation: 'myceliumWorker', workLocation: 6, homeLocation: 10,
            householdId: `house-${id}`, shift: [420, 960], sex: 'female',
            appearance: { height: 'average', bodyMass: 'average', hairColor: 'brown',
                hairLength: 'short', distinguishingFeature: 'none' },
            personality: { empathy: 63, honesty: 65, ambition: 40, courage: 45,
                aggression: 24, jealousy: 32, discipline: 60, sociability: 52, suspicion: 42 },
            state: { currentLocation: 6, activity: 'working', mood: 'neutral' },
            socialLinks: [], playerRelation: { familiarity: 20, trust: 18, affinity: 12,
                respect: 12, fear: 0 }, knowledge: { nameLevel: 1, occupationLevel: 0 } };
    }
    function scene() {
        resetExpeditionWorld({ day: 2, hour: 10, minute: 0, locationId: 6,
            bastionMapSeen: true, rngState: { version: 1, seed: 'v240-lived', counters: {}, persistent: {} } });
        const population = State.variables.npcPopulation;
        population.splice(0, 4, make('boss'), make('worker'), make('stranger'), make('child', 12));
        const [boss, worker, stranger, child] = population;
        const original = setup.EventLedger.emit({ id: '240:pressure', source: 'npcAutonomy',
            type: 'wagePressure', actorIds: [boss.id, worker.id], knownTo: [], locationId: 6,
            truth: { actorId: boss.id, targetId: worker.id } });
        const item = { id: original.id, fact: original, actor: boss, target: worker,
            actorId: boss.id, targetId: worker.id };
        return { boss, worker, stranger, child, original, item };
    }
    function choice(item, action, outcome, extra = {}) {
        const decision = setup.NarrativeOpportunities.mutable(item.id);
        decision.choice = action;
        decision.used = Array.from(new Set((decision.used || []).concat(action)));
        return setup.NarrativeOpportunities.emitChoice(item, action, outcome, extra);
    }
    function force(fn) {
        const old = setup.RNG.unitFrom;
        setup.RNG.unitFrom = () => 0;
        try { return fn(); } finally { setup.RNG.unitFrom = old; }
    }
    function talk(person) {
        setup.NPC.beginConversation(person);
        return force(() => setup.ConversationProviders.decorateResult(person,
            { text: 'Une salutation sans histoire.' }, { continuing: false, playerLocation: 6 }));
    }
    test('real help creates bounded direct witness memories, not stranger knowledge', () => {
        const { boss, worker, stranger, child, item } = scene();
        const evt = choice(item, 'help', 'help', { amount: 6, tokens: 6, publicWitnessed: true });
        assert(evt);
        assert(setup.NPCMemory.score(worker) > 0);
        assert(setup.NPCMemory.score(boss) < 0);
        assert.equal(setup.NPCMemory.ensure(stranger).entries.length, 0);
        assert.equal(setup.NPCMemory.ensure(child).entries.length, 0);
        assert.equal(setup.EventLedger.knows(evt.id, 'player'), true);
        assert.equal(setup.EventLedger.knows(item.id, 'player'), false);
        assert.equal(L.noteChoice(item, evt), 0, 'idempotent when event is reconsidered');
        assert.equal(setup.NPCMemory.ensure(worker).entries.filter(x=>x.source===`playerDecision:${evt.id}`).length, 1);
    });
    test('discovery is delayed, spoken once, recorded only after exact DOM display', () => {
        const { worker, item } = scene();
        const evt = choice(item, 'help', 'help', { amount: 6, tokens: 6 });
        setup.NPC.beginConversation(worker);
        assert.equal(L.select(worker),null,'no speech on the same day as the event');
        setup.WorldState.setClock(5, 10, 0);
        const result = talk(worker);
        assert(result._npcLivedReaction && result.text.includes('6'));
        const marker = result._npcLivedReaction.id;
        assert(!L.state().heard[marker]);
        assert.equal(L.observeDisplayed(result,'not rendered'),false);
        assert(!L.state().heard[marker]);
        assert(L.observeDisplayed(result,result.text));
        assert.equal(L.observeDisplayed(result,result.text),false);
        assert.equal(L.state().daily,1);
        assert.equal(L.state().heard[marker],5);
        assert(setup.Chronicle.entries().some(x => String(x.id).includes('npc-lived240')));
        assert.equal(setup.EventLedger.knows(item.id, 'player'),false, 'speech does not magically disclose hidden case truth');
        State.variables = JSON.parse(JSON.stringify(State.variables));
        assert.equal(L.state().heard[marker],5,'one heard speech survives save/load');
        assert.equal(L.select(worker),null,'no immediate repeat after reloading');
        assert(evt);
    });
    test('real conversation renderer commits a delayed reaction only when the paragraph is drawn', () => {
        const { worker, item } = scene();
        const event = choice(item, 'help', 'help', { amount: 4, tokens: 4 });
        setup.WorldState.setClock(7,10,0);
        const origVisible = setup.GameModal.conversationPersonVisible;
        const origAvail = setup.NPC.conversationAvailability;
        const origActions = setup.GameModal.renderConversationActions;
        try {
            setup.GameModal.conversationPersonVisible = () => true;
            setup.NPC.conversationAvailability = () => ({ available:true });
            setup.GameModal.renderConversationActions = () => {};
            setup.NPC.beginConversation(worker);
            const root = h.context.document.createElement('div');
            assert(!L.state().heard[`decision:${event.id}:${worker.id}`]);
            force(() => setup.GameModal.renderConversationContent(root, worker,
                { text: 'Salutation de départ.' }, false, 6, () => {}));
            const openings = root.children.filter(node => node.className === 'conversation-opening');
            assert.equal(openings.length,1);
            assert(openings[0].textContent.includes('4'));
            assert.equal(L.state().heard[`decision:${event.id}:${worker.id}`],7);
            assert.equal(L.state().daily,1);
            assert(!setup.EventLedger.knows(item.id,'player'),'rendered feeling is not hidden original truth');
        } finally {
            setup.GameModal.conversationPersonVisible=origVisible;
            setup.NPC.conversationAvailability=origAvail;
            setup.GameModal.renderConversationActions=origActions;
        }
    });
    test('the boss answers the same help differently from the victim; a stranger cannot', () => {
        const { boss, worker, stranger, item } = scene();
        choice(item, 'help', 'help', { amount: 4, tokens: 4, publicWitnessed: true });
        setup.WorldState.setClock(6,10,0);
        const victim = force(()=>L.select(worker));
        const holder = force(()=>L.select(boss));
        assert(victim && victim.stem.startsWith('help.target'));
        assert(holder && holder.stem.startsWith('help.actor'));
        assert.equal(force(()=>L.select(stranger)),null);
        assert.notEqual(victim.stem,holder.stem);
    });
    test('private bargains never disclose themselves to the targeted worker', () => {
        const { boss, worker, item } = scene();
        const evt = choice(item, 'silence', 'silence', { tokens: 3 });
        assert.equal(L.memoryWitnesses(item,evt).length,1);
        assert.equal(setup.NPCMemory.ensure(worker).entries.length,0);
        setup.WorldState.setClock(7,10,0);
        assert.equal(force(()=>L.select(worker)),null);
        assert.equal(force(()=>L.select(boss)).stem,'pressure.paid');
    });
    test('dismissed Council reports do not acquire imaginary witnesses or sanctions', () => {
        const { boss, worker, item } = scene();
        const evt = choice(item, 'report', 'dismissed');
        assert.equal(L.memoryWitnesses(item,evt).length,0);
        setup.WorldState.setClock(8,10,0);
        assert.equal(force(()=>L.select(boss)),null);
        assert.equal(force(()=>L.select(worker)),null);
    });
    test('unjust Council punishment is audible to the sanctioned person, not explained as proof', () => {
        const { boss, worker, item } = scene();
        choice(item,'report','wronglyUpheld');
        setup.WorldState.setClock(9,10,0);
        const r = force(()=>L.select(boss));
        assert.equal(r.stem,'report.actor.innocent');
        assert.equal(force(()=>L.select(worker)),null);
    });
    test('actual insult or gift can be remembered without any invented past', () => {
        const { worker, item } = scene();
        const gift = setup.NPCMemory.record(worker,{source:'social:gift',type:'gift',valence:1,weight:5,tags:['generosity']});
        setup.WorldState.setClock(4,10,0);
        const response = force(()=>L.select(worker));
        assert(response && response.stem==='memory.gift' && response.id.includes(gift.id));
        assert.equal(L.state().daily,0);
        assert.equal(L.observeDisplayed({text:'no',_npcLivedReaction:{id:'wrong'}},'no'),false);
        assert(item);
    });
    test('child dialogue contains only the nonsexual whitelist and never builds an adult profile', () => {
        const { child } = scene();
        setup.NPCMemory.record(child, { source:'social:insult',type:'insult',valence:-1,weight:5,tags:['humiliation'] });
        setup.NPCMemory.record(child, { source:'social:flirt',type:'unwelcomeGesture',valence:-1,weight:4,tags:['awkwardness'] });
        setup.WorldState.setClock(8,10,0);
        const reply = force(()=>L.select(child));
        assert(reply && reply.stem==='child.insult');
        const rendered = talk(child);
        assert(rendered._npcLivedReaction && !/sex|kiss|flirt|intim/i.test(rendered.text));
        assert.equal(L.storyCoda(child,{id:'foo',actorIds:[child.id],type:'rationTheft'}),'');
    });
    test('lived biography depends on the witnessed act and resident temperament', () => {
        const { boss, worker } = scene();
        const act = { id:'theft:240', type:'theftRift', actorIds:[worker.id, boss.id], day:2 };
        const rank = { id:'rank:240', type:'rankReprisal', actorIds:[worker.id, boss.id], day:2 };
        const food = L.storyCoda(worker,act), pay = L.storyCoda(worker,rank);
        assert(food && pay && food !== pay);
        boss.personality.aggression = 100;
        boss.personality.ambition = 100;
        boss.personality.empathy = 0;
        boss.behaviourProfile = setup.NPCBehaviour.compute(boss);
        assert.equal(L.temper(boss),'hard');
        assert.notEqual(L.storyCoda(boss,rank),L.storyCoda(worker,rank));
    });
    test('the old v239 spontaneous testimony receives a contextual line without altering ledger truth', () => {
        const { boss,worker,item } = scene();
        const root = setup.EventLedger.emit({ id:'240:theftRoot',source:'npcAutonomy',type:'rationTheft',
            actorIds:[boss.id,worker.id],truth:{actorId:boss.id,targetId:worker.id},knownTo:[] });
        setup.WorldState.setClock(7,10,0);
        const cont = setup.EventLedger.emit({id:'240:theftContinuity',source:'npcAutonomy',type:'theftConfrontation',
            actorIds:[boss.id,worker.id],truth:{actorId:worker.id,targetId:boss.id,reasonEventId:root.id,reasonDay:2},knownTo:[]});
        setup.WorldState.setClock(12,10,0);
        setup.NPC.beginConversation(worker);
        const decorated = force(()=>setup.ConversationProviders.decorateResult(worker,
            {text:'Hello.'},{continuing:false}));
        if (decorated._npcStoryVoice) {
            const coda = L.storyCoda(worker,cont);
            if (coda) assert.equal(decorated.text.includes(coda), force(()=>L.shouldAppendCoda(worker,cont)));
            assert(!setup.EventLedger.knows(cont.id,'player'));
            assert(!setup.EventLedger.knows(root.id,'player'));
        }
        assert(item);
    });
    test('translated copy has no missing keys or unexpanded placeholders in the playable voices', () => {
        const stems = [
            ...['warm','wary','hard'].flatMap(t=>[`help.target.${t}`,`help.actor.${t}`]),
            ...['actor','target'].map(r=>`redeem.${r}`), 'mediate.mended','mediate.failed',
            'report.target','report.actor.upheld','report.actor.innocent','confront.ended','confront.unresolved',
            'pressure.paid','pressure.refused',
            ...['gift','insult','threat','defiance','betrayal'].flatMap(x=>[`memory.${x}`,`child.${x}`]),
            ...['food','rank','care','debt','survive'].flatMap(x=>['warm','wary','hard'].map(t=>`bio.${x}.${t}`)),
            'bio.food.family', 'chronicle.title','chronicle.account'
        ];
        for(const lang of ['fr','en','es','hu']) {
            const dictionary = setup.translations[lang];
            stems.forEach(stem=>assert(typeof dictionary[`npc.lived.${stem}`]==='string',`${lang}: ${stem}`));
            const text = dictionary['npc.lived.help.target.warm'].replace(/\{day\}/g,'5').replace(/\{amount\}/g,'3');
            assert(!/\{(?:day|amount)\}/.test(text));
        }
    });
    test('decisions retain their consequences through save/reload with no duplicated memory tags', () => {
        const { worker,boss,item } = scene();
        const evt = choice(item,'help','help',{amount:4,tokens:4,publicWitnessed:true});
        const snap = JSON.parse(JSON.stringify(State.variables));
        State.variables = snap;
        const w = setup.NPCState.personById(worker.id), b = setup.NPCState.personById(boss.id);
        assert(setup.NPCMemory.score(w)>0 && setup.NPCMemory.score(b)<0);
        const revived = { ...item, actor:b,target:w };
        assert.equal(L.noteChoice(revived,setup.EventLedger.findRecord(evt.id)),0);
        assert.equal(setup.NPCMemory.ensure(w).entries.filter(x=>x.source===`playerDecision:${evt.id}`).length,1);
    });
}
