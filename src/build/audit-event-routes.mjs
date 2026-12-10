#!/usr/bin/env node
/* Architectural release gate for the shared event/cause channel.
 * Detect new code paths that bypass the task/chronicle event projections.
 * This is a static routing audit, NOT a proof that every content scene has
 * meaningful authored outcomes. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jsRoot = path.join(root, "javascript");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "build/javascript-manifest.json"), "utf8"));
const byId = new Map(manifest.modules.map((item, index) => [item.id, { ...item, index }]));
const errors = [];
const routeChecks = [
    ["event bus", "10-core/03-event-ledger.js", /setup\.EventLedger\.emit\s*=/],
    ["story outcomes", "40-world/35-context-events-system.js", /EventLedger\.contextResult/],
    ["chronicle projection", "10-core/03-personal-chronicle.js", /EventLedger\.subscribe\("chronicle"/],
    ["task projection", "40-world/10-world-system.js", /EventLedger\.subscribe\("tasks"/],
    ["NPC memories", "50-npc/42-npc-social-memory.js", /EventLedger\.emit/],
    ["delayed witnessed consequences", "50-npc/46-npc-social-aftermath.js", /EventLedger\.subscribe\("socialAftermath"/],
    ["second-hand social reports", "50-npc/48-npc-social-ripples.js", /EventLedger\.subscribe\("socialRipples"/],
    ["social report world tick", "50-npc/48-npc-social-ripples.js", /WorldTimeHooks\.register\("socialRipples"/],
    ["spontaneous aftermath", "50-npc/44-npc-initiative-events.js", /SocialAftermath\.next/],
    ["rumours and hearsay", "41-rumours/20-rumours-system.js", /EventLedger\.teach/],
    ["reputation", "55-interactions/00-interaction-resolution-system.js", /EventLedger\.emit/],
    ["NPC deaths", "10-core/00-state-access.js", /npc-death:/],
    ["interactive encounters", "10-core/04-interactive-encounter.js", /EventLedger\.emit/],
    ["Living Stories choices", "88-living-stories/00-living-stories.js", /ContextEvents\.showResult/],
    ["unified district presenter", "10-core/15-district-ui.js", /EventLedger\.observeResult/],
    ["housing incidents", "80-housing/14-housing-events.js", /EventLedger\.prepareResult/],
    ["specialized NPC display-to-observation boundary", "40-world/11-world-conversation-ui.js", /ConversationProviders\.observeRendered\s*\(/],
    ["central post-render ledger observer", "10-core/16-conversation-providers.js", /EventLedger\.observeConversationResult\s*\(/],
    ["specialized dialogue dispatcher", "40-world/11-world-conversation-ui.js", /EventLedger\.prepareConversationResult/],
    ["one-time provider disclosures", "10-core/16-conversation-providers.js", /EventLedger\.prepareConversationResult/],
    ["political decisions", "83-council-house/50-council-house-events.js", /EventLedger\.prepareResult/]
];
for (const [label, file, pattern] of routeChecks) {
    const absolute = path.join(jsRoot, file);
    if (!fs.existsSync(absolute) || !pattern.test(fs.readFileSync(absolute, "utf8"))) {
        errors.push(`Missing route: ${label} (${file})`);
    }
}
const files = [];
function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const candidate = path.join(current, entry.name);
        if (entry.isDirectory()) walk(candidate);
        else if (candidate.endsWith(".js")) files.push(candidate);
    }
}
walk(jsRoot);
for (const file of files) {
    const relative = path.relative(jsRoot, file).replaceAll(path.sep, "/");
    const contents = fs.readFileSync(file, "utf8");
    if (relative !== "40-world/10-world-system.js" && /(?:WorldState\.tasks\(\)|\.tasks)\.push\s*\(/.test(contents)) {
        errors.push(`Direct task insertion outside Tasks.upsert in ${relative}`);
    }
    if (relative !== "10-core/03-personal-chronicle.js" && /Chronicle\._append\s*\(/.test(contents)) {
        errors.push(`Direct chronicle projection bypass in ${relative}`);
    }
}
// Do not allow a new district or legacy story to silently bypass the
// display-to-ledger route. This scans ALL standard district state modules and
// ALL legacy *-events.js modules, not just the separately authored story pack.
const districtStateModules = [
    "45-central-square/20-central-square-state.js",
    "46-workshops/20-workshops-state.js",
    "47-insect-works/20-insect-works-state.js",
    "48-mycelium-works/20-mycelium-works-state.js",
    "49-communal-restaurant/20-communal-restaurant-state.js",
    "49-warehouses/20-warehouses-state.js",
    "70-infirmary/20-infirmary-state.js",
    "81-lower-district/20-lower-district-state.js",
    "82-upper-district/20-upper-district-state.js",
    "83-council-house/20-council-house-state.js",
    "84-assembly-house/20-assembly-house-state.js",
    "85-expedition-yard/20-expedition-yard-state.js",
    "86-entrance-barracks/20-entrance-barracks-state.js",
    "20-character/15-learning-system.js"
];
for (const module of districtStateModules) {
    const contents = fs.readFileSync(path.join(jsRoot, module), "utf8");
    if (!/EventLedger\.prepareResult\s*\(/.test(contents)) {
        errors.push(`Unrouted district story result: ${module}`);
    }
}
const legacyStorySources = files.filter(file => /-events\.js$/.test(file));
for (const file of legacyStorySources) {
    const contents = fs.readFileSync(file, "utf8");
    const routed = /(?:\.setResult\s*\(|ContextEvents\.|EventLedger\.prepareResult\s*\(|EventLedger\.emit\s*\(|Housing\.publishHomeEvent\s*\()/.test(contents);
    if (!routed) errors.push(`Old story module without common route: ${path.relative(jsRoot, file)}`);
}
// Calling setResult alone cannot publish anything. These presentations must
// observe the result AFTER drawing the text, including specialist modals.
const customPresenters = [
    "20-character/15-learning-system.js",
    "81-lower-district/60-lower-district-interface.js",
    "84-assembly-house/60-assembly-house-interface.js",
    "85-expedition-yard/60-expedition-yard-interface.js",
    "86-entrance-barracks/60-entrance-barracks-interface.js",
    "82-upper-district/60-upper-district-interface.js",
    "83-council-house/50-council-house-events.js"
];
for (const module of customPresenters) {
    const contents = fs.readFileSync(path.join(jsRoot, module), "utf8");
    if (!/EventLedger\.observeResult\s*\(/.test(contents)) {
        errors.push(`Unobserved special result screen: ${module}`);
    }
}
const ledger = byId.get("core.event-ledger");
const chronicle = byId.get("core.personal-chronicle");
const world = byId.get("world.world-system");
const conversationProviders = byId.get("core.conversation-providers");
if (!ledger || !chronicle || !world || ledger.index >= chronicle.index || chronicle.index >= world.index) {
    errors.push("Manifest must load EventLedger before Chronicle, then World task projections");
}
if (!conversationProviders || !ledger || !world || conversationProviders.index <= ledger.index || conversationProviders.index >= world.index) {
    errors.push("Manifest must load conversation providers after EventLedger and before World conversations");
}
// Avoid a misleading pass where the provider names exist but the dispatcher
// never calls the shared post-render observer, or invokes the ledger twice.
const providerSource = fs.readFileSync(path.join(jsRoot, "10-core/16-conversation-providers.js"), "utf8");
const worldConversationSource = fs.readFileSync(path.join(jsRoot, "40-world/11-world-conversation-ui.js"), "utf8");
if ((providerSource.match(/EventLedger\.observeConversationResult\s*\(/g) || []).length !== 1) {
    errors.push("Conversation provider must publish to EventLedger exactly once from its post-render dispatcher");
}
if ((worldConversationSource.match(/ConversationProviders\.observeRendered\s*\(/g) || []).length !== 1) {
    errors.push("World conversation renderer must use the shared post-render dispatcher exactly once");
}
if (/EventLedger\.observeConversationResult\s*\(/.test(worldConversationSource)) {
    errors.push("World conversation renderer bypasses the shared observer dispatcher");
}
console.log(`Event route audit: ${routeChecks.length} shared routes; ${districtStateModules.length} district/learning result producers; ${legacyStorySources.length} older event modules; ${customPresenters.length} special presenters; ${files.length} JS modules; ${errors.length} issue(s).`);
for (const error of errors) console.error(`FAIL ${error}`);
if (errors.length) process.exit(1);
