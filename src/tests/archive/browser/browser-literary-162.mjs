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
    timeout: 15000,
    focus: "all"
};
for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (key === "--html") options.html = path.resolve(value || "");
    else if (key === "--chromium") options.chromium = path.resolve(value || "");
    else if (key === "--expect-version") options.expectVersion = String(value || "");
    else if (key === "--timeout") options.timeout = Math.max(1000, Number(value) || 15000);
    else if (key === "--focus" && ["all","gallery","society","venues","management","supplies","life","pit","pitops","street080","fence080","succession081","mycelium082","survival083","gaming085","gaming086","civic088","map088","profession092","politics096","politics098","politics099","politics100","politics101","hotfix102","hotfix103","hotfix104","hotfix105","hotfix106","hotfix107","hotfix108","hotfix109","hotfix110","beta121","salvage131","chronicle132","map133","art139","art141"].includes(value)) options.focus = value;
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


    const output=path.resolve(process.env.QA_OUTPUT_DIR||'qa/literary-162');fs.mkdirSync(output,{recursive:true});
    async function game(code) {
        const r=await call('Runtime.evaluate',{expression:'SugarCube.Scripting.evalJavaScript('+JSON.stringify(code)+')',returnByValue:true,awaitPromise:true});
        if(r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
        return r.result?.value;
    }
    await game(`(() => {
        document.querySelector('.intro-age-confirm')?.click();
        setup.setLanguage('Fran\u00e7ais');
        setup.WorldState.set('bastionStatus','resident');
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.set('infirmaryStage','finished');
        setup.WorldState.setClock(12,11,0);setup.WorldState.setLocationId(7);
        setup.WorldState.setMapSeen(true);
        const a=setup.NPC.ensurePopulation().filter(p=>p.alive!==false && p.age>=18).slice(0,3);
        setup.__literaryQA={ids:a.map(p=>p.id),resolve:setup.StoryArcs.resolve};
        setup.StoryArcs.resolve=()=>({success:true,margin:3});
        setup.Economy.setTokens(6);
        return true;
    })()`);
    const results=[];
    for(const viewport of [{width:1280,height:900,mobile:false},{width:390,height:844,mobile:true}]) {
        await call('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1});
        for(const language of ['English','Fran\u00e7ais','Espa\u00f1ol','Magyar']) {
            const record=await game(`(() => {
                setup.GameModal.close({silent:true});setup.setLanguage(${JSON.stringify(language)});
                const SA=setup.StoryArcs,q=setup.__literaryQA;
                SA.openLocker47({eventId:'arc_locker47',instanceId:'qa-preview',actorIds:[q.ids[0]],ownerId:q.ids[1]});
                const d=document.querySelector('.arc-locker47-modal'),c=d.querySelector('.soupir-modal-content'),p=c.querySelector('p');
                return {language:setup.getLanguage(),focus:document.activeElement.tagName,scrollTop:c.scrollTop,
                    paragraphVisible:p.getBoundingClientRect().top>=c.getBoundingClientRect().top,
                    choiceCount:c.querySelectorAll('button').length,whiteSpace:getComputedStyle(p).whiteSpace,
                    unresolved:/\{[A-Za-z_]+\}/.test(p.textContent),horizontalOverflow:c.scrollWidth>c.clientWidth+1};
            })()`);
            if(record.choiceCount!==5 || record.scrollTop!==0 || !record.paragraphVisible || record.focus!=='H2' || record.unresolved || record.whiteSpace!=='pre-line' || record.horizontalOverflow) throw new Error(JSON.stringify(record));
            results.push({...viewport,...record,pass:true});
            if(record.language==='fr') {
                const shot=await call('Page.captureScreenshot',{format:'png'});
                fs.writeFileSync(path.join(output,`locker47-${viewport.width}.png`),Buffer.from(shot.data,'base64'));
            }
        }
    }
    // Real handler clicks through the full three-event arc. Only the skill
    // roll is forced, so the run is deterministic; money, relations and thread
    // state are handled by the unchanged live game functions.
    await game(`(() => {setup.GameModal.close({silent:true});setup.setLanguage('Fran\u00e7ais');
      const q=setup.__literaryQA;setup.StoryArcs.openLocker47({eventId:'arc_locker47',instanceId:'qa-click-1',actorIds:[q.ids[0]],ownerId:q.ids[1]});return true;})()`);
    await sleep(450);
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    const keyboard=await game(`({focused:document.activeElement.tagName,isChoice:document.activeElement.closest('.context-event-actions')!==null})`);
    if(keyboard.focused!=='BUTTON'||!keyboard.isChoice) throw new Error('First choice unreachable by Tab: '+JSON.stringify(keyboard));
    const initial=await game(`(() => {document.querySelector('.arc-locker47-modal .context-event-actions button').click();
      return {result:!!document.querySelector('.context-event-result-text'),thread:setup.StoryArcs.activeThread('locker47')?.participated,focus:document.activeElement.tagName};})()`);
    if(!initial.result||!initial.thread||initial.focus!=='H2') throw new Error('Initial branch failed '+JSON.stringify(initial));
    await game(`(() => {setup.GameModal.close({silent:true});const q=setup.__literaryQA;setup.WorldState.setClock(14,11,0);setup.WorldState.setLocationId(4);
      setup.StoryArcs.openLocker47Market({eventId:'arc_locker47_market',instanceId:'qa-click-2',actorIds:[q.ids[2]]});return true;})()`);
    await sleep(450);
    const market=await game(`(() => {document.querySelector('.arc-locker47-market-modal .context-event-actions button').click();return {result:!!document.querySelector('.context-event-result-text'),marketDone:setup.StoryArcs.activeThread('locker47')?.marketDone,tokens:setup.Economy.tokens()};})()`);
    if(!market.result||!market.marketDone||market.tokens!==9) throw new Error('Market branch failed '+JSON.stringify(market));
    await game(`(() => {setup.GameModal.close({silent:true});const q=setup.__literaryQA;setup.WorldState.setLocationId(10);setup.Economy.setTokens(3);
      setup.StoryArcs.openLocker47Owner({eventId:'arc_locker47_owner',instanceId:'qa-click-3',actorIds:[q.ids[1]]});return true;})()`);
    await sleep(450);
    const owner=await game(`(() => {document.querySelectorAll('.arc-locker47-owner-modal .context-event-actions button')[2].click();
      const d=document.querySelector('.context-event-result-text'),t=setup.ContextEvents.thread('locker47');
      return {result:!!d,ownerDone:t?.ownerDone,marketDone:t?.marketDone,status:t?.status,tokens:setup.Economy.tokens(),unresolved:/\{[A-Za-z_]+\}/.test(d?.textContent||''),text:d?.textContent};})()`);
    if(!owner.result||!owner.ownerDone||!owner.marketDone||owner.status==='active'||owner.tokens!==0||owner.unresolved) throw new Error('Owner branch failed '+JSON.stringify(owner));
    const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,'locker47-owner-result-mobile.png'),Buffer.from(shot.data,'base64'));
    const final={version:info.gameVersion,status:'pass',viewportChecks:results,keyboard,initial,market,owner,
      pageErrors:problems.filter(p=>p.startsWith('pageerror:')),warnings:problems.filter(p=>!p.startsWith('pageerror:')),
      limits:['HTML injected into about:blank; mock WebStorage, not a native F5 test.','Large background/audio assets replaced in isolated test only.','No real Android device.','Skill outcome forced for the three-click arc.']};
    if(final.pageErrors.length) throw new Error(JSON.stringify(final.pageErrors));
    fs.writeFileSync(path.join(output,'browser-literary-162.json'),JSON.stringify(final,null,2)+'\n');
    console.log('LITERARY BROWSER PASS '+JSON.stringify({...final,viewportChecks:results.length,owner:{...owner,text:'recorded in JSON'}}));
} catch (error) {
    console.error("BROWSER SMOKE FAILED");
    console.error(error.message);
    process.exitCode = 1;
} finally {
    // The standalone smoke test has already reached its verdict. Shutdown is
    // synchronous: waiting for CDP WebSocket/HTTP keep-alives can otherwise
    // hold the Node runner open after a successful Chromium traversal.
    const trace = label => { if (process.env.BASTION_TRACE_CLEANUP === "1") console.log(`[BROWSER-CLEANUP] ${label}`); };
    trace("socket");
    try { socket?.close(); } catch {}
    trace("browser kill");
    if (browser && !browser.killed) browser.kill("SIGKILL");
    trace("server connections");
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    trace("server close");
    server.close();
    if (userDir) {
        trace("profile remove start");
        // Chromium can briefly recreate a lock file while SIGKILL is pending;
        // a best-effort cache cleanup must never invert the test verdict.
        try { fs.rmSync(userDir, { recursive: true, force: true }); }
        catch (error) { if (!["ENOTEMPTY", "EBUSY", "ENOENT"].includes(error.code)) console.error(error); }
    }
    trace("process exit");
    process.exit(process.exitCode || 0);
}
