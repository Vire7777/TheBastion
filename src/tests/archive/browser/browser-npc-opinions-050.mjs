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
    const initial = await inGame(`(() => {
        setup.GameModal.close({silent:true});
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.set('infirmaryStage','finished');
        setup.Housing.ensure().assigned=true;
        setup.Housing.ensure().type='shared';
        setup.WorldState.setHousingStatus('shared');
        setup.WorldState.setClock(20,9,0);
        setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');
        const people=setup.NPC.ensurePopulation().filter(p=>p.alive!==false);
        if(people.length<4)return {error:'insufficient residents'};
        const [speaker,b,c,d]=people;
        b.firstName='Sarah';b.lastName='Persan';
        c.firstName='Sari';c.lastName='Prout';
        d.firstName='Saralala';d.lastName='Hourtignol';
        for(const p of [b,c,d])setup.NPC.revealPublicName(p);
        const link=setup.NPC.ensureLink(speaker,b.id);
        Object.assign(link,{affinity:45,trust:60,familiarity:65});
        Object.assign(setup.Reputation.individual.ensure(speaker),{
            familiarity:85,affinity:90,trust:95,respect:80,resentment:0});
        setup.SocialActions.ensureProfile(speaker).memory.lastNpcInitiativeDay=setup.SocialActions.day();
        function emit(kind,day,actor,target){
           setup.WorldState.setClock(day,12,0);
           return setup.EventLedger.emit({id:'browser-op050:'+kind+':'+day,
             source:'npcAutonomy',family:'residentSocial',type:kind,
             actorIds:[actor.id,target.id],witnessIds:[actor.id,target.id],
             truth:{actorId:actor.id,targetId:target.id}});
        }
        emit('quarrel',3,speaker,b);emit('reconcile',8,speaker,b);
        emit('loan',12,speaker,b);emit('repayment',18,b,speaker);
        setup.WorldState.setClock(20,9,0);
        const place=Number(speaker.homeLocation)||Number(speaker.workLocation)||4;
        setup.WorldState.setLocationId(place);
        speaker.state.currentLocation=place;
        speaker.state.currentVenue=null;speaker.state.activity='resting';
        return {version:setup.GAME_VERSION,speakerId:speaker.id,targetId:b.id,place,
            reminders:setup.NPCOpinions.reminders(speaker,b).map(x=>x.kind),
            known:setup.NPC.isFullNameKnown(b)};
    })()`);
    console.log('OPINION050 prepared',JSON.stringify(initial));
    if(initial.error || initial.version!==options.expectVersion || !initial.known
        || JSON.stringify(initial.reminders)!==JSON.stringify(['loan','repayment']))
        throw new Error('Opinion fixture failed '+JSON.stringify(initial));
    const opened=await inGame(`(() => {
        setup.GameModal.openConversation('${initial.speakerId}');
        return {modal:!!document.querySelector('.conversation-modal'),
           buttons:[...document.querySelectorAll('.conversation-modal button')].map(b=>b.textContent),
           knownBefore:setup.EventLedger.forObserver('player',50).some(r=>r.family==='opinions050')};
    })()`);
    console.log('OPINION050 opened',JSON.stringify(opened));
    await sleep(1200); // Let the native modal transition guard clear before a real click.
    if(!opened.modal || !opened.buttons.some(x=>x.includes('What do you think of')) || opened.knownBefore)
        throw new Error('Opinion conversation action missing '+JSON.stringify(opened));
    const click=await inGame(`(() => {
        const menu=[...document.querySelectorAll('.conversation-modal button')]
            .find(b=>b.textContent.includes('What do you think of'));
        menu?.click();
        return {clicked:!!menu,mode:document.querySelector('.conversation-modal .opinion050-search')?'search':'pending',guard:setup.GameModal._transitionUntil-Date.now()};
    })()`);
    console.log('OPINION050 click',JSON.stringify(click));
    await sleep(700);
    const search=await inGame(`(() => {
        const input=document.querySelector('.conversation-modal .opinion050-search input');
        const options=()=>[...document.querySelectorAll('.conversation-modal .opinion050-option')].map(x=>x.textContent);
        if(!input)return {error:'missing inline search input'};
        input.value='sa';input.dispatchEvent(new Event('input',{bubbles:true}));const before=options();
        input.value='sar';input.dispatchEvent(new Event('input',{bubbles:true}));const three=options();
        input.value='sarah';input.dispatchEvent(new Event('input',{bubbles:true}));const exact=options();
        return {before,three,exact,hasInput:true};
    })()`);
    console.log('OPINION050 search',JSON.stringify(search));
    if(search.error || search.before.length!==0 || search.three.length!==3
        || search.exact.length!==1 || search.exact[0]!=='Sarah Persan')
        throw new Error('Three-letter progressive search failed '+JSON.stringify(search));
    const chosen=await inGame(`(() => {
        const candidate=[...document.querySelectorAll('.conversation-modal .opinion050-option')]
           .find(b=>b.textContent==='Sarah Persan');
        candidate?.click();
        return {clicked:!!candidate};
    })()`);
    await sleep(700);
    const result=await inGame(`(() => {
        return {clicked:${chosen.clicked ? 'true' : 'false'},
            text:document.querySelector('.conversation-modal .conversation-opening')?.textContent||'',
            searchGone:!document.querySelector('.conversation-modal .opinion050-search'),
            remembered:setup.EventLedger.forObserver('player',80).filter(r=>r.family==='opinions050').length};
    })()`);
    console.log('OPINION050 answer',JSON.stringify(result));
    if(!result.clicked || !result.searchGone || !result.text.includes('Sarah Persan')
        || result.remembered<1)
        throw new Error('Opinion answer was not rendered via real conversation '+JSON.stringify(result));
    console.log('OPINION050 REAL BROWSER PASSED');
} catch (error) {
    console.error('OPINION050 REAL BROWSER FAILED');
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
