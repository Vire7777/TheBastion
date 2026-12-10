#!/usr/bin/env node
/* v0.1.204 casino audit. Uses the ACTUAL game odds/outcome/payout code, not a
 * separate spreadsheet model. Every outcome is enumerated exactly over the
 * 100 possible rolls, then Monte Carlo checks that sampling agrees. */
import assert from "node:assert/strict";
import { loadAndValidateManifest, createBundle } from "../build/javascript-tools.mjs";
import { createRuntime, baseVariables } from "./runtime-fixture.mjs";

const runtime = createRuntime(createBundle(loadAndValidateManifest()));
const { setup, State, context } = runtime;
const casino = setup.UpperDistrict;
const originalSkill = setup.InteractionResolution.playerSkill;
const bets = [5, 10, 20, 40];
const difficulties = ["easy", "medium", "hard", "impossible"];
const games = ["ashBones", "ledgerCards"];
const skills = [0, 1, 2, 3, 4, 5, 6];
const iterations = Math.max(1000, Math.min(250000, Number(process.argv.find(x => x.startsWith("--rounds="))?.slice(9)) || 50000));
const samples = [];
const allRows = [];
let worst = { rate: -Infinity };
let minimum = { rate: Infinity };
let tested = 0;
const outcomes = new Set(["jackpot", "win", "push", "loss"]);
function exact(game, bet, odds) {
    const counts = { jackpot: 0, win: 0, push: 0, loss: 0 };
    let total = 0;
    for (let roll = 1; roll <= 100; roll += 1) {
        const outcome = casino.gamingOutcome(game, roll, odds);
        assert(outcomes.has(outcome));
        counts[outcome] += 1;
        total += casino.gamingPayout(game, outcome, bet) - bet;
    }
    assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 100);
    return { rate: total / (100 * bet), avgNet: total / 100, counts };
}
function monteCarlo(game, bet, odds, seedString) {
    // xorshift32 produces fast, repeatable draws independently of game state.
    let seed = setup.RNG.hash(seedString) || 0x6d2b79f5;
    // Precompute the 100 exact runtime outcomes only once. Repeating millions
    // of calls across the Node VM context is unnecessarily slow; lookup is
    // mathematically identical and still uses the actual game functions.
    const netForRoll = new Float64Array(101);
    for (let roll = 1; roll <= 100; roll += 1) {
        netForRoll[roll] = casino.gamingPayout(game, casino.gamingOutcome(game, roll, odds), bet) - bet;
    }
    let net = 0;
    for (let index = 0; index < iterations; index += 1) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        const roll = (seed >>> 0) % 100 + 1;
        net += netForRoll[roll];
    }
    return net / iterations;
}
try {
    for (const difficulty of difficulties) {
        context.settings.soupirDifficulty = difficulty;
        for (const skill of skills) {
            for (const fatigue of [0, 85]) {
                State.variables = baseVariables(setup, { money: 1000, day: 12, hour: 20,
                    locationId: 13, hunger: 0, thirst: 0, fatigue, stress: 0 });
                setup.InteractionResolution.playerSkill = () => skill;
                for (const game of games) {
                    const odds = casino.gamingOdds(game);
                    assert(odds && odds.jackpot + odds.win + odds.push <= 100);
                    for (const bet of bets) {
                        const computed = exact(game, bet, odds);
                        const empirical = monteCarlo(game, bet, odds, `${difficulty}:${skill}:${fatigue}:${game}:${bet}`);
                        const row = { difficulty, skill, fatigue, game, bet,
                            ...computed, sampledNet: empirical, sampledRate: empirical / bet };
                        tested += 1;
                        allRows.push(row);
                        if (row.rate > worst.rate) worst = row;
                        if (row.rate < minimum.rate) minimum = row;
                        assert(row.rate < -0.005, `house advantage not guaranteed: ${JSON.stringify(row)}`);
                        // 50,000 independent trials normally differ by <1% of a bet.
                        assert(Math.abs(row.sampledRate - row.rate) < 0.04,
                            `simulation divergent from exact odds: ${JSON.stringify(row)}`);
                        if (fatigue === 0 && bet === 20 && [0, 3, 5, 6].includes(skill)) samples.push(row);
                    }
                }
            }
        }
    }
    for (const difficulty of difficulties) {
        const easy = samples.find(x => x.game === "ashBones" && x.difficulty === difficulty && x.skill === 0);
        const other = samples.find(x => x.game === "ashBones" && x.difficulty === difficulty && x.skill === 6);
        assert.deepEqual(easy.counts, other.counts, "chance-only game cannot depend on skill");
    }
    const file = process.argv.find(x => x.startsWith("--json="))?.slice(7);
    const output = { version: loadAndValidateManifest().gameVersion, iterations, scenarios: tested,
        worst: { difficulty: worst.difficulty, skill: worst.skill, fatigue: worst.fatigue, game: worst.game, bet: worst.bet, ...exact(worst.game, worst.bet, {
            jackpot: worst.counts.jackpot, win: worst.counts.win, push: worst.counts.push }) },
        mostExpensive: { difficulty: minimum.difficulty, skill: minimum.skill, fatigue: minimum.fatigue,
            game: minimum.game, bet: minimum.bet, rate: minimum.rate },
        examples: samples.map(({difficulty,skill,game,bet,rate,avgNet,sampledNet,counts}) =>
            ({difficulty,skill,game,bet,rate,avgNet,sampledNet,counts})) };
    if (file) {
        const fs = await import("node:fs");
        fs.writeFileSync(file, JSON.stringify(output, null, 2) + "\n");
    }
    const csv = process.argv.find(x => x.startsWith("--csv="))?.slice(6);
    if (csv) {
        const fs = await import("node:fs");
        const columns = ["difficulty","skill","fatigue","game","bet","jackpot","win","push","loss","avgNet","houseEdgePct","sampledNet"];
        const lines = [columns.join(","), ...allRows.map(row => [
            row.difficulty,row.skill,row.fatigue,row.game,row.bet,
            row.counts.jackpot,row.counts.win,row.counts.push,row.counts.loss,
            row.avgNet,(-100*row.rate).toFixed(2),row.sampledNet
        ].join(","))];
        fs.writeFileSync(csv, lines.join("\n")+"\n");
    }
    console.log(`Casino v${output.version}: ${tested} exact combinations (four difficulties, 0-6 skill, healthy/tired, both games, four stakes);`);
    console.log(`${iterations.toLocaleString("en")} seeded simulated rounds each: ${(tested * iterations).toLocaleString("en")} rounds.`);
    console.log(`Worst (smallest) house edge: ${(-worst.rate * 100).toFixed(2)}% / stake; ${worst.game} (${worst.difficulty}, skill ${worst.skill}, ${worst.bet} tokens).`);
    console.log(`Highest house edge: ${(-minimum.rate * 100).toFixed(2)}% / stake.`);
    for (const s of samples.filter(x => x.game === "ledgerCards" && x.difficulty === "hard")) {
        console.log(`hard skill ${s.skill}: odds=${JSON.stringify(s.counts)} net/bet20 ${s.avgNet.toFixed(2)}; MC=${s.sampledNet.toFixed(2)}`);
    }
} finally { setup.InteractionResolution.playerSkill = originalSkill; }
