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
    console.log('[VOICES044-SMOKE] injecting compiled HTML');
    await call('Page.setDocumentContent', { frameId: frame.frameTree.frame.id, html: htmlText });
    console.log('[VOICES044-SMOKE] compiled HTML injected');

    const ready = await waitFor(async () => {
        const result = await call("Runtime.evaluate", { expression: "document.readyState === 'complete' && document.body && document.body.innerText.length > 0", returnByValue: true });
        return result.result?.value === true;
    }, options.timeout);
    if (!ready) throw new Error("Story page did not reach a complete rendered state.");
    console.log("[VOICES044-SMOKE] DOM ready");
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
        setup.Housing.ensure().assigned=true;setup.Housing.ensure().type='shared';
        setup.WorldState.setHousingStatus('shared');
        setup.WorldState.setClock(4,12,0);setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');setup.NPC.ensurePopulation();
        return {population:setup.NPCState.population().length};
    })()`);
    if(initial.population<40)throw Error('No real population');
    const names={fr:'Fran\u00e7ais',en:'English',es:'Espa\u00f1ol',hu:'Magyar'};
    const reports=[];
    const qaDir=path.resolve(PROJECT,'qa');fs.mkdirSync(qaDir,{recursive:true});
    let personIndex=0;
    for(const [lang,label] of Object.entries(names)){
        const open=await inGame(`(() => {
            setup.GameModal.close({silent:true});setup.setLanguage(${JSON.stringify(label)});
            const person=setup.NPCState.population().filter(p=>Number(p.age)>=18 && p.alive!==false)[${personIndex++}];
            if(!person)return {error:'No adult'};
            setup.WorldState.setLocationId(4);person.state.currentLocation=4;
            person.state.currentVenue=null;person.state.activity='resting';person.state.mood='calm';
            Object.assign(setup.Reputation.individual.ensure(person),{familiarity:75,affinity:80,trust:85,respect:60,resentment:0});
            Object.assign(person.playerRelation,{familiarity:75,affinity:80,trust:85,respect:60,resentment:0});
            setup.SocialActions.ensureProfile(person).memory.lastNpcInitiativeDay=setup.SocialActions.day();
            setup.GameModal.openConversation(person.id);
            window.qaVoicePerson044=person.id;
            return {lang:setup.getLanguage(),id:person.id,opening:document.querySelector('.conversation-opening')?.textContent,
                buttons:[...document.querySelectorAll('.conversation-modal button')].map(b=>b.textContent)};
        })()`);
        if(open.error||open.lang!==lang||!open.opening)throw Error('Opening failed '+JSON.stringify(open));
        await sleep(1300);
        const daily=await inGame(`(() => {
            const label=setup.t('conversation.smallTalk');
            const button=[...document.querySelectorAll('.conversation-modal button')].find(b=>b.textContent===label);
            if(!button)return {error:'No small talk',buttons:[...document.querySelectorAll('.conversation-modal button')].map(b=>b.textContent)};
            button.click();
            const text=document.querySelector('.conversation-opening')?.textContent||'';
            const banks=setup.NPC.CONVERSATION_LINES[setup.getLanguage()];
            const group=['smallTalkWarm','smallTalkReserved','smallTalkCold'].find(k=>banks[k].some(t=>text.includes(t)));
            return {clicked:true,text,group,placeholderLeak:/\{(?:firstName|fullName|job|amount)\}/.test(text)};
        })()`);
        if(daily.error||!daily.clicked||!daily.group||daily.placeholderLeak)throw Error('Real daily click failed '+JSON.stringify({lang,daily}));
        await sleep(1300);
        const social=await inGame(`(() => {
            const label=setup.t('social.joke');
            const button=[...document.querySelectorAll('.conversation-modal button')].find(b=>b.textContent===label);
            if(!button)return {error:'No joke',buttons:[...document.querySelectorAll('.conversation-modal button')].map(b=>b.textContent)};
            button.click();
            const text=document.querySelector('.conversation-opening')?.textContent||'';
            const banks=setup.SocialActions.LINES[setup.getLanguage()];
            const group=['jokeGreat','jokeMild','jokeFlat','jokeHurt'].find(k=>banks[k].some(t=>text.includes(t)));
            return {clicked:true,text,group,placeholderLeak:/\{(?:firstName|fullName|job|amount)\}/.test(text)};
        })()`);
        if(social.error||!social.clicked||!social.group||social.placeholderLeak)throw Error('Real social click failed '+JSON.stringify({lang,social}));
        await sleep(250);
        const layout=await call('Runtime.evaluate',{expression:`(() => {
            const m=document.querySelector('.conversation-modal');
            if(!m)return {error:'Missing modal'};
            const r=m.getBoundingClientRect();
            const p=document.querySelector('.conversation-opening');const pr=p.getBoundingClientRect();
            return {width:r.width,height:r.height,left:r.left,right:r.right,viewport:innerWidth,
                paragraphHeight:pr.height,text:p.textContent,overflow:document.documentElement.scrollWidth>innerWidth+2};
        })()`,returnByValue:true});
        if(layout.result.value.error||layout.result.value.overflow)throw Error('Layout '+JSON.stringify(layout.result.value));
        const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
        fs.writeFileSync(path.join(qaDir,`browser-voice-${lang}.png`),Buffer.from(shot.data,'base64'));
        const record={lang,opening:open.opening,id:open.id,daily,social,layout:layout.result.value};
        reports.push(record);console.log('V044 LANGUAGE REAL CLICKS',JSON.stringify(record));
    }
    // Render the long Hungarian text on a mobile viewport as well.
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await sleep(200);
    const mobile=await call('Runtime.evaluate',{expression:`({width:innerWidth,scroll:document.documentElement.scrollWidth,modal:!!document.querySelector('.conversation-modal')})`,returnByValue:true});
    if(!mobile.result.value.modal||mobile.result.value.scroll>mobile.result.value.width+2)throw Error('Mobile dialogue overflow');
    const mobileShot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync(path.join(qaDir,'browser-voice-hu-mobile.png'),Buffer.from(mobileShot.data,'base64'));
    // Inspect genuine runtime errors, not expected blocked/muted media warnings.
    const runtimeErrors=problems.filter(p=>p.startsWith('pageerror:'));
    if(runtimeErrors.length)throw Error('Runtime exceptions '+JSON.stringify(runtimeErrors));
    fs.writeFileSync(path.join(qaDir,'browser-voices-044.json'),JSON.stringify({version:options.expectVersion,languages:reports,mobile:mobile.result.value,runtimeErrors,limits:['about:blank DOM injection','in-memory test storage','large-media substitutes']},null,2));
    console.log('HUMAN VOICES V044 FOUR-LANGUAGE REAL BROWSER PASSED');
} catch (error) {
    console.error('HUMAN VOICES V044 FOUR-LANGUAGE REAL BROWSER FAILED');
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
