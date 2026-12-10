export function registerLivingStoryTests(h) {
    const { testAt, assert, fs, path, SRC, setup, State, context, resetExpeditionWorld, setAbsoluteMinute, flattenDom } = h;
    const L = setup.LivingStories;
    let order = 700;
    const test = (name, fn) => testAt(order++, `living stories: ${name}`, () => recordDOM(() => fn()));
    const json = value => JSON.parse(JSON.stringify(value));
    const provider = () => setup.ConversationProviders.list().find(p => p.id === "living-stories-memory");
    const passages = { 1: "BastionEntranceDistrict", 2: "BastionExpeditionYard", 3: "BastionInfirmaryArrival", 4: "BastionCentralSquare", 5: "BastionInsectWorks", 6: "BastionMyceliumWorks", 7: "BastionWarehouses", 8: "BastionWorkshopsForge", 9: "BastionCommunalRestaurant", 10: "BastionLowerDistrict", 11: "BastionCouncilHouse", 12: "BastionAssemblyHouse", 13: "BastionUpperDistrict" };
    function reset(extra = {}) {
        resetExpeditionWorld({ day: 20, hour: 12, minute: 0, money: 200, infirmaryStage: "finished", employment: "barracksGuard2", ...extra });
        return setup.NPCState.population();
    }
    function castFor(story) {
        const blocked = new Set(), cast = {};
        for (const [role, spec] of Object.entries(story.cast)) {
            let p = setup.NPCState.population().find(p => L.adult(p) && !blocked.has(p.id) && (!spec.occupations || spec.occupations.includes(p.occupation)) && (!spec.minAge || p.age >= spec.minAge) && (!spec.sex || p.sex === spec.sex));
            // Rare jobs may be absent in a seed. Seed one valid adult in this
            // controlled fixture only; production must skip, never invent one.
            if (!p && spec.occupations && spec.occupations.length) {
                const population = setup.NPCState.population();
                const replace = population.findIndex(q => L.adult(q) && !q.specialRole && !blocked.has(q.id));
                assert(replace >= 0);
                const used = new Set(population.map(q => q.name));
                p = setup.NPC.createPerson(10000 + replace, Math.max(32, spec.minAge || 18), spec.occupations[0], used);
                p.id = population[replace].id;
                population[replace] = p;
            }
            assert(p, `Missing plausible cast for ${story.id}:${role}`);
            blocked.add(p.id); cast[role] = p.id;
            p.state.investigationMissing = false;
            delete p.state.storyUnavailableUntilDay;
            if (spec.at) p.state.currentLocation = spec.at;
        }
        return cast;
    }
    function place(story, stage, cast, location = stage.locations[0]) {
        State.passage = passages[location];
        setup.WorldState.setLocationId(location);
        for (const role of stage.present || ["a"]) {
            const p = L.person(cast[role]);
            p.state.currentLocation = location;
            p.state.currentVenue = null;
            p.state.investigationMissing = false;
            delete p.state.storyUnavailableUntilDay;
        }
        return { locationId: location, passage: State.passage, source: "ambient" };
    }
    let instanceCount = 0;
    function show(storyId, cast = null) {
        const s = L.STORIES[storyId], t = L.thread(storyId), stageId = t ? t.stage : "opening";
        cast ||= t ? t.cast : castFor(s);
        if (t) setAbsoluteMinute(Math.max(L.now(), t.readyMinute));
        const ctx = place(s, s.stages[stageId], cast);
        const instance = { instanceId: `living-test-${++instanceCount}`, eventId: `living_${s.family}`, family: `living_${s.family}`, storyId, stageId, cast: { ...cast }, actorIds: Object.values(cast), context: ctx };
        setup.ContextEvents.ensure().activeEvent = instance;
        assert.equal(L.open(instance), true);
        return instance;
    }
    function quietTime(fn) {
        const oldAdvance = setup.GameTime.advance;
        setup.GameTime.advance = (minutes, options) => {
            assert.equal(options.suppressEvents, true);
            setup.WorldState.advanceClock(minutes);
            return { elapsedMinutes: minutes, interrupted: false };
        };
        try { return fn(); } finally { setup.GameTime.advance = oldAdvance; }
    }
    function recordDOM(fn) {
        const oldOpen = setup.ContextEvents.openScene, oldButton = setup.ContextEvents.addButton;
        const boxes = [], buttons = [];
        setup.ContextEvents.openScene = (title, render, className) => {
            const node = context.document.createElement("div"); node.title = title; node.className = className; boxes.push(node); render(node);
        };
        setup.ContextEvents.addButton = (parent, label, handler, options) => {
            const button = { label, handler, ...(options || {}) }; buttons.push(button); return button;
        };
        try { return fn(boxes, buttons); } finally { setup.ContextEvents.openScene = oldOpen; setup.ContextEvents.addButton = oldButton; }
    }

    test("fifty distinct stories and three balanced opening families plus one ongoing pool", () => {
        assert.equal(Object.keys(L.STORIES).length, 50);
        assert.deepEqual(json(L.FAMILIES.map(f => Object.values(L.STORIES).filter(s => s.family === f).length)), [17, 17, 16]);
        for (const f of L.FAMILIES) { const d = setup.ContextEvents.definition(`living_${f}`); assert(d); assert.equal(d.repeatPolicy, "repeatable"); assert.equal(d.weight, 8); }
        const ongoing = setup.ContextEvents.definition("living_ongoing_stories");
        assert(ongoing); assert.equal(ongoing.weight, 20); assert.equal(ongoing.ignoreRecencyPenalties, true);
    });
    test("119 scenes, 305 unique choices, 906 narrative keys per language", () => {
        const stories = Object.values(L.STORIES), scenes = stories.flatMap(s => Object.values(s.stages));
        assert.equal(scenes.length, 119);
        assert.equal(scenes.reduce((n, s) => n + s.choices.length, 0), 305);
        for (const lang of ["en", "fr", "es", "hu"]) assert.equal(Object.keys(setup.translations[lang]).filter(k => k.startsWith("living.") && !k.startsWith("living.ui.")).length, 906);
    });
    test("all translations preserve placeholders and have no missing key or unfinished prose", () => {
        const placeholders = text => [...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m => m[1]).sort().join(",");
        const keys = Object.keys(setup.translations.fr).filter(k => k.startsWith("living."));
        for (const key of keys) for (const lang of ["en", "fr", "es", "hu"]) {
            const text = setup.translations[lang][key]; assert.equal(typeof text, "string", `${lang}/${key}`); assert(text.trim());
            assert.equal(placeholders(text), placeholders(setup.translations.fr[key]), `${lang}/${key}`);
            assert(!/TODO|PLACEHOLDER|lot de sc.ne|story's batch|történetbeli|\ufffd/.test(text), `${lang}/${key}`);
        }
    });
    test("every graph is finite, reachable and has an unconditional affordable exit", () => {
        for (const s of Object.values(L.STORIES)) {
            const seen = new Set();
            function visit(id, route = []) {
                assert(!route.includes(id), `${s.id} contains a cycle`); const st = s.stages[id]; assert(st); seen.add(id);
                assert(st.choices.some(c => !c.requires && !(c.effects && c.effects.tokens < 0)), `${s.id}/${id} has no free exit`);
                assert(st.locations.length && st.locations.every(l => passages[l]));
                for (const role of st.present || ["a"]) assert(s.cast[role]);
                for (const c of st.choices) if (c.next) visit(c.next, route.concat(id));
            }
            visit("opening"); assert.equal(seen.size, Object.keys(s.stages).length);
        }
    });
    test("all actors are distinct existing adults chosen within actual occupation constraints", () => {
        reset();
        for (const s of Object.values(L.STORIES)) {
            const cast = castFor(s); place(s, s.stages.opening, cast);
            const result = L.findCast(s, s.stages.opening, s.stages.opening.locations[0], true); assert(result, s.id);
            assert.equal(new Set(Object.values(result)).size, Object.keys(s.cast).length);
            for (const [role, id] of Object.entries(result)) {
                const p = L.person(id); assert(L.adult(p)); const spec = s.cast[role];
                if (spec.occupations) assert(spec.occupations.includes(p.occupation), `${s.id}/${role}`);
                if (spec.at) assert.equal(p.state.currentLocation, spec.at);
            }
        }
    });
    test("eligibility checks do not consume random numbers or commit actors", () => {
        reset(); const s = L.STORIES.lost_spoon, cast = castFor(s), ctx = place(s, s.stages.opening, cast);
        L.eligible(s, ctx); const before = JSON.stringify(setup.RNG.ensure());
        for (let i = 0; i < 10; i++) assert(L.eligible(s, ctx));
        assert.equal(JSON.stringify(setup.RNG.ensure()), before); assert.equal(L.thread(s.id), null);
    });
    test("a played living story writes its actual outcome to the personal chronicle", () => {
        reset(); const i = show("lost_spoon");
        const result = L.choose(i, "quiet");
        assert(result);
        const note = setup.Chronicle.entries().find(entry => entry.id === `scene:${i.instanceId}`);
        assert(note, "The real choice must be captured without manual authoring");
        assert.equal(note.kind, "living");
        assert.equal(note.text, result.text);
        assert.equal(note.title, result.title);
        assert.equal(note.textKey, L.STORIES.lost_spoon.stages.opening.choices.find(choice => choice.id === "quiet").resultKey);
        assert.equal(setup.Chronicle.localized(note).text, result.text);
        assert(!JSON.stringify(note).includes('secretCulpritId'));
    });
    test("a prepared pool draw creates no thread until actually opened", () => {
        reset(); const s = L.STORIES.borrowed_coat, ctx = place(s, s.stages.opening, castFor(s));
        const item = L.prepare(s.id, ctx); assert(item); assert.equal(L.thread(s.id), null);
        assert.equal(Object.keys(setup.ContextEvents.ensure().threads).length, 0);
    });
    test("wrong passages and unfinished infirmary introduction are excluded", () => {
        reset(); const s = L.STORIES.lost_spoon, cast = castFor(s); const ctx = place(s, s.stages.opening, cast);
        assert(!L.eligible(s, { ...ctx, passage: "HousingRoom" }));
        setup.WorldState.set("infirmaryStage", "arrival");
        assert(!L.publicContext({ passage: "BastionInfirmaryArrival" }));
        setup.WorldState.set("infirmaryStage", "finished"); assert(L.publicContext({ passage: "BastionInfirmaryArrival" }));
    });
    test("rank and elapsed days gate the reversal from newcomer to authority", () => {
        reset({ employment: "none", day: 20 }); const s = L.STORIES.empty_chair;
        assert(!L.meets(s.requires)); setup.WorldState.set("employment", "barracksGuard1"); assert(!L.meets(s.requires));
        setup.WorldState.set("employment", "barracksGuard2"); assert(L.meets(s.requires));
        setup.WorldState.setClock(2, 12, 0); assert(!L.meets(s.requires));
    });
    test("weather-gated openings follow the current weather but ongoing scenes survive a change", () => {
        reset(); const old = setup.BastionWeather.current;
        try {
            setup.BastionWeather.current = () => "clear"; assert(!L.meets(L.STORIES.patched_window.requires));
            setup.BastionWeather.current = () => "rain"; assert(L.meets(L.STORIES.patched_window.requires));
            const i = show("patched_window"); quietTime(() => L.choose(i, L.STORIES.patched_window.stages.opening.choices.find(c => c.next).id));
            const t = L.thread("patched_window"); setAbsoluteMinute(t.readyMinute);
            const s = L.STORIES.patched_window; const ctx = place(s, s.stages[t.stage], t.cast);
            setup.BastionWeather.current = () => "clear"; assert(L.eligible(s, ctx));
        } finally { setup.BastionWeather.current = old; }
    });
    test("next scene waits at least a day, enters the pool and never opens itself", () => {
        reset(); const s = L.STORIES.borrowed_coat;
        const i = show(s.id); const cast = json(i.cast), before = L.now(); quietTime(() => L.choose(i, "accept"));
        const t = L.thread(s.id); assert.equal(t.stage, "owner"); assert(t.readyMinute >= before + 1440 && t.readyMinute <= before + 4320);
        const ctx = place(s, s.stages.owner, t.cast); assert(!L.eligible(s, ctx));
        setAbsoluteMinute(t.readyMinute); assert(L.eligible(s, ctx));
        assert(!L.pool(s.family, ctx).some(x => x.id === s.id));
        assert(L.pool(L.ONGOING_FAMILY, ctx).some(x => x.id === s.id));
        assert.equal(setup.ContextEvents.ensure().activeEvent, null);
        assert.deepEqual(json(t.cast), cast);
    });
    test("presence, venue and temporary story absence delay without replacing cast", () => {
        reset(); const i = show("borrowed_coat"); quietTime(() => L.choose(i, "accept")); const t = L.thread(i.storyId), s = L.STORIES[i.storyId];
        setAbsoluteMinute(t.readyMinute); const ctx = place(s, s.stages.owner, t.cast), b = L.person(t.cast.b); const cast = json(t.cast);
        b.state.currentVenue = "private"; assert(!L.eligible(s, ctx)); b.state.currentVenue = null;
        b.state.investigationMissing = true; assert(!L.eligible(s, ctx)); L.reconcile(); assert.equal(t.status, "active");
        b.state.investigationMissing = false; assert(L.eligible(s, ctx)); assert.deepEqual(json(t.cast), cast);
    });
    test("a deceased actor closes the arc without resurrection or a substitute", () => {
        reset(); const i = show("borrowed_coat"); quietTime(() => L.choose(i, "accept")); const t = L.thread(i.storyId), id = t.cast.b;
        L.person(id).alive = false; L.reconcile(); assert.equal(t.status, "interrupted"); assert.equal(t.cast.b, id); assert.equal(L.person(id).alive, false);
    });
    test("any number of active stories do not block new openings", () => {
        reset();
        for (const s of Object.values(L.STORIES).filter(s => Object.values(s.stages).length > 1).slice(0, 12)) L.start({ storyId: s.id, cast: castFor(s) });
        assert.equal(L.active().length, 12);
        const s = L.STORIES.lost_spoon, ctx = place(s, s.stages.opening, castFor(s));
        assert(L.eligible(s, ctx));
        assert(L.pool(s.family, ctx).some(x => x.id === s.id));
    });
    test("one click applies a financial result once and cannot be replayed", () => {
        reset(); const i = show("lost_spoon"), money = setup.Economy.tokens(); const first = L.choose(i, "ransom"); assert(first);
        assert.equal(setup.Economy.tokens(), money + 1); assert.equal(L.choose(i, "ransom"), null); assert.equal(setup.Economy.tokens(), money + 1);
        assert.equal(L.thread(i.storyId).history.length, 1); assert.equal(L.thread(i.storyId).status, "closed");
    });
    test("unaffordable choices are rejected even when invoked directly", () => {
        reset(); const i = show("borrowed_coat"); quietTime(() => L.choose(i, "accept")); const next = show(i.storyId);
        setup.WorldState.set("money", 0); const t = L.thread(i.storyId); const before = JSON.stringify(t);
        assert.equal(L.choose(next, "buy"), null); assert.equal(JSON.stringify(t), before); assert.equal(setup.Economy.tokens(), 0);
    });
    test("v381 paid notebook uses the dealer's actual wallet, rejects empty funds, and is idempotent on reload", () => {
        for (const balance of [0, 2, 3, 10]) {
            reset(); const i = show("bottle_ledger"), t = L.thread(i.storyId), person = L.person(i.cast.a);
            setup.NPCEconomy.profile(person).wallet = balance;
            const player = setup.Economy.tokens(), before = json(t), beforeClock = L.now();
            const c = L.STORIES.bottle_ledger.stages.opening.choices.find(x => x.id === "charge");
            assert.equal(L.allowed(c, t), balance >= 3);
            const saved = json(State.variables); State.variables = saved;
            const result = quietTime(() => L.choose(i, "charge"));
            const wallet = () => setup.NPCEconomy.profile(L.person(i.cast.a)).wallet;
            if (balance < 3) {
                assert.equal(result, null); assert.equal(wallet(), balance); assert.equal(setup.Economy.tokens(), player);
                assert.deepEqual(json(L.thread(i.storyId)), before); assert.equal(L.now(), beforeClock);
                assert(quietTime(() => L.choose(i, "keep")), "free fallback must remain available");
            } else {
                assert(result); assert.equal(wallet(), balance - 3); assert.equal(setup.Economy.tokens(), player + 3);
                State.variables = json(State.variables);
                assert.equal(L.choose(i, "charge"), null); assert.equal(wallet(), balance - 3); assert.equal(setup.Economy.tokens(), player + 3);
                assert.equal(L.thread(i.storyId).history.length, 1);
            }
        }
    });
    test("v381 payments to a resident are credited, capped honestly, and cannot spend money twice", () => {
        reset(); const i = show("borrowed_coat"); quietTime(() => L.choose(i, "accept")); const next = show(i.storyId);
        const t = L.thread(i.storyId), recipient = L.person(t.cast.b), wallet = setup.NPCEconomy.profile(recipient);
        wallet.wallet = setup.NPCEconomy.MAX_WALLET - 2; const cash = setup.Economy.tokens();
        assert.equal(L.choose(next, "buy"), null); assert.equal(wallet.wallet, setup.NPCEconomy.MAX_WALLET - 2); assert.equal(setup.Economy.tokens(), cash);
        wallet.wallet = 10; assert(quietTime(() => L.choose(next, "buy"))); assert.equal(wallet.wallet, 13); assert.equal(setup.Economy.tokens(), cash - 3);
        assert.equal(L.choose(next, "buy"), null); assert.equal(wallet.wallet, 13);
    });
    test("v381 all 32 monetary choices conserve each named wallet and retain explicitly abstract endpoints", () => {
        let count = 0, abstract = 0;
        for (const s of Object.values(L.STORIES)) for (const st of Object.values(s.stages)) for (const c of st.choices) {
            const e = c.effects || {}; if (!e.tokens) continue;
            count++; reset(); const cast = castFor(s), t = {cast,flags:{}};
            const wallets = Object.fromEntries(Object.entries(cast).map(([role,id]) => [role,setup.NPCEconomy.profile(L.person(id))]));
            Object.values(wallets).forEach(w => { w.wallet=100; });
            const expected = Object.fromEntries(Object.keys(wallets).map(role => [role,100]));
            for (const transfer of e.tokenTransfers) {
                if (transfer.from in expected) expected[transfer.from] -= transfer.amount;
                if (transfer.to in expected) expected[transfer.to] += transfer.amount;
                if (transfer.from.startsWith("external:") || transfer.to.startsWith("external:")) abstract++;
            }
            const before = setup.Economy.tokens(), plan = L.tokenPlan(e,t); assert(plan, `${s.id}/${st.id}/${c.id}`);
            L.applyTokenPlan(plan); assert.equal(setup.Economy.tokens(),before+e.tokens);
            for (const [role,w] of Object.entries(wallets)) assert.equal(w.wallet,expected[role],`${s.id}/${st.id}/${c.id}/${role}`);
        }
        assert.equal(count,32); assert(abstract>0);
        assert.equal(L.tokenPlan({tokens:3},{cast:{}}),null,"untyped money must fail closed");
        assert.equal(L.tokenPlan({tokens:3,tokenTransfers:[{from:"a",to:"player",amount:2}]},{cast:{}}),null);
    });
    test("every displayed time equals the actual quarter-hour time charged", () => {
        reset(); let checked = 0;
        for (const s of Object.values(L.STORIES)) for (const st of Object.values(s.stages)) for (const c of st.choices) {
            assert.equal(L.duration(c) % 15, 0); assert(L.duration(c) >= (c.minutes || 0)); if (c.minutes) checked++;
        }
        assert(checked > 50);
        recordDOM((boxes, buttons) => {
            const i = show("dry_corner"); const choice = L.STORIES.dry_corner.stages.opening.choices.find(c => c.id === "parcel");
            assert.equal(choice.minutes, 15); assert(buttons.some(b => b.label.includes("15 min")));
            const before = L.now(); quietTime(() => L.choose(i, choice.id)); assert.equal(L.now() - before, 15);
        });
    });
    test("invisible help produces no automatic gratitude or conversation knowledge", () => {
        reset(); const i = show("lost_spoon"), a = L.person(i.cast.a); const before = json(a.playerRelation);
        L.choose(i, "quiet"); const t = L.thread(i.storyId);
        assert.deepEqual(json(a.playerRelation), before); assert.deepEqual(json(t.history[0].awareRoles), []); assert.equal(provider().openingAddon(a), null);
    });
    test("unseen theft does not inform its victim before the return scene", () => {
        reset(); const i = show("escaped_insects"), a = L.person(i.cast.a); const before = json(a.playerRelation);
        L.choose(i, "pocket"); assert.deepEqual(json(a.playerRelation), before); assert.equal(provider().openingAddon(a), null);
        assert.equal(L.thread(i.storyId).stage, "buyer");
    });
    test("people not yet encountered are not given an omniscient recollection", () => {
        reset(); const i = show("borrowed_coat"), b = L.person(i.cast.b); quietTime(() => L.choose(i, "accept"));
        assert.equal(provider().openingAddon(b), null); assert(provider().openingAddon(L.person(i.cast.a)));
    });
    test("remembered scenes are not repeated in successive conversation openings and survive reload",()=>{
        reset();const i=show("borrowed_coat");quietTime(()=>L.choose(i,"accept"));
        const person=L.person(i.cast.a);
        const first=provider().openingAddon(person);
        assert(first && typeof first==='string');
        assert.equal(provider().openingAddon(person),null);
        State.variables=json(State.variables);
        assert.equal(provider().openingAddon(L.person(i.cast.a)),null);
        setup.WorldState.setClock(23,12,0);
        assert.equal(provider().openingAddon(L.person(i.cast.a)),null,'same scene cooldown 45d');
        setup.WorldState.setClock(27,12,0);
        assert.equal(provider().openingAddon(L.person(i.cast.a)),null,'scene still muted before 45 days');
        setup.WorldState.setClock(68,12,0);
        assert(provider().openingAddon(L.person(i.cast.a)),'scene returns only after a long cooldown');
    });
    test("personality allows exploitation to build complicity and disgust different observers", () => {
        reset(); const a = setup.NPCState.population().find(L.adult), b = setup.NPCState.population().filter(L.adult)[1];
        const ap = setup.NPCBehaviour.ensure(a), bp = setup.NPCBehaviour.ensure(b);
        ap.dimensions.opportunism = 100; ap.dimensions.compassion = 0;
        bp.dimensions.opportunism = 0; bp.dimensions.compassion = 100;
        assert(L.ethics(a, ["exploit"]) > 0); assert(L.ethics(b, ["exploit"]) < 0);
        const occupation = a.occupation; a.occupation = "dealer"; const score = L.ethics(a, ["care"]); a.occupation = "medic"; assert.equal(L.ethics(a, ["care"]), score); a.occupation = occupation;
    });
    test("truth and discretion use individual honesty rather than an alignment score", () => {
        reset(); const a = setup.NPCState.population().find(L.adult); a.personality.honesty = 100;
        assert(L.ethics(a, ["truth"]) > 0); assert(L.ethics(a, ["conceal"]) < 0);
        a.personality.honesty = 0; assert(L.ethics(a, ["truth"]) < 0); assert(L.ethics(a, ["conceal"]) > 0);
    });
    test("story consequences bypass repeatable small-talk caps without repeating", () => {
        reset(); const i = show("lost_spoon"), t = L.thread(i.storyId), a = L.person(i.cast.a);
        const before = a.playerRelation.trust;
        L.apply({ relations: { a: { trust: -9 } } }, t, { present: ["a"] }, "test-living-cap");
        assert.equal(a.playerRelation.trust, Math.max(-100, before - 9));
    });
    test("read-only rendering handles independent player and NPC genders in every language", () => {
        reset(); const s = L.STORIES.empty_chair, cast = castFor(s), t = L.start({ storyId: s.id, cast });
        const oldLanguage = context.settings.soupirLanguage;
        const languageName = lang => Object.keys(setup.languageDefinitions).find(name => setup.languageDefinitions[name].code === lang);
        try {
            for (const lang of ["fr", "en", "es", "hu"]) for (const sex of ["female", "male"]) {
                context.settings.soupirLanguage = languageName(lang);
                setup.PlayerState.character().sex = sex; for (const id of Object.values(cast)) L.person(id).sex = sex;
                for (const key of Object.keys(setup.translations[lang]).filter(k => k.startsWith("living.") && !k.startsWith("living.ui."))) {
                    const text = L.text(key, t); assert(!/\{[abc]\}|\[\[/.test(text), `${lang}/${sex}/${key}`);
                }
            }
            setup.translations.fr["living.test.gender"] = "[[player|venu|venue]] / [[a|il|elle]]";
            context.settings.soupirLanguage = languageName("fr");
            setup.PlayerState.character().sex = "female"; setup.PlayerState.character().creationComplete = true; L.person(cast.a).sex = "male"; assert.equal(L.text("living.test.gender", t), "venue / il");
        } finally { delete setup.translations.fr["living.test.gender"]; context.settings.soupirLanguage = oldLanguage; }
    });
    test("serialization restores the same cast, branch, lock and due time", () => {
        reset(); const i = show("borrowed_coat"); quietTime(() => L.choose(i, "accept")); const before = json(L.thread(i.storyId));
        State.variables = json(State.variables); assert.deepEqual(json(L.thread(i.storyId)), before);
        const next = show(i.storyId), saved = json(State.variables); State.variables = saved;
        assert.equal(L.choose(next, "deny").outcome, "deny"); assert.equal(L.thread(i.storyId).history.length, 2);
    });
    test("orphaned modal locks recover while genuinely active modals stay locked", () => {
        reset(); const i = show("borrowed_coat"), t = L.thread(i.storyId); L.reconcile(); assert.equal(t.openInstance, i.instanceId);
        setup.ContextEvents.ensure().activeEvent = null; L.reconcile(); assert.equal(t.openInstance, null);
        assert(L.eligible(L.STORIES[i.storyId], i.context));
    });
    test("all authored choices execute from reachable flags with four-language rendering", () => {
        const visits = new Set(), choices = new Set(), endings = new Set(); let paths = 0;
        const oldSkill = setup.NPC.playerSkillValue; setup.NPC.playerSkillValue = () => 10;
        try { quietTime(() => {
            for (const s of Object.values(L.STORIES)) {
                reset(); const cast = castFor(s); L.start({ storyId: s.id, cast });
                function walk(snapshot) {
                    State.variables = json(snapshot); const t = L.thread(s.id), st = s.stages[t.stage];
                    const allowed = st.choices.filter(c => L.meets(c.requires, t));
                    for (const c of allowed) {
                        State.variables = json(snapshot); setup.WorldState.set("money", 200);
                        for (const id of Object.values(L.thread(s.id).cast)) setup.NPCEconomy.profile(L.person(id)).wallet = 100;
                        recordDOM((boxes, buttons) => {
                            const i = show(s.id); visits.add(`${s.id}/${i.stageId}`); choices.add(`${s.id}/${i.stageId}/${c.id}`);
                            assert(buttons.length >= 2, `${s.id}/${i.stageId}`);
                            for (const lang of ["fr", "en", "es", "hu"]) {
                                const raw = setup.translations[lang][c.resultKey]; assert(raw && !raw.includes("undefined"));
                            }
                            const result = L.choose(i, c.id); assert(result, `${s.id}/${i.stageId}/${c.id}`); assert(!result.text.includes("undefined"));
                            assert.equal(L.choose(i, c.id), null);
                        });
                        const after = L.thread(s.id);
                        if (after.status === "active") walk(json(State.variables));
                        else { paths++; endings.add(after.outcome); assert.equal(after.status, "closed"); }
                    }
                }
                walk(json(State.variables));
            }
        }); } finally { setup.NPC.playerSkillValue = oldSkill; }
        assert.equal(visits.size, 119); assert.equal(choices.size, 305); assert(endings.size >= 140); assert(paths >= 200);
        console.log(`      Exhaustive graph traversal: ${visits.size} scenes, ${choices.size} distinct choices, ${endings.size} named endings, ${paths} complete paths.`);
    });
test("all referenced jobs and optional skills belong to the existing game", () => {
        for (const s of Object.values(L.STORIES)) {
            for (const spec of Object.values(s.cast)) for (const job of spec.occupations || []) assert(setup.NPC.OCCUPATIONS[job], `${s.id}: ${job}`);
            for (const st of Object.values(s.stages)) for (const c of st.choices) if (c.requires && c.requires.skill) assert(setup.characterData.skills.some(skill => skill.id === c.requires.skill), `${s.id}: ${c.requires.skill}`);
        }
    });
    test("story time also advances correctly through real world hooks", () => {
        reset({ stress: 0, hunger: 0, thirst: 0, fatigue: 0 }); const i = show("dry_corner"); const before = L.now();
        assert(L.choose(i, "hold")); assert.equal(L.now() - before, 15); assert.equal(L.thread(i.storyId).status, "closed");
    });
    test("community shortages affect the existing economy and expire rather than accumulating forever", () => {
        reset(); const i = show("escaped_insects"), day = setup.WorldState.currentDay();
        const before = setup.EconomicPressure.activeInfluenceScore("food", day); L.choose(i, "pocket");
        assert.equal(setup.EconomicPressure.activeInfluenceScore("food", day), before + 1);
        assert.equal(setup.EconomicPressure.activeInfluenceScore("food", day + 3), 0);
        const pressure = setup.EconomicPressure.ensure().influences.find(e => e.id === "living:escaped_insects:opening:pocket");
        assert(pressure && pressure.durationDays === 3); assert.equal(pressure.impacts.food, 1);
    });
    test("different seeds can cast different people without inventing decorative NPCs", () => {
        const actors = new Set();
        for (let n = 0; n < 12; n++) {
            reset({ rngState: { version: 1, seed: `living-cast-${n}`, counters: {}, persistent: {} } });
            const s = L.STORIES.lost_spoon;
            for (const p of setup.NPCState.population().filter(p => L.adult(p) && ["cook","server"].includes(p.occupation))) { p.state.currentLocation = 9; p.state.currentVenue = null; p.state.investigationMissing = false; delete p.state.storyUnavailableUntilDay; }
            const c = L.findCast(s, s.stages.opening, 9, true); assert(c); actors.add(c.a); assert(L.person(c.a));
        }
        assert(actors.size >= 3, `Only ${actors.size} distinct casts`);
    });
    test("an actor dying after preparation cannot be brought back by a pending popup", () => {
        reset(); const s = L.STORIES.borrowed_coat, cast = castFor(s), ctx = place(s, s.stages.opening, cast);
        const data = L.prepare(s.id, ctx); assert(data); L.person(data.cast.a).alive = false;
        const instance = { ...data, instanceId: "pending-dead-actor", eventId:"living_relations", family:"living_relations", context:ctx };
        setup.ContextEvents.ensure().activeEvent = instance;
        assert.equal(L.open(instance), false); assert.equal(L.thread(s.id), null); assert.equal(L.person(data.cast.a).alive, false);
    });
    test("source catalogue and shipped generated data agree", () => {
        const catalogue = JSON.parse(fs.readFileSync(path.join(SRC, "build/narratives/catalogue.json"), "utf8"));
        assert.equal(catalogue.summary.stories, Object.keys(L.STORIES).length);
        for (const entry of catalogue.stories) assert.deepEqual(entry.scenes, Object.keys(L.STORIES[entry.id].stages));
    });
}