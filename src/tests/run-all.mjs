#!/usr/bin/env node
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");

function run(label, args) {
    return new Promise((resolve, reject) => {
        console.log(`\n=== ${label} ===`);
        const child = spawn(process.execPath, args, { cwd: SRC, stdio: "inherit" });
        child.once("error", reject);
        child.once("exit", (code, signal) => {
            if (signal) return reject(new Error(`${label} terminated by signal ${signal}`));
            if (code !== 0) return reject(new Error(`${label} failed with exit code ${code}`));
            resolve();
        });
    });
}

try {
    await run("Architecture validation", ["build/validate-javascript.mjs"]);
    await run("Functional and regression suite", ["tests/run-tests.mjs"]);
    console.log("\nCore regression gate passed.");
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
}
