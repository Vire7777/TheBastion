/* v122: Studio NPCs only in the generic Persons roster; collaborations only
 * through conversations with a present, professionally identified artist. */
export function registerArtistStudio122Tests(h) {
    const { testAt, assert, setup, State, reset } = h;
    let serial = 0;
    const test = (label, fn) => testAt(42673 + (++serial), 'v122 studio dialogues: ' + label, fn);
    const start = (day = 20, hour = 12) => {
        reset({day, hour, minute:0, locationId:10, location:'lowerDistrict', money:160,
            inventory:[], housing:'none', employment:'none', bastionStatus:'resident',
            infirmaryAssessmentComplete:true, infirmaryStage:'finished'});
        setup.NPC.ensurePopulation();
        setup.Housing.ensure().assigned = false;
        setup.LowerDistrict.discoverPlace('artStudio');
        State.passage = 'BastionLowerArtStudio';
        setup.WorldState.setLocationId(10);
        setup.NPC.updateAllLocations();
        const artist = setup.ArtStudio.present()[0];
        assert(artist, 'the simulated workshop needs a present artist');
        return artist;
    };
    const groups = person => setup.ConversationProviders.actionGroups(person)
        .flatMap(group => group.actions || []).map(action => action.id);
    const learn = person => setup.NPC.revealPublicOccupation(person);
    test('standalone residents section and its render entrypoint are removed', () => {
        start();
        assert.equal(setup.ArtStudio.renderResidents, undefined);
        assert.equal(setup.ArtCareer.renderPublicBenchAction.toString().includes('renderResidents'), false);
    });
    test('studio workers occur in the ordinary Persons roster at the correct venue', () => {
        const p = start();
        const people = setup.World.presentPeople();
        assert(people.some(person => person.id === p.id));
        assert.equal(p.state.currentVenue, 'artStudio');
        State.passage = 'BastionLowerDistrict';
        assert.equal(setup.World.presentPeople().some(person => person.id === p.id), false);
    });
    test('studio host can be reached through Persons, without a separate venue talk button', () => {
        start();
        const owner = setup.LowerDistrict.revealVenueOwner('artStudio');
        assert(owner && owner.alive);
        assert.equal(owner.state.currentVenue, 'artStudio');
        assert(setup.World.presentPeople().some(p => p.id === owner.id));
        assert(!setup.LowerDistrict.renderVenuePage.toString().includes('if (owner) setup.LowerDistrict.renderVenueTalk'));
        if (owner.occupation === 'artist') {
            assert(setup.NPC.isOccupationKnown(owner));
            assert(groups(owner).includes('art122:collaborate'));
        }
    });
    test('observing an actual studio worker reveals their artist profession and actions', () => {
        const p = start();
        assert.equal(p.occupation, 'artist');
        assert.equal(setup.NPC.isOccupationKnown(p), false);
        assert.equal(setup.ArtStudio.isDialogueArtist(p), true);
        assert.equal(setup.NPC.isOccupationKnown(p), true);
        assert(groups(p).includes('art122:exchange'));
        assert(groups(p).includes('art122:collaborate'));
        assert.equal(setup.ArtStudio.canCollaborate(p.id), false); // trust still required
    });
    test('ordinary work disclosure unlocks this particular artist conversation', () => {
        const p = start();
        learn(p);
        assert(setup.ArtStudio.isDialogueArtist(p));
        assert(groups(p).includes('art122:exchange'));
        assert(groups(p).includes('art122:collaborate'));
        const other = setup.NPC.ensurePopulation().find(person => person.alive && person.occupation !== 'artist');
        assert(other);
        learn(other);
        assert.equal(groups(other).some(id => id.startsWith('art122:')), false);
    });
    test('ideas are a real dialogue action consuming time and cannot repeat same day', () => {
        const p = start();
        learn(p);
        const before = setup.WorldState.absoluteMinute();
        const resolved = setup.ConversationProviders.resolveAction(p, 'art122:exchange');
        assert(resolved.handled && resolved.result.text);
        assert(setup.WorldState.absoluteMinute() >= before + 30);
        assert.equal(setup.ArtStudio.canExchange(p.id), false);
        assert.equal(groups(p).includes('art122:exchange'), false);
    });
    test('collaboration offer requires relationship, tools, actual materials and fees', () => {
        const p = start();
        learn(p);
        const S = setup.ArtStudio, A = setup.ArtCareer;
        // Isolate the old personal-inventory requirement: the actual shared
        // stock is now covered by dedicated 139 tests.
        S.state().sharedStock={};S.state().lastStockDay=A.day();
        assert(groups(p).includes('art122:collaborate'));
        assert(!S.canCollaborate(p.id), 'first require trust');
        assert(S.offerCollaboration(p).text);
        p.playerRelation.familiarity = 12;
        p.playerRelation.trust = 4;
        assert(S.canCollaborate(p.id));
        assert(S.offerCollaboration(p).text);
        A.state().tools = true;
        assert(S.offerCollaboration(p).text);
        setup.Economy.inventory().push(...A.COLLAB_RECIPES.jointAssemblage.parts);
        const startTime = setup.WorldState.absoluteMinute();
        const money = setup.Economy.tokens();
        // The creation roll (v0.3.93) is tested elsewhere: a plain success here.
        const roll = A.craftCheck;
        A.craftCheck = () => ({ outcome: "success", success: true });
        let made;
        try { made = S.offerCollaboration(p); } finally { A.craftCheck = roll; }
        assert.equal(made.artStudioCompletion, true);
        assert.equal(made.text, setup.t('art117.social.collabSuccess', {name:setup.NPC.displayName(p)}));
        assert.equal(setup.Economy.tokens(), money - 2);
        assert(setup.WorldState.absoluteMinute() >= startTime + 240);
        assert(A.state().works.some(w => w.recipe === 'jointAssemblage' && w.partnerId === p.id));
        assert.equal(A.canCraft('jointAssemblage', {partnerId:p.id}), false);
    });
    test('conversation action is unavailable away from workshop, even if known', () => {
        const p = start();
        learn(p);
        State.passage = 'BastionLowerDistrict';
        assert(!setup.ArtStudio.isDialogueArtist(p));
        assert.equal(groups(p).some(id => id.startsWith('art122:')), false);
        assert.equal(setup.ArtStudio.offerCollaboration(p).artStudioCompletion, undefined);
    });
    test('four languages have the new work-dialogue copy', () => {
        start();
        for (const lang of ['fr', 'en', 'es', 'hu']) {
            for (const key of ['social.offer','social.unavailable','social.collabAlready',
                    'social.toolsNeeded','social.partsNeeded','social.feeNeeded','social.storageFull']) {
                assert(setup.translations[lang][`art117.${key}`], `${lang}:${key}`);
            }
        }
    });
}
