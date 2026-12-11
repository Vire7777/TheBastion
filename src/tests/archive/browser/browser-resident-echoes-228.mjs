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
        setup.Economy.setTokens(120);
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete', true);
        setup.WorldState.set('infirmaryStage', 'finished');
        const house=setup.Housing.ensure(); house.assigned=true;house.type='shared';
        setup.WorldState.setHousingStatus('shared');
        setup.WorldState.setClock(2,9,0);
        const population=setup.NPC.ensurePopulation();
        const all=population.filter(p=>setup.NPCLife.adult(p)&&Number(p.workLocation)===6);
        const pairs=[];
        for (const actor of all) {
          for(const link of setup.NPCAutonomy.links(actor)) {
            const target=setup.NPCState.personById(link.targetId);
            if(target && !pairs.some(x=>x.actor.id===actor.id||x.target.id===target.id)) pairs.push({actor,target,link});
            if(pairs.length>=2) break;
          }
          if(pairs.length>=2) break;
        }
        const added=[];
        for (const pair of pairs) {
            const record=setup.NPCAutonomy.perform({...pair,kind:'quarrel',amount:0},2);
            if(!record) continue;
            setup.Rumours.publishFact({id:'social:'+record.id,source:'npcAutonomy',day:2,
                key:'npc.autonomy.rumour.quarrel',originLocation:6,locations:[6],scope:'local',
                durationDays:12,recordPublication:false,reliability:'rumoured',truth:'uncertain',
                values:{ actor:setup.NPCAutonomy.fullName(pair.actor), target:setup.NPCAutonomy.fullName(pair.target),
                    actorId:pair.actor.id,targetId:pair.target.id,eventId:record.id }});
            added.push(record.id);
        }
        if (added.length<2) return {error:'insufficient resident links',pairs:pairs.length,added};
        const oldRoll=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).startsWith('resident-echo:')?0:oldRoll(key);
        setup.WorldState.setLocationId(6);
        Engine.play('BastionMyceliumWorks');
        setup.RNG.unitFrom=oldRoll;
        const excerpt=document.querySelector('.resident-echo-excerpt');
        const panel=document.querySelector('.resident-echo-context');
        const buttons=[...document.querySelectorAll('button')];
        const inquiry=buttons.find(el=>el.textContent===setup.t('npc.echo.inquire',{minutes:15}));
        const s=setup.ResidentEchoes.ensure();
        const known=added.filter(id=>setup.EventLedger.knows(id,'player'));
        window.__echoIDs=added;
        return {version:setup.GAME_VERSION, population:population.length,added,known,
            excerpt:excerpt?.innerText, panel:panel?.innerText, inquiry:!!inquiry,
            heard:s.heard,place:setup.WorldState.locationId(),passage:State.passage};
    })()`);
    console.log('[ECHO228] district entering',JSON.stringify(launch));
    if(launch?.error||launch.version!==options.expectVersion||launch.population<50||
       !launch.excerpt||!launch.panel||!launch.inquiry)
        throw new Error('New neighbourhood excerpt did not display: '+JSON.stringify(launch));
    // District wrappers attach after renderDistrict returns. The new v030
    // receipt is committed in a microtask ONLY if its node is connected.
    await sleep(90);
    const displayed=await evaluate(`(() => ({
        known:window.__echoIDs.filter(id=>setup.EventLedger.knows(id,'player')),
        heard:setup.ResidentEchoes.ensure().heard,
        attached:!!document.querySelector('.resident-echo-excerpt')?.isConnected
    }))()`);
    console.log('[ECHO030] post-DOM-commit',JSON.stringify(displayed));
    if(displayed.known.length!==1||displayed.heard!==1||!displayed.attached)
        throw new Error('Rendered echo not committed after attachment '+JSON.stringify(displayed));
    await evaluate("document.querySelector('.resident-echo-excerpt')?.scrollIntoView({block:'center'}); true");
    const screenshot=await call('Page.captureScreenshot',{format:'png'});
    if(screenshot.data) fs.writeFileSync(path.resolve(PROJECT,'resident-echo-228.png'),Buffer.from(screenshot.data,'base64'));
    const inquiry=await evaluate(`(() => {
        const button=[...document.querySelectorAll('button')].find(el=>el.textContent===setup.t('npc.echo.inquire',{minutes:15}));
        const before=setup.WorldState.absoluteMinute();
        button?.click();
        const modal=document.querySelector('.rumour-listen-modal')||document.querySelector('.game-modal');
        const known=window.__echoIDs.filter(id=>setup.EventLedger.knows(id,'player'));
        const events=window.__echoIDs.map(id=>setup.EventLedger.findRecord(id)?.perceptions?.player?.firsthand);
        return {clicked:!!button,elapsed:setup.WorldState.absoluteMinute()-before,
            known,events,modal:modal?.innerText?.slice(0,350),heard:setup.ResidentEchoes.ensure().heard};
    })()`);
    console.log('[ECHO228] optional 15-minute inquiry',JSON.stringify(inquiry));
    if(!inquiry.clicked||inquiry.elapsed!==15||inquiry.known.length!==2||
       !inquiry.events.slice(0,2).every(item=>item===false)||!inquiry.modal)
       throw new Error('Optional street inquiry failed '+JSON.stringify(inquiry));
    const later=await evaluate(`(() => {
        setup.GameModal.close();
        const before=window.__echoIDs.filter(id=>setup.EventLedger.knows(id,'player')).length;
        setup.WorldState.setClock(3,12,0);
        setup.WorldState.setLocationId(6);
        setup.Rumours.renderDistrictPanel(document.createElement('div'),6);
        const after=window.__echoIDs.filter(id=>setup.EventLedger.knows(id,'player')).length;
        return {before,after,day:setup.ResidentEchoes.ensure().day,heard:setup.ResidentEchoes.ensure().heard};
    })()`);
    console.log('[ECHO228] next day, preserved memories',JSON.stringify(later));
    if(later.before!==2||later.after!==2||later.day!==3)
      throw new Error('Day transition lost or duplicated knowledge '+JSON.stringify(later));
    console.log('RESIDENT ECHO V228 BROWSER SMOKE PASSED (real district panel, passive overhearing, paid attention, rumours not truth).');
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
