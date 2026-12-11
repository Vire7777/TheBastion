/* v247 checks real public archive, published hearsay, ordinary conversations,
 * object custody, dossier authenticity and 5% cadence independence. */
export function registerDiscoveryConsolidation247Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let sequence = 6800;
    const test = (name, fn) => testAt(sequence++, `v247 consolidation: ${name}`, fn);
    const reset = (day = 10, locationId = 10) => {
        resetExpeditionWorld({ day, hour: 10, minute: 0, locationId,
            bastionMapSeen: true, rngState: { version: 1, seed: 'consolidation247', counters: {}, persistent: {} } });
        State.passage = setup.World.locations[locationId].passage;
        setup.WorldState.setLocationId(locationId);
        return setup.NPC.ensurePopulation();
    };
    const force = (value, fn) => {
        const previous = setup.RNG.unitFrom;
        setup.RNG.unitFrom = () => value;
        try { return fn(); } finally { setup.RNG.unitFrom = previous; }
    };
    function createToy(day = 6) {
        const people = reset(day, 8);
        const children = people.filter(p => p && p.age >= 6 && p.age <= 12 && p.sex === 'female');
        let pair = null;
        for (const child of children) {
            const link = (child.socialLinks || []).find(l => (l.roles || []).includes('child')
                && setup.NPCState.personById(l.targetId)?.sex === 'female');
            if (link) { pair = { child, mother: setup.NPCState.personById(link.targetId) }; break; }
        }
        assert(pair, 'the generated world must have an actual mother and daughter');
        setup.NPCEconomy.profile(pair.mother).wallet = 35;
        const item = setup.StoryObjects.createLoss(pair.child.id, pair.mother.id, day);
        assert(item);
        return { ...pair, item };
    }
    test('the 5% rate remains fixed and completed non-travel sources are eligible', () => {
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE, 5);
        for (const source of ['travel','work','sleep','meal','conversation','investigation','sexWork','time'])
            assert.equal(setup.ContextEvents.isOpenOpportunity({source,completed:true}),true,source);
        assert.equal(setup.ContextEvents.isOpenOpportunity({source:'work',suppressEvents:true}),false);
        assert(String(setup.ContextEvents.scheduleCheck).includes('actionKey'));
    });
    test('a resolved forge service may use generic public definitions without triggering training-only events', () => {
        reset(10,8);
        const context={source:'workshopService',completed:true,elapsedMinutes:180,
            locationId:8,passage:'BastionWorkshopsForge'};
        const generic={trigger:{sources:['travel','wait','ambient','smallAction']}};
        const trainingOnly={trigger:{sources:['training']}};
        assert(setup.ContextEvents.matchesTrigger(generic,context));
        assert(!setup.ContextEvents.matchesTrigger(trainingOnly,context));
        assert(!setup.ContextEvents.matchesTrigger(generic,{
            ...context,completed:false,elapsedMinutes:0}));
    });
    test('autonomous actions moved into archived records are eligible for a public echo', () => {
        const adults = reset().filter(p => setup.NPCLife.adult(p));
        const [a,b] = adults;
        for (const person of [a,b]) { person.state.currentLocation = 10; person.alive = true; }
        const record = setup.EventLedger.emit({ id:'archived247:quarrel',source:'npcAutonomy',type:'quarrel',
            family:'residentRelations',actorIds:[a.id,b.id],witnessIds:[a.id,b.id],locationId:10,
            truth:{actorId:a.id,targetId:b.id} });
        const ledger = setup.EventLedger.ensure();
        assert(setup.EventLedger.archiveRecord(ledger,record));
        ledger.records = ledger.records.filter(entry => entry.id !== record.id);
        assert(setup.PublicSocial.candidates({locationId:10}).some(item => item.id === record.id));
        assert(!setup.EventLedger.knows(record.id,'player'));
    });
    test('unpublished rumours and confidential losses cannot be learned by ordinary talk', () => {
        const people = reset().filter(p => setup.NPCLife.adult(p));
        const resident = people[0];
        setup.NPC.beginConversation(resident);
        assert.equal(setup.NPCStoryBridge.gossip(resident,10),null);
        const old = {text:'Parler du Bastion',_ordinaryTopic247:'bastion'};
        const result = setup.NPCStoryBridge.decorate(resident,old,{playerLocation:10});
        assert(result && result.text && (!result._npcStoryBridge247 ||
            result._npcStoryBridge247.kind === 'ordinary'),
            "a neutral temperament reply may be tracked, but no unpublished event may leak");
        assert.equal(setup.NPCStoryBridge.gossip(resident, 10), null);
    });
    test('a published local rumour can emerge in bastion talk but is taught only when drawn', () => {
        const resident = reset().find(p => setup.NPCLife.adult(p));
        setup.NPC.beginConversation(resident);
        const rumour = setup.Rumours.publishFact({id:'social247:one',source:'residentAccount',
            key:'story243.plush.rumourVague',importance:9,originLocation:10,locations:[10],
            gazetteVisibility:0,scope:'local',recordPublication:false});
        const old = {text:'La vie continue',_ordinaryTopic247:'bastion'};
        const result = force(0,()=>setup.NPCStoryBridge.decorate(resident,old,{playerLocation:10}));
        assert(result && result._npcStoryBridge247?.factId === rumour.id);
        assert.equal(setup.Rumours.knowledge(rumour.id),null);
        assert.equal(setup.NPCStoryBridge.observeDisplayed(result,'not rendered'),false);
        assert.equal(setup.NPCStoryBridge.observeDisplayed(result,result.text),true);
        assert(setup.Rumours.knowledge(rumour.id));
        assert.equal(setup.NPCStoryBridge.observeDisplayed(result,result.text),false);
    });
    test('the mother can mention the lost plush without granting knowledge before speech', () => {
        const {mother,item} = createToy();
        setup.NPC.beginConversation(mother);
        const old = {text:'Comment allez-vous ?',_ordinaryTopic247:'wellbeing'};
        const result = force(0,()=>setup.NPCStoryBridge.decorate(mother,old,{playerLocation:8}));
        assert(result && result._npcStoryBridge247?.stage === 'search');
        assert(!setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
        assert.equal(setup.NPCStoryBridge.observeDisplayed(result,'not rendered'),false);
        assert(!setup.StoryObjects.knows('loss'));
        assert.equal(setup.NPCStoryBridge.observeDisplayed(result,result.text),true);
        assert(setup.StoryObjects.knows('loss'));
        assert(setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
    });
    test('the Gazette advert requires a real loss and is removed from later printings on return', () => {
        const {mother,item} = createToy();
        assert.equal(setup.Rumours.activePublishedFacts().some(f => f.source === 'lostPropertyAd'),false);
        setup.WorldState.setDay(12);
        force(0,()=>setup.StoryObjects.onDay());
        assert(item.gazetteRequested);
        const advert=setup.Rumours.activePublishedFacts().find(f=>f.id===`plush-ad:${item.id}`);
        assert(advert && advert.gazetteKey === 'story247.plush.ad');
        assert(!setup.Rumours.knowledge(advert.id));
        assert(!setup.t(advert.key,advert.values).toLowerCase().includes('jeton'));
        assert(!setup.t(advert.key,advert.values).toLowerCase().includes('token'));
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        assert(setup.StoryObjects.playerHas(item));
        assert(setup.StoryObjects.returnTo(mother));
        assert(!setup.Rumours.activePublishedFacts().some(f=>f.id===advert.id));
    });
    test('storage round trip does not create a phantom story object', () => {
        const {item} = createToy();
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        const token = setup.StoryObjects.token(item.id);
        const originalOpen = setup.Housing.openStorage, originalRoom = setup.Housing.storageHasRoom;
        try {
            setup.Housing.openStorage=()=>true; setup.Housing.storageHasRoom=()=>true;
            const index=setup.Economy.inventory().indexOf(token);
            assert(index>=0);
            assert(setup.Housing.moveInventoryItem(index,'stored'));
            assert.equal(item.holder.type,'storage');
            assert(!setup.Economy.inventory().includes(token));
            assert(setup.Housing.retrieveStoredItem(0,'stored'));
            assert.equal(item.holder.type,'player');
            assert.equal(setup.Economy.inventory().filter(x=>x===token).length,1);
            assert(!setup.Housing.retrieveStoredItem(0,'stored'));
        } finally { setup.Housing.openStorage=originalOpen; setup.Housing.storageHasRoom=originalRoom; }
    });
    test('notebook claims without loans are recorded only as extortion demands, with no money movement', () => {
        const people = reset().filter(p => setup.NPCLife.adult(p));
        const [a,b,c,v] = people;
        const old=setup.NPCEconomy.profile(v).wallet;
        const note = setup.DebtNotebook.seed([a,b,c]);
        assert(note && note.contents.claims.length >= 1 && note.contents.claims.length <= 4);
        assert(note.contents.claims.every(claim=>claim.claimKind==='gangDemand'));
        assert(note.contents.claims.every(claim=>setup.EventLedger.findRecord(claim.sourceEventId)?.type==='extortionDemandRecorded'));
        assert.equal(setup.NPCEconomy.profile(v).wallet,old);
        assert.equal(setup.NPCLife.getStatus(v,'indebted'),null);
    });
    test('all four languages contain the ordinary story dialogue and newspaper advert', () => {
        const base=setup.translations.fr;
        const keys=Object.keys(base).filter(key=>key.startsWith('story247.plush.')||key==='story247.bastion.gossip');
        assert(keys.length>=6);
        const p=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m=>m[1]).sort().join(',');
        for(const lang of ['fr','en','es','hu'])for(const key of keys){
            assert.equal(typeof setup.translations[lang][key],'string',`${lang}/${key}`);
            assert.equal(p(setup.translations[lang][key]),p(base[key]),`${lang}/${key}`);
        }
    });
}
