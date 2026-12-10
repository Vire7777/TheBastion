#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readGameVersion } from "../build/javascript-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const PROJECT = path.resolve(SRC, "..");
const NODE = process.execPath;
const shardCount = Math.max(1, Number(process.env.RELEASE_TEST_SHARDS) || 4);
const fullBalance = process.argv.includes("--full-balance");
// In sandboxes without a reachable HTTP origin, execute the same compiled
// SugarCube HTML inside a real Chromium about:blank page via DevTools.
// This is not a substitute for durable-origin F5 or Android WebView testing.
const browserSmokeIsolated = process.env.RELEASE_BROWSER_SMOKE === "isolated";
// Explicit opt-in for a REAL HTTP origin + full-page reload with genuine Web Storage.
// Never mark this as passing when the browser is blocked by managed URL policies.
const requirePersistentF5 = process.env.RELEASE_REQUIRE_F5 === "1" || process.argv.includes("--require-persistent-origin");
const requireIntegration = process.argv.includes("--require-integration") || process.env.RELEASE_REQUIRE_INTEGRATION === "1";
const tweego = String(process.env.TWEEGO_BIN || "").trim();
const chromiumCandidates = [
    String(process.env.CHROMIUM_BIN || "").trim(),
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"
].filter(Boolean);
const chromium = chromiumCandidates.find(candidate => {
    try { return fs.existsSync(candidate); } catch { return false; }
}) || "";
const storyOutput = path.resolve(process.env.RELEASE_STORY_HTML || path.join(PROJECT, "build", "SoupirTheBastion.html"));
const gameVersion = readGameVersion();

function run(label, args, options = {}) {
    process.stdout.write(`\n=== ${label} ===\n`);
    const result = spawnSync(args[0], args.slice(1), {
        cwd: SRC,
        env: { ...process.env, ...(options.env || {}) },
        encoding: "utf8",
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        console.error(`Release gate failed during: ${label}`);
        process.exit(result.status || 1);
    }
}

function runAsync(label, args, options = {}) {
    return new Promise((resolve, reject) => {
        process.stdout.write(`\n=== ${label} ===\n`);
        const child = spawn(args[0], args.slice(1), {
            cwd: SRC,
            env: { ...process.env, ...(options.env || {}) },
            stdio: "inherit"
        });
        child.on("error", reject);
        child.on("exit", code => code === 0 ? resolve() : reject(new Error(`${label} exited with ${code}`)));
    });
}

run("Architecture validation", [NODE, "build/validate-javascript.mjs"]);
try {
    await Promise.all(Array.from({ length: shardCount }, (_, shardIndex) => runAsync(
        `Deterministic regression shard ${shardIndex + 1}/${shardCount}`,
        [NODE, "tests/run-tests.mjs"],
        { env: { TEST_SHARD_COUNT: String(shardCount), TEST_SHARD_INDEX: String(shardIndex), TEST_FILTER: "", TEST_START: "0", TEST_LIMIT: "0" } }
    )));
} catch (error) {
    console.error(`Release gate failed during deterministic regression: ${error.message}`);
    process.exit(1);
}
run("Deterministic JavaScript bundle", [NODE, "build/build-javascript.mjs"]);

if (tweego) {
    const buildArgs = [NODE, "build/build-story.mjs", "--tweego", tweego, "--output", storyOutput];
    if (process.env.TWEGO_PATH) buildArgs.push("--storyformats", process.env.TWEGO_PATH);
    if (process.env.BASTION_ASSETS_DIR) buildArgs.push("--assets", process.env.BASTION_ASSETS_DIR);
    if (process.env.BASTION_FAVICON) buildArgs.push("--favicon", process.env.BASTION_FAVICON);
    run("Full Tweego story build", buildArgs);
    if (chromium) {
        if (browserSmokeIsolated) {
            console.warn("Release smoke uses isolated Chromium; persistent-origin reload is not covered.");
        }
        const smokeScript = browserSmokeIsolated ? "tests/browser-smoke-isolated.mjs" : "tests/browser-smoke.mjs";
        run(`Automated Chromium browser smoke (${browserSmokeIsolated ? "isolated" : "HTTP"})`,
            [NODE, smokeScript, "--html", storyOutput, "--chromium", chromium, "--expect-version", gameVersion]);
        if (requirePersistentF5) {
            run("Persistent-origin real Chromium reload + manual save", [NODE, "tests/browser-save-reload.mjs", "--html", storyOutput, "--browser", chromium, "--expect-version", gameVersion]);
        } else console.warn("Persistent-origin F5 and real Web Storage remain UNTESTED: set RELEASE_REQUIRE_F5=1 on a browser without URL restrictions.");
    } else if (requireIntegration || requirePersistentF5) {
        console.error("Release integration is required but Chromium was not found. Set CHROMIUM_BIN.");
        process.exit(1);
    } else {
        console.warn("Integration notice: Tweego build completed, but Chromium was not found; browser smoke skipped.");
    }
} else if (requireIntegration || requirePersistentF5) {
    console.error("Release integration is required but Tweego was not configured. Set TWEEGO_BIN (and TWEGO_PATH when needed).");
    process.exit(1);
} else {
    console.warn("Integration notice: TWEEGO_BIN is not set; full story build and browser smoke were skipped. Use --require-integration for a release environment that must provide them.");
}

try {
    await Promise.all([
        ["30-day established medium simulation", "medium", "established", null],
        ["30-day established hard simulation", "hard", "established", null],
        ["30-day newcomer easy survival gate", "easy", "newcomer", "0"],
        ["30-day newcomer medium survival gate", "medium", "newcomer", "0"],
        ["30-day newcomer hard survival gate", "hard", "newcomer", "0"]
    ].map(([label, difficulty, profile, maxDeathRate]) => {
        const args = [NODE, "tests/long-run-simulation.mjs", "--days", "30", "--difficulty", difficulty, "--profile", profile, "--runs", "1", "--summary-only"];
        if (maxDeathRate !== null) args.push("--max-death-rate", maxDeathRate);
        return runAsync(label, args);
    }));
} catch (error) {
    console.error(`Release gate failed during representative simulation: ${error.message}`);
    process.exit(1);
}

if (fullBalance) {
    run("30/60/100-day multi-system balance matrix", [
        NODE, "tests/long-run-simulation.mjs", "--runs", "1", "--summary-only"
    ]);
}

console.log("\nREFERENCE RELEASE GATE PASSED");
console.log(fullBalance
    ? "Architecture, all deterministic tests, bundle build, configured Tweego/Chromium integration, newcomer survival gates, established references and the full 30/60/100-day balance matrix completed successfully."
    : "Architecture, all deterministic tests, bundle build, configured Tweego/Chromium integration, newcomer easy/medium/hard survival gates and established medium/hard reference simulations completed successfully.");
console.log("Use --full-balance after balance/systemic changes or for milestone audits.");
