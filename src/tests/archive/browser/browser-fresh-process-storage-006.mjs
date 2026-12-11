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
    if(process.env.BASTION_MOBILE_QA==='1'){
        await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
        await call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36'});
    }

    // Enterprise Chromium policy blocks direct http://localhost and file:// page navigation.
    // Keep the existing smoke assertions untouched but inject the compiled page into about:blank.
    // These mock storage objects cannot validate persistence across browser sessions.
    // Inject an isolated storage snapshot before any SugarCube script executes.
    // Two independent Chromium processes exercise a full fresh-document boot.
    // The enterprise browser blocks all real navigation; this is NOT HTTP F5.
    const resumeSeed=process.env.BASTION_RESTART_SEED_PATH
        ? JSON.parse(fs.readFileSync(process.env.BASTION_RESTART_SEED_PATH,'utf8'))
        : {localStorage:{},sessionStorage:{}};
    await call("Runtime.evaluate", { expression: `(() => {
        const seed=${JSON.stringify(resumeSeed)};
        for (const name of ['localStorage', 'sessionStorage']) {
            const values = Object.assign(Object.create(null),seed[name]||{});
            Object.defineProperty(window, name, { configurable: true, value: {
                getItem: key => Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null,
                setItem: (key, value) => { values[key] = String(value); window[name][key] = String(value); },
                removeItem: key => { delete values[key]; delete window[name][key]; },
                clear: () => { for (const key of Object.keys(values)) {delete values[key];delete window[name][key];} },
                key: index => Object.keys(values)[index] || null,
                get length() { return Object.keys(values).length }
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
        const r = await call('Runtime.evaluate',{expression:"typeof SugarCube !== 'undefined' && typeof SugarCube.Scripting !== 'undefined' && document.readyState === 'complete'",returnByValue:true});
        return r.result?.value === true;
    },45000);
    if(!ready)throw Error('v005 Chromium isolated story boot failed');
    const game = async source => {
        const r=await call('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(source)})`,returnByValue:true,awaitPromise:true});
        if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
        return r.result?.value;
    };
    const assertions=[];
    if(process.env.BASTION_MOBILE_QA==='1'){
        const device=await call('Runtime.evaluate',{expression:'({width:window.innerWidth,ua:navigator.userAgent})',returnByValue:true});
        const info=device.result?.value||{};
        if(!info.ua?.includes('Android')||info.width>500)throw Error('Mobile browser emulation not active: '+JSON.stringify(info));
        console.log('MOBILE EMULATION ACTIVE',JSON.stringify(info));
    }
    const check=(label,condition,record)=>{
        if(!condition)throw Error(`${label}: ${JSON.stringify(record).slice(0,400)}`);
        assertions.push(label);console.log('PASS',label);
    };
    if(process.env.BASTION_RESTART_SEED_PATH){
        // Headless document injection always boots Intro; it is NOT a true F5.
        // Validate that both slot containers and an externally supplied session
        // can be reloaded inside a completely fresh JavaScript process.
        const returned=await game(`(() => {
            const key=setup.SAVE_FORMAT.sessionStateKey;
            const original=${JSON.stringify(resumeSeed.sessionStorage['soupir-the-bastion.state'])};
            const restoredSlot=Save.slots.get(0);
            const restoredAuto=Save.autosave.get();
            const decoded=LZString.decompressFromUTF16(original);
            State.reset();
            sessionStorage.setItem(key,original);
            const restored=State.restore();
            return {
                version:setup.GAME_VERSION,passage:State.passage,
                marker:State.variables.__codecRegression005?.accent,
                restored,hasAuto:!!restoredAuto,hasSlot:!!restoredSlot,
                consent:localStorage.getItem(setup.AgeGate.STORAGE_KEY),
                codec:setup.SaveSystem.FastStorageCodec.installed,
                decoded:typeof decoded==='string' && decoded.includes('ébène')
            };
        })()`);
        check('fresh JS process restores session and both slot types',
            returned.version===options.expectVersion&&returned.marker==='ébène, ő, 👩🏽‍🔧'&&
            returned.restored&&returned.passage==='Start'&&returned.hasAuto&&returned.hasSlot&&
            returned.consent==='confirmed'&&returned.codec&&returned.decoded,returned);
        console.log('FRESH PROCESS SESSION DECODE PASSED',JSON.stringify(returned));
    } else {
    let info=await game(`(() => ({version:setup.GAME_VERSION,installed:setup.SaveSystem.FastStorageCodec.installed,marker:setup.SaveSystem.FastStorageCodec.MARKER,passage:State.passage}))()`);
    check('boot + codec installation',info.version===options.expectVersion&&info.installed===true,info);
    info=await game(`(() => {document.querySelector('.intro-age-confirm')?.click();return {passage:State.passage,confirmed:localStorage.getItem(setup.AgeGate.STORAGE_KEY)};})()`);
    check('adult confirmation',info.passage==='Start'&&info.confirmed==='confirmed',info);
    const test=await game(`(() => {
        const codec=setup.SaveSystem.FastStorageCodec;
        const sample=JSON.stringify({accent:'élève, Ágnes, Špela',notes:'👩🏽‍🔧 — écoute',events:Array.from({length:120},(_,i)=>'d'+i)});
        const newEncoded=LZString.compressToUTF16(sample);
        const oldEncoded=codec.originalCompress(sample);
        const malformed=newEncoded.slice(0,-12);
        return {newLength:newEncoded.length,oldLength:oldEncoded.length,roundtripNew:LZString.decompressFromUTF16(newEncoded)===sample,
                roundtripOld:LZString.decompressFromUTF16(oldEncoded)===sample,legacyFormat:!oldEncoded.startsWith(codec.MARKER),
                corruptRejected:LZString.decompressFromUTF16(malformed)===null,base64Unchanged:LZString.compressToBase64('abc')===codec.originalCompress('abc')};
    })()`);
    check('new + old UTF16 payloads roundtrip',test.roundtripNew&&test.roundtripOld&&test.legacyFormat&&test.corruptRejected,test);
    info=await game(`(() => {
        State.variables.__codecRegression005={source:'direct',accent:'ébène, ő, 👩🏽‍🔧',day:State.variables.day};
        State.create(State.passage);
        const key=setup.SAVE_FORMAT.sessionStateKey;
        const encoded=sessionStorage.getItem(key);
        const decoded=LZString.decompressFromUTF16(encoded);
        const marker=setup.SaveSystem.FastStorageCodec.MARKER;
        return {encoded:encoded.startsWith(marker),decoded:decoded.includes('ébène'),length:encoded.length,valid:!!JSON.parse(decoded)};
    })()`);
    check('native SugarCube session serialization',info.encoded&&info.decoded&&info.valid,info);
    info=await game(`(() => {
        const key=setup.SAVE_FORMAT.sessionStateKey;
        const encoded=sessionStorage.getItem(key);
        const old=setup.SaveSystem.FastStorageCodec.originalCompress(LZString.decompressFromUTF16(encoded));
        State.reset();sessionStorage.setItem(key,old);
        const ok=State.restore();
        return {ok,oldFormat:!old.startsWith(setup.SaveSystem.FastStorageCodec.MARKER),marker:State.variables.__codecRegression005?.accent};
    })()`);
    check('restore genuine legacy SugarCube session after reset',info.ok===true&&info.marker==='ébène, ő, 👩🏽‍🔧'&&info.oldFormat,info);
    info=await game(`(() => {
        State.create(State.passage);
        const key=setup.SAVE_FORMAT.sessionStateKey;
        const raw=sessionStorage.getItem(key);
        State.reset();sessionStorage.setItem(key,raw);
        const ok=State.restore();
        return {ok,marker:State.variables.__codecRegression005?.accent,encoded:raw.startsWith(setup.SaveSystem.FastStorageCodec.MARKER)};
    })()`);
    check('restore new session codec after reset, F5-equivalent in isolated storage',info.ok===true&&info.encoded&&info.marker==='ébène, ő, 👩🏽‍🔧',info);
    info=await game(`(() => {
        State.create(State.passage);
        const native=Save.slots.save(0,'test v005');
        const key=setup.SAVE_FORMAT.manualStoreKey;
        const raw=localStorage.getItem(key);
        const slot=Save.slots.get(0);
        return {native,starts:raw?.startsWith(setup.SaveSystem.FastStorageCodec.MARKER),stored:!!slot,
            version:slot?.bastionGameVersion,marker:slot?.state?.history?.[0]?.variables?.__codecRegression005?.accent,
            bytes:raw?.length};
    })()`);
    check('manual save + read with new codec',info.native&&info.starts&&info.stored,info);
    info=await game(`(() => {
        const key=setup.SAVE_FORMAT.manualStoreKey;
        const raw=localStorage.getItem(key);
        const old=setup.SaveSystem.FastStorageCodec.originalCompress(LZString.decompressFromUTF16(raw));
        localStorage.setItem(key,old);
        const slot=Save.slots.get(0);
        return {old:!old.startsWith(setup.SaveSystem.FastStorageCodec.MARKER),slot:!!slot,marker:slot?.state?.history?.[0]?.variables?.__codecRegression005?.accent,
               manualKeyPreserved:localStorage.getItem(key)===old};
    })()`);
    check('read v004-era manual slot container',info.old&&info.slot&&info.manualKeyPreserved,info);
    info=await game(`(() => {
        const ok=Save.slots.load(0);
        const marker=State.variables.__codecRegression005?.accent;
        return {ok,marker,passage:State.passage};
    })()`);
    check('loading previously encoded manual slot',info.ok&&info.marker==='ébène, ő, 👩🏽‍🔧',info);
    info=await game(`(() => {
        const ok=Save.autosave.save('native v005 autosave');
        const have=Save.autosave.has();
        const stored=Save.autosave.get();
        const raw=localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey);
        return {ok,have,stored:!!stored,marker:raw?.startsWith(setup.SaveSystem.FastStorageCodec.MARKER),value:stored?.state?.history?.[0]?.variables?.__codecRegression005?.accent};
    })()`);
    check('manual and automatic slots can coexist',info.ok&&info.have&&info.stored&&info.marker,info);
    if(process.env.BASTION_SEED_OUTPUT){
        const snapshot=await game(`(() => {
            const scan=store=>{const values={};for(let i=0;i<store.length;i++){
                const k=store.key(i);values[k]=store.getItem(k)
            }return values};
            return {localStorage:scan(localStorage),sessionStorage:scan(sessionStorage)};
        })()`);
        fs.writeFileSync(process.env.BASTION_SEED_OUTPUT,JSON.stringify(snapshot),'utf8');
        const olderSession=await game(`(() => {
            const key=setup.SAVE_FORMAT.sessionStateKey;
            return setup.SaveSystem.FastStorageCodec.originalCompress(
                LZString.decompressFromUTF16(sessionStorage.getItem(key)));
        })()`);
        const legacySeed=JSON.parse(JSON.stringify(snapshot));
        legacySeed.sessionStorage['soupir-the-bastion.state']=olderSession;
        fs.writeFileSync(process.env.BASTION_SEED_OUTPUT+'.legacy',JSON.stringify(legacySeed),'utf8');
        check('snapshot persisted for clean browser restart',
            !!snapshot.sessionStorage['soupir-the-bastion.state']&&
            !!snapshot.localStorage['soupir-the-bastion.saves'],Object.keys(snapshot));
    }
    if(!process.env.BASTION_SEED_OUTPUT){
    info=await game(`(() => {
        const key=setup.SAVE_FORMAT.manualStoreKey;
        const del=Save.slots.delete(0),stillAuto=Save.autosave.has(),slot=Save.slots.has(0),cleared=Save.clear();
        return {del,stillAuto,slot,cleared,key:localStorage.getItem(key)?.slice(0,30)||null};
    })()`);
    check('native slot deletion and Clear All',info.del===true&&info.stillAuto===true&&info.slot===false&&info.cleared===true&&info.key===null,info);

    }
    if(process.env.BASTION_BENCH_STATES){
        const states=path.resolve(process.env.BASTION_BENCH_STATES);
        const bench=[];
        for(const day of [1,60,180]){
            const snapshot=JSON.parse(fs.readFileSync(path.join(states,`state-day-${day}.json`),'utf8'));
            const code=`(() => {
                const payload=${JSON.stringify(snapshot)};
                const codec=setup.SaveSystem.FastStorageCodec;
                const newCompress=LZString.compressToUTF16;
                const results={day:${day},stateBytes:JSON.stringify(payload).length};
                for(const mode of ['legacy','new']){
                    LZString.compressToUTF16=mode==='legacy'?codec.originalCompress:newCompress;
                    State.reset();
                    for(const key of Object.keys(State.variables))delete State.variables[key];
                    Object.assign(State.variables,structuredClone(payload));
                    setup.SaveSystem.Durable._lastCheckpoint=null;
                    setup.WorldState.setLocationId(4);setup.WorldState.setMapSeen(true);
                    State.variables.character.creationComplete=true;
                    Engine.play('BastionCentralSquare');
                    const creates=[],travels=[];
                    for(let i=0;i<6;i++){const start=performance.now();State.create(State.passage);creates.push(performance.now()-start)}
                    setup.SaveSystem.Durable._lastCheckpoint=null;
                    for(let i=0;i<6;i++){const start=performance.now();setup.World.travel(i%2===0?10:4);travels.push(performance.now()-start)}
                    results[mode]={creates,travels};
                }
                LZString.compressToUTF16=newCompress;
                return results;
            })()`;
            const res=await game(code);
            bench.push(res);console.log('BENCH',JSON.stringify(res));
        }
        const eight=await game(`(() => {
            let saved=0;let loaded=0;const limit=Math.min(8,Save.slots.length);
            for(let index=0;index<limit;index++){if(Save.slots.save(index,'benchmark slot '+index)) saved++;}
            for(let index=0;index<limit;index++){if(Save.slots.get(index)?.bastionGameVersion===setup.GAME_VERSION)loaded++;}
            const raw=localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey);
            return {limit,saved,loaded,compressedChars:raw?.length||0,marker:raw?.startsWith(setup.SaveSystem.FastStorageCodec.MARKER)};
        })()`);
        console.log('EIGHT_SLOTS',JSON.stringify(eight));
        check('eight native slots under a 180-day world',eight.limit===8&&eight.saved===8&&eight.loaded===8&&eight.marker,eight);
        const report={version:options.expectVersion,states:bench,eight,checks:assertions};
        if(process.env.BASTION_QA_REPORT)fs.writeFileSync(process.env.BASTION_QA_REPORT,JSON.stringify(report,null,2));
    }
    console.log('BROWSER STORAGE CODEC PASSED',assertions.length,'checks');
    }
} catch(error){
    console.error('BROWSER STORAGE CODEC FAILED',error.stack||error);process.exitCode=1;
} finally{
    try{socket?.close();}catch{}
    if(browser){const child=browser;await new Promise(resolve=>{child.once('exit',resolve);try{child.kill('SIGKILL')}catch{}setTimeout(resolve,1000)});}
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    if(userDir)try{fs.rmSync(userDir,{recursive:true,force:true,maxRetries:8,retryDelay:200})}catch{}
}
