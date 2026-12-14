#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readGameVersion } from "../build/javascript-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const PROJECT = path.resolve(SRC, "..");
const args = process.argv.slice(2);
const options = {
    html: path.resolve(PROJECT, "build", "SoupirTheBastion.html"),
    chromium: process.env.CHROMIUM_BIN || "",
    expectVersion: readGameVersion(),
    timeout: 15000
};
for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (key === "--html") options.html = path.resolve(value || "");
    else if (key === "--chromium") options.chromium = path.resolve(value || "");
    else if (key === "--expect-version") options.expectVersion = String(value || "");
    else if (key === "--timeout") options.timeout = Math.max(1000, Number(value) || 15000);
    else {
        console.error(`Unknown or incomplete argument: ${key}`);
        process.exit(2);
    }
    index += 1;
}

const candidates = [options.chromium, "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].filter(Boolean);
options.chromium = candidates.find(candidate => fs.existsSync(candidate)) || "";
if (!options.chromium) {
    console.error("Browser smoke failed: Chromium was not found. Pass --chromium or set CHROMIUM_BIN.");
    process.exit(2);
}
if (!fs.existsSync(options.html)) {
    console.error(`Browser smoke failed: HTML does not exist: ${options.html}`);
    process.exit(2);
}

const root = path.dirname(options.html);
const server = http.createServer((request, response) => {
    const url = new URL(request.url || "/", "http://127.0.0.1");
    const relative = decodeURIComponent(url.pathname === "/" ? `/${path.basename(options.html)}` : url.pathname);
    const filePath = path.resolve(root, `.${relative}`);
    if (!filePath.startsWith(root + path.sep) && filePath !== root) {
        response.writeHead(403); response.end("Forbidden"); return;
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        response.writeHead(404); response.end("Not found"); return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon" })[ext] || "application/octet-stream";
    response.writeHead(200, { "Content-Type": type });
    fs.createReadStream(filePath).pipe(response);
});

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
async function waitFor(predicate, timeout, interval = 50) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const result = await predicate();
        if (result) return result;
        await sleep(interval);
    }
    return null;
}

