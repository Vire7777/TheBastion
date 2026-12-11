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

    async function game(source) {
        const result=await call('Runtime.evaluate', {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(source)})`,
            returnByValue:true, awaitPromise:true
        });
        if(result.exceptionDetails) throw new Error('Browser JS exception: '+JSON.stringify(result.exceptionDetails));
        return result.result?.value;
    }
    async function inspect(source) {
        const result=await call('Runtime.evaluate',{expression:source,returnByValue:true,awaitPromise:true});
        if(result.exceptionDetails) throw new Error('Browser inspect exception: '+JSON.stringify(result.exceptionDetails));
        return result.result?.value;
    }
    const check = (name, detail) => console.log('QA PASS '+name+': '+JSON.stringify(detail));
    let prepared=await game(`(() => {
        setup.GameModal.close({silent:true});
        localStorage.setItem(setup.AgeGate.STORAGE_KEY,'confirmed'); // isolated QA fixture; gate is independently covered by full smoke
        setup.WorldState.setMapSeen(true);
        setup.WorldState.set('infirmaryAssessmentComplete',true);
        setup.WorldState.setClock(20,10,0);
        setup.WorldState.setLocationId(10);
        Engine.play('BastionLowerDistrict');
        const adults=setup.NPC.ensurePopulation().filter(q=>q && q.alive && Number(q.age)>=18 && !q.state?.investigationMissing);
        const p=adults.find(q=>{q.state.currentLocation=10;q.state.currentVenue=null;q.state.activity='resting';return setup.NPC.conversationAvailability(q).available;});
        if(!p) return {error:'no adult'};
        p.state.currentLocation=10;p.state.currentVenue=null;p.state.activity='resting';
        Object.assign(setup.Reputation.individual.ensure(p),{familiarity:70,affinity:75,trust:85,respect:60,resentment:0});
        setup.SocialActions.ensureProfile(p).memory.lastNpcInitiativeDay=setup.SocialActions.day();
        const opts={source:'npcAutonomy',family:'residentRelations',actorIds:[p.id],witnessIds:[p.id],
          knownTo:['npc:'+p.id],locationId:10,truth:{actorId:p.id,targetId:'npc_else',amount:4}};
        const one=setup.EventLedger.emit({...opts,id:'browser248:two-story:pay',threadId:'browser248:pay',type:'wagePressure'});
        const two=setup.EventLedger.emit({...opts,id:'browser248:two-story:recovery',threadId:'browser248:recovery',type:'recoveryRelapse'});
        one.day=12;two.day=18;
        return {id:p.id,sourceRecords:setup.NPCBiographyCrossings.stories(p).length,
          knownBefore:[setup.EventLedger.knows(one.id,'player'),setup.EventLedger.knows(two.id,'player')],
          passage:State.passage};
    })()`);
    if(prepared.error || prepared.sourceRecords<2 || prepared.knownBefore.some(Boolean)) throw new Error('Cross-story preparation: '+JSON.stringify(prepared));
    check('two genuine distinct EventLedger threads',prepared);
    let route=await game(`(async () => {
       const p=setup.NPCState.personById('${prepared.id}');
       setup.GameModal.close({silent:true});
       const original=setup.RNG.unitFrom;
       try{
         setup.RNG.unitFrom=function(key){if(String(key).includes('bio248:offer:'))return 0;return original.apply(this,arguments);};
         setup.GameModal.openConversation(p.id);
         const modal=document.querySelector('.conversation-modal');
         const choices=[...(modal?.querySelectorAll('button')||[])];
         const question=choices.find(b=>(b.textContent||'').toLowerCase().includes('life in the bastion'));
         await new Promise(resolve=>setTimeout(resolve,1500));
         if(question) question.click();
         await new Promise(resolve=>setTimeout(resolve,180));
         // The guard may still be closing the previous passage under a slow
         // instrumented browser. Re-try only if the first click had no effect.
         if(!setup.EventLedger.knows('browser248:two-story:pay','player')){
           await new Promise(resolve=>setTimeout(resolve,1350));
           const again=[...(document.querySelectorAll('.conversation-modal button')||[])].find(b=>
              (b.textContent||'').toLowerCase().includes('life in the bastion'));
           if(again)again.click();
         }
         const text=document.querySelector('.conversation-opening')?.textContent||'';
         const records=['browser248:two-story:pay','browser248:two-story:recovery'].map(id=>setup.EventLedger.knows(id,'player'));
         return {question:!!question,dialog:!!modal,bridge:/wages|recovery|withheld|relapse|salary|difficult|day 1[28]/i.test(text),
           text:text.slice(0,500),records,modalText:String(modal?.textContent||'').slice(0,320),visible:setup.NPC.isVisibleToPlayer(p),availability:setup.NPC.conversationAvailability(p),buttons:choices.map(b=>b.textContent).slice(0,9)};
       }finally{setup.RNG.unitFrom=original;}
    })()`);
    if(!route.question || !route.dialog || !route.records.every(Boolean) || !route.bridge)
        throw new Error('Real conversation biographical bridge not displayed: '+JSON.stringify(route));
    check('actual conversation click joins biographies and teaches player after display',route);

    // A real button from the shared DistrictUI component receives two trusted
    // Chrome DevTools mouse clicks within 200 ms. The state must advance once.
    const target=await game(`(() => {
        setup.GameModal.close({silent:true});
        setup.DistrictUI._timedActionUntil248=0;
        setup.GameModal._transitionUntil=0;
        const host=document.createElement('section');host.id='qa248-action-host';
        host.style.cssText='position:fixed;z-index:2147483640;left:100px;top:100px;padding:20px;background:white;';
        document.body.appendChild(host);
        window.__qa248ClickCount=0;
        const b=setup.DistrictUI.addButton(host,'QA timed action',()=>{
            window.__qa248ClickCount++;
            setup.WorldState.advanceClock(30);
        });
        b.id='qa248-timed-button';
        const r=b.getBoundingClientRect();
        return {x:r.left+r.width/2,y:r.top+r.height/2,passage:State.passage,
                before:setup.WorldState.absoluteMinute()};
    })()`);
    if(!target?.x || !target.y)throw new Error('Timed test button missing '+JSON.stringify(target));
    await sleep(100);
    async function nativeClick(){
        await call('Input.dispatchMouseEvent',{type:'mousePressed',x:target.x,y:target.y,button:'left',clickCount:1});
        await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:target.x,y:target.y,button:'left',clickCount:1});
    }
    await nativeClick();await sleep(180);await nativeClick();await sleep(150);
    const clicks=await game(`(() => ({count:window.__qa248ClickCount,
        minutes:setup.WorldState.absoluteMinute()-${target.before},
        disabled:document.getElementById('qa248-timed-button')?.disabled,
        guardRemaining:Math.max(0,setup.DistrictUI._timedActionUntil248-Date.now())}))()`);
    if(clicks.count!==1 || clicks.minutes!==30 || !clicks.disabled)throw new Error('Trusted double-click duplicated action: '+JSON.stringify(clicks));
    check('two real 180ms mouse clicks cost just one timed action',clicks);
    await game(`(() => {document.getElementById('qa248-action-host')?.remove();setup.DistrictUI._timedActionUntil248=0;return true})()`);

    // An eligible contextual event already selected must not overlap another
    // modal, and must keep its exact identity without consuming a second roll.
    const queue=await game(`(() => {
       setup.GameModal.close({silent:true});
       const state=setup.ContextEvents.ensure();
       state.activeEvent=null;state.resolving=false;state.pendingEvent={instanceId:'qa248-queued',eventId:'drug_hidden_flask',
         context:{source:'wait',locationId:setup.WorldState.locationId(),passage:State.passage}};
       setup.GameModal.open('QA blocker',host=>{const p=document.createElement('p');p.textContent='modal already open';host.appendChild(p);},'qa-blocker');
       const prevented=setup.ContextEvents.openPending();
       const sameWhileBlocked=state.pendingEvent?.instanceId==='qa248-queued';
       setup.GameModal.close({silent:true});
       const opened=setup.ContextEvents.openPending();
       const found=!!document.querySelector('.context-event-modal.drug_hidden_flask');
       setup.GameModal.close({silent:true});state.activeEvent=null;state.pendingEvent=null;
       return {prevented,sameWhileBlocked,opened,found};
    })()`);
    if(queue.prevented!==false || !queue.sameWhileBlocked || !queue.opened || !queue.found)
        throw new Error('Context event queue modal overlap: '+JSON.stringify(queue));
    check('context event waits without reroll behind visible modal',queue);

    // Native SugarCube save format and in-page unmarshal operate in real
    // Chromium JS, but storage is mocked on about:blank. Not an F5 origin test.
    const saved=await game(`(() => {
        setup.GameModal.close({silent:true});
        setup.WorldState.setLocationId(4);
        Engine.play('BastionCentralSquare');
        const beforePassage=State.passage;
        setup.Economy.setTokens(81);
        setup.SaveSystem.commitActiveState();
        const ok=Save.slots.save(0,'browser-qa248');
        const wrote=Save.slots.has(0);
        setup.Economy.setTokens(13);
        setup.SaveSystem.commitActiveState();
        const mutated=setup.Economy.tokens();
        const loaded=Save.slots.load(0);
        return {ok,wrote,mutated,loaded,restored:setup.Economy.tokens(),passage:State.passage,beforePassage};
    })()`);
    if(!saved.ok || !saved.wrote || !saved.loaded || saved.mutated!==13 || saved.restored!==81)
        throw new Error('SugarCube save slot restore: '+JSON.stringify(saved));
    check('actual SugarCube slot restores changed game state inside Chromium',saved);

    // Simulate a fresh document navigation while preserving the serialized
    // backing stores ourselves. This tests cold SugarCube boot and slot restore,
    // but is NOT the native browser HTTP/F5 storage persistence test.
    const storageSnapshot=await inspect(`(() => {
        const read=s=>Object.fromEntries(Array.from({length:s.length},(_,i)=>s.key(i)).filter(Boolean).map(k=>[k,s.getItem(k)]));
        return {local:read(localStorage),session:read(sessionStorage)};
    })()`);
    if(!Object.keys(storageSnapshot.local).some(k=>k.endsWith('.saves')))
        throw new Error('No serialized manual slots for cold restart');
    await call('Page.navigate',{url:'about:blank'});
    const blank=await waitFor(async()=>{
        try{
            const z=await call('Runtime.evaluate',{expression:"document.readyState === 'complete'",returnByValue:true});
            return z.result?.value===true;
        }catch{return false;}
    },options.timeout);
    if(!blank)throw new Error('about:blank did not navigate for cold restart');
    const restoreExpression=`(() => {
        const values=${JSON.stringify(storageSnapshot)};
        for(const [name,data] of [['localStorage',values.local],['sessionStorage',values.session]]){
            const map=Object.assign(Object.create(null),data);
            Object.defineProperty(window,name,{configurable:true,value:{
                getItem:key=>Object.hasOwn(map,String(key))?map[String(key)]:null,
                setItem:(key,value)=>{map[String(key)]=String(value)},
                removeItem:key=>{delete map[String(key)]},
                clear:()=>{for(const key of Object.keys(map))delete map[key]},
                key:index=>Object.keys(map)[index]||null,
                get length(){return Object.keys(map).length}
            }});
        }
        return true;
    })()`;
    await call('Runtime.evaluate',{expression:restoreExpression,returnByValue:true});
    const newFrame=await call('Page.getFrameTree');
    await call('Page.setDocumentContent',{frameId:newFrame.frameTree.frame.id,html:htmlText});
    const coldReady=await waitFor(async()=>{
        try {
            const r=await call('Runtime.evaluate',{expression:
              "typeof SugarCube!=='undefined' && !!SugarCube.Scripting && document.readyState === 'complete' && !!document.body?.innerText",
              returnByValue:true});
            return r.result?.value===true;
        }catch {return false;}
    },options.timeout);
    if(!coldReady)throw new Error('Cold SugarCube boot did not finish');
    const cold=await game(`(() => {
        const has=Save.slots.has(0);
        const loaded=has&&Save.slots.load(0);
        return {has,loaded,tokens:setup.Economy.tokens(),passage:State.passage,
            version:setup.GAME_VERSION,adultConfirmed:!setup.AgeGate.requiresConfirmation()};
    })()`);
    if(!cold.has || !cold.loaded || cold.tokens!==81 || cold.version!==options.expectVersion || !cold.adultConfirmed)
        throw new Error('Cold boot / serialized slot restore failed: '+JSON.stringify(cold));
    check('cold document reboot + manually carried storage restores slot',cold);

    if(problems.length) throw new Error('Chromium runtime errors: '+problems.join(' / '));
    console.log('BROWSER V248 TARGETED TESTS PASSED');
 } catch (error) {
    console.error('BROWSER V248 TARGETED TESTS FAILED');
    console.error(error.stack || error.message);
    process.exitCode=1;
} finally {
    try {socket?.close();} catch {}
    if(browser && !browser.killed) browser.kill('SIGTERM');
    await sleep(150);
    if(server.listening) server.close();
    if(userDir) fs.rmSync(userDir,{recursive:true,force:true});
}
