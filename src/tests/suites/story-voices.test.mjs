/* v239 verification in the Node DOM fixture. Not a browser survival playthrough. */
export function registerStoryVoices239Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let order = 4890;
    const test = (name, fn) => testAt(order++, `v239 story voices: ${name}`, fn);
    function make(id, age = 33) {
        return { id, firstName: id, lastName: 'Resident', age, isMinor: age < 18,
            alive: true, occupation: 'myceliumWorker', workLocation: 6, homeLocation: 10,
            householdId: `house-${id}`, shift: [420, 960], sex: 'female',
            appearance: { height: 'average', bodyMass: 'average', hairColor: 'brown',
                hairLength: 'short', distinguishingFeature: 'none' },
            personality: { empathy: 55, honesty: 55, ambition: 50, courage: 50, aggression: 30,
                jealousy: 40, discipline: 60, sociability: 52, suspicion: 42 },
            state: { currentLocation: 6, activity: 'working' }, socialLinks: [],
            playerRelation: {}, knowledge: { nameLevel: 0, occupationLevel: 0 }
        };
    }
    function scene() {
        resetExpeditionWorld({ day: 2, hour: 10, minute: 0, locationId: 6, bastionMapSeen: true,
            rngState: { version: 1, seed: 'v239-test', counters: {}, persistent: {} } });
        const people = State.variables.npcPopulation;
        people.splice(0, people.length, make('ada'), make('boris'), make('child', 13));
        const [a,b,child] = people;
        a.socialLinks.push({targetId: b.id, roles: ['coworker'], trust: 50, affinity: 25, resentment: 0, fear: 0 });
        b.socialLinks.push({targetId: a.id, roles: ['coworker'], trust: 50, affinity: 25, resentment: 0, fear: 0 });
        const first = setup.EventLedger.emit({id:'239:first',source:'npcAutonomy',type:'rationTheft',
            actorIds:[a.id,b.id], witnessIds:[a.id,b.id],locationId:6, knownTo:[],
            truth:{actorId:a.id,targetId:b.id}});
        setup.WorldState.setClock(12,10,0);
        const second = setup.EventLedger.emit({id:'239:second',source:'npcAutonomy',type:'theftConfrontation',
            actorIds:[b.id,a.id], witnessIds:[a.id,b.id],locationId:6, knownTo:[],
            truth:{actorId:b.id,targetId:a.id,reasonEventId:first.id,reasonDay:2}});
        setup.WorldState.setClock(17,10,0);
        return {a,b,child,first,second};
    }
    function force(fn) {
        const old = setup.RNG.unitFrom;
        setup.RNG.unitFrom = () => 0;
        try { return fn(); } finally { setup.RNG.unitFrom = old; }
    }
    test('all four languages have dated gossip, voluntary disclosure and journal copy', () => {
        for (const lang of ['fr','en','es','hu']) {
            for (const name of ['spontaneous.lead','spontaneous.date','spontaneous.chain3','rumour.cause',
                'chronicle.title','chronicle.link','chronicle.chain']) {
                assert(typeof setup.translations[lang][`npc.voices.${name}`] === 'string', `${lang} ${name}`);
            }
        }
    });
    test('a causal continuation leaves a local public rumour even when the publication roll rejects ordinary gossip', () => {
        const {a,b,second} = scene();
        const old = setup.NPCAutonomy.random;
        setup.NPCAutonomy.random = () => 1;
        try {
            assert(setup.NPCAutonomy.publish({kind:second.type,actor:b,target:a,reasonDay:2},second,12));
            const publicFact = setup.Rumours.activePublishedFacts().find(f => f.id === `social:${second.id}`);
            assert(publicFact);
            assert.equal(publicFact.originLocation,6);
            assert.equal(publicFact.values.reasonDay,2);
            assert.equal(setup.Rumours.knowledge(publicFact.id),null);
            assert(!setup.EventLedger.knows(second.id,'player'));
            assert(setup.ResidentEchoes.local(6).some(f => f.id === publicFact.id));
            assert(setup.NPCStoryVoices.rumourSupplement(publicFact).includes('2'));
        } finally { setup.NPCAutonomy.random=old; }
    });
    test('previewing a volunteered memory leaks neither testimony nor a private name; display commits exactly once', () => {
        const {a,b,first,second} = scene();
        assert.equal(setup.NPCContinuity.memory(a).id,second.id);
        setup.NPC.beginConversation(a);
        const proposal = force(() => setup.NPCStoryVoices.decorate(a, {text:'Bonjour.'},{continuing:false}));
        assert(proposal && proposal._npcStoryVoice && proposal.text.includes('Bonjour.'));
        assert(!setup.EventLedger.knows(second.id,'player'));
        assert(!setup.EventLedger.knows(first.id,'player'));
        assert.equal(setup.Chronicle.entries().length,0);
        assert.equal(setup.NPCStoryVoices.observeDisplayed(proposal,'mismatch'),false);
        assert(!setup.EventLedger.knows(second.id,'player'));
        assert(setup.NPCStoryVoices.observeDisplayed(proposal,proposal.text));
        assert.equal(setup.EventLedger.findRecord(second.id).perceptions.player.firsthand,true);
        assert.equal(setup.EventLedger.findRecord(second.id).perceptions.player.sourceId,a.id);
        assert(!setup.EventLedger.knows(first.id,'player'),'root truth must stay hidden after a dated oral recollection');
        assert.equal(setup.NPCStoryVoices.observeDisplayed(proposal,proposal.text),false);
        assert.equal(setup.NPCStoryVoices.state().count,1);
        const notes = setup.Chronicle.entries().filter(e => e.family === 'residentRelations');
        assert.equal(notes.length,1);
        assert(notes[0].text.includes('2') && notes[0].text.includes('12'));
        const saved = JSON.parse(JSON.stringify(State.variables));
        State.variables=saved;
        assert.equal(setup.NPCStoryVoices.state().count,1);
        assert(setup.EventLedger.knows(second.id,'player'));
        assert.equal(setup.NPCStoryVoices.select(a),null,'one voluntary disclosure per speaker per day');
    });
    test('three real dated stages can be linked by their participant, but not by an unrelated bystander', () => {
        const {a,b,child,second} = scene();
        const third = setup.EventLedger.emit({ id:'239:third', source:'npcAutonomy',
            type:'theftRift', actorIds:[a.id,b.id], knownTo:[], locationId:6,
            truth:{actorId:a.id,targetId:b.id,reasonEventId:second.id,reasonDay:12}});
        setup.WorldState.setClock(22,10,0);
        assert.equal(setup.NPCStoryVoices.chain(third,a.id).length,3);
        assert.equal(setup.NPCStoryVoices.chain(third,child.id).length,0);
        assert.equal(setup.NPCContinuity.memory(a).id,third.id);
        setup.NPC.beginConversation(a);
        const answer=force(()=>setup.NPCStoryVoices.decorate(a,{text:'...'}, {continuing:false}));
        assert(answer && answer._npcStoryVoice && answer.text.length>45);
        assert.deepEqual(Array.from(setup.NPCStoryVoices.chain(third,a.id),record=>Number(record.day)),[2,12,17]);
        assert(!/\b(?:le jour|on day|el día)\s+\d+/iu.test(answer.text));
        assert(!setup.EventLedger.knows(third.id,'player'));
        assert(setup.NPCStoryVoices.observeDisplayed(answer,answer.text));
        assert(setup.Chronicle.entries().some(e=>e.textKey==='npc.voices.chronicle.chain'));
    });
    test('the actual conversation renderer observes a volunteered testimony only after inserting its text', () => {
        const {a,second} = scene();
        // Rendering invokes other providers too; keep the 130-resident roster
        // that their production registries expect, unlike a minimal ledger test.
        while (State.variables.npcPopulation.length < 130) {
            State.variables.npcPopulation.push(make(`background-${State.variables.npcPopulation.length}`));
        }
        const originalVisible = setup.GameModal.conversationPersonVisible;
        const originalAvail = setup.NPC.conversationAvailability;
        const originalActions = setup.GameModal.renderConversationActions;
        try {
            setup.GameModal.conversationPersonVisible = () => true;
            setup.NPC.conversationAvailability = () => ({available:true});
            setup.GameModal.renderConversationActions = () => {};
            setup.NPC.beginConversation(a);
            const content = h.context.document.createElement('div');
            force(() => setup.GameModal.renderConversationContent(content,a,{text:'A quiet greeting.'},false,6,()=>{}));
            const lines = content.children.filter(node => node.className === 'conversation-opening');
            assert.equal(lines.length,1);
            assert(lines[0].textContent.includes('A quiet greeting.'));
            assert(lines[0].textContent.length > 90);
            assert(setup.EventLedger.knows(second.id,'player'));
            assert(setup.EventLedger.findRecord(second.id).perceptions.player.firsthand);
        } finally {
            setup.GameModal.conversationPersonVisible = originalVisible;
            setup.NPC.conversationAvailability = originalAvail;
            setup.GameModal.renderConversationActions = originalActions;
        }
    });
    test('minors, private intimate encounters and hidden threats cannot speak through this adult-memory layer', () => {
        const {a,b,child} = scene();
        assert.equal(setup.NPCStoryVoices.select(child),null);
        const privateEvent = setup.EventLedger.emit({id:'239:private',source:'npcAutonomy',type:'privateVisit',
            actorIds:[a.id,b.id],truth:{actorId:a.id,targetId:b.id}});
        assert.equal(setup.NPCStoryVoices.valid(a,privateEvent),false);
        const secret = setup.EventLedger.emit({id:'239:secret',source:'npcAutonomy',type:'secretThreat',
            actorIds:[a.id,b.id],truth:{actorId:a.id,targetId:b.id}});
        assert.equal(setup.NPCStoryVoices.valid(a,secret),false);
        assert.equal(setup.NPCStoryVoices.rumourSupplement({source:'npcAutonomy',key:'npc.autonomy.rumour.secretThreat',values:{claimKind:'secretThreat',reasonDay:2}}),'');
    });
    test('interactive questioning also writes a dated hearsay note without revealing hidden origins', () => {
        const {a,first,second} = scene();
        const answer = setup.NPCContinuity.ask(a,second.id);
        assert(answer.text && !answer.text.includes('{originDay}'));
        assert(!setup.EventLedger.knows(second.id,'player'));
        setup.ConversationProviders.observeRendered(a,answer,answer.text);
        assert(setup.EventLedger.knows(second.id,'player'));
        assert(!setup.EventLedger.knows(first.id,'player'));
        assert.equal(setup.Chronicle.entries().filter(e=>e.family==='residentRelations').length,1);
        setup.NPCContinuity.ask(a,second.id);
        assert.equal(setup.Chronicle.entries().filter(e=>e.family==='residentRelations').length,1);
    });
    test('a later district rumour stays tentative after a date is attached and no rumour is auto-known', () => {
        const {a,b,second} = scene();
        setup.NPCAutonomy.publish({kind:second.type,actor:b,target:a,reasonDay:2},second,12);
        const fact = setup.Rumours.activePublishedFacts().find(f=>f.id===`social:${second.id}`);
        const original=setup.Rumours.knowledge(fact.id);
        assert.equal(original,null);
        const note=setup.NPCStoryVoices.rumourSupplement(fact);
        assert(note.length>10 && /\b2\b/.test(note));
        assert.equal(setup.Rumours.knowledge(fact.id),null);
        assert(!setup.EventLedger.knows(second.id,'player'));
        setup.Rumours.recordKnowledge(fact,'street','street');
        assert.equal(setup.EventLedger.findRecord(second.id).perceptions.player.firsthand,false);
    });
}
