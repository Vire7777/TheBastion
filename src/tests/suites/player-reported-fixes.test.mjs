/* Fixes for problems reported by the author while playing v0.4.0 on a phone:
 * frozen windows after the phone slept, a locked scene that crashes while
 * drawing, doubled action results, the gazette's "shortage of the social
 * climate" and the counter line in the underworld boss's interview. */
export function registerPlayerReportedFixesTests(h) {
    const { testAt, assert, setup, context, reset } = h;
    let order = 0;
    const test = (name, fn) => testAt(495000 + (++order), `player fixes: ${name}`, fn);

    test("a click made after the phone slept is dated on the wall clock, not swallowed", () => {
        const saved = context.performance;
        try {
            // The monotonic clock stopped for ten minutes while the screen was off:
            // timeOrigin + timeStamp lags Date.now by those ten minutes.
            context.performance = { now: () => 5000, timeOrigin: Date.now() - 10 * 60 * 1000 - 5000 };
            const epoch = setup.GameModal.eventEpoch({ timeStamp: 4900 });
            assert(Math.abs(epoch - (Date.now() - 100)) < 50, `click dated ${Date.now() - epoch} ms ago`);
            // A guard set right now ends 275 ms later; a click 400 ms later passes it.
            setup.GameModal._transitionUntil = Date.now() - 1;
            assert(setup.GameModal.eventEpoch({ timeStamp: 4999 }) >= setup.GameModal._transitionUntil);
        } finally { context.performance = saved; setup.GameModal._transitionUntil = 0; }
    });

    test("legacy epoch timestamps and missing clocks still give a sane time", () => {
        const stamp = Date.now() - 30;
        assert.equal(setup.GameModal.eventEpoch({ timeStamp: stamp }), stamp);
        const now = Date.now();
        assert(setup.GameModal.eventEpoch({}) >= now);
    });

    test("the social climate has its own gazette and street wording in four languages", () => {
        const T = setup.translations;
        ["abundant", "favorable", "normal", "strained", "shortage", "crisis"].forEach(severity => {
            ["gazette", "street"].forEach(kind => {
                const key = `rumour.economy.${kind}.social.${severity}`;
                ["en", "fr", "es", "hu"].filter(lang => T[lang] && Object.keys(T[lang]).length > 100).forEach(lang =>
                    assert.equal(typeof T[lang][key], "string", `${lang} ${key}`));
            });
        });
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/41-rumours/20-rumours-system.js"), "utf8");
        assert.match(source, /sector === "social" \? `rumour\.economy\.gazette\.social\.\$\{severity\}`/);
        assert(!/pénurie/.test(T.fr["rumour.economy.gazette.social.crisis"] || ""));
    });

    test("a failed underworld job told by its own scene adds no generic second result", () => {
        reset();
        const U = setup.UnderworldCareer;
        const calls = [];
        const original = U.message;
        U.message = (key) => calls.push(key);
        try {
            U.failOperation({ id: 1 }, null, "courier", { quiet: true });
            assert.deepEqual(calls, []);
            U.failOperation({ id: 2 }, null, "burglary");
            assert.deepEqual(calls, ["underworld.mission.failed"]);
        } finally { U.message = original; }
    });

    test("the burglary folds the mission notice into its own result", () => {
        const U = setup.UnderworldCareer;
        const saved = setup.ActionResults._transaction;
        const generic = { key: "underworld.mission.ready", text: "Report with 5 tokens.", _identity: "g" };
        const scene = { key: "underworld.burglary.success", text: "You close the door.", extra: "" };
        setup.ActionResults._transaction = { results: [generic, scene], identities: new Set(["g"]) };
        try {
            assert(U.foldMissionNotice("underworld.mission.ready", "underworld.burglary.success", true));
            const results = setup.ActionResults._transaction.results;
            assert.equal(results.length, 1);
            assert.equal(results[0].extra, "Report with 5 tokens.");
        } finally { setup.ActionResults._transaction = saved; }
    });

    test("the boss's interview no longer prints the counter line", () => {
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/81-lower-district/underworld/41-underworld-career.js"), "utf8");
        const start = source.indexOf("U.renderMission = function");
        const body = source.slice(start, source.indexOf("U.renderText = function", start));
        assert(start > 0 && !body.includes("underworld.meeting.status"));
    });

    test("a Council vote held while the player is elsewhere is not their action's result", () => {
        reset();
        const politics = setup.CouncilHouse.ensurePolitics();
        assert(politics.proposal, "a weekly proposal exists");
        politics.proposal.status = "debate";
        setup.WorldState.setLocationId(10);
        setup.CouncilHouse.resolvePoliticalVote(politics);
        assert.equal(politics.lastResult && politics.lastResult.background, true);
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/10-core/15-district-ui.js"), "utf8");
        assert.match(source, /current\.background === true\) return;/);
    });

    test("a scene that crashes while drawing leaves a window that can be closed", () => {
        const source = h.fs.readFileSync(h.path.join(h.SRC, "javascript/40-world/10-world-system.js"), "utf8");
        const open = source.slice(source.indexOf("setup.GameModal.open = function"));
        assert.match(open, /try \{\s*renderContent\(content\);\s*\} catch \(error\)/);
        assert.match(open, /setup\.GameModal\._locked = false;/);
        ["en", "fr"].forEach(lang => assert.equal(typeof setup.translations[lang]["modal.renderError"], "string"));
    });
}