let browser = null;
let userDir = null;
let socket = null;
try {
    await new Promise((resolve, reject) => {
        server.listen(0, "127.0.0.1", error => error ? reject(error) : resolve());
    });
    const port = server.address().port;
    const url = process.env.BROWSER_SMOKE_FILE_URL === "1"
        ? pathToFileURL(options.html).href
        : `http://127.0.0.1:${port}/${encodeURIComponent(path.basename(options.html))}`;
    userDir = fs.mkdtempSync(path.join(os.tmpdir(), "bastion-browser-smoke-"));
    browser = spawn(options.chromium, [
        "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--hide-scrollbars",
        "--window-size=1280,900",
        `--user-data-dir=${userDir}`, "--remote-debugging-port=0", url
    ], { stdio: ["ignore", "pipe", "pipe"] });

    const activePortFile = path.join(userDir, "DevToolsActivePort");
    /* Chrome may still be writing the file (EBUSY on Windows): retry on the next poll. */
    const readActivePort = () => { try { return fs.existsSync(activePortFile) && fs.readFileSync(activePortFile, "utf8").trim(); } catch { return false; } };
    const active = await waitFor(readActivePort, options.timeout);
    if (!active) throw new Error("Chromium did not expose a DevTools port.");
    const [debugPort] = String(active).split(/\r?\n/);
    const targets = await waitFor(async () => {
        try {
            const response = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
            const list = await response.json();
            return list.find(target => target.type === "page" && target.webSocketDebuggerUrl) || null;
        } catch { return null; }
    }, options.timeout);
    if (!targets) throw new Error("No Chromium page target became available.");

    socket = new WebSocket(targets.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve, { once: true });
        socket.addEventListener("error", reject, { once: true });
    });
    let serial = 0;
    const pending = new Map();
    const problems = [];
    socket.addEventListener("message", event => {
        const message = JSON.parse(event.data);
        if (message.id && pending.has(message.id)) {
            const { resolve, reject } = pending.get(message.id); pending.delete(message.id);
            if (message.error) reject(new Error(message.error.message)); else resolve(message.result || {});
            return;
        }
        if (message.method === "Runtime.exceptionThrown") problems.push(`pageerror: ${message.params?.exceptionDetails?.text || "exception"}`);
        /* SugarCube 2.30 bundles FileSaver, which listens to "unload" to free
         * export URLs. Recent Chrome refuses unload listeners and logs this;
         * it has no effect on the game. */
        const knownHarmless = /Permissions policy violation: unload is not allowed/;
        if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params?.entry?.level)
            && !knownHarmless.test(message.params.entry.text || "")) problems.push(`${message.params.entry.level}: ${message.params.entry.text}`);
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++serial; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
    });
    await call("Runtime.enable");
    await call("Log.enable");
    await call("Page.enable");
    /* Same world on every run: the game seeds its random generator from
     * crypto.getRandomValues, so give the page a fixed sequence and reload. */
    await call("Page.addScriptToEvaluateOnNewDocument", { source: `(() => {
        let state = 0x5eed1234;
        crypto.getRandomValues = function (array) {
            for (let i = 0; i < array.length; i += 1) { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; array[i] = state; }
            return array;
        };
    })();` });
    await call("Page.reload", { ignoreCache: true });
    await sleep(500);

    const ready = await waitFor(async () => {
        const result = await call("Runtime.evaluate", { expression: "document.readyState === 'complete' && document.body && document.body.innerText.length > 0", returnByValue: true });
        return result.result?.value === true;
    }, options.timeout);
    if (!ready) throw new Error("Story page did not reach a complete rendered state.");
    /* Scripted clicks follow each other within milliseconds. The game ignores
     * such clicks on purpose (misclick and double-click guards, ~0.65 s), so
     * this test turns those two delays off; it checks game flow, not them. */
    await call("Runtime.evaluate", { expression: "SugarCube.setup.GameModal.CLICK_TRANSITION_MS = 0; SugarCube.setup.DistrictUI.TIMED_ACTION_GUARD248 = 0; SugarCube.setup.GameModal.guardTransition = function () {}; true", returnByValue: true });
    await sleep(500);

    const evaluated = await call("Runtime.evaluate", {
        expression: `(() => ({
            title: document.title,
            body: document.body.innerText,
            sugarcube: typeof SugarCube !== 'undefined' && SugarCube.version ? String(SugarCube.version) : null,
            gameVersion: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? String(SugarCube.Scripting.evalJavaScript('setup.GAME_VERSION') || '') : '',
            language: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? SugarCube.Scripting.evalJavaScript('setup.getLanguage()') : null,
            languageName: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? SugarCube.Scripting.evalJavaScript('setup.getLanguageName()') : null,
            hasGameModal: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? SugarCube.Scripting.evalJavaScript('!!setup.GameModal && typeof setup.GameModal.open === \"function\"') : false,
            hasDistrictUI: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? SugarCube.Scripting.evalJavaScript('!!setup.DistrictUI') : false,
            hasPublicEvents: typeof SugarCube !== 'undefined' && SugarCube.Scripting ? SugarCube.Scripting.evalJavaScript('!!setup.PublicEvents') : false
        }))()`,
        returnByValue: true
    });
    const info = evaluated.result?.value || {};
    if (!/SOUPIR: The Bastion/i.test(String(info.title || ""))) throw new Error(`Unexpected page title: ${info.title}`);
    if (options.expectVersion && String(info.gameVersion || "") !== options.expectVersion) {
        throw new Error(`Expected runtime version ${options.expectVersion}, got ${info.gameVersion || "missing"}.`);
    }
    if (!info.hasGameModal || !info.hasDistrictUI || !info.hasPublicEvents) {
        throw new Error("Shared browser runtime services did not all initialize.");
    }

    const originalLanguage = info.language || "en";
    const originalLanguageName = info.languageName || "English";
    const languageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const before = setup.getLanguage();
            await setup.setLanguage('Español');
            const spanish = setup.getLanguage();
            const translated = setup.t('ui.game.inventory');
            const spanishPack = setup.LanguagePacks.isReady('es');
            await setup.setLanguage(${JSON.stringify(originalLanguageName)});
            return { before, spanish, restored: setup.getLanguage(), translated, spanishPack };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const languageInfo = languageCheck.result?.value || {};
    if (languageInfo.spanish !== "es" || languageInfo.restored !== originalLanguage || !String(languageInfo.translated || "").trim()
        || languageInfo.spanishPack !== true) {
        throw new Error("Real browser language switching failed.");
    }

    const modalCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.open('Browser smoke', content => {
                const p = document.createElement('p');
                p.id = 'browser-smoke-modal-content';
                p.textContent = 'integration-ok';
                content.appendChild(p);
            });
            const dialog = document.querySelector('.soupir-modal[role="dialog"]');
            const content = document.querySelector('#browser-smoke-modal-content');
            const result = {
                present: !!dialog && !!content,
                ariaModal: dialog && dialog.getAttribute('aria-modal'),
                bodyLocked: document.body.classList.contains('soupir-modal-open')
            };
            setup.GameModal.close({ silent: true });
            result.closed = !document.querySelector('.soupir-modal-backdrop') && !document.body.classList.contains('soupir-modal-open');
            return result;
        })()`)})`,
        returnByValue: true
    });
    const modalInfo = modalCheck.result?.value || {};
    if (!modalInfo.present || modalInfo.ariaModal !== "true" || !modalInfo.bodyLocked || !modalInfo.closed) {
        throw new Error("Real browser modal open/close integration failed.");
    }

    const layoutCheck = await call("Runtime.evaluate", {
        expression: `(() => {
            const summary = className => {
                const host = document.createElement('section');
                host.className = 'central-summary ' + className;
                for (let i = 0; i < 4; i += 1) {
                    const row = document.createElement('div');
                    row.className = 'central-info-row';
                    const label = document.createElement('span');
                    label.className = 'central-info-label';
                    label.textContent = 'Label ' + i;
                    const value = document.createElement('strong');
                    value.textContent = 'Value ' + i;
                    row.append(label, value);
                    host.appendChild(row);
                }
                document.body.appendChild(host);
                const hostStyle = getComputedStyle(host);
                const rowStyle = getComputedStyle(host.firstElementChild);
                const result = {
                    display: hostStyle.display,
                    gridTemplateColumns: hostStyle.gridTemplateColumns,
                    columns: hostStyle.gridTemplateColumns.split(/\\s+/).filter(Boolean).length,
                    rowDisplay: rowStyle.display,
                    rowJustify: rowStyle.justifyContent
                };
                host.remove();
                return result;
            };
            const dialog = document.createElement('section');
            dialog.className = 'soupir-modal inventory-modal';
            const inventory = document.createElement('div');
            inventory.className = 'soupir-modal-content inventory-screen';
            /* Since v0.3.76 the dossier window keeps a fixed height (90% of the
             * screen); fill it with more cards than fit, as a full bag does. */
            for (let i = 0; i < 16; i += 1) {
                const card = document.createElement('section');
                card.className = 'inventory-section';
                card.style.minHeight = '120px';
                inventory.appendChild(card);
            }
            dialog.appendChild(inventory);
            document.body.appendChild(dialog);
            const inventoryStyle = getComputedStyle(inventory);
            const inventoryResult = {
                overflowY: inventoryStyle.overflowY,
                scrollable: inventory.scrollHeight > inventory.clientHeight
            };
            dialog.remove();
            return {
                viewport: { width: window.innerWidth, height: window.innerHeight, narrow720: matchMedia('(max-width: 720px)').matches },
                barracks: summary('barracks-summary'),
                expedition: summary('expedition-summary'),
                upper: summary('upper-summary'),
                inventory: inventoryResult
            };
        })()`,
        returnByValue: true
    });
    const layoutInfo = layoutCheck.result?.value || {};
    for (const key of ["barracks", "expedition", "upper"]) {
        const entry = layoutInfo[key] || {};
        if (entry.columns !== 2 || entry.rowDisplay !== "flex" || entry.rowJustify !== "space-between") {
            throw new Error(`Real browser ${key} summary layout is not the expected two-pair title/value grid: ${JSON.stringify(entry)} viewport=${JSON.stringify(layoutInfo.viewport)}`);
        }
    }
    if (layoutInfo.inventory?.overflowY !== "auto" || !layoutInfo.inventory?.scrollable) {
        throw new Error("Real browser inventory modal is not vertically scrollable inside its frame.");
    }

    const passageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            /* The adult gate sends every passage back to Intro until the
             * player has confirmed their age, as a real player would. */
            localStorage.setItem(setup.AgeGate.STORAGE_KEY, "confirmed");
            setup.Economy.setTokens(50);
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('infirmaryAssessmentComplete', true);
            setup.WorldState.set('infirmaryStage', 'finished');
            const housing = setup.Housing.ensure();
            housing.assigned = true;
            housing.type = 'shared';
            setup.WorldState.setHousingStatus('shared');
            Engine.play('BastionCentralSquare');
            return true;
        })()`)})`,
        returnByValue: true
    });
    if (passageCheck.result?.value !== true) throw new Error("Could not enter the Central Square through SugarCube.");
    const centralReady = await waitFor(async () => {
        const result = await call("Runtime.evaluate", { expression: "!!document.querySelector('.central-square-screen .central-square-panel')", returnByValue: true });
        return result.result?.value === true;
    }, options.timeout);
    if (!centralReady) {
        const seen = await call("Runtime.evaluate", { expression: `JSON.stringify({ passage: SugarCube.State.passage, classes: Array.from(document.querySelectorAll("#passages [class]")).slice(0, 12).map(e => e.className).join(" | "), text: (document.querySelector("#passages")?.innerText || "").slice(0, 300) })`, returnByValue: true });
        throw new Error(`Real SugarCube passage navigation did not render the Central Square panel. Seen: ${seen.result?.value}`);
    }

    const drugEventCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const definition = setup.ContextEvents.definition('drug_hidden_flask');
            if (!definition) return { present: false, reason: 'definition' };
            const instance = setup.ContextEvents.createInstance(definition, {
                source: 'wait', locationId: 4, passage: 'BastionCentralSquare', elapsedMinutes: 30
            });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            const before = setup.Drugs.inventoryDoseCount();
            definition.open(instance);
            const modal = document.querySelector('.context-event-modal.drug_hidden_flask');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const take = buttons.find(button => button.textContent.trim() === setup.t('drugs.event.cache.take'));
            /* A real player cannot click within the misclick guards that follow
             * a timed action or a newly opened window; this script is faster. */
            setup.DistrictUI._timedActionUntil248 = 0;
            setup.GameModal._transitionUntil = 0;
            if (take) take.click();
            const after = setup.Drugs.inventoryDoseCount();
            const resultModal = document.querySelector('.context-event-result-modal');
            const openModals = [...document.querySelectorAll('.soupir-modal')].map(element => element.className);
            setup.GameModal.close({ silent: true });
            state.activeEvent = null;
            state.pendingEvent = null;
            state.resolving = false;
            return {
                present: !!modal,
                actions: buttons.length,
                tookDose: after === before + 1,
                result: !!resultModal,
                eventCount: setup.DrugEvents && setup.DrugEvents.EVENT_IDS ? setup.DrugEvents.EVENT_IDS.length : 0,
                labels: buttons.map(button => button.textContent.trim()), foundTake: !!take, before, after,
                openModals
            };
        })()`)})`,
        returnByValue: true
    });
    const drugEventInfo = drugEventCheck.result?.value || {};
    if (!drugEventInfo.present || drugEventInfo.actions < 3 || !drugEventInfo.tookDose || !drugEventInfo.result || drugEventInfo.eventCount !== 12) {
        throw new Error(`Real browser drug contextual-event integration failed: ${JSON.stringify(drugEventInfo)} page problems: ${JSON.stringify(problems.slice(-6))}`);
    }

    const barracksDailyCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            setup.WorldState.setLocationId(1);
            const adults = setup.NPC.ensurePopulation().filter(person => person && person.alive && Number(person.age) >= 18).slice(0, 3);
            adults.forEach(person => { person.state.currentLocation = 1; person.state.currentVenue = null; person.state.activity = 'resting'; });
            const definition = setup.ContextEvents.definition('barracks_bench_scrap');
            if (!definition) return { present: false, reason: 'definition' };
            const instance = setup.ContextEvents.createInstance(definition, { source: 'travel', locationId: 1, passage: 'BastionEntranceBarracks' });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            definition.open(instance);
            const modal = document.querySelector('.soupir-modal.barracks-daily-bench-modal');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const text = modal ? modal.textContent : '';
            setup.GameModal.close({ silent: true });
            state.activeEvent = null; state.pendingEvent = null; state.resolving = false;
            setup.WorldState.setLocationId(4);
            return { present: !!modal, actions: buttons.length, foot: /foot|pied|pie|láb/i.test(text), bench: /bench|banc|banco|pad/i.test(text) };
        })()`)})`,
        returnByValue: true
    });
    const barracksDailyInfo = barracksDailyCheck.result?.value || {};
    if (!barracksDailyInfo.present || barracksDailyInfo.actions < 3 || !barracksDailyInfo.foot || !barracksDailyInfo.bench) {
        throw new Error(`Real-browser Entrance/Barracks daily-event integration failed: ${JSON.stringify(barracksDailyInfo)}`);
    }

    const serialKillerCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            setup.WorldState.setLocationId(13);
            const definition = setup.ContextEvents.definition('serial_upper_body');
            if (!definition) return { present: false, reason: 'definition' };
            const before = setup.SerialKiller.clueCount();
            const instance = setup.ContextEvents.createInstance(definition, { source: 'travel', locationId: 13, passage: 'BastionUpperDistrict' });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            definition.open(instance);
            const modal = document.querySelector('.serial-upper-modal');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const text = modal ? modal.textContent : '';
            const after = setup.SerialKiller.clueCount();
            const thread = setup.ContextEvents.thread(setup.SerialKiller.THREAD_ID);
            setup.GameModal.close({ silent: true });
            state.activeEvent = null; state.pendingEvent = null; state.resolving = false;
            setup.WorldState.setLocationId(4);
            return {
                present: !!modal,
                actions: buttons.length,
                clueAdded: after === before + 1,
                bodyRecorded: !!thread && Array.isArray(thread.bodyIds) && thread.bodyIds.includes('upper'),
                hasCrowd: /crowd|attroupement|multitud|tömeg/i.test(text)
            };
        })()`)})`,
        returnByValue: true
    });
    const serialKillerInfo = serialKillerCheck.result?.value || {};
    if (!serialKillerInfo.present || serialKillerInfo.actions < 2 || !serialKillerInfo.clueAdded || !serialKillerInfo.bodyRecorded || !serialKillerInfo.hasCrowd) {
        throw new Error(`Real-browser serial-killer Upper District integration failed: ${JSON.stringify(serialKillerInfo)}`);
    }

    const drugDebtFightCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const network = setup.Clandestine.network('streetDealers');
            if (!network) return { started: false, reason: 'network' };
            network.debt = 12;
            setup.Clandestine.discoverNetwork('streetDealers', 'browserSmoke', null);
            const collector = setup.DrugEvents.collectionActor('streetDealers', 10);
            if (!collector) return { started: false, reason: 'collector' };
            const instance = {
                instanceId: 'browser-drug-debt', eventId: 'drug_debt_collection', family: 'drug_debt',
                networkId: 'streetDealers', debt: 12, actorIds: [collector.id]
            };
            const started = setup.DrugEvents.startDebtCollectionFight(instance);
            const modal = document.querySelector('.fight-minigame-modal');
            const context = setup.FightMinigame._session && setup.FightMinigame._session.context;
            setup.FightMinigame.finish('win');
            const thread = setup.ContextEvents.thread(setup.DrugEvents.retaliationThreadId('streetDealers'));
            const result = document.querySelector('.context-event-result-modal');
            const actorCount = thread && Array.isArray(thread.actorIds) ? thread.actorIds.length : 0;
            const delayed = !!thread && Number(thread.readyMinute) >= setup.WorldState.absoluteMinute() + 360;
            setup.GameModal.close({ silent: true });
            setup.DrugEvents.closeDebtRetaliation('streetDealers', 'browserSmoke');
            network.debt = 0;
            return { started, modal: !!modal, context, actorCount, delayed, result: !!result };
        })()`)})`,
        returnByValue: true
    });
    const drugDebtFightInfo = drugDebtFightCheck.result?.value || {};
    if (!drugDebtFightInfo.started || !drugDebtFightInfo.modal || drugDebtFightInfo.context !== 'drugDebtCollection' || drugDebtFightInfo.actorCount !== 3 || !drugDebtFightInfo.delayed || !drugDebtFightInfo.result) {
        throw new Error(`Real-browser drug debt fight escalation failed: ${JSON.stringify(drugDebtFightInfo)}`);
    }

    const drugGiftCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({ silent: true });
            /* Residents may be asleep, at work or unwilling to talk: pick one
             * who, placed here at rest and on good terms, accepts a conversation. */
            const prepare = person => {
                person.state.currentLocation = setup.WorldState.locationId();
                person.state.currentVenue = null;
                person.state.activity = 'resting';
                Object.assign(setup.Reputation.individual.ensure(person), { familiarity: 60, affinity: 55, trust: 50, respect: 25, resentment: 0 });
                return setup.NPC.isVisibleToPlayer(person) && setup.NPC.conversationAvailability(person)?.available !== false;
            };
            const adult = setup.Drugs.ensureNPCProfiles().find(person => person && person.alive && Number(person.age) >= 18 && prepare(person));
            if (!adult) return { opened: false, reason: 'adult' };
            Object.assign(setup.Drugs.ensureNPCProfile(adult), { use: 'dependent', dependence: 80, stance: 'neutral', hypocrisy: false });
            /* This smoke targets the gift flow itself. A deterministic opportunistic
               initiative may otherwise pre-empt the ordinary conversation menu,
               which is valid gameplay but makes this integration check test the
               wrong feature. Mark today's initiative slot as already consumed. */
            setup.SocialActions.ensureProfile(adult).memory.lastNpcInitiativeDay = setup.SocialActions.day();
            setup.Inventory.addItem('myceliumWaterFlask', { silent: true, ignoreCapacity: true });
            setup.Drugs.registerCarriedDose({ quality: 'clean', sourceNetwork: 'streetDealers' });
            const before = setup.Drugs.inventoryDoseCount();
            const originalReaction = setup.Clandestine.playerDrugGiftReaction;
            setup.Clandestine.playerDrugGiftReaction = () => 'accept';
            setup.GameModal.openConversation(adult.id);
            let modal = document.querySelector('.conversation-modal');
            let buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const firstLabels = buttons.map(button => button.textContent.trim());
            const firstText = (modal?.textContent || '').replace(/\s+/g, ' ').slice(0, 400);
            const modalClasses = [...document.querySelectorAll('.soupir-modal')].map(element => element.className);
            const giftMenu = buttons.find(button => button.textContent.trim() === setup.t('social.gift'));
            if (giftMenu) giftMenu.click();
            // Conversation transitions are intentionally locked. A real
            // player waits between the menu and the final gift choice.
            await new Promise(resolve => setTimeout(resolve, 950));
            modal = document.querySelector('.conversation-modal');
            buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const expected = setup.t('drugs.gift.option', { quality: setup.t('drugs.quality.clean'), count: 1 });
            const waterGift = buttons.find(button => button.textContent.trim() === expected);
            if (waterGift) waterGift.click();
            const after = setup.Drugs.inventoryDoseCount();
            const response = document.querySelector('.conversation-opening')?.textContent || '';
            setup.Clandestine.playerDrugGiftReaction = originalReaction;
            setup.GameModal.close({ silent: true });
            return { opened: !!giftMenu, qualityChoice: !!waterGift, transferred: after === before - 1, response: response.includes('know me well') || response.includes('For me?'), firstLabels, firstText, modalClasses, expectedGift: setup.t('social.gift') };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const drugGiftInfo = drugGiftCheck.result?.value || {};
    if (!drugGiftInfo.opened || !drugGiftInfo.qualityChoice || !drugGiftInfo.transferred || !drugGiftInfo.response) {
        throw new Error(`Real-browser drug gift conversation integration failed: ${JSON.stringify(drugGiftInfo)}`);
    }

    const debtCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const before = setup.Economy.tokens();
            const state = setup.Survival.ensure({ skipRecovery: true });
            state.medicalDebt.amount = 0;
            state.medicalDebt.deadlineMinute = 0;
            setup.Survival.chargeRescueDebt(1);
            const host = document.createElement('div');
            host.id = 'browser-smoke-infirmary';
            document.body.appendChild(host);
            setup.InfirmaryDistrict.renderPanel(host);
            const buttons = [...host.querySelectorAll('button')];
            const pay5 = buttons.find(button => /5/.test(button.textContent));
            const debtBefore = setup.Survival.medicalDebt().amount;
            if (pay5) pay5.click();
            const result = {
                debtBefore,
                debtAfter: setup.Survival.medicalDebt().amount,
                tokensBefore: before,
                tokensAfter: setup.Economy.tokens(),
                rendered: host.textContent.includes(String(debtBefore)),
                payButton: !!pay5
            };
            host.remove();
            /* Settle the test debt (tokens added first, so the balance is
             * unchanged): its deadline is already past, and the game rightly
             * expels a debtor once time moves on in later checks. */
            setup.Economy.changeTokens(setup.Survival.medicalDebt().amount);
            setup.Survival.payMedicalDebt();
            return result;
        })()`)})`,
        returnByValue: true
    });
    const debtInfo = debtCheck.result?.value || {};
    if (!debtInfo.rendered || !debtInfo.payButton || !(debtInfo.debtBefore > 5) || debtInfo.debtAfter !== debtInfo.debtBefore - 5 || debtInfo.tokensAfter !== debtInfo.tokensBefore - 5) {
        throw new Error(`Real-browser infirmary-debt payment flow failed: ${JSON.stringify(debtInfo)}`);
    }

    const marketCreditCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.setClock(2, 10, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(0);
            const pressure = setup.EconomicPressure.ensure();
            pressure.debts = [];
            const market = setup.CentralSquare.ensure();
            market.stock.foodRation = Math.max(2, Number(market.stock.foodRation) || 0);
            const beforeFood = setup.Economy.supply('foodRations');
            const eligible = setup.CentralSquare.canBuyItemOnCredit('foodRation');
            const bought = eligible ? setup.CentralSquare.buyItemOnCredit('foodRation') : false;
            const debts = setup.EconomicPressure.debts();
            return {
                eligible, bought,
                foodDelta: setup.Economy.supply('foodRations') - beforeFood,
                debts: debts.length,
                creditor: debts[0] ? debts[0].creditorId : '',
                amount: debts[0] ? debts[0].amount : 0
            };
        })()`)})`,
        returnByValue: true
    });
    const marketCreditInfo = marketCreditCheck.result?.value || {};
    if (!marketCreditInfo.eligible || !marketCreditInfo.bought || marketCreditInfo.foodDelta !== 1 || marketCreditInfo.debts !== 1 || marketCreditInfo.creditor !== "centralMarket" || marketCreditInfo.amount <= 0) {
        throw new Error(`Real-browser essential-credit flow failed: ${JSON.stringify(marketCreditInfo)}`);
    }
    await sleep(150);

    const npcInitiativeCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.setClock(4, 14, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(0);
            setup.PlayerState.setHunger(72);
            const population = setup.NPC.ensurePopulation();
            /* The setup below makes one adult a natural helper. Not every
             * resident can take that role (age, health, duties), so try the
             * adults in turn until the game proposes the aid initiative. */
            const adults = population.filter(candidate => Number(candidate.age) >= 18 && candidate.alive !== false);
            let person = null, candidate = null;
            for (const option of adults.slice(0, 40)) {
                person = option;
                population.forEach(candidate => {
                    candidate.state = candidate.state || {};
                    candidate.state.currentLocation = candidate.id === person.id ? 4 : 10;
                });
                person.state.activity = 'resting';
                const relation = setup.Reputation.individual.ensure(person);
                relation.familiarity = 35; relation.affinity = 25; relation.trust = 25;
                person.behaviourProfile = {
                    version: 1,
                    dimensions: { opportunism: 15, loyalty: 88, vindictiveness: 10, riskTolerance: 40, dominance: 20, compassion: 94 },
                    motivations: ['duty', 'affection', 'security']
                };
                const memory = setup.NPCMemory.ensure(person);
                memory.lastSpontaneousDay = null;
                const personalEconomy = setup.NPCEconomy.ensure(person);
                personalEconomy.foodStock = 1; personalEconomy.waterStock = 1; personalEconomy.lastHelpRequestDay = null;
                setup.SocialActions.ensureProfile(person).wallet = setup.NPCEconomy.target(person).center;
                const initiativeState = setup.NPCInitiatives.ensure();
                initiativeState.day = 4; initiativeState.count = 0;
                candidate = setup.NPCInitiatives.bestCandidate(4);
                if (candidate && candidate.initiative && candidate.initiative.type === 'aid') break;
            }
            const instance = { id: 'browser-npc-initiative', personId: person.id, initiativeType: 'aid', actorIds: [person.id] };
            const before = setup.NPCInitiatives.ensure().count;
            const opened = setup.NPCInitiatives.render(instance);
            const modal = document.querySelector('.soupir-modal.npc-initiative-aid');
            const buttons = modal ? [...modal.querySelectorAll('button')].length : 0;
            const afterFirst = setup.NPCInitiatives.ensure().count;
            setup.NPCInitiatives.render(instance);
            const afterSecond = setup.NPCInitiatives.ensure().count;
            setup.GameModal.close({ silent: true });
            return {
                candidateType: candidate && candidate.initiative ? candidate.initiative.type : '',
                opened, modal: !!modal, buttons, marked: instance.initiativeMarked === true,
                firstDelta: afterFirst - before, secondDelta: afterSecond - afterFirst
            };
        })()`)})`,
        returnByValue: true
    });
    const npcInitiativeInfo = npcInitiativeCheck.result?.value || {};
    if (npcInitiativeInfo.candidateType !== "aid" || !npcInitiativeInfo.opened || !npcInitiativeInfo.modal || npcInitiativeInfo.buttons < 2 || !npcInitiativeInfo.marked || npcInitiativeInfo.firstDelta !== 1 || npcInitiativeInfo.secondDelta !== 0) {
        throw new Error(`Real-browser spontaneous NPC initiative flow failed: ${JSON.stringify(npcInitiativeInfo)}`);
    }

    const npcEconomyCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
            person.occupation = 'blacksmith';
            const profile = setup.SocialActions.ensureProfile(person);
            const economy = setup.NPCEconomy.ensure(person);
            profile.wallet = 0;
            economy.lastProcessedDay = 4;
            const target = setup.NPCEconomy.target(person);
            setup.NPCEconomy.processPersonDay(person, 5);
            const recovered = profile.wallet;
            economy.foodStock = 1;
            const beforeFood = setup.Economy.supply('foodRations');
            const granted = setup.NPCInitiatives.grantNeed(person, 'food', 2);
            return {
                targetMin: target.minimum, recovered,
                gradual: recovered >= 1 && recovered <= setup.NPCEconomy.MAX_DAILY_CASH_DRIFT && recovered < target.minimum,
                status: setup.NPCEconomy.cashStatus(person),
                granted, foodDelta: setup.Economy.supply('foodRations') - beforeFood,
                stockAfter: setup.NPCEconomy.stock(person, 'food')
            };
        })()`)})`,
        returnByValue: true
    });
    const npcEconomyInfo = npcEconomyCheck.result?.value || {};
    if (!npcEconomyInfo.gradual || npcEconomyInfo.status !== "broke" || npcEconomyInfo.granted !== 1 || npcEconomyInfo.foodDelta !== 1 || npcEconomyInfo.stockAfter !== 0) {
        throw new Error(`Real-browser NPC pseudo-economy flow failed: ${JSON.stringify(npcEconomyInfo)}`);
    }

    const npcHardshipStoryCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.setClock(9, 13, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(10);
            const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
            person.state = person.state || {};
            person.state.currentLocation = 4;
            const relation = setup.Reputation.individual.ensure(person);
            relation.familiarity = 25; relation.affinity = 10; relation.trust = 8;
            const profile = setup.SocialActions.ensureProfile(person);
            profile.wallet = 0;
            const economy = setup.NPCEconomy.ensure(person);
            economy.lastHelpRequestDay = null; economy.foodStock = 1; economy.waterStock = 1;
            setup.NPCMemory.ensure(person).favorsFromNpc = 0;
            const sign = setup.NPCEconomy.financialSign(person);
            const beforePlayer = setup.Economy.tokens();
            const beforeNpc = profile.wallet;
            const instance = { id: 'browser-npc-request-help', personId: person.id, initiativeType: 'requestHelp', requestKind: 'tokens', pressureKind: 'ordinary', amount: 3, actorIds: [person.id] };
            const opened = setup.NPCInitiatives.render(instance);
            const modal = document.querySelector('.soupir-modal.npc-initiative-requestHelp');
            const button = modal && modal.querySelector('button.is-highlighted');
            if (button) button.click();
            const result = {
                sign: sign ? sign.status : '', skill: sign ? sign.skill : '', opened, modal: !!modal, button: !!button,
                playerDelta: setup.Economy.tokens() - beforePlayer, npcDelta: profile.wallet - beforeNpc,
                favors: setup.NPCMemory.favorsFromNpc(person), remembered: setup.NPCMemory.ensure(person).entries.some(entry => entry.type === 'playerHelpedNpc')
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const npcHardshipStoryInfo = npcHardshipStoryCheck.result?.value || {};
    if (npcHardshipStoryInfo.sign !== "broke" || !npcHardshipStoryInfo.opened || !npcHardshipStoryInfo.modal || !npcHardshipStoryInfo.button
        || npcHardshipStoryInfo.playerDelta !== -3 || npcHardshipStoryInfo.npcDelta !== 3 || npcHardshipStoryInfo.favors !== 1 || !npcHardshipStoryInfo.remembered) {
        throw new Error(`Real-browser NPC hardship-story flow failed: ${JSON.stringify(npcHardshipStoryInfo)}`);
    }

    const burnerWorldCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            let chosen = null;
            for (let dueDay = 14; dueDay <= 420 && !chosen; dueDay += 1) {
                const demand = setup.ExpeditionYard.generateBurnerDemand(dueDay, 90);
                const plan = setup.ExpeditionYard.generateBurnerRevisionPlan(dueDay, 90, demand);
                if (plan) chosen = { dueDay, plan };
            }
            if (!chosen) return { error: 'no-revision-cycle' };
            setup.WorldState.setClock(chosen.plan.day, 11, 0);
            setup.WorldState.setLocationId(2);
            const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
            yard.burners.tension = 90;
            yard.burners.economicEvents = [];
            const tribute = setup.ExpeditionYard.ensureBurnerTributeState(yard);
            setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, chosen.dueDay);
            setup.ExpeditionYard.announceBurnerTribute(tribute, 90);
            setup.ExpeditionYard.applyBurnerTributeRevision(tribute, chosen.plan.day);
            const gift = { food: 42, rondes: 10, water: 10, medicine: 4, fuel: 16, tools: 4, materials: 7 };
            setup.ExpeditionYard.recordBurnerEconomicEvent(yard, {
                id: 'browser-burner-distribution', day: chosen.plan.day, kind: 'distribution', severity: 3, gift
            });
            const host = document.createElement('div');
            document.body.appendChild(host);
            setup.ExpeditionYard.renderPanel(host);
            const notice = host.querySelector('.expedition-tribute-notice');
            const demand = host.querySelector('.expedition-tribute-demand');
            const revision = host.querySelector('.expedition-tribute-revision');
            const distribution = host.querySelector('.expedition-burner-distribution');
            const result = {
                dueDelta: chosen.dueDay - chosen.plan.day,
                direction: tribute.revision && tribute.revision.direction,
                notice: !!notice,
                demand: !!demand && demand.textContent.trim().length > 0,
                revision: !!revision && revision.textContent.trim().length > 0,
                distribution: !!distribution && distribution.textContent.trim().length > 0,
                announced: setup.ExpeditionYard.currentBurnerTribute().announced
            };
            host.remove();
            return result;
        })()`)})`,
        returnByValue: true
    });
    const burnerWorldInfo = burnerWorldCheck.result?.value || {};
    if (burnerWorldInfo.error || ![1, 2].includes(burnerWorldInfo.dueDelta) || burnerWorldInfo.direction !== "increase"
        || !burnerWorldInfo.notice || !burnerWorldInfo.demand || !burnerWorldInfo.revision || !burnerWorldInfo.distribution || !burnerWorldInfo.announced) {
        throw new Error(`Real-browser Burner tribute/world-pressure UI failed: ${JSON.stringify(burnerWorldInfo)}`);
    }

    const fanaticWorldCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.set('bastionMapSeen', true);
            const day = Math.max(20, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 16, 0);
            setup.WorldState.setLocationId(2);
            const state = setup.AssemblyHouse.ensure();
            state.secret.initiated = false;
            delete setup.Sabotage.ensure().active.waterCistern;
            const originalTarget = setup.AssemblyHouse.pickFanaticTarget;
            const originalActor = setup.AssemblyHouse.pickFanaticActor;
            const originalUnitFrom = setup.RNG.unitFrom;
            let record = null;
            try {
                setup.AssemblyHouse.pickFanaticTarget = () => 'waterCistern';
                setup.AssemblyHouse.pickFanaticActor = actors => actors[0];
                setup.RNG.unitFrom = key => {
                    const text = String(key);
                    if (text.includes(':success:')) return 0;
                    if (text.includes(':detect:') || text.includes(':caught:')) return 0.99;
                    if (text.includes('damage-noticed')) return 0;
                    return 0.5;
                };
                record = setup.AssemblyHouse.runAutonomousFanaticOperation(state, day);
            } finally {
                setup.AssemblyHouse.pickFanaticTarget = originalTarget;
                setup.AssemblyHouse.pickFanaticActor = originalActor;
                setup.RNG.unitFrom = originalUnitFrom;
            }
            const effect = setup.Sabotage.get('waterCistern');
            const pressure = setup.EconomicPressure.ensure().influenceHistory.some(entry => entry.source === 'patientRootAutonomous' && String(entry.id).includes('waterCistern'));
            const person = setup.NPC.ensurePopulation().find(candidate => candidate && Number(candidate.age) >= 18);
            const opened = record && person ? setup.AssemblyHouse.openFanaticRumor({
                incidentId: record.id, personId: person.id, targetId: record.targetId,
                status: record.status, caught: record.caught, success: record.success
            }) : false;
            const modal = document.querySelector('.soupir-modal.assembly-fanatic-rumor');
            const text = modal ? modal.textContent : '';
            const result = {
                autonomous: !!record && record.success && !state.secret.initiated,
                source: effect ? effect.source : '',
                pressure, publicKnown: !!(record && record.publicKnown),
                opened, modal: !!modal, uncertain: text.trim().length > 0,
                marked: !!(record && state.secret.autonomy.rumorMarkers[record.id])
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const fanaticWorldInfo = fanaticWorldCheck.result?.value || {};
    if (!fanaticWorldInfo.autonomous || fanaticWorldInfo.source !== "patientRootAutonomous" || !fanaticWorldInfo.pressure
        || !fanaticWorldInfo.publicKnown || !fanaticWorldInfo.opened || !fanaticWorldInfo.modal || !fanaticWorldInfo.uncertain || !fanaticWorldInfo.marked) {
        throw new Error(`Real-browser autonomous Patient Root world flow failed: ${JSON.stringify(fanaticWorldInfo)}`);
    }

    const fanaticPlayerMissionCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const day = Math.max(30, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 12, 0);
            setup.WorldState.setLocationId(8);
            setup.NPC.ensurePopulation();
            const state = setup.AssemblyHouse.ensure();
            state.secret.initiated = true;
            state.secret.cellTrust = Math.max(50, Number(state.secret.cellTrust) || 0);
            const giverId = state.secret.fanaticNpcIds.find(id => {
                const person = setup.NPC.personById(id);
                return person && person.alive && Number(person.age) >= 18;
            });
            const giver = setup.NPC.personById(giverId);
            delete setup.Sabotage.ensure().active.forgeBellows;
            const councilBefore = setup.CouncilHouse.ensure();
            const incidentBefore = councilBefore.investigations.sabotage.incidents.length;
            state.secret.orders.pending = null;
            state.secret.orders.active = {
                id: 'forgeBellows', status: 'active', acceptedDay: day, earliestDay: day, deadlineDay: day + 3,
                giverId, attempts: 0, preparations: {}, methodId: null,
                successBonus: 0, detectionModifier: 0, outcome: null, discovered: false, partial: false
            };
            state.secret.autonomy.playerOrderReserved = true;
            const host = document.createElement('div');
            host.id = 'browser-fanatic-player-mission';
            document.body.appendChild(host);
            const originalRefresh = setup.AssemblyHouse.refresh;
            const originalSkill = setup.AssemblyHouse.skill;
            const originalInt = setup.RNG.int;
            const originalNext = setup.RNG.next;
            const originalModifier = setup.Difficulty.rollModifier;
            const originalConfirm = setup.Survival.confirmRiskyActivity;
            let initialMethods = 0;
            let initialPreparations = 0;
            let giverVisible = false;
            let windowVisible = false;
            let selected = false;
            let executeButton = false;
            try {
                setup.AssemblyHouse.refresh = () => {
                    host.replaceChildren();
                    setup.AssemblyHouse.renderSabotagePanel(host, 8, 'BrowserSmoke');
                    return true;
                };
                setup.AssemblyHouse.refresh();
                initialMethods = host.querySelectorAll('.assembly-method-card').length;
                initialPreparations = Math.max(0, host.querySelectorAll('button').length - initialMethods - 1);
                const initialText = host.textContent || '';
                giverVisible = !!giver && initialText.includes(setup.World.personName(giver));
                windowVisible = initialText.includes(setup.GameCalendar.formatDate(day)) && initialText.includes(setup.GameCalendar.formatDate(day + 3));
                const methodButton = host.querySelector('.assembly-method-card button');
                if (methodButton) methodButton.click();
                selected = !!state.secret.orders.active.methodId;
                executeButton = !!host.querySelector('button.is-dangerous:not([disabled])');

                setup.AssemblyHouse.skill = () => 0;
                setup.RNG.int = () => 1;
                setup.RNG.next = () => 0;
                setup.Difficulty.rollModifier = () => 0;
                setup.Survival.confirmRiskyActivity = (duration, options, callback) => { callback(); return true; };
                const execute = host.querySelector('button.is-dangerous:not([disabled])');
                if (execute) execute.click();
            } finally {
                setup.AssemblyHouse.refresh = originalRefresh;
                setup.AssemblyHouse.skill = originalSkill;
                setup.RNG.int = originalInt;
                setup.RNG.next = originalNext;
                setup.Difficulty.rollModifier = originalModifier;
                setup.Survival.confirmRiskyActivity = originalConfirm;
            }
            const active = setup.AssemblyHouse.ensure().secret.orders.active;
            const councilAfter = setup.CouncilHouse.ensure();
            const incident = councilAfter.investigations.sabotage.incidents.at(-1);
            const caseRecord = setup.CouncilHouse.currentCases().find(entry => entry && entry.templateId === 'cutPipes' && entry.status === 'open' && incident && Array.isArray(entry.incidentIds) && entry.incidentIds.includes(incident.id));
            const result = {
                initialMethods,
                initialPreparations,
                giverVisible,
                windowVisible,
                selected,
                executeButton,
                failedIncident: !!incident && incident.outcome === 'failedAttempt',
                discoveredIncident: !!incident && incident.discovered === true,
                noFakeDamage: setup.Sabotage.get('forgeBellows') === null,
                newIncident: councilAfter.investigations.sabotage.incidents.length === incidentBefore + 1,
                incidentTarget: incident ? incident.targetId : '',
                incidentOutcome: incident ? incident.outcome : '',
                councilCase: !!caseRecord,
                fieldResult: state.secret.orders.fieldResult ? state.secret.orders.fieldResult.key : null,
                activeStatus: active ? active.status + ':' + active.methodId + ':' + active.earliestDay + '/' + setup.WorldState.currentDay() : null,
                operationConsumed: state.secret.autonomy.playerOrderReserved === false && Number(state.secret.autonomy.lastActionDay) === day && Number(state.secret.autonomy.nextActionDay) >= day + 6
            };
            host.remove();
            return result;
        })()`)})`,
        returnByValue: true
    });
    const fanaticPlayerMissionInfo = fanaticPlayerMissionCheck.result?.value || {};
    if (fanaticPlayerMissionInfo.initialMethods !== 2 || fanaticPlayerMissionInfo.initialPreparations < 2
        || !fanaticPlayerMissionInfo.giverVisible || !fanaticPlayerMissionInfo.windowVisible || !fanaticPlayerMissionInfo.selected
        || !fanaticPlayerMissionInfo.executeButton || !fanaticPlayerMissionInfo.failedIncident || !fanaticPlayerMissionInfo.discoveredIncident
        || !fanaticPlayerMissionInfo.noFakeDamage || !fanaticPlayerMissionInfo.newIncident
        || fanaticPlayerMissionInfo.incidentTarget !== "forgeBellows" || fanaticPlayerMissionInfo.incidentOutcome !== "failedAttempt"
        || !fanaticPlayerMissionInfo.councilCase || !fanaticPlayerMissionInfo.operationConsumed) {
        throw new Error(`Real-browser Patient Root player mission/investigation flow failed: ${JSON.stringify(fanaticPlayerMissionInfo)}`);
    }

    const advancedInvestigationCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            const day = Math.max(44, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 9, 0);
            setup.WorldState.setLocationId(11);
            setup.NPC.ensurePopulation();
            const council = setup.CouncilHouse.ensure();
            council.inspectorCareer.grade = 2;
            council.inspectorCareer.standing = 10;
            const templateId = 'borrowedMedicine';
            const record = {
                id: 'browser-advanced-investigation', templateId, week: setup.CouncilHouse.caseWeek(), status: 'open',
                advanced: true, mode: 'station', minGrade: 2,
                actors: setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek()),
                evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0, openedDay: day
            };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            const originalResolve = setup.InteractionResolution.resolve;
            setup.InteractionResolution.resolve = () => ({ outcome: 'success', success: true, chance: 90, roll: 10 });
            const clickText = text => {
                const button = Array.from(document.querySelectorAll('.soupir-modal button')).find(node => (node.textContent || '').trim() === text);
                if (!button) return false;
                button.click();
                return true;
            };
            let caseModal = false;
            let summonedAtOffice = false;
            let witnessPopup = false;
            let firstQuestion = false;
            let secondQuestion = false;
            let conclusionPopup = false;
            let reportFiled = false;
            let noImmediatePenalty = false;
            let bossFollowup = false;
            let delayedPenalty = false;
            try {
                setup.CouncilHouse.openAdvancedCase(record.id);
                caseModal = !!document.querySelector('.soupir-modal.council-advanced-case-modal')
                    && document.querySelectorAll('.council-witness-card').length >= 3;
                const witnessIds = Object.entries(record.actors || {})
                    .filter(([key, value]) => key.endsWith('Id') && key !== 'incidentId' && value)
                    .map(([, value]) => value);
                const presentIds = new Set((setup.NPC.presentAt(11, { includePrivate: true }) || []).map(person => person.id));
                summonedAtOffice = witnessIds.length >= 3 && witnessIds.filter(id => presentIds.has(id)).length >= 3;

                const interviewButtons = Array.from(document.querySelectorAll('.council-witness-card button'));
                if (interviewButtons[0]) interviewButtons[0].click();
                witnessPopup = !!document.querySelector('.soupir-modal.council-advanced-interview-modal');
                const question = document.querySelector('.soupir-modal.council-advanced-interview-modal .central-action-list button:not(.is-cancel)');
                if (question) { question.click(); firstQuestion = record.actionCount === 1; }
                setup.GameModal.close({ silent: true });

                setup.CouncilHouse.openStationWitness(record.id, 'porter');
                const porterQuestion = document.querySelector('.soupir-modal.council-advanced-interview-modal .central-action-list button:not(.is-cancel)');
                if (porterQuestion) { porterQuestion.click(); secondQuestion = record.actionCount === 2; }
                setup.GameModal.close({ silent: true });

                setup.CouncilHouse.openAdvancedConclusion(record.id);
                conclusionPopup = !!document.querySelector('.soupir-modal.council-advanced-conclusion-modal')
                    && (document.querySelector('.soupir-modal.council-advanced-conclusion-modal')?.textContent || '').includes(setup.t('council.investigator.advanced.conclusionWarning'));
                const wrongLabel = setup.t('council.investigator.advanced.borrowedMedicine.conclusion.accusePorter', setup.CouncilHouse.advancedCaseValues(record));
                const beforeStanding = council.inspectorCareer.standing;
                clickText(wrongLabel);
                reportFiled = record.status === 'closed' && council.lastResult && council.lastResult.key === 'council.investigator.advanced.reportFiled';
                noImmediatePenalty = council.inspectorCareer.standing === beforeStanding + 1;

                const effect = council.advancedInvestigation.afterEffects.find(entry => entry.caseId === record.id);
                if (effect) {
                    setup.WorldState.setClock(effect.dueDay, 9, 0);
                    setup.WorldState.setLocationId(11);
                    const definition = setup.ContextEvents.definition('investigation_case_aftermath');
                    const instance = definition && setup.ContextEvents.createInstance(definition, { source: 'time', locationId: 11 });
                    if (definition && instance) definition.open(instance);
                    const modal = document.querySelector('.soupir-modal.context-event-modal');
                    bossFollowup = !!modal && (modal.textContent || '').includes(setup.t('council.investigator.aftermath.supervisorRebuke.title'));
                    const continueButton = modal && Array.from(modal.querySelectorAll('button')).find(node => (node.textContent || '').trim() === setup.t('context.event.continue'));
                    if (continueButton) continueButton.click();
                    const councilNow = setup.CouncilHouse.ensure();
                    const effectNow = councilNow.advancedInvestigation.afterEffects.find(entry => entry.id === effect.id);
                    delayedPenalty = !!effectNow && effectNow.resolved === true && councilNow.inspectorCareer.standing < beforeStanding;
                    setup.GameModal.close({ silent: true });
                }
            } finally {
                setup.InteractionResolution.resolve = originalResolve;
                setup.GameModal.close({ silent: true });
            }
            return { caseModal, summonedAtOffice, witnessPopup, firstQuestion, secondQuestion, conclusionPopup, reportFiled, noImmediatePenalty, bossFollowup, delayedPenalty, evidence: record.evidence.length };
        })()`)})`,
        returnByValue: true
    });
    const advancedInvestigationInfo = advancedInvestigationCheck.result?.value || {};
    if (!advancedInvestigationInfo.caseModal || !advancedInvestigationInfo.summonedAtOffice || !advancedInvestigationInfo.witnessPopup || !advancedInvestigationInfo.firstQuestion
        || !advancedInvestigationInfo.secondQuestion || !advancedInvestigationInfo.conclusionPopup || !advancedInvestigationInfo.reportFiled
        || !advancedInvestigationInfo.noImmediatePenalty || !advancedInvestigationInfo.bossFollowup || !advancedInvestigationInfo.delayedPenalty
        || advancedInvestigationInfo.evidence < 2) {
        throw new Error(`Real-browser advanced Council investigation flow failed: ${JSON.stringify(advancedInvestigationInfo)}`);
    }

    // Browser-level verification of the grade-one investigation interaction,
    // distinct from the deterministic tests of the reporting rules.
    const routineCaseCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const council = setup.CouncilHouse.ensure();
            council.inspectorCareer.grade = 1;
            const record = {
                id: 'browser-routine-v182', templateId: 'openedDispatch',
                week: setup.CouncilHouse.caseWeek(), status: 'open',
                progress: 0, required: 3, stepIndex: 0, sessions: 0,
                result: null, actors: {}, choices: []
            };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            const currentRecord = () => setup.CouncilHouse.caseById(record.id);
            const beforeTokens = setup.Economy.tokens();
            const originalResolve = setup.InteractionResolution.resolve;
            const originalActivity = setup.Survival.performActivity;
            const originalRatio = setup.Survival.activityCompletionRatio;
            const originalConfirm = setup.Survival.confirmRiskyActivity;
            setup.InteractionResolution.resolve = () => ({ outcome: 'success', success: true, chance: 85, roll: 7 });
            setup.Survival.performActivity = minutes => ({ plannedMinutes: minutes, completedMinutes: minutes, interrupted: false });
            setup.Survival.activityCompletionRatio = () => 1;
            setup.Survival.confirmRiskyActivity = () => false;
            const visible = () => !!document.querySelector('.soupir-modal');
            const buttons = () => Array.from(document.querySelectorAll('.soupir-modal .central-action-list button'));
            const selectArea = position => {
                setup.CouncilHouse.openCaseAreas(record.id);
                const list = buttons();
                if (!list[position]) return false;
                list[position].click();
                return visible();
            };
            const flags = { areaChooser: false, selectedRoute: false, methodRecorded: false,
                noDuplicate: false, suspectUnlocked: false, secondArea: false,
                suspectChoice: false, reasonStep: false, reportFiled: false, pay: 0 };
            try {
                setup.CouncilHouse.openCaseAreas(record.id);
                flags.areaChooser = visible() && buttons().length === 4;
                const route = buttons()[1];
                if (route) route.click();
                flags.selectedRoute = visible() && buttons().length === 3;
                const investigate = buttons()[1];
                if (investigate) investigate.click();
                flags.methodRecorded = currentRecord().choices.length === 1 && currentRecord().choices[0].step === 'route'
                    && currentRecord().choices[0].option === 'stops';
                flags.noDuplicate = setup.CouncilHouse.caseAvailableMethods(currentRecord(), 'route').length === 2;
                flags.suspectUnlocked = setup.CouncilHouse.caseSuspects(currentRecord()).includes('clerk');
                flags.secondArea = selectArea(2);
                const copied = buttons()[0];
                if (copied) copied.click();
                flags.secondArea = flags.secondArea && currentRecord().choices.length === 2 && currentRecord().choices[1].step === 'copy';
                setup.CouncilHouse.openCaseResolution(record.id);
                const suspectLabel = setup.t('council.investigator.case.openedDispatch.resolution.clerk');
                const suspectButton = buttons().find(button => button.textContent.trim() === suspectLabel);
                flags.suspectChoice = !!suspectButton;
                if (suspectButton) suspectButton.click();
                flags.reasonStep = visible() && buttons().length === 4;
                const motive = setup.t('council.investigator.case.reason.registryCopy');
                const reasonButton = buttons().find(button => button.textContent.trim() === motive);
                if (reasonButton) reasonButton.click();
                flags.reportFiled = currentRecord().status === 'solved' && currentRecord().reason === 'registryCopy';
                flags.pay = setup.Economy.tokens() - beforeTokens;
                return flags;
            } finally {
                setup.InteractionResolution.resolve = originalResolve;
                setup.Survival.performActivity = originalActivity;
                setup.Survival.activityCompletionRatio = originalRatio;
                setup.Survival.confirmRiskyActivity = originalConfirm;
                setup.GameModal.close({ silent: true });
            }
        })()`)})`,
        returnByValue: true
    });
    const routineInfo = routineCaseCheck.result?.value || {};
    if (!routineInfo.areaChooser || !routineInfo.selectedRoute || !routineInfo.methodRecorded || !routineInfo.noDuplicate
        || !routineInfo.suspectUnlocked || !routineInfo.secondArea || !routineInfo.suspectChoice
        || !routineInfo.reasonStep || !routineInfo.reportFiled || routineInfo.pay !== 35) { // 30 for the report + the 5-token daily allowance (v0.3.93)
        throw new Error(`Real-browser grade-one investigation flow failed: ${JSON.stringify(routineInfo)}`);
    }

    await call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(150);
    const mobileCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.openInventory();
            const modal = document.querySelector('.soupir-modal.inventory-modal');
            const content = modal && modal.querySelector('.soupir-modal-content');
            const rect = modal ? modal.getBoundingClientRect() : null;
            const result = {
                width: window.innerWidth,
                height: window.innerHeight,
                narrow720: matchMedia('(max-width: 720px)').matches,
                pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
                modalPresent: !!modal && !!content,
                modalOverflow: rect ? rect.right > window.innerWidth + 2 || rect.left < -2 : true,
                contentOverflowY: content ? getComputedStyle(content).overflowY : '',
                visualWidth: window.visualViewport ? window.visualViewport.width : null,
                documentWidth: document.documentElement.scrollWidth,
                wideElements: [...document.querySelectorAll('*')].map(element => {
                    const rect = element.getBoundingClientRect();
                    return { tag: element.tagName, id: element.id, cls: String(element.className || '').slice(0, 100), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), scrollWidth: element.scrollWidth };
                }).filter(entry => entry.right > 392 || entry.width > 392 || entry.scrollWidth > 392).slice(0, 12)
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const mobileInfo = mobileCheck.result?.value || {};
    const effectiveMobileWidth = Number(mobileInfo.visualWidth) || Number(mobileInfo.width) || 0;
    const chromiumLayoutGutter = Number(mobileInfo.width) - effectiveMobileWidth;
    if (Math.round(effectiveMobileWidth) !== 390 || chromiumLayoutGutter < -2 || chromiumLayoutGutter > 20
        || !mobileInfo.narrow720 || mobileInfo.pageOverflow || !mobileInfo.modalPresent || mobileInfo.modalOverflow) {
        throw new Error(`Mobile 390x844 browser smoke failed: ${JSON.stringify(mobileInfo)}`);
    }
    const gradeOneMobile = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const council = setup.CouncilHouse.ensure();
            const record = { id: 'browser-grade-one-mobile', templateId: 'openedDispatch', week: setup.CouncilHouse.caseWeek(),
                status: 'open', progress: 0, required: 3, actors: {}, choices: [] };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            setup.CouncilHouse.openCaseAreas(record.id);
            const modal = document.querySelector('.soupir-modal.council-investigation-case-modal');
            const rect = modal && modal.getBoundingClientRect();
            const buttons = modal && modal.querySelectorAll('.central-action-list button');
            const result = {
                present: !!modal,
                buttons: buttons ? buttons.length : 0,
                bounds: rect ? { left: rect.left, right: rect.right } : null,
                pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 2
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const gradeOneMobileInfo = gradeOneMobile.result?.value || {};
    if (!gradeOneMobileInfo.present || gradeOneMobileInfo.buttons !== 4 || gradeOneMobileInfo.pageOverflow
        || !gradeOneMobileInfo.bounds || gradeOneMobileInfo.bounds.left < -2
        || gradeOneMobileInfo.bounds.right > 392) {
        throw new Error(`Grade-one mobile modal failed: ${JSON.stringify(gradeOneMobileInfo)}`);
    }
    await call("Emulation.clearDeviceMetricsOverride");

    if (problems.length) throw new Error(`Browser reported problems:\n${problems.join("\n")}`);

    console.log("BROWSER SMOKE PASSED");
    console.log(`Title: ${info.title}`);
    console.log(`SugarCube: ${info.sugarcube || "loaded"}`);
    console.log(`Language switch: ${originalLanguage} -> es -> ${originalLanguage}`);
    console.log("Modal lifecycle: open/render/close OK");
    console.log("Grade-one case E2E: choose investigation area, collect evidence, unlock suspect, choose reason, receive 30 tokens OK");
    console.log("Grade-one mobile modal: 390x844 no overflow OK");
    console.log("E2E smoke: SugarCube navigation + infirmary debt payment + essential market credit + spontaneous NPC initiative + NPC pseudo-economy + NPC hardship story + Burner tribute/revision/distribution UI + autonomous Patient Root sabotage/rumor + player Patient Root method/failure/investigation flow + graded Council interrogation/delayed fallout OK");
    console.log("Mobile smoke: 390x844 inventory + overflow checks OK");
    console.log("Layout smoke: inventory scroll + two-pair district summaries OK");
    if (options.expectVersion) console.log(`Runtime version: ${options.expectVersion}`);
} catch (error) {
    console.error("BROWSER SMOKE FAILED");
    console.error(error.message);
    process.exitCode = 1;
} finally {
    try { socket?.close(); } catch {}
    if (browser && !browser.killed) browser.kill("SIGTERM");
    await sleep(100);
    server.close();
    if (userDir) fs.rmSync(userDir, { recursive: true, force: true });
}
