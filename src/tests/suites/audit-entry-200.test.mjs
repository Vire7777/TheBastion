/* v0.1.200: adult self-declaration, locale detection, replayable musical
 * interludes and distinct deterministic weather by campaign seed. */
export function registerAuditEntry200Tests(h) {
    const { testAt, assert, setup, State, context, runtime, reset, fs, path, SRC } = h;

    testAt(985, "audit release: intro age gate requires an explicit positive choice or exit", () => {
        const intro = fs.readFileSync(path.join(SRC, "passages/10-prologue/00-intro.twee"), "utf8");
        assert(intro.includes("<<agegate>>"));
        assert(!intro.includes('<<i18nlink "intro.enter" "Start">>'), "Direct entry must not imply adult status");
        assert(intro.includes(":: AgeGateExit"));
        assert(runtime.macroHandlers.has("agegate"));
        const keys = ["intro.age.prompt", "intro.age.confirm", "intro.age.remembered", "intro.age.decline", "intro.age.exit"];
        for (const language of ["en", "fr", "es", "hu"]) {
            keys.forEach(key => assert(String(setup.translations[language][key] || "").trim().length > 2, `${language}:${key}`));
        }
    });

    testAt(986, "audit release: age choices navigate only on click and remember acceptance", () => {
        reset();
        const oldStorage = context.localStorage;
        const existing = runtime.engineCalls.length;
        const storage = new Map();
        const buttons = [];
        const oldCreate = context.document.createElement;
        const element = tag => ({ tagName: tag.toUpperCase(), className: "", type: "", dataset: {}, textContent: "", children: [],
            listeners: {}, appendChild(child) { this.children.push(child); return child; },
            addEventListener(name, listener) { this.listeners[name] = listener; } });
        try {
            context.localStorage = { getItem: key => storage.get(key) || null, setItem: (key, val) => storage.set(key, val) };
            context.document.createElement = tag => element(tag);
            const host = element("div");
            setup.AgeGate.render(host);
            assert.equal(runtime.engineCalls.length, existing, "Rendering the intro must not navigate");
            const actions = host.children.find(node => node.className === "intro-age-buttons").children;
            buttons.push(...actions);
            assert.equal(actions[0].dataset.soupirI18nKey, "intro.age.confirm");
            assert.equal(actions[1].dataset.soupirI18nKey, "intro.age.decline");
            actions[1].listeners.click();
            assert.equal(runtime.engineCalls.at(-1).title, "AgeGateExit");
            assert.equal(setup.AgeGate.confirmed(), false, "Leaving must not mark the visitor adult");
            actions[0].listeners.click();
            assert.equal(runtime.engineCalls.at(-1).title, "Start");
            assert.equal(storage.get(setup.AgeGate.STORAGE_KEY), "confirmed");
            const revisiting = element("div");
            setup.AgeGate.render(revisiting);
            assert.equal(revisiting.children.find(node => node.className === "intro-age-buttons").children[0].dataset.soupirI18nKey, "intro.enter");
        } finally {
            context.document.createElement = oldCreate;
            if (oldStorage === undefined) delete context.localStorage; else context.localStorage = oldStorage;
        }
    });

    testAt(987, "audit release: browser storage blocking cannot prevent explicit adult entry", () => {
        const oldStorage = context.localStorage;
        const count = runtime.engineCalls.length;
        try {
            context.localStorage = { getItem() { throw new Error("storage disabled"); }, setItem() { throw new Error("storage disabled"); } };
            assert.equal(setup.AgeGate.confirmed(), false);
            assert.doesNotThrow(() => setup.AgeGate.confirm());
            assert.equal(runtime.engineCalls.length, count + 1);
            assert.equal(runtime.engineCalls.at(-1).title, "Start");
        } finally {
            if (oldStorage === undefined) delete context.localStorage; else context.localStorage = oldStorage;
        }
    });

    testAt(988, "audit release: detecting the browser locale does not mutate saved settings", () => {
        const oldLang = context.navigator.language;
        const oldLanguages = context.navigator.languages;
        const oldChosen = context.settings.soupirLanguage;
        try {
            delete context.navigator.languages;
            for (const [locale, expected] of [["fr-CA", "Français"], ["es-MX", "Español"], ["hu-HU", "Magyar"], ["de-DE", "English"]]) {
                context.navigator.language = locale;
                assert.equal(setup.detectBrowserLanguageName(), expected);
            }
            context.navigator.languages = ["pt-BR", "hu-HU"];
            assert.equal(setup.detectBrowserLanguageName(), "Magyar");
            context.settings.soupirLanguage = "Français";
            assert.equal(setup.getLanguageName(), "Français", "A saved language must beat the browser default");
        } finally {
            context.navigator.language = oldLang;
            if (oldLanguages === undefined) delete context.navigator.languages; else context.navigator.languages = oldLanguages;
            context.settings.soupirLanguage = oldChosen;
        }
    });

    testAt(989, "audit E11: weather depends on the campaign seed without consuming its RNG", () => {
        const seedState = seed => ({ version:1, seed, counters: { "weather-test": 7 }, persistent: {} });
        reset({ bastionName: "Fer-Creux", rngState: seedState("campaign-A") });
        const first = Array.from({ length: 40 }, (_, index) => [setup.BastionWeather.hash(index, "type"), setup.BastionWeather.hash(index, "duration")]);
        assert.equal(JSON.stringify(State.variables.rngState.counters), JSON.stringify({ "weather-test": 7 }));
        reset({ bastionName: "Fer-Creux", rngState: seedState("campaign-A") });
        const replay = Array.from({ length: 40 }, (_, index) => [setup.BastionWeather.hash(index, "type"), setup.BastionWeather.hash(index, "duration")]);
        assert.deepEqual(replay, first, "Replaying a seed must reproduce the weather");
        reset({ bastionName: "Fer-Creux", rngState: seedState("campaign-B") });
        const second = Array.from({ length: 40 }, (_, index) => [setup.BastionWeather.hash(index, "type"), setup.BastionWeather.hash(index, "duration")]);
        assert.notDeepEqual(second, first, "Same Bastion name must not force identical weather in unrelated campaigns");
        assert.equal(JSON.stringify(State.variables.rngState.counters), JSON.stringify({ "weather-test": 7 }));
    });

    testAt(990, "audit E10: an interlude can play again later, without looping immediately", () => {
        const A = setup.SceneAudio;
        const oldAudio = context.Audio;
        const oldVolume = context.settings.soupirMusicVolume;
        class Track {
            constructor(source) { this.src = source; this.paused = true; this.ended = false; this.events = {}; this.plays = 0; this._time = 0; }
            set currentTime(value) { this._time = value; if (value === 0) this.ended = false; }
            get currentTime() { return this._time; }
            addEventListener(type, cb) { this.events[type] = cb; }
            play() { this.paused = false; this.plays += 1; return Promise.resolve(); }
            pause() { this.paused = true; }
        }
        try {
            context.Audio = Track;
            context.settings.soupirMusicVolume = "normal";
            A._tracks = {};
            A._unlocked = true;
            A._pausedForVisibility = false;
            A.resetInterlude();
            reset({ bastionMapSeen: true });
            State.passage = "BastionCentralSquare";
            A._interludeKey = "piano";
            A.sync();
            const sound = A._tracks.piano;
            assert.equal(sound.plays, 1);
            assert.equal(sound.loop, false, "Interludes remain single playbacks");
            sound.pause(); sound.ended = true; sound.currentTime = 120;
            sound.events.ended();
            assert.equal(A._interludeKey, null);
            const next = A._nextInterludeMinute;
            assert(next > setup.WorldState.absoluteMinute() + 200, "Ended interlude must schedule a cooling-off period");
            A.sync();
            assert.equal(sound.plays, 1, "The ended event cannot start an immediate replay");
            setup.WorldState.advanceClock(next - setup.WorldState.absoluteMinute() + 10);
            A._interludeKey = "piano";
            A.sync();
            assert.equal(sound.plays, 2, "A previously ended track should be rewindable on later selection");
            assert.equal(sound.currentTime, 0);
            assert.equal(sound.loop, false);
        } finally {
            A._tracks = {};
            A.resetInterlude();
            A._unlocked = false;
            context.Audio = oldAudio;
            context.settings.soupirMusicVolume = oldVolume;
            reset();
        }
    });
}
