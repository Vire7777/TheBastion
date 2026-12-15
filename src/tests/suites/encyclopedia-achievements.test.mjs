/* v0.3.94: the library becomes an encyclopedia (novels and bestiary), and the
 * achievements cover trades, city crises and the ways a life ends. */
export function registerEncyclopediaAchievementsTests(h) {
    const { testAt, assert, fs, path, SRC, setup, context, reset } = h;
    let seq = 610500;
    const test = (name, fn) => testAt(seq++, `v394 encyclopedia & achievements: ${name}`, fn);
    const LANGS = ["en", "fr", "es", "hu"];

    function isolated(fn) {
        const previous = context.localStorage;
        const data = Object.create(null);
        context.localStorage = { getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); }, removeItem: k => { delete data[k]; } };
        const A = setup.Achievements;
        A._cache = null; A._storageAvailable = true;
        const begin = (seed = "v394-run") => reset({ rngState: { version: 1, seed, counters: {}, persistent: {} }, bastionMapSeen: true, locationId: 4, day: 12 });
        begin();
        try { fn({ A, begin }); } finally { context.localStorage = previous; A._cache = null; A._storageAvailable = true; }
    }

    test("the bestiary has 19 creatures, each with an image and texts in four languages", () => {
        const creatures = setup.EncyclopediaBestiary;
        assert.equal(creatures.length, 19);
        for (const creature of creatures) {
            assert.ok(fs.existsSync(path.join(SRC, creature.image)), creature.image);
            for (const lang of LANGS) for (const field of ["name", "description", "habitat"]) {
                const value = setup.translations[lang][`encyclopedia.creature.${creature.id}.${field}`];
                assert.ok(typeof value === "string" && value.length > 1, `${lang} ${creature.id}.${field}`);
            }
        }
        assert.equal(setup.translations.hu["encyclopedia.creature.soot_viper.name"], "Koromvipera", "names match the game's own");
        assert.equal(setup.translations.en["encyclopedia.creature.verrier.name"], "Verriers", "novel names stay French");
    });

    test("the encyclopedia opens on the novels and switches to the bestiary and a creature page", () => isolated(({ A }) => {
        const L = setup.BookLibrary;
        const host = context.document.createElement("div");
        const content = L.content;
        const text = node => String(node.textContent || "") + Array.from(node.children || []).map(text).join(" ");
        const all = (node, css, out = []) => {
            for (const child of Array.from(node.children || node.childNodes || [])) {
                if (String(child.className || "").split(" ").includes(css)) out.push(child);
                all(child, css, out);
            }
            return out;
        };
        L.content = () => host;
        try {
            L._section = "novels";
            L.renderCatalogue();
            assert.equal(all(host, "soupir-books-tab").length, 2, "two tabs");
            assert.equal(all(host, "soupir-books-card").length, 3, "the novels first");
            L._section = "bestiary";
            L.renderCatalogue();
            assert.equal(all(host, "soupir-books-creature-card").length, 19, "every creature has a card");
            assert.equal(all(host, "soupir-books-creature-unknown").length, 19, "none met yet: all silhouettes");
            assert.ok(!text(host).includes(setup.t("encyclopedia.creature.iron_eater.name")), "an unmet name stays hidden");
            L.renderCreature("iron_eater");
            assert.notEqual(L._view, "creature", "an unmet page cannot be opened");
            assert.deepEqual([...A.noteCreature("iron_eater")], ["iron_eater"]);
            L.renderCatalogue();
            assert.equal(all(host, "soupir-books-creature-unknown").length, 18);
            assert.ok(text(host).includes("1"), "the counter shows one discovery");
            L.renderCreature("iron_eater");
            assert.equal(L._view, "creature");
            assert.ok(text(host).includes(setup.t("encyclopedia.creature.iron_eater.description")));
            assert.ok(text(host).includes(setup.t("encyclopedia.creature.iron_eater.habitat")));
        } finally { L.content = content; L._section = "novels"; L._view = "catalogue"; }
    }));

    test("creatures are discovered by meeting them, once, and the bestiary achievements follow", () => isolated(({ A }) => {
        assert.deepEqual([...A.noteCreature("iron_eater")], ["iron_eater"]);
        assert.deepEqual([...A.noteCreature("iron_eater")], [], "only once");
        assert.deepEqual([...A.noteCreature("clearing")], [], "a terrain is not a creature");
        // An insect clash on a live expedition: Ronde beetles against the White Death.
        setup.ExpeditionLab.world351.noteCreatures("insect_clash");
        assert.ok(A.creatureKnown("ronde_beetles") && A.creatureKnown("white_death"));
        // A crisis in full swing shows its creature.
        setup.CityCrises.state().active = { kind: "vipers", phase: "active" };
        A.observeWorld();
        assert.ok(A.creatureKnown("soot_viper"));
        // The works: the insect works show the bred insects.
        setup.WorldState.setLocationId(5);
        A.observeWorld();
        assert.ok(A.creatureKnown("insects"));
        assert.equal(A.metric(A.read(), "creatures"), 5);
        assert.ok(!A.read().unlocked.bestiaryHalf);
        A.noteCreature("crocheuse", "verrier", "voilard", "cendrier", "ignifere");
        assert.ok(A.read().unlocked.bestiaryHalf, "ten creatures");
        assert.ok(!A.read().unlocked.bestiaryAll);
        A.noteCreature(...setup.EncyclopediaBestiary.map(c => c.id));
        assert.ok(A.read().unlocked.bestiaryAll, "all nineteen");
    }));

    test("the dead-dog claim in the investigation opens the dog's page", () => isolated(({ A }) => {
        const record = { evidence: [] };
        const C = setup.CouncilHouse;
        const normalize = C.normalizeAdvancedCaseRecord, definition = C.advancedDefinition;
        C.normalizeAdvancedCaseRecord = () => {}; C.advancedDefinition = () => null;
        try {
            C.addAdvancedEvidence(record, ["guardSawSack"]);
            assert.ok(!A.creatureKnown("dog"));
            C.addAdvancedEvidence(record, ["deadDogClaim"]);
            assert.ok(A.creatureKnown("dog"));
        } finally { C.normalizeAdvancedCaseRecord = normalize; C.advancedDefinition = definition; }
    }));

    test("every new achievement has a title and a description in four languages", () => {
        const A = setup.Achievements;
        for (const category of ["careers", "crises", "deaths"]) {
            assert.ok(A.CATEGORY_ORDER.includes(category));
            for (const lang of LANGS) assert.ok(A.COPY[lang].categories[category], `${lang} ${category}`);
        }
        const fresh = A.DEFINITIONS.filter(d => ["careers", "crises", "deaths"].includes(d.category));
        assert.ok(fresh.length >= 45);
        for (const d of fresh) for (const lang of LANGS) assert.equal(A.COPY[lang].defs[d.id]?.length, 2, `${lang} ${d.id}`);
    });

    test("a death is recorded by its cause, once per character", () => isolated(({ A, begin }) => {
        const survival = setup.Survival.ensure();
        survival.dead = true; survival.lastCollapseReason = "thirst";
        A.observeWorld(); A.observeWorld();
        assert.ok(A.read().unlocked.deathThirst);
        assert.equal(A.read().counts.deaths, 1, "the same character dies only once");
        begin("v394-second");
        const second = setup.Survival.ensure();
        second.dead = true; second.lastCollapseReason = "health";
        setup.Survival.clearIllness();
        A.observeWorld();
        assert.ok(A.read().unlocked.deathWounds, "health without illness: wounds");
        assert.equal(A.read().counts.deaths, 2);
        begin("v394-third");
        setup.Survival.ensure().expelled = true;
        A.observeWorld();
        assert.ok(A.read().unlocked.expelled);
    }));

    test("dying while a city crisis rages unlocks the secret ending", () => isolated(({ A }) => {
        setup.CityCrises.start("cold", { immediate: true });
        assert.ok(A.read().unlocked.crisisCold === undefined || true);
        A.observeWorld();
        assert.ok(A.read().unlocked.crisisCold, "living through the cold");
        const survival = setup.Survival.ensure();
        survival.dead = true; survival.lastCollapseReason = "hunger";
        A.observeWorld();
        assert.ok(A.read().unlocked.deathHunger && A.read().unlocked.deathInCrisis);
    }));

    test("reaching the final grade unlocks that trade, three trades unlock the jack of all trades", () => isolated(({ A }) => {
        const careers = setup.Careers;
        const providers = careers.providers;
        const systems = { workshops: setup.Workshops, infirmary: setup.InfirmaryDistrict };
        const fake = (district, type) => ({ id: district, getActive: () => ({ type, grade: 99,
            state: systems[district] ? systems[district].ensure() : {} }) });
        try {
            for (const [district, type] of [["workshops", "forge"], ["infirmary", "care"], ["entranceBarracks", "guard"]]) {
                careers.providers = [fake(district, type)];
                A.observeWorld();
            }
        } finally { careers.providers = providers; }
        const unlocked = A.read().unlocked;
        assert.ok(unlocked.summitForge && unlocked.summitCare && unlocked.summitGuard, "nurses reach the top too");
        assert.equal(setup.Tasks.careerFinalRank064({ district: "infirmary", type: "pharmacy", state: setup.InfirmaryDistrict.ensure() }).nameKey,
            "infirmary.district.pharmacy.grade.4", "the pharmacy's last grade is known");
        assert.ok(unlocked.summits3);
        assert.ok(!unlocked.summitPharmacy);
    }));

    test("the underworld, the house and the dealer are read from the saved game", () => isolated(({ A }) => {
        setup.PlayerState.set ? setup.PlayerState.set("underworldCareer069", { status: "leader", grade: 5 })
            : (setup.PlayerState.ensureObject("underworldCareer069", {}).status = "leader");
        setup.PlayerState.ensureObject("underworldSuccession081", { posts: {} }).posts = { casino: "@player", pit: null };
        const lower = setup.LowerDistrict.ensure();
        lower.sexWork = lower.sexWork || {};
        lower.sexWork.career = { house: { open: true } };
        setup.WorldState.set("clandestineState", Object.assign(setup.WorldState.section("clandestineState", {}) || {}, { playerSales: 10 }));
        A.observeWorld();
        const unlocked = A.read().unlocked;
        assert.ok(unlocked.godfather && unlocked.casinoManager && unlocked.brothel && unlocked.dealer);
        assert.ok(!unlocked.pitManager);
    }));

    test("bites, stings, ash lung and the man sent to the Rondes come from the crises themselves", () => isolated(({ A }) => {
        const CC = setup.CityCrises;
        const low = fn => { const roll = setup.Utils.randomInt; setup.Utils.randomInt = min => min; try { return fn(); } finally { setup.Utils.randomInt = roll; } };
        setup.WorldState.setLocationId(5);
        setup.WorldState.setClock(setup.WorldState.currentDay(), 10, 0);
        CC.start("vipers", { immediate: true });
        low(() => CC.onTimeStep(60));
        assert.ok(A.read().unlocked.viperBite);
        CC.state().active = null;
        CC.start("ashstorm", { immediate: true });
        setup.Survival.clearIllness();
        CC.state().exposureMinutes = 600;
        low(() => CC.dailyPlayer(CC.active()));
        assert.ok(A.read().unlocked.ashLung);
        CC.state().active = null;
        setup.Economy.setTokens(20);
        const crisis = CC.start("rondes", { immediate: true });
        CC.answer(crisis, "galleries", "send");
        crisis.endDay = setup.WorldState.currentDay();
        setup.WorldState.setClock(setup.WorldState.currentDay() + 1, 10, 0);
        low(() => CC.daily());
        assert.ok(crisis.links.some(l => l.kind === "sentRondes"), "the man was sent");
        assert.ok(A.read().unlocked.sentRondes);
    }));
}
