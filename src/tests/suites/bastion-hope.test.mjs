export function registerBastionHopeTests(h) {
    const { testAt, assert, setup, reset } = h;

    testAt(152.1, "Bastion hope is a hidden global service with bounded history and long-story compatibility", () => {
        reset({ npcPopulation: [] });
        assert.equal(setup.BastionHope.VERSION, 1);
        assert.equal(setup.BastionHope.current(), 0);
        setup.BastionHope.change(-6, "test:loss");
        assert.equal(setup.ContextEvents.fact("bastionHope"), -6);
        setup.LongStoryArcs.changeHope(2, "test:story");
        assert.equal(setup.BastionHope.current(), -4);
        const history = setup.BastionHope.history();
        assert.equal(history.length, 2);
        assert.equal(history[1].reason, "test:story");
    });

    testAt(152.2, "sustained economic hardship changes hope only after two days and recovery can restore it", () => {
        reset({ npcPopulation: [] });
        const meta = setup.BastionHope.ensureMeta();
        meta.economy = { acceptedBand: "calm", candidateBand: "calm", candidateDays: 2, lastDay: 1 };
        setup.ContextEvents.setFact("bastionHopeSystem", meta);
        const economic = setup.EconomicPressure.ensure();
        const crisis = { food: "crisis", water: "crisis", medicine: "shortage", materials: "normal", tools: "normal", drugs: "normal", social: "normal" };
        const calm = { food: "normal", water: "normal", medicine: "normal", materials: "normal", tools: "normal", drugs: "normal", social: "normal" };
        const scores = { food: 3, water: 3, medicine: 2, materials: 0, tools: 0, drugs: 0, social: 0 };

        setup.WorldState.setClock(2, 8, 0);
        economic.daily = { day: 2, sectors: crisis, scores };
        setup.BastionHope.syncEconomy();
        assert.equal(setup.BastionHope.current(), 0, "one bad day must not move collective hope");
        setup.WorldState.setClock(3, 8, 0);
        economic.daily = { day: 3, sectors: crisis, scores };
        setup.BastionHope.syncEconomy();
        assert.equal(setup.BastionHope.current(), -3, "a sustained multi-sector crisis should lower hope");

        setup.WorldState.setClock(4, 8, 0);
        economic.daily = { day: 4, sectors: calm, scores: Object.fromEntries(Object.keys(scores).map(key => [key, 0])) };
        setup.BastionHope.syncEconomy();
        assert.equal(setup.BastionHope.current(), -3);
        setup.WorldState.setClock(5, 8, 0);
        economic.daily = { day: 5, sectors: calm, scores: Object.fromEntries(Object.keys(scores).map(key => [key, 0])) };
        setup.BastionHope.syncEconomy();
        assert.equal(setup.BastionHope.current(), 0, "sustained recovery should repair the economy-driven morale loss");
    });

    testAt(152.3, "Burner thresholds, tributes, distributions and a scheduled assault feed collective hope once", () => {
        reset({ day: 8, hour: 9, minute: 0, npcPopulation: [] });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.burners.initialized = true;
        state.burners.tension = 40;
        state.burners.attackScheduledAbsolute = null;
        state.burners.attackTriggered = false;
        setup.ExpeditionYard.changeBurnerTension(36, "test:hostile");
        assert.equal(setup.BastionHope.current(), -4, "crossing from stable to hostile should matter");
        setup.ExpeditionYard.changeBurnerTension(15, "test:critical");
        assert.equal(setup.BastionHope.current(), -11, "critical tension plus the newly scheduled assault should sharply depress hope");

        const before = setup.BastionHope.current();
        setup.BastionHope.recordBurnerAttackScheduled(state.burners.attackScheduledAbsolute, "duplicate");
        assert.equal(setup.BastionHope.current(), before, "the same scheduled assault must not count twice");

        setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: "hope-tribute", day: 8, kind: "tribute", severity: 4, demand: {} });
        assert.equal(setup.BastionHope.current(), before - 2);
        setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: "hope-gift", day: 8, kind: "distribution", severity: 3, gift: {} });
        assert.equal(setup.BastionHope.current(), before, "a major distribution can offset the morale cost of a harsh tribute");
    });

    testAt(152.4, "real expedition reports move hope according to outcome and risk without double counting", () => {
        reset({ npcPopulation: [] });
        const entry = { id: "hope-hard-expedition", manifestId: "rondeHarvest", risk: "high" };
        const disaster = setup.ExpeditionYard.pushReport(entry, { outcome: "disaster", returnAbsolute: 100, playerParticipated: false, crewIds: [] });
        assert(disaster);
        assert.equal(setup.BastionHope.current(), -3);
        setup.BastionHope.recordExpedition(disaster, entry);
        assert.equal(setup.BastionHope.current(), -3, "the same report must not affect hope twice");

        const successEntry = { id: "hope-hard-success", manifestId: "rondeHarvest", risk: "high" };
        setup.ExpeditionYard.pushReport(successEntry, { outcome: "exceptional", returnAbsolute: 200, playerParticipated: true, crewIds: [] });
        assert.equal(setup.BastionHope.current(), -1, "an exceptional high-risk return should visibly restore collective confidence");
    });
    testAt(152.5, "ordinary systemic events can now push hope far enough for RumourSystem to change collective tone", () => {
        reset({ day: 8, hour: 9, minute: 0, npcPopulation: [] });
        const state = setup.ExpeditionYard.ensure({ skipRelics: true });
        state.burners.initialized = true;
        state.burners.tension = 40;
        state.burners.attackScheduledAbsolute = null;
        state.burners.attackTriggered = false;
        setup.ExpeditionYard.changeBurnerTension(51, "test:critical-world");
        setup.ExpeditionYard.recordBurnerEconomicEvent(state, { id: "hope-threshold-tribute", day: 8, kind: "tribute", severity: 4, demand: {} });
        const entry = { id: "hope-threshold-expedition", manifestId: "rondeHarvest", risk: "high" };
        setup.ExpeditionYard.pushReport(entry, { outcome: "disaster", returnAbsolute: 100, playerParticipated: false, crewIds: [] });
        assert(setup.BastionHope.current() <= -15, `systemic world events should reach the low-hope band, got ${setup.BastionHope.current()}`);
        const candidates = setup.Rumours.hopeCandidates();
        assert(candidates.length === 1 && candidates[0].valence < 0, "low collective hope must now surface through central rumours");
    });

}
