export function registerAuditNarrative194Tests(h) {
    const { testAt, assert, setup, State, reset, resetExpeditionWorld, setAbsoluteMinute } = h;
    const LSA = setup.LongStoryArcs;
    const SA = setup.StoryArcs;
    const US = setup.UpperStories;
    const L = setup.LivingStories;
    const fresh = () => {
        resetExpeditionWorld({ day: 12, hour: 12, locationId: 10, infirmaryStage: 'finished' });
        return setup.NPCState.population();
    };

    testAt(856, 'audit H1: long arc picks reserve active actor and preserve occupation', () => {
        const people = fresh();
        const vendor = people.find(p => p.alive && !p.isMinor && p.occupation === 'vendor');
        assert(vendor);
        setup.ContextEvents.startThread('casting-contract', { ownerId: vendor.id });
        const candidates = people.filter(p => p.alive && !p.isMinor && p.occupation === 'vendor' && p.id !== vendor.id);
        const pick = LSA.pick(4, ['vendor']);
        assert.equal(pick ? pick.occupation : null, candidates.length ? 'vendor' : null);
        if (pick) assert.notEqual(pick.id, vendor.id);
        assert(LSA.reservedActorIds().has(vendor.id));
        setup.ContextEvents.closeThread('casting-contract', 'done');
        assert(!LSA.reservedActorIds().has(vendor.id));
    });

    testAt(857, 'audit H1/H8: unavailable occupation does not cast an unrelated bystander', () => {
        fresh();
        assert.equal(LSA.pick(10, ['landlord', 'trader', 'metalworker']), null);
    });

    testAt(858, 'audit H1: casting uses a seeded random draw rather than first array item', () => {
        const people = fresh();
        const eligible = LSA.people(10).filter(p => !LSA.reservedActorIds().has(p.id)
            && !setup.NPC.isStoryUnavailable(p));
        assert(eligible.length > 2);
        const present = new Set(setup.NPC.presentAt(10).map(p=>p.id));
        const onScene = eligible.filter(p=>present.has(p.id));
        const actualCandidates=onScene.length?onScene:eligible;
        const original = setup.RNG.int;
        try {
            setup.RNG.int = (min, max, channel) => /story-cast/.test(channel) ? max : original(min, max, channel);
            const picked = LSA.pick(10, null);
            assert.equal(picked.id, actualCandidates[actualCandidates.length - 1].id);
        } finally { setup.RNG.int = original; }
    });

    testAt(859, 'audit H1: upper district casting excludes active long-story roles', () => {
        const people = fresh();
        const eligible = people.filter(p => p && p.alive && !p.isMinor && Number(p.age) >= 18);
        const first = eligible[0]; assert(first);
        setup.ContextEvents.startThread('story-upper-casting', { hostId: first.id });
        const selected = US.pick(13, [], p => p.id === first.id);
        assert.equal(selected, null);
    });

    testAt(860, 'audit H2: a departing dying patient becomes unavailable in the NPC simulation', () => {
        const people = fresh();
        const patient = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const family = people.find(p => p !== patient && p.alive && p.age >= 18);
        assert(patient && family);
        const thread = LSA.startDyingThread(patient, family, 'legal');
        assert(thread);
        assert.equal(patient.state.departedFromBastion, true);
        assert.equal(setup.NPC.isStoryUnavailable(patient), true);
        assert.equal(patient.alive, true);
    });

    testAt(861, 'audit H2: reported body marks the same departed NPC dead exactly once', () => {
        const people = fresh();
        const patient = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const family = people.find(p => p !== patient && p.alive && p.age >= 18);
        const originalOpen = setup.ContextEvents.openScene;
        try {
            const thread = setup.ContextEvents.startThread('dyingLeave', {
                patientId: patient.id, familyId: family.id, outcome: 'possessions', eligibleDay: 12
            });
            setup.ContextEvents.openScene = () => null;
            LSA.openDyingAfter({ actorIds: [] });
            assert.equal(patient.alive, false);
            assert.equal(patient.death.cause, 'outsideBastion');
            assert.equal(setup.NPCState.markDead(patient, 'outsideBastion'), false);
            assert.equal(thread.status, 'active'); // Resolution happens only after player chooses.
        } finally { setup.ContextEvents.openScene = originalOpen; }
    });

    testAt(862, 'audit H2: clothes without body and written message never assert an unproved death', () => {
        for (const outcome of ['clothes', 'message']) {
            const people = fresh();
            const patient = people.find(p => p.alive && !p.isMinor && p.age >= 18);
            const family = people.find(p => p !== patient && p.alive && p.age >= 18);
            setup.ContextEvents.startThread('dyingLeave', { patientId: patient.id, familyId: family.id, outcome });
            const originalOpen = setup.ContextEvents.openScene;
            try { setup.ContextEvents.openScene = () => null; LSA.openDyingAfter({ actorIds: [] }); }
            finally { setup.ContextEvents.openScene = originalOpen; }
            assert.equal(patient.alive, true, outcome);
        }
    });

    testAt(863, 'audit H4: overdue living story remains active for hundreds of days', () => {
        const people = fresh();
        const actor = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const story = Object.values(L.STORIES)[0];
        const thread = setup.ContextEvents.startThread(`living:${story.id}`, {
            livingVersion: L.VERSION, storyId: story.id, status: 'active',
            cast: { a: actor.id }, stage: 'opening', readyMinute: L.now() - 350 * 1440,
            openInstance: null
        });
        L.reconcile();
        assert.equal(thread.status, 'active');
        assert(L.active().includes(thread));
        assert.equal(thread.outcome, undefined);
    });

    testAt(864, 'audit H4: visible scene stays locked and legacy timeout is reversible', () => {
        const people = fresh();
        const actor = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const story = Object.values(L.STORIES)[0];
        const thread = setup.ContextEvents.startThread(`living:${story.id}`, {
            livingVersion: L.VERSION, storyId: story.id, status: 'expired',
            outcome: 'missed_encounter', closedAt: { day: 10 },
            cast: { a: actor.id }, stage: 'opening', readyMinute: L.now() - 40 * 1440,
            openInstance: 'currently-shown'
        });
        setup.ContextEvents.ensure().activeEvent = { instanceId: 'currently-shown' };
        L.reconcile();
        assert.equal(thread.status, 'active');
        assert.equal(thread.outcome, null);
        assert.equal(thread.closedAt, undefined);
        assert.equal(thread.openInstance, 'currently-shown');
    });

    testAt(865, 'audit H6: a deceased debtor can never return to repay a small loan', () => {
        const people = fresh();
        const borrower = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const thread = setup.ContextEvents.startThread('smallDebt', {
            borrowerId: borrower.id, branch: 'repay', resolved: false, eligibleDay: 1
        });
        setup.NPCState.markDead(borrower, 'incident');
        const def = setup.ContextEvents.definition('arc_small_debt_repay');
        assert.equal(def.isEligible(), false);
        assert.equal(thread.status, 'closed');
        assert.equal(thread.outcome, 'actor_unavailable');
    });

    testAt(866, 'audit H7: locker 47 owner is fixed and distinct from the thief', () => {
        const people = fresh();
        const thief = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const owner = people.find(p => p !== thief && p.alive && !p.isMinor && p.age >= 18);
        const thread = SA.startLocker47(thief, true, owner.id);
        assert.equal(thread.thiefId, thief.id);
        assert.equal(thread.ownerId, owner.id);
        assert.notEqual(thread.ownerId, thread.thiefId);
        assert(SA.liveActor(owner.id));
        assert(SA.liveActor(thief.id));
    });

    testAt(867, 'audit H6: deceased long-arc actors close the narrative thread', () => {
        const people = fresh();
        const family = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const thread = setup.ContextEvents.startThread('condemnedHousing', {
            ownerId: family.id, residentId: family.id, startedDay: 1, eligibleDay: 1
        });
        setup.NPCState.markDead(family, 'illness');
        assert.equal(LSA.after(thread), false);
        assert.equal(thread.status, 'closed');
        assert.equal(thread.outcome, 'actor_unavailable');
    });
    testAt(868, 'audit H7: the follow-up selects the original owner rather than a random bystander', () => {
        const people = fresh();
        const thief = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const owner = people.find(p => p !== thief && p.alive && !p.isMinor && p.age >= 18);
        const thread = SA.startLocker47(thief, false, owner.id);
        const definition = setup.ContextEvents.definition('arc_locker47_owner');
        const instance = definition.createInstance();
        assert.equal(instance.actorIds.length, 1);
        assert.equal(instance.actorIds[0], owner.id);
        assert.notEqual(thread.thiefId, instance.actorIds[0]);
    });

    testAt(869, 'audit H7: a dead locker owner closes only the owner branch, not the market', () => {
        const people = fresh();
        const thief = people.find(p => p.alive && !p.isMinor && p.age >= 18);
        const owner = people.find(p => p !== thief && p.alive && !p.isMinor && p.age >= 18);
        const thread = SA.startLocker47(thief, false, owner.id);
        setup.NPCState.markDead(owner, 'unrelated');
        assert.equal(SA.lockerOwnerAvailable(thread), false);
        assert.equal(thread.ownerDone, true);
        assert.equal(thread.ownerOutcome, 'actor_unavailable');
        assert.equal(thread.status, 'active');
        thread.marketDone = true;
        SA.closeWhenLockerDone(thread);
        assert.equal(thread.status, 'closed');
    });

}
