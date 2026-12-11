export function registerAuditInvestigations195Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld, setAbsoluteMinute } = h;
    const fresh = () => {
        resetExpeditionWorld({ day: 15, hour: 12, locationId: 11, infirmaryStage: 'finished' });
        return setup.NPCState.population();
    };
    const makeCase = (id, templateId, actors = {}, extra = {}) => ({
        id, templateId, week: setup.CouncilHouse.caseWeek(), status: 'open',
        advanced: true, mode: 'field', actors, activated: false,
        actionCount: 0, interviews: {}, sceneChecks: {}, evidence: [], contradictions: [],
        ...extra
    });
    const councilWithCases = cases => {
        const state = setup.CouncilHouse.ensure();
        state.caseBoard.week = setup.CouncilHouse.caseWeek();
        state.caseBoard.cases = cases;
        return state;
    };

    testAt(870, 'audit E7: building a weekly Voilard case does not vanish its uninvestigated victim', () => {
        fresh();
        const actors = setup.CouncilHouse.buildAdvancedCaseActors('voilardHunt', setup.CouncilHouse.caseWeek());
        const victim = setup.CouncilHouse.casePerson(actors.victimId);
        assert(victim && victim.alive);
        assert.equal(Boolean(victim.state && victim.state.investigationMissing), false);
    });
    testAt(871, 'audit E7: opening the Voilard case hides its victim only once', () => {
        fresh();
        const actors = setup.CouncilHouse.buildAdvancedCaseActors('voilardHunt', setup.CouncilHouse.caseWeek());
        const victim = setup.CouncilHouse.casePerson(actors.victimId);
        const record = makeCase('voilard-opened', 'voilardHunt', actors);
        assert(setup.CouncilHouse.activateAdvancedCase(record));
        assert.equal(record.activated, true);
        assert.equal(victim.state.investigationMissing, true);
        assert.equal(victim.state.investigationCaseId, record.id);
        assert(setup.CouncilHouse.activateAdvancedCase(record));
        assert.equal(victim.state.investigationCaseId, record.id);
        assert(setup.CouncilHouse.releaseAdvancedCaseActors(record));
        assert.equal(victim.state.investigationMissing, undefined);
        assert.equal(victim.alive, true);
    });
    testAt(872, 'audit E7: weekly expiration frees disappeared witnesses and station summons', () => {
        fresh();
        const actors = setup.CouncilHouse.buildAdvancedCaseActors('voilardHunt', setup.CouncilHouse.caseWeek());
        const victim = setup.CouncilHouse.casePerson(actors.victimId);
        const record = makeCase('voilard-expired', 'voilardHunt', actors, { activated: true });
        councilWithCases([record]);
        setup.CouncilHouse.activateAdvancedCase(record);
        victim.state.investigationMissing = true;
        victim.state.investigationCaseId = record.id;
        setAbsoluteMinute((setup.CouncilHouse.caseWeek() + 1) * 7 * 1440 + 900);
        setup.CouncilHouse.currentCases();
        assert.equal(victim.state.investigationMissing, undefined);
        assert.equal(victim.alive, true);
        assert(setup.CouncilHouse.ensure().caseBoard.history.some(item => item.id === record.id && item.status === 'expired'));
    });
    testAt(873, 'audit E7: one case cannot release a disappearance belonging to another', () => {
        const people = fresh();
        const victim = people.find(p => p.alive && p.age >= 18);
        const a = makeCase('old', 'voilardHunt', { victimId: victim.id });
        victim.state = victim.state || {};
        victim.state.investigationMissing = true;
        victim.state.investigationCaseId = 'new';
        assert.equal(setup.CouncilHouse.releaseAdvancedCaseActors(a), false);
        assert.equal(victim.state.investigationMissing, true);
    });
    testAt(874, 'audit E8: witness actions are offered for each simultaneously opened field case', () => {
        const people = fresh();
        const person = people.find(p => p.alive && p.age >= 18);
        const templates = ['voilardHunt', 'blackenedKnife'];
        const cases = templates.map((templateId, index) => {
            const definition = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId];
            const witness = definition.witnesses.find(w => w.questions.some(q => !(q.requires || []).length));
            assert(witness, templateId);
            return makeCase(`overlap-${index}`, templateId, { [`${witness.role}Id`]: person.id }, { activated: true });
        });
        councilWithCases(cases);
        const provider = setup.ConversationProviders.list().find(p => p.id === 'council-advanced-investigation');
        assert(provider);
        const actions = provider.actionGroups(person).flatMap(group => group.actions);
        assert(actions.some(action => action.id.startsWith(`councilInvestigation:${cases[0].id}:`)));
        assert(actions.some(action => action.id.startsWith(`councilInvestigation:${cases[1].id}:`)));
        assert(actions.every(action => / — /.test(action.label)));
    });
    testAt(875, 'audit E8: unopened case does not expose its questions in personal conversations', () => {
        const people = fresh();
        const person = people.find(p => p.alive && p.age >= 18);
        const templateId = 'blackenedKnife';
        const witness = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES[templateId].witnesses[0];
        councilWithCases([makeCase('unopened-case', templateId, { [`${witness.role}Id`]: person.id })]);
        const provider = setup.ConversationProviders.list().find(p => p.id === 'council-advanced-investigation');
        assert.equal(provider.actionGroups(person).length, 0);
    });
    testAt(876, 'audit H3: mercy_tax can cast a real courier without requiring a chance coincidence at the gate', () => {
        const people = fresh();
        const story = setup.LivingStories.STORIES.mercy_tax;
        const stage = story.stages.opening;
        assert.equal(JSON.stringify(stage.present), JSON.stringify(['a']));
        const guard = people.find(p => p.alive && p.occupation === 'guard' && p.age >= 18);
        const courier = people.find(p => p.alive && p.occupation === 'courier' && p.age >= 18);
        assert(guard && courier);
        const original = setup.NPC.presentAt;
        try {
            setup.NPC.presentAt = () => [guard];
            const cast = setup.LivingStories.findCast(story, stage, 1, false);
            assert(cast);
            assert.equal(cast.a, guard.id);
            assert.equal(setup.NPCState.personById(cast.b).occupation, 'courier');
            assert.notEqual(cast.b, guard.id);
        } finally { setup.NPC.presentAt = original; }
    });
    testAt(877, 'audit H5: generated worlds always retain real adult story-critical professions', () => {
        fresh();
        const occupations = setup.NPC.createOccupationList(150);
        for (const occupation of ['artist', 'dealer', 'smuggler', 'escort']) {
            assert(occupations.includes(occupation), `Missing authentic ${occupation} in generated adult population`);
        }
        const residents = setup.NPCState.population();
        for (const occupation of ['artist', 'dealer', 'smuggler', 'escort']) {
            assert(residents.some(p => p.occupation === occupation && p.age >= 18 && p.alive), `${occupation} absent in current world`);
        }
    });

    const expedition = (id, crew) => ({
        id, manifestId: 'huntingParty', day: 15, minute: 540,
        estimatedHours: 6, maxCrew: 3, risk: 'high', crewIds: crew.map(p => p.id),
        leaderId: crew[0].id, status: 'scheduled', playerEnrolled: false
    });
    testAt(878, 'audit E11: a crew sailing outside the Bastion vanishes from actual district rosters', () => {
        const people = fresh();
        const crew = people.filter(p => p.alive && p.age >= 18).slice(0, 2);
        const entry = expedition('audit-exp-away', crew);
        setup.ExpeditionYard.markCrewAway(entry);
        for (const person of crew) {
            person.state.currentLocation = 2;
            assert.equal(setup.NPC.isStoryUnavailable(person), true);
            assert(!setup.NPC.presentAt(2, { includePrivate: true }).some(p => p.id === person.id));
        }
        setup.NPC.updateAllLocations();
        assert(crew.every(p => p.state.currentLocation === null && p.state.activity === 'outsideBastion'));
    });
    testAt(879, 'audit E11: returned successful expedition clears absence without harming its crew', () => {
        const people = fresh();
        const crew = people.filter(p => p.alive && p.age >= 18).slice(0, 3);
        const entry = expedition('audit-exp-success', crew);
        setup.ExpeditionYard.markCrewAway(entry);
        const result = setup.ExpeditionYard.releaseCrew(entry, 'success');
        assert.equal(result.length, 0);
        assert(crew.every(p => p.alive && !p.state.expeditionAwayId));
        assert.equal(setup.ExpeditionYard.releaseCrew(entry, 'success').length, 0);
    });
    testAt(880, 'audit E11: lost expedition produces a real death and real missing survivors once', () => {
        const people = fresh();
        const crew = people.filter(p => p.alive && p.age >= 18).slice(0, 3);
        const entry = expedition('audit-exp-disaster', crew);
        setup.ExpeditionYard.markCrewAway(entry);
        const result = setup.ExpeditionYard.releaseCrew(entry, 'disaster');
        assert.equal(result.filter(c => c.type === 'crewDeath').length, 1);
        assert.equal(result.filter(c => c.type === 'crewMissing').length, 2);
        assert.equal(crew.filter(p => p.alive === false).length, 1);
        assert(crew.filter(p => p.alive).every(p => !p.state.expeditionAwayId && p.state.storyUnavailableReason === 'missingExpedition'));
        const again = setup.ExpeditionYard.releaseCrew(entry, 'disaster');
        assert.equal(again.length, result.length);
        assert.equal(crew.filter(p => p.alive === false).length, 1);
    });
    testAt(881, 'audit E11: historical active crews stay outside but old losses cannot kill fresh residents', () => {
        const people = fresh();
        const crew = people.filter(p => p.alive && p.age >= 18).slice(0, 2);
        const entry = { ...expedition('pre-exp-audit', crew), historical: true };
        assert.equal(setup.ExpeditionYard.markCrewAway(entry), 2);
        assert(crew.every(p => p.state.expeditionAwayId === entry.id));
        assert.equal(setup.ExpeditionYard.releaseCrew(entry, 'disaster').length, 0);
        assert(crew.every(p => p.alive && !p.state.expeditionAwayId));
    });
}
