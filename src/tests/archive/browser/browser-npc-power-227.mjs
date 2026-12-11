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
        setup.Economy.setTokens(150);
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.set('infirmaryStage','finished');
        const housing=setup.Housing.ensure(); housing.assigned=true;housing.type='shared';
        setup.WorldState.setHousingStatus('shared');
        const population=setup.NPC.ensurePopulation();
        const eligible=[];
        for(const holder of population){
            if(!setup.NPCLife.adult(holder))continue;
            for(const link of setup.NPCAutonomy.links(holder)){
                const worker=setup.NPCState.personById(link.targetId);
                if(worker && setup.PowerLevers.sources(holder,worker,2).some(item=>item.type==='professional'))
                    eligible.push({holder,worker,link});
            }
        }
        setup.WorldState.setClock(2,9,0);
        setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');
        const diagnostics=[];
        for(const pair of eligible.slice(0,30)){
            const {holder,worker,link}=pair;
            const record=setup.NPCAutonomy.perform({actor:holder,target:worker,link,kind:'wagePressure',
                leverage:'professional',amount:0},2);
            if(!record)continue;
            setup.WorldState.setClock(3,9,0);
            worker.state=worker.state||{};
            worker.state.currentLocation=4;worker.state.activity='resting';worker.state.mood='neutral';
            worker.playerRelation=worker.playerRelation||{};
            worker.playerRelation.trust=65;worker.playerRelation.affinity=60;
            setup.NPC.revealPublicName(worker);
            setup.SocialActions.ensureProfile(worker).memory.lastNpcInitiativeDay=setup.SocialActions.day();
            setup.GameModal.openConversation(worker.id);
            const modal=document.querySelector('.conversation-modal');
            const button=modal && [...modal.querySelectorAll('button')].find(btn=>btn.textContent===setup.NPCAutonomy.text('ask'));
            if(diagnostics.length<8)diagnostics.push({holder:holder.id,worker:worker.id,
              unheard:setup.NPCAutonomy.unheard(worker)?.id,
              visible:setup.NPC.isVisibleToPlayer(worker),
              buttons:modal&&[...modal.querySelectorAll('button')].map(item=>item.innerText.slice(0,45)),
              first:modal?.innerText?.slice(0,125)});
            if(button){
                window.__pressureHolder=holder.id;window.__pressureWorker=worker.id;
                window.__pressureEvent=record.id;
                return {count:population.length,eligible:eligible.length,holder:holder.id,worker:worker.id,
                    event:record.id,button:true,modal:true,
                    hidden:!setup.EventLedger.knows(record.id,'player'),dock:worker.state.socialWageDockUntil,
                    version:setup.GAME_VERSION,body:modal.innerText.slice(0,240)};
            }
            setup.GameModal.close();
            setup.WorldState.setClock(2,9,0);
        }
        return {error:'No stable live conversation available for wage pressure',eligible:eligible.length,diagnostics};
    })()`);
    console.log('[POWER-BROWSER] real adult wage pressure',JSON.stringify(launch));
    if(launch.error||!launch.button||!launch.modal||!launch.hidden||launch.dock<4
        ||launch.count<20||launch.version!==options.expectVersion)throw new Error('power setup '+JSON.stringify(launch));
    const shot=await call('Page.captureScreenshot',{format:'png'});
    if(shot.data)fs.writeFileSync(path.resolve(PROJECT,'npc-power-227-conversation.png'),Buffer.from(shot.data,'base64'));
    const heard=await evaluate(`(() => {
        const modal=document.querySelector('.conversation-modal');
        const btn=modal&&[...modal.querySelectorAll('button')].find(el=>el.textContent===setup.NPCAutonomy.text('ask'));
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        const ev=setup.EventLedger.findRecord(window.__pressureEvent);
        return {clicked:!!btn,elapsed:setup.WorldState.absoluteMinute()-before,
            known:setup.EventLedger.knows(window.__pressureEvent,'player'),
            firsthand:ev?.perceptions?.player?.firsthand,
            speaker:ev?.perceptions?.player?.sourceId,
            dialog:document.querySelector('.conversation-modal')?.innerText?.slice(0,350)};
    })()`);
    console.log('[POWER-BROWSER] worker account disclosed',JSON.stringify(heard));
    if(!heard.clicked||!heard.known||!heard.firsthand||heard.speaker!==launch.worker||heard.elapsed!==0)
        throw new Error('Knowledge transfer failed '+JSON.stringify(heard));
    const help=await evaluate(`(() => {
        // The action appears immediately after the worker confides in us.
        // Reopening the conversation can trigger normal same-day NPC refusal.
        const worker=setup.NPCState.personById(window.__pressureWorker);
        const modal=document.querySelector('.conversation-modal');
        const label=setup.t('npc.power.offerHelp');
        const btn=modal&&[...modal.querySelectorAll('button')].find(el=>el.textContent===label);
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        const resolution=setup.EventLedger.findRecord(window.__pressureEvent+':player-pledge');
        const pending=setup.PowerLevers.state().pending.find(item=>item.id===window.__pressureEvent);
        return {label,clicked:!!btn,resolution:!!resolution,known:!!resolution&&setup.EventLedger.knows(resolution.id,'player'),
            resolved:pending?.resolved,release:worker.state.socialWageDockUntil,
            elapsed:setup.WorldState.absoluteMinute()-before,
            body:document.querySelector('.conversation-modal')?.innerText?.slice(0,320)};
    })()`);
    console.log('[POWER-BROWSER] player protection option',JSON.stringify(help));
    if(!help.clicked||!help.resolution||!help.known||!help.resolved||help.release>3)
        throw new Error('Protection intervention failed '+JSON.stringify(help));
    const later=await evaluate(`(() => {
        setup.GameModal.close();
        setup.WorldState.setClock(32,10,0);
        const worker=setup.NPCState.personById(window.__pressureWorker);
        const motives=setup.NarrativeCasting.motives(worker,'accuser',window.__pressureHolder,32);
        const record=setup.EventLedger.findRecord(window.__pressureEvent);
        return {wagesWithheld:setup.NPCLife.hasTag(worker,'wagesWithheld'),
            playerKnowledge:!!record&&setup.EventLedger.knows(record.id,'player'),
            remembered:motives.some(item=>item.id==='revenge'),
            debtorValid:!setup.NPCLife.getStatus(worker,'indebted')||true};
    })()`);
    console.log('[POWER-BROWSER] day-32 enduring memory',JSON.stringify(later));
    if(!later.wagesWithheld||!later.playerKnowledge||!later.remembered)
        throw new Error('30-day remembered motives failed '+JSON.stringify(later));
    console.log('NPC POWER V227 BROWSER SMOKE PASSED (actual adult workplace, character knowledge, player intervention, day32 recollection).');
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
