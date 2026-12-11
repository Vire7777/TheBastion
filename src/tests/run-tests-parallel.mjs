#!/usr/bin/env node
/*
 * Runs run-tests.mjs in several Node processes at once and merges the result.
 *
 *   node tests/run-tests-parallel.mjs            full suite (~2 950 tests)
 *   node tests/run-tests-parallel.mjs --fast     everyday suite: skips the long
 *                                                 simulations in slow-tests.json
 *   node tests/run-tests-parallel.mjs --workers 8
 *   node tests/run-tests-parallel.mjs --record-timings
 *        full suite, then rewrites slow-tests.json from the measured durations
 *
 * TEST_FILTER still works. Each worker runs one shard (TEST_SHARD_INDEX of
 * TEST_SHARD_COUNT); shards are already used by the release gates.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const args = process.argv.slice(2);
const option = name => { const index = args.indexOf(`--${name}`); return index < 0 ? null : args[index + 1]; };
const fast = args.includes("--fast");
const recordTimings = args.includes("--record-timings");
if (fast && recordTimings) { console.error("--record-timings measures the full suite; do not combine it with --fast."); process.exit(2); }
/* Each worker loads the whole game (~1 GB of memory at peak). */
const memoryWorkers = Math.max(1, Math.floor(os.freemem() / 1.2e9));
const workers = Math.max(1, Number(option("workers")) || Math.min(16, Math.max(1, os.cpus().length - 2), memoryWorkers));
/* Tests slower than this many milliseconds are left out of --fast. */
const SLOW_MS = Number(option("slow-ms")) || 1500;
const timingDir = fs.mkdtempSync(path.join(os.tmpdir(), "soupir-timings-"));
const started = Date.now();

function runShard(index) {
    return new Promise(resolve => {
        const env = { ...process.env, TEST_SHARD_COUNT: String(workers), TEST_SHARD_INDEX: String(index),
            TEST_PROFILE: fast ? "fast" : "full", TEST_START: "0", TEST_LIMIT: "0" };
        if (recordTimings) env.TEST_TIMINGS_OUT = path.join(timingDir, `shard-${index}.json`);
        const child = spawn(process.execPath, ["--max-old-space-size=4096", path.join(HERE, "run-tests.mjs")], { cwd: SRC, env });
        let output = "";
        child.stdout.on("data", chunk => { output += chunk; });
        child.stderr.on("data", chunk => { output += chunk; });
        child.on("exit", code => resolve({ index, code, output }));
    });
}

console.log(`Running ${fast ? "fast" : "full"} suite in ${workers} parallel workers...`);
const results = await Promise.all(Array.from({ length: workers }, (_, index) => runShard(index)));
let passed = 0, failed = 0, crashed = 0;
for (const result of results) {
    const summary = result.output.match(/Tests: (\d+) passed, (\d+) failed/);
    if (summary) { passed += Number(summary[1]); failed += Number(summary[2]); }
    else { crashed += 1; console.error(`\nShard ${result.index} stopped without a summary (exit ${result.code}):\n${result.output.slice(-3000)}`); }
    /* Print each failure with the lines that explain it. */
    const lines = result.output.split(/\r?\n/);
    lines.forEach((line, i) => {
        if (!line.startsWith("FAIL  ")) return;
        console.error(line);
        for (let j = i + 1; j < lines.length && j <= i + 12 && !/^(PASS|FAIL)  /.test(lines[j]); j += 1) console.error(lines[j]);
    });
}
const seconds = Math.round((Date.now() - started) / 1000);
console.log(`\nTests: ${passed} passed, ${failed} failed${crashed ? `, ${crashed} shard(s) crashed` : ""} in ${Math.floor(seconds / 60)} min ${seconds % 60} s (${fast ? "fast" : "full"} suite, ${workers} workers).`);

if (recordTimings && !failed && !crashed) {
    const timings = fs.readdirSync(timingDir).flatMap(file => JSON.parse(fs.readFileSync(path.join(timingDir, file), "utf8")));
    const slow = timings.filter(entry => entry.ms >= SLOW_MS).sort((a, b) => b.ms - a.ms);
    const totalMs = timings.reduce((sum, entry) => sum + entry.ms, 0);
    const slowMs = slow.reduce((sum, entry) => sum + entry.ms, 0);
    fs.writeFileSync(path.join(HERE, "slow-tests.json"), JSON.stringify({
        description: `Tests taking at least ${SLOW_MS} ms, left out of the fast suite. Regenerate with: node tests/run-tests-parallel.mjs --record-timings`,
        thresholdMs: SLOW_MS, measuredTests: timings.length, slowTests: slow.length,
        slowShareOfTotalTime: Number((slowMs / Math.max(1, totalMs)).toFixed(3)),
        tests: slow
    }, null, 2) + "\n");
    console.log(`slow-tests.json: ${slow.length} of ${timings.length} tests are slow (${Math.round(100 * slowMs / Math.max(1, totalMs))}% of the total test time).`);
}
fs.rmSync(timingDir, { recursive: true, force: true });
process.exit(failed || crashed ? 1 : 0);
