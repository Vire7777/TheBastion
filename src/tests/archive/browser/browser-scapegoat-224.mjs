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
        setup.WorldState.set('infirmaryStage', 'finished');
        const housing=setup.Housing.ensure(); housing.assigned=true; housing.type='shared';
        setup.WorldState.setHousingStatus('shared');
        const population=setup.NPC.ensurePopulation();
        const record=setup.Scapegoat.openIncident({id:'browser-224:witness',kind:'myceliumCollapse',locationId:6});
        const people=population.filter(person => setup.NPCLife.adult(person));
        const witness=setup.Scapegoat.witnessPerson(record);
        const victim=people.find(person=>person.id!==witness?.id && Number(person.workLocation)===6)
            || people.find(person=>person.id!==witness?.id);
        const alt=people.find(person=>person.id!==victim.id && person.id!==witness?.id);
        if(!victim||!alt||!witness) return {error:'No cast',count:population.length};
        record.accusedId=victim.id;
        record.alternateId=alt.id;
        record.pressure=19;
        const bond=setup.NPC.ensureLink(witness,victim.id);
        bond.trust=80;bond.affinity=80;bond.resentment=0;bond.fear=0;
        Engine.play('BastionCentralSquare');
        const panel=document.querySelector('.central-square-panel');
        const action=panel && [...panel.querySelectorAll('button')].find(b=>b.textContent.includes(setup.Scapegoat.text('action')));
        return {count:population.length,record:record?.id,passage:State.passage,button:!!action,
            witness:witness.id,victim:victim.id,alternate:alt.id,version:setup.GAME_VERSION};
    })()`);
    console.log('[WITNESS-BROWSER] public setup',JSON.stringify(launch));
    if(!launch.record || !launch.button || !launch.witness || !launch.victim
        || launch.count<20 || launch.version!==options.expectVersion)
        throw new Error('New cast setup failed '+JSON.stringify(launch));
    const board=await evaluate(`(() => {
        const btn=[...document.querySelectorAll('.central-square-panel button')].find(b=>b.textContent.includes(setup.Scapegoat.text('action')));
        btn?.click();
        const modal=document.querySelector('.scapegoat-board-modal');
        const record=setup.Scapegoat.lastCase();
        const w=setup.Scapegoat.witnessPerson(record);
        const label=setup.Scapegoat.text('after.hear',{name:setup.World.personName(w)});
        return {modal:!!modal,label,hasWitnessButton:[...modal.querySelectorAll('button')].some(b=>b.textContent===label),
            knows:setup.EventLedger.knows(record.id+':charge','player')};
    })()`);
    console.log('[WITNESS-BROWSER] board',JSON.stringify(board));
    if(!board.modal || !board.hasWitnessButton || !board.knows) throw new Error('Witness button missing '+JSON.stringify(board));
    const snap=await call('Page.captureScreenshot',{format:'png'});
    if(snap.data) fs.writeFileSync(path.resolve(PROJECT,'scapegoat-224-witness.png'),Buffer.from(snap.data,'base64'));
    const heard=await evaluate(`(() => {
        const record=setup.Scapegoat.lastCase();
        const witness=setup.Scapegoat.witnessPerson(record);
        const label=setup.Scapegoat.text('after.hear',{name:setup.World.personName(witness)});
        const btn=[...document.querySelectorAll('.scapegoat-board-modal button')].find(b=>b.textContent===label);
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        const modal=document.querySelector('.scapegoat-board-modal');
        return {clicked:!!btn,elapsed:setup.WorldState.absoluteMinute()-before,
            account:record.witnessAccount,heard:record.witnessHeard,
            file:!![...modal.querySelectorAll('button')].find(b=>b.textContent===setup.Scapegoat.text('after.file')),
            statementGuilt:setup.EventLedger.findRecord(record.id+':witness')?.truth?.guilt};
    })()`);
    console.log('[WITNESS-BROWSER] hearing',JSON.stringify(heard));
    if(!heard.clicked || !heard.heard || heard.account!=='protect' || heard.elapsed!==45
        || !heard.file || heard.statementGuilt!=='unproven') throw new Error('Real hearing failed '+JSON.stringify(heard));
    const filed=await evaluate(`(() => {
        const record=setup.Scapegoat.lastCase();
        const btn=[...document.querySelectorAll('.scapegoat-board-modal button')].find(b=>b.textContent===setup.Scapegoat.text('after.file'));
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        return {clicked:!!btn,elapsed:setup.WorldState.absoluteMinute()-before,
            decision:record.witnessDecision,
            weight:setup.Scapegoat.witnessPressure(record)};
    })()`);
    console.log('[WITNESS-BROWSER] filed',JSON.stringify(filed));
    if(!filed.clicked || filed.elapsed!==15 || filed.decision!=='file' || filed.weight!==-10)
        throw new Error('Witness filing failed '+JSON.stringify(filed));
    const choice=await evaluate(`(() => {
        const record=setup.Scapegoat.lastCase();
        const label=setup.Scapegoat.text('defend',{name:setup.Scapegoat.subjectName(record.accusedId)});
        const btn=[...document.querySelectorAll('.scapegoat-board-modal button')].find(b=>b.textContent===label);
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        return {clicked:!!btn,stance:record.stance,elapsed:setup.WorldState.absoluteMinute()-before};
    })()`);
    console.log('[WITNESS-BROWSER] defended',JSON.stringify(choice));
    if(!choice.clicked || choice.stance!=='defend' || choice.elapsed!==30)
        throw new Error('Public defence failed '+JSON.stringify(choice));
    const outcome=await evaluate(`(() => {
        const record=setup.Scapegoat.lastCase();
        setup.WorldState.setClock(record.dueDay,10,0);
        setup.Scapegoat.advanceDay();
        const day=record.aftershock?.dueDay;
        setup.WorldState.setClock(day,10,0);
        setup.Scapegoat.advanceDay();
        Engine.play('BastionCentralSquare');
        const btn=[...document.querySelectorAll('.central-square-panel button')].find(b=>b.textContent.includes(setup.Scapegoat.text('action')));
        btn?.click();
        const modal=document.querySelector('.scapegoat-board-modal');
        const origin=record.id+':aftershock';
        return {result:record.result,status:record.status,echo:record.aftershock?.kind,
            done:record.aftershock?.done,recorded:setup.EventLedger.has(origin),
            guilt:setup.EventLedger.findRecord(record.id+':verdict')?.truth?.culpability,
            modal:!!modal,hasAftermath:modal?.innerText?.includes(setup.Scapegoat.text('after.aftermath.solidarity',
                {name:setup.Scapegoat.subjectName(record.aftershock.actorId),tokens:record.aftershock.tokens||0}))};
    })()`);
    console.log('[WITNESS-BROWSER] verdict and day-later consequence',JSON.stringify(outcome));
    if(outcome.status!=='closed' || outcome.echo!=='solidarity' || !outcome.done || !outcome.recorded
        || outcome.guilt!=='unproven' || !outcome.modal || !outcome.hasAftermath)
        throw new Error('Day-later social consequence failed '+JSON.stringify(outcome));
    const later=await evaluate(`(() => {
        setup.GameModal.close({silent:true});
        const record=setup.Scapegoat.lastCase();
        setup.WorldState.setClock(30,9,0);
        setup.WorldState.setLocationId(4);
        const victim=setup.Scapegoat.person(record.aftershock.actorId);
        victim.state.currentLocation=4;
        victim.state.activity='resting';
        victim.state.mood='neutral';
        victim.playerRelation=victim.playerRelation||{};
        victim.playerRelation.affinity=55;
        victim.playerRelation.trust=45;
        setup.NPC.revealPublicName(victim);
        setup.GameModal.openConversation(victim.id);
        const modal=document.querySelector('.conversation-modal');
        const label=setup.Scapegoat.text('after.face');
        const control=modal && [...modal.querySelectorAll('button')].find(button=>button.textContent===label);
        return {day:setup.Scapegoat.day(),modal:!!modal,
            encountered:!!control,dialogue:modal?.innerText?.slice(0,450),
            persist:setup.EventLedger.knows(record.id+':aftershock','player')};
    })()`);
    console.log('[WITNESS-BROWSER] day-30 conversation',JSON.stringify(later));
    if(!later.modal || !later.encountered || !later.persist)
        throw new Error('Day-30 consequence did not reach real conversation buttons '+JSON.stringify(later));
    const respond=await evaluate(`(() => {
        const modal=document.querySelector('.conversation-modal');
        const btn=[...modal.querySelectorAll('button')].find(b=>b.textContent===setup.Scapegoat.text('after.face'));
        const before=setup.WorldState.absoluteMinute();
        btn?.click();
        const record=setup.Scapegoat.caseById('scapegoat:browser-224:witness');
        return {clicked:!!btn,stance:record.echoChoice,elapsed:setup.WorldState.absoluteMinute()-before,
            noSecond:[...document.querySelectorAll('.conversation-modal button')]
                .every(b=>b.textContent!==setup.Scapegoat.text('after.face'))};
    })()`);
    console.log('[WITNESS-BROWSER] day-30 reply',JSON.stringify(respond));
    if(!respond.clicked || respond.stance!=='face' || respond.elapsed!==15 || !respond.noSecond)
        throw new Error('Day-30 choice failed '+JSON.stringify(respond));
    console.log('SCAPEGOAT V224 BROWSER SMOKE PASSED (real SugarCube, hearing, filing, aftermath, day-30 dialogue).');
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
