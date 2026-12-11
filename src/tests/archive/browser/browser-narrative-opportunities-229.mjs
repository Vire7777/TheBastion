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


    const evaluate = async source => {
        const result=await call("Runtime.evaluate", {
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(source)})`,
            returnByValue:true
        });
        if(result.exceptionDetails) throw new Error(result.exceptionDetails.text || JSON.stringify(result.exceptionDetails));
        return result.result?.value;
    };
    const age=await evaluate(`(() => {
        const gate = document.querySelector('.intro-age-confirm');
        if(!gate) return { error: 'missing age gate', passage: State.passage };
        gate.click();
        return { passage: State.passage, version: setup.GAME_VERSION };
    })()`);
    if(age?.passage !== 'Start' || age?.version !== options.expectVersion) throw new Error('age/version '+JSON.stringify(age));
    const launch=await evaluate(`(() => {
        setup.Economy.setTokens(100);
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.set('infirmaryStage','finished');
        setup.Housing.ensure().assigned=true;
        setup.WorldState.setHousingStatus('shared');
        const population=setup.NPC.ensurePopulation();
        setup.WorldState.setClock(2,9,0);
        let selected=null;
        const prior=setup.NPCAutonomy.random;
        setup.NPCAutonomy.random=()=>0;
        try {
            for(const holder of population){
                if(!setup.NPCLife.adult(holder))continue;
                for(const link of setup.NPCAutonomy.links(holder)){
                    const worker=setup.NPCState.personById(link.targetId);
                    if(!worker || !setup.PowerLevers.sources(holder,worker,2).some(x=>x.type==='professional')) continue;
                    const record=setup.NPCAutonomy.perform({actor:holder,target:worker,link,kind:'wagePressure',
                        leverage:'professional',amount:0},2);
                    if (!record) continue;
                    const rumour=setup.Rumours.activePublishedFacts().find(x=>x.id==='social:'+record.id);
                    if (!rumour) continue;
                    selected={holder,worker,record,rumour};break;
                }
                if(selected)break;
            }
        } finally {setup.NPCAutonomy.random=prior;}
        if(!selected)return {error:'no real published wage pressure',population:population.length};
        window.__op229={id:selected.record.id,holder:selected.holder.id,worker:selected.worker.id};
        setup.WorldState.setClock(3,9,0);
        setup.WorldState.setLocationId(6);
        Engine.play('BastionMyceliumWorks');
        setup.Rumours.recordKnowledge(selected.rumour,'passing','street');
        setup.GameModal.openPeopleNotebook();
        const btn=[...document.querySelectorAll('.npc-notebook-person')]
            .find(x=>x.textContent.includes('('));
        const roots=[...document.querySelectorAll('.npc-notebook')].map(x=>x.innerText?.slice(0,220));
        const item=setup.NarrativeOpportunities.caseFor(selected.record.id);
        return {version:setup.GAME_VERSION,population:population.length,heard:!!item,
            kind:item?.kind,knowledge:item?.level,button:!!btn,roots,
            caseText:setup.NarrativeOpportunities.text('notebookItem',{
                target:setup.World.personName(selected.worker),source:setup.NarrativeOpportunities.levelLabel(item),day:item.day})};
    })()`);
    console.log('[OP229] known affair notebook',JSON.stringify(launch));
    if(launch?.error||launch.version!==options.expectVersion||launch.population<60||
       !launch.heard||launch.kind!=='wagePressure'||launch.knowledge!==1||!launch.button)
       throw new Error('Notebook did not show the actually heard rumour: '+JSON.stringify(launch));
    const opened=await evaluate(`(() => {
        const text=setup.NarrativeOpportunities.caseFor(window.__op229.id);
        const row=[...document.querySelectorAll('.npc-notebook-person')]
            .find(x=>x.textContent.includes('('));
        row?.click();
        const panel=document.querySelector('.npc-opportunities-modal');
        const buttons=[...document.querySelectorAll('button')].filter(x=>x.textContent.includes(setup.NarrativeOpportunities.text('action.report')));
        return {clicked:!!row,panel:panel?.innerText?.slice(0,300),report:buttons.length,
            evidence:setup.NarrativeOpportunities.caseFor(window.__op229.id).verified};
    })()`);
    console.log('[OP229] opened contextual affair',JSON.stringify(opened));
    if(!opened.clicked||!opened.panel||opened.report!==1||opened.evidence!==null)
        throw new Error('Affair modal missing or disclosed hidden truth: '+JSON.stringify(opened));
    const pic=await call('Page.captureScreenshot',{format:'png'});
    if(pic.data)fs.writeFileSync(path.resolve(PROJECT,'narrative-opportunities-229.png'),Buffer.from(pic.data,'base64'));
    // v236 guards the newly opened scene against the second click of a double-click.
    // A deliberate follow-up choice must wait for that short guard to expire.
    await sleep(360);
    const choice=await evaluate(`(() => {
        const button=[...document.querySelectorAll('button')].find(x=>x.textContent.includes(setup.NarrativeOpportunities.text('action.report')));
        const before=setup.WorldState.absoluteMinute();
        const old=setup.NarrativeOpportunities.roll;
        setup.NarrativeOpportunities.roll=()=>0.99;
        try {button?.click();}finally{setup.NarrativeOpportunities.roll=old;}
        const after=setup.NarrativeOpportunities.caseFor(window.__op229.id);
        return {clicked:!!button,elapsed:setup.WorldState.absoluteMinute()-before,
            outcome:after?.outcome,active:after?.actionable,
            scene:document.querySelector('.npc-opportunities-modal')?.innerText?.slice(0,420)};
    })()`);
    console.log('[OP229] unproved formal accusation',JSON.stringify(choice));
    if(!choice.clicked||choice.elapsed!==45||choice.outcome!=='dismissed'||choice.active)
        throw new Error('Real case button did not commit the outcome: '+JSON.stringify(choice));
    const later=await evaluate(`(() => {
        setup.GameModal.close();
        setup.WorldState.setClock(32,10,0);
        const decision=setup.NarrativeOpportunities.decision(window.__op229.id);
        const record=setup.EventLedger.findRecord(window.__op229.id);
        return {decision:decision?.outcome,known:!!record&&setup.EventLedger.knows(record.id,'player'),
            history:setup.EventLedger.forActor(window.__op229.worker,{limit:30}).some(x=>x.id===record.id)};
    })()`);
    console.log('[OP229] memory day32',JSON.stringify(later));
    if(later.decision!=='dismissed'||!later.known||!later.history)
        throw new Error('Post-save long memory missing '+JSON.stringify(later));
    console.log('NARRATIVE OPPORTUNITIES V229 BROWSER SMOKE PASSED (real notebook button, fallible accusation, 45 minutes, day32 history).');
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
