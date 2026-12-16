/* v0.4.0: expeditions that live. Companions act on their own lives on the
 * road, deaths weigh on the way back and at home, the road has choices, and
 * the pègre rides along or sends the player after a convoy. */
export function registerExpeditionCrewActsTests(h) {
    const { testAt, assert, setup, resetExpeditionWorld, setAbsoluteMinute } = h;
    let order = 410001;
    const test = (name, fn) => testAt(order++, `v0.4.0 expedition crew acts: ${name}`, fn);
    const Y = () => setup.ExpeditionYard, F = () => setup.ExpeditionYard.Field364;
    const P = () => setup.ExpeditionLab, A = () => setup.ExpeditionLab.acts040, EA = () => setup.ExpeditionAftermath;
    const echoes = (p, scene) => setup.SocialAftermath.entries(p).filter(e => !scene || e.scene === scene);

    /* A real departure with six residents, as in the expedition suite. */
    function depart(options) {
        const settings = options || {};
        resetExpeditionWorld({ day: 1, hour: 0, minute: 0, locationId: 2, money: 40, hunger: 20, thirst: 20, fatigue: 20, stress: 20 });
        const state = Y().ensure({ skipRelics: true });
        const wanted = settings.road ? ["merchantCaravan", "supplyRun", "aidConvoy"] : ["salvageSweep", "rondeHarvest", "huntingParty", "scoutRecon"];
        const entry = state.expeditionCalendar.expeditions.filter(e => e.status === "scheduled" && wanted.includes(e.manifestId)).at(-1)
            || state.expeditionCalendar.expeditions.filter(e => e.status === "scheduled" && e.manifestId !== "burnerTribute").at(-1);
        if (settings.road) entry.manifestId = wanted.includes(entry.manifestId) ? entry.manifestId : "merchantCaravan";
        entry.maxCrew = 7;
        const saved = { open: Y().openExpeditionRun, resolve: setup.InteractionResolution.resolve, candidates: Y().selectCrewCandidates };
        Y().openExpeditionRun = () => {};
        setup.InteractionResolution.resolve = () => ({ outcome: "success", success: true, chance: 80, roll: 20 });
        try {
            assert.equal(Y().enrollPlayer(entry.id).accepted, true);
            setAbsoluteMinute(Y().entryDepartureAbsolute(entry), 2);
            Y().syncWorld(state);
            let pool = setup.NPC.ensurePopulation().filter(p => p && p.alive === true && Y().isAdultCrewCandidate(p)
                && !p.state?.expeditionAwayId && !p.state?.departedFromBastion);
            if (settings.withKin) pool = pool.slice().sort((a, b) => setup.WorldMemory.kin(b).filter(k => k.alive !== false).length - setup.WorldMemory.kin(a).filter(k => k.alive !== false).length);
            const six = pool.slice(0, 6);
            Y().selectCrewCandidates = () => six;
            entry.crewIds = six.map(p => p.id);
            assert.equal(Y().beginPlayerExpedition(entry.id), true);
        } finally {
            Y().openExpeditionRun = saved.open;
            setup.InteractionResolution.resolve = saved.resolve;
            Y().selectCrewCandidates = saved.candidates;
        }
        const run = state.activeRun;
        const r = F().load(run);
        return { state, entry, run, r };
    }
    const crewPerson = c => Y().entryPerson(c.profile363.sourceId);
    const play = (run, choiceId) => F().resolve(run, choiceId);
    const finish = (run, r, entry) => {
        r.phase = "completed"; r.ended = true; r.pending = null;
        F().checkpoint(r);
        return F().release(run, entry);
    };

    test("a broke companion's theft can be covered, and the companion remembers it", () => {
        const { run, r, entry } = depart();
        const thief = r.crew[1];
        r.loot = 2; r.lootByKind = { ruins: 2 }; r.objectiveLoot = 2;
        r.pending = A().theft(r, thief);
        F().checkpoint(r);
        assert(play(run, "cover"));
        const live = F().load(run);
        assert.equal(live.loot, 1, "the stolen share is gone");
        assert.equal(live.acts040.deeds[0].kind, "theftCovered");
        finish(run, live, entry);
        assert.equal(echoes(crewPerson(thief), "expeditionTheftCovered")[0].kind, "leverage");
    });

    test("a death asks for last words, and the family is told at home", () => {
        const { run, r, entry } = depart({ withKin: true });
        const dying = r.crew.slice(1).find(c => setup.WorldMemory.kin(crewPerson(c)).some(k => k.alive !== false)) || r.crew[1];
        const before = new Map(r.crew.map(c => [c.id, c.status]));
        dying.status = "dead";
        A().noticeDeaths(r, before);
        A().advance(r);
        assert.equal(r.pending.act040, "lastWords");
        F().checkpoint(r);
        assert(play(run, "carry"));
        const live = F().load(run);
        assert.equal(live.acts040.bodies[dying.id], "carried");
        const consequences = finish(run, live, entry);
        const person = crewPerson(dying);
        assert.equal(person.alive, false, "the death is real");
        const kin = setup.WorldMemory.kin(person).filter(k => k.alive !== false);
        if (kin.length) {
            assert(kin.some(k => echoes(k, "expeditionBodyCarried").length), "the family is grateful for the body");
            const due = EA().state().family.find(f => f.deadId === person.id);
            assert(due, "the family waits for the news");
            const result = EA().answerFamily(due, "truth");
            assert.equal(result.key, "exp040.family.result.truth");
            assert(kin.some(k => echoes(k, "expeditionNewsTruth").length));
            assert(!EA().state().family.some(f => f.deadId === person.id), "told once");
        }
        assert(consequences.some(c => c.type === "act040" && c.key === "bodyCarried"));
    });

    test("a devoted companion can take the blow meant for a friend", () => {
        const { r } = depart();
        const [victim, savior] = r.crew.slice(1, 3);
        A().state(r).motives = Object.fromEntries(r.crew.slice(1).map(c => [c.id, c === savior ? { devoted: true } : {}]));
        savior.profile363.relation.affinity = 40;
        victim.status = "injured";
        const oldRand = P().rand;
        P().rand = () => 0.1;
        try { P().harm(r); } finally { P().rand = oldRand; }
        assert.equal(victim.status, "injured", "the friend lives");
        assert.equal(savior.status, "dead", "at the cost of the savior");
        assert.equal(A().state(r).urgent[0].act040, "sacrifice");
        assert.equal(A().state(r).saved[0].victimId, victim.id);
    });

    test("a deserter leaves the crew, comes home later and the run reloads", () => {
        const { run, r, entry } = depart();
        const runner = r.crew[2];
        r.pending = A().desertion(r, runner);
        F().checkpoint(r);
        assert(play(run, "letGo"));
        F().detach();
        const live = F().load(run);
        assert.equal(live.crew.find(c => c.id === runner.id).status, "gone", "a saved run keeps the empty place");
        finish(run, live, entry);
        const p = crewPerson(runner);
        assert.equal(p.state.storyUnavailableReason, "desertedExpedition");
        assert(p.state.storyUnavailableUntilDay > setup.WorldState.currentDay());
        assert.equal(echoes(p, "expeditionDesertLetGo")[0].kind, "gratitude");
    });

    test("the road and the camp: a shorter way, a shared meal, a watch", () => {
        const { run, r, entry } = depart({ road: true });
        const hours = r.hours;
        r.pending = A().route(r); F().checkpoint(r);
        assert(play(run, "short"));
        let live = F().load(run);
        assert(live.hours < hours + 0.5, "the ravines save time");
        assert.equal(live.acts040.route, "short");
        live.pending = A().bivouac(live); F().checkpoint(live);
        assert(play(run, "giveYours"));
        live = F().load(run);
        assert.equal(live.pending.act040, "watch", "the night watch follows the meal");
        assert(play(run, "self"));
        live = F().load(run);
        assert.equal(live.acts040.hunger, 20);
        assert.equal(live.acts040.fatigue, 15);
        const hunger = setup.PlayerState.stat("hunger"), fatigue = setup.PlayerState.stat("fatigue");
        live.phase = "completed"; live.ended = true; F().checkpoint(live);
        F().applyBeforeTime(run, entry);
        assert(setup.PlayerState.stat("hunger") >= hunger + 19, "going without leaves the player hungry");
        assert(setup.PlayerState.stat("fatigue") >= fatigue + 14, "a night awake is felt");
    });

    test("a member of the pègre sells the route of a convoy, and is paid", () => {
        const { run, r, entry } = depart({ road: true });
        const career = setup.UnderworldCareer.ensure();
        career.status = "member"; career.grade = 1;
        const jobs = career.jobsCompleted, tokens = setup.Economy.tokens();
        const contact = A().contact(r);
        assert(contact, "a contact is found");
        r.phase = "outbound"; r.delivered = false; r.cargo = 100;
        r.pending = A().pegre(r, "tip", contact); F().checkpoint(r);
        assert(play(run, "give"));
        let live = F().load(run);
        assert.equal(live.pending.act040, "pegreAmbush", "the ambush comes as sold");
        assert(play(run, "surrender"));
        live = F().load(run);
        assert(live.cargo <= 65, "the raiders take their part");
        const consequences = finish(run, live, entry);
        assert.equal(setup.Economy.tokens(), tokens + 36);
        assert.equal(setup.UnderworldCareer.ensure().jobsCompleted, jobs + 1);
        assert(consequences.some(c => c.key === "tipPaid"));
    });

    test("the pègre sends a member after a yard convoy: killing the driver is real", () => {
        resetExpeditionWorld({ day: 8, hour: 22, minute: 0, locationId: 10, money: 5 });
        const career = setup.UnderworldCareer.ensure();
        career.status = "member"; career.grade = 1;
        EA().state().jobs = 1;
        const job = EA().dueJob({ locationId: 10 });
        assert.equal(job && job.kind, "raid");
        const heat = setup.Clandestine.ensure().playerHeat;
        const oldInt = setup.Utils.randomInt;
        setup.Utils.randomInt = (a) => a;
        let result;
        try { result = EA().answerJob(job, "kill"); } finally { setup.Utils.randomInt = oldInt; }
        assert.equal(result.key, "exp040.job.raid.result.kill");
        assert(result.victimIds.length, "convoy drivers exist");
        assert.equal(setup.NPC.personById(result.victimIds[0]).alive, false, "the driver is dead");
        assert.equal(setup.Economy.tokens(), 5 + 46);
        assert(setup.Clandestine.ensure().playerHeat >= heat + 25);
        assert.equal(EA().dueJob({ locationId: 10 }), null, "one job at a time");
    });

    test("every text and remembered scene exists in the four languages", () => {
        const en = Object.keys(setup.translations.en).filter(k => k.startsWith("exp040."));
        assert(en.length > 150, String(en.length));
        const missing = [];
        for (const language of ["fr", "es", "hu"]) for (const key of en) {
            if (typeof setup.translations[language]?.[key] !== "string") missing.push(`${language}:${key}`);
        }
        for (const language of ["en", "fr", "es", "hu"]) for (const scene of EA().SCENES) {
            const text = setup.translations[language]?.[`social.aftermath.scene.${scene}`];
            if (typeof text !== "string" || !text.trim()) missing.push(`${language}:scene:${scene}`);
        }
        assert.equal(missing.join(", "), "");
    });
}
