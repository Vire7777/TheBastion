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


    async function inGame(js) {
        const raw = await call('Runtime.evaluate', {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
            returnByValue:true, awaitPromise:true
        });
        if(raw.exceptionDetails)throw new Error('Game JS: '+raw.exceptionDetails.text);
        return raw.result?.value;
    }
    const state = await inGame(`(() => {
        setup.GameModal.close({silent:true});
        setup.Economy.setTokens(60);
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.set('infirmaryStage','finished');
        setup.Housing.ensure().assigned=true;
        setup.Housing.ensure().type='shared';
        setup.WorldState.setHousingStatus('shared');
        setup.WorldState.setClock(2,9,0);
        setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');
        setup.NPC.ensurePopulation();setup.NPC.updateAllLocations();
        const C=setup.CommunityLife;
        const s=C.section();s.plans=[];s.serial=0;
        const r=setup.Rumours.ensure();r.lastGazetteDay=0;r.lastGazetteEntries=[];
        const p=C.prepare();
        return {day:p.day,hour:p.hour,location:p.locationId,noticeKnown:p.noticeKnown,
            population:setup.NPC.ensurePopulation().length,version:setup.GAME_VERSION,
            first:p.type};
    })()`);
    console.log('PUBLIC040 initial',JSON.stringify(state));
    if(state?.first!=='satire'||state.day!==8||state.hour!==18||state.location!==4||state.noticeKnown||state.population<180||state.version!==options.expectVersion)
        throw new Error('Invalid first public event: '+JSON.stringify(state));
    const gazette = await inGame(`(() => {
        const C=setup.CommunityLife,p=C.active();
        const before=setup.WorldState.tasks().filter(x=>x.id===C.taskId(p)).length;
        const purchase=setup.Rumours.openGazette(4);
        const element=document.querySelector('.rumour-gazette-list');
        const item=element&&[...element.querySelectorAll('p')].map(x=>x.innerText).find(x=>x.includes('Council'));
        return {ok:purchase.ok,seen:!!element,notice:!!item,
            title:document.querySelector('.rumour-gazette-modal')?.innerText.slice(0,120),
            before,known:p.noticeKnown,task:setup.WorldState.tasks().find(x=>x.id===C.taskId(p))?.meetingDay,
            knowledge:setup.EventLedger.knows(p.id+':noticeRead','player')};
    })()`);
    console.log('PUBLIC040 gazette actual DOM',JSON.stringify(gazette));
    if(!gazette?.ok||!gazette.seen||!gazette.notice||gazette.before!==0||!gazette.known||gazette.task!==8||!gazette.knowledge)
        throw new Error('Gazette display did not create real dated entry: '+JSON.stringify(gazette));
    await inGame(`(() => {
        setup.GameModal.close({silent:true});
        const p=setup.CommunityLife.active();
        setup.WorldState.setClock(p.day,p.hour,15);
        setup.WorldState.setLocationId(p.locationId);
        Engine.play('BastionCentralSquare');
        return true;
    })()`);
    await sleep(500); // the real passage display must settle before the encounter
    const crowd = await inGame(`(() => {
        const C=setup.CommunityLife;
        setup.NPC.updateAllLocations();
        C.tick();
        const live=C.active();
        const people=C.people(4);
        const instance=setup.ContextEvents.checkNow({source:'smallAction',completed:true,locationId:4,
            passage:'BastionCentralSquare'});
        const opened=!!instance&&setup.ContextEvents.openPending();
        return {status:live?.status,people:people.length,cast:live?.actorIds.length,
            stances:live?.stances,present:!!instance,opened,
            scene:document.querySelector('.public-community-040')?.innerText.slice(0,600),
            actions:[...document.querySelectorAll('.public-community-040 button')].map(x=>x.innerText),
            html:document.querySelector('.public-community-040')?.outerHTML.slice(-1700)};
    })()`);
    console.log('PUBLIC040 actual crowd',JSON.stringify(crowd));
    if(crowd?.status!=='happening'||crowd.people<2||crowd.cast<2||!crowd.present||!crowd.opened||!crowd.scene||crowd.actions.length<4)
        throw new Error('Public scene was not actually displayed: '+JSON.stringify(crowd));
    await sleep(1100); // honour the real modal transition guard
    const performed = await inGame(`(() => {
        const C=setup.CommunityLife,p=C.active();
        const actions=[...document.querySelectorAll('.public-community-040 .context-event-actions button')];
        const action=actions[1];
        const hadScene=!!action;
        if(action)action.click();
        return {hadScene,modal:[...document.querySelectorAll('.soupir-modal')].map(x=>x.className),activeEvent:setup.ContextEvents.ensure().activeEvent?.eventId,actionCount:actions.length,labels:actions.map(x=>x.textContent),outcome:p.outcome,choice:p.choice,
            rendered:!!document.querySelector('.context-event-result-modal .context-event-result-text'),
            aftermath:setup.ContextEvents.ensure().history.some(x=>x.eventId==='community_public_gathering_040')};
    })()`);
    console.log('PUBLIC040 click and result',JSON.stringify(performed));
    if(!performed?.hadScene||performed.choice!=='join'||!performed.rendered||!performed.aftermath)
        throw new Error('Public performance did not resolve in a real DOM: '+JSON.stringify(performed));
    const silence=await inGame(`(() => {
        setup.GameModal.close({silent:true});
        const C=setup.CommunityLife,s=C.section();
        s.plans=[];
        const day=setup.WorldState.currentDay();
        const p={id:'public040:browserHum',type:'humSilence',day,hour:20,locationId:0,
            begin:C.absolute(day,20),end:C.absolute(day,23),status:'announced',
            actorIds:[],participants:[],noticePublished:false,noticeKnown:false,seenByPlayer:false};
        s.plans.push(p);
        setup.WorldState.setClock(day,20,10);C.tick();
        const during={silent:C.humSilentNow(),humMode:setup.HumActivity.mode(),
            ahead:!!C.noticeFact(p.id),task:setup.WorldState.tasks().some(t=>t.id===C.taskId(p))};
        setup.WorldState.setClock(day,23,2);C.tick();
        return {...during,after:C.humSilentNow(),status:p.status,
            playerKnows:setup.EventLedger.knows(p.id+':began','player')};
    })()`);
    console.log('PUBLIC040 sudden Hum',JSON.stringify(silence));
    if(!silence?.silent||silence.humMode!=='silence'||silence.task||silence.after||silence.status!=='finished'||silence.playerKnows)
        throw new Error('Sudden silence public event did not work: '+JSON.stringify(silence));
    console.log('PUBLIC V040 REAL BROWSER PASSED');
} catch (error) {
    console.error('PUBLIC V040 REAL BROWSER FAILED');
    console.error(error.stack || error.message);
    process.exitCode = 1;
} finally {
    try { socket?.close(); } catch {}
    if (browser && !browser.killed) browser.kill('SIGKILL');
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    server.close();
    if(userDir){try{fs.rmSync(userDir,{recursive:true,force:true});}catch{}}
    process.exit(process.exitCode||0);
}
