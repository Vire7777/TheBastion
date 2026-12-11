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
        setup.WorldState.set('infirmaryAssessmentComplete', true);
        setup.WorldState.set('infirmaryStage','finished');
        const housing=setup.Housing.ensure(); housing.assigned=true; housing.type='shared';
        setup.WorldState.setHousingStatus('shared');
        const population=setup.NPC.ensurePopulation();
        const actor=population.find(person=>setup.NPCLife.adult(person)
            && setup.NPCAutonomy.links(person).length > 0);
        const linked=actor && setup.NPCAutonomy.links(actor)[0];
        const target=linked && setup.NPCState.personById(linked.targetId);
        if(!actor || !target) return {error:'No real social pair',count:population.length};
        const giver=setup.NPCEconomy.profile(actor);
        const receiver=setup.NPCEconomy.profile(target);
        giver.wallet=32; receiver.wallet=1;
        setup.WorldState.setClock(2,9,0);
        const total=giver.wallet+receiver.wallet;
        const record=setup.NPCAutonomy.perform({actor,target,kind:'aid',amount:2},2);
        const totalAfter=setup.NPCAutonomy.wallet(actor)+setup.NPCAutonomy.wallet(target);
        const unknown=!setup.EventLedger.knows(record?.id,'player');
        const secret=setup.EventLedger.forActor(target.id).some(event=>event.id===record?.id);
        setup.WorldState.setLocationId(4);
        target.state=target.state||{};
        target.state.currentLocation=4;
        target.state.activity='resting'; target.state.mood='neutral';
        target.playerRelation=target.playerRelation||{};
        target.playerRelation.affinity=55;target.playerRelation.trust=45;
        setup.NPC.revealPublicName(target);
        Engine.play('BastionCentralSquare');
        target.state.currentLocation=4;
        target.state.activity='resting';
        setup.SocialActions.ensureProfile(target).memory.lastNpcInitiativeDay=setup.SocialActions.day();
        setup.GameModal.openConversation(target.id);
        const modal=document.querySelector('.conversation-modal');
        const button=modal && [...modal.querySelectorAll('button')].find(btn=>btn.textContent===setup.NPCAutonomy.text('ask'));
        return {count:population.length,actor:actor.id,target:target.id,event:record?.id,
            hidden:unknown&&!secret,conserved:total===totalAfter,modal:!!modal,button:!!button,
            passage:State.passage,version:setup.GAME_VERSION,
            dialogue:modal?.innerText?.slice(0,270),
            visibility:setup.NPC.isVisibleToPlayer(target),
            lastIncident:setup.NPCAutonomy.unheard(target)?.id};
    })()`);
    console.log('[AUTONOMY-BROWSER] actual NPC pair and dialogue',JSON.stringify(launch));
    if(launch.error || !launch.actor || !launch.target || !launch.event
        || !launch.hidden || !launch.conserved || !launch.modal || !launch.button
        || launch.count<20 || launch.version!==options.expectVersion)
        throw new Error('NPC autonomy setup failed '+JSON.stringify(launch));
    const snap=await call('Page.captureScreenshot',{format:'png'});
    if(snap.data) fs.writeFileSync(path.resolve(PROJECT,'npc-autonomy-225-conversation.png'),Buffer.from(snap.data,'base64'));
    const heard=await evaluate(`(() => {
        const modal=document.querySelector('.conversation-modal');
        const control=modal && [...modal.querySelectorAll('button')].find(btn=>btn.textContent===setup.NPCAutonomy.text('ask'));
        const before=setup.WorldState.absoluteMinute();
        control?.click();
        const record=setup.EventLedger.forActor('${launch.target}',{limit:30}).find(item=>item.id==='${launch.event}');
        const after=document.querySelector('.conversation-modal');
        const repeated=after && [...after.querySelectorAll('button')].some(btn=>btn.textContent===setup.NPCAutonomy.text('ask'));
        return {clicked:!!control,elapsed:setup.WorldState.absoluteMinute()-before,known:!!record,
            firsthand:record?.account?.firsthand,sourceId:record?.account?.sourceId,
            repeated:!!repeated,body:after?.innerText?.slice(0,320)};
    })()`);
    console.log('[AUTONOMY-BROWSER] real conversation click',JSON.stringify(heard));
    if(!heard.clicked || heard.elapsed!==0 || !heard.known || !heard.firsthand
        || heard.sourceId!==launch.target || heard.repeated)
        throw new Error('Real dialogue or knowledge transfer failed '+JSON.stringify(heard));
    const close=await evaluate(`(() => {
        const before=setup.WorldState.absoluteMinute();
        setup.GameModal.close();
        window.__autonomyWalletDay2 = setup.NPCState.population()
            .filter(person=>setup.NPCLife.adult(person))
            .reduce((sum,person)=>sum+setup.NPCAutonomy.wallet(person),0);
        window.__autonomySizesDay2 = Object.fromEntries(Object.entries(State.variables)
            .map(([key,value])=>[key,JSON.stringify(value)?.length||0]));
        window.__autonomySizeDay2 = JSON.stringify(State.variables).length;
        return {charged:setup.WorldState.absoluteMinute()-before,open:!!document.querySelector('.conversation-modal')};
    })()`);
    console.log('[AUTONOMY-BROWSER] standard conversation billed on exit',JSON.stringify(close));
    if(close.charged!==15 || close.open) throw new Error('Conversation close timing failed '+JSON.stringify(close));
    const later=await evaluate(`(() => {
        let priorActs=0,priorPeak=0;
        for(let day=3;day<=30;day++) {
            setup.WorldState.setClock(day,9,0);
            const count=setup.SocialFabric.runProducer("npcSocialAutonomy");
            priorActs+=count;priorPeak=Math.max(priorPeak,count);
        }
        window.__autonomyPriorActs=priorActs;
        window.__autonomyPriorPeak=priorPeak;
        const record=setup.EventLedger.forActor('${launch.target}',{limit:100}).find(item=>item.id==='${launch.event}');
        const tagged=setup.NPCLife.hasTag('${launch.target}','helped');
        setup.WorldState.setClock(31,9,0);
        const before=setup.EventLedger.ensure().nextSerial;
        const hook=setup.WorldTimeHooks.list().find(item=>item.id==='npcSocialAutonomy');
        const first=hook.callback(5);
        const second=hook.callback(5);
        const journal=setup.EventLedger.ensure();
        const records=[...journal.records,...Object.values(journal.archive)]
            .filter(item=>item.source==='npcAutonomy');
        return {saved:!!record,firsthand:record?.account?.firsthand,tagged,
            registered:!!hook,first,second,delta:setup.EventLedger.ensure().nextSerial-before,
            autonomyRecords:records.length,day:setup.WorldState.currentDay()};
    })()`);
    console.log('[AUTONOMY-BROWSER] day-30 knowledge and automatic daily hook',JSON.stringify(later));
    if(!later.saved || !later.firsthand || !later.tagged || !later.registered
        || !(later.first>=0 && later.first<=3) || later.second!==0 || later.day!==31)
        throw new Error('Day-30 persistence or daily idempotence failed '+JSON.stringify(later));
    const endurance=await evaluate(`(() => {
        const pop=setup.NPCState.population();
        const adults=pop.filter(person=>setup.NPCLife.adult(person));
        const before=adults.reduce((sum,p)=>sum+setup.NPCAutonomy.wallet(p),0);
        const bytesBefore=window.__autonomySizeDay2;
        const sizesBefore=window.__autonomySizesDay2;
        let acts=0, peak=0;
        for(let day=32;day<=90;day++) {
            setup.WorldState.setClock(day,10,0);
            const count=setup.SocialFabric.runProducer("npcSocialAutonomy");
            if(!Number.isInteger(count) || count>3 || count<0) return {error:'budget',day,count};
            acts+=count;peak=Math.max(peak,count);
        }
        const after=adults.reduce((sum,p)=>sum+setup.NPCAutonomy.wallet(p),0);
        const bytesAfter=JSON.stringify(State.variables).length;
        const growthTop=Object.entries(State.variables)
            .map(([key,value])=>({key,before:sizesBefore[key]||0,after:JSON.stringify(value)?.length||0}))
            .map(row=>({...row,delta:row.after-row.before})).sort((a,b)=>b.delta-a.delta).slice(0,12);
        const recent=setup.NPCAutonomy.ensure().recentPairs.length;
        const journal=setup.EventLedger.ensure();
        const excluded=[...journal.records,...Object.values(journal.archive)]
            .filter(item=>item.source==='npcAutonomy').flatMap(item=>item.actorIds)
            .some(id=>!setup.NPCLife.adult(setup.NPCState.personById(id)));
        const sources={};
        for(const item of [...journal.records,...Object.values(journal.archive)]) {
            const key=item.source||'unknown';
            if(!sources[key]) sources[key]={n:0,bytes:0};
            sources[key].n++;sources[key].bytes+=JSON.stringify(item).length;
        }
        return {days:88,acts:acts+window.__autonomyPriorActs,peak:Math.max(peak,window.__autonomyPriorPeak),
            remaining:recent,sources,processedBytes:JSON.stringify(journal.processed).length,conserved:window.__autonomyWalletDay2===after,
            excluded,adultCount:adults.length,bytesBefore,bytesAfter,
            growthPercentage:Number((100*(bytesAfter-bytesBefore)/bytesBefore).toFixed(2)),growthTop};
    })()`);
    console.log('[AUTONOMY-BROWSER] 90-day full-population autonomy',JSON.stringify(endurance));
    if(endurance.error || !endurance.conserved || endurance.excluded || endurance.remaining>60
        || endurance.acts<6 || endurance.peak>3 || endurance.adultCount<20
        || endurance.growthPercentage>10)
        throw new Error('Full population simulation failed '+JSON.stringify(endurance));
    console.log('NPC AUTONOMY V225 BROWSER SMOKE PASSED (real SugarCube conversation, guarded knowledge, day-30 retained knowledge, daily hook).');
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
