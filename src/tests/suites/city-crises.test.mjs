/* v0.3.94: city-wide crises. Water shortage, grey cough epidemic, black cold
 * and riots hit the whole Bastion: prices, residents' stocks, a few deaths,
 * two hard choices for the player and an aftermath that remembers them. */
export function registerCityCrisesTests(h) {
    const { testAt, assert, setup, resetExpeditionWorld, context } = h;
    let order = 610394;
    const test = (name, fn) => testAt(order++, `v394 city crises: ${name}`, fn);
    const CC = () => setup.CityCrises;

    const fresh = (options = {}) => {
        resetExpeditionWorld(Object.assign({ day: 12, hour: 10, minute: 0, locationId: 4, inventory: [], money: 40, bastionMapSeen: true }, options));
        setup.WorldState.setMapSeen(true);
        const s = CC().state();
        s.active = null; s.pending = []; s.history = []; s.nextEligibleDay = 0; s.lastDailyDay = 0;
        s.warmNights = 0; s.exposureMinutes = 0; s.marks = { cruel: 0, kind: 0 };
        s.clothDays = 0; s.followUp = null; s.sabotages = {};
    };
    const nextDay = (hour = 10) => {
        setup.WorldState.setClock(setup.WorldState.currentDay() + 1, hour, 0);
        CC().daily();
    };
    const startActive = kind => {
        const crisis = CC().start(kind, { immediate: true });
        assert.ok(crisis, `${kind} crisis should start`);
        return crisis;
    };

    test("a crisis is announced by rumour the day before, then becomes active", () => {
        fresh();
        const crisis = CC().start("water");
        assert.equal(crisis.phase, "warning");
        assert.ok(setup.Rumours.ensure().facts.some(f => f.id === `${crisis.id}:warning`));
        nextDay();
        assert.equal(CC().activeKind(), "water");
        assert.ok(CC().state().pending.some(p => p.scene === "announce"), "the player is told when it starts");
        assert.ok(setup.Rumours.ensure().facts.some(f => f.id === `${crisis.id}:active` && f.gazetteKey === "crises.water.gazette"));
    });

    test("an active crisis raises prices and cuts availability until it ends", () => {
        fresh();
        const before = setup.EconomicPressure.score("water");
        const crisis = startActive("water");
        assert.ok(setup.EconomicPressure.score("water") >= Math.min(3, before + 2), "water should be in crisis");
        assert.ok(setup.EconomicPressure.priceMultiplier("water", 0, { ignoreNewArrival: true }) > 1);
        crisis.endDay = setup.WorldState.currentDay();
        nextDay();
        assert.equal(CC().active(), null, "the crisis is over");
        nextDay();
        const influences = setup.EconomicPressure.ensure().influences.filter(i => i.id === "cityCrisis:water");
        assert.equal(influences.length, 0, "the crisis influence expires");
    });

    test("crises never start before the player knows the city, nor right after another", () => {
        fresh({ day: 3 });
        for (let i = 0; i < 5; i++) nextDay();
        assert.equal(CC().active(), null, "no crisis in the first week");
        fresh({ day: 30 });
        CC().state().nextEligibleDay = 40;
        for (let i = 0; i < 6; i++) nextDay();
        assert.equal(CC().active(), null, "no crisis before the gap has passed");
    });

    test("the weakest residents can die, never the protected ones", () => {
        fresh();
        const crisis = startActive("cold");
        crisis.plannedDeaths = 3;
        crisis.endDay = setup.WorldState.currentDay() + 1;
        const candidates = CC().victims("cold");
        assert.ok(candidates.length > 0, "there are weak residents");
        candidates.forEach(p => assert.equal(setup.BurnerPopulation.occupationProtected(p), false, "no councillor or top-grade worker"));
        for (let i = 0; i < 3; i++) CC().dailyDeaths(crisis);
        assert.ok(crisis.deaths.length >= 1, "someone dies in a deadly crisis");
        crisis.deaths.forEach(d => {
            const p = setup.NPC.personById(d.id);
            assert.equal(p.alive, false);
            assert.equal(p.death.cause, "cold");
        });
        const housing = setup.Housing.ensure();
        if (housing.roommateId) assert.notEqual(setup.NPC.personById(housing.roommateId).alive, false);
    });

    test("the aftermath names the dead and what the player's choices cost", () => {
        fresh();
        const crisis = startActive("water");
        const beggar = CC().beggar();
        assert.ok(beggar, "someone is out of water");
        const result = CC().answer(crisis, "thirsty", "refuse", beggar);
        assert.equal(result.key, "crises.water.thirsty.result.refuse");
        crisis.links[0].died = false;
        const roll = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try { CC().finishCrisis(crisis); } finally { setup.Utils.randomInt = roll; }
        const after = CC().state().pending.find(p => p.scene === "aftermath");
        assert.ok(after, "an aftermath notice is queued");
        const text = CC().aftermathText(after);
        assert.ok(text.includes(beggar.name ? setup.World.encounterName(beggar) : ""), "the refused neighbour's loss is remembered");
        assert.ok(CC().state().nextEligibleDay > setup.WorldState.currentDay() + 9, "the next crisis waits");
    });

    test("water scenes: the queue and the thirsty neighbour", () => {
        fresh();
        const crisis = startActive("water");
        setup.Economy.setSupply("waterFlasks", 0);
        const wait = CC().answer(crisis, "queue", "wait");
        assert.ok(["crises.water.queue.result.waitGot", "crises.water.queue.result.waitEmpty"].includes(wait.key));
        setup.Economy.setSupply("waterFlasks", 3);
        const beggar = CC().beggar();
        const tokens = setup.Economy.tokens();
        const sold = CC().answer(crisis, "thirsty", "sell", beggar);
        assert.equal(sold.key, "crises.water.thirsty.result.sell");
        assert.equal(setup.Economy.tokens(), tokens + CC().SELL_PRICE);
        assert.equal(setup.Economy.supply("waterFlasks"), 2);
        CC().answer(crisis, "thirsty", "favour", beggar);
        assert.equal(CC().state().marks.cruel, 1, "exploiting thirst is remembered");
        setup.Economy.setSupply("waterFlasks", 0);
        assert.equal(CC().disabled("thirsty", "give"), true, "cannot give water one does not have");
    });

    test("the grey cough spreads in crowds, masks protect", () => {
        fresh();
        startActive("fever");
        setup.Survival.clearIllness();
        CC().onTimeStep(600);
        assert.equal(CC().state().exposureMinutes, 600, "time in the square counts as exposure");
        const roll = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try { CC().dailyPlayer(CC().active()); } finally { setup.Utils.randomInt = roll; }
        assert.equal(setup.Survival.currentIllness().type, "greyCough");
        assert.ok(CC().state().pending.some(p => p.scene === "caught"));
        assert.equal(setup.t("survival.illness.type.greyCough"), "grey cough");
    });

    test("fever scenes: boarded door and the charlatan", () => {
        fresh({ money: 50 });
        const crisis = startActive("fever");
        const tokens = setup.Economy.tokens();
        const nail = CC().answer(crisis, "boarded", "nail");
        assert.equal(nail.key, "crises.fever.boarded.result.nail");
        assert.equal(setup.Economy.tokens(), tokens + 4);
        assert.ok(crisis.links.some(l => l.kind === "boarded"));
        const partner = CC().answer(crisis, "remedy", "partner");
        assert.equal(partner.key, "crises.fever.remedy.result.partner");
        assert.ok(crisis.partner && partner.values.earned >= 18);
        setup.Economy.setTokens(5);
        assert.equal(CC().disabled("remedy", "buy"), true);
    });

    test("the black cold hurts those who sleep without heating", () => {
        fresh();
        startActive("cold");
        const housing = setup.Housing.ensure();
        housing.type = "none";
        setup.PlayerState.setHealth(80);
        CC().dailyPlayer(CC().active());
        assert.ok(setup.PlayerState.health() <= 73, "a night outside costs health");
        assert.ok(CC().state().pending.some(p => p.scene === "night" && p.outside));
        CC().state().warmNights = 1;
        setup.PlayerState.setHealth(80);
        CC().dailyPlayer(CC().active());
        assert.equal(setup.PlayerState.health(), 80, "stolen wood keeps one night warm");
    });

    test("cold scenes: the child and the dead man's planks", () => {
        fresh();
        const crisis = startActive("cold");
        const walk = CC().answer(crisis, "child", "walk");
        assert.equal(walk.key, "crises.cold.child.result.walk");
        assert.ok(crisis.links.some(l => l.kind === "child" && l.chance === 75));
        const join = CC().answer(crisis, "planks", "join");
        assert.equal(join.key, "crises.cold.planks.result.join");
        assert.equal(CC().state().warmNights, 2);
    });

    test("riots: the guard charges in the streets, the granary, the names", () => {
        fresh({ money: 30 });
        const crisis = startActive("riot");
        const roll = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try { CC().onTimeStep(60); } finally { setup.Utils.randomInt = roll; }
        assert.equal(crisis.charged, setup.WorldState.currentDay(), "a charge can catch the player in the square");
        assert.ok(CC().state().pending.some(p => p.scene === "charge"));
        const guards = CC().answer(crisis, "granary", "guards");
        assert.ok(["crises.riot.granary.result.guards", "crises.riot.granary.result.guardsHurt"].includes(guards.key));
        const names = CC().namesFor();
        assert.ok(names.known, "there is someone to name");
        const tokens = setup.Economy.tokens();
        const real = CC().answer(crisis, "names", "real");
        assert.ok(real.key.startsWith("crises.riot.names.result.real"));
        assert.equal(setup.Economy.tokens(), tokens + CC().NAME_BOUNTY);
    });

    test("scenes open as forced events only where and when they belong", () => {
        fresh({ hour: 10, locationId: 4 });
        const crisis = startActive("water");
        CC().state().pending = [];
        const definition = setup.ContextEvents.definition(CC().EVENT_ID);
        assert.ok(definition, "the crisis event is registered");
        assert.equal(Boolean(definition.forceTrigger({ locationId: 4 }, {})), true, "the queue scene in the square");
        assert.equal(Boolean(definition.forceTrigger({ locationId: 8 }, {})), false, "not in the workshops");
        crisis.scenes.queue = setup.WorldState.currentDay();
        assert.equal(Boolean(definition.forceTrigger({ locationId: 4 }, {})), false, "once per crisis");
        setup.WorldState.setClock(setup.WorldState.currentDay(), 23, 30);
        CC().queue({ scene: "aftermath", crisisId: "x", kind: "water", deaths: [], links: [] });
        assert.equal(CC().dueScene({ locationId: 8 }).scene, "aftermath", "notices come anywhere");
    });

    test("every crisis text exists in the four languages", () => {
        const keys = Object.keys(setup.translations.en).filter(k => k.startsWith("crises."));
        assert.ok(keys.length >= 330, `only ${keys.length} keys`);
        for (const kind of CC().KINDS) {
            for (const [scene, choices] of Object.entries(CC().CHOICES)) {
                if (!Object.keys(CC().DEFS[kind].scenes).includes(scene)) continue;
                for (const choice of choices) assert.ok(setup.translations.en[`crises.${kind}.${scene}.choice.${choice}`], `${kind}.${scene}.${choice}`);
            }
        }
        for (const lang of ["fr", "es", "hu"]) {
            const missing = keys.filter(k => !setup.translations[lang] || !setup.translations[lang][k]);
            assert.deepEqual(missing, [], `${lang} missing`);
        }
    });
    const facts = () => setup.Rumours.ensure().facts;
    const withLowRolls = fn => {
        const roll = setup.Utils.randomInt;
        setup.Utils.randomInt = (min) => min;
        try { return fn(); } finally { setup.Utils.randomInt = roll; }
    };

    test("the gazette and the street follow each crisis: warning, start, progress, deaths, end", () => {
        fresh();
        const crisis = CC().start("locusts");
        assert.ok(facts().some(f => f.id === `${crisis.id}:warning` && f.gazetteKey === "crises.locusts.gazetteWarning"));
        nextDay();
        assert.ok(facts().some(f => f.id === `${crisis.id}:active` && f.gazetteKey === "crises.locusts.gazette"));
        crisis.endDay = setup.WorldState.currentDay() + 5;
        nextDay(); nextDay();
        const progress = facts().find(f => f.id === `${crisis.id}:progress`);
        assert.ok(progress && progress.gazetteKey === "crises.locusts.progressGazette", "news while it lasts");
        const victim = CC().victims("locusts")[0];
        assert.ok(CC().kill(crisis, victim, "hunger"));
        assert.ok(facts().some(f => f.id === `${crisis.id}:death:${victim.id}` && f.gazetteKey === "crises.locusts.death"), "each death is reported");
        crisis.endDay = setup.WorldState.currentDay();
        nextDay();
        const after = facts().find(f => f.id === `${crisis.id}:after`);
        assert.ok(after && after.gazetteKey === "crises.locusts.afterGazette" && after.importance >= 9, "the toll goes to the gazette");
        const entries = setup.Rumours.gazetteEntries();
        assert.ok(entries.some(e => e.key.startsWith("crises.locusts.")), "the gazette carries the crisis");
    });

    test("the aftermath scene only comes when the player's own choices come back", () => {
        fresh();
        let crisis = startActive("water");
        crisis.endDay = setup.WorldState.currentDay();
        nextDay();
        assert.ok(!CC().state().pending.some(p => p.scene === "aftermath"), "no scene: the toll is in the gazette");
        fresh({ day: 30 });
        crisis = startActive("cold");
        crisis.links.push({ kind: "child", chance: 100, name: "" });
        crisis.endDay = setup.WorldState.currentDay();
        withLowRolls(() => nextDay());
        assert.ok(CC().state().pending.some(p => p.scene === "aftermath"), "the frozen child comes back");
    });

    test("invasions close the right workplaces and raise their prices", () => {
        const cases = { ironEater: ["workshops:forge", "workshops:repair"], rondes: ["mycelium:press", "mycelium:cutter"],
            vipers: ["insects:works"], weavers: ["warehouses:work"] };
        for (const [kind, contexts] of Object.entries(cases)) {
            fresh();
            const crisis = startActive(kind);
            contexts.forEach(c => assert.equal(setup.Sabotage.closed(c), true, `${kind} closes ${c}`));
            let message = null;
            assert.equal(CC().blockWork(contexts[0], key => { message = key; }), true);
            assert.equal(message, `crises.${kind}.closed`);
            crisis.endDay = setup.WorldState.currentDay();
            nextDay();
            contexts.forEach(c => assert.equal(setup.Sabotage.closed(c), false, `${c} reopens`));
        }
        fresh();
        const base = setup.Sabotage.price(10, "workshopOrders");
        startActive("ironEater");
        assert.ok(setup.Sabotage.price(10, "workshopOrders") > base, "tools cost more");
        fresh();
        startActive("locusts");
        assert.ok(setup.Sabotage.price(10, "restaurantMeals") >= 15, "meals cost more");
        assert.equal(setup.Sabotage.closed("workshops:forge"), false, "locusts close nothing");
    });

    test("a closed forge refuses the shift with the crisis' own message", () => {
        fresh({ hour: 9, locationId: 8 });
        startActive("ironEater");
        const state = setup.Workshops.ensure();
        const career = setup.Workshops.careerData("forge", state).career;
        career.grade = 0;
        assert.equal(setup.Workshops.workShift("forge", true), false);
        assert.equal(state.lastResult && state.lastResult.key, "crises.ironEater.closed", JSON.stringify(state.lastResult) + JSON.stringify(career));
    });

    test("closed districts show the crisis warning", () => {
        fresh();
        startActive("weavers");
        const wrapper = context.document.createElement("div");
        setup.Sabotage.appendDistrictWarnings(wrapper, 7);
        assert.ok(wrapper.children.length >= 1 || wrapper.childNodes.length >= 1, "warning in the warehouses " + JSON.stringify(CC().effects()));
        const elsewhere = context.document.createElement("div");
        setup.Sabotage.appendDistrictWarnings(elsewhere, 8);
        assert.equal((elsewhere.children || elsewhere.childNodes).length, 0);
    });

    test("the ash storm darkens the sky, stops expeditions and fills the lungs", () => {
        fresh({ locationId: 4 });
        const base = setup.Sabotage.expeditionPenalty();
        startActive("ashstorm");
        assert.equal(setup.BastionWeather.current(), "ash", "the weather turns to ash");
        assert.ok(setup.Sabotage.expeditionPenalty() >= base + 12);
        setup.Survival.clearIllness();
        CC().state().exposureMinutes = 600;
        withLowRolls(() => CC().dailyPlayer(CC().active()));
        assert.equal(setup.Survival.currentIllness().type, "ashLung");
        assert.equal(setup.t("survival.illness.type.ashLung"), "ash lung");
    });

    test("the ash storm can leave the sun hidden: the black cold follows", () => {
        fresh();
        const crisis = startActive("ashstorm");
        crisis.endDay = setup.WorldState.currentDay();
        withLowRolls(() => nextDay());
        assert.equal(CC().state().followUp, "cold");
        for (let i = 0; i < 4 && !CC().active(); i++) nextDay();
        assert.equal(CC().active() && CC().active().kind, "cold");
    });

    test("under the ash veil a single stove no longer holds the night", () => {
        fresh();
        startActive("cold");
        const housing = setup.Housing.ensure();
        housing.type = "private";
        housing.levels.heating = 1; housing.durability.heating = 100;
        setup.PlayerState.setHealth(80);
        CC().dailyPlayer(CC().active());
        assert.ok(setup.PlayerState.health() < 80, "one stove is not enough");
        housing.levels.heating = 2;
        setup.PlayerState.setHealth(80);
        CC().dailyPlayer(CC().active());
        assert.equal(setup.PlayerState.health(), 80, "a well-heated home holds");
    });

    test("locusts eat the rations in the bag, hornets sting in the street", () => {
        fresh();
        startActive("locusts");
        setup.Economy.setSupply("foodRations", 2);
        withLowRolls(() => CC().dailyPlayer(CC().active()));
        assert.equal(setup.Economy.supply("foodRations"), 1);
        assert.ok(CC().state().pending.some(p => p.scene === "eaten"));
        fresh({ locationId: 10 });
        startActive("hornets");
        withLowRolls(() => CC().onTimeStep(60));
        assert.ok(CC().state().pending.some(p => p.scene === "stung"));
        const notice = CC().noticeText({ scene: "stung", kind: "hornets" });
        assert.ok(setup.translations.en[notice.key]);
    });

    test("sending a starving man down to the Rondes can cost his life", () => {
        fresh({ money: 20 });
        const crisis = startActive("rondes");
        const who = CC().beggar();
        assert.ok(who, "there is someone desperate enough");
        const result = CC().answer(crisis, "galleries", "send");
        assert.equal(result.key, "crises.rondes.galleries.result.send");
        assert.equal(setup.Economy.tokens(), 31, "14 earned, 3 paid");
        crisis.endDay = setup.WorldState.currentDay();
        withLowRolls(() => nextDay());
        assert.equal(who.alive, false, "he did not come back up");
        const aftermath = CC().state().pending.find(p => p.scene === "aftermath");
        assert.ok(aftermath && aftermath.links.some(l => l.kind === "sentRondes"));
    });

    test("every new scene answers every choice with an existing text", () => {
        for (const kind of ["ashstorm", "ironEater", "locusts", "rondes", "hornets", "vipers", "weavers"]) {
            for (const scene of Object.keys(CC().DEFS[kind].scenes)) {
                for (const choice of CC().CHOICES[scene]) {
                    fresh({ money: 60 });
                    const crisis = startActive(kind);
                    const result = CC().answer(crisis, scene, choice, null);
                    assert.ok(result.key.startsWith(`crises.${kind}.${scene}.result.`), `${kind}.${scene}.${choice} -> ${result.key}`);
                    for (const lang of ["en", "fr", "es", "hu"]) assert.ok(setup.translations[lang][result.key], `${lang} ${result.key}`);
                }
            }
        }
    });

    test("sabotages reach the street and the gazette when they strike, drag on and end", () => {
        fresh();
        const effect = setup.Sabotage.activate("forgeBellows", { source: "patientRootAutonomous", duration: 3, locationId: 8, discovered: true });
        assert.ok(effect, "the sabotage is active");
        setup.Sabotage.ensure().active.forgeBellows.discovered = true;
        CC().watchSabotage();
        const start = facts().find(f => f.source === "sabotage" && f.id.endsWith(":start"));
        assert.ok(start && start.gazetteKey === "crises.sabotage.startGazetteRoot", "the Root is named when discovered");
        assert.ok(setup.t(start.gazetteKey, start.values).includes(setup.t("sabotage.effect.forgeBellows.name")));
        nextDay();
        assert.ok(facts().some(f => f.source === "sabotage" && f.id.endsWith(":progress")), "news while repairs drag on");
        for (let i = 0; i < 4; i++) nextDay();
        assert.ok(facts().some(f => f.source === "sabotage" && f.id.endsWith(":end")), "and when it reopens");
        assert.deepEqual(CC().state().sabotages, {});
    });

}
