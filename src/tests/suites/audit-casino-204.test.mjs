/* v0.1.204: House advantage proven over ALL legal bets and difficulty levels. */
export function registerAuditCasino204Tests(h) {
    const { testAt, assert, setup, context, reset, State } = h;
    const house = setup.UpperDistrict;
    const originalSkill = setup.InteractionResolution.playerSkill;
    const gameBets = [5, 10, 20, 40];
    const levels = ["easy", "medium", "hard", "impossible"];
    const resetCasino = (hour = 20, minute = 0, money = 500) => {
        reset({ money, day: 12, hour, minute, locationId: 13, fatigue: 0, hunger: 0,
            thirst: 0, stress: 0, upperDistrict: {
                temporaryAccess: { source: "invitation", expiresAt: 999999 }
            } });
        return house.ensure();
    };
    const withOverrides = (fn) => {
        const difficulty = context.settings.soupirDifficulty;
        try { return fn(); } finally {
            context.settings.soupirDifficulty = difficulty;
            setup.InteractionResolution.playerSkill = originalSkill;
        }
    };
    function tally(game, odds, bet) {
        const outcomes = { jackpot: 0, win: 0, push: 0, loss: 0 };
        let total = 0;
        for (let roll = 1; roll <= 100; roll += 1) {
            const kind = house.gamingOutcome(game, roll, odds);
            outcomes[kind] += 1;
            total += house.gamingPayout(game, kind, bet) - bet;
        }
        return { outcomes, average: total / 100 };
    }

    testAt(1010, "casino E1: all rolls, skills, stakes and game difficulties have a proven house advantage", () => withOverrides(() => {
        for (const level of levels) {
            context.settings.soupirDifficulty = level;
            for (const rating of [0, 1, 2, 3, 4, 5, 6]) {
                setup.InteractionResolution.playerSkill = () => rating;
                for (const fatigue of [0, 85]) {
                    resetCasino();
                    setup.PlayerState.setFatigue(fatigue);
                    for (const gameId of Object.keys(house.GAMES)) {
                        const odds = house.gamingOdds(gameId);
                        assert(odds && odds.jackpot + odds.win + odds.push <= 100);
                        for (const bet of gameBets) {
                            const { average, outcomes } = tally(gameId, odds, bet);
                            assert.equal(Object.values(outcomes).reduce((sum, count) => sum + count, 0), 100);
                            assert(average < -0.005 * bet, `${gameId}:${level}:${rating}:${fatigue}:${bet} expected ${average}`);
                        }
                    }
                }
            }
        }
    }));

    testAt(1011, "casino E1: ash bones ignore both player skill and difficulty", () => withOverrides(() => {
        resetCasino();
        const baseline = house.gamingOdds("ashBones");
        for (const level of levels) {
            context.settings.soupirDifficulty = level;
            for (const rating of [0, 3, 6]) {
                setup.InteractionResolution.playerSkill = () => rating;
                assert.deepEqual(house.gamingOdds("ashBones"), baseline);
            }
        }
        assert.equal(tally("ashBones", baseline, 20).average, -2.4);
    }));

    testAt(1012, "casino E1: mastering ledger cards measurably improves chance, never makes it a living", () => withOverrides(() => {
        resetCasino();
        context.settings.soupirDifficulty = "hard";
        const odds = [];
        for (const rating of [0, 1, 2, 3, 4, 5, 6]) {
            setup.InteractionResolution.playerSkill = () => rating;
            odds.push(house.gamingOdds("ledgerCards"));
        }
        const favourable = row => row.jackpot + row.win;
        for (let index = 1; index < odds.length; index += 1) {
            assert(favourable(odds[index]) > favourable(odds[index - 1]));
        }
        assert(favourable(odds[6]) - favourable(odds[0]) >= 20);
        assert(tally("ledgerCards", odds[6], 20).average > tally("ledgerCards", odds[0], 20).average);
        assert(tally("ledgerCards", odds[6], 20).average < 0);
    }));

    testAt(1013, "casino E1: impossible difficulty and severe exhaustion never improve ledger odds", () => withOverrides(() => {
        resetCasino();
        setup.InteractionResolution.playerSkill = () => 5;
        context.settings.soupirDifficulty = "easy";
        const easy = house.gamingOdds("ledgerCards");
        context.settings.soupirDifficulty = "impossible";
        const impossible = house.gamingOdds("ledgerCards");
        assert(easy.jackpot + easy.win >= impossible.jackpot + impossible.win);
        setup.PlayerState.setFatigue(90);
        setup.PlayerState.setStress(90);
        const exhausted = house.gamingOdds("ledgerCards");
        assert(exhausted.jackpot + exhausted.win < impossible.jackpot + impossible.win);
    }));

    testAt(1014, "casino E1: every accepted outcome changes cash by payout minus the single stake", () => withOverrides(() => {
        const originalPerform = house.perform;
        const originalRefresh = setup.Navigation.refresh;
        const originalRoll = setup.RNG.int;
        const originalAccess = house.hasAccess;
        try {
            house.perform = () => ({ interrupted: false, elapsedMinutes: 30 });
            setup.Navigation.refresh = () => null;
            house.hasAccess = () => true;
            setup.InteractionResolution.playerSkill = () => 4;
            context.settings.soupirDifficulty = "hard";
            for (const gameId of ["ashBones", "ledgerCards"]) {
                for (const kind of ["jackpot", "win", "push", "loss"]) {
                    const state = resetCasino();
                    const odds = house.gamingOdds(gameId);
                    const thresholds = {
                        jackpot: 1,
                        win: odds.jackpot + 1,
                        push: odds.jackpot + odds.win + 1,
                        loss: 100
                    };
                    if (gameId === "ashBones" && kind === "push") continue;
                    const before = setup.Economy.tokens();
                    const roll = thresholds[kind];
                    setup.RNG.int = (a, b, channel) => {
                        assert.equal(channel, "upper-gaming");
                        assert.equal(a, 1); assert.equal(b, 100);
                        return roll;
                    };
                    const result = house.playGame(gameId, 20);
                    assert.equal(result, true, `${gameId}:${kind}`);
                    assert.equal(setup.Economy.tokens() - before, house.gamingPayout(gameId, kind, 20) - 20);
                    assert.equal(state.gaming.totalWagered, 20);
                    assert.equal(state.gaming.wins, Number(kind === "win" || kind === "jackpot"));
                    assert.equal(state.gaming.pushes, Number(kind === "push"));
                    assert.equal(state.gaming.losses, Number(kind === "loss"));
                    assert.equal(state.gaming.lastResult.values.bet, 20);
                }
            }
        } finally {
            house.perform = originalPerform;
            setup.Navigation.refresh = originalRefresh;
            setup.RNG.int = originalRoll;
            house.hasAccess = originalAccess;
        }
    }));

    testAt(1015, "casino E1: no illegal bet, out-of-hours hand, unauthorised player or overtime hand can consume money", () => withOverrides(() => {
        const originalAccess = house.hasAccess;
        const originalPerform = house.perform;
        let called = 0;
        try {
            house.perform = () => { called += 1; return { interrupted: false }; };
            house.hasAccess = () => true;
            for (const [hour, minute] of [[17, 45], [1, 45], [2, 0], [7, 0]]) {
                const state = resetCasino(hour, minute);
                const before = setup.Economy.tokens();
                assert.equal(house.canStartGamingRound(), false);
                assert.equal(house.playGame("ledgerCards", 20), false);
                assert.equal(setup.Economy.tokens(), before);
                assert.equal(state.gaming.totalWagered, 0);
            }
            resetCasino(1, 30);
            assert.equal(house.canStartGamingRound(), true);
            resetCasino();
            house.hasAccess = () => false;
            assert.equal(house.playGame("ledgerCards", 20), false);
            house.hasAccess = () => true;
            assert.equal(house.playGame("ledgerCards", 40), false, "40 requires standing >= 20");
            assert.equal(house.playGame("ledgerCards", 15), false);
            assert.equal(house.playGame("ledgerCards", -5), false);
            assert.equal(house.playGame("ledgerCards", Number.NaN), false);
            assert.equal(house.playGame("fakeGame", 20), false);
            assert.equal(called, 0);
        } finally { house.hasAccess = originalAccess; house.perform = originalPerform; }
    }));

    testAt(1016, "casino E1: interrupted gambling refunds exactly and never draws a random outcome", () => {
        const originalPerform = house.perform;
        const originalRefresh = setup.Navigation.refresh;
        const originalRoll = setup.RNG.int;
        const originalAccess = house.hasAccess;
        const originalFinalize = setup.Survival.finalizeInterruptedActivity;
        try {
            const state = resetCasino();
            house.hasAccess = () => true;
            house.perform = () => ({ interrupted: true, elapsedMinutes: 10 });
            setup.Navigation.refresh = () => null;
            setup.Survival.finalizeInterruptedActivity = () => null;
            setup.RNG.int = () => { throw new Error("interruption must not draw RNG"); };
            const balance = setup.Economy.tokens();
            assert.equal(house.playGame("ledgerCards", 20), false);
            assert.equal(setup.Economy.tokens(), balance);
            assert.equal(state.gaming.totalWagered, 0);
            assert.equal(state.gaming.wins + state.gaming.losses + state.gaming.pushes, 0);
        } finally {
            house.perform = originalPerform;
            setup.Navigation.refresh = originalRefresh;
            setup.RNG.int = originalRoll;
            house.hasAccess = originalAccess;
            setup.Survival.finalizeInterruptedActivity = originalFinalize;
        }
    });

    testAt(1017, "casino E1: seeded upper-gaming rolls survive state snapshots without rerolling", () => {
        resetCasino();
        const first = setup.RNG.int(1, 100, "upper-gaming");
        const snapshot = JSON.parse(JSON.stringify(State.variables));
        const second = setup.RNG.int(1, 100, "upper-gaming");
        State.variables = snapshot;
        assert.equal(setup.RNG.int(1, 100, "upper-gaming"), second);
        assert(Number.isInteger(first) && first >= 1 && first <= 100);
    });
}
