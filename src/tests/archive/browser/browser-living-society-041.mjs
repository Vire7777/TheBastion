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
        setup.WorldState.setClock(4,9,0);
        setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');
        setup.NPC.ensurePopulation(); setup.NPC.updateAllLocations();
        const L=setup.PrivateLives,S=setup.SocialFabric;
        let e=null;
        for(const kind of L.THEMES){if(L.candidates(kind).length){e=L.create(4,kind); if(e)break;}}
        if(!e)return {error:'no pair could be created'};
        const actor=S.person(e.a);
        const place=Number(actor.homeLocation)||Number(actor.workLocation);
        setup.WorldState.setLocationId(place);
        actor.state.currentLocation=place;actor.state.currentVenue=null;actor.state.activity='resting';
        Object.assign(setup.Reputation.individual.ensure(actor),{familiarity:75,affinity:75,trust:85,respect:60,resentment:0});
        // A real visible resident can be clicked in the standard conversation UI.
        const before=setup.EventLedger.knows(e.id+':opening','player');
        const available=L.available(actor);
        return {id:actor.id,episode:e.id,kind:e.kind,place,before,available:available?.rec.id,
            version:setup.GAME_VERSION,visible:setup.NPC.isVisibleToPlayer(actor),
            conversation:setup.NPC.conversationAvailability(actor)};
    })()`);
    console.log('PRIVATE041 prepared',JSON.stringify(initial));
    if(initial?.error||initial?.version!==options.expectVersion||initial.before||!initial.available)
      throw new Error('Cannot prepare real personal dialogue '+JSON.stringify(initial));
    const open = await inGame(`(() => {
        const actor=setup.NPC.personById('${initial.id}');
        setup.SocialActions.ensureProfile(actor).memory.lastNpcInitiativeDay=setup.SocialActions.day();
        setup.GameModal.openConversation(actor.id);
        const modal=document.querySelector('.conversation-modal');
        const buttons=[...document.querySelectorAll('.conversation-modal button')];
        return {modal:!!modal,buttons:buttons.map(b=>b.textContent).slice(0,30),
            ask:buttons.find(b=>b.textContent.includes('Ask about personal')||b.textContent.includes('Ask for personal news')||b.textContent.includes('personal change'))?.textContent||null,
            visible:setup.NPC.isVisibleToPlayer(actor)};
    })()`);
    console.log('PRIVATE041 conversation DOM',JSON.stringify(open));
    if(!open.modal||!open.ask)throw new Error('Private conversation button absent '+JSON.stringify(open));
    await sleep(1400);
    const heard = await inGame(`(() => {
        const buttons=[...document.querySelectorAll('.conversation-modal button')];
        const b=buttons.find(x=>x.textContent.includes('Ask about personal')||x.textContent.includes('Ask for personal news')||x.textContent.includes('personal change'));
        if(b)b.click();
        const value=setup.EventLedger.knows('${initial.episode}:opening','player');
        return {clicked:!!b,known:value,
            text:document.querySelector('.conversation-opening')?.textContent?.slice(0,350)||'',
            modal:String(document.querySelector('.conversation-modal')?.textContent||'').slice(0,500)};
    })()`);
    console.log('PRIVATE041 clicked',JSON.stringify(heard));
    if(!heard.clicked||!heard.known||!heard.modal)
        throw new Error('Private story did not become player knowledge after real button click '+JSON.stringify(heard));
    const publicFollow = await inGame(`(() => {
        setup.GameModal.close({silent:true});
        const C=setup.CommunityLife, P=setup.PublicAfterlife;
        setup.WorldState.setClock(5,10,0);setup.WorldState.setLocationId(4);setup.NPC.updateAllLocations();
        const section=C.section();section.plans=[];section.serial=0;
        const plan=C.prepare();
        setup.WorldState.setClock(plan.day,plan.hour,5);setup.WorldState.setLocationId(plan.locationId);
        setup.NPC.updateAllLocations();C.tick();
        const started=plan.status;
        setup.WorldState.setClock(plan.day,plan.hour+3,0);C.tick();
        const finished=plan.status;
        const source=setup.EventLedger.has(plan.id+':ended');
        setup.WorldState.setClock(plan.day+4,10,0);P.advance(plan.day+4);
        const follow=setup.EventLedger.findRecord(plan.id+':public041:followup');
        const before=follow && setup.EventLedger.knows(follow.id,'player');
        if(!follow)return {started,finished,source,error:'followup missing'};
        let selected=null;const tried=[];
        for(const personId of follow.actorIds){
            const speaker=setup.NPC.personById(personId);
            if(!speaker)continue;
            setup.GameModal.close({silent:true});
            const place=Number(speaker.homeLocation)||Number(speaker.workLocation);
            setup.WorldState.setLocationId(place);
            speaker.state.currentLocation=place;speaker.state.currentVenue=null;speaker.state.activity='resting';
            Object.assign(setup.Reputation.individual.ensure(speaker),{familiarity:75,affinity:75,trust:85,respect:60,resentment:0});
            setup.SocialActions.ensureProfile(speaker).memory.lastNpcInitiativeDay=setup.SocialActions.day();
            setup.GameModal.openConversation(speaker.id);
            const btns=[...document.querySelectorAll('.conversation-modal button')];
            const ask=btns.find(x=>x.textContent.includes('after the public gathering'));
            tried.push({id:speaker.id,buttons:btns.map(x=>x.textContent).slice(0,15)});
            if(ask){selected={personId:speaker.id,ask:ask.textContent,visible:setup.NPC.isVisibleToPlayer(speaker)};break;}
        }
        return {started,finished,source,followId:follow.id,before,selected,
            personId:selected?.personId,ask:selected?.ask,visible:selected?.visible,tried};
    })()`);
    console.log('PUBLIC041 followup dialog',JSON.stringify(publicFollow));
    if(publicFollow.error||publicFollow.started!=='happening'||publicFollow.finished!=='finished'||
        !publicFollow.source||!publicFollow.followId||publicFollow.before||!publicFollow.ask)
        throw new Error('Public sequel could not be opened in DOM '+JSON.stringify(publicFollow));
    await sleep(1400);
    const publicHeard = await inGame(`(() => {
        const b=[...document.querySelectorAll('.conversation-modal button')]
          .find(x=>x.textContent.includes('after the public gathering'));
        if(b)b.click();
        return {clicked:!!b,known:setup.EventLedger.knows('${publicFollow.followId}','player'),
           text:String(document.querySelector('.conversation-modal')?.textContent||'').slice(0,550)};
    })()`);
    console.log('PUBLIC041 afterlife clicked',JSON.stringify(publicHeard));
    if(!publicHeard.clicked||!publicHeard.known)throw new Error('Public followup was not learned from actual dialog '+JSON.stringify(publicHeard));
    console.log('LIVING SOCIETY V041 REAL BROWSER PASSED');
} catch (error) {
    console.error('LIVING SOCIETY V041 REAL BROWSER FAILED');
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
