/* A witness summoned by the Council can actually be questioned.
 *
 * Before 0.3.92, in about one world out of five, a witness summoned to the
 * Council office left on an expedition he had been enrolled in earlier: the
 * interview window still offered questions, and every question was refused.
 * Partners and creditors chosen as derived witnesses were also not checked
 * for absence (expedition, departure, story unavailability). */
export function registerCouncilWitnessesTests(h) {
    const { testAt, assert, setup, resetExpeditionWorld } = h;

    testAt(3002.01, "council witnesses: a summoned witness is not taken by an expedition leaving during the summons", () => {
        resetExpeditionWorld({ day: 20, hour: 9, minute: 0 });
        const state = setup.ExpeditionYard.ensure();
        setup.ExpeditionYard.ensureCalendar(state);
        const entry = { id: "witness-test-exp", manifestId: "scavenging", day: 20, minute: 600, estimatedHours: 3,
            maxCrew: 6, crewIds: [], status: "scheduled", playerEnrolled: false };
        state.expeditionCalendar.expeditions.push(entry);
        setup.ExpeditionYard.syncCrewForEntry(entry, state);
        const witness = setup.ExpeditionYard.entryPerson(entry.crewIds[0]);
        assert(witness, "the test expedition must have at least one crew member");

        witness.state.investigationSummonedLocationId = setup.CouncilHouse.LOCATION_ID;
        witness.state.investigationSummonedUntil = setup.WorldState.absoluteMinute() + 480;
        setup.ExpeditionYard.syncCrewForEntry(entry, state, { atDeparture: true });
        assert(!entry.crewIds.includes(witness.id), "a summoned witness must be dropped from a crew leaving before the summons ends");

        witness.state.investigationSummonedUntil = setup.WorldState.absoluteMinute() - 1;
        const candidates = setup.ExpeditionYard.selectCrewCandidates(entry, state).map(person => person.id);
        assert(candidates.includes(witness.id), "once the summons has ended, the resident can be recruited again");
    });

    testAt(3002.02, "council witnesses: a derived witness away on an expedition is replaced", () => {
        resetExpeditionWorld({ day: 20, hour: 9, minute: 0 });
        const population = setup.NPC.ensurePopulation();
        const definition = setup.CouncilHouse.ADVANCED_CASE_TEMPLATES.voilardHunt;
        assert(definition && definition.derivedActors && definition.derivedActors.victimPartner,
            "the Voilard hunt keeps a partner-derived witness");
        // Send every adult woman on an expedition except the fallback pool:
        // the victim's partner, if any, must not be chosen while away.
        const actorsBefore = setup.CouncilHouse.buildAdvancedCaseActors("voilardHunt", 3);
        const partner = setup.CouncilHouse.casePerson(actorsBefore.victimPartnerId);
        assert(partner, "the case needs a partner or a fallback witness");
        partner.state.expeditionAwayId = "witness-test-away";
        const actorsAfter = setup.CouncilHouse.buildAdvancedCaseActors("voilardHunt", 3);
        assert(actorsAfter.victimPartnerId && actorsAfter.victimPartnerId !== partner.id,
            "a partner away on an expedition must be replaced by an available fallback witness");
        const replacement = population.find(person => person.id === actorsAfter.victimPartnerId);
        assert(replacement && !setup.NPC.isStoryUnavailable(replacement), "the replacement witness is available");
        delete partner.state.expeditionAwayId;
    });
}
