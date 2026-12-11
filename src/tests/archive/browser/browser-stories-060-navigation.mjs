#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readGameVersion } from "../../../build/javascript-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..", "..", "..");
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
        `--user-data-dir=${userDir}`, "--remote-debugging-port=0", "about:blank"
    ], { stdio: ["ignore", "pipe", "pipe"] });

    const activePortFile = path.join(userDir, "DevToolsActivePort");
    const active = await waitFor(() => fs.existsSync(activePortFile) && fs.readFileSync(activePortFile, "utf8").trim(), options.timeout);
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
        if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params?.entry?.level)) problems.push(`${message.params.entry.level}: ${message.params.entry.text}`);
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++serial; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
    });
    await call("Runtime.enable");
    await call("Log.enable");
    await call("Page.enable");

    // Enterprise Chromium policy blocks direct http://localhost and file:// page navigation.
    // Keep the existing smoke assertions untouched but inject the compiled page into about:blank.
    // These mock storage objects cannot validate persistence across browser sessions.
    await call("Runtime.evaluate", { expression: `(() => {
        for (const name of ['localStorage', 'sessionStorage']) {
            const values = Object.create(null);
            Object.defineProperty(window, name, { configurable: true, value: {
                getItem: key => Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null,
                setItem: (key, value) => { values[key] = String(value); },
                removeItem: key => { delete values[key]; },
                clear: () => { for (const key of Object.keys(values)) delete values[key]; },
                key: index => Object.keys(values)[index] || null,
                get length() { return Object.keys(values).length; }
            }});
        }
    })()` });
    const fileRoot = path.dirname(options.html);
    const embedded = new Map();
    const htmlText = fs.readFileSync(options.html, 'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g, asset => {
        if (embedded.has(asset)) return embedded.get(asset);
        const file = path.resolve(fileRoot, asset);
        if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return asset;
        const ext = path.extname(file).toLowerCase();
        const type = ({ '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg' })[ext];
        // The 29 large backgrounds + 25 OGG assets can exceed 50 MB after
        // base64 substitution, exhausting enterprise CDP message limits. The
        // isolated DOM/layout smoke substitutes a tiny local placeholder for
        // very large media, while the normal build and runtime assets remain
        // byte-identical to the author recordings and illustrations.
        const isLarge = fs.statSync(file).size > 170000;
        const neutralImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
        const dataUri = isLarge && ext !== '.png' ? (ext === '.ogg' ? 'data:audio/ogg;base64,' : neutralImage)
            : `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
        embedded.set(asset, dataUri);
        return dataUri;
    });
    const frame = await call('Page.getFrameTree');
    console.log('[BOOK-SMOKE] injecting compiled HTML');
    await call('Page.setDocumentContent', { frameId: frame.frameTree.frame.id, html: htmlText });
    console.log('[BOOK-SMOKE] compiled HTML injected');

    const ready = await waitFor(async () => {
        const result = await call("Runtime.evaluate", { expression: "document.readyState === 'complete' && document.body && document.body.innerText.length > 0", returnByValue: true });
        return result.result?.value === true;
    }, options.timeout);
    if (!ready) throw new Error("Story page did not reach a complete rendered state.");
    console.log("[BOOK-SMOKE] DOM ready");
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

    /* Real SugarCube 2.30 boot: the adult-content declaration is an actual
     * button action, not a direct Intro -> Start story link. */
    const gateResult = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const enter = document.querySelector('.intro-age-confirm');
            const exit = document.querySelector('.intro-age-decline');
            if (!enter || !exit) return { present: false };
            const unconfirmed = localStorage.getItem(setup.AgeGate.STORAGE_KEY) !== 'confirmed';
            const before = State.passage;
            enter.click();
            const afterConfirm = State.passage;
            const stored = localStorage.getItem(setup.AgeGate.STORAGE_KEY);
            Engine.play('Intro');
            const remembered = document.querySelector('.intro-age-confirm')?.dataset.soupirI18nKey === 'intro.enter';
            document.querySelector('.intro-age-decline')?.click();
            const afterExit = State.passage;
            Engine.play('Intro');
            /* Returning from the explicit exit must require another consent click
               before the rest of this smoke may load a campaign. */
            document.querySelector('.intro-age-confirm')?.click();
            return { present: true, unconfirmed, before, afterConfirm, stored, remembered, afterExit };
        })()`)})`,
        returnByValue: true
    });
    const gate = gateResult.result?.value || {};
    if (!gate.present || !gate.unconfirmed || gate.before !== "Intro"
        || gate.afterConfirm !== "Start" || gate.stored !== "confirmed"
        || !gate.remembered || gate.afterExit !== "AgeGateExit") {
        throw new Error(`Real browser adult-content confirmation failed: ${JSON.stringify(gate)}`);
    }

    /* v060 deliberately short: real Chrome + SugarCube age-gate +
     * shared resident-story architecture without 1,800-test traversal. */
    const report = await call("Runtime.evaluate", {
      expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
        const R=setup.ResidentStories,S=setup.SocialFabric;
        const keys=['followAdult','followYoung','noNewsAdult','noNewsYoung','alreadyAsked','unavailable'];
        const translations=['en','fr','es','hu'].every(lang=>keys.every(key=>
          typeof setup.translations[lang]['social060.'+key]==='string'));
        const modules=Object.keys(R.POLICIES||{}).sort();
        const providers=setup.ConversationProviders.list().filter(p=>p.id==='resident-stories-060');
        const weights=S.storyWeights();
        const chapters=typeof S.nextStoryChapter==='function';
        const generationObserver=setup.ConversationProviders.renderedObservers.some(
          ([owner,method])=>owner==='ResidentGenerations061'&&method==='observeDisplayed');
        return {translations,modules,providers:providers.length,weights,chapters,generationObserver,
          version:setup.GAME_VERSION,ageGate:State.passage};
      })()`)})`,
      returnByValue:true
    });
    const probe=report.result?.value || {};
    if(!probe.translations || !probe.chapters || probe.providers!==1
      || probe.weights?.ongoing!==20 || probe.weights?.newStory!==8
      || probe.modules?.join(',')!==(Number(String(options.expectVersion).split('.').at(-1))>=61
        ?'authored,crossGeneration,residentBiography,residentSocial,youngSocial'
        :'authored,residentBiography,residentSocial,youngSocial')
      || probe.version!==options.expectVersion || probe.ageGate!=='Start'
      || (Number(String(options.expectVersion).split('.').at(-1))>=62 && !probe.generationObserver))
      throw new Error('v060 browser story registry validation failed: '+JSON.stringify(probe));
    // Real navigation is bounded: a hung SugarCube transition must fail,
    // not monopolise Chromium or be mistaken for a passing smoke.
    const navigation=await Promise.race([
      call("Runtime.evaluate",{expression:'SugarCube.Engine.play("BastionCentralSquare")',returnByValue:true}),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error('v060 BastionCentralSquare navigation exceeded 20000ms')),20000))
    ]);
    if(navigation.exceptionDetails)throw new Error(JSON.stringify(navigation.exceptionDetails));
    console.log('BROWSER V060 NAVIGATION PASSED');
    if(problems.length)throw new Error('Browser reported script errors: '+problems.join('; '));
    console.log('BROWSER V060 TARGETED PASSED',JSON.stringify(probe));
} catch (error) {
    console.error("BROWSER SMOKE FAILED");
    console.error(error.message);
    process.exitCode = 1;
} finally {
    // The standalone smoke test has already reached its verdict. Shutdown is
    // synchronous: waiting for CDP WebSocket/HTTP keep-alives can otherwise
    // hold the Node runner open after a successful Chromium traversal.
    try { socket?.close(); } catch {}
    if (browser && !browser.killed) browser.kill("SIGKILL");
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    server.close();
    if (userDir) {
        // Chromium can briefly recreate a lock file while SIGKILL is pending;
        // a best-effort cache cleanup must never invert the test verdict.
        try { fs.rmSync(userDir, { recursive: true, force: true }); }
        catch (error) { if (!["ENOTEMPTY", "EBUSY", "ENOENT"].includes(error.code)) console.error(error); }
    }
    process.exit(process.exitCode || 0);
}
