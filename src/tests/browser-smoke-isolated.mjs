#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readGameVersion } from "../build/javascript-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const PROJECT = path.resolve(SRC, "..");
const args = process.argv.slice(2);
const options = {
    html: path.resolve(PROJECT, "build", "SoupirTheBastion.html"),
    chromium: process.env.CHROMIUM_BIN || "",
    expectVersion: readGameVersion(),
    timeout: 15000,
    focus: "all"
};
for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (key === "--html") options.html = path.resolve(value || "");
    else if (key === "--chromium") options.chromium = path.resolve(value || "");
    else if (key === "--expect-version") options.expectVersion = String(value || "");
    else if (key === "--timeout") options.timeout = Math.max(1000, Number(value) || 15000);
    else if (key === "--focus" && ["all","gate381","gallery","society","venues","management","supplies","life","pit","pitops","street080","fence080","succession081","mycelium082","survival083","gaming085","gaming086","gaming039","civic088","map088","profession092","politics096","politics098","politics099","politics100","politics101","hotfix102","hotfix103","hotfix104","hotfix105","hotfix106","hotfix107","hotfix108","hotfix109","hotfix110","beta121","salvage131","chronicle132","map133","art139","art141","ui317","action318","action319","upper320","lower322","boss323","chronicle324","tasks325","inventory326","itemhints328","hintplace329","tools332","skilltools334","alcohol337","alcohol338","substances039","cigarettes340"].includes(value)) options.focus = value;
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
    /* Chrome may still be writing the file (EBUSY on Windows): retry on the next poll. */
    const readActivePort = () => { try { return fs.existsSync(activePortFile) && fs.readFileSync(activePortFile, "utf8").trim(); } catch { return false; } };
    const active = await waitFor(readActivePort, options.timeout);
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
        /* SugarCube 2.30 bundles FileSaver, which listens to "unload" to free
         * export URLs. Recent Chrome refuses unload listeners and logs this;
         * it has no effect on the game. */
        const knownHarmless = /Permissions policy violation: unload is not allowed/;
        if (message.method === "Log.entryAdded" && ["error", "warning"].includes(message.params?.entry?.level)
            && !knownHarmless.test(message.params.entry.text || "")) problems.push(`${message.params.entry.level}: ${message.params.entry.text}`);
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
    let htmlText = fs.readFileSync(options.html, 'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g, asset => {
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
    /* A split build loads French, Spanish and Hungarian from assets/i18n/,
     * which about:blank cannot reach. Put the packs inside the page instead;
     * the game applies every pack already present at start. */
    const packDir = path.join(fileRoot, 'assets', 'i18n');
    if (fs.existsSync(packDir)) {
        const packs = fs.readdirSync(packDir).filter(name => name.endsWith('.js')).sort()
            .map(name => `<script>${fs.readFileSync(path.join(packDir, name), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`).join('\n');
        htmlText = htmlText.replace('</head>', () => packs + '\n</head>');
    }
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

    /* Real SugarCube 2.30 boot: the adult-content declaration is an actual
     * button action, not a direct Intro -> Start story link. */
    const gateResult = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(` (async () => {
            const pause = () => new Promise(resolve => setTimeout(resolve, 750));
            const enter = document.querySelector('.intro-age-confirm');
            const exit = document.querySelector('.intro-age-decline');
            if (!enter || !exit) return { present: false };
            const unconfirmed = localStorage.getItem(setup.AgeGate.STORAGE_KEY) !== 'confirmed';
            const before = State.passage;
            await pause();
            enter.click();
            const afterConfirm = State.passage;
            const stored = localStorage.getItem(setup.AgeGate.STORAGE_KEY);
            Engine.play('Intro');
            const remembered = document.querySelector('.intro-age-confirm')?.dataset.soupirI18nKey === 'intro.enter';
            await pause();
            document.querySelector('.intro-age-decline')?.click();
            const afterExit = State.passage;
            Engine.play('Intro');
            /* Returning from the explicit exit must require another consent click
               before the rest of this smoke may load a campaign. */
            await pause();
            document.querySelector('.intro-age-confirm')?.click();
            return { present: true, unconfirmed, before, afterConfirm, stored, remembered, afterExit, afterReconfirm: State.passage };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const gate = gateResult.result?.value || {};
    if (!gate.present || !gate.unconfirmed || gate.before !== "Intro"
        || gate.afterConfirm !== "Start" || gate.stored !== "confirmed"
        || !gate.remembered || gate.afterExit !== "AgeGateExit" || gate.afterReconfirm !== "Start") {
        throw new Error(`Real browser adult-content confirmation failed: ${JSON.stringify(gate)}`);
    }

    // v0.3.24: the Chronicle shows searchable known residents inline, while
    // category tabs remain present on a person record. No private truth leak.
    if (options.focus === "chronicle324") {
        const source = `(async () => {
            const L = setup.NPCLife;
            const pool = setup.NPC.ensurePopulation().filter(p => p.alive && Number(p.age) >= 18);
            if (pool.length < 3) return { error: 'Not enough seeded residents' };
            for (const person of pool) setup.NPC.ensureKnowledge(person).nameLevel = 0;
            const first = pool[0], second = pool[1], hidden = pool[2];
            setup.NPC.ensureKnowledge(first).nameLevel = 2;
            setup.NPC.ensureKnowledge(second).nameLevel = 2;
            const wanted = setup.NPC.displayName(first);
            const other = setup.NPC.displayName(second);
            const privateEvent = 'chronicle324:known:' + first.id;
            setup.EventLedger.emit({id:privateEvent,source:'population',type:'injuredWorker',
                actorIds:[first.id],knownTo:['player'],truth:{secret:'PRIVATE CHRONICLE324'},
                npcFacts:[{personId:first.id,tag:'injuredAtWork',status:'injured'}],
                perceptions:{player:{text:'A known person was carried away.'}}});
            const beforeMinute = setup.WorldState.absoluteMinute();
            const passage = State.passage;
            const commit = setup.SaveSystem.commitActiveState;
            let commits = 0;
            setup.SaveSystem.commitActiveState = function (...args) { commits++; return commit.apply(this,args); };
            const modal = () => document.querySelector('.soupir-modal.chronicle-modal');
            const names = () => Array.from(modal()?.querySelectorAll('.npc-notebook-person') || [])
                .map(button => button.textContent.trim());
            const selected = () => modal()?.querySelector('.chronicle-tab.is-selected');
            try {
                setup.GameModal.openChronicle('living');
                const tabCount = modal()?.querySelectorAll('.chronicle-tab').length;
                const directSearch = modal()?.querySelector('.chronicle-tabs + .npc-notebook .npc-notebook-search');
                const noNotebookButton = !Array.from(modal()?.querySelectorAll('button') || [])
                    .some(b => b.textContent === L.label('menu'));
                const initial = names();
                const startEmpty = directSearch?.value === '';
                const input = directSearch;
                let updates = 0;
                for (const char of wanted) {
                    input.value += char;
                    input.dispatchEvent(new Event('input', { bubbles:true }));
                    if (!names().includes(wanted)) return { error: 'Live search lost wanted name at character ' + updates };
                    updates++;
                }
                const filtered = names();
                input.value = 'zzzx-unfindable324';
                input.dispatchEvent(new Event('input', { bubbles:true }));
                const noMatch = names().length === 0 && modal()?.textContent.includes(L.label('noMatches'));
                input.value = wanted;
                input.dispatchEvent(new Event('input', { bubbles:true }));
                const firstButton = Array.from(modal()?.querySelectorAll('.npc-notebook-person') || [])
                    .find(b => b.textContent.trim() === wanted);
                firstButton?.click();
                const detail = modal()?.textContent || '';
                const detailVisible = !!modal()?.querySelector('.npc-notebook-fact');
                const tabsStillThere = modal()?.querySelectorAll('.chronicle-tab').length === tabCount
                    && selected()?.textContent === setup.t('chronicle.filter.living');
                const secretAbsent = !detail.includes('PRIVATE CHRONICLE324');
                const searchRemovedOnDetail = !modal()?.querySelector('.npc-notebook-search');
                await new Promise(resolve=>setTimeout(resolve,400));
                selected()?.click();
                const restored = names();
                const reset = !!modal()?.querySelector('.npc-notebook-search')
                    && modal()?.querySelector('.npc-notebook-search')?.value === ''
                    && restored.includes(wanted) && restored.includes(other);
                const listBack = modal()?.querySelector('.chronicle-tabs + .npc-notebook');
                const noOtherNames = !restored.includes(setup.NPC.displayName(hidden));
                await new Promise(resolve=>setTimeout(resolve,400));
                modal()?.querySelector('.chronicle-tab:not(.is-selected)')?.click();
                const otherTab = selected()?.textContent === setup.t('chronicle.filter.all');
                await new Promise(resolve=>setTimeout(resolve,400));
                const living = Array.from(modal()?.querySelectorAll('.chronicle-tab') || [])
                    .find(t=>t.textContent===setup.t('chronicle.filter.living'));
                living?.click();
                const fromOtherTab = names().includes(wanted) && !!modal()?.querySelector('.npc-notebook-search');
                setup.GameModal.openPeopleNotebook();
                const legacy = !!document.querySelector('.npc-notebook-modal .npc-notebook-search')
                    && !!document.querySelector('.npc-notebook-modal .npc-notebook-person');
                return {tabCount,directSearch:!!directSearch,noNotebookButton,initial,startEmpty,
                    filtered,noMatch,updates,detailVisible,tabsStillThere,secretAbsent,searchRemovedOnDetail,
                    reset,listBack:!!listBack,noOtherNames,otherTab,fromOtherTab,legacy,commits,
                    sameTime:setup.WorldState.absoluteMinute()===beforeMinute,samePassage:State.passage===passage};
            } finally {
                setup.SaveSystem.commitActiveState=commit;
                setup.GameModal.close({silent:true,force:true});
            }
        })()`;
        const response = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(source)})`,
            returnByValue:true, awaitPromise:true
        });
        if (response.exceptionDetails) throw new Error('chronicle324 JS exception '+JSON.stringify(response.exceptionDetails));
        const r = response.result?.value || {};
        if (r.error || r.tabCount !== 4 || !r.directSearch || !r.noNotebookButton
            || !r.startEmpty || r.initial?.length !== 2 || r.filtered?.length !== 1
            || !r.noMatch || !r.detailVisible || !r.tabsStillThere || !r.secretAbsent
            || !r.searchRemovedOnDetail || !r.reset || !r.listBack || !r.noOtherNames
            || !r.otherTab || !r.fromOtherTab || !r.legacy || r.commits !== 0
            || !r.sameTime || !r.samePassage) {
            throw new Error('chronicle324 UI failed '+JSON.stringify(r));
        }
        console.log('CHRONICLE324 live search / stable tabs / hidden private facts Chromium PASS '+JSON.stringify(r));
        // Capture two real rendering states for visual QA. These are generated
        // by the compiled game; they do not modify the distributable build.
        await call("Runtime.evaluate", {expression:"SugarCube.Scripting.evalJavaScript(\"setup.GameModal.openChronicle('living')\")"});
        const capture = async name => {
            const shot = await call("Page.captureScreenshot", {format:"png",captureBeyondViewport:false});
            const dir=path.resolve(PROJECT, "qa-chronicle324");
            fs.mkdirSync(dir, {recursive:true});
            fs.writeFileSync(path.join(dir, name), Buffer.from(shot.data,"base64"));
        };
        await capture("list.png");
        await sleep(450);
        await call("Runtime.evaluate", {expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const button=document.querySelector('.chronicle-modal .npc-notebook-person');
            button?.click();
        })()`)})`});
        await capture("detail.png");
        await call("Emulation.setDeviceMetricsOverride", {width:390,height:844,deviceScaleFactor:1,mobile:true});
        await capture("detail-mobile.png");
        await call("Emulation.clearDeviceMetricsOverride");
        await call("Runtime.evaluate", {expression:"SugarCube.Scripting.evalJavaScript(\"setup.GameModal.close({silent:true,force:true})\")"});
    }

    // v0.3.17: player-reported infirmary navigation and tappable modal close.
    // Real Chromium executes the compiled Twine passages and UI handlers.
    if (options.focus === "ui317") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", {
                expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue: true, awaitPromise: true
            });
            if (response.exceptionDetails) throw new Error("ui317 Chromium JS: " + (response.exceptionDetails.text || "unknown"));
            return response.result?.value || {};
        };
        const infirmary = await evaluate(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.setClock(18,12,0);
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.set('infirmaryAssessmentComplete',true);
            setup.WorldState.set('infirmaryStage','finished');
            const house=setup.Housing.ensure();
            house.assigned=true;house.type='shared';house.locationId=10;
            setup.WorldState.setHousingStatus('shared');
            Engine.play('BastionInfirmaryArrival');
            setup.GameModal.close({silent:true,force:true});
            const a=document.querySelector('.infirmary-exit-actions a');
            const label=a?.innerText || '';
            a?.click();
            return {link:!!a, label, destination:State.passage,
                mapVisible:!!document.querySelector('.bastion-map-hotspot')};
        })()`);
        if (!(infirmary.link && infirmary.destination === 'BastionFirstEntry' && infirmary.mapVisible))
            throw new Error('ui317 INFIRMARY EXIT FAILED '+JSON.stringify(infirmary));
        console.log('UI317 INFIRMARY EXIT Chromium PASS '+JSON.stringify(infirmary));

        const board = await evaluate(`(() => {
            setup.WorldState.setClock(18,12,0);
            setup.WorldState.setLocationId(2);
            Engine.play('BastionExpeditionYard');
            setup.ExpeditionYard.openDepartureBoard();
            const before=document.querySelector('.expedition-departure-modal');
            const buttons=[...(before?.querySelectorAll('button')||[])];
            const join=buttons.find(b=>!b.disabled&&b.textContent===setup.t('expedition.manifest.join'));
            const original=setup.InteractionResolution.resolve;
            try {
                setup.InteractionResolution.resolve=()=>({outcome:'success',chance:100,roll:1});
                if(join)join.click();
            } finally {setup.InteractionResolution.resolve=original;}
            const after=document.querySelector('.action-result-318') || document.querySelector('.expedition-departure-modal');
            const close=after?.querySelector('.soupir-modal-close');
            return {before:!!before, join:!!join, reopened:!!after, resultModal:after?.classList.contains('action-result-318'), close:!!close,
                closeHidden:close?.hidden, version:setup.GAME_VERSION};
        })()`);
        if (!(board.before && board.join && board.reopened && board.close && board.closeHidden===false))
            throw new Error('ui317 EXPEDITION JOIN failed '+JSON.stringify(board));
        // The report specifically concerns phone touch input on the X.
        await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
        await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
        await sleep(150);
        const departureClose = await evaluate(`(() => {
            const btn=document.querySelector('.action-result-318 .soupir-modal-close, .expedition-departure-modal .soupir-modal-close');
            if(!btn)return {visible:false};
            const r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
            return {visible:!!btn.offsetParent,x,y,width:r.width,height:r.height,
                viewport:window.innerWidth,visualWidth:window.visualViewport?.width,
                scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,
                dialogRight:btn.closest('.soupir-modal')?.getBoundingClientRect().right,
                topTarget:document.elementFromPoint(x,y)?.className||''};
        })()`);
        if(!(departureClose.visible && departureClose.width>=44 && departureClose.height>=44
             && departureClose.x < departureClose.visualWidth && departureClose.x > 0
             && departureClose.visualWidth >= 385 && departureClose.visualWidth <= 422
             && departureClose.topTarget.includes('soupir-modal-close')))
            throw new Error('ui317 EXPEDITION MOBILE X NOT TAPPABLE '+JSON.stringify(departureClose));
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:departureClose.x,y:departureClose.y,id:1,radiusX:8,radiusY:8,force:1}]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        const expeditionClose = await evaluate(`(() => ({closed:!document.querySelector('.soupir-modal-backdrop')}))()`);
        if (!expeditionClose.closed) throw new Error('ui317 EXPEDITION X FAILED '+JSON.stringify({departureClose,expeditionClose}));
        console.log('UI317 EXPEDITION JOIN+TOUCH-X Chromium PASS '+JSON.stringify({...board,departureClose}));

        const center = await evaluate(`(() => {
            setup.WorldState.setLocationId(4);
            Engine.play('BastionCentralSquare');
            setup.GameModal.close({silent:true,force:true});
            // This is the actual Knowledge/Rumours panel opened from the square.
            setup.CentralSquare.openRumoursModal();
            const btn=document.querySelector('.soupir-modal-backdrop .soupir-modal-close');
            if(!btn)return {opened:false};
            const r=btn.getBoundingClientRect();
            const x=r.left+r.width/2, y=r.top+r.height/2;
            const target=document.elementFromPoint(x,y);
            return {opened:true,visible:!!btn.offsetParent, width:r.width,height:r.height,
                x,y,topTarget:target?.className || '',fits:y>0 && y<window.innerHeight,
                viewport:window.innerWidth,visualWidth:window.visualViewport?.width,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,
                wide:[...document.querySelectorAll('*')].map(el=>({x:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right),className:String(el.className||'').slice(0,65)})).filter(o=>o.right>410).slice(0,15)};
        })()`);
        if(!(center.opened && center.visible && center.width>=44 && center.height>=44
            && center.fits && center.topTarget.includes('soupir-modal-close')))
            throw new Error('ui317 MOBILE TAPPABLE X failed '+JSON.stringify(center));
        // A real mobile finger event, not DOM .click() or desktop mouse emulation.
        await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:center.x,y:center.y,id:1,radiusX:8,radiusY:8,force:1}]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        const mobileClose=await evaluate(`(() => ({closed:!document.querySelector('.soupir-modal-backdrop'),version:setup.GAME_VERSION}))()`);
        if(!mobileClose.closed)throw new Error('ui317 MOBILE PHYSICAL X failed '+JSON.stringify({center,mobileClose}));
        console.log('UI317 MOBILE CENTRAL-SQUARE X Chromium PASS '+JSON.stringify(center));
    }

    // v0.3.25: an accepted underworld order is visible in Record / Tasks;
    // performing it alone does not count. Report closes Completed, abandon
    // closes Failed, and older saves regenerate only the missing task entry.
    if (options.focus === "tasks325") {
        const response = await call("Runtime.evaluate", {expression:
            `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,V=setup.UnderworldVenues;
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('bastionStatus','resident');
                setup.WorldState.setLocationId(13);
                setup.WorldState.setClock(12,12,0);
                const context=setup.ContextEvents.ensure();
                context.activeEvent=null;context.pendingEvent=null;
                context.deferredActions247=[];context.resolving=false;
                setup.ContextEvents.scheduleCheck=()=>false;
                const boss=U.boss();
                let s=U.ensure();s.status='member';s.grade=1;
                s.bossKnown=true;s.metBoss=true;s.mission=null;
                V.state().passActive=true;
                Engine.play('BastionBossResidence');
                s=U.ensure(); // SugarCube clones passage state on navigation
                const target=U.pickTarget('courier');
                if(!target)return {error:'no real courier contact'};
                // Model an older save: the contract is real, but the Tasks
                // entry has never been generated in that save version.
                s.mission={id:5311,kind:'courier',targetId:target.id,
                    startedDay:12,done:false,gross:0,due:0};
                const noInitial=setup.WorldState.tasks().every(t=>
                    !String(t.id).startsWith(U.MISSION_TASK_PREFIX035));
                setup.GameModal.openTasks();
                const first=[...document.querySelectorAll('.task-card.task-active')];
                const added=first.filter(x=>x.textContent.includes(
                    setup.t('boss035.task.courier',{name:U.name(target)})));
                const pending=added.length===1 && added[0].textContent.includes(U.name(target));
                setup.GameModal.close({silent:true,force:true});
                U.syncMissionTask035();
                const same=setup.WorldState.tasks().filter(t=>t &&
                    String(t.id).startsWith(U.MISSION_TASK_PREFIX035));
                s.mission.done=true;s.mission.due=0;
                U.syncMissionTask035();
                const stillActive=same.length===1&&same[0].status==='active';
                const accepted=U.reportMission();
                setup.GameModal.close({silent:true,force:true});
                setup.GameModal.openTasks();
                setup.GameModal._transitionUntil=0;
                document.querySelector('.pilot-mission-tabs [data-status="completed"]')?.click();
                const completed=!!document.querySelector('.task-card.task-completed') &&
                    [...document.querySelectorAll('.task-card.task-completed')].some(x=>
                        x.textContent.includes(setup.t('boss035.task.courier',{name:U.name(target)})));
                setup.GameModal.close({silent:true,force:true});
                const next=U.startMission('courier');
                const newTask=setup.WorldState.tasks().find(t=>t&&
                    String(t.id).startsWith(U.MISSION_TASK_PREFIX035)&&t.status==='active');
                const abandoned=next&&U.cancelMission();
                setup.GameModal.close({silent:true,force:true});
                setup.GameModal.openTasks();
                setup.GameModal._transitionUntil=0;
                document.querySelector('.pilot-mission-tabs [data-status="failed"]')?.click();
                const failed=newTask?.status==='failed' &&
                    [...document.querySelectorAll('.task-card.task-failed')].some(x=>
                        x.textContent.includes(newTask.titleValues.name));
                setup.GameModal.close({silent:true,force:true});
                return {version:setup.GAME_VERSION,noInitial,pending,same:same.length,
                    stillActive,accepted,completed,next,abandoned,
                    finalStatus:newTask?.status,failed,oneAtATime:
                        setup.WorldState.tasks().filter(t=>t&&
                            String(t.id).startsWith(U.MISSION_TASK_PREFIX035)&&
                            t.status==='active').length===0};
            })()`)})`,
            returnByValue:true,awaitPromise:true});
        if (response.exceptionDetails) throw new Error('TASKS325 browser exception '+JSON.stringify(response.exceptionDetails));
        const got=response.result?.value||{};
        if (!(got.version===options.expectVersion && got.noInitial && got.pending &&
            got.same===1 && got.stillActive && got.accepted && got.completed &&
            got.next && got.abandoned && got.finalStatus==='failed' &&
            got.failed && got.oneAtATime))
            throw new Error('TASKS325 RECORD LIFECYCLE FAILED '+JSON.stringify(got));
        console.log('TASKS325 RECORD ACTIVE -> COMPLETED / FAILED + LEGACY REPAIR PASS '+JSON.stringify(got));
    }

    // v0.3.23: boss residence politics must not show mission/rank notices;
    // the REAL support choices return, Work stacks and gives actual thresholds.
    if (options.focus === "boss323") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", {expression:
                `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue:true, awaitPromise:true});
            if (response.exceptionDetails) throw new Error('Boss323 browser JS '+JSON.stringify(response.exceptionDetails));
            return response.result?.value || {};
        };
        const first = await evaluate(`(() => {
            const U=setup.UnderworldCareer, S=setup.UnderworldSociety,
                V=setup.UnderworldVenues, F=setup.UnderworldBranches;
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.set('infirmaryAssessmentComplete',true);
            setup.WorldState.set('infirmaryStage','finished');
            setup.WorldState.setLocationId(13);
            setup.WorldState.setClock(12,12,0);
            const context=setup.ContextEvents.ensure();
            context.activeEvent=null;context.pendingEvent=null;context.deferredActions247=[];context.resolving=false;
            setup.ContextEvents.scheduleCheck=()=>false;
            const boss=U.boss();
            const crew=S.staff();
            const career=U.ensure();career.status='member';career.grade=0;
            career.metBoss=true;career.bossKnown=true;
            career.jobsCompleted=0;career.totalTribute=0;career.crimes=0;
            V.state().passActive=true;
            const target=setup.NPC.ensurePopulation().find(p=>U.adult(p)&&p.id!==boss?.id);
            career.mission={id:923,kind:'courier',targetId:target?.id,done:false,due:2};
            F.state().allegiance='none';F.state().lastDecisionDay=0;
            Engine.play('BastionBossResidence');
            const groups=[...document.querySelectorAll('.boss-residence-group')];
            const find=key=>groups.find(g=>g.querySelector('h2,h3')?.textContent.trim()===setup.t(key));
            const politics=find('boss035.politics'),business=find('boss035.missions'),standing=find('boss035.rank'),report=find('boss035.report');
            const politicalText=politics?.textContent||'';
            const labels=[...politics?.querySelectorAll('button')||[]].map(b=>b.textContent.trim());
            const stage={groups:groups.length,hasPolitics:!!politics,hasBusiness:!!business,hasStanding:!!standing,hasReport:!!report,
                missionNotInPolitics:!politicalText.includes('Current task:')&&!politicalText.includes('For the next rank:'),
                missionInReport:(report?.textContent||'').includes('Current task:'),
                missionOffered:false,
                supportBusiness:labels.includes(setup.t('underworld080.pledge.business')),
                supportStreet:labels.includes(setup.t('underworld080.pledge.street')),
                positions:labels,
                canMeet:V.atAudience(), member:F.isMember(), crews:crew.length};
            setup.Work.open();
            const work=document.querySelector('.work-modal-layout');
            const cards=work?[...work.children]:[];
            const adv=work?.querySelector('.underworld-work-advancement');
            const workText=work?.textContent||'';
            stage.work={exists:!!work,display:work?getComputedStyle(work).display:null,
                cardOrder:cards.map(el=>el.className),cardWidths:cards.map(el=>Math.round(el.getBoundingClientRect().width)),
                layoutWidth:work?Math.round(work.getBoundingClientRect().width):0,
                iversion:setup.GAME_VERSION,
                rank:workText.includes(setup.t('underworld.rank.0')),
                targets:!!adv?.textContent.includes('0 / 2')&&!!adv?.textContent.includes('0 / 8'),
                pending:workText.includes(setup.t('underworld323.work.pending'))};
            setup.GameModal.close({silent:true,force:true});
            return stage;
        })()`);
        if(!(first.hasPolitics && first.hasBusiness && first.hasStanding && first.hasReport
            && first.missionNotInPolitics && first.missionInReport && first.supportBusiness && first.supportStreet
            && first.canMeet && first.member && first.work.exists && first.work.display==='flex' && first.work.rank
            && first.work.targets && first.work.pending && first.work.cardOrder[0]?.includes('underworld-work-position')
            && first.work.cardWidths.every(w=>w>=first.work.layoutWidth-4)))
            throw new Error('BOSS323 POLITICS / STACKED WORK FAILED '+JSON.stringify(first));
        console.log('BOSS323 POLITICS + STACKED WORK + RANK THRESHOLDS PASS '+JSON.stringify(first));
        // The modal's click-through guard deliberately consumes immediate clicks.
        await sleep(850);
        const choice = await evaluate(`(() => {
            const F=setup.UnderworldBranches, V=setup.UnderworldVenues;
            const politics=[...document.querySelectorAll('.boss-residence-group')]
                .find(g=>g.querySelector('h2,h3')?.textContent.trim()===setup.t('boss035.politics'));
            const before=F.state().allegiance;
            const debug={passage:State.passage,atAudience:V.atAudience(),barOpen:setup.UnderworldCareer.barOpen(),
                meetingAtUpper:setup.UnderworldCareer.meetingAtUpper(),day:setup.UnderworldCareer.day(),
                decisionDay:F.state().lastDecisionDay,roles:Object.fromEntries(Object.entries(F.roles()).map(([k,v])=>[k,v?.id||null]))};
            const choose=[...politics?.querySelectorAll('button')||[]]
                .find(b=>b.textContent.trim()===setup.t('underworld080.pledge.business'));
            choose?.click();
            if(document.querySelector('.action-result-318'))setup.GameModal.close({silent:true,force:true});
            const after=F.state().allegiance;
            const refreshed=[...document.querySelectorAll('.boss-residence-group')]
                .find(g=>g.querySelector('h2,h3')?.textContent.trim()===setup.t('boss035.politics'));
            return {before,after,debug,clicked:!!choose,politicsText:refreshed?.textContent||'',
                once:!([...refreshed?.querySelectorAll('button')||[]].some(b=>b.textContent.trim()===setup.t('underworld080.pledge.business'))),
                status:setup.UnderworldCareer.ensure().status,version:setup.GAME_VERSION};
        })()`);
        if(!(choice.clicked && choice.before==='none' && choice.after==='business' && choice.once
            && choice.status==='member' && choice.version===options.expectVersion))
            throw new Error('BOSS323 REAL LIEUTENANT SUPPORT BUTTON FAILED '+JSON.stringify(choice));
        console.log('BOSS323 ACTUAL SUPPORT CHOICE + ONE PER DAY PASS '+JSON.stringify(choice));
        await sleep(850);
        const senior = await evaluate(`(() => {
            const U=setup.UnderworldCareer, V=setup.UnderworldVenues;
            const s=U.ensure();s.mission=null;s.grade=2;s.jobsCompleted=9;
            s.totalTribute=55;s.crimes=3;
            Engine.play('BastionBossResidence');
            const groups=[...document.querySelectorAll('.boss-residence-group')];
            const get=key=>groups.find(g=>g.querySelector('h2,h3')?.textContent.trim()===setup.t(key));
            const politics=get('boss035.politics'),business=get('boss035.missions'),standing=get('boss035.rank');
            const buttons=[...business?.querySelectorAll('button')||[]].map(b=>b.textContent.trim());
            const audience=[...standing?.querySelectorAll('button')||[]]
                .some(b=>b.textContent.trim()===setup.t('boss323.standing.audience'));
            setup.Work.open();
            const adv=document.querySelector('.work-modal-layout .underworld-work-advancement');
            const text=adv?.textContent||'';
            const res={noMissionInPolitics:!politics?.textContent.includes('Current task:'),
                businessOffers:buttons.includes(setup.t('underworld.mission.courier')) &&
                    buttons.includes(setup.t('underworld.mission.water')),
                audience,rank2:!!adv && text.includes(setup.t('underworld.rank.3')),
                targets:['9 / 9','55 / 55','3 / 3'].every(str=>text.includes(str)),
                supportRequirement:text.includes(setup.t('underworld323.work.requirement.support')) && text.includes('/ 35'),
                seniorText:text.includes(setup.t('underworld323.work.senior')),version:setup.GAME_VERSION};
            setup.GameModal.close({silent:true,force:true});
            return res;
        })()`);
        if (!(senior.noMissionInPolitics && senior.businessOffers && senior.audience && senior.rank2
            && senior.targets && senior.supportRequirement && senior.seniorText && senior.version===options.expectVersion))
            throw new Error('BOSS323 SENIOR APPOINTMENT AND WORK REQUIREMENTS FAILED '+JSON.stringify(senior));
        console.log('BOSS323 SENIOR OFFICE REQUIREMENTS + MISSION CHOICES PASS '+JSON.stringify(senior));

    }

    // v0.3.22: an old Underworld assignment does not reappear above "Your
    // Home"; a new assignment is presented once, and its label is localized.
    if (options.focus === "lower322") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", {expression:
                `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue:true, awaitPromise:true});
            if (response.exceptionDetails) throw new Error('Lower322 Chromium JS: '+JSON.stringify(response.exceptionDetails));
            return response.result?.value || {};
        };
        const check = await evaluate(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setLocationId(10);
            setup.WorldState.setClock(5,14,0);
            const context=setup.ContextEvents.ensure();
            context.activeEvent=null;context.pendingEvent=null;
            context.deferredActions247=[];context.resolving=false;
            setup.ContextEvents.scheduleCheck=()=>false;
            const U=setup.UnderworldCareer;
            const career=U.ensure();
            career.status='member';career.mission={id:19,kind:'courier',targetId:'test-kira',done:false};
            const lower=setup.LowerDistrict.ensure();
            delete lower.feedbackCleaned322;
            lower.lastResult={key:'underworld.mission.accepted',
                values:{name:'Kira Eldan',task:'Transporter un paquet scellé jusqu’à son destinataire'},tone:'neutral'};
            Engine.play('BastionLowerDistrict');
            const oldInline=!!document.querySelector('.lower-district-panel .district-result');
            const currentLower=setup.LowerDistrict.ensure();
            const migrated=currentLower.feedbackCleaned322===true && currentLower.lastResult===null;
            const missionKept=career.mission?.id===19;
            const list=document.querySelector('.lower-district-panel .central-action-list');
            if (!list) return {list:false,oldInline,migrated,missionKept};
            setup.DistrictUI.addButton(list,'QA accept network assignment',()=>{
                U.message('underworld.mission.accepted', {
                    name:'Kira Eldan',taskKey:'underworld.mission.courier'
                },'neutral');
                setup.LowerDistrict.refresh();
            });
            const btn=[...list.querySelectorAll('button')].find(b=>b.textContent==='QA accept network assignment');
            btn?.click();
            const modal=document.querySelector('.action-result-318');
            const blocks=modal?[...modal.querySelectorAll('.action-result-318-entry p')]:[];
            const hasEnglish=blocks.some(b=>b.textContent.includes('Carry a sealed parcel'));
            const noFrench=blocks.every(b=>!b.textContent.includes('Transporter un paquet'));
            const noDuplicate=!document.querySelector('.lower-district-panel .district-result');
            const queueBefore=setup.ActionResults.state().queue.length;
            modal?.querySelector('.soupir-modal-close')?.click();
            const queueAfter=setup.ActionResults.state().queue.length;
            Engine.play('BastionLowerDistrict');
            return {list:true,oldInline,migrated,missionKept,modal:!!modal,
                blocks:blocks.length,hasEnglish,noFrench,noDuplicate,queueBefore,queueAfter,
                replay:!!document.querySelector('.lower-district-panel .district-result'),
                missionStill:career.mission?.id===19,version:setup.GAME_VERSION};
        })()`);
        if (!(check.list && !check.oldInline && check.migrated && check.missionKept
             && check.modal && check.blocks===1 && check.hasEnglish && check.noFrench
             && check.noDuplicate && check.queueBefore===1 && check.queueAfter===0
             && !check.replay && check.missionStill && check.version===options.expectVersion))
            throw new Error('LOWER322 UNDERWORLD STALE RESULT REGRESSION FAILED '+JSON.stringify(check));
        console.log('LOWER322 ACTUAL BUTTON, OLD SAVE MIGRATION AND NO REPLAY PASS '+JSON.stringify(check));
    }

    // v0.3.20: real upper-district click cannot mix results from previous
    // casino, gang and housing actions after SugarCube passage cloning.
    if (options.focus === "upper320") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", {expression:
                `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue:true, awaitPromise:true});
            if (response.exceptionDetails) throw new Error('Upper320 Chromium JS: '+JSON.stringify(response.exceptionDetails));
            return response.result?.value || {};
        };
        const result = await evaluate(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setLocationId(13);
            setup.WorldState.setClock(12,12,0);
            setup.UpperDistrict.grantTemporaryAccess('work',9999);
            const context=setup.ContextEvents.ensure();
            context.activeEvent=null;context.pendingEvent=null;
            context.deferredActions247=[];context.resolving=false;
            const originalSchedule=setup.ContextEvents.scheduleCheck;
            setup.ContextEvents.scheduleCheck=()=>false;
            const originalPerform=setup.UpperDistrict.perform;
            setup.UpperDistrict.perform=minutes=>({interrupted:false,elapsedMinutes:minutes});
            try {
                Engine.play('BastionUpperDistrict');
                setup.WorldState.section('lowerDistrict',{}).lastResult={key:'housing.result.flask',values:{},tone:'neutral'};
                setup.UpperDistrict.ensure().gaming.lastResult={key:'upper.gaming.result.ledgerCards.win',values:{bet:5,payout:10},tone:'good'};
                setup.WorldState.section('housing',{}).lastResult={key:'housing.result.flask',values:{},tone:'good'};
                const selector='.upper-district-panel .central-action';
                const find=key=>[...document.querySelectorAll(selector)]
                    .find(b=>b.textContent===setup.t(key));
                const residences=find('upper.action.exploreResidences');
                const before=setup.UpperDistrict.canExploreLane('residences');
                residences?.click();
                const modal=document.querySelector('.action-result-318');
                const entries=[...(modal?.querySelectorAll('.action-result-318-entry p')||[])].map(x=>x.textContent);
                const result=setup.UpperDistrict.ensure().lastResult;
                const exact=setup.t(result?.key,result?.values||{});
                const still=find('upper.action.exploreResidences');
                const others=[...['exploreStreets','exploreServants','exploreCistern']]
                    .map(k=>!!find('upper.action.'+k));
                const remaining=setup.ActionResults.state().queue.length;
                modal?.querySelector('.soupir-modal-close')?.click();
                const afterClose=setup.ActionResults.state().queue.length;
                const spent=setup.UpperDistrict.explore('residences');
                return {before,found:!!residences,onlyOne:entries.length===1,exact:entries[0]===exact,
                    noOld:!entries.some(v=>v.includes('wager')||v.includes('flask')),
                    hidden:!still,otherButtons:others.every(Boolean),remaining,afterClose,
                    guard:spent===false,version:setup.GAME_VERSION};
            } finally {setup.UpperDistrict.perform=originalPerform;
                setup.ContextEvents.scheduleCheck=originalSchedule;}
        })()`);
        if (!(result.before && result.found && result.onlyOne && result.exact && result.noOld
             && result.hidden && result.otherButtons && result.remaining===1 && result.afterClose===0
             && result.guard && result.version===options.expectVersion))
            throw new Error('UPPER320 ACTION ISOLATION + ONE-TIME EXPLORATION FAILED '+JSON.stringify(result));
        console.log('UPPER320 REAL BUTTON AND RESULT ISOLATION PASS '+JSON.stringify(result));
    }

    // v0.3.28: a real personal record no longer leaks the underworld key;
    // every item hint remains readable by keyboard, mouse and touch.
    if (options.focus === "itemhints328") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.ContextEvents.scheduleCheck=()=>false;
            setup.SaveSystem.commitActiveState=()=>true;
            setup.ActionResults.state().queue=[];
            setup.GameModal.close({silent:true,force:true});
            Engine.play('BastionCentralSquare');
            setup.Economy.setInventory(['wire','scrapCloth','toolRoll','peddlerCompass','mushroomBroth']);
            setup.WorldState.setEmployment('underworld');
            const startTime=setup.WorldState.absoluteMinute();
            const money=setup.Economy.tokens();
            setup.GameModal.openRecord();
            const recordText=document.querySelector('.record-modal-layout')?.textContent||'';
            const recordOk=recordText.includes(setup.t('dossier.employment.underworld'))
                && !recordText.includes('[dossier.employment.underworld]');
            setup.GameModal.close({silent:true,force:true});
            setup.GameModal.openInventory();
            const inventory=()=>document.querySelector('.inventory-modal');
            const rows=[...(inventory()?.querySelectorAll('.inventory-item-row[data-index]')||[])];
            const expected=setup.Economy.inventory();
            const namesOk=rows.length===expected.length && rows.every((row,i)=>
                row.querySelector('.inventory-item-name-wrap .record-help-tooltip')?.dataset.tooltip
                === setup.Items.description(expected[i]));
            const beforeHidden=rows[0]?.querySelector('.inventory-item-hint-detail')?.hidden===true;
            const help=rows[0]?.querySelector('.inventory-item-help-button');
            help?.click();
            const afterHidden=rows[0]?.querySelector('.inventory-item-hint-detail')?.hidden;
            const expandedValue=help?.getAttribute('aria-expanded');
            const afterOpen=afterHidden===false && expandedValue==='true';
            const helpText=rows[0]?.querySelector('.inventory-item-hint-detail')?.textContent
                === setup.Items.description(expected[0]);
            help?.click();
            const afterClose=rows[0]?.querySelector('.inventory-item-hint-detail')?.hidden===true;
            const supplies=[...inventory()?.querySelectorAll('.inventory-resource-grid .inventory-item-help-button')||[]];
            const supplyHints=supplies.length===3;
            const descriptionsComplete=setup.Items.ids().length===83 && setup.Items.ids().every(id=>!!setup.Items.description(id));
            setup.setLanguage('Français');
            setup.GameModal.close({silent:true,force:true});
            setup.GameModal.openInventory();
            const french=inventory()?.querySelector('.inventory-item-row[data-index="0"] .record-help-tooltip')?.dataset.tooltip
                === setup.Items.description('wire')
                && setup.Items.description('wire').includes('artiste');
            setup.setLanguage('English');
            const unchanged=setup.WorldState.absoluteMinute()===startTime && setup.Economy.tokens()===money
                && expected.join(',')===setup.Economy.inventory().join(',');
            return {recordOk,namesOk,beforeHidden,afterOpen,afterHidden,expandedValue,afterClose,helpText,supplyHints,
                descriptionsComplete,french,unchanged,version:setup.GAME_VERSION};
        })()`;
        const result=await call("Runtime.evaluate",{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,
            returnByValue:true,awaitPromise:true
        });
        if (result.exceptionDetails)throw new Error('ITEMHINTS328 Chromium exception '+JSON.stringify(result.exceptionDetails));
        const value=result.result?.value||{};
        if (!(value.version===options.expectVersion && value.recordOk && value.namesOk && value.beforeHidden
            && value.afterOpen && value.afterClose && value.helpText && value.supplyHints
            && value.descriptionsComplete && value.french && value.unchanged))
            throw new Error('ITEMHINTS328 INVENTORY/RECORD/HINT TEST FAILED '+JSON.stringify(value));
        console.log('ITEMHINTS328 ALL 83, FOUR LANGUAGES, ACCESSIBLE INVENTORY AND OCCUPATION PASS '+JSON.stringify(value));
    }

    // v0.3.37: verify the shipped bar menu and real takeaway button in SugarCube.
    if (options.focus === "alcohol337") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('infirmaryAssessmentComplete',true);
            setup.WorldState.set('infirmaryStage','finished');
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setClock(5,1,0);
            setup.Economy.setTokens(200);
            setup.LowerDistrict.ensure().knownPlaces.bar=true;
            Engine.play('BastionLowerBar');
            const cards=[...document.querySelectorAll('.lower-venue-offer-card')];
            const titles=cards.map(card=>card.querySelector('h3')?.textContent||'');
            const name=setup.t('lower.bar.drink.whiteDeathRakia');
            const card=cards.find(card=>card.querySelector('h3')?.textContent===name);
            const bottleButton=[...(card?.querySelectorAll('button')||[])].find(b=>
                b.textContent.includes(setup.t('lower.bar.buyBottle',{price:14}).split('—')[0].trim()));
            const before=setup.Economy.inventory().filter(x=>x==='whiteDeathRakiaFlask').length;
            const cash=setup.Economy.tokens();
            bottleButton?.click();
            const after=setup.Economy.inventory().filter(x=>x==='whiteDeathRakiaFlask').length;
            const spent=cash-setup.Economy.tokens();
            const market=setup.CentralSquare.MARKET_ITEMS.map(item=>item.id);
            setup.GameModal.close({silent:true,force:true});
            setup.WorldState.setClock(5,10,0);
            Engine.play('BastionCentralSquare');
            setup.CentralSquare.openMarketModal('food');
            const foodCards=[...document.querySelectorAll('.central-market-card')];
            const beerCard=foodCards.find(x=>x.textContent.includes(setup.Items.name('mushroomBeerFlask')));
            const cutCard=foodCards.find(x=>x.textContent.includes(setup.Items.name('cutSpiritFlask')));
            const buyLabel=setup.t('central.market.buy',{price:setup.CentralSquare.dailyPrice('mushroomBeerFlask')});
            const beerButton=[...(beerCard?.querySelectorAll('button')||[])].find(b=>b.textContent.trim()===buyLabel);
            const beerButtonDisabled=beerButton?.disabled;
            const beerStock=setup.CentralSquare.ensure().stock.mushroomBeerFlask;
            const marketOpen=setup.CentralSquare.marketIsOpen();
            const free=setup.Inventory.freeSpace();
            const beforeMarket=setup.Economy.inventory().filter(x=>x==='mushroomBeerFlask').length;
            // The district UI deliberately ignores a second timed action within 650ms.
            await new Promise(resolve=>setTimeout(resolve,720));
            beerButton?.click();
            const afterMarket=setup.Economy.inventory().filter(x=>x==='mushroomBeerFlask').length;
            return {count:cards.length,titles,found:!!card,button:!!bottleButton,
                before,after,spent,marketBeer:market.includes('mushroomBeerFlask'),
                marketCut:market.includes('cutSpiritFlask'),
                noMarketStrong:!market.includes('strongSpiritFlask')&&!market.includes('whiteDeathRakiaFlask'),
                foodCards:foodCards.length,beerMarket:!!beerCard,cutMarket:!!cutCard,
                beerPurchase:afterMarket===beforeMarket+1,beerButtonDisabled,beerStock,marketOpen,free,
                result:setup.CentralSquare.ensure().lastResult,
                version:setup.GAME_VERSION};
        })()`;
        const result=await call('Runtime.evaluate', {
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,
            returnByValue:true,awaitPromise:true
        });
        if (result.exceptionDetails) throw new Error('ALCOHOL337 EVAL '+JSON.stringify(result.exceptionDetails));
        const v=result.result?.value||{};
        if(!(v.version===options.expectVersion&&v.count===6&&v.found&&v.button&&v.after===v.before+1&&v.spent>=7
            &&v.marketBeer&&v.marketCut&&v.noMarketStrong&&v.beerMarket&&v.cutMarket&&v.beerPurchase))
            throw new Error('ALCOHOL337 BAR/MARKET REAL UI FAILED '+JSON.stringify(v));
        console.log('ALCOHOL337 REAL BAR MENU + SEALED BOTTLE + MARKET DISTINCTION PASSED '+JSON.stringify(v));
    }

    // v0.3.40: real buttons for cigarettes at the bar and the food/drink market.
    if (options.focus === "cigarettes340") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('infirmaryAssessmentComplete',true);
            setup.WorldState.set('infirmaryStage','finished');
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setClock(5,1,0);
            setup.Economy.setTokens(300);
            setup.LowerDistrict.ensure().knownPlaces.bar=true;
            Engine.play('BastionLowerBar');
            const name=setup.Items.name('smokedMushroomRoll');
            const card=()=>[...document.querySelectorAll('.lower-venue-offer-card')]
                .find(x=>x.querySelector('h3')?.textContent===name);
            const barCardVisible=!!card();
            const buttons=[...(card()?.querySelectorAll('button')||[])];
            const price=setup.LowerDistrict.cigarettePrice();
            const toGo=buttons.find(b=>b.textContent===setup.t('lower.bar.cigarette.takeAway',{price}));
            const smoke=buttons.find(b=>b.textContent===setup.t('lower.bar.cigarette.smoke',{price}));
            const cash=setup.Economy.tokens();
            const before=setup.Economy.inventory().filter(x=>x==='smokedMushroomRoll').length;
            const originalDose=setup.Substances.ensure().smoke.totalDoses;
            toGo?.click();
            const after=setup.Economy.inventory().filter(x=>x==='smokedMushroomRoll').length;
            const charged=cash-setup.Economy.tokens();
            await new Promise(resolve=>setTimeout(resolve,730));
            const currentSmoke=[...(card()?.querySelectorAll('button')||[])].find(b=>b.textContent===setup.t('lower.bar.cigarette.smoke',{price}));
            const cash2=setup.Economy.tokens();
            currentSmoke?.click();
            const charged2=cash2-setup.Economy.tokens();
            const afterSmoke=setup.Substances.ensure().smoke.totalDoses;
            const remained=setup.Economy.inventory().filter(x=>x==='smokedMushroomRoll').length;
            setup.GameModal.close({silent:true,force:true});
            setup.WorldState.setClock(5,10,0);
            Engine.play('BastionCentralSquare');
            setup.CentralSquare.openMarketModal('food');
            const foodCards=[...document.querySelectorAll('.central-market-card')];
            const marketCard=foodCards.find(x=>x.querySelector('h3')?.textContent.includes(name));
            const marketPrice=setup.CentralSquare.dailyPrice('smokedMushroomRoll');
            const marketButton=[...(marketCard?.querySelectorAll('button')||[])].find(b=>b.textContent===setup.t('central.market.buy',{price:marketPrice}));
            const marketCash=setup.Economy.tokens();
            const marketBefore=setup.Economy.inventory().filter(x=>x==='smokedMushroomRoll').length;
            await new Promise(resolve=>setTimeout(resolve,730));
            marketButton?.click();
            const marketAfter=setup.Economy.inventory().filter(x=>x==='smokedMushroomRoll').length;
            const dealerOnly=setup.Substances.DEALER_ONLY.slice();
            return {version:setup.GAME_VERSION,barCard:barCardVisible,toGo:!!toGo,smoke:!!smoke,
                charged,charged2,price,before,after,originalDose,afterSmoke,remained,
                marketCard:!!marketCard,marketButton:!!marketButton,marketCharged:marketCash-setup.Economy.tokens(),
                marketPrice,marketBefore,marketAfter,dealerOnly, marketOpen:setup.CentralSquare.marketIsOpen(),
                marketNames:foodCards.map(x=>x.querySelector('h3')?.textContent),known:setup.CentralSquare.knownStalls109(),
                modalCount:document.querySelectorAll('.game-modal, .central-market-card').length};
        })()`;
        const r=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,
            returnByValue:true,awaitPromise:true
        });
        if(r.exceptionDetails)throw new Error('CIGARETTES340 EVAL '+JSON.stringify(r.exceptionDetails));
        const v=r.result?.value||{};
        if(!(v.version===options.expectVersion&&v.barCard&&v.toGo&&v.smoke&&v.charged===v.price
            &&v.after===v.before+1&&v.charged2===v.price&&v.afterSmoke===v.originalDose+1
            &&v.remained===v.after&&v.marketCard&&v.marketButton
            &&v.marketCharged===v.marketPrice&&v.marketAfter===v.marketBefore+1
            &&v.dealerOnly.length===1&&v.dealerOnly[0]==='stimulantPowderSachet'))
            throw new Error('CIGARETTES340 REAL BAR/MARKET BUTTONS FAILED '+JSON.stringify(v));
        console.log('CIGARETTES340 REAL BAR PURCHASE/SMOKE AND MARKET PURCHASE PASSED '+JSON.stringify(v));
    }

    // v0.3.38: use the real inventory button to drink from a sealed bar bottle.
    if (options.focus === "alcohol338") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('infirmaryAssessmentComplete',true);
            setup.WorldState.set('infirmaryStage','finished');
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setClock(5,1,0);
            setup.Economy.setTokens(240);
            setup.LowerDistrict.ensure().knownPlaces.bar=true;
            Engine.play('BastionLowerBar');
            const rakiaCard=[...document.querySelectorAll('.lower-venue-offer-card')]
                .find(x=>x.querySelector('h3')?.textContent===setup.t('lower.bar.drink.whiteDeathRakia'));
            const button=[...(rakiaCard?.querySelectorAll('button')||[])]
                .find(x=>x.textContent.includes(setup.t('lower.bar.buyBottle',{price:14}).split('—')[0].trim()));
            const price=setup.LowerDistrict.bottlePrice('whiteDeathRakia');
            const cash=setup.Economy.tokens();
            button?.click();
            const index=setup.Economy.inventory().indexOf('whiteDeathRakiaFlask');
            setup.GameModal.close({silent:true,force:true});
            setup.GameModal.openInventory();
            const row=document.querySelector('.inventory-item-row[data-index="'+index+'"]');
            const use=[...(row?.querySelectorAll('button')||[])]
                .find(x=>x.textContent===setup.t('inventory.provision.use'));
            const sealed=setup.SpiritBottles.isSealedAt(index);
            await new Promise(resolve=>setTimeout(resolve,720));
            use?.click();
            const portions=setup.SpiritBottles.portionsAt(index);
            setup.GameModal.close({silent:true,force:true});
            setup.GameModal.openInventory();
            const openedRow=document.querySelector('.inventory-item-row[data-index="'+index+'"]');
            const indicator=openedRow?.querySelector('.spirit-servings-detail')?.textContent||'';
            const adult=setup.Drugs.ensureNPCProfiles().find(p=>Number(p.age)>=18);
            const giftBefore=setup.SocialActions.availableGifts(adult)
                .some(g=>g.id==='whiteDeathRakiaFlask');
            setup.Inventory.addItem('whiteDeathRakiaFlask',{silent:true});
            const after=setup.SocialActions.availableGifts(adult)
                .find(g=>g.id==='whiteDeathRakiaFlask')?.count||0;
            setup.GameModal.close({silent:true,force:true});
            return {version:setup.GAME_VERSION,found:!!rakiaCard,button:!!button,
                charged:cash-setup.Economy.tokens(),price,click:!!use,sealed,portions,
                indicator,openedCannotGift:!giftBefore,oneSealedGift:after===1,
                threeGrades:setup.Drugs.SUBSTANCES.myceliumWater.qualityOrder.join(',')==='diluted,clean,concentrated'};
        })()`;
        const r=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,
            returnByValue:true,awaitPromise:true
        });
        if (r.exceptionDetails) throw new Error('ALCOHOL338 EVAL '+JSON.stringify(r.exceptionDetails));
        const v=r.result?.value||{};
        if (!(v.version===options.expectVersion&&v.found&&v.button&&v.charged===v.price
            &&v.click&&v.sealed&&v.portions===9&&v.indicator.includes('9/10')
            &&v.openedCannotGift&&v.oneSealedGift&&v.threeGrades))
            throw new Error('ALCOHOL338 INVENTORY REAL BUTTON FAILED '+JSON.stringify(v));
        console.log('ALCOHOL338 SEALED-TO-OPENED BOTTLE & THREE WATER GRADES PASSED '+JSON.stringify(v));
    }

    // v0.3.39: real inventory buttons trigger the new substance effects.
    if(options.focus === "substances039"){
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.Economy.setInventory(['smokedMushroomRoll','stimulantPowderSachet']);
            Engine.play('BastionCentralSquare');
            setup.GameModal.close({silent:true,force:true});
            const before=setup.CharacterCreation.effectiveSkillValue('composure');
            setup.GameModal.openInventory();
            const first=document.querySelector('.inventory-item-row[data-index="0"]');
            const smokeButton=[...(first?.querySelectorAll('button')||[])]
                .find(b=>b.textContent===setup.t('inventory.provision.use'));
            await new Promise(resolve=>setTimeout(resolve,740));
            smokeButton?.click();
            const smoke=setup.Substances.ensure().smoke.totalDoses;
            const afterSmoke=setup.CharacterCreation.effectiveSkillValue('composure');
            setup.GameModal.close({silent:true,force:true});
            setup.GameModal.openInventory();
            const second=document.querySelector('.inventory-item-row[data-index="0"]');
            const powderButton=[...(second?.querySelectorAll('button')||[])]
                .find(b=>b.textContent===setup.t('inventory.provision.use'));
            await new Promise(resolve=>setTimeout(resolve,740));
            powderButton?.click();
            const powder=setup.Substances.ensure().powder.totalDoses;
            const status=setup.Substances.status();
            return {version:setup.GAME_VERSION,smokeButton:!!smokeButton,powderButton:!!powderButton,
                smoke,powder,before,afterSmoke,status,remaining:setup.Economy.inventory().length,
                newRumours:!!setup.GiftRumours};
        })()`;
        const r=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,
            returnByValue:true,awaitPromise:true
        });
        if(r.exceptionDetails)throw new Error('SUBSTANCES039 EVAL '+JSON.stringify(r.exceptionDetails));
        const v=r.result?.value||{};
        if(!(v.version===options.expectVersion&&v.smokeButton&&v.powderButton&&
            v.smoke===1&&v.powder===1&&v.afterSmoke>=v.before&&v.remaining===0&&v.newRumours))
            throw new Error('SUBSTANCES039 REAL INVENTORY BUTTON FAILED '+JSON.stringify(v));
        console.log('SUBSTANCES039 REAL SMOKE/POWDER BUTTONS AND STATUS PASS '+JSON.stringify(v));
    }

    // v0.3.29: the inventory hover tooltip must escape the clipped scroll
    // container, stay within the viewport, and flip upwards near the bottom.
    if (options.focus === "hintplace329") {
        const evalGame = async source => {
            const result = await call("Runtime.evaluate", {
                expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(source)})`,
                returnByValue: true, awaitPromise: true
            });
            if (result.exceptionDetails) throw new Error('HINTPLACE329 EVAL '+JSON.stringify(result.exceptionDetails));
            return result.result?.value || {};
        };
        const started = await evalGame(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.ContextEvents.scheduleCheck=()=>false;
            setup.SaveSystem.commitActiveState=()=>true;
            setup.ActionResults.state().queue=[];
            setup.GameModal.close({silent:true,force:true});
            Engine.play('BastionCentralSquare');
            setup.Economy.setInventory(['wire','salvagedMetal','scrapCloth','dentedBowl','mechanicalParts',
                'glassMarbles','radioShell','deadTelephone','toolRoll','backpack']);
            const before={minute:setup.WorldState.absoluteMinute(),money:setup.Economy.tokens(),
                count:setup.Economy.inventory().length};
            setup.GameModal.openInventory();
            return {open:!!document.querySelector('.inventory-modal'),before};
        })()`);
        if (!started.open) throw new Error('HINTPLACE329 inventory failed to open');
        const info = await evalGame(`(() => {
            const scroller=document.querySelector('.inventory-modal .soupir-modal-content');
            const names=[...document.querySelectorAll('.inventory-item-row[data-index] .record-help-tooltip')];
            names[0]?.scrollIntoView({block:'center'});
            names[0]?.dispatchEvent(new MouseEvent('mouseenter'));
            const tip=document.querySelector('#inventory-floating-hint');
            const r=tip?.getBoundingClientRect();
            const a=names[0]?.getBoundingClientRect();
            const visual=window.visualViewport;
            const left=visual?.offsetLeft||0,top=visual?.offsetTop||0,
                right=left+(visual?.width||innerWidth),bottom=top+(visual?.height||innerHeight);
            const answer={present:!!tip&&!tip.hidden,bodyChild:tip?.parentNode===document.body,
                actualText:tip?.textContent,expectedText:names[0]?.dataset.tooltip,
                left:r?.left,right:r?.right,top:r?.top,bottom:r?.bottom,
                viewport:{left,right,top,bottom},aboveModal:Number(getComputedStyle(tip).zIndex)>10000,
                pseudoHidden:getComputedStyle(names[0],'::after').display==='none',
                modalScroll:getComputedStyle(scroller).overflowY==='auto',anchor:{left:a?.left,top:a?.top}};
            names[0]?.dispatchEvent(new MouseEvent('mouseleave'));
            answer.dismissed=tip?.hidden===true;
            return answer;
        })()`);
        const withinViewport = result => result.present && result.bodyChild && result.aboveModal && result.pseudoHidden
            && result.actualText === result.expectedText && result.dismissed
            && result.left >= result.viewport.left - 0.5 && result.right <= result.viewport.right + 0.5
            && result.top >= result.viewport.top - 0.5 && result.bottom <= result.viewport.bottom + 0.5;
        if (!withinViewport(info)) throw new Error('HINTPLACE329 DESKTOP CLIPPED '+JSON.stringify(info));
        const lower = await evalGame(`(() => {
            const names=[...document.querySelectorAll('.inventory-item-row[data-index] .record-help-tooltip')];
            const name=names[names.length-1];
            name.scrollIntoView({block:'end'});
            name.dispatchEvent(new MouseEvent('mouseenter'));
            const tip=document.querySelector('#inventory-floating-hint');
            const rect=tip.getBoundingClientRect(),anchor=name.getBoundingClientRect();
            const result={present:!tip.hidden,flipped:rect.bottom <= anchor.top - 3,
                top:rect.top,bottom:rect.bottom,anchorTop:anchor.top,
                textOk:tip.textContent===name.dataset.tooltip};
            name.dispatchEvent(new MouseEvent('mouseleave'));
            return result;
        })()`);
        if (!lower.present || !lower.flipped || !lower.textOk)
            throw new Error('HINTPLACE329 BOTTOM FLIP FAILED '+JSON.stringify(lower));
        await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
        const mobile = await evalGame(`(() => {
            const name=document.querySelector('.inventory-item-row[data-index="0"] .record-help-tooltip');
            name.scrollIntoView({block:'center'});
            name.dispatchEvent(new MouseEvent('mouseenter'));
            const tip=document.querySelector('#inventory-floating-hint');
            const r=tip.getBoundingClientRect(),v=window.visualViewport;
            const result={present:!tip.hidden,bodyChild:tip.parentNode===document.body,
                left:r.left,right:r.right,top:r.top,bottom:r.bottom,
                viewport:{left:v?.offsetLeft||0,right:(v?.offsetLeft||0)+(v?.width||innerWidth),
                    top:v?.offsetTop||0,bottom:(v?.offsetTop||0)+(v?.height||innerHeight)},
                textOk:tip.textContent===name.dataset.tooltip,
                aboveModal:Number(getComputedStyle(tip).zIndex)>10000,
                pseudoHidden:getComputedStyle(name,'::after').display==='none'};
            const button=name.parentElement?.querySelector('.inventory-item-help-button');
            name.dispatchEvent(new MouseEvent('mouseleave'));
            button?.click();
            result.inlineClickWorks=button?.getAttribute('aria-expanded')==='true'
                && !!name.closest('.inventory-item-row')?.querySelector('.inventory-item-hint-detail:not([hidden])');
            setup.GameModal.close({silent:true,force:true});
            result.noOrphanAfterClose=tip.hidden===true || setup.InventoryHintOverlay.anchor===null;
            return result;
        })()`);
        await call('Emulation.clearDeviceMetricsOverride');
        if (!(mobile.present && mobile.bodyChild && mobile.aboveModal && mobile.pseudoHidden
            && mobile.textOk && mobile.inlineClickWorks && mobile.noOrphanAfterClose
            && mobile.left >= mobile.viewport.left - 0.5 && mobile.right <= mobile.viewport.right + 0.5
            && mobile.top >= mobile.viewport.top - 0.5 && mobile.bottom <= mobile.viewport.bottom + 0.5))
            throw new Error('HINTPLACE329 MOBILE CLIPPED '+JSON.stringify(mobile));
        const unchanged=await evalGame(`(() => ({minute:setup.WorldState.absoluteMinute(),
            money:setup.Economy.tokens(),count:setup.Economy.inventory().length}))()`);
        if (started.before.minute!==unchanged.minute || started.before.money!==unchanged.money
            || started.before.count!==unchanged.count) throw new Error('HINTPLACE329 GAMEPLAY MUTATED '+JSON.stringify({started,unchanged}));
        console.log('HINTPLACE329 VISIBLE INVENTORY HINT PASS '+JSON.stringify({info,lower,mobile,unchanged}));
    }

    // v0.3.34: rare compass in the active slot and all five skill-gap tools.
    if (options.focus === "skilltools334") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.ContextEvents.scheduleCheck=()=>false;
            setup.SaveSystem.commitActiveState=()=>true;
            setup.ActionResults.state().queue=[];
            setup.GameModal.close({silent:true,force:true});
            Engine.play('BastionCentralSquare');
            const ids=['peddlerCompass','scavengerProbe','learningSlate','listeningCone','forgedPasses','escortBadge'];
            setup.Economy.setInventory(ids);
            setup.Economy.set('equipment',{});
            const keys=['navigation','scavenging','learning','instinct','deception','willpower','composure'];
            const initial=Object.fromEntries(keys.map(k=>[k,setup.CharacterCreation.effectiveSkillValue(k)]));
            setup.GameModal.openInventory();
            const rows=[...document.querySelectorAll('.inventory-item-row[data-index]')];
            const namesOk=rows.length===ids.length && rows.every((row,i)=>row.textContent.includes(setup.t('item.'+ids[i])));
            const hintsOk=rows.length===ids.length && rows.every((row,i)=>row.querySelector('.record-help-tooltip')?.dataset.tooltip===setup.Items.description(ids[i]));
            const clicks=[];const results=[];
            for(let i=0;i<ids.length;i++){
                if(i>0){
                    await new Promise(r=>setTimeout(r,720));
                    setup.GameModal.openInventory();
                    await new Promise(r=>setTimeout(r,720));
                }
                const row=document.querySelector('.inventory-item-row[data-index="'+i+'"]');
                const button=[...(row?.querySelectorAll('button')||[])].find(b=>b.textContent.trim()===setup.t('inventory.equip'));
                clicks.push(!!button);
                button?.click();
                results.push({id:ids[i],equipped:setup.Inventory.equippedInSlot('tool')===ids[i],
                   bonus:Object.fromEntries(keys.map(k=>[k,setup.CharacterCreation.effectiveSkillValue(k)-initial[k]]))});
            }
            const expected={peddlerCompass:{navigation:2},scavengerProbe:{scavenging:2},learningSlate:{learning:2},
                listeningCone:{instinct:2},forgedPasses:{deception:2},escortBadge:{willpower:1,composure:1}};
            const allCorrect=results.every(r=>r.equipped && keys.every(k=>(r.bonus[k]||0)===(expected[r.id][k]||0)));
            const descriptions=ids.every(id=>setup.Items.description(id).length>40);
            setup.GameModal.close({silent:true,force:true});
            return {namesOk,hintsOk,allCorrect,descriptions,clicks,results,version:setup.GAME_VERSION};
        })()`;
        const response=await call('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,returnByValue:true,awaitPromise:true});
        if(response.exceptionDetails)throw new Error('SKILLTOOLS334 CHROMIUM EXCEPTION '+JSON.stringify(response.exceptionDetails));
        const v=response.result?.value||{};
        if(!(v.namesOk&&v.hintsOk&&v.allCorrect&&v.descriptions&&v.clicks?.every(Boolean)&&v.version===options.expectVersion))
            throw new Error('SKILLTOOLS334 INVENTORY UI AND SKILL COVERAGE FAILED '+JSON.stringify(v));
        console.log('SKILLTOOLS334 SIX LIVE ACTIVE TOOLS AND THEIR CAPTIONS PASS '+JSON.stringify(v));
    }

    // v0.3.32: actual inventory button equips a profession-specific tool.
    if (options.focus === "tools332") {
        const expression = `(async () => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.ContextEvents.scheduleCheck=()=>false;
            setup.SaveSystem.commitActiveState=()=>true;
            setup.ActionResults.state().queue=[];
            setup.GameModal.close({silent:true,force:true});
            Engine.play('BastionCentralSquare');
            setup.Economy.setInventory(['pryBar','foldingKnife','smithingHammer']);
            setup.Economy.set('equipment',{});
            setup.GameModal.openInventory();
            const base={agility:setup.CharacterCreation.effectiveSkillValue('agility'),
                stealth:setup.CharacterCreation.effectiveSkillValue('stealth'),
                combat:setup.CharacterCreation.effectiveSkillValue('combat'),
                metalworking:setup.CharacterCreation.effectiveSkillValue('metalworking')};
            const clickItem=index=>{
                const row=document.querySelector('.inventory-item-row[data-index="'+index+'"]');
                const button=[...(row?.querySelectorAll('button')||[])].find(b=>b.textContent.trim()===setup.t('inventory.equip'));
                if(!button)return false; button.click();return true;
            };
            const a=clickItem(0),pry=setup.Inventory.equippedInSlot('tool')==='pryBar'
                && setup.CharacterCreation.effectiveSkillValue('stealth')===base.stealth+1
                && setup.CharacterCreation.effectiveSkillValue('agility')===base.agility+1;
            await new Promise(r=>setTimeout(r,720));
            setup.GameModal.openInventory();
            await new Promise(r=>setTimeout(r,720));
            const b=clickItem(1),knife=setup.Inventory.equippedInSlot('tool')==='foldingKnife'
                && setup.CharacterCreation.effectiveSkillValue('stealth')===base.stealth
                && setup.CharacterCreation.effectiveSkillValue('combat')===base.combat+1;
            await new Promise(r=>setTimeout(r,720));
            setup.GameModal.openInventory();
            await new Promise(r=>setTimeout(r,720));
            const c=clickItem(2),hammer=setup.Inventory.equippedInSlot('tool')==='smithingHammer'
                && setup.CharacterCreation.effectiveSkillValue('combat')===base.combat
                && setup.CharacterCreation.effectiveSkillValue('metalworking')===base.metalworking+2;
            await new Promise(r=>setTimeout(r,720));
            setup.GameModal.openInventory();
            const labels=[...document.querySelectorAll('.inventory-equipment-row')].map(n=>n.textContent);
            return {a,b,c,pry,knife,hammer,slotVisible:labels.some(x=>x.includes(setup.t('inventory.slot.tool'))),
                version:setup.GAME_VERSION, rowDebug:[...document.querySelectorAll('.inventory-item-row[data-index]')].map(r=>({i:r.dataset.index,t:r.textContent.slice(0,100)})), gearDebug:setup.Inventory.equippedInSlot('tool'), eqCount:document.querySelectorAll('.inventory-equipment-row').length};
        })()`;
        const response=await call('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(expression)})`,returnByValue:true,awaitPromise:true});
        if(response.exceptionDetails)throw new Error('TOOLS332 CHROMIUM EXCEPTION '+JSON.stringify(response.exceptionDetails));
        const value=response.result?.value||{};
        if(!(value.a&&value.b&&value.c&&value.pry&&value.knife&&value.hammer&&value.slotVisible&&value.version===options.expectVersion))
            throw new Error('TOOLS332 EQUIP/REPLACE/REAL SKILLS FAILED '+JSON.stringify(value));
        console.log('TOOLS332 3 REAL INVENTORY EQUIP BUTTONS PASS '+JSON.stringify(value));
    }

    // v0.3.26: old consumption notices must never linger at the bottom of
    // Possessions; every new consumption opens a separate modal, even when
    // the text is identical to the previous action.
    if (options.focus === "inventory326") {
        const response = await call("Runtime.evaluate", { expression:
            `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async()=>{
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('bastionStatus','resident');
                setup.WorldState.setClock(12,10,0);
                setup.ContextEvents.ensure().activeEvent=null;
                setup.ContextEvents.ensure().pendingEvent=null;
                setup.ContextEvents.scheduleCheck=()=>false;
                setup.SaveSystem.commitActiveState=()=>true;
                setup.ActionResults.state().queue=[];
                setup.GameModal.close({silent:true,force:true});
                Engine.play('BastionCentralSquare');
                setup.Economy.set('waterFlasks',4);
                setup.Economy.set('foodRations',3);
                setup.Economy.set('rondePortions',3);
                setup.Economy.set('inventoryResult',{key:'inventory.equippedResult',values:{item:'saved item'},tone:'good'});
                setup.Survival.ensure().lastConsumptionResult={key:'survival.consume.water.result',tone:'good'};
                const old=setup.t('survival.consume.water.result');
                const hidden=()=>!document.querySelector('.inventory-consume-result') &&
                    !document.querySelector('.inventory-modal .soupir-modal-content')?.textContent?.includes(old);
                const find=key=>[...document.querySelectorAll('.inventory-consume-actions button')]
                    .find(b=>b.textContent===setup.t(key));
                setup.GameModal.openInventory();
                const staleHidden=hidden();
                const logs=[];
                for(const [kind,key,supply] of [
                    ['water1','survival.consume.water','waterFlasks'],
                    ['water2','survival.consume.water','waterFlasks'],
                    ['food','survival.consume.food','foodRations'],
                    ['ronde','survival.consume.ronde','rondePortions']]) {
                    if(kind!=='water1'){
                        await new Promise(r=>setTimeout(r,710));
                        setup.GameModal.openInventory();
                    }
                    const noOld=hidden();
                    const button=find(key);
                    const before=Number(setup.Economy.supply(supply));
                    button?.click();
                    const after=Number(setup.Economy.supply(supply));
                    const modal=document.querySelector('.action-result-318');
                    const messages=[...(modal?.querySelectorAll('.action-result-318-entry p')||[])].map(n=>n.textContent);
                    const last=setup.Survival.ensure().lastConsumptionResult;
                    const expected=last?.key?setup.t(last.key,last.values||{}):'';
                    logs.push({kind,noOld,hasButton:!!button,before,after,modal:!!modal,
                        messages,expected,queue:setup.ActionResults.state().queue.length});
                    modal?.querySelector('.soupir-modal-close')?.click();
                    if(setup.ActionResults.state().queue.length!==0)throw new Error('Unacknowledged inventory result');
                }
                await new Promise(r=>setTimeout(r,710));
                setup.GameModal.openInventory();
                const reopenedClean=!document.querySelector('.inventory-consume-result');
                return {version:setup.GAME_VERSION,staleHidden,reopenedClean,logs};
            })()`)})`, returnByValue: true, awaitPromise: true });
        if (response.exceptionDetails) throw new Error('INVENTORY326 CHROMIUM EXCEPTION '+JSON.stringify(response.exceptionDetails));
        const v=response.result?.value||{};
        if (!(v.version===options.expectVersion && v.staleHidden && v.reopenedClean
            && v.logs?.length===4 && v.logs.every(x=>x.noOld && x.hasButton && x.after===x.before-1
                && x.modal && x.messages.length===1 && x.messages[0]===x.expected && x.queue===1)))
            throw new Error('INVENTORY326 MODAL/REPEAT/STALENESS FAILED '+JSON.stringify(v));
        console.log('INVENTORY326 STALE NOTICE REMOVED AND FOUR REAL CONSUMPTION MODALS PASS',JSON.stringify(v.logs.map(x=>x.kind)));
    }

    // v0.3.21: district entry prose stays inline; only actions open modals,
    // and market discovery waits for acknowledgement before ambient events.
    if (options.focus === "action319") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", { expression:
                `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue: true, awaitPromise: true });
            if (response.exceptionDetails) throw new Error("Action319 Chromium JS: " + JSON.stringify(response.exceptionDetails));
            return response.result?.value || {};
        };
        // Keep the scripted UI run deterministic: a randomly selected
        // ambient event is not allowed to cover the market button between
        // two successive Chromium steps (the event-order test below injects
        // its own deferred check deliberately).
        await evaluate(`(() => {
            const state=setup.ContextEvents.ensure();
            state.activeEvent=null;state.pendingEvent=null;
            state.deferredActions247=[];state.resolving=false;
            setup.ContextEvents._qaActualSchedule319=setup.ContextEvents.scheduleCheck;
            setup.ContextEvents.scheduleCheck=()=>false;
            return true;
        })()`);
        // v0.3.21: entering a district is *not* an action result.
        const forge = await evaluate(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus','resident');
            setup.WorldState.setClock(19,10,0);
            Engine.play('BastionFirstEntry');
            const holder=document.querySelector('#passages');
            setup.DistrictUI.addButton(holder,'QA 321 Forge',()=>setup.World.travel(8)).click();
            const intro=document.querySelector('.workshops-introduction');
            const expected=setup.Workshops.currentDescription();
            return {passage:State.passage,modal:!!document.querySelector('.action-result-318'),
                intro:!!intro,visible:!!intro && !intro.hidden,
                text:intro?.textContent||'', first:expected[0],second:expected[1],
                queue:setup.ActionResults.state().queue.length};
        })()`);
        if (!(forge.passage==='BastionWorkshopsForge' && forge.intro && forge.visible
            && !forge.modal && forge.text.includes(forge.first) && forge.text.includes(forge.second)
            && forge.queue===0)) throw new Error('ACTION321 FORGE INTRO SHOULD REMAIN INLINE '+JSON.stringify(forge));
        console.log('ACTION321 FORGE DISTRICT DESCRIPTION INLINE PASS');
        const refresh = await evaluate(`(async () => {
            await new Promise(r=>setTimeout(r,730));
            setup.Navigation.refresh('BastionWorkshopsForge');
            return {modal:!!document.querySelector('.action-result-318'),
                visible:!!document.querySelector('.workshops-introduction') &&
                    !document.querySelector('.workshops-introduction').hidden,
                queue:setup.ActionResults.state().queue.length};
        })()`);
        if (!(refresh.visible && !refresh.modal && refresh.queue===0))
            throw new Error('ACTION321 FORGE REFRESH DESCRIPTION '+JSON.stringify(refresh));
        console.log('ACTION321 REFRESH KEEPS DISTRICT DESCRIPTION INLINE PASS');
        const market = await evaluate(`(async () => {
            await new Promise(r=>setTimeout(r,730));
            setup.WorldState.setClock(19,12,0);
            const h=document.querySelector('#passages');
            setup.DistrictUI.addButton(h,'QA 321 Market',()=>setup.World.travel(4)).click();
            const arrive=!!document.querySelector('.action-result-318');
            const intro=document.querySelector('.central-square-introduction');
            const introVisible=!!intro && !intro.hidden;
            const arrives=setup.ActionResults.state().queue.length;
            // Travel just consumed time: wait out the existing anti-double-tap latch
            // before testing a *second* distinct click on the browse button.
            await new Promise(r=>setTimeout(r,730));
            const foundBefore=setup.CentralSquare.knownStalls109().length;
            const browse=[...document.querySelectorAll('.central-square-panel button')]
                .find(b=>b.textContent.trim()===setup.t('central.action.browse'));
            browse?.click();
            const found=setup.CentralSquare.stallDiscovery109().lastFound;
            const expected=setup.t('central.stalls109.found.'+found);
            const entries=[...document.querySelectorAll('.action-result-318-entry p')].map(el=>el.textContent);
            return {arrive,introVisible,arrives,foundBefore,button:!!browse,found,expected,entries,
                inline:!!document.querySelector('.central-stalls-discovery-note, .central-stalls-discovery-complete'),
                queue:setup.ActionResults.state().queue.length};
        })()`);
        if (!(!market.arrive && market.introVisible && market.arrives===0 && market.button && market.found
            && market.foundBefore===0 && market.entries.includes(market.expected) && !market.inline && market.queue===1))
            throw new Error('ACTION321 MARKET INTRO/ACTIVITY SEPARATION '+JSON.stringify(market));
        console.log('ACTION321 MARKET INTRO INLINE AND DISCOVERY MODAL PASS '+JSON.stringify({found:market.found}));
        const gate = await evaluate(`(async()=>{
            const old=setup.ContextEvents.checkNow;
            setup.ContextEvents.checkNow=()=>{setup.ContextEvents._checks319=(setup.ContextEvents._checks319||0)+1;return null;};
            setup.ContextEvents._checks319=0;
            const state=setup.ContextEvents.ensure();
            state.activeEvent=null;state.pendingEvent=null;state.resolving=false;
            state.deferredActions247=[{key:'qa319',source:'time',locationId:4,completed:true,elapsedMinutes:15}];
            setup.ContextEvents.flushDeferred247();
            await new Promise(r=>setTimeout(r,40));
            const before=setup.ContextEvents._checks319;
            document.querySelector('.action-result-318 .soupir-modal-close')?.click();
            await new Promise(r=>setTimeout(r,50));
            const after=setup.ContextEvents._checks319;
            setup.ContextEvents.checkNow=old;
            return {before,after,remaining:setup.ActionResults.state().queue.length};
        })()`);
        if (!(gate.before===0 && gate.after===1 && gate.remaining===0))
            throw new Error('ACTION321 EVENT BEFORE MARKET ACTIVITY RESULT CLOSED '+JSON.stringify(gate));
        console.log('ACTION321 EVENT AFTER ACTIVITY ACKNOWLEDGEMENT PASS');

        const venue = await evaluate(`(async()=>{
            await new Promise(r=>setTimeout(r,720));
            const world=setup.WorldState;
            const state=setup.LowerDistrict.ensure();
            state.knownPlaces.bar=true;
            setup.DistrictUI.addButton(document.querySelector('#passages'),
                'QA 321 Lower bar',()=>{
                    world.setLocationId(10);
                    Engine.play('BastionLowerBar');
                }).click();
            const intro=document.querySelector('.lower-venue-introduction');
            return {passage:State.passage,intro:!!intro,visible:!!intro && !intro.hidden,
                expected:intro?.textContent?.trim(),modal:!!document.querySelector('.action-result-318'),
                queue:setup.ActionResults.state().queue.length};
        })()`);
        if (!(venue.passage==='BastionLowerBar' && venue.intro && venue.visible
            && venue.expected && !venue.modal && venue.queue===0))
            throw new Error('ACTION321 LOWER VENUE DESCRIPTION NOT INLINE '+JSON.stringify(venue));
        console.log('ACTION321 LOWER VENUE DESCRIPTION INLINE PASS');
        const inventory = await evaluate(`(async()=>{
            document.querySelector('.action-result-318 .soupir-modal-close')?.click();
            await new Promise(r=>setTimeout(r,730));
            setup.Economy.set('foodRations',5);
            setup.GameModal.openInventory();
            const button=[...document.querySelectorAll('button')]
                .find(b=>b.textContent.trim()===setup.t('survival.consume.food') && !b.disabled);
            const before=setup.Economy.get('foodRations',0);
            button?.click();
            const after=setup.Economy.get('foodRations',0);
            const actual=setup.PlayerState.get('survivalState',null)?.lastConsumptionResult;
            const result=actual?.key ? setup.t(actual.key,actual.values||{}) : '';
            const modal=document.querySelector('.action-result-318');
            return {button:!!button,before,after,result,modal:!!modal,
                inline:!!document.querySelector('.inventory-consume-result'),
                text:modal?.querySelector('.action-result-318-entry p')?.textContent || '',
                queue:setup.ActionResults.state().queue.length};
        })()`);
        if (!(inventory.button && inventory.after===inventory.before-1 && inventory.result
            && inventory.modal && inventory.text.includes(inventory.result) && inventory.queue===1
            && !inventory.inline))
            throw new Error('ACTION319 INVENTORY RESULT STILL INLINE '+JSON.stringify(inventory));
        console.log('ACTION319 NATIVE INVENTORY RESULT BOX PASS '+JSON.stringify({result:inventory.result}));

        const districts = await evaluate(`(async()=>{
            await new Promise(r=>setTimeout(r,750));
            setup.GameModal.close();
            await new Promise(r=>setTimeout(r,750));
            const old=setup.ContextEvents.scheduleCheck;
            setup.ContextEvents.scheduleCheck=()=>false;
            const oldCommit=setup.SaveSystem.commitActiveState;
            setup.SaveSystem.commitActiveState=()=>true;
            const results=[];
            try {
                for(const id of Object.keys(setup.World.locations).map(Number)) {
                    // These are separate user clicks; respect the existing
                    // 650 ms anti-double-tap guard between location changes.
                    await new Promise(r=>setTimeout(r,710));
                    const def=setup.World.location(id);
                    const host=document.querySelector('#passages');
                    setup.DistrictUI.addButton(host,'QA 321 District '+id,()=>setup.World.travel(id)).click();
                    const screen=document.querySelector('#passages section.district-shell.bastion-location-screen');
                    const intro=screen?.querySelector(':scope > .district-intro.story-text-block, :scope > .story-text-block, .district-panel > .district-intro.story-text-block');
                    const modal=document.querySelector('.action-result-318');
                    const queued=setup.ActionResults.state().queue;
                    const arrivalInQueue=queued.some(entry=>(entry.results||[])
                        .some(item=>String(item.source||'').startsWith('Arrival319')));
                    results.push({id,passage:State.passage,expectedPassage:def.passage,
                        intro:!!intro,visible:!!intro&&!intro.hidden,
                        text:(intro?.textContent||'').trim().slice(0,70),
                        arrivalInQueue,modal:!!modal,queue:queued.length});
                    for(let attempt=0;setup.ActionResults.state().queue.length && attempt<6;attempt++) {
                        setup.GameModal.close();
                        await new Promise(r=>setTimeout(r,760));
                    }
                    if(setup.ActionResults.state().queue.length)
                        throw new Error('action321 uncleared genuine-action queue at district '+id);
                }
            } finally {
                setup.ContextEvents.scheduleCheck=old;
                setup.SaveSystem.commitActiveState=oldCommit;
            }
            return results;
        })()`);
        const failures=districts.filter(d=>d.passage!==d.expectedPassage ||
            (d.intro && (!d.visible || d.arrivalInQueue)));
        if(failures.length) throw new Error('ACTION321 DISTRICT DESCRIPTIONS SHOULD BE INLINE '+JSON.stringify({failures,districts}));
        console.log('ACTION321 ALL 13 DISTRICT DESCRIPTIONS INLINE PASS '+JSON.stringify(districts.map(({id,intro,visible,arrivalInQueue})=>({id,intro,visible,arrivalInQueue}))));

        const learning = await evaluate(`(async () => {
            const state319=setup.ContextEvents.ensure();
            state319.pendingEvent=null;state319.activeEvent=null;
            state319.deferredActions247=[];state319.resolving=false;
            await new Promise(r=>setTimeout(r,760));
            const key='learning.library.result.noAccess';
            const control=setup.DistrictUI.addButton(document.querySelector('#passages'),
                'QA 319 learning',()=>{setup.Learning.setResult(key,{},'bad'); setup.Navigation.refresh(State.passage);});
            control.click();
            const state=setup.Learning.ensure();
            const modal=document.querySelector('.action-result-318');
            const result={key:state.lastResult?.key,hidden:setup.ActionResults.shouldHideInline(state.lastResult),
                modal:!!modal,message:modal?.querySelector('.action-result-318-entry p')?.textContent,
                expected:setup.t(key),queue:setup.ActionResults.state().queue.length};
            setup.ContextEvents.scheduleCheck=setup.ContextEvents._qaOldSchedule319;
            return result;
        })()`);
        if (!(learning.key==='learning.library.result.noAccess' && learning.hidden && learning.modal
            && learning.message===learning.expected && learning.queue===1))
            throw new Error('ACTION319 LEARNING RESULT INLINE '+JSON.stringify(learning));
        console.log('ACTION319 LEARNING RESULT BOX PASS');



    }

    // v0.3.18: actual 01:30 wager and an ambient event gated by acknowledgement.
    if (options.focus === "action318") {
        const evaluate = async js => {
            const response = await call("Runtime.evaluate", { expression:
                `SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
                returnByValue: true, awaitPromise: true });
            if (response.exceptionDetails) throw new Error("Action318 Chromium JS: " + JSON.stringify(response.exceptionDetails));
            return response.result?.value || {};
        };
        const result = await evaluate(`(() => {
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('bastionStatus', 'resident');
            setup.WorldState.setLocationId(13);
            setup.WorldState.setClock(18,1,30);
            setup.Economy.changeTokens(500);
            setup.UpperDistrict.grantInvitation(null,4);
            Engine.play('BastionUpperGamingHouse');
            setup.GameModal.close({ silent: true });
            const before = setup.Economy.tokens();
            const available = setup.UpperDistrict.canStartGamingRound();
            const bet = document.querySelector('.upper-gaming-bets button:not([disabled])');
            const betLabel = bet?.textContent;
            bet?.click();
            const queued = setup.ActionResults.state().queue;
            const actual = setup.UpperDistrict.ensure().gaming.lastResult;
            return { available, bet: !!bet, betLabel, before,
                after:setup.Economy.tokens(), passage:State.passage,
                window:!!document.querySelector('.action-result-318'),
                queue:queued.length, message:document.querySelector('.action-result-318-entry p')?.textContent,
                expected:actual ? setup.t(actual.key,actual.values || {}) : null,
                inline:!!document.querySelector('#passages .district-result.central-result'),
                minute:setup.WorldState.minuteOfDay() };
        })()`);
        if (!(result.available && result.bet && result.window && result.queue===1
            && result.message===result.expected && !result.inline && result.minute===120))
            throw new Error('ACTION318 LAST CASINO WAGER LOST '+JSON.stringify(result));
        console.log('ACTION318 CASINO LAST WAGER BEFORE CLOSE PASS '+JSON.stringify(result));
        const gate = await evaluate(`(async()=>{
            const original = setup.ContextEvents.checkNow;
            setup.ContextEvents._test318Rolls = 0;
            setup.ContextEvents.checkNow = () => { setup.ContextEvents._test318Rolls++; return null; };
            const state=setup.ContextEvents.ensure();
            state.activeEvent=null;state.pendingEvent=null;state.resolving=false;
            state.deferredActions247=[{key:'action318:ordered',source:'time',locationId:13,
                passage:'BastionUpperGamingHouse',completed:true,elapsedMinutes:30}];
            setup.ContextEvents.flushDeferred247();
            await new Promise(r=>setTimeout(r,45));
            const before = setup.ContextEvents._test318Rolls;
            const stillVisible=!!document.querySelector('.action-result-318');
            document.querySelector('.action-result-318 .soupir-modal-close')?.click();
            await new Promise(r=>setTimeout(r,45));
            const after=setup.ContextEvents._test318Rolls;
            const remaining=setup.ActionResults.state().queue.length;
            setup.ContextEvents.checkNow=original;
            return {before,after,stillVisible,remaining,
                closed:!document.querySelector('.action-result-318')};
        })()`);
        if (!(gate.before===0 && gate.after===1 && gate.stillVisible && gate.remaining===0 && gate.closed))
            throw new Error('ACTION318 EVENT OPENED BEFORE RESULT CLOSED '+JSON.stringify(gate));
        console.log('ACTION318 DEFERRED EVENT ON ACKNOWLEDGEMENT PASS '+JSON.stringify(gate));
        const district = await evaluate(`(async() => {
            await new Promise(r=>setTimeout(r,750));
            setup.WorldState.setClock(19,12,0);
            setup.WorldState.setLocationId(13);
            Engine.play('BastionUpperDistrict');
            const button=[...document.querySelectorAll('.upper-district-panel .central-action')]
                .find(b=>b.textContent.includes(setup.t('upper.action.exploreStreets')));
            const before=setup.UpperDistrict.ensure().lastResult;
            button?.click();
            const raw=setup.UpperDistrict.ensure().lastResult;
            return {button:!!button, changed:!!raw && raw!==before,
                popup:!!document.querySelector('.action-result-318'),
                matching:!!raw && document.querySelector('.action-result-318-entry p')?.textContent===setup.t(raw.key,raw.values||{})};
        })()`);
        if (!(district.button && district.changed && district.popup && district.matching))
            throw new Error('ACTION318 DISTRICT RESULT NOT MODAL '+JSON.stringify(district));
        console.log('ACTION318 DISTRICT RESULT MODAL PASS '+JSON.stringify(district));

        const crossDistrict = await evaluate(`(async()=>{
            document.querySelector('.action-result-318 .soupir-modal-close')?.click();
            await new Promise(r=>setTimeout(r,780));
            setup.WorldState.setLocationId(7);
            setup.WorldState.setClock(18,10,0);
            Engine.play('BastionWarehouses');
            const action=document.querySelector('.art123-scavenge button:not([disabled])');
            action?.click();
            const outcome=setup.ArtSites.state().last;
            const expected=outcome?.found ? setup.t('art123.scavenge.found',{
                item:setup.Inventory.itemName(outcome.id)
            }) : setup.t('art123.scavenge.none');
            const entries=[...document.querySelectorAll('.action-result-318-entry p')];
            return { action:!!action, outcome:!!outcome, modal:!!document.querySelector('.action-result-318'),
                actual:entries[0]?.textContent, expected, duplicate:entries.length,
                inline:!!document.querySelector('#passages .art123-scavenge .district-result') };
        })()`);
        if (!(crossDistrict.action && crossDistrict.outcome && crossDistrict.modal
            && crossDistrict.actual===crossDistrict.expected && crossDistrict.duplicate===1 && !crossDistrict.inline))
            throw new Error('ACTION318 ART SALVAGE RESULT LOST '+JSON.stringify(crossDistrict));
        console.log('ACTION318 CROSS-DISTRICT ART SALVAGE PASS '+JSON.stringify(crossDistrict));
        const navigated = await evaluate(`(async()=>{
            const before=setup.ActionResults.state().queue.length;
            Engine.play('BastionExpeditionYard');
            await new Promise(r=>setTimeout(r,80));
            const popup=document.querySelector('.action-result-318');
            const preserved=setup.ActionResults.state().queue.length;
            const remembered=popup?.querySelector('.action-result-318-entry p')?.textContent;
            popup?.querySelector('.soupir-modal-close')?.click();
            return {before, preserved, remembered, passage:State.passage,
                closed:setup.ActionResults.state().queue.length===0};
        })()`);
        if (!(navigated.before===1 && navigated.preserved===1
            && navigated.remembered===crossDistrict.expected && navigated.closed))
            throw new Error('ACTION318 NAVIGATION DISCARDED UNACKNOWLEDGED OUTCOME '+JSON.stringify(navigated));
        console.log('ACTION318 PENDING RESULT SURVIVES NAVIGATION PASS '+JSON.stringify(navigated));
    }

    // v121: true Chromium integration for the beta journal, including the
    // actual SugarCube slot save/load and browser Blob ZIP export.
    if (options.focus === "beta121") {
        const js = `(async () => {
            const B=setup.BetaTelemetry;
            const menu=document.getElementById('menu-item-beta-telemetry');
            const initial=B.ensure().enabled;
            menu?.querySelector('a')?.click();
            const overlay=document.querySelector('.soupir-beta-overlay');
            const checkbox=overlay?.querySelector('.soupir-beta-toggle input');
            const visible=!!menu && !menu.hidden && !!overlay && checkbox?.checked===true;
            B.close();
            B.record('choice',{label:'browser-before-save'});
            const saved=Save.slots.save(0,'beta121');
            B.record('choice',{label:'browser-after-save'});
            const loaded=saved && Save.slots.load(0);
            const actions=B.reconstitute();
            const preserved=actions.some(item=>item.label==='browser-before-save');
            const reverted=!actions.some(item=>item.label==='browser-after-save');
            B.record('choice',{label:'browser-resumed'});
            const resumed=B.reconstitute().some(item=>item.label==='browser-resumed');
            const zip=B.exportZip();
            const bytes=new Uint8Array(await zip.arrayBuffer());
            return { initial, visible, saved, loaded, preserved, reverted, resumed,
                zipSignature:bytes[0]===80&&bytes[1]===75,
                zipSize:zip.size, inSave:!!setup.WorldState.section('betaTelemetry'),
                version:setup.GAME_VERSION };
        })()`;
        const response=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,
            returnByValue:true, awaitPromise:true
        });
        if(response.exceptionDetails)throw new Error('beta121 browser exception: '+response.exceptionDetails.text);
        const r=response.result?.value||{};
        if(!(r.initial&&r.visible&&r.saved&&r.loaded&&r.preserved&&r.reverted&&r.resumed&&r.zipSignature&&r.zipSize>100&&r.inSave&&r.version===options.expectVersion))
            throw new Error('beta121 browser failed: '+JSON.stringify(r));
        console.log('BETA121 REAL CHROMIUM SAVE/LOAD/ZIP PASSED '+JSON.stringify(r));
    }

    // v065: verify the real SugarCube main-menu placement and the global,
    // independent achievements gallery in Chromium. Storage in this isolated
    // browser is mocked, so this does NOT certify native F5 persistence.
    if (["0.2.065", "0.2.066", "0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion)) {
        const achievementCheck = await call("Runtime.evaluate", {
            expression: `(() => {
                const invoke = code => SugarCube.Scripting.evalJavaScript(code);
                const item = document.getElementById('menu-item-achievements');
                const settings = document.getElementById('menu-item-settings');
                const library = document.getElementById('menu-item-library');
                const list = document.getElementById('menu-core');
                const is066 = ${["0.2.066", "0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion)};
                const correctPosition = is066
                    ? Boolean(item && library && settings && list &&
                        item.parentElement === list && library.parentElement === list &&
                        item.nextElementSibling === library && library.nextElementSibling === settings)
                    : Boolean(item && settings && item.nextElementSibling === settings);
                const before = invoke('setup.WorldState.clock()');
                invoke('setup.Achievements.open()');
                const dialog = document.querySelector('.soupir-achievements-overlay[aria-modal="true"]');
                const cards = document.querySelectorAll('.soupir-achievements-card').length;
                const secret = document.querySelectorAll('.soupir-achievements-card.is-secret').length;
                const filters = [...document.querySelectorAll('.soupir-achievements-filter')];
                if (filters[1]) filters[1].click();
                const survivalCards = document.querySelectorAll('.soupir-achievements-card').length;
                invoke('setup.Achievements.noteFlag("myceliumWater")');
                invoke('setup.Achievements.close()');
                invoke('setup.Achievements.open()');
                const allCardsAgain = document.querySelectorAll('.soupir-achievements-card').length;
                const saveKey = invoke('setup.Achievements.STORAGE_KEY');
                const saved = localStorage.getItem(saveKey);
                const progress = saved ? JSON.parse(saved) : null;
                invoke('setup.Achievements.close()');
                const after = invoke('setup.WorldState.clock()');
                return { correctPosition, cards, secret, survivalCards, allCardsAgain,
                    itemParent: item?.parentElement?.id, settingsParent:settings?.parentElement?.id, preceding:settings?.previousElementSibling?.id,
                    dialog: !!dialog, saved: !!progress?.unlocked?.myceliumWater,
                    independent: !!progress && !saveKey.includes('slots'),
                    sameClock: JSON.stringify(before) === JSON.stringify(after) };
            })()`, returnByValue: true
        });
        if (achievementCheck.exceptionDetails) throw new Error("Achievements browser exception: " + achievementCheck.exceptionDetails.text);
        const a = achievementCheck.result?.value || {};
        if (!a.correctPosition || a.cards !== (["0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion) ? 23 : 19) || a.secret !== (["0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion) ? 5 : 3) || a.survivalCards !== 4
            || a.allCardsAgain !== (["0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion) ? 23 : 19) || !a.dialog || !a.saved || !a.independent || !a.sameClock)
            throw new Error("v065 achievements gallery browser verification failed: " + JSON.stringify(a));
        console.log("v065-v069 ACHIEVEMENTS BROWSER PASSED " + JSON.stringify(a));
    }
    if (["0.2.066", "0.2.067", "0.2.068", "0.2.069", "0.2.070", "0.2.071", "0.2.072", "0.2.073", "0.2.074"].includes(options.expectVersion)) {
        const menuCheck = await call("Runtime.evaluate", {
            expression: `(() => {
                const l=document.getElementById('menu-item-library');
                const a=document.getElementById('menu-item-achievements');
                const s=document.getElementById('menu-item-settings');
                const list=document.getElementById('menu-core');
                const read=() => ({ order: [...list.children].map(e=>e.id),
                    correct: a.nextElementSibling===l && l.nextElementSibling===s,
                    unique: document.querySelectorAll('#menu-item-library').length===1 &&
                        document.querySelectorAll('#menu-item-achievements').length===1,
                    framed: l.parentElement===list && a.parentElement===list,
                    libraryBullet: getComputedStyle(l).listStyleType,
                    icons: [a,l].map(e=>({content:getComputedStyle(e.firstElementChild,'::before').content,
                        mask:getComputedStyle(e.firstElementChild,'::before').maskImage,
                        width:getComputedStyle(e.firstElementChild,'::before').width})) });
                const before=read();
                SugarCube.Scripting.evalJavaScript('setup.BookLibrary.mountMenu(); setup.Achievements.mountMenu(); setup.BookLibrary.mountMenu();');
                const after=read();
                l.querySelector('a').click();
                const bookOpens=!!document.querySelector('.soupir-books-overlay');
                SugarCube.Scripting.evalJavaScript('setup.BookLibrary.close()');
                return {before,after,bookOpens};
            })()`, returnByValue: true
        });
        if (menuCheck.exceptionDetails) throw new Error('v066 menu exception: '+menuCheck.exceptionDetails.text);
        const m=menuCheck.result?.value||{};
        for(const state of [m.before,m.after]) {
            if (!state?.correct || !state?.unique || !state?.framed ||
                !state.icons?.every(i=>i.content==='""' && i.mask!=='none' && parseFloat(i.width)>0))
                throw new Error('v066 menu order/icons verification failed: '+JSON.stringify(m));
        }
        if(!m.bookOpens) throw new Error('v066 library link did not open the overlay: '+JSON.stringify(m));
        console.log('v066 SIDEBAR MENU BROWSER PASSED '+JSON.stringify(m));
    }

    if (["0.2.069", "0.2.070"].includes(options.expectVersion) && options.focus === "gallery") {
        const mafiaCheck = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                // The real bar is a SugarCube passage, not an invented test UI.
                setup.WorldState.setClock(20,1,0);
                setup.WorldState.setLocationId(10);
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                Engine.play('BastionLowerBar');
                const U=setup.UnderworldCareer;
                const boss=U.boss();
                const section=document.querySelector('.lower-bar-page-panel .lower-action-group') ||
                    [...document.querySelectorAll('section')].find(s=>s.textContent.includes(setup.t('underworld.bar.heading')));
                const barOpen=U.barOpen(),secret=!U.known();
                const sameBoss=!!boss && setup.HousingRacket.ensure().bossId===boss.id;
                const unknownDescription=setup.World.personName(boss);
                U.discover(boss,'browserBarRumour');
                const name=setup.World.personName(boss);
                // The criminal leadership can be secret even when the NPC's public
                // personal name was already disclosed in another system.
                const nameRevealed=U.known() && name===boss.firstName+' '+boss.lastName;
                const needsInvitation=U.join()===false && U.ensure().invitedDay===21;
                setup.WorldState.setClock(21,1,0);
                const meeting=U.openMeeting();
                const dialog=document.querySelector('.soupir-modal[role="dialog"]');
                const joinButton=[...document.querySelectorAll('button')].find(b=>b.textContent===setup.t('underworld.meeting.join'));
                if(joinButton)joinButton.click();
                const state=U.ensure(), career=setup.Careers.active();
                const member=state.status==='member' && career?.district==='underworld';
                const activeTask=setup.WorldState.tasks().find(t=>t.id===U.TASK_ID);
                setup.GameModal.close({silent:true});
                return {barOpen,hasSection:!!section,secret,sameBoss,name,nameRevealed,needsInvitation,
                    meeting,dialog:!!dialog,joinButton:!!joinButton,member,
                    grade:state.grade,task:activeTask?.status||null};
            })()`)})`,
            returnByValue: true
        });
        if(mafiaCheck.exceptionDetails)throw new Error('v069 underworld Chromium exception: '+mafiaCheck.exceptionDetails.text);
        const x=mafiaCheck.result?.value||{};
        if(!x.barOpen || !x.hasSection || !x.secret || !x.sameBoss || !x.nameRevealed || !x.needsInvitation ||
            !x.meeting || !x.dialog || !x.joinButton || !x.member || x.grade!==0 || x.task!=='active')
            throw new Error('v069 underworld Chromium smoke failed: '+JSON.stringify(x));
        console.log('v069 UNDERWORLD REAL SUGARCUBE BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.expectVersion === "0.2.070" && options.focus === "gallery") {
        // The real district button guards timed clicks for 650 ms after joining.
        await sleep(850);
        const moralCheck = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer, C=setup.UnderworldConsequences;
                if(!C || !U.barOpen()) return {reason:'missing-module-or-bar',module:!!C,bar:U.barOpen()};
                const meeting=U.openMeeting();
                const levy=[...document.querySelectorAll('button')].find(b=>b.textContent===setup.t('underworld.mission.levy'));
                if(levy)levy.click();
                const s=U.ensure(),m=s.mission;
                if(!m)return {reason:'mission-missing',meeting,levy:!!levy,bar:U.barOpen(),status:s.status,grade:s.grade,targetCount:U.targets('levy').length,clock:setup.WorldState.clock(),message:s.lastMessage};
                const person=U.person(m.targetId);
                const provider=setup.ConversationProviders.list().find(p=>p.id==='underworld070');
                const actions=(provider?.actionGroups(person)||[]).flatMap(g=>g.actions||[]).map(a=>a.id);
                if(setup.Economy.tokens()<m.demand) setup.Economy.credit(m.demand+1);
                const before=setup.Economy.tokens();
                const covered=provider?.resolveAction(person,'underworld070:cover');
                const promised=m.outcome==='covered' && setup.Economy.tokens()===before;
                const reported=U.reportMission();
                const paid=before-setup.Economy.tokens();
                return {meeting,levy:!!levy,missionKind:m.kind,realAdult:U.adult(person),
                    actionCover:actions.includes('underworld070:cover'),
                    actionPress:actions.includes('underworld070:press'),
                    promise:!!covered?.text&&promised,reported,paid,demand:m.demand,
                    noDoubleCount:U.reportMission()===false};
            })()`)})`, returnByValue:true
        });
        if(moralCheck.exceptionDetails)throw new Error('v070 criminal dilemma browser exception: '+moralCheck.exceptionDetails.text);
        const c=moralCheck.result?.value||{};
        if(!c.meeting||!c.levy||c.missionKind!=='levy'||!c.realAdult||!c.actionCover||!c.actionPress
            ||!c.promise||!c.reported||c.paid!==c.demand||!c.noDoubleCount)
            throw new Error('v070 criminal dilemma browser failed: '+JSON.stringify(c));
        console.log('v070 CRIMINAL MORAL CHOICES BROWSER PASSED '+JSON.stringify(c));
    }

    if (options.expectVersion === "0.2.071" && options.focus === "gallery") {
        // Exercise an actual SugarCube bar passage, a real member of the
        // network, a genuine meeting button, and the protected person's fate.
        const mafia = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setClock(20,1,0);
                setup.WorldState.setLocationId(10);
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                Engine.play('BastionLowerBar');
                const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
                const first=U.boss(),contact=E.barContact(),woman=E.beloved();
                if(!contact || !woman)return {step:'cast',contact:!!contact,woman:!!woman};
                const wasUnknown=!E.introduced()&&!U.known()&&!E.state().favoriteKnown;
                const previous=setup.InteractionResolution.resolve;
                setup.InteractionResolution.resolve=()=>({success:true});
                try {
                    const introduced=E.askInBar(contact);
                    const gotIntro=E.introduced()&&U.known()&&U.ensure().source.startsWith('barMember:');
                    setup.WorldState.setClock(21,1,0);
                    const meeting=U.openMeeting();
                    const joinButton=[...document.querySelectorAll('button')].find(b=>b.textContent===setup.t('underworld.meeting.join'));
                    if(joinButton)joinButton.click();
                    const s=U.ensure(),joined=s.status==='member';
                    setup.GameModal.close({silent:true});
                    s.grade=2;
                    const gotLevy=U.startMission('escortLevy');
                    if(!gotLevy)return {step:'mission',wasUnknown,gotIntro,meeting,joinButton:!!joinButton,joined,
                        status:s.status,bar:U.barOpen(),mission:s.mission};
                    const demand=s.mission.demand;
                    const insufficient=demand>setup.SocialActions.ensureProfile(woman).wallet;
                    const violence=E.collect(woman,'strike');
                    const exiled=s.status==='exiled'&&E.isHunted()&&E.barBanned();
                    setup.WorldState.setClock(E.state().pursuit.nextVisitDay,1,0);
                    if(setup.Economy.tokens()<12) setup.Economy.credit(20);
                    const old=setup.Economy.tokens();
                    const reprisal=E.resolveRetaliation('pay');
                    const taken=old-setup.Economy.tokens();
                    return {wasUnknown,contactReal:E.isNetworkPerson(contact),gotIntro,
                        introducedText:!!introduced.text,meeting,joinButton:!!joinButton,joined,
                        gotLevy,insufficient,violence:!!violence.text,exiled,reprisal,
                        reprisalDebit:taken,visits:E.state().pursuit.visits,barBanned:E.barBanned()};
                }finally{setup.InteractionResolution.resolve=previous;}
            })()`)})`, returnByValue:true
        });
        if(mafia.exceptionDetails)throw new Error('v071 browser exception: '+mafia.exceptionDetails.text);
        const x=mafia.result?.value||{};
        if(!x.wasUnknown||!x.contactReal||!x.gotIntro||!x.introducedText||!x.meeting||!x.joinButton
            ||!x.joined||!x.gotLevy||!x.insufficient||!x.violence||!x.exiled||!x.reprisal
            ||x.reprisalDebit!==12||x.visits!==1||!x.barBanned)
            throw new Error('v071 bar, intro and vendetta browser failed: '+JSON.stringify(x));
        console.log('v071 UNDERWORLD INTRODUCTION AND VENDETTA BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.expectVersion === "0.2.072" && options.focus === "gallery") {
        // Exercise actual SugarCube bar, real NPC profession discovery,
        // contextual work request, choice and delayed boss audience.
        const recruitment=await call("Runtime.evaluate",{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                setup.WorldState.setClock(20,1,0);
                setup.WorldState.setLocationId(10);
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                Engine.play('BastionLowerBar');
                const U=setup.UnderworldCareer,E=setup.UnderworldEthos,R=setup.UnderworldRecruitment;
                const contact=E.barContact();
                if(!contact) return {error:'no-real-contact'};
                const patrons=R.patrons();
                const renderedPatrons=[...document.querySelectorAll('button')].filter(b=>b.textContent.includes(setup.NPC.displayName(contact)));
                const oldFormer=setup.Careers.playerFormerOccupation;
                const oldTest=R.testType;
                // Other NPC initiatives may preempt ordinary discussion. To
                // isolate the job-knowledge gate, resolve them before approach.
                const oldActive=setup.SocialActions.activeNpcInitiative;
                setup.SocialActions.activeNpcInitiative=()=>null;
                const k=setup.NPC.ensureKnowledge(contact);
                const previousOccupation=k.occupationLevel;
                const prevOccupation= k.occupation;
                setup.Careers.playerFormerOccupation=()=>'';
                R.testType=()=> 'fee';
                try{
                    k.occupationLevel=0;k.occupation=false;
                    contact.state.currentLocation=10;
                    contact.workLocation=-1;
                    const inaccessible=!R.canAsk(contact) && !E.introduced();
                    const ordinaryOpens=setup.GameModal.openConversation(contact.id);
                    const workBefore=[...document.querySelectorAll('.conversation-actions button')].some(b=>b.textContent===setup.t('underworld072.work.ask'));
                    setup.NPC.workDisclosure(contact,true);
                    const occupationKnown=setup.NPC.isOccupationKnown(contact);
                    const nowCanAsk=R.canAsk(contact);
                    setup.GameModal.openConversation(contact.id,{text:'Une fois le metier connu, la discussion peut continuer.'},true);
                    const workButton=[...document.querySelectorAll('.conversation-actions button')].find(b=>b.textContent===setup.t('underworld072.work.ask'));
                    if(!workButton)return {error:'no-work-button',contact:contact.id,patrons:patrons.length,renderedPatrons:renderedPatrons.length,
                        inaccessible,workBefore,occupationKnown,nowCanAsk,
                        buttons:[...document.querySelectorAll('.conversation-actions button')].map(b=>b.textContent).slice(0,25)};
                    await new Promise(resolve=>setTimeout(resolve,500));
                    workButton.click();
                    const stageAfterAsk=R.state().scene?.stage;
                    const reject=[...document.querySelectorAll('.conversation-actions button')].find(b=>b.textContent===setup.t('underworld072.choice.reject'));
                    if(!reject)return {error:'no-reject',stageAfterAsk,buttons:[...document.querySelectorAll('.conversation-actions button')].map(b=>b.textContent).slice(0,25)};
                    const beforeTokens=setup.Economy.tokens();
                    const prev=setup.InteractionResolution.resolve;
                    setup.InteractionResolution.resolve=()=>({success:true});
                    let introText='';
                    try{await new Promise(resolve=>setTimeout(resolve,500));reject.click();introText=R.state().lastOutcome?.outcome||'';}
                    finally{setup.InteractionResolution.resolve=prev;}
                    const introduced=E.introduced(),bossKnown=U.known(),balance=setup.Economy.tokens();
                    setup.GameModal.close({silent:true});
                    const premature=U.openMeeting();
                    setup.WorldState.setClock(U.ensure().invitedDay,1,0);
                    const meeting=U.openMeeting();
                    const bossDialog=document.querySelector('.soupir-modal[role="dialog"]');
                    return {patrons:patrons.length,renderedPatrons:renderedPatrons.length,
                        inaccessible,ordinaryOpens:!!ordinaryOpens,workBefore,occupationKnown,nowCanAsk,workButton:!!workButton,
                        stageAfterAsk,reject:!!reject,introText,introduced,bossKnown,
                        balancePreserved:balance===beforeTokens,premature:!!premature,meeting:!!meeting,bossDialog:!!bossDialog};
                }finally{
                    setup.Careers.playerFormerOccupation=oldFormer;
                    R.testType=oldTest;
                    setup.SocialActions.activeNpcInitiative=oldActive;
                    k.occupationLevel=previousOccupation;k.occupation=prevOccupation;
                }
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(recruitment.exceptionDetails)throw new Error('v072 recruitment browser exception: '+recruitment.exceptionDetails.text);
        const r=recruitment.result?.value||{};
        if(!(r.patrons>=1 && r.renderedPatrons>=1 && r.inaccessible && !r.workBefore && r.occupationKnown && r.nowCanAsk &&
            r.workButton && r.stageAfterAsk==='fee' && r.reject && r.introduced && r.bossKnown && r.balancePreserved &&
            !r.premature && r.meeting && r.bossDialog))
            throw new Error('v072 multi-step recruitment UI failed: '+JSON.stringify(r));
        console.log('v072 MULTI-STEP MAFIA RECRUITMENT BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "venues") {
        const browser074 = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer, S=setup.UnderworldSociety,
                    V=setup.UnderworldVenues;
                setup.WorldState.setClock(19,19,0);
                setup.WorldState.setLocationId(13);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                const boss=U.boss(); S.staff();
                const career=U.ensure();career.status='member';career.grade=4;
                career.metBoss=true;V.state().passActive=true;
                setup.NPC.updateAllLocations();
                Engine.play('BastionUpperDistrict');
                const access=setup.UpperDistrict.hasAccess();
                const home=!![...document.querySelectorAll('button')].find(b=>
                    b.textContent.trim()===setup.t('boss035.enter'));
                const bossHome=Number(boss.state?.currentLocation)===13;
                const deputy=V.deputy();
                const deputyGaming=deputy&&Number(deputy.state?.currentLocation)===13;
                Engine.play('BastionUpperGamingHouse');
                const casino=document.querySelector('.underworld-club-074');
                const buttons=[...(casino?.querySelectorAll('button')||[])];
                const shown=buttons.length>0;
                const before=V.state().club.handled;
                // An incident must use a real adult Upper District patron.
                const incident=V.clubIncident();
                const realTarget=!!(incident&&U.adult(U.person(incident.targetId)));
                if(buttons.length){buttons.find(b=>!b.textContent.includes(setup.t('underworld074.choice.inspect')))?.click();}
                const handled=V.state().club.handled>before;
                return {access,home,bossHome,deputyGaming,shown,realTarget,handled,
                    incident:incident?.kind,buttons:buttons.length,
                    passage:State.passage,publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(browser074.exceptionDetails)throw new Error('v074 venues browser exception: '+browser074.exceptionDetails.text);
        const v=browser074.result?.value||{};
        if(!(v.access&&v.home&&v.bossHome&&v.deputyGaming&&v.shown&&v.realTarget&&v.handled&&v.publicTools))
            throw new Error('v074 venues real Chrome browser check failed: '+JSON.stringify(v));
        console.log('v074 UPPER HOME AND MAFIA CASINO BROWSER PASSED '+JSON.stringify(v));
    }

    if (options.focus === "management") {
        const casino = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    V=setup.UnderworldVenues,G=setup.GamingManagement;
                setup.WorldState.setClock(17,20,0);
                setup.WorldState.setLocationId(13);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                const boss=U.boss(), career=U.ensure();
                career.status='member';career.grade=4;career.metBoss=true;
                V.state().passActive=true;S.state().treasury=150;
                S.state().lastPulseDay=17;G.state().lastDay=17;
                setup.NPC.updateAllLocations();
                Engine.play('BastionUpperGamingHouse');
                const panel=document.querySelector('.underworld-club-management-075');
                const before=G.state().tables.roulette;
                for(const [id,qty] of Object.entries(setup.GamingSupplies.requirements('roulette')))
                    setup.GamingSupplies.state().warehouse[id]=qty;
                Engine.play('BastionUpperGamingHouse');
                const buttons=document.querySelector('.underworld-club-management-075');
                const btn=[...(buttons?.querySelectorAll('button')||[])].find(b=>
                    b.textContent.trim().startsWith(setup.t('underworld075.invest.roulette',{cost:G.investPrice('roulette')})));
                const bossAtClub=G.bossVisiting()&&boss.state?.currentVenue==='gaming';
                const manager=G.manager();
                const amount=S.state().treasury;
                if(btn)btn.click();
                const after=G.state().tables.roulette;
                const roulette=!![...document.querySelectorAll('button')].find(b=>
                    b.textContent.trim()===setup.t('underworld075.rouletteBet',{bet:5}));
                const hire=!![...document.querySelectorAll('button')].find(b=>
                    b.textContent.trim()===setup.t('underworld075.hire'));
                const treasurySpent=S.state().treasury<amount;
                return {manager,shown:!!panel,invest:!!btn,roulette,hire,before,after,
                    bossAtClub,treasurySpent,publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(casino.exceptionDetails)throw new Error('v075 management Chrome exception: '+casino.exceptionDetails.text);
        const m=casino.result?.value||{};
        // The boss lives in his Upper District home. A running casino does
        // not imply he physically visits it on this night.
        if(!(m.manager&&m.shown&&m.invest&&m.roulette&&m.hire&&m.before===0&&m.after===1
            &&m.treasurySpent&&m.publicTools))
            throw new Error('v075 real manager browser check failed: '+JSON.stringify(m));
        console.log('v075 CASINO MANAGEMENT BROWSER PASSED '+JSON.stringify(m));
    }

    if (options.focus === "supplies") {
        const supplies=await call("Runtime.evaluate",{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    V=setup.UnderworldVenues,G=setup.GamingManagement,M=setup.GamingSupplies;
                setup.WorldState.setClock(17,19,0);
                setup.WorldState.setLocationId(13);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                U.boss();S.staff();
                const career=U.ensure();career.status='member';career.grade=4;career.metBoss=true;
                V.state().passActive=true;S.state().treasury=600;
                G.state().lastDay=17;S.state().lastPulseDay=17;
                setup.NPC.updateAllLocations();
                Engine.play('BastionUpperGamingHouse');
                const management=document.querySelector('.underworld-club-improvements-076');
                const absentMaterials=!M.materialsReady('finish')&&!M.materialsReady('roulette');
                const preview=M.materialLabel('finish');
                for(const [id,qty] of Object.entries(M.requirements('finish')))
                    M.state().warehouse[id]=qty;
                Engine.play('BastionUpperGamingHouse');
                const upgrade=[...document.querySelectorAll('.underworld-club-improvements-076 button')]
                    .find(b=>b.textContent.includes(setup.t('underworld076.upgrade.finish',{price:M.upgradePrice('finish'),materials:M.materialLabel('finish')})));
                if(upgrade)upgrade.click();
                await new Promise(resolve=>setTimeout(resolve,950));
                const upgraded=M.state().upgrades.finish===1;
                setup.WorldState.setClock(17,12,0);setup.WorldState.setLocationId(4);
                Engine.play('BastionCentralSquare');
                setup.Housing.openMaterialShop('market');
                const modal=document.querySelector('.underworld-supplier-076');
                const shop=setup.Housing.sourceStock('market');shop.planks=Math.max(shop.planks||0,2);
                setup.Housing.openMaterialShop('market');
                const buy=[...document.querySelectorAll('.underworld-supplier-076 button')]
                    .find(b=>b.textContent.includes(setup.Housing.materialName('planks'))&&!b.disabled);
                const before=shop.planks,carried=M.carryCount();
                const canBefore=M.canBuyDirect('planks','market');
                const role=M.roleAllowed(),place=M.place('market'),open=setup.CentralSquare.marketIsOpen();
                const lockBefore=setup.DistrictUI._timedActionUntil248-Date.now();
                await new Promise(resolve=>setTimeout(resolve,1000));
                if(buy)buy.click();
                await new Promise(resolve=>setTimeout(resolve,950));
                const purchased=M.carryCount()===carried+1&&shop.planks===before-1;
                const afterBuy={canBefore,role,place,open,lockBefore,buyDisabled:buy?.disabled,carrier:M.carryCount(),day:U.day(),
                    loc:setup.WorldState.locationId(),canAfter:M.canBuyDirect('planks','market'),lastLog:M.state().lastLog?.type};
                setup.GameModal.close({silent:true});
                setup.WorldState.setClock(17,19,0);setup.WorldState.setLocationId(13);
                Engine.play('BastionUpperGamingHouse');
                const delivery=[...document.querySelectorAll('.underworld-club-improvements-076 button')]
                    .find(b=>b.textContent===setup.t('underworld076.deliver'));
                const oldStock=M.state().warehouse.planks||0;
                await new Promise(resolve=>setTimeout(resolve,1000));
                if(delivery)delivery.click();
                await new Promise(resolve=>setTimeout(resolve,950));
                const delivered=M.carryCount()===0&&M.state().warehouse.planks===oldStock+1;
                return {management:!!management,absentMaterials,preview:!!preview,upgrade:!!upgrade,upgraded,
                    market:!!modal,buy:!!buy,purchased,afterBuy,delivery:!!delivery,delivered,
                    carried:M.carryCount(),shopLeft:shop.planks,beforeStock:before,afterStock:M.state().warehouse.planks,
                    prestige:M.prestige(),developerTools:setup.DEVELOPER_TOOLS};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(supplies.exceptionDetails)throw new Error('v076 supplies Chrome exception: '+supplies.exceptionDetails.text);
        const x=supplies.result?.value||{};
        if(!(x.management&&x.absentMaterials&&x.preview&&x.upgrade&&x.upgraded&&x.market&&x.buy
            &&x.purchased&&x.delivery&&x.delivered&&x.prestige>0&&x.developerTools===false))
            throw new Error('v076 REAL SUPPLIES BROWSER failed: '+JSON.stringify(x));
        console.log('v076 REAL SUPPLIES BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "life") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    V=setup.UnderworldVenues,G=setup.GamingManagement,
                    Q=setup.GamingSociety;
                setup.WorldState.setClock(18,19,0);
                setup.WorldState.setLocationId(13);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.Economy.setTokens(45);
                U.boss();S.staff();
                const career=U.ensure();career.status='member';career.grade=4;
                career.metBoss=true;V.state().passActive=true;
                S.state().treasury=200;
                G.state().lastDay=18;Q.state().lastNightDay=18;
                S.state().lastPulseDay=18;
                setup.NPC.updateAllLocations();
                Engine.play('BastionUpperGamingHouse');
                const panel=!!document.querySelector('.underworld-gaming-society-077');
                const query=text=>[...document.querySelectorAll('.underworld-gaming-society-077 button')]
                    .find(b=>b.textContent.trim()===text&&!b.disabled);
                const hire=query(setup.t('underworld077.hire',{
                    role:setup.t('underworld077.role.accountant'),cost:8}));
                await new Promise(r=>setTimeout(r,1800));
                if(hire)hire.click();
                await new Promise(r=>setTimeout(r,1800));
                const hired=Q.active('accountant').length===1;
                const before=setup.Economy.tokens();
                const skim=query(setup.t('underworld077.skim',{amount:10}));
                await new Promise(r=>setTimeout(r,1800));
                if(skim)skim.click();
                await new Promise(r=>setTimeout(r,1800));
                const stolen=setup.Economy.tokens()===before+10 && Q.state().skimmed===10;
                const victim=G.patrons()[0];
                Q.state().incident={day:18,expires:20,kind:'brawl',targetId:victim.id};
                Engine.play('BastionUpperGamingHouse');
                const brawl=!!document.querySelector('.underworld-gaming-society-077')?.textContent
                    .includes(setup.t('underworld077.incident.brawl',{name:U.name(victim)}));
                const ignore=query(setup.t('underworld077.incidentAction.ignore'));
                await new Promise(r=>setTimeout(r,1800));
                if(ignore)ignore.click();
                await new Promise(r=>setTimeout(r,1800));
                const hurt=U.person(victim.id)?.state?.injury?.source==='clubBrawl077';
                const afterIgnore={kind:Q.state().lastResult?.kind,action:Q.state().lastResult?.action,inc:Q.state().incident?.kind,injury:U.person(victim.id)?.state?.injury?.source,passage:State.passage,clock:setup.WorldState.clock()};
                const g=G.state(),q=Q.state();
                let raid=false;
                for(let d=19;d<44;d++){
                    setup.WorldState.setClock(d,20,0);
                    g.heat=100;g.councilTension=100;
                    if(Q.raid()){raid=true;break;}
                }
                const closed=Q.closed()&&!setup.UpperDistrict.canStartGamingRound();
                setup.WorldState.setClock(setup.WorldState.currentDay(),23,0);
                setup.NPC.updateAllLocations();
                Engine.play('BastionUpperDistrict');
                const closure=!!document.querySelector('.upper-club-closure-077');
                const review=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent.trim()===setup.t('underworld077.review.apologize')&&!b.disabled);
                await new Promise(r=>setTimeout(r,1800));
                if(review)review.click();
                const answered=Q.state().reviewDue===0;
                const afterReview={due:Q.state().reviewDue,last:Q.state().lastReviewResolution,passage:State.passage,clock:setup.WorldState.clock(),bossHome:V.bossAtHome(),grade:career.grade};
                return {panel,hire:!!hire,hired,skim:!!skim,stolen,brawl,ignore:!!ignore,hurt,
                    raid,closed,closure,review:!!review,answered,afterIgnore,afterReview,version:setup.GAME_VERSION,
                    developerTools:setup.DEVELOPER_TOOLS};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails)throw new Error('v077 life browser exception: '+result.exceptionDetails.text);
        const x=result.result?.value||{};
        if(!(x.panel&&x.hire&&x.hired&&x.skim&&x.stolen&&x.brawl&&x.ignore
            &&x.hurt&&x.raid&&x.closed&&x.closure&&x.review&&x.answered
            &&x.version===options.expectVersion&&x.developerTools===false))
            throw new Error('v077 CLUB LIVING BROWSER failed: '+JSON.stringify(x));
        console.log('v077 LIVING CLUB BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "survival083" || options.focus === "gaming085" || options.focus === "gaming086" || options.focus === "gaming039" || options.focus === "civic088" || options.focus === "map088") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const S=setup.Survival, H=setup.Housing;
                setup.WorldState.setClock(3,9,0);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                const home=H.ensure();home.assigned=true;home.type='shared';home.locationId=10;
                setup.WorldState.setHousingStatus('shared');
                setup.PlayerState.set('fatigue',100);
                setup.PlayerState.set('thirst',5);
                setup.PlayerState.set('hunger',5);
                const survival=S.ensure();survival.pendingCollapse='fatigue';survival.collapseScheduled=true;
                const before=setup.WorldState.absoluteMinute();
                H.rest(2);
                const after=setup.WorldState.absoluteMinute();
                const fatigue=setup.PlayerState.fatigue();
                const collapse=survival.pendingCollapse;
                const debt=S.chargeRescueDebt(1);
                const deadline=debt.deadlineMinute-after;
                survival.rescuesUsed=1;
                Engine.play('BastionSurvivalRecovery');
                const screen=document.querySelector('.survival-recovery-screen');
                const copy=screen?.textContent||'';
                return {napMinutes:after-before,fatigue,collapse,deadline,
                    warningVisible:!!screen,warning72:copy.includes('72'),
                    debt10:copy.includes('10'),charge:debt.lastCharge,version:setup.GAME_VERSION,
                    publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true, awaitPromise:true
        });
        if (result.exceptionDetails) throw new Error('v083 rest/debt Chromium exception: '+result.exceptionDetails.text);
        const x=result.result?.value||{};
        if (!(x.napMinutes===120 && x.fatigue<100 && x.collapse===null
            && x.deadline===4320 && x.warningVisible && x.warning72 && x.debt10 && x.charge===10
            && x.version===options.expectVersion && x.publicTools))
            throw new Error('v083 SLEEP + MEDICAL DEBT BROWSER failed: '+JSON.stringify(x));
        console.log('v083 SLEEP + MEDICAL DEBT BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "pitops") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                const M=setup.UnderworldPitManagement,I=setup.UnderworldInsectPit,
                    U=setup.UnderworldCareer,S=setup.UnderworldSociety,W=setup.InsectWorks;
                setup.WorldState.setClock(5,19,0);
                setup.WorldState.setLocationId(5);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.Economy.setTokens(80);
                U.boss();S.staff();S.state().treasury=200;
                const career=U.ensure();career.status='member';career.grade=2;
                const st=M.state();st.assigned=true;
                const w=W.ensure();w.pit.discovered=true;w.pit.entranceInspected=true;
                if(setup.SerialKiller){
                    setup.SerialKiller.isVenueClosed=()=>false;
                    setup.SerialKiller.openInsectArenaDirect=()=>false;
                }
                setup.NPC.updateAllLocations();
                Engine.play('BastionInsectFightPit');
                await new Promise(r=>setTimeout(r,400));
                const panel=!!document.querySelector('.insect-pit-operations079');
                const findPit=key=>[...document.querySelectorAll('.insect-pit-operations079 button')]
                    .find(b=>b.textContent.trim()===setup.t('insect079.'+key)&&!b.disabled);
                const staff=findPit('hire.caretaker');
                await new Promise(r=>setTimeout(r,1150));
                if(staff)staff.click();
                await new Promise(r=>setTimeout(r,1900));
                const hired=!!M.active('caretaker');
                const policyButton=findPit('select.spectacle');
                if(policyButton)policyButton.click();
                await new Promise(r=>setTimeout(r,1900));
                const policy=M.state().policy==='spectacle';
                const afterPolicy={can:M.canSupervise(),present:I.present(),passage:State.passage,clock:setup.WorldState.clock(),last:M.state().lastPolicyDay,chosen:M.state().policy};
                const treasuryBefore=S.state().treasury;
                setup.WorldState.setClock(5,10,0);
                setup.WorldState.setLocationId(4);
                setup.Housing.sourceStock('market').planks=4;
                Engine.play('BastionCentralSquare');
                await new Promise(r=>setTimeout(r,400));
                const shop=!!document.querySelector('.insect-pit-shop079');
                const buy=[...document.querySelectorAll('.insect-pit-shop079 button')]
                    .find(b=>b.textContent.trim()===setup.t('insect079.buy')&&!b.disabled);
                const stockBefore=setup.Housing.sourceStock('market').planks;
                const cashBeforeBuy=S.state().treasury,plankPrice=setup.Housing.materialPrice('planks','market');
                await new Promise(r=>setTimeout(r,1150));
                if(buy)buy.click();
                await new Promise(r=>setTimeout(r,1150));
                const purchased=(M.state().carried.planks||0)>0&&setup.Housing.sourceStock('market').planks===stockBefore-1;
                const paidMaterials=S.state().treasury===cashBeforeBuy-plankPrice;
                setup.WorldState.setClock(9,19,0);
                setup.WorldState.setLocationId(5);
                setup.NPC.updateAllLocations();
                Engine.play('BastionInsectFightPit');
                await new Promise(r=>setTimeout(r,400));
                const deliver=findPit('deliver');
                await new Promise(r=>setTimeout(r,1150));
                if(deliver)deliver.click();
                await new Promise(r=>setTimeout(r,1000));
                const deposited=M.state().warehouse.planks>=1&&M.capacity()===0;
                const afterDelivery={can:M.canSupervise(),present:I.present(),open:W.pitOpen(),closed:M.closed(),session:I.session(),passage:State.passage,clock:setup.WorldState.clock(),carried:M.capacity()};
                return {panel,staff:!!staff,hired,policyButton:!!policyButton,policy,
                    shop,buy:!!buy,purchased,deliver:!!deliver,deposited,afterPolicy,afterDelivery,
                    noTreasuryMint:paidMaterials,
                    version:setup.GAME_VERSION,publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails)throw new Error('v079 pit management browser exception: '+result.exceptionDetails.text);
        const x=result.result?.value||{};
        if(!(x.panel&&x.staff&&x.hired&&x.policyButton&&x.policy&&x.shop&&x.buy&&x.purchased
            &&x.deliver&&x.deposited&&x.noTreasuryMint&&x.version===options.expectVersion&&x.publicTools))
            throw new Error('v079 PIT MANAGEMENT BROWSER failed: '+JSON.stringify(x));
        console.log('v079 PIT MANAGEMENT BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "pit") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                const I=setup.UnderworldInsectPit,U=setup.UnderworldCareer,
                    S=setup.UnderworldSociety,W=setup.InsectWorks;
                setup.WorldState.setClock(5,19,0);
                setup.WorldState.setLocationId(5);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.Economy.setTokens(80);
                U.boss();S.staff();
                const w=W.ensure();w.pit.discovered=true;w.pit.entranceInspected=true;
                // Focus the bookmaker path while the independent serial-killer
                // closure is absent; separate scenario tests cover that story.
                if(setup.SerialKiller){
                    setup.SerialKiller.isVenueClosed=()=>false;
                    setup.SerialKiller.openInsectArenaDirect=()=>false;
                }
                setup.NPC.updateAllLocations();
                const steward=I.manager();
                const proper=!!steward && steward.id!==U.boss()?.id
                    &&steward.id!==S.state().deputyId &&I.present();
                Engine.play('BastionInsectFightPit');
                await new Promise(r=>setTimeout(r,350));
                const panel=!!document.querySelector('.insect-pit-mafia-management');
                const secret=document.querySelector('.insect-pit-mafia-management')?.textContent
                    .includes(setup.t('insect078.unknown'));
                const bet=document.querySelector('.insect-betting-grid button:not([disabled])');
                await new Promise(r=>setTimeout(r,1050));
                if(bet)bet.click();
                await new Promise(r=>setTimeout(r,1050));
                const boutDone=W.ensure().pit.bouts===1;
                const stakeRecorded=I.state().grossStakes>0;
                const once=I.state().games===1;
                const original=setup.GAME_VERSION;
                return {proper,panel,secret,bet:!!bet,boutDone,stakeRecorded,once,
                    version:original,tools:setup.DEVELOPER_TOOLS,day:setup.WorldState.currentDay(),
                    minute:setup.WorldState.minuteOfDay(),session:W.pitSessionDay(),
                    text:document.querySelector('.insect-pit-panel')?.textContent.slice(0,440),
                    serial:!!(setup.SerialKiller && setup.SerialKiller.isVenueClosed('insectPit'))};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails) throw new Error('v078 pit browser exception: '+result.exceptionDetails.text);
        const v=result.result?.value||{};
        if(!(v.proper&&v.panel&&v.secret&&v.bet&&v.boutDone&&v.stakeRecorded&&v.once
            &&v.version===options.expectVersion&&v.tools===false))
            throw new Error('v078 PIT BROWSER failed: '+JSON.stringify(v));
        console.log('v078 INSECT PIT BROWSER PASSED '+JSON.stringify(v));
    }


    if (options.focus === "gaming039") {
        const evaluated=await call("Runtime.evaluate",{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setClock(6,20,0);
                setup.WorldState.setLocationId(13);
                setup.Economy.setTokens(200);
                const state=setup.GamingManagement.state();
                state.open.bones=1;
                state.open.cards=1;
                const U=setup.UpperDistrict;
                const host=document.createElement('div');host.id='casino-v039-smoke';
                document.body.appendChild(host);
                U.renderGamingPanel(host);
                const sections=[...host.querySelectorAll('.central-action-group')];
                const headings=sections.map(s=>s.querySelector('h2')?.textContent).filter(Boolean);
                const feelings=[...host.querySelectorAll('.upper-gaming-feeling')];
                const stakes=[...host.querySelectorAll('.upper-gaming-bets')];
                const isBelow = () => feelings.length===2 && stakes.length===2
                    && feelings.every((f,i) => stakes[i].getBoundingClientRect().top >= f.getBoundingClientRect().bottom - 1)
                    && stakes.every(row => row.querySelectorAll('button').length >= 3);
                const betRowsBelowFeeling = isBelow();
                host.style.width='390px';
                const betRowsBelowFeelingNarrow=isBelow();
                host.style.width='';
                const odds=host.querySelectorAll('details.upper-gaming-odds,details.upper-gaming-table-127').length;
                const anyPercent=host.textContent.includes('Average long-run cost') || host.textContent.includes('coût moyen');
                const passages={};
                for(const pass of ['BastionUpperGamingHouse','BastionBossResidence']){
                    Engine.play(pass);
                    passages[pass]=setup.SceneAudio.musicForScene();
                }
                const background=setup.SceneBackgrounds.venues.BastionUpperGamingHouse;
                return {headings,feelings:feelings.length,betRowsBelowFeeling,betRowsBelowFeelingNarrow,odds,anyPercent,passages,background,
                    version:setup.GAME_VERSION,debug:setup.DEVELOPER_TOOLS};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(evaluated.exceptionDetails) throw new Error('v039 casino browser exception: '+JSON.stringify(evaluated.exceptionDetails));
        const x=evaluated.result?.value||{};
        if(!(x.headings.length>=2&&x.feelings===2&&x.betRowsBelowFeeling&&x.betRowsBelowFeelingNarrow&&x.odds===0&&!x.anyPercent
            &&x.passages.BastionUpperGamingHouse==='gramophoneNights'
            &&x.passages.BastionBossResidence==='gramophoneJazz'
            &&(x.background==='assets/backgrounds/copper-ledger-gambling-hall.webp'||x.background.startsWith('data:image/'))
            &&x.version===options.expectVersion&&x.debug===false))
            throw new Error('v039 CASINO browser failed: '+JSON.stringify(x));
        console.log('v039 CASINO BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "gaming085") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setClock(5,20,0);
                setup.WorldState.setLocationId(13);
                setup.Economy.setTokens(100);
                const M=setup.GamingManagement;
                if(M){const st=M.state();st.open.bones=1;st.open.cards=1;}
                const host=document.createElement('div');host.className='v085-qa-host';
                document.body.appendChild(host);
                setup.UpperDistrict.renderGamingPanel(host);
                const feelings=[...host.querySelectorAll('.upper-gaming-feeling')];
                const details=host.querySelectorAll('details.upper-gaming-odds,details.upper-gaming-table-127');
                const original=setup.getLanguage();
                setup.setLanguage('Français');
                const french=document.createElement('div');french.className='v085-qa-fr';
                document.body.appendChild(french);
                setup.UpperDistrict.renderGamingPanel(french);
                const localized=[...french.querySelectorAll('.upper-gaming-feeling')]
                    .every(el=>el.textContent.includes('Votre pressentiment'));
                setup.setLanguage('English');
                return {count:feelings.length, details:details.length, localized,
                    frenchCount:french.querySelectorAll('.upper-gaming-feeling').length,
                    stakeButtons:host.querySelectorAll('button').length,
                    publicTools:setup.DEVELOPER_TOOLS===false,version:setup.GAME_VERSION};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails) throw new Error('v085 gaming hunch browser exception: '+result.exceptionDetails.text);
        const x=result.result?.value||{};
        if(!(x.count===2&&x.details===0&&x.localized&&x.frenchCount===2
            &&x.stakeButtons>=6&&x.publicTools&&x.version===options.expectVersion))
            throw new Error('v085 GAMING HUNCH BROWSER failed: '+JSON.stringify(x));
        console.log('v085 GAMING HUNCH BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "gaming086") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setClock(5,20,0);
                setup.WorldState.setLocationId(13);
                setup.Economy.setTokens(300);
                setup.UpperDistrict.grantTemporaryAccess('work',300);
                const L=setup.GamingLuck, U=setup.UpperDistrict, G=setup.GamingManagement;
                setup.CharacterCreation.ensureCharacter().traits=['lucky'];
                G.state().policy='cautious';
                const optimistic=U.gamingRisk('ashBones',5).averageNet;
                const baseline=(()=>{const c=setup.CharacterCreation.ensureCharacter();c.traits=[];
                    const b=U.gamingRisk('ashBones',5).averageNet;c.traits=['lucky'];return b;})();
                const informed=U.gamingFeeling('ashBones',5)?.reliable===true;
                const host=document.createElement('div');host.className='gaming086-browser';document.body.appendChild(host);
                U.renderGamingPanel(host);
                const hasFeeling=host.querySelectorAll('.upper-gaming-feeling').length>=1;
                const removedNumbers=host.querySelectorAll('details.upper-gaming-odds').length===0;
                const button=[...host.querySelectorAll('button')].find(b=>b.textContent.trim()===setup.t('upper.gaming.bet',{bet:5}) && !b.disabled);
                const money=setup.Economy.tokens();
                const originalRoll=setup.RNG.int;
                setup.RNG.int=(a,b,stream)=>stream==='upper-gaming'?100:originalRoll(a,b,stream);
                try{button?.click();}finally{setup.RNG.int=originalRoll;}
                const paid=setup.Economy.tokens()===money-5;
                G.state().policy='aggressive';
                const strict=U.gamingRisk('ashBones',5).averageNet;
                const pit={left:{rating:8},right:{rating:8},leftOdds:1.8,rightOdds:1.8,riggedSide:null};
                const bonus=L.pitRescueChance(pit,'left',5,0);
                return {informed,optimistic,baseline,strict,paid,bonus,hasButton:!!button,
                    hasFeeling,removedNumbers,version:setup.GAME_VERSION,debug:setup.DEVELOPER_TOOLS};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails) throw new Error('v086 lucky gambling browser exception: '+result.exceptionDetails.text);
        const r=result.result?.value||{};
        if(!(r.informed&&r.hasFeeling&&r.removedNumbers&&r.optimistic<0&&r.optimistic>r.baseline&&r.strict<=r.optimistic
            &&r.paid&&r.hasButton&&r.bonus>0&&r.version===options.expectVersion&&r.debug===false))
            throw new Error('v086 LUCKY BROWSER check failed: '+JSON.stringify(r));
        console.log('v086 LUCKY CASINO AND PIT BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "profession092") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                setup.WorldState.setLocationId(10);
                const worker=E.beloved();
                if(!worker)return {worker:false};
                const before=JSON.stringify(worker.knowledge || {});
                const previous=setup.Careers.playerFormerOccupation;
                const present=setup.World.presentPeople;
                try {
                    setup.Careers.playerFormerOccupation=()=> 'escort';
                    setup.World.presentPeople=()=>[worker];
                    setup.GameModal.openPeople();
                    const icon=document.querySelector('.people-modal .person-card .former-occupation-mark092');
                    const title=icon?.title || '';
                    const found=icon?.textContent === '\u{1F48B}' && !!title;
                    const noMutation=JSON.stringify(worker.knowledge || {})===before;
                    setup.GameModal.close({silent:true});
                    const criminal=U.peekBoss();
                    const dealer=criminal ? {...criminal,occupation:'dealer'} : null;
                    setup.Careers.playerFormerOccupation=()=> 'dealer';
                    const syringe=dealer && setup.GameModal.formerOccupationMark092(dealer)?.symbol==='\u{1F489}';
                    setup.Careers.playerFormerOccupation=()=> 'fence';
                    const parcel=dealer && setup.GameModal.formerOccupationMark092({...dealer,occupation:'fence'})?.symbol==='\u{1F4E6}';
                    return {worker:true,found,title,noMutation,syringe,parcel,version:setup.GAME_VERSION,debug:setup.DEVELOPER_TOOLS};
                } finally {
                    setup.Careers.playerFormerOccupation=previous;
                    setup.World.presentPeople=present;
                    setup.GameModal.close({silent:true});
                }
            })()`)})`, returnByValue:true, awaitPromise:true
        });
        if(result.exceptionDetails)throw new Error('v092 profession browser JS exception: '+result.exceptionDetails.text);
        const r=result.result?.value||{};
        if(!(r.worker&&r.found&&r.noMutation&&r.syringe&&r.parcel&&r.version===options.expectVersion&&r.debug===false))
            throw new Error('v092 PROFESSION BADGES BROWSER failed: '+JSON.stringify(r));
        console.log('v092 PROFESSION BADGES BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "civic088") {
        const civicResult = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                setup.WorldState.setClock(3,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const V=setup.CouncilCivic, C=setup.CouncilHouse;
                const politics=C.ensurePolitics();
                const before=politics.councilIds.slice();
                const buttons=()=>[...document.querySelectorAll('button')];
                const charter=buttons().find(b=>b.textContent.trim()===setup.t('council.civic.charter.open'));
                charter?.click();
                const charterText=document.body.textContent||'';
                const charterSeen=charterText.includes(setup.t('council.civic.charter.2'));
                setup.GameModal.close({silent:true});
                await new Promise(resolve => setTimeout(resolve, 850));
                const civic=buttons().find(b=>b.textContent.trim()===setup.t('council.civic.open'));
                civic?.click();
                const enroll=buttons().find(b=>b.textContent.trim()===setup.t('council.civic.begin'));
                enroll?.click();
                const joined=V.state().joinedDay===3;
                const same=JSON.stringify(politics.councilIds)===JSON.stringify(before);
                const founders=politics.founderIds.length;
                const allHonest=C.councilMembers().filter(p=>Number(p.personality?.honesty)>=70).length;
                return {charter:!!charter,civic:!!civic,seen:charterSeen,enroll:!!enroll,joined,same,founders,allHonest, canStart:V.canStart(), where:setup.WorldState.locationId(), inHall:V.inHall(), inHours:V.inHours(),  passage:State.passage,
                    version:setup.GAME_VERSION,debug:setup.DEVELOPER_TOOLS};
            })()`)})`, returnByValue:true, awaitPromise:true
        });
        if(civicResult.exceptionDetails) throw new Error('v088 civic browser JS exception: '+civicResult.exceptionDetails.text);
        const r=civicResult.result?.value||{};
        if(!(r.charter&&r.civic&&r.seen&&r.enroll&&r.joined&&r.same&&r.founders>=1
            &&r.allHonest>=4&&r.version===options.expectVersion&&r.debug===false))
            throw new Error('v088 CIVIC BROWSER failed: '+JSON.stringify(r));
        console.log('v088 IN-GAME CHARTER AND CIVIC JOIN BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "politics096") {
        const result = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(25, 11, 0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete', true);
                setup.WorldState.set('infirmaryStage', 'finished');
                setup.WorldState.set('bastionStatus', 'resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse,V=setup.CouncilCivic;
                const p=C.ensurePolitics();
                V.openBoard();
                const joinButton=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===setup.t('council.civic.begin'));
                joinButton?.click();
                const civic=V.state().joinedDay>0 && document.body.textContent.includes(setup.t('council.affairs093.title'));
                const before=p.councilIds.length;
                p.councilIds.pop();
                p.playerCouncilSeat={sinceDay:25,via:'cooptation',vacancyId:'browser-v096'};
                setup.GameModal.close({silent:true});
                C.openPoliticsBoard();
                await new Promise(resolve=>setTimeout(resolve,850));
                const title=document.body.textContent.includes(setup.t('council.mandate095.title'));
                const leadership=document.body.textContent.includes(setup.t('council.leadership096.title'));
                const ballot=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===setup.t('council.mandate095.vote.yes'));
                const canVote=setup.CouncilMandate.canVote();
                const passage=State.passage;
                const clock={day:setup.WorldState.currentDay(),hour:setup.WorldState.currentHour?.(),locationId:setup.WorldState.locationId()};
                ballot?.click();
                const after=C.ensurePolitics();
                return {before,civic,title,leadership,ballot:!!ballot,canVote,passage,clock,afterVote:after.proposal.playerVote,voted:after.proposal.playerVote==='yes',
                    seats:after.councilIds.length+(after.playerCouncilSeat?1:0),
                    version:setup.GAME_VERSION,debug:setup.DEVELOPER_TOOLS};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result.exceptionDetails)throw new Error('v096 politics Chromium exception: '+result.exceptionDetails.text);
        const r=result.result?.value||{};
        if(!(r.before===7&&r.civic&&r.title&&r.leadership&&r.ballot&&r.voted&&r.seats===7
            &&r.version===options.expectVersion&&r.debug===false))
            throw new Error('v096 COUNCIL GAMEPLAY BROWSER check failed: '+JSON.stringify(r));
        console.log('v096 CIVIC, SEAT, DEBATE, BALLOT AND CHAIR BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "politics098") {
        const council098 = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(25,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse,A=setup.CouncilAutonomy;
                const p=C.ensurePolitics(),pr=p.proposal;
                const before=p.councilIds.length;
                const sponsor=p.councilIds.includes(pr.sponsorId098);
                C.openPoliticsBoard();
                const board=[...document.querySelectorAll('details')].find(x=>
                    x.querySelector('summary')?.textContent===setup.t('council.autonomy098.title'));
                const shown=!!board&&board.textContent.includes(setup.t('council.politics.axis.'+pr.axis));
                const oldVoters=p.councilIds.slice();
                C.resolvePoliticalVote(p);
                const voted=pr.votes.length===before&&pr.status==='resolved';
                const pairCount=Object.keys(A.state(p).ties).length;
                // A vacant seat is a test fixture, not a fictitious eighth vote.
                p.councilIds.pop();
                setup.CouncilSuccession.reconcile(p);
                const vacancy=p.vacancy094;
                const petition=A.canvass(p);
                const declaration=vacancy?.canvass098?.[0];
                const actual=declaration&&vacancy.candidateIds.includes(declaration.candidateId)
                    &&p.councilIds.includes(declaration.recipientId);
                return {version:setup.GAME_VERSION,sponsor,shown,voted,pairCount,
                    before,after:p.councilIds.length,oldVoters:oldVoters.length,
                    petition,actual,phantom:!!p.playerCouncilSeat,publicBundle:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(council098.exceptionDetails)throw new Error('v098 browser exception: '+council098.exceptionDetails.text);
        const v=council098.result?.value||{};
        if(!(v.version===options.expectVersion&&v.sponsor&&v.shown&&v.voted&&v.pairCount===21
            &&v.before===7&&v.after===6&&v.petition&&v.actual&&!v.phantom&&v.publicBundle))
            throw new Error('v098 public council initiatives and NPC campaign browser failed: '+JSON.stringify(v));
        console.log('v098 AUTONOMOUS COUNCIL AND PUBLIC UI BROWSER PASSED '+JSON.stringify(v));
    }

    if (options.focus === "politics099") {
        const political = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(25,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse,A=setup.CouncilPolitics;
                const p=C.ensurePolitics();
                const member=setup.NPC.personById(p.councilIds[0]);
                member.state.currentLocation=11;
                C.openPoliticsBoard();
                const before=document.querySelector('.soupir-modal');
                const panel=Array.from(document.querySelectorAll('details')).find(d=>
                    d.querySelector('summary')?.textContent===setup.t('council.politics099.title'));
                const button=panel&&Array.from(panel.querySelectorAll('button')).find(b=>
                    b.textContent===setup.t('council.politics099.ask',{name:setup.NPC.revealPublicName(member)}));
                const panelFound=!!panel;
                const buttonFound=!!button;
                if(button)button.click();
                const dialogue=A.state(p).dialogues.at(-1);
                const dialogueVisible=!!dialogue&&!!document.querySelector('.soupir-modal')?.textContent.includes(
                    setup.NPC.revealPublicName(member));
                setup.GameModal.close({silent:true});
                const expelled=setup.NPC.personById(p.councilIds.at(-1));
                expelled.alive=false;
                C.ensurePolitics();
                const vacancy=p.vacancy094;
                if(!vacancy?.candidateIds?.length)return {panelFound,buttonFound,dialogueVisible,failed:'vacancy'};
                const candidate=setup.NPC.personById(vacancy.candidateIds[0]);
                const originalVenue=candidate.state.currentLocation;
                candidate.state.currentLocation=4;
                vacancy.candidateIds=[candidate.id];
                const listeners=setup.NPC.ensurePopulation().filter(x=>C.isCouncilEligible(x)
                    &&!p.councilIds.includes(x.id)&&x.id!==candidate.id).slice(0,2);
                listeners.forEach(x=>x.state.currentLocation=4);
                const meeting=A.tryMeeting(p),publicPlace=vacancy.meetings099?.at(-1)?.venueId;
                const unmoved=candidate.state.currentLocation===4&&listeners.every(x=>x.state.currentLocation===4);
                const members=p.councilIds.slice();
                const pact={memberIds:members.slice(0,2).sort(),axis:'resources',sinceDay:20,untilDay:60};
                setup.CouncilAutonomy.state(p).pacts=[pact];
                const broken=A.onVote(p,{id:'browser099-ballots',axis:'resources',status:'resolved',
                    votes:[{personId:pact.memberIds[0],yes:true},{personId:pact.memberIds[1],yes:false}]});
                C.openPoliticsBoard();
                const records=document.querySelector('.soupir-modal')?.textContent||'';
                const reportsBreak=records.includes(setup.t('council.politics099.title'))
                    &&records.includes(setup.t('council.politics.axis.resources'));
                return {version:setup.GAME_VERSION,panelFound,buttonFound,dialogueVisible,
                    duration:dialogue?.kind,meeting,publicPlace,unmoved,broken,reportsBreak,
                    seats:p.councilIds.length,expelled:!expelled.alive,
                    secret:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(political.exceptionDetails) throw new Error('v099 browser exception: '+political.exceptionDetails.text);
        const r=political.result?.value||{};
        if(!(r.version===options.expectVersion&&r.panelFound&&r.buttonFound
            &&r.dialogueVisible&&r.duration==='councillor'&&r.meeting&&r.publicPlace===4
            &&r.unmoved&&r.broken&&r.reportsBreak&&r.seats===6&&r.expelled&&r.secret))
            throw new Error('v099 REAL SUGARCUBE POLITICAL CONVERSATIONS FAILED: '+JSON.stringify(r));
        console.log('v099 POLITICAL DIALOGUE, REAL CROWD AND BROKEN PACT BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "politics100") {
        const result100 = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(50,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse,A=setup.CouncilConcordance;
                const p=C.ensurePolitics(),ids=p.councilIds.slice();
                A.ensureFounders(p);A.ensureLinks(p);
                const boss=setup.UnderworldCareer.peekBoss();
                const founders=p.founderIds.length;
                C.openPoliticsBoard();
                const board=[...document.querySelectorAll('details')].find(d=>
                    d.querySelector('summary')?.textContent===setup.t('council.concord100.title'));
                const stories=board&&p.founderIds.every(id=>board.textContent.includes(
                    setup.NPC.revealPublicName(setup.NPC.personById(id))));
                const publicText=document.querySelector('.soupir-modal')?.textContent||'';
                // Seeing the Council must not discover the clandestine chief.
                const invisible=!setup.UnderworldCareer.ensure().bossKnown;
                const member=setup.NPC.personById(ids[0]);
                const original=setup.CouncilSuccession.playerScore(member,p);
                const receiver=setup.NPC.ensurePopulation().find(x=>C.isCouncilEligible(x)
                    &&!p.councilIds.includes(x.id));
                p.civic={joinedDay:1,actions:[{day:47,kind:'food',personId:receiver.id}]};
                const same=setup.CouncilSuccession.playerScore(member,p)===original;
                boss.personality={...boss.personality,ambition:95};
                A.state(p).consultations.push({bossId:boss.id,outcome:'delivery',
                    transfer:{count:1,giverId:boss.id,receiverId:receiver.id}});
                const eligible=A.bossWillStand(p,boss);
                // The normal vacancy is still deliberated by six real people.
                const dead=setup.NPC.personById(ids[6]);dead.alive=false;
                C.ensurePolitics();
                const nominated=p.vacancy094?.candidateIds?.includes(boss.id);
                return {version:setup.GAME_VERSION,founders,stories:!!stories,
                    invisible,same,eligible,nominated,seats:p.councilIds.length,
                    oldSeats:ids.length,noFake:setup.DEVELOPER_TOOLS===false,
                    noBossName:!publicText.includes('unknown-hypothetical-boss')};
            })()`)})`, returnByValue:true
        });
        if(result100.exceptionDetails)throw new Error('v100 browser exception: '+result100.exceptionDetails.text);
        const r=result100.result?.value||{};
        if(!(r.version===options.expectVersion&&r.founders>=1&&r.stories&&r.invisible
            &&r.same&&r.eligible&&r.nominated&&r.seats===6&&r.oldSeats===7&&r.noFake))
            throw new Error('v100 FOUNDER, KNOWLEDGE AND MAFIA CANDIDACY BROWSER FAILED: '+JSON.stringify(r));
        console.log('v100 FOUNDER ARCHIVES, VERIFIED TESTIMONY AND BOSS CANDIDACY BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "politics101") {
        const result101=await call("Runtime.evaluate",{
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(50,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse,A=setup.CouncilLegacies,U=setup.UnderworldCareer;
                const p=C.ensurePolitics(),founder=setup.NPC.personById(p.founderIds[0]);
                founder.state.currentLocation=11;
                C.openPoliticsBoard();
                const details=[...document.querySelectorAll('details')].find(e=>
                    e.querySelector('summary')?.textContent===setup.t('council.legacy101.founders'));
                const ask=details&&[...details.querySelectorAll('button')].find(b=>
                    b.textContent===setup.t('council.legacy101.ask',{name:setup.NPC.revealPublicName(founder)}));
                if(ask)ask.click();
                await new Promise(r=>setTimeout(r,1000));
                const stage=A.state(p).stories[founder.id]?.chapter||0;
                const heard=stage===1;
                // A real six-member Council plus the player's actual seat.
                p.councilIds=p.councilIds.slice(0,6);
                p.playerCouncilSeat={sinceDay:50,via:'cooptation'};
                U.ensure().status='leader';
                setup.WorldState.setClock(51,11,0);
                C.openPoliticsBoard();
                await new Promise(r=>setTimeout(r,750));
                const disclose=[...document.querySelectorAll('button')].find(b=>
                    b.textContent===setup.t('council.legacy101.declare'));
                if(disclose)disclose.click();
                await new Promise(r=>setTimeout(r,1000));
                const hearing=A.state(p).dual;
                const accepted=hearing?.status==='hearing' && hearing?.reason==='signedDeclaration';
                const defend=[...document.querySelectorAll('button')].find(b=>
                    b.textContent===setup.t('council.legacy101.defend'));
                if(defend)defend.click();
                const response=A.state(p).dual?.response;
                return {version:setup.GAME_VERSION,details:!!details,ask:!!ask,heard,
                    disclose:!!disclose,hearing:accepted,defend:!!defend,
                    response,dual:A.state(p).dual,day:setup.WorldState.currentDay(),inHall:setup.CouncilCivic.inHall(),source:!!setup.CouncilConcordance,
                    seven:setup.CouncilSuccession.seats(p)===7};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(result101.exceptionDetails)throw new Error('v101 browser exception: '+result101.exceptionDetails.text);
        const x=result101.result?.value||{};
        if(!(x.version===options.expectVersion && x.details && x.ask && x.heard && x.disclose
            && x.hearing && x.defend && x.response==='defend' && x.source && x.seven))
            throw new Error('v101 FOUNDER TESTIMONY AND DUAL POWER UI FAILED: '+JSON.stringify(x));
        console.log('v101 FOUNDER TESTIMONY, PUBLIC DISCLOSURE AND HEARING BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "hotfix102") {
        const focused102=await call("Runtime.evaluate",{
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(27,1,0);
                setup.WorldState.setLocationId(10);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                Engine.play('BastionLowerBar');
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,E=setup.UnderworldEthos;
                const boss=U.boss();
                E.state().introduced=true;
                U.discover(boss,'barMember:browser102');
                S.staff();
                const oldResolve=setup.InteractionResolution.resolve;
                setup.InteractionResolution.resolve=()=>({success:true,outcome:'success'});
                let whisper=null;
                try{whisper=S.inspectWhisper(boss).text;}finally{setup.InteractionResolution.resolve=oldResolve;}
                const safe=whisper===setup.t('underworld073.whisperLeader',{name:U.name(boss)});
                const id=U.INTRO_TASK_PREFIX+boss.id;
                const stored=setup.WorldState.tasks().find(t=>t.id===id);
                setup.GameModal.openTasks();
                const inPanel=[...document.querySelectorAll('.task-card')].some(el=>
                    el.textContent.includes(setup.t('underworld102.audience.title')));
                setup.GameModal.close({silent:true});
                setup.WorldState.setClock(27,12,0);
                setup.WorldState.setLocationId(9);
                Engine.play('BastionCommunalRestaurant');
                const C=setup.CommunalRestaurant,cs=C.ensure();
                cs.mealsTaken[C.mealKey('midday')]=true;
                Engine.play('BastionCommunalRestaurant');
                const guide=[...document.querySelectorAll('.communal-restaurant-panel')].some(el=>
                    el.textContent.includes(setup.t('restaurant.meal.serviceGuide')));
                const used=[...document.querySelectorAll('.communal-restaurant-panel')].some(el=>
                    el.textContent.includes(setup.t('restaurant.meal.serviceUsed')));
                setup.WorldState.setClock(27,17,30);
                const next=C.mealPurchaseContext();
                return {version:setup.GAME_VERSION,safe,intro:!!stored,
                    pending:stored?.status==='active',inPanel,guide,used,
                    nextWindow:next?.window,distinct:next?.key!==C.mealKey('midday'),
                    publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`,returnByValue:true
        });
        if(focused102.exceptionDetails)throw new Error('v102 browser exception: '+focused102.exceptionDetails.text);
        const v=focused102.result?.value||{};
        if(!(v.version===options.expectVersion&&v.safe&&v.intro&&v.pending&&v.inPanel
            &&v.guide&&v.used&&v.nextWindow==='evening'&&v.distinct&&v.publicTools))
            throw new Error('v102 REAL WHISPER, TASK AND RESTAURANT BROWSER FAILED: '+JSON.stringify(v));
        console.log('v102 REAL WHISPER, RECRUITMENT TASK AND TWO MEALS BROWSER PASSED '+JSON.stringify(v));
    }

    if (options.focus === "hotfix103") {
        const focused103 = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(28, 10, 0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete', true);
                setup.WorldState.set('infirmaryStage', 'finished');
                setup.WorldState.set('bastionStatus', 'resident');
                Engine.play('BastionCouncilHouse');
                const C=setup.CouncilHouse;
                const advance=setup.GameTime.advance;
                const resolution=setup.InteractionResolution.resolve;
                const refresh=C.refresh;
                setup.GameTime.advance=()=>{};
                C.refresh=()=>null;
                let claim,refund,publicNotice,visibleWithoutReading;
                try {
                    const start=setup.Reputation.district.get(11);
                    const accepted=C.fileComplaint('theft');
                    const refused=C.fileComplaint('theft');
                    const count=C.ensure().complaints.filter(x=>x.category==='theft').length;
                    claim=accepted===true&&refused===false&&count===1
                        &&setup.Reputation.district.get(11)===start;
                    C.ensure().sanctions=[{id:'hotfix103-fine',hearingId:'hotfix103-hearing',
                        issuedDay:28,type:'fine',amount:18,paidAmount:7,unpaidAmount:11,
                        suspicionChange:0,reputationChange:0,revokedPermits:{}}];
                    setup.Economy.setTokens(10);
                    setup.InteractionResolution.resolve=()=>({success:true,outcome:'success'});
                    C.requestAppeal();
                    refund=setup.Economy.tokens()===17&&C.ensure().sanctions.length===0
                        &&C.ensure().appealHistory.some(x=>x.id==='hotfix103-fine'&&x.refundedAmount===7);
                    const emitted=C.publicNotice103('browser103','vacancy',null,7,35);
                    const f=setup.Rumours.ensure().facts.find(x=>x.id==='council-public103:browser103');
                    publicNotice=emitted&&!!f&&f.gazetteVisibility===1;
                    visibleWithoutReading=setup.EventLedger.knows('rumour:'+f.id,'player');
                } finally {
                    setup.GameTime.advance=advance;
                    setup.InteractionResolution.resolve=resolution;
                    C.refresh=refresh;
                }
                return {version:setup.GAME_VERSION,claim,refund,publicNotice,
                    invisibleUntilRead:visibleWithoutReading===false};
            })()`)})`,returnByValue:true
        });
        if (focused103.exceptionDetails) throw new Error('v103 browser exception: '+focused103.exceptionDetails.text);
        const v=focused103.result?.value||{};
        if (!(v.version===options.expectVersion && v.claim && v.refund
              && v.publicNotice && v.invisibleUntilRead))
            throw new Error('v103 COMPLAINT APPEAL AND PUBLIC COUNCIL BROWSER FAILED: '+JSON.stringify(v));
        console.log('v103 COMPLAINT APPEAL AND PUBLIC COUNCIL BROWSER PASSED '+JSON.stringify(v));
    }

    if (options.focus === "hotfix105") {
        const circuit=await call("Runtime.evaluate",{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const residents=setup.Drugs.ensureNPCProfiles();
                const adults=residents.filter(p=>p.alive!==false&&setup.Utils.isAdult(p)
                    &&setup.Drugs.ensureNPCProfile(p).eligible);
                const buyer=adults[0],seller=adults[1];
                if(!buyer||!seller) return {error:'insufficient adult residents'};
                const p=setup.Drugs.ensureNPCProfile(buyer);
                p.doseLots=[];p.use='dependent';p.dependence=12;p.lastConsumedDay=0;
                const got=setup.Drugs.receiveNPCDose(buyer,{quality:'street',sellerId:seller.id},'npcMarket');
                const before=p.dependence;
                const consumed=setup.Drugs.consumeNPCDose(buyer,setup.WorldState.currentDay());
                const after=p.dependence;
                const sp=setup.NPCEconomy.profile(seller);sp.wallet=45;
                const credited=setup.Clandestine.creditSupplier(seller,'mycelium',9);
                const treasury=setup.Clandestine.ensure().networkTreasury;
                const priv=setup.DrugCirculation.turningPoint(buyer,'dependence',setup.WorldState.currentDay(),{quality:'street'});
                return {version:setup.GAME_VERSION,got,consumed,before,after,
                    noInventory:p.doseLots.length===0,credited,wallet:sp.wallet,
                    eventPrivate:Array.isArray(priv?.knownTo)&&!priv.knownTo.includes('player'),
                    module:typeof setup.Clandestine.supplierShipment==='function',
                    inspect:typeof setup.Clandestine.inspectDose==='function',
                    originalAdult:residents.length>=100,treasury:!!treasury,
                    debugOff:setup.DEVELOPER_TOOLS===false};
            })()`)})`,returnByValue:true
        });
        if(circuit.exceptionDetails)throw new Error('v105 browser JS exception: '+JSON.stringify(circuit.exceptionDetails));
        const x=circuit.result?.value||{};
        if(!(x.version===options.expectVersion&&x.got&&x.consumed&&x.after>x.before&&x.noInventory
            &&x.credited===9&&x.wallet===54&&x.eventPrivate&&x.module&&x.inspect
            &&x.originalAdult&&x.treasury&&x.debugOff))
            throw new Error('v105 MYCELIUM CIRCUIT BROWSER FAILED: '+JSON.stringify(x));
        console.log('v105 MYCELIUM CIRCUIT BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "hotfix109" || options.focus === "hotfix110" || options.focus === "beta121") {
        const checked = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('bastionStatus','resident');
                setup.WorldState.setClock(35,10,0);
                setup.WorldState.setLocationId(4);
                setup.Economy.setTokens(300);
                Engine.play('BastionCentralSquare');
                const C=setup.CentralSquare;
                const groups=[...document.querySelectorAll('.central-square-panel .central-action-group')];
                const market=groups.find(x=>x.querySelector('h2')?.textContent===setup.t('central.group.market'));
                const rumours=groups.find(x=>x.querySelector('h2')?.textContent===setup.t('central.stalls109.rumours'));
                const separated=!!market&&!!rumours
                    &&market.textContent.includes(setup.t('central.action.browse'))
                    &&market.textContent.includes(setup.t('central.action.haggle'))
                    &&rumours.textContent.includes(setup.t('central.action.observe'))
                    &&rumours.textContent.includes(setup.t('central.action.conversation'))
                    &&rumours.textContent.includes(setup.t('central.action.perform'));
                const products=()=>[...document.querySelectorAll('.central-market-card h3')].map(el=>el.textContent);
                const sourceStock=JSON.stringify(C.ensure().stock);
                const sequence=[];
                for(let i=0;i<4;i++) sequence.push(C.exploreStalls109());
                const foundOrder=JSON.stringify(sequence)===JSON.stringify(['food','materials','objects','art']);
                C.refresh();
                const visible=['food','materials','objects','art'].every(id=>
                    [...document.querySelectorAll('.central-square-panel button')].some(b=>b.textContent.includes(setup.t('central.stalls109.open.'+id))));
                C.openMarketModal('food');
                const foodNames=products();
                const foodExpected=C.marketAssortment110('food').map(i=>C.itemName(i.id));
                const foodClean=JSON.stringify(foodNames)===JSON.stringify(foodExpected)
                    &&!document.querySelector('.soupir-modal')?.textContent.includes(setup.t('central.market.sellTitle'))
                    &&!foodNames.includes(C.itemName('workGloves'))
                    &&!foodNames.includes(C.itemName('utilityBelt'));
                setup.GameModal.close({silent:true});
                C.openMarketModal('objects');
                const objectNames=products();
                const objectExpected=C.marketAssortment110('objects').map(i=>C.itemName(i.id));
                const objectClean=JSON.stringify(objectNames)===JSON.stringify(objectExpected)
                    &&document.querySelector('.soupir-modal')?.textContent.includes(setup.t('central.market.sellTitle'))
                    &&objectNames.includes(C.itemName('workGloves'))
                    &&objectNames.includes(C.itemName('utilityBelt'))
                    &&objectNames.includes(C.itemName('humCharm'))
                    &&!objectNames.includes(C.itemName('foodRation'));
                setup.GameModal.close({silent:true});
                const artWorks=C.openArtStall109();
                const artClean=artWorks&&document.body.textContent.includes(setup.t('central.stalls109.art.title'));
                setup.GameModal.close({silent:true});
                const sameStock=sourceStock===JSON.stringify(C.ensure().stock);
                const saved=JSON.stringify(C.ensure().stallDiscovery109);
                Engine.play('BastionCentralSquare');
                const persistent=saved===JSON.stringify(C.ensure().stallDiscovery109)
                    &&C.knownStalls109().length===4&&!C.canExploreStalls109();
                return {version:setup.GAME_VERSION,separated,foundOrder,visible,foodClean,objectClean,
                    artClean,sameStock,persistent,food:foodNames.length,objects:objectNames.length,
                    debugOff:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(checked.exceptionDetails) throw new Error('v110 browser exception: '+JSON.stringify(checked.exceptionDetails));
        const v=checked.result?.value||{};
        if(!(v.version===options.expectVersion&&v.separated&&v.foundOrder&&v.visible
            &&v.foodClean&&v.objectClean&&v.artClean&&v.sameStock&&v.persistent&&v.debugOff))
            throw new Error('v110 FOUR MARKET STALLS BROWSER FAILED: '+JSON.stringify(v));
        console.log('v110 FOUR MARKET STALLS BROWSER PASSED '+JSON.stringify(v));
    }

    if (options.focus === "hotfix108") {
        const focused = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(34, 12, 0);
                setup.WorldState.setLocationId(2);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(300);
                const s=setup.ExpeditionYard.ensure({skipRelics:true});
                s.relicMarket.stock={};s.relicMarket.art108Serial=4;
                s.relicMarket.receivedExpeditions108=[];
                const A=setup.ArtCareer,E=setup.ExpeditionArt;
                A.state().yardStock={};A.state().yardSpecials={};
                const owner=setup.CharacterCreation.ensureCharacter();
                if(!owner.traits.includes('artisticMind'))owner.traits.push('artisticMind');
                const entry={id:'browser-108-recon',manifestId:'scoutRecon',status:'completed'};
                const report={id:'report-browser-108-recon',expeditionId:entry.id,
                    outcome:'success',returnAbsolute:setup.WorldState.absoluteMinute()};
                const delivered=E.onReport(report,entry);
                Engine.play('BastionExpeditionYard');
                const opened=A.openYardMarket();
                const insight=String(document.body.textContent).includes(setup.t('art108.yard.insight'));
                const special=Object.entries(A.state().yardSpecials).find(([id,n])=>n>0 && A.yardStock()[id]>0);
                const cost=special&&A.yardPrice(special[0]);
                const bought=special&&A.buyYard(special[0]);
                const work=A.state().works.find(w=>w.kind==='foundRelic');
                const potential=work?A.buyoutPrice(work)>work.paidPrice:false;
                const before=JSON.stringify(s.relicMarket.stock);
                setup.ExpeditionYard.refreshRelics();
                const unchanged=before===JSON.stringify(s.relicMarket.stock);
                const duplicate=!E.onReport(report,entry);
                const wrong=!E.onReport({id:'report-burner',expeditionId:'browser-burner',outcome:'success'},
                    {id:'browser-burner',manifestId:'burnerTribute',status:'completed'});
                return {version:setup.GAME_VERSION,delivered,opened,insight,bought:Boolean(bought),
                    potential,unchanged,duplicate,wrong,receipt:Boolean(report.art108Cargo),
                    objects:E.relicUnits(s.relicMarket),debugOff:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue:true
        });
        if(focused.exceptionDetails)throw new Error('v108 browser exception: '+focused.exceptionDetails.text);
        const r=focused.result?.value||{};
        if(!(r.version===options.expectVersion&&r.delivered&&r.opened&&r.insight&&r.bought
            &&r.potential&&r.unchanged&&r.duplicate&&r.wrong&&r.receipt&&r.objects>0&&r.debugOff))
            throw new Error('v108 REAL RETURN / ARTIST YARD FAILED: '+JSON.stringify(r));
        console.log('v108 EXPEDITION ARRIVALS AND ARTIST INSIGHT PASSED '+JSON.stringify(r));
    }

    // v0.2.132: actual compiled page; 15-minute junk salvage and conditional Clues notebook.
    if (options.focus === "chronicle132") {
        const verification = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(18,18,0);
                setup.WorldState.setLocationId(10);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(100);
                Engine.play('BastionLowerDistrict');
                setup.LowerDistrict.ensure().knownPlaces.junk=true;
                setup.LowerDistrict.enterVenue('junk');
                const removed=!document.querySelector('.art107-junk-section') &&
                    setup.ArtCareer.junkReady()===false && setup.ArtCareer.searchJunk()===null;
                const shopIntact=!!document.querySelector('.art123-supply-shop') ||
                    !!document.querySelector('.lower-venue-offer-grid');
                const SK=setup.SerialKiller;
                setup.GameModal.openChronicle();
                const hiddenBefore=!Array.from(document.querySelectorAll('.chronicle-tab')).some(b=>b.textContent===setup.t('chronicle.filter.clues'));
                setup.GameModal.close({silent:true});
                SK.recordBody('assembly');
                setup.GameModal.openTasks();
                const taskText=document.body.textContent;
                const taskPresent=taskText.includes(setup.t('serial.task.title'));
                setup.GameModal.close({silent:true});
                setup.GameModal.openChronicle('clues');
                const tab=Array.from(document.querySelectorAll('.chronicle-tab')).some(b=>b.textContent===setup.t('chronicle.filter.clues'));
                const entry=!!document.querySelector('.serial-clue-entry');
                const noSpoiler=!document.querySelector('.chronicle-case-summary')?.textContent.includes(SK.personName(SK.person(SK.knownCase()?.killerNpcId)));
                setup.GameModal.close({silent:true});
                setup.WorldState.setLocationId(12);
                Engine.play('BastionAssemblyHouse');
                const noPermanentCase=!document.querySelector('.chronicle-case-summary');
                return {version:setup.GAME_VERSION,removed,shopIntact,
                    hiddenBefore,taskPresent,tab,entry,noSpoiler,noPermanentCase};
            })()`)})`, returnByValue:true
        });
        if(verification.exceptionDetails) throw new Error('v132 Chromium exception: '+verification.exceptionDetails.text);
        const r=verification.result?.value||{};
        if(!(r.version===options.expectVersion&&r.removed&&r.shopIntact
            &&r.hiddenBefore&&r.taskPresent&&r.tab&&r.entry&&r.noSpoiler&&r.noPermanentCase))
            throw new Error('v132 scavenging and Chronicle Chromium failed: '+JSON.stringify(r));
        console.log('v133 NO JUNK SEARCH + CHRONICLE CLUES CHROMIUM PASSED '+JSON.stringify(r));
    }

    // v0.2.139: the current locale's action result clears on an actual leave;
    // the public artist workshop exposes a real shared inventory and warning.
    if (options.focus === "art139") {
        const verification = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(20,12,0);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(200);
                setup.WorldState.setLocationId(9);
                Engine.play('BastionCommunalRestaurant');
                setup.CommunalRestaurant.setResult('art123.scavenge.none',{},'neutral');
                setup.Navigation.refresh('BastionCommunalRestaurant');
                const staleText=setup.t('art123.scavenge.none');
                const shownInRestaurant=[...document.querySelectorAll('.district-result')].some(el=>el.textContent.includes(staleText));
                const visibleBefore=setup.DistrictUI._visiblePassage139;
                setup.World.travel(4);
                const visibleAtCentral=setup.DistrictUI._visiblePassage139;
                const resultAtCentral=setup.CommunalRestaurant.ensure().lastResult?.key;
                setup.World.travel(9);
                const visibleBack=setup.DistrictUI._visiblePassage139;
                const resultBack=setup.CommunalRestaurant.ensure().lastResult?.key;
                const clearedAfterReturn=![...document.querySelectorAll('.district-result')].some(el=>el.textContent.includes(staleText))
                    && !setup.CommunalRestaurant.ensure().lastResult;
                setup.World.travel(10);
                setup.LowerDistrict.discoverPlace('artStudio');
                const entered=setup.LowerDistrict.enterVenue('artStudio');
                const S=setup.ArtStudio;
                const A=setup.ArtCareer;
                S.state().sharedStock={};S.state().lastStockDay=A.day();
                setup.Economy.inventory().push('wire','scrapCloth');
                const actionLabels=[...document.querySelectorAll('.art107-workshop button')].map(x=>x.textContent);
                const distinctButtons=actionLabels.includes(setup.t('art139.open'))
                    &&actionLabels.includes(setup.t('art107.workshop.open'));
                A.openReserve();
                const deposit=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent===setup.t('art139.depositAll'));
                const uiDeposit=!!deposit;
                if(deposit)deposit.click();
                const physicalStock=S.stockTotal()===2
                    && setup.Economy.inventory().length===0;
                setup.GameModal.close({silent:true});
                S.state().sharedStock={wire:1,salvagedMetal:3,scrapCloth:5};
                S.state().lastStockDay=A.day();A.state().tools=true;
                A.openWorkshop();
                const recipeColours=['none','low','medium','high'].every(tone=>
                    !!document.querySelector('.art107-reserve-'+tone));
                setup.GameModal.close({silent:true});
                S.state().sharedStock={wire:12};S.state().lastStockDay=A.day();
                S.state().standing=-14;S.state().warned=false;
                S.withdraw('wire');
                const warned=S.state().lastFeedback?.key==='art139.warning';
                S.state().standing=-29;
                S.withdraw('wire');
                const blocked=S.isBanned();
                A.openWorkshop();
                const exit=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent===setup.t('art139.leave'));
                const explained=!!exit&&document.body.textContent.includes(setup.t('art139.expelled',{
                    name:S.state().lastFeedback?.values?.name||''}));
                return {entered,shownInRestaurant,clearedAfterReturn,distinctButtons,recipeColours,uiDeposit,physicalStock,
                    warned,blocked,explained,exitVisible:!!exit,
                    visibleBefore,visibleAtCentral,visibleBack,resultAtCentral,resultBack,version:setup.GAME_VERSION};
            })()`)})`, returnByValue:true
        });
        if(verification.exceptionDetails) throw new Error('v139 Chromium exception: '+verification.exceptionDetails.text);
        const r=verification.result?.value||{};
        if(!(r.version===options.expectVersion&&r.entered&&r.shownInRestaurant&&r.clearedAfterReturn
            &&r.distinctButtons&&r.recipeColours&&r.uiDeposit&&r.physicalStock&&r.warned&&r.blocked&&r.explained&&r.exitVisible))
            throw new Error('v139 real UI / shared studio Chromium failed: '+JSON.stringify(r));
        // The modal and district guards intentionally reject rapid double-clicks.
        // Wait for the actual human-click window, then leave through the real button.
        await sleep(750);
        const outside = await call('Runtime.evaluate', {expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const exit=[...document.querySelectorAll('button')].find(b=>b.textContent===setup.t('art139.leave'));
            if(exit)exit.click();
            const physicallyOut=State.passage==='BastionLowerDistrict';
            const refused=setup.LowerDistrict.enterVenue('artStudio')===false;
            return {physicallyOut,refused};
        })()`)})`,returnByValue:true});
        if(outside.exceptionDetails) throw new Error('v139 Chromium exit exception: '+outside.exceptionDetails.text);
        const out=outside.result?.value||{};
        if(!out.physicallyOut || !out.refused)
            throw new Error('v139 real UI excluded artist could not leave/refused: '+JSON.stringify(out));
        console.log('v139 REAL CHROMIUM RESTAURANT REVISIT + SHARED STUDIO PASSED '+JSON.stringify({...r,...out}));
    }

    // v0.2.141: real studio popup -> persistent task -> witnesses -> Marek recovery.
    if (options.focus === "art141") {
        const check = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(20,12,0);
                setup.WorldState.setLocationId(10);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(150);
                setup.LowerDistrict.discoverPlace('artStudio');
                setup.LowerDistrict.enterVenue('artStudio');
                const S=setup.ArtStudio,E=setup.ArtIncidents;
                S.state().sharedStock={wire:5,scrapCloth:5,salvagedMetal:3};
                S.state().lastStockDay=setup.ArtCareer.day();
                setup.NPC.ensurePopulation();
                setup.NPC.updateAllLocations();
                const [a,b]=S.regulars();
                a.state.currentLocation=b.state.currentLocation=10;
                a.state.currentVenue=b.state.currentVenue='artStudio';
                a.state.activity=b.state.activity='working';
                const available=E.eligible('reserve');
                const first=E.createInstance('reserve');
                const context={source:'time',locationId:10,passage:'BastionLowerArtStudio'};
                const def=setup.ContextEvents.definition('studio_reserve_141');
                const instance=setup.ContextEvents.createInstance(def,context);
                setup.ContextEvents.ensure().activeEvent=instance;
                const before=S.stockTotal();
                E.open('reserve',instance);
                const modal=document.querySelector('.context-event-modal');
                const hasOpening=!!modal&&modal.textContent.includes(setup.t('art141.reserve.title'));
                const buttons=modal?[...modal.querySelectorAll('button')]:[];
                const choice=buttons.find(b=>b.textContent===setup.t('art141.opening.wait'));
                if(choice)choice.click();
                const c=E.case('reserve');
                const task=setup.WorldState.tasks().find(t=>t.id==='art141MissingSupplies');
                const missing=before-S.stockTotal();
                setup.GameModal.close({silent:true});
                setup.ArtCareer.openReserve();
                const studioPanel=!!document.querySelector('.art141-case');
                const proofReady=(c.clues.traces=true,c.clues.witness=true,E.canResolveReserve());
                setup.ArtCareer.openReserve();
                const prove=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent===setup.t('art141.reserve.action.prove'));
                return {available,firstActor:!!first?.accuserId,hasOpening,buttonCount:buttons.length,
                  task:task?.status,missing,studioPanel,proofReady,hasProve:!!prove,
                  returnedVersion:setup.GAME_VERSION};
            })()`)})`,returnByValue:true
        });
        if(check.exceptionDetails)throw new Error('v141 studio browser exception: '+check.exceptionDetails.text);
        const r=check.result?.value||{};
        if(!(r.available&&r.firstActor&&r.hasOpening&&r.buttonCount>=3
            &&r.task==='active'&&r.missing===3&&r.studioPanel&&r.proofReady&&r.hasProve
            &&r.returnedVersion===options.expectVersion))
            throw new Error('v141 studio popup and case UI failed: '+JSON.stringify(r));
        // Second scene: use the already-known real resident, never a generated actor.
        const marekCheck=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.GameModal.close({silent:true});
                const E=setup.ArtIncidents;
                const first=E.case('reserve');
                E.finish('reserve','proved');
                const S=setup.ArtStudio;
                const [a,b]=S.regulars();
                const instance={instanceId:'art141-browser-works',eventId:'studio_artworks_141',
                    accuserId:a.id,counterpartId:b.id,actorIds:[a.id]};
                E.start('artworks',instance);
                const c=E.case('artworks');
                const real=E.marek();
                c.clues.traces=true;c.clues.witness=true;
                setup.GameModal.close({silent:true});
                setup.LowerDistrict.leaveVenue();
                const trail=!!document.querySelector('.art141-case');
                const can=E.canSearchMarek();
                const task=setup.WorldState.tasks().find(t=>t.id==='art141MissingArtworks');
                return {real:!!real&&real.specialRole==='lostMarek',trail,can,task:task?.status,
                    stolen:E.state().sharedWorks===1};
            })()`)})`,returnByValue:true
        });
        if(marekCheck.exceptionDetails)throw new Error('v141 missing art browser exception: '+marekCheck.exceptionDetails.text);
        const m=marekCheck.result?.value||{};
        if(!(m.real&&m.trail&&m.can&&m.task==='active'&&m.stolen))
            throw new Error('v141 Marek trail did not appear: '+JSON.stringify(m));
        await sleep(850); // DistrictUI ignores rapid post-navigation clicks.
        const found=await call('Runtime.evaluate', {
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const E=setup.ArtIncidents;
                const btn=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent===setup.t('art141.artworks.search'));
                if(btn)btn.click();
                return {findButton:!!btn,marekModal:!!document.querySelector('.art141-marek'),
                    found:E.case('artworks').foundMarek===true};
            })()`)})`,returnByValue:true
        });
        if(found.exceptionDetails) throw new Error('v141 Marek find exception: '+found.exceptionDetails.text);
        const f=found.result?.value||{};
        if(!(f.findButton&&f.marekModal&&f.found))throw new Error('v141 Marek find via actual UI failed: '+JSON.stringify(f));
        await sleep(850); // Modal interaction also protects against double clicks.
        const retrieved=await call('Runtime.evaluate', {
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const E=setup.ArtIncidents;
                const marekModal=document.querySelector('.art141-marek');
                const recovered=marekModal?[...marekModal.querySelectorAll('button')]
                    .find(b=>b.textContent===setup.t('art141.artworks.recover.patient')):null;
                if(recovered)recovered.click();
                const task=setup.WorldState.tasks().find(t=>t.id==='art141MissingArtworks');
                return {findButton:true,marekModal:!!marekModal,recovered:!!recovered,
                    caseStatus:E.case('artworks').status,taskStatus:task?.status,
                    restored:E.state().sharedWorks===3};
            })()`)})`,returnByValue:true
        });
        if(retrieved.exceptionDetails)throw new Error('v141 Marek actual recovery exception: '+retrieved.exceptionDetails.text);
        const outcome=retrieved.result?.value||{};
        if(!(outcome.findButton&&outcome.marekModal&&outcome.recovered
            &&outcome.caseStatus==='solved'&&outcome.taskStatus==='completed'&&outcome.restored))
            throw new Error('v141 Marek actual UI recovery failed: '+JSON.stringify(outcome));
        console.log('v141 REAL CHROMIUM STUDIO INCIDENTS PASSED '+JSON.stringify({r,m,outcome}));
    }

    // v0.2.131: actual SugarCube district button and 15-minute rummaging.
    if (options.focus === "salvage131") {
        const verification = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(18, 12, 0);
                setup.WorldState.setLocationId(2);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(100);
                Engine.play('BastionExpeditionYard');
                const R=setup.ArtSites;
                const section=document.querySelector('.expedition-yard-panel .art123-scavenge');
                const button=section&&Array.from(section.querySelectorAll('button')).find(b=>b.textContent.includes('15'));
                const visible=!!section&&!!button&&!button.disabled;
                const before=Number(R.state().attempts)||0;
                const firstMinute=setup.WorldState.minuteOfDay();
                const originalRandom=setup.Utils.randomInt;
                let clicked=false;
                try {setup.Utils.randomInt=(a,b)=>b; if(button){button.click();clicked=true;}}
                finally {setup.Utils.randomInt=originalRandom;}
                const afterMinute=setup.WorldState.minuteOfDay();
                const recorded=(Number(R.state().attempts)||0)===before+1;
                const stillVisible=!!document.querySelector('.expedition-yard-panel .art123-scavenge button:not([disabled])');
                const oldTokens=setup.Economy.tokens();
                const oldInventory=setup.Economy.inventory().length;
                let successful=null;
                try {setup.Utils.randomInt=(a,b)=>a; successful=R.scavenge('yard');}
                finally {setup.Utils.randomInt=originalRandom;}
                const picked=successful?.found && ['mechanicalParts','radioShell','deadTelephone'].includes(successful.id)
                    &&setup.Economy.inventory().length===oldInventory+1;
                return {version:setup.GAME_VERSION, visible, clicked, recorded,
                    spent15:afterMinute-firstMinute===15, stillVisible, picked,
                    noMoneyMinted:setup.Economy.tokens()===oldTokens,
                    lastId:successful?.id||null, chance:successful?.chance||0};
            })()`)})`, returnByValue:true
        });
        if(verification.exceptionDetails) throw new Error('v131 Chromium exception: '+verification.exceptionDetails.text);
        const r=verification.result?.value||{};
        if(!(r.version===options.expectVersion&&r.visible&&r.clicked&&r.recorded
            &&r.spent15&&r.stillVisible&&r.picked&&r.noMoneyMinted&&r.chance>0))
            throw new Error('v131 expedition-yard rummaging Chromium failed: '+JSON.stringify(r));
        console.log('v131 EXPEDITION YARD RUMMAGING CHROMIUM PASSED '+JSON.stringify(r));
    }

    if (options.focus === "hotfix107") {
        const artTest = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(23,11,0);
                setup.WorldState.set('bastionStatus','resident');
                setup.Economy.setTokens(100);
                setup.Housing.ensure().assigned=true;
                setup.Housing.ensure().type='shared';
                setup.WorldState.setLocationId(4);
                Engine.play('BastionHome');
                setup.Economy.inventory().push('salvagedMetal','wire');
                const homeBtn=Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes(setup.t('art107.workshop.open')));
                const home=setup.ArtCareer.atHome();
                const opened=setup.ArtCareer.openWorkshop();
                const modalVisible=document.body.textContent.includes(setup.t('art107.workshop.title'));
                const tools=setup.ArtCareer.buyTools();
                const made=setup.ArtCareer.craft('hangingIron');
                const consumed=!setup.Economy.inventory().includes('wire') && !setup.Economy.inventory().includes('salvagedMetal');
                setup.WorldState.setClock(23,13,0);
                setup.WorldState.setLocationId(4);
                Engine.play('BastionCentralSquare');
                const seller=setup.CentralSquare.marketSupervisor();
                if(seller){seller.state.currentLocation=4;seller.state.currentVenue=null; setup.NPCEconomy.profile(seller).wallet=150;}
                const foundFood=setup.CentralSquare.exploreStalls109()==='food';
                const foundMaterials=setup.CentralSquare.exploreStalls109()==='materials';
                const foundObjects=setup.CentralSquare.exploreStalls109()==='objects';
                const foundArt=setup.CentralSquare.exploreStalls109()==='art';
                setup.CentralSquare.refresh();
                const saleVisible=foundFood&&foundMaterials&&foundObjects&&foundArt
                    &&document.body.textContent.includes(setup.t('central.stalls109.open.art'))
                    &&setup.CentralSquare.openArtStall109()
                    &&document.body.textContent.includes(setup.t('art107.dealer.open'));
                const dealer=setup.ArtCareer.reseller();
                const offer=dealer && made ? setup.ArtCareer.offer(made.id,'buyout') : null;
                const buyerId=dealer?.id || '';
                const transfer=offer && setup.ArtCareer.work(made.id).status==='reseller';
                return {version:setup.GAME_VERSION,homeBtn,home,opened,modalVisible,tools,
                    made:Boolean(made),consumed,saleVisible,hasRealDealer:Boolean(dealer),transfer:Boolean(transfer),
                    dealerId:buyerId,debugOff:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue: true
        });
        if(artTest.exceptionDetails)throw new Error('v107 ART REAL DOM exception: '+artTest.exceptionDetails.text);
        const a=artTest.result?.value||{};
        if(!(a.version===options.expectVersion && a.homeBtn && a.home && a.opened && a.modalVisible && a.tools
            && a.made && a.consumed && a.saleVisible && a.hasRealDealer && a.transfer && a.debugOff))
            throw new Error('v107 ART CAREER REAL DOM failed: '+JSON.stringify(a));
        console.log('v107 WORKSHOP, MARKET, REAL RESELLER BROWSER PASSED '+JSON.stringify(a));
    }

    if (options.focus === "hotfix106") {
        const rendered = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(21, 13, 0);
                setup.WorldState.setLocationId(10);
                setup.WorldState.set('bastionStatus', 'resident');
                const person = setup.Drugs.ensureNPCProfiles().find(p =>
                    setup.Utils.isAdult(p) && setup.Drugs.ensureNPCProfile(p).eligible);
                if (!person) return {error: 'no adult'};
                person.state.currentLocation = 10;
                person.state.currentVenue = null;
                person.playerRelation = {trust:35, familiarity:9, affinity:4, respect:3, fear:0};
                const profile = setup.Drugs.ensureNPCProfile(person);
                profile.use = 'dependent';
                profile.doseLots = [];
                profile.lastConsumedDay = 0;
                profile.totalConsumed = 0;
                setup.Drugs.receiveNPCDose(person,{quality:'street',sellerId:'hidden-private-contact'},'npcMarket');
                const consumed = setup.Drugs.consumeNPCDose(person,setup.WorldState.currentDay());
                const recordId = 'mycelium106:' + person.id + ':firstUse:' + setup.WorldState.currentDay();
                const privateBefore = !setup.EventLedger.knows(recordId,'player');
                const offered = setup.ConversationProviders.actionGroups(person)
                    .some(group => group.actions.some(a => a.id === 'mycelium106:ask'));
                const response = setup.GameModal.dispatchConversationAction(person,'mycelium106:ask',{});
                const notKnownFromPreview = !setup.EventLedger.knows(recordId,'player');
                setup.GameModal.openConversation(person.id,response,true);
                const spoken = document.querySelector('.conversation-opening')?.textContent || '';
                const learned = setup.EventLedger.knows(recordId,'player');
                const privateTruth = JSON.stringify(setup.EventLedger.findRecord(recordId)?.perceptions?.player || {});
                return {version:setup.GAME_VERSION,consumed,offered,privateBefore,notKnownFromPreview,
                    dialogue:spoken.includes(setup.t('mycelium106.voice.firstUse')),
                    noLeak:!spoken.includes('hidden-private-contact') && !privateTruth.includes('hidden-private-contact'),
                    learned,publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue: true
        });
        if (rendered.exceptionDetails) throw new Error('v106 REAL DOM dialogue exception: ' + rendered.exceptionDetails.text);
        const r = rendered.result?.value || {};
        if (!(r.version === options.expectVersion && r.consumed && r.offered && r.privateBefore
            && r.notKnownFromPreview && r.dialogue && r.noLeak && r.learned && r.publicTools))
            throw new Error('v106 CONVERSATION VISIBLE CONSEQUENCES FAILED: ' + JSON.stringify(r));
        console.log('v106 REAL RENDERED CONVERSATION AND KNOWLEDGE GATE PASSED ' + JSON.stringify(r));
    }

    if (options.focus === "hotfix104") {
        const narrative = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.setClock(25,11,0);
                setup.WorldState.setLocationId(11);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.set('bastionStatus','resident');
                Engine.play('BastionCouncilHouse');
                const council=setup.CouncilHouse.ensurePolitics();
                const civic=setup.CouncilCivic.state();civic.joinedDay=1;
                const noticeDay=32;
                council.vacancy094={status:'open',decisionDay:noticeDay,id:'browser104-vacancy',candidateIds:[],candidatePlayer:false,votes:[]};
                setup.CouncilCivic.openBoard();
                const body=document.body.textContent;
                const register=body.includes(setup.t('council.civic.register.limit'));
                const vacancy=body.includes(setup.t('council.civic.vacancy.general',{day:noticeDay}));
                const phrase=setup.translations.fr['council.politics099.councillor.compassionate.oppose']
                    .replace('{name}','Mira')
                    .replace('{axis}',setup.translations.fr['council.politics.spokenAxis.resources']);
                const councillor={id:'witness',personality:{empathy:85,discipline:12}};
                const voting=setup.CouncilCampaign.modifier(councillor,
                    {candidatePlayer:true,debates097:[{topic:'solidarity',witnessIds:['witness']}]})===3
                    &&setup.CouncilCampaign.modifier({id:'absent',personality:councillor.personality},
                    {candidatePlayer:true,debates097:[{topic:'solidarity',witnessIds:['witness']}]})===0;
                const dict=setup.translations;
                const languages=['fr','en','es','hu'].every(lang=>
                    Boolean(dict[lang]['council.civic.letter.refused.confidence']
                    &&dict[lang]['council.politics.spokenAxis.resources']));
                return {version:setup.GAME_VERSION,register,vacancy,
                    spoken:phrase.includes('Sur les rations et les réserves'),voting,languages,
                    publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`,returnByValue:true
        });
        if(narrative.exceptionDetails)throw new Error('v104 browser exception: '+JSON.stringify(narrative.exceptionDetails));
        const v=narrative.result?.value||{};
        if(!(v.version===options.expectVersion&&v.register&&v.vacancy&&v.spoken&&v.voting&&v.languages&&v.publicTools))
            throw new Error('v104 COUNCIL AND VOICES BROWSER FAILED: '+JSON.stringify(v));
        console.log('v104 COUNCIL AND VOICES BROWSER PASSED '+JSON.stringify(v));
    }

    // v0.2.133: the player position is the sole legend category, in the
    // former accessible colour, and the other 12 districts remain navigable.
    if (options.focus === "map133") {
        const checked = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.setLocationId(2);
                Engine.play('BastionFirstEntry');
                const markers=[...document.querySelectorAll('.bastion-map-legend-item')];
                const current=markers[0]?.querySelector('i');
                const hotspots=[...document.querySelectorAll('.bastion-map-hotspot')];
                const currentHotspots=hotspots.filter(b=>b.classList.contains('is-current'));
                const availableHotspots=hotspots.filter(b=>!b.classList.contains('is-current'));
                const colour=current?getComputedStyle(current).backgroundColor:null;
                const legend=markers.map(x=>x.textContent.trim());
                return {version:setup.GAME_VERSION,passage:State.passage,
                    legend,colour,hotspots:hotspots.length,current:currentHotspots.length,
                    otherCount:availableHotspots.length,allClickable:hotspots.every(x=>!x.disabled),
                    noAccessibleStatus:availableHotspots.every(x=>!x.textContent.includes('Accessible'))};
            })()`)})`, returnByValue:true
        });
        if(checked.exceptionDetails) throw new Error('v133 map browser JS exception: '+checked.exceptionDetails.text);
        const r=checked.result?.value||{};
        if(!(r.version===options.expectVersion&&r.legend?.length===1&&r.colour==='rgba(221, 181, 126, 0.72)'
            &&r.hotspots===13&&r.current===1&&r.otherCount===12&&r.allClickable&&r.noAccessibleStatus))
            throw new Error('v133 MAP LEGEND browser failed: '+JSON.stringify(r));
        console.log('v133 MAP LEGEND CHROMIUM PASSED '+JSON.stringify(r));
    }

    if (options.focus === "map088") {
        const mapResult = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                setup.WorldState.setMapSeen(true);
                Engine.play('BastionFirstEntry');
                const bar = document.getElementById('ui-bar');
                const story = document.getElementById('story');
                const before = story ? getComputedStyle(story).marginLeft : null;
                bar?.classList.add('stowed');
                await new Promise(resolve => setTimeout(resolve, 750));
                const after = story ? getComputedStyle(story).marginLeft : null;
                return {page:State.passage, body:document.body.className,
                    before,after,barParent:bar?.parentElement?.id||bar?.parentElement?.tagName,storyParent:story?.parentElement?.id||story?.parentElement?.tagName,match:!!document.querySelector('body.bastion-map-page #ui-bar.stowed ~ #story'),
                    hasSibling:!!document.querySelector('#ui-bar ~ #story'), width:window.innerWidth,media:matchMedia("screen and (min-width:901px)").matches,barclass:bar?.className,hasBar:!!bar,hasStory:!!story,
                    version:setup.GAME_VERSION};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if (mapResult.exceptionDetails) throw new Error('v088 map browser JS exception: '+mapResult.exceptionDetails.text);
        const r=mapResult.result?.value||{};
        if (!(r.hasBar&&r.hasStory&&parseFloat(r.after)<parseFloat(r.before)
            &&r.version===options.expectVersion))
            throw new Error('v088 MAP MARGIN BROWSER failed: '+JSON.stringify(r));
        console.log('v088 MAP MARGIN BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "street080") {
        const checked = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    E=setup.UnderworldEthos,F=setup.UnderworldBranches,T=setup.UnderworldStreet;
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                const boss=U.boss();S.staff();E.state().introduced=true;
                const career=U.ensure();career.status='member';career.grade=2;
                setup.WorldState.setLocationId(10);
                setup.WorldState.setClock(20,1,0);
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                // Focused UI fixture: simulate an ordinary recovered shift,
                // not a day when the officer is ill or away on an expedition.
                const scheduled=T.officer();
                if(scheduled){
                    scheduled.state=scheduled.state||{};
                    scheduled.state.illness=null;
                    scheduled.state.injury=null;
                    scheduled.state.expeditionAwayId=null;
                }
                Engine.play('BastionLowerBar');
                let day=0;
                for(let d=20;d<42;d++) {
                    setup.WorldState.setClock(d,1,0);
                    setup.NPC.updateAllLocations();
                    if(T.onDuty(T.officer())) {day=d;break;}
                }
                const person=T.officer();
                const here=!!day&&T.onDuty(person);
                const patrons=setup.LowerDistrict.venuePatrons('bar',5);
                const inRoster=patrons.some(p=>p.id===person?.id);
                const actionGroups=setup.ConversationProviders.actionGroups(person);
                const offered=actionGroups.some(g=>g.actions?.some(a=>a.id==='street080:start:track'));
                // An unrelated hostile NPC initiative can legitimately
                // preempt all conversation actions. Keep this smoke focused
                // on the actual street-order button and its effects; social
                // initiative is verified by independent regression suites.
                if(person)setup.SocialActions.ensureProfile(person).memory.lastNpcInitiativeDay=U.day();
                setup.GameModal.openConversation(person?.id,null,false);
                const label=setup.t('underworld080.street.offer.track');
                const button=[...document.querySelectorAll('.conversation-actions button')]
                    .find(b=>b.textContent.trim()===label);
                const buttonRendered=!!button;
                if(button)button.click();
                const mission=T.mission();
                const assigned=!!mission&&mission.streetKind==='track';
                const target=mission&&U.person(mission.targetId);
                const realTarget=!!target&&U.adult(target);
                const noDeadline=!!mission&&!Object.hasOwn(mission,'deadline');
                const otherLieutenant=F.roles().business?.id!==F.roles().street?.id;
                const sourceVersion=setup.GAME_VERSION;
                return {here,day,inRoster,offered,buttonRendered,assigned,realTarget,
                    noDeadline,otherLieutenant,sourceVersion,publicTools:setup.DEVELOPER_TOOLS===false,
                    targetId:target?.id,officerId:person?.id,passage:State.passage};
            })()`)})`, returnByValue: true
        });
        if (checked.exceptionDetails)throw new Error('v080 street browser exception: '+checked.exceptionDetails.text);
        const r=checked.result?.value||{};
        if (!(r.here&&r.inRoster&&r.offered&&r.buttonRendered&&r.assigned&&r.realTarget&&r.noDeadline
            &&r.otherLieutenant&&r.sourceVersion===options.expectVersion&&r.publicTools))
            throw new Error('v080 STREET BROWSER check failed: '+JSON.stringify(r));
        console.log('v080 STREET REAL CONVERSATION BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "fence080") {
        const checked = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    E=setup.UnderworldEthos,W=setup.UnderworldFence,F=setup.UnderworldBranches;
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                U.boss();S.staff();E.state().introduced=true;
                const career=U.ensure();career.status='member';career.grade=2;
                setup.WorldState.setClock(20,12,0);
                setup.WorldState.setLocationId(7);
                const officer=W.officer();
                // If the seeded deputy is sick, verify a normal recovered workday.
                if(officer){officer.state.illness=null;officer.state.injury=null;}
                setup.NPC.updateAllLocations();
                S.state().treasury=200;S.state().lastPulseDay=20;
                Engine.play('BastionWarehouses');
                const appointment=W.canMeet();
                const sourceVersion=setup.GAME_VERSION;
                const named=!!officer&&Number(officer.state.currentLocation)===7;
                const itemId=Object.keys(setup.Warehouses.REQUISITIONS)[0];
                setup.Inventory.addItem(itemId,{silent:true});
                const before=setup.Economy.inventory().filter(id=>id===itemId).length;
                const original=setup.Economy.tokens();
                const openLabel=setup.t('underworld080.fence.open');
                const openButton=[...document.querySelectorAll('button')]
                    .find(b=>b.textContent.trim()===openLabel);
                const panelButton=!!openButton&&!openButton.disabled;
                if(openButton&&!openButton.disabled)openButton.click();
                const modal=!!document.querySelector('.soupir-modal[role="dialog"]');
                const saleLabel=setup.t('underworld080.fence.sell',{item:setup.Inventory.itemName(itemId),price:W.price(itemId)});
                const sell=[...document.querySelectorAll('.soupir-modal button')]
                    .find(b=>b.textContent.trim()===saleLabel);
                const sellButton=!!sell&&!sell.disabled;
                if(sell&&!sell.disabled)sell.click();
                const stock=W.state().stock;
                const sold=stock.some(item=>item.itemId===itemId)&&setup.Economy.tokens()>original;
                const remainder=setup.Economy.inventory().filter(id=>id===itemId).length;
                const ledgerSane=S.state().treasury>=0;
                return {appointment,named,before,panelButton,modal,sellButton,sold,remainder,
                    ledgerSane,sourceVersion,publicTools:setup.DEVELOPER_TOOLS===false,
                    officerId:officer?.id};
            })()`)})`, returnByValue: true
        });
        if (checked.exceptionDetails)throw new Error('v080 fence browser exception: '+checked.exceptionDetails.text);
        const r=checked.result?.value||{};
        if (!(r.appointment&&r.named&&r.before>=1&&r.panelButton&&r.modal&&r.sellButton
            &&r.sold&&r.remainder===r.before-1&&r.ledgerSane
            &&r.sourceVersion===options.expectVersion&&r.publicTools))
            throw new Error('v080 FENCE BROWSER check failed: '+JSON.stringify(r));
        console.log('v080 WAREHOUSE FENCE REAL CLICK BROWSER PASSED '+JSON.stringify(r));
    }

    if (options.focus === "society") {
        const focused = await call("Runtime.evaluate", {
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const S=setup.UnderworldSociety,U=setup.UnderworldCareer,E=setup.UnderworldEthos;
                setup.WorldState.setClock(18,1,0);
                setup.WorldState.setLocationId(10);
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete', true);
                setup.WorldState.set('infirmaryStage', 'finished');
                const population=setup.NPC.ensurePopulation();
                const originalCount=population.length;
                const before=population.map(p=>p.id).join('|');
                setup.NPC.updateAllLocations();
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                Engine.play('BastionLowerBar');
                const roster=setup.LowerDistrict.venuePatrons('bar',5);
                const contact=E.barContact();
                const attended=!!contact && roster.some(p=>p.id===contact.id) &&
                    contact.state.underworldBarVisit073===18 && Number(contact.state.currentLocation)===10;
                const scene=State.passage==='BastionLowerBar';
                const boss=U.boss();U.discover(boss,'qa');E.state().introduced=true;
                const career=U.ensure();career.status='leader';career.grade=5;career.invitedDay=18;
                S.staff();const gang=Object.keys(S.state().gang).length;
                S.state().treasury=25;
                // Freeze unrelated automatic ledgers: this assertion measures
                // the relief order's own debit, not the night's casino income.
                S.state().lastPulseDay=18;
                setup.GamingManagement.state().lastDay=18;
                const opened=U.openMeeting();
                const labels=[...document.querySelectorAll('button')].map(b=>b.textContent.trim());
                const management=labels.includes(setup.t('underworld073.order.relief')) &&
                    labels.includes(setup.t('underworld073.order.bribe')) &&
                    labels.includes(setup.t('underworld073.order.deputy'));
                const donation=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===setup.t('underworld073.order.relief'));
                if(donation)donation.click();
                const treasury=S.state().treasury;
                const relieved=S.state().management.lastOrders.relief===S.day();
                const after=population.map(p=>p.id).join('|');
                // In v091, vacancies are not filled by force: refusal is a valid state.
                // Assert consent and preservation rather than a synthetic 3-person quota.
                const workerCount=S.workerCount(population);
                const workerConsent=population.every(p=>!p?.state?.underworldWorkTransition073 ||
                    (p.state.underworldWorkTransition073.voluntary===true &&
                     p.state.underworldWorkChoice091?.choice==='accept'));
                return {workerCount,workerConsent,originalCount,sameIdentities:before===after,
                    attended,scene,gang,opened,management,treasury,relieved,publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`, returnByValue: true
        });
        if(focused.exceptionDetails)throw new Error('v073 society browser exception: '+focused.exceptionDetails.text);
        const x=focused.result?.value||{};
        if(!(Number.isInteger(x.workerCount) && x.workerCount>=0 && x.workerCount<=x.originalCount &&
            x.workerConsent && x.originalCount>=180 && x.sameIdentities && x.attended && x.scene &&
            x.gang>=2 && x.opened && x.management && x.relieved && x.treasury<25 && x.publicTools))
            throw new Error('v073 society real Chrome browser check failed: '+JSON.stringify(x));
        console.log('v073 LIVING UNDERWORLD SOCIETY BROWSER PASSED '+JSON.stringify(x));
    }

    if (options.focus === "mycelium082") {
        const checked=await call("Runtime.evaluate",{
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    T=setup.UnderworldStreet,B=setup.UnderworldBusinessStreet,
                    D=setup.Drugs,L=setup.UnderworldSuccession;
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                U.boss();S.staff();setup.UnderworldEthos.state().introduced=true;
                const career=U.ensure();career.status='member';career.grade=2;
                career.bossKnown=true;career.metBoss=true;career.mission=null;
                setup.WorldState.setLocationId(10);
                setup.WorldState.setClock(20,1,0);
                setup.LowerDistrict.ensure().knownPlaces.bar=true;
                const scheduled=T.officer();if(scheduled){scheduled.state.illness=null;
                    scheduled.state.injury=null;scheduled.state.expeditionAwayId=null;}
                Engine.play('BastionLowerBar');
                let dutyDay=0;
                for(let d=20;d<55;d++){
                    setup.WorldState.setClock(d,1,0);
                    setup.NPC.updateAllLocations();
                    if(T.onDuty(T.officer())){dutyDay=d;break;}
                }
                if(!dutyDay)return {error:'no on-duty street lieutenant'};
                const officer=T.officer();
                const barPanel=document.body.textContent.includes(setup.t('underworld082.barTitle'));
                const options=setup.ConversationProviders.actionGroups(officer);
                const offered=options.some(g=>g.actions?.some(a=>a.id==='mycelium082:start:delivery'));
                if(officer)setup.SocialActions.ensureProfile(officer).memory.lastNpcInitiativeDay=U.day();
                setup.GameModal.openConversation(officer.id,null,false);
                const startButton=[...document.querySelectorAll('.conversation-actions button')]
                    .find(b=>b.textContent.trim()===setup.t('underworld082.offer.delivery'));
                if(startButton)startButton.click();
                const mission=B.mission(),target=mission&&U.person(mission.targetId);
                const started=Boolean(mission&&mission.drugKind==='delivery'&&U.adult(target));
                const price=setup.LowerDistrict.localPrice(setup.LowerDistrict.BAR_DRINKS.cutSpirit.price);
                setup.Economy.setTokens(Math.max(20,price+15));
                const cash=setup.Economy.tokens(),before=S.state().treasury;
                setup.GameModal.close();
                setup.LowerDistrict.drinkAtBar('cutSpirit');
                const barPaid=setup.Economy.tokens()===cash-price&&S.state().treasury>before;
                return {dutyDay,barPanel,offered,buttonRendered:!!startButton,started,
                    targetId:target?.id,barPaid,barReceipts:B.state().barReceipts,
                    branchBar:L.branch('bar'),branchFence:L.branch('fence'),
                    publicTools:setup.DEVELOPER_TOOLS===false,version:setup.GAME_VERSION};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(checked.exceptionDetails)throw new Error('v082 mycelium browser exception: '+checked.exceptionDetails.text);
        const result=checked.result?.value||{};
        if(!(result.dutyDay&&result.barPanel&&result.offered&&result.buttonRendered
            &&result.started&&result.barPaid&&result.branchBar==='business'
            &&result.branchFence==='street'&&result.version===options.expectVersion&&result.publicTools))
            throw new Error('v082 MYCELIUM BROWSER failed: '+JSON.stringify(result));
        console.log('v082 BAR + REAL DEALER ASSIGNMENT BROWSER PASSED '+JSON.stringify(result));
    }

    if (options.focus === "succession081") {
        // Real Chromium/SugarCube UI: open the patron's audience, present an
        // incumbent's private endorsement, click the player-facing action,
        // and verify the previous manager's identity survives displacement.
        const checked=await call("Runtime.evaluate",{
            expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
                const U=setup.UnderworldCareer,S=setup.UnderworldSociety,
                    L=setup.UnderworldSuccession,V=setup.UnderworldVenues;
                setup.WorldState.setMapSeen(true);
                setup.WorldState.set('infirmaryAssessmentComplete',true);
                setup.WorldState.set('infirmaryStage','finished');
                U.boss();S.staff();setup.UnderworldEthos.state().introduced=true;
                const career=U.ensure();career.status='member';career.grade=2;
                career.metBoss=true;career.bossKnown=true;career.mission=null;
                career.jobsCompleted=20;career.totalTribute=110;career.crimes=7;
                for(const member of S.staff()){
                    S.state().gang[member.id].loyalty=90;
                    S.state().gang[member.id].resentment=0;
                }
                // This fixture tests reassignment, not the probability that
                // a random world spawns one particular gang role. Use an
                // existing ADULT resident when no eligible crew is present.
                if(!L.crew().length){
                    const cast=setup.UnderworldEthos.state(),boss=U.boss();
                    const adult=setup.NPC.ensurePopulation().find(p=>
                        U.adult(p)&&p.id!==boss?.id&&!p.specialRole&&!p.councilRole);
                    if(adult){cast.crewIds=[adult.id];S.staff();}
                }
                const ledger=L.ensure();
                // The pit office may be genuinely vacant or all crew already
                // hold other offices. Relocate a real member for this isolated
                // appointment fixture; never invent a resident.
                if(!ledger.posts.pit){
                    const candidate=L.chooseUnassigned('pit')||L.crew().find(p=>
                        L.POSITIONS[L.occupiedBy(p.id)]?.grade===3)||L.crew()[0];
                    if(candidate)L.assign('pit',candidate.id,'qaFixture',false);
                }
                const former=ledger.posts.pit;
                if(!former)return {error:'no existing crew member available for succession fixture'};
                const manager=U.person(former);
                manager.playerRelation={trust:50,respect:40,affinity:20};
                S.state().gang[former].ambition=10;
                setup.WorldState.setClock(20,12,0);
                setup.WorldState.setLocationId(13);
                Engine.play('BastionUpperDistrict');
                const liveLedger=L.ensure(),liveManager=U.person(former);
                liveManager.playerRelation={trust:50,respect:40,affinity:20};
                S.state().gang[former].ambition=10;
                liveLedger.proposal={post:'pit',sponsorId:former,day:20,reason:'voluntary',heard:false};
                const atAudience=L.atAudience();
                const req=L.requirements('pit');
                const pendingBefore=L.pending();
                const opened=V.meet();
                const pendingAfter=L.pending();
                const buttons=[...document.querySelectorAll('.soupir-modal button')];
                const label=setup.t('underworld081.accept');
                const offered=buttons.some(b=>b.textContent.trim()===label);
                const decline=buttons.some(b=>b.textContent.trim()===setup.t('underworld081.decline'));
                const sawFormer=!!manager&&buttons.length>0;
                const click=buttons.find(b=>b.textContent.trim()===label);
                const originalResolve=setup.InteractionResolution.resolve;
                setup.InteractionResolution.resolve=()=>({success:true});
                try{click?.click();}finally{
                    setup.InteractionResolution.resolve=originalResolve;
                }
                const state=L.state();
                return {atAudience,req,pendingBefore,pendingAfter,buttonNames:buttons.map(b=>b.textContent.trim()).slice(0,25),opened,offered,decline,sawFormer,
                    tookPost:state.posts.pit===L.PLAYER,
                    previous:liveManager?.id===former&&L.memberGrade(former)===2,
                    relieved:U.person(former)?.state?.underworldFormerOffice081?.mode==='relieved',
                    newRank:U.ensure().grade,version:setup.GAME_VERSION,
                    publicTools:setup.DEVELOPER_TOOLS===false};
            })()`)})`,returnByValue:true,awaitPromise:true
        });
        if(checked.exceptionDetails)throw new Error('v081 succession browser exception: '+checked.exceptionDetails.text);
        const t=checked.result?.value||{};
        if(!(t.atAudience&&t.opened&&t.offered&&t.decline&&t.sawFormer&&t.tookPost
            &&t.previous&&t.relieved&&t.newRank===3&&t.version===options.expectVersion&&t.publicTools))
            throw new Error('v081 SUCCESSION BROWSER check failed: '+JSON.stringify(t));
        console.log('v081 SUCCESSION REAL APPOINTMENT BROWSER PASSED '+JSON.stringify(t));
    }

    if (options.focus === "gate381" || options.focus === "gallery" || options.focus === "society" || options.focus === "venues" || options.focus === "management" || options.focus === "supplies" || options.focus === "life" || options.focus === "pit" || options.focus === "pitops" || options.focus === "street080" || options.focus === "fence080" || options.focus === "succession081" || options.focus === "mycelium082" || options.focus === "survival083" || options.focus === "gaming085" || options.focus === "gaming086" || options.focus === "gaming039" || options.focus === "civic088" || options.focus === "map088" || options.focus === "profession092" || options.focus === "politics096" || options.focus === "politics098" || options.focus === "politics099" || options.focus === "politics100" || options.focus === "politics101" || options.focus === "hotfix102" || options.focus === "hotfix103" || options.focus === "hotfix104" || options.focus === "hotfix105" || options.focus === "hotfix106" || options.focus === "hotfix107" || options.focus === "hotfix108" || options.focus === "hotfix109" || options.focus === "hotfix110" || options.focus === "beta121" || options.focus === "salvage131" || options.focus === "chronicle132" || options.focus === "map133" || options.focus === "art139" || options.focus === "art141" || options.focus === "ui317" || options.focus === "action318" || options.focus === "action319" || options.focus === "upper320" || options.focus === "lower322" || options.focus === "boss323" || options.focus === "chronicle324" || options.focus === "tasks325" || options.focus === "inventory326" || options.focus === "itemhints328" || options.focus === "hintplace329" || options.focus === "tools332" || options.focus === "skilltools334" || options.focus === "alcohol337" || options.focus === "alcohol338" || options.focus === "substances039" || options.focus === "cigarettes340") {
        const pub=await call("Runtime.evaluate",{expression:"SugarCube.Scripting.evalJavaScript('setup.DEVELOPER_TOOLS === false && setup.Debug.enabled() === false')",returnByValue:true});
        if(pub.result?.value!==true)throw new Error("Public bundle has developer tools enabled");
        if (problems.length) throw new Error(`Gallery browser reported problems: ${problems.join("; ")}`);
        console.log(options.focus === "gate381" ? "PASS v381 age confirmation, refusal and reconfirmation (public debug disabled)" : "v068 FOCUSED GALLERY BROWSER PASSED (public debug disabled)");
    } else {
    /* v219 library: verify the menu, cover rendering, localized UI, real
     * English reader and local bookmark through actual SugarCube and DOM.
     * The isolated about:blank smoke replaces one chapter URL with a local
     * data URL; real builds retain their path under assets/books/en/. */
    console.log('[BOOK-SMOKE] Starting library test');
    const bookSource=fs.readFileSync(path.resolve(fileRoot,'assets/books/en/soupir-1/chapter-01.js'),'utf8');
    const chapterDataURI=`data:text/javascript;base64,${Buffer.from(bookSource,'utf8').toString('base64')}`;
    const bookEval=async js => {
        const result=await call('Runtime.evaluate',{
            expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(js)})`,returnByValue:true
        });
        if (result.exceptionDetails) throw new Error('Library browser JS exception: '+result.exceptionDetails.text);
        return result.result?.value;
    };
    const menuReady=await bookEval(`(() => {
        const item=document.getElementById('menu-item-library');
        return {present:!!item,hidden:!!item?.hidden,language:setup.getLanguage(),passage:State.passage};
    })()`);
    console.log('[BOOK-SMOKE] menu',JSON.stringify(menuReady));
    if (!menuReady?.present || menuReady.hidden) throw new Error('Library menu unavailable after age confirmation');
    const bookOpen=await bookEval(`(() => {
        const before={passage:State.passage,day:State.variables.day,hour:State.variables.hour,minute:State.variables.minute};
        setup.BookLibrary.books[0].chapters[0].path=${JSON.stringify(chapterDataURI)};
        document.querySelector('#menu-item-library a').click();
        const overlay=document.querySelector('.soupir-books-overlay');
        return {before,cards:overlay?.querySelectorAll('.soupir-books-card').length,
            covers:overlay?.querySelectorAll('.soupir-books-cover').length,view:setup.BookLibrary._view};
    })()`);
    console.log('[BOOK-SMOKE] open',JSON.stringify(bookOpen));
    if (bookOpen.cards!==3 || bookOpen.covers!==3) throw new Error('Library covers missing');
    const bookLanguage=await bookEval(`(() => {
        setup.setLanguage('Français');
        return {label:document.querySelector('#menu-item-library a')?.textContent,
            cards:document.querySelectorAll('.soupir-books-card').length};
    })()`);
    console.log('[BOOK-SMOKE] french',JSON.stringify(bookLanguage));
    if (bookLanguage.label!=='Bibliothèque' || bookLanguage.cards!==3) throw new Error('Library hot language failed');
    const chapterLoading=await bookEval(`(() => {
        document.querySelector('.soupir-books-card button')?.click();
        return {view:setup.BookLibrary._view};
    })()`);
    console.log('[BOOK-SMOKE] chapter clicked',JSON.stringify(chapterLoading));
    await sleep(450);
    const readResult=await bookEval(`(() => {
        const lib=setup.BookLibrary,overlay=document.querySelector('.soupir-books-overlay');
        const page=overlay?.querySelector('.soupir-books-reading-page');
        const text=page?.innerText||'';
        if(page) lib.changeFont(2);
        const before=lib.progress().fontSize;
        const progress=lib.position('soupir-1');
        const result={view:lib._view,chapter:lib._chapter,textFound:text.includes('The metal sheets clattered'),
            progress:progress?.chapter,font:before,reading:!!page};
        lib.close();
        setup.setLanguage('English');
        result.closed=!document.querySelector('.soupir-books-overlay');
        result.sameTime=State.passage===${JSON.stringify(menuReady.passage)}&&State.variables.day===${JSON.stringify(bookOpen.before.day)}
            &&State.variables.hour===${JSON.stringify(bookOpen.before.hour)}&&State.variables.minute===${JSON.stringify(bookOpen.before.minute)};
        return result;
    })()`);
    console.log('[BOOK-SMOKE] read',JSON.stringify(readResult));
    if (!readResult.reading || !readResult.textFound || readResult.progress!==1 || !readResult.closed || !readResult.sameTime)
        throw new Error(`Library v219 SugarCube UI failed: ${JSON.stringify(readResult)}`);

    const originalLanguage = info.language || "en";
    const originalLanguageName = info.languageName || "English";
    const languageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const before = setup.getLanguage();
            setup.setLanguage('Español');
            const spanish = setup.getLanguage();
            const translated = setup.t('ui.game.inventory');
            setup.setLanguage(${JSON.stringify(originalLanguageName)});
            return { before, spanish, restored: setup.getLanguage(), translated };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const languageInfo = languageCheck.result?.value || {};
    if (languageInfo.spanish !== "es" || languageInfo.restored !== originalLanguage || !String(languageInfo.translated || "").trim()) {
        throw new Error("Real browser language switching failed.");
    }

    const modalCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.open('Browser smoke', content => {
                const p = document.createElement('p');
                p.id = 'browser-smoke-modal-content';
                p.textContent = 'integration-ok';
                content.appendChild(p);
            });
            const dialog = document.querySelector('.soupir-modal[role="dialog"]');
            const content = document.querySelector('#browser-smoke-modal-content');
            const result = {
                present: !!dialog && !!content,
                ariaModal: dialog && dialog.getAttribute('aria-modal'),
                bodyLocked: document.body.classList.contains('soupir-modal-open')
            };
            setup.GameModal.close({ silent: true });
            result.closed = !document.querySelector('.soupir-modal-backdrop') && !document.body.classList.contains('soupir-modal-open');
            return result;
        })()`)})`,
        returnByValue: true
    });
    const modalInfo = modalCheck.result?.value || {};
    if (!modalInfo.present || modalInfo.ariaModal !== "true" || !modalInfo.bodyLocked || !modalInfo.closed) {
        throw new Error("Real browser modal open/close integration failed.");
    }

    /* Counter-audit 0.1.209 N2: a real i18nlink click must charge once;
     * rerendering or loading the same passage must never charge again.
     * v238: yield past the actual click guard after each passage change. */
    const quarantineAction = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            Engine.play('QuarantineCallGuard');
            setup.PlayerState.set('guardAttitude',0);
            setup.PlayerState.set('stress',35);
            const clickDemand=()=>document.querySelector('a[data-soupir-i18n-key="guard.demandRelease"]')?.click();
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            clickDemand();
            const afterClick={passage:State.passage,attitude:setup.PlayerState.get('guardAttitude'),stress:setup.PlayerState.get('stress')};
            Engine.show();
            const afterRender={attitude:setup.PlayerState.get('guardAttitude'),stress:setup.PlayerState.get('stress')};
            const saved=Save.slots.save(0,'Prologue idempotence');
            const loaded=saved && Save.slots.load(0);
            const afterLoad={attitude:setup.PlayerState.get('guardAttitude'),stress:setup.PlayerState.get('stress')};
            Engine.play('QuarantineCallGuard');
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            clickDemand();
            const afterSecondChoice={attitude:setup.PlayerState.get('guardAttitude'),stress:setup.PlayerState.get('stress')};
            return {afterClick,afterRender,saved,loaded,afterLoad,afterSecondChoice};
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const action = quarantineAction.result?.value || {};
    if (action.afterClick?.passage !== 'QuarantineDemandRelease'
        || action.afterClick?.attitude !== -1 || action.afterClick?.stress !== 37
        || action.afterRender?.attitude !== -1 || action.afterRender?.stress !== 37
        || !action.saved || !action.loaded
        || action.afterLoad?.attitude !== -1 || action.afterLoad?.stress !== 37
        || action.afterSecondChoice?.attitude !== -1 || action.afterSecondChoice?.stress !== 37) {
        throw new Error('Counteraudit N2 prologue penalties were repeated/lost on render or save-load: '+JSON.stringify(action));
    }

    /* E9 / v0.1.213: verify the real SugarCube 2.30 manual-save cycle
     * restores event-selection RNG, even when the browser-only volatile seed
     * changes between attempts.  This checks the SHIPPED engine, not mocks. */
    const eventReloadCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const defs = [
                { id:'e9-browser-a', family:'e9-browser-a', weight:1 },
                { id:'e9-browser-b', family:'e9-browser-b', weight:2 },
                { id:'e9-browser-c', family:'e9-browser-c', weight:3 }
            ];
            const baseCounter = Number(setup.RNG.ensure().counters['context-event-selection'] || 0);
            const saved = Save.slots.save(2,'E9 deterministic encounter');
            if (!saved) return { saved:false };
            const sequences=[];
            const counters=[];
            for (let run=0;run<8;run++) {
                if (!Save.slots.load(2)) return { saved:true, loaded:false, run };
                setup.RNG._volatileState = { seed:'new-browser-seed-'+run, counters:{} };
                const order=setup.ContextEvents.weightedOrder(defs,{source:'travel',locationId:10}).map(d=>d.id);
                sequences.push(order);
                counters.push(setup.RNG.ensure().counters['context-event-selection']);
            }
            return {
                saved,loaded:true,distinct:new Set(sequences.map(JSON.stringify)).size,
                order:sequences[0],counters,expectedCounter:baseCounter+defs.length
            };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const eventReloadInfo = eventReloadCheck.result?.value || {};
    if (!eventReloadInfo.saved || !eventReloadInfo.loaded || eventReloadInfo.distinct !== 1
        || !Array.isArray(eventReloadInfo.counters) || eventReloadInfo.counters.length !== 8
        || eventReloadInfo.counters.some(counter => counter !== eventReloadInfo.expectedCounter)) {
        throw new Error(`Real-browser E9 event selection changed after reloading a manual save: ${JSON.stringify(eventReloadInfo)}`);
    }

    const layoutCheck = await call("Runtime.evaluate", {
        expression: `(() => {
            const summary = className => {
                const host = document.createElement('section');
                host.className = 'central-summary ' + className;
                for (let i = 0; i < 4; i += 1) {
                    const row = document.createElement('div');
                    row.className = 'central-info-row';
                    const label = document.createElement('span');
                    label.className = 'central-info-label';
                    label.textContent = 'Label ' + i;
                    const value = document.createElement('strong');
                    value.textContent = 'Value ' + i;
                    row.append(label, value);
                    host.appendChild(row);
                }
                document.body.appendChild(host);
                const hostStyle = getComputedStyle(host);
                const rowStyle = getComputedStyle(host.firstElementChild);
                const result = {
                    display: hostStyle.display,
                    gridTemplateColumns: hostStyle.gridTemplateColumns,
                    columns: hostStyle.gridTemplateColumns.split(/\\s+/).filter(Boolean).length,
                    rowDisplay: rowStyle.display,
                    rowJustify: rowStyle.justifyContent
                };
                host.remove();
                return result;
            };
            const dialog = document.createElement('section');
            dialog.className = 'soupir-modal inventory-modal';
            const inventory = document.createElement('div');
            inventory.className = 'soupir-modal-content inventory-screen';
            /* Since v0.3.76 the dossier window keeps a fixed height (90% of the
             * screen); fill it with more cards than fit, as a full bag does. */
            for (let i = 0; i < 16; i += 1) {
                const card = document.createElement('section');
                card.className = 'inventory-section';
                card.style.minHeight = '120px';
                inventory.appendChild(card);
            }
            dialog.appendChild(inventory);
            document.body.appendChild(dialog);
            const inventoryStyle = getComputedStyle(inventory);
            const inventoryResult = {
                overflowY: inventoryStyle.overflowY,
                scrollable: inventory.scrollHeight > inventory.clientHeight
            };
            dialog.remove();
            return {
                viewport: { width: window.innerWidth, height: window.innerHeight, narrow720: matchMedia('(max-width: 720px)').matches },
                barracks: summary('barracks-summary'),
                expedition: summary('expedition-summary'),
                upper: summary('upper-summary'),
                inventory: inventoryResult
            };
        })()`,
        returnByValue: true
    });
    const layoutInfo = layoutCheck.result?.value || {};
    for (const key of ["barracks", "expedition", "upper"]) {
        const entry = layoutInfo[key] || {};
        if (entry.columns !== 2 || entry.rowDisplay !== "flex" || entry.rowJustify !== "space-between") {
            throw new Error(`Real browser ${key} summary layout is not the expected two-pair title/value grid: ${JSON.stringify(entry)} viewport=${JSON.stringify(layoutInfo.viewport)}`);
        }
    }
    if (layoutInfo.inventory?.overflowY !== "auto" || !layoutInfo.inventory?.scrollable) {
        throw new Error("Real browser inventory modal is not vertically scrollable inside its frame.");
    }

    const passageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            /* The adult gate sends every passage back to Intro until the
             * player has confirmed their age, as a real player would. */
            localStorage.setItem(setup.AgeGate.STORAGE_KEY, "confirmed");
            setup.Economy.setTokens(50);
            setup.WorldState.setMapSeen(true);
            setup.WorldState.set('infirmaryAssessmentComplete', true);
            setup.WorldState.set('infirmaryStage', 'finished');
            const housing = setup.Housing.ensure();
            housing.assigned = true;
            housing.type = 'shared';
            setup.WorldState.setHousingStatus('shared');
            Engine.play('BastionCentralSquare');
            return true;
        })()`)})`,
        returnByValue: true
    });
    if (passageCheck.result?.value !== true) throw new Error("Could not enter the Central Square through SugarCube.");
    const centralReady = await waitFor(async () => {
        const result = await call("Runtime.evaluate", { expression: "!!document.querySelector('.central-square-screen .central-square-panel')", returnByValue: true });
        return result.result?.value === true;
    }, options.timeout);
    if (!centralReady) {
        const seen = await call("Runtime.evaluate", { expression: `JSON.stringify({ passage: SugarCube.State.passage, classes: Array.from(document.querySelectorAll("#passages [class]")).slice(0, 12).map(e => e.className).join(" | "), text: (document.querySelector("#passages")?.innerText || "").slice(0, 300) })`, returnByValue: true });
        throw new Error(`Real SugarCube passage navigation did not render the Central Square panel. Seen: ${seen.result?.value}`);
    }

    /* N8 / public DEBUG, checked against the real SugarCube DOM. The labels in
     * these panels come from JS renderers, not <<i18n>> macros. Preserve their
     * existing nodes, click listeners and all simulation state across all 4
     * languages. */
    const liveDistrictCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const outcomes = {};
            const verify = (passage, selector, key) => {
                Engine.play(passage);
                const panel = document.querySelector(selector);
                if (!panel) return {error:'panel missing'};
                const before = JSON.stringify(State.variables);
                const moment = State.active;
                const originalButton = panel.querySelector('button');
                const intro = passage === 'BastionLowerDistrict' ? document.querySelector('.lower-district-introduction') : null;
                const introKey = intro ? 'lower.description.' + (Number(setup.LowerDistrict.ensure().currentDescriptionIndex) + 1) : null;
                const expected = Object.entries(setup.languageDefinitions).map(([name, definition]) => {
                    setup.setLanguage(name);
                    return { name, code: definition.code,
                        found: panel.textContent.includes(setup.translations[definition.code][key]),
                        introTranslated: !intro || intro.textContent.includes(setup.translations[definition.code][introKey]),
                        samePanel: document.querySelector(selector) === panel,
                        sameButton: !originalButton || panel.querySelector('button') === originalButton,
                        sameState: JSON.stringify(State.variables) === before,
                        sameMoment: State.active === moment,
                        samePassage: State.passage === passage };
                });
                setup.setLanguage('English');
                return {expected};
            };
            outcomes.central = verify('BastionCentralSquare', '.central-square-panel', 'central.group.market');
            outcomes.lower = verify('BastionLowerDistrict', '.lower-district-panel', 'lower.group.district');
            settings.soupirDebug = true; // simulate legacy preference in a public build
            outcomes.debug = { devBuild: setup.DEVELOPER_TOOLS,
                enabled: setup.Debug.enabled(), hasMenu: !!document.querySelector('.sidebar-debug-menu') };
            settings.soupirDebug = false;
            return outcomes;
        })()`)})`,
        returnByValue: true
    });
    const liveDistrictInfo = liveDistrictCheck.result?.value || {};
    for (const district of ['central', 'lower']) {
        const result = liveDistrictInfo[district] || {};
        if (result.error || !Array.isArray(result.expected) || result.expected.length !== 4
            || result.expected.some(item => !item.found || !item.introTranslated || !item.samePanel || !item.sameButton
                || !item.sameState || !item.sameMoment || !item.samePassage)) {
            throw new Error(`N8 live ${district} translation failed: ${JSON.stringify(result)}`);
        }
    }
    if (liveDistrictInfo.debug?.devBuild !== false || liveDistrictInfo.debug?.enabled !== false
        || liveDistrictInfo.debug?.hasMenu !== false) {
        throw new Error(`Public DEBUG is still accessible: ${JSON.stringify(liveDistrictInfo.debug)}`);
    }
    console.log('N8 live district translations: Central Square + Lower District, 4 languages, state unchanged.');
    await call("Runtime.evaluate", { expression: 'SugarCube.Engine.play(\"BastionCentralSquare\")', returnByValue: true });

    /* v206 on the actual SugarCube engine, not just the Node fixture. Derived
     * appearance profiles must remain accessible across history snapshots. */
    const npcCompactResult = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const population = setup.NPC.ensurePopulation();
            const person = population[0];
            const prefs = setup.NPC.ensureAppearancePreferences(person);
            const expanded = JSON.parse(JSON.stringify(State.variables));
            expanded.npcPopulation[0].appearancePreferences = JSON.parse(JSON.stringify(prefs));
            const simulatedV205 = {
                bastionSaveFormat: setup.SAVE_FORMAT.marker,
                bastionSaveFormatVersion: setup.SAVE_FORMAT.version,
                state: { index: 0, history: [{ title: State.passage, variables: expanded }] }
            };
            Config.saves.onLoad(simulatedV205);
            const compacted = !Object.hasOwn(simulatedV205.state.history[0].variables.npcPopulation[0], 'appearancePreferences');
            return { count: population.length, originallyCompact: !Object.hasOwn(person, 'appearancePreferences'),
                compacted, profileVersion: prefs.version, allCompact: population.every(p => !Object.hasOwn(p, 'appearancePreferences')) };
        })()`)})`,
        returnByValue: true
    });
    const npcCompactInfo = npcCompactResult.result?.value || {};
    if (npcCompactInfo.count !== 180 || !npcCompactInfo.originallyCompact || !npcCompactInfo.compacted
        || !npcCompactInfo.allCompact || npcCompactInfo.profileVersion !== 3) {
        throw new Error(`Real SugarCube NPC v206 persistence integration failed: ${JSON.stringify(npcCompactInfo)}`);
    }

    const drugEventCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const definition = setup.ContextEvents.definition('drug_hidden_flask');
            if (!definition) return { present: false, reason: 'definition' };
            const instance = setup.ContextEvents.createInstance(definition, {
                source: 'wait', locationId: 4, passage: 'BastionCentralSquare', elapsedMinutes: 30
            });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            const before = setup.Drugs.inventoryDoseCount();
            definition.open(instance);
            const modal = document.querySelector('.context-event-modal.drug_hidden_flask');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const take = buttons.find(button => button.textContent.trim() === setup.t('drugs.event.cache.take'));
            /* A real player cannot click within the misclick guards that follow
             * a timed action or a newly opened window; this script is faster. */
            setup.DistrictUI._timedActionUntil248 = 0;
            setup.GameModal._transitionUntil = 0;
            if (take) take.click();
            const after = setup.Drugs.inventoryDoseCount();
            const resultModal = document.querySelector('.context-event-result-modal');
            const openModals = [...document.querySelectorAll('.soupir-modal')].map(element => element.className);
            setup.GameModal.close({ silent: true });
            state.activeEvent = null;
            state.pendingEvent = null;
            state.resolving = false;
            return {
                present: !!modal,
                actions: buttons.length,
                tookDose: after === before + 1,
                result: !!resultModal,
                eventCount: setup.DrugEvents && setup.DrugEvents.EVENT_IDS ? setup.DrugEvents.EVENT_IDS.length : 0,
                labels: buttons.map(button => button.textContent.trim()), foundTake: !!take, before, after,
                openModals
            };
        })()`)})`,
        returnByValue: true
    });
    const drugEventInfo = drugEventCheck.result?.value || {};
    if (!drugEventInfo.present || drugEventInfo.actions < 3 || !drugEventInfo.tookDose || !drugEventInfo.result || drugEventInfo.eventCount !== 12) {
        throw new Error(`Real browser drug contextual-event integration failed: ${JSON.stringify(drugEventInfo)}`);
    }

    const barracksDailyCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            setup.WorldState.setLocationId(1);
            const adults = setup.NPC.ensurePopulation().filter(person => person && person.alive && Number(person.age) >= 18).slice(0, 3);
            adults.forEach(person => { person.state.currentLocation = 1; person.state.currentVenue = null; person.state.activity = 'resting'; });
            const definition = setup.ContextEvents.definition('barracks_bench_scrap');
            if (!definition) return { present: false, reason: 'definition' };
            const instance = setup.ContextEvents.createInstance(definition, { source: 'travel', locationId: 1, passage: 'BastionEntranceBarracks' });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            definition.open(instance);
            const modal = document.querySelector('.soupir-modal.barracks-daily-bench-modal');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const text = modal ? modal.textContent : '';
            setup.GameModal.close({ silent: true });
            state.activeEvent = null; state.pendingEvent = null; state.resolving = false;
            setup.WorldState.setLocationId(4);
            return { present: !!modal, actions: buttons.length, foot: /foot|pied|pie|láb/i.test(text), bench: /bench|banc|banco|pad/i.test(text) };
        })()`)})`,
        returnByValue: true
    });
    const barracksDailyInfo = barracksDailyCheck.result?.value || {};
    if (!barracksDailyInfo.present || barracksDailyInfo.actions < 3 || !barracksDailyInfo.foot || !barracksDailyInfo.bench) {
        throw new Error(`Real-browser Entrance/Barracks daily-event integration failed: ${JSON.stringify(barracksDailyInfo)}`);
    }

    const serialKillerCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            setup.WorldState.setLocationId(13);
            const definition = setup.ContextEvents.definition('serial_upper_body');
            if (!definition) return { present: false, reason: 'definition' };
            const before = setup.SerialKiller.clueCount();
            const instance = setup.ContextEvents.createInstance(definition, { source: 'travel', locationId: 13, passage: 'BastionUpperDistrict' });
            if (!instance) return { present: false, reason: 'instance' };
            const state = setup.ContextEvents.ensure();
            state.activeEvent = instance;
            definition.open(instance);
            const modal = document.querySelector('.serial-upper-modal');
            const buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const text = modal ? modal.textContent : '';
            const after = setup.SerialKiller.clueCount();
            const thread = setup.ContextEvents.thread(setup.SerialKiller.THREAD_ID);
            setup.GameModal.close({ silent: true });
            state.activeEvent = null; state.pendingEvent = null; state.resolving = false;
            setup.WorldState.setLocationId(4);
            return {
                present: !!modal,
                actions: buttons.length,
                clueAdded: after === before + 1,
                bodyRecorded: !!thread && Array.isArray(thread.bodyIds) && thread.bodyIds.includes('upper'),
                hasCrowd: /crowd|attroupement|multitud|tömeg/i.test(text)
            };
        })()`)})`,
        returnByValue: true
    });
    const serialKillerInfo = serialKillerCheck.result?.value || {};
    if (!serialKillerInfo.present || serialKillerInfo.actions < 2 || !serialKillerInfo.clueAdded || !serialKillerInfo.bodyRecorded || !serialKillerInfo.hasCrowd) {
        throw new Error(`Real-browser serial-killer Upper District integration failed: ${JSON.stringify(serialKillerInfo)}`);
    }

    const drugDebtFightCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const network = setup.Clandestine.network('streetDealers');
            if (!network) return { started: false, reason: 'network' };
            network.debt = 12;
            setup.Clandestine.discoverNetwork('streetDealers', 'browserSmoke', null);
            const collector = setup.DrugEvents.collectionActor('streetDealers', 10);
            if (!collector) return { started: false, reason: 'collector' };
            const instance = {
                instanceId: 'browser-drug-debt', eventId: 'drug_debt_collection', family: 'drug_debt',
                networkId: 'streetDealers', debt: 12, actorIds: [collector.id]
            };
            const started = setup.DrugEvents.startDebtCollectionFight(instance);
            const modal = document.querySelector('.fight-minigame-modal');
            const context = setup.FightMinigame._session && setup.FightMinigame._session.context;
            setup.FightMinigame.finish('win');
            const thread = setup.ContextEvents.thread(setup.DrugEvents.retaliationThreadId('streetDealers'));
            const result = document.querySelector('.context-event-result-modal');
            const actorCount = thread && Array.isArray(thread.actorIds) ? thread.actorIds.length : 0;
            const delayed = !!thread && Number(thread.readyMinute) >= setup.WorldState.absoluteMinute() + 360;
            setup.GameModal.close({ silent: true });
            setup.DrugEvents.closeDebtRetaliation('streetDealers', 'browserSmoke');
            network.debt = 0;
            return { started, modal: !!modal, context, actorCount, delayed, result: !!result };
        })()`)})`,
        returnByValue: true
    });
    const drugDebtFightInfo = drugDebtFightCheck.result?.value || {};
    if (!drugDebtFightInfo.started || !drugDebtFightInfo.modal || drugDebtFightInfo.context !== 'drugDebtCollection' || drugDebtFightInfo.actorCount !== 3 || !drugDebtFightInfo.delayed || !drugDebtFightInfo.result) {
        throw new Error(`Real-browser drug debt fight escalation failed: ${JSON.stringify(drugDebtFightInfo)}`);
    }

    const drugGiftCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({ silent: true });
            const adult = setup.Drugs.ensureNPCProfiles().find(person => person && person.alive && Number(person.age) >= 18 && (!setup.NPC.isStoryUnavailable || !setup.NPC.isStoryUnavailable(person)) && !person.state?.investigationMissing && setup.Drugs.ensureNPCProfile(person).eligible && setup.NPC.conversationAvailability(person).available);
            if (!adult) return { opened: false, reason: 'adult' };
            adult.state.currentLocation = setup.WorldState.locationId();
            adult.state.currentVenue = null;
            adult.state.activity = 'resting';
            Object.assign(setup.Reputation.individual.ensure(adult), { familiarity: 60, affinity: 55, trust: 50, respect: 25, resentment: 0 });
            Object.assign(setup.Drugs.ensureNPCProfile(adult), { use: 'dependent', dependence: 80, stance: 'neutral', hypocrisy: false });
            /* This smoke targets the gift flow itself. A deterministic opportunistic
               initiative may otherwise pre-empt the ordinary conversation menu,
               which is valid gameplay but makes this integration check test the
               wrong feature. Mark today's initiative slot as already consumed. */
            setup.SocialActions.ensureProfile(adult).memory.lastNpcInitiativeDay = setup.SocialActions.day();
            setup.Inventory.addItem('myceliumWaterFlask', { silent: true, ignoreCapacity: true });
            setup.Drugs.registerCarriedDose({ quality: 'clean', sourceNetwork: 'streetDealers' });
            const before = setup.Drugs.inventoryDoseCount();
            const originalReaction = setup.Clandestine.playerDrugGiftReaction;
            setup.Clandestine.playerDrugGiftReaction = () => 'accept';
            setup.GameModal.openConversation(adult.id);
            let modal = document.querySelector('.conversation-modal');
            let buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const giftMenu = buttons.find(button => button.textContent.trim() === setup.t('social.gift'));
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            if (giftMenu) giftMenu.click();
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            modal = document.querySelector('.conversation-modal');
            buttons = modal ? [...modal.querySelectorAll('button')] : [];
            const expected = setup.t('drugs.gift.option', { quality: setup.t('drugs.quality.clean'), count: 1 });
            const waterGift = buttons.find(button => button.textContent.trim() === expected);
            if (waterGift) waterGift.click();
            const after = setup.Drugs.inventoryDoseCount();
            const response = document.querySelector('.conversation-opening')?.textContent || '';
            setup.Clandestine.playerDrugGiftReaction = originalReaction;
            setup.GameModal.close({ silent: true });
            return { opened: !!giftMenu, qualityChoice: !!waterGift, transferred: after === before - 1, response: response.includes('know me well') || response.includes('For me?'),
                npcId: adult.id, modalText: String(modal?.textContent||'').slice(0, 220),
                giftLabels: buttons.map(b=>b.textContent.trim()).slice(0, 12),
                npcInitiative: !!setup.SocialActions.activeNpcInitiative(adult),
                talkMode: setup.ConversationProviders.mode(adult, {}, {playerLocation: setup.WorldState.locationId()})?.preemptActive || false };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    if (drugGiftCheck.exceptionDetails) console.error('DRUG_GIFT_EVAL_EXCEPTION', JSON.stringify(drugGiftCheck.exceptionDetails));
    const drugGiftInfo = drugGiftCheck.result?.value || {};
    if (!drugGiftInfo.opened || !drugGiftInfo.qualityChoice || !drugGiftInfo.transferred || !drugGiftInfo.response) {
        throw new Error(`Real-browser drug gift conversation integration failed: ${JSON.stringify(drugGiftInfo)}`);
    }

    const debtCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const before = setup.Economy.tokens();
            const state = setup.Survival.ensure({ skipRecovery: true });
            state.medicalDebt.amount = 0;
            state.medicalDebt.deadlineMinute = 0;
            const expectedDebt = setup.Survival.rescueDebtCharge(1, setup.WorldState.currentDay());
            setup.Survival.chargeRescueDebt(1);
            const host = document.createElement('div');
            host.id = 'browser-smoke-infirmary';
            document.body.appendChild(host);
            setup.InfirmaryDistrict.renderPanel(host);
            const buttons = [...host.querySelectorAll('button')];
            const pay5 = buttons.find(button => /5/.test(button.textContent));
            const debtBefore = setup.Survival.medicalDebt().amount;
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            if (pay5) pay5.click();
            const result = {
                expectedDebt,
                debtBefore,
                debtAfter: setup.Survival.medicalDebt().amount,
                tokensBefore: before,
                tokensAfter: setup.Economy.tokens(),
                rendered: host.textContent.includes(String(debtBefore)),
                payButton: !!pay5
            };
            host.remove();
            /* Settle the test debt (tokens added first, so the balance is
             * unchanged): its deadline is already past, and the game rightly
             * expels a debtor once time moves on in later checks. */
            setup.Economy.changeTokens(setup.Survival.medicalDebt().amount);
            setup.Survival.payMedicalDebt();
            return result;
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const debtInfo = debtCheck.result?.value || {};
    if (!debtInfo.rendered || !debtInfo.payButton || debtInfo.debtBefore !== debtInfo.expectedDebt
        || debtInfo.debtBefore < 5 || debtInfo.debtAfter !== debtInfo.debtBefore - 5
        || debtInfo.tokensAfter !== debtInfo.tokensBefore - 5) {
        throw new Error(`Real-browser infirmary-debt payment flow failed: ${JSON.stringify(debtInfo)}`);
    }

    const marketCreditCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.setClock(2, 10, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(0);
            const pressure = setup.EconomicPressure.ensure();
            pressure.debts = [];
            const market = setup.CentralSquare.ensure();
            market.stock.foodRation = Math.max(2, Number(market.stock.foodRation) || 0);
            const beforeFood = setup.Economy.supply('foodRations');
            const eligible = setup.CentralSquare.canBuyItemOnCredit('foodRation');
            const bought = eligible ? setup.CentralSquare.buyItemOnCredit('foodRation') : false;
            const debts = setup.EconomicPressure.debts();
            return {
                eligible, bought,
                foodDelta: setup.Economy.supply('foodRations') - beforeFood,
                debts: debts.length,
                creditor: debts[0] ? debts[0].creditorId : '',
                amount: debts[0] ? debts[0].amount : 0
            };
        })()`)})`,
        returnByValue: true
    });
    const marketCreditInfo = marketCreditCheck.result?.value || {};
    if (!marketCreditInfo.eligible || !marketCreditInfo.bought || marketCreditInfo.foodDelta !== 1 || marketCreditInfo.debts !== 1 || marketCreditInfo.creditor !== "centralMarket" || marketCreditInfo.amount <= 0) {
        throw new Error(`Real-browser essential-credit flow failed: ${JSON.stringify(marketCreditInfo)}`);
    }
    await sleep(150);

    const npcInitiativeCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.setClock(4, 14, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(0);
            setup.PlayerState.setHunger(72);
            const population = setup.NPC.ensurePopulation();
            const person = population.find(candidate => Number(candidate.age) >= 18 && setup.NPCInitiatives.personAvailable(candidate))
                || population.find(candidate => Number(candidate.age) >= 18);
            population.forEach(candidate => {
                candidate.state = candidate.state || {};
                candidate.state.currentLocation = candidate.id === person.id ? 4 : 10;
            });
            person.state.activity = 'resting';
            person.state.currentVenue = null;
            const relation = setup.Reputation.individual.ensure(person);
            relation.familiarity = 35; relation.affinity = 25; relation.trust = 25;
            person.behaviourProfile = {
                version: 1,
                dimensions: { opportunism: 15, loyalty: 88, vindictiveness: 10, riskTolerance: 40, dominance: 20, compassion: 94 },
                motivations: ['duty', 'affection', 'security']
            };
            const memory = setup.NPCMemory.ensure(person);
            memory.lastSpontaneousDay = null;
            const personalEconomy = setup.NPCEconomy.ensure(person);
            personalEconomy.foodStock = 1; personalEconomy.waterStock = 1; personalEconomy.lastHelpRequestDay = null;
            setup.SocialActions.ensureProfile(person).wallet = setup.NPCEconomy.target(person).center;
            const initiativeState = setup.NPCInitiatives.ensure();
            initiativeState.day = 4; initiativeState.count = 0;
            /* Deterministic renderer smoke: a live expedition/other story can
               make the first randomly generated adult unavailable, so force
               only the event selection during this isolated UI check.  Domain
               eligibility and initiative rules have separate Node tests. */
            const originalTypeFor = setup.NPCInitiatives.typeFor;
            let candidate;
            try {
                setup.NPCInitiatives.typeFor = candidate => candidate.id === person.id
                    ? { type: 'aid', priority: 999, aidKind: 'food' } : null;
                candidate = setup.NPCInitiatives.bestCandidate(4);
            } finally { setup.NPCInitiatives.typeFor = originalTypeFor; }
            const instance = { id: 'browser-npc-initiative', personId: person.id, initiativeType: 'aid', actorIds: [person.id] };
            const before = setup.NPCInitiatives.ensure().count;
            const opened = setup.NPCInitiatives.render(instance);
            const modal = document.querySelector('.soupir-modal.npc-initiative-aid');
            const buttons = modal ? [...modal.querySelectorAll('button')].length : 0;
            const afterFirst = setup.NPCInitiatives.ensure().count;
            setup.NPCInitiatives.render(instance);
            const afterSecond = setup.NPCInitiatives.ensure().count;
            setup.GameModal.close({ silent: true });
            return {
                candidateType: candidate && candidate.initiative ? candidate.initiative.type : '',
                opened, modal: !!modal, buttons, marked: instance.initiativeMarked === true,
                firstDelta: afterFirst - before, secondDelta: afterSecond - afterFirst
            };
        })()`)})`,
        returnByValue: true
    });
    const npcInitiativeInfo = npcInitiativeCheck.result?.value || {};
    if (npcInitiativeInfo.candidateType !== "aid" || !npcInitiativeInfo.opened || !npcInitiativeInfo.modal || npcInitiativeInfo.buttons < 2 || !npcInitiativeInfo.marked || npcInitiativeInfo.firstDelta !== 1 || npcInitiativeInfo.secondDelta !== 0) {
        throw new Error(`Real-browser spontaneous NPC initiative flow failed: ${JSON.stringify(npcInitiativeInfo)}`);
    }

    const npcEconomyCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
            person.occupation = 'blacksmith';
            const profile = setup.SocialActions.ensureProfile(person);
            const economy = setup.NPCEconomy.ensure(person);
            profile.wallet = 0;
            economy.lastProcessedDay = 4;
            const target = setup.NPCEconomy.target(person);
            setup.NPCEconomy.processPersonDay(person, 5);
            const recovered = profile.wallet;
            economy.foodStock = 1;
            const beforeFood = setup.Economy.supply('foodRations');
            const granted = setup.NPCInitiatives.grantNeed(person, 'food', 2);
            return {
                targetMin: target.minimum, recovered,
                gradual: recovered >= 1 && recovered <= setup.NPCEconomy.MAX_DAILY_CASH_DRIFT && recovered < target.minimum,
                status: setup.NPCEconomy.cashStatus(person),
                granted, foodDelta: setup.Economy.supply('foodRations') - beforeFood,
                stockAfter: setup.NPCEconomy.stock(person, 'food')
            };
        })()`)})`,
        returnByValue: true
    });
    const npcEconomyInfo = npcEconomyCheck.result?.value || {};
    if (!npcEconomyInfo.gradual || npcEconomyInfo.status !== "broke" || npcEconomyInfo.granted !== 1 || npcEconomyInfo.foodDelta !== 1 || npcEconomyInfo.stockAfter !== 0) {
        throw new Error(`Real-browser NPC pseudo-economy flow failed: ${JSON.stringify(npcEconomyInfo)}`);
    }

    const npcHardshipStoryCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.WorldState.setClock(9, 13, 0);
            setup.WorldState.setLocationId(4);
            setup.Economy.setTokens(10);
            const person = setup.NPC.ensurePopulation().find(candidate => Number(candidate.age) >= 18);
            /* An arbitrarily generated occupation can have a zero cash target,
             * making the hardship label legitimately absent. Force a wage job
             * for this renderer test; the economy model has its own tests. */
            person.occupation = 'blacksmith';
            person.state = person.state || {};
            person.state.currentLocation = 4;
            const relation = setup.Reputation.individual.ensure(person);
            relation.familiarity = 25; relation.affinity = 10; relation.trust = 8;
            const profile = setup.SocialActions.ensureProfile(person);
            profile.wallet = 0;
            const economy = setup.NPCEconomy.ensure(person);
            economy.lastHelpRequestDay = null; economy.foodStock = 1; economy.waterStock = 1;
            setup.NPCMemory.ensure(person).favorsFromNpc = 0;
            const sign = setup.NPCEconomy.financialSign(person);
            const beforePlayer = setup.Economy.tokens();
            const beforeNpc = profile.wallet;
            const instance = { id: 'browser-npc-request-help', personId: person.id, initiativeType: 'requestHelp', requestKind: 'tokens', pressureKind: 'ordinary', amount: 3, actorIds: [person.id] };
            const opened = setup.NPCInitiatives.render(instance);
            const modal = document.querySelector('.soupir-modal.npc-initiative-requestHelp');
            const button = modal && modal.querySelector('button.is-highlighted');
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            if (button) button.click();
            const result = {
                sign: sign ? sign.status : '', skill: sign ? sign.skill : '', opened, modal: !!modal, button: !!button,
                playerDelta: setup.Economy.tokens() - beforePlayer, npcDelta: profile.wallet - beforeNpc,
                favors: setup.NPCMemory.favorsFromNpc(person), remembered: setup.NPCMemory.ensure(person).entries.some(entry => entry.type === 'playerHelpedNpc')
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const npcHardshipStoryInfo = npcHardshipStoryCheck.result?.value || {};
    if (npcHardshipStoryInfo.sign !== "broke" || !npcHardshipStoryInfo.opened || !npcHardshipStoryInfo.modal || !npcHardshipStoryInfo.button
        || npcHardshipStoryInfo.playerDelta !== -3 || npcHardshipStoryInfo.npcDelta !== 3 || npcHardshipStoryInfo.favors !== 1 || !npcHardshipStoryInfo.remembered) {
        throw new Error(`Real-browser NPC hardship-story flow failed: ${JSON.stringify(npcHardshipStoryInfo)}`);
    }

    const burnerWorldCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            let chosen = null;
            for (let dueDay = 14; dueDay <= 420 && !chosen; dueDay += 1) {
                const demand = setup.ExpeditionYard.generateBurnerDemand(dueDay, 90);
                const plan = setup.ExpeditionYard.generateBurnerRevisionPlan(dueDay, 90, demand);
                if (plan) chosen = { dueDay, plan };
            }
            if (!chosen) return { error: 'no-revision-cycle' };
            setup.WorldState.setClock(chosen.plan.day, 11, 0);
            setup.WorldState.setLocationId(2);
            const yard = setup.ExpeditionYard.ensure({ skipRelics: true });
            yard.burners.tension = 90;
            yard.burners.economicEvents = [];
            const tribute = setup.ExpeditionYard.ensureBurnerTributeState(yard);
            setup.ExpeditionYard.prepareBurnerTributeCycle(tribute, chosen.dueDay);
            setup.ExpeditionYard.announceBurnerTribute(tribute, 90);
            setup.ExpeditionYard.applyBurnerTributeRevision(tribute, chosen.plan.day);
            const gift = { food: 42, rondes: 10, water: 10, medicine: 4, fuel: 16, tools: 4, materials: 7 };
            setup.ExpeditionYard.recordBurnerEconomicEvent(yard, {
                id: 'browser-burner-distribution', day: chosen.plan.day, kind: 'distribution', severity: 3, gift
            });
            const host = document.createElement('div');
            document.body.appendChild(host);
            setup.ExpeditionYard.renderPanel(host);
            const notice = host.querySelector('.expedition-tribute-notice');
            const demand = host.querySelector('.expedition-tribute-demand');
            const revision = host.querySelector('.expedition-tribute-revision');
            const distribution = host.querySelector('.expedition-burner-distribution');
            const result = {
                dueDelta: chosen.dueDay - chosen.plan.day,
                direction: tribute.revision && tribute.revision.direction,
                notice: !!notice,
                demand: !!demand && demand.textContent.trim().length > 0,
                revision: !!revision && revision.textContent.trim().length > 0,
                distribution: !!distribution && distribution.textContent.trim().length > 0,
                announced: setup.ExpeditionYard.currentBurnerTribute().announced
            };
            host.remove();
            return result;
        })()`)})`,
        returnByValue: true
    });
    const burnerWorldInfo = burnerWorldCheck.result?.value || {};
    if (burnerWorldInfo.error || ![1, 2].includes(burnerWorldInfo.dueDelta) || burnerWorldInfo.direction !== "increase"
        || !burnerWorldInfo.notice || !burnerWorldInfo.demand || !burnerWorldInfo.revision || !burnerWorldInfo.distribution || !burnerWorldInfo.announced) {
        throw new Error(`Real-browser Burner tribute/world-pressure UI failed: ${JSON.stringify(burnerWorldInfo)}`);
    }

    const fanaticWorldCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.WorldState.set('bastionMapSeen', true);
            const day = Math.max(20, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 16, 0);
            setup.WorldState.setLocationId(2);
            const state = setup.AssemblyHouse.ensure();
            state.secret.initiated = false;
            delete setup.Sabotage.ensure().active.waterCistern;
            const originalTarget = setup.AssemblyHouse.pickFanaticTarget;
            const originalActor = setup.AssemblyHouse.pickFanaticActor;
            const originalUnitFrom = setup.RNG.unitFrom;
            let record = null;
            try {
                setup.AssemblyHouse.pickFanaticTarget = () => 'waterCistern';
                setup.AssemblyHouse.pickFanaticActor = actors => actors[0];
                setup.RNG.unitFrom = key => {
                    const text = String(key);
                    if (text.includes(':success:')) return 0;
                    if (text.includes(':detect:') || text.includes(':caught:')) return 0.99;
                    if (text.includes('damage-noticed')) return 0;
                    return 0.5;
                };
                record = setup.AssemblyHouse.runAutonomousFanaticOperation(state, day);
            } finally {
                setup.AssemblyHouse.pickFanaticTarget = originalTarget;
                setup.AssemblyHouse.pickFanaticActor = originalActor;
                setup.RNG.unitFrom = originalUnitFrom;
            }
            const effect = setup.Sabotage.get('waterCistern');
            const pressure = setup.EconomicPressure.ensure().influenceHistory.some(entry => entry.source === 'patientRootAutonomous' && String(entry.id).includes('waterCistern'));
            const person = setup.NPC.ensurePopulation().find(candidate => candidate && Number(candidate.age) >= 18);
            const opened = record && person ? setup.AssemblyHouse.openFanaticRumor({
                incidentId: record.id, personId: person.id, targetId: record.targetId,
                status: record.status, caught: record.caught, success: record.success
            }) : false;
            const modal = document.querySelector('.soupir-modal.assembly-fanatic-rumor');
            const text = modal ? modal.textContent : '';
            const result = {
                autonomous: !!record && record.success && !state.secret.initiated,
                source: effect ? effect.source : '',
                pressure, publicKnown: !!(record && record.publicKnown),
                opened, modal: !!modal, uncertain: text.trim().length > 0,
                marked: !!(record && state.secret.autonomy.rumorMarkers[record.id])
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const fanaticWorldInfo = fanaticWorldCheck.result?.value || {};
    if (!fanaticWorldInfo.autonomous || fanaticWorldInfo.source !== "patientRootAutonomous" || !fanaticWorldInfo.pressure
        || !fanaticWorldInfo.publicKnown || !fanaticWorldInfo.opened || !fanaticWorldInfo.modal || !fanaticWorldInfo.uncertain || !fanaticWorldInfo.marked) {
        throw new Error(`Real-browser autonomous Patient Root world flow failed: ${JSON.stringify(fanaticWorldInfo)}`);
    }

    const fanaticPlayerMissionCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const day = Math.max(30, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 12, 0);
            setup.WorldState.setLocationId(8);
            setup.NPC.ensurePopulation();
            const state = setup.AssemblyHouse.ensure();
            state.secret.initiated = true;
            state.secret.cellTrust = Math.max(50, Number(state.secret.cellTrust) || 0);
            const giverId = state.secret.fanaticNpcIds.find(id => {
                const person = setup.NPC.personById(id);
                return person && person.alive && Number(person.age) >= 18;
            });
            const giver = setup.NPC.personById(giverId);
            delete setup.Sabotage.ensure().active.forgeBellows;
            const councilBefore = setup.CouncilHouse.ensure();
            const incidentBefore = councilBefore.investigations.sabotage.incidents.length;
            state.secret.orders.pending = null;
            state.secret.orders.active = {
                id: 'forgeBellows', status: 'active', acceptedDay: day, earliestDay: day, deadlineDay: day + 3,
                giverId, attempts: 0, preparations: {}, methodId: null,
                successBonus: 0, detectionModifier: 0, outcome: null, discovered: false, partial: false
            };
            state.secret.autonomy.playerOrderReserved = true;
            const host = document.createElement('div');
            host.id = 'browser-fanatic-player-mission';
            document.body.appendChild(host);
            const originalRefresh = setup.AssemblyHouse.refresh;
            const originalSkill = setup.AssemblyHouse.skill;
            const originalInt = setup.RNG.int;
            const originalNext = setup.RNG.next;
            const originalModifier = setup.Difficulty.rollModifier;
            const originalConfirm = setup.Survival.confirmRiskyActivity;
            let initialMethods = 0;
            let initialPreparations = 0;
            let giverVisible = false;
            let windowVisible = false;
            let selected = false;
            let executeButton = false;
            try {
                setup.AssemblyHouse.refresh = () => {
                    host.replaceChildren();
                    setup.AssemblyHouse.renderSabotagePanel(host, 8, 'BrowserSmoke');
                    return true;
                };
                setup.AssemblyHouse.refresh();
                initialMethods = host.querySelectorAll('.assembly-method-card').length;
                initialPreparations = Math.max(0, host.querySelectorAll('button').length - initialMethods - 1);
                const initialText = host.textContent || '';
                giverVisible = !!giver && initialText.includes(setup.World.personName(giver));
                windowVisible = initialText.includes(setup.GameCalendar.formatDate(day)) && initialText.includes(setup.GameCalendar.formatDate(day + 3));
                const methodButton = host.querySelector('.assembly-method-card button');
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                if (methodButton) methodButton.click();
                selected = !!state.secret.orders.active.methodId;
                executeButton = !!host.querySelector('button.is-dangerous:not([disabled])');

                setup.AssemblyHouse.skill = () => 0;
                setup.RNG.int = () => 1;
                setup.RNG.next = () => 0;
                setup.Difficulty.rollModifier = () => 0;
                setup.Survival.confirmRiskyActivity = (duration, options, callback) => { callback(); return true; };
                const execute = host.querySelector('button.is-dangerous:not([disabled])');
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                if (execute) execute.click();
            } finally {
                setup.AssemblyHouse.refresh = originalRefresh;
                setup.AssemblyHouse.skill = originalSkill;
                setup.RNG.int = originalInt;
                setup.RNG.next = originalNext;
                setup.Difficulty.rollModifier = originalModifier;
                setup.Survival.confirmRiskyActivity = originalConfirm;
            }
            const active = setup.AssemblyHouse.ensure().secret.orders.active;
            const councilAfter = setup.CouncilHouse.ensure();
            const incident = councilAfter.investigations.sabotage.incidents.at(-1);
            const caseRecord = setup.CouncilHouse.currentCases().find(entry => entry && entry.templateId === 'cutPipes' && entry.status === 'open' && incident && Array.isArray(entry.incidentIds) && entry.incidentIds.includes(incident.id));
            const result = {
                initialMethods,
                initialPreparations,
                giverVisible,
                windowVisible,
                selected,
                executeButton,
                failedIncident: !!incident && incident.outcome === 'failedAttempt',
                discoveredIncident: !!incident && incident.discovered === true,
                noFakeDamage: setup.Sabotage.get('forgeBellows') === null,
                newIncident: councilAfter.investigations.sabotage.incidents.length === incidentBefore + 1,
                incidentTarget: incident ? incident.targetId : '',
                incidentOutcome: incident ? incident.outcome : '',
                councilCase: !!caseRecord,
                operationConsumed: state.secret.autonomy.playerOrderReserved === false && Number(state.secret.autonomy.lastActionDay) === day && Number(state.secret.autonomy.nextActionDay) >= day + 6
            };
            host.remove();
            return result;
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const fanaticPlayerMissionInfo = fanaticPlayerMissionCheck.result?.value || {};
    if (fanaticPlayerMissionInfo.initialMethods !== 2 || fanaticPlayerMissionInfo.initialPreparations < 2
        || !fanaticPlayerMissionInfo.giverVisible || !fanaticPlayerMissionInfo.windowVisible || !fanaticPlayerMissionInfo.selected
        || !fanaticPlayerMissionInfo.executeButton || !fanaticPlayerMissionInfo.failedIncident || !fanaticPlayerMissionInfo.discoveredIncident
        || !fanaticPlayerMissionInfo.noFakeDamage || !fanaticPlayerMissionInfo.newIncident
        || fanaticPlayerMissionInfo.incidentTarget !== "forgeBellows" || fanaticPlayerMissionInfo.incidentOutcome !== "failedAttempt"
        || !fanaticPlayerMissionInfo.councilCase || !fanaticPlayerMissionInfo.operationConsumed) {
        throw new Error(`Real-browser Patient Root player mission/investigation flow failed: ${JSON.stringify(fanaticPlayerMissionInfo)}`);
    }

    const advancedInvestigationCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({ silent: true });
            const day = Math.max(44, Number(setup.WorldState.currentDay()) || 1);
            setup.WorldState.setClock(day, 9, 0);
            setup.WorldState.setLocationId(11);
            setup.NPC.ensurePopulation();
            const council = setup.CouncilHouse.ensure();
            council.inspectorCareer.grade = 2;
            council.inspectorCareer.standing = 10;
            const templateId = 'borrowedMedicine';
            const record = {
                id: 'browser-advanced-investigation', templateId, week: setup.CouncilHouse.caseWeek(), status: 'open',
                advanced: true, mode: 'station', minGrade: 2,
                actors: setup.CouncilHouse.buildAdvancedCaseActors(templateId, setup.CouncilHouse.caseWeek()),
                evidence: [], contradictions: [], interviews: {}, sceneChecks: {}, actionCount: 0, openedDay: day
            };
            council.caseBoard.week = setup.CouncilHouse.caseWeek();
            council.caseBoard.cases = [record];
            const originalResolve = setup.InteractionResolution.resolve;
            setup.InteractionResolution.resolve = () => ({ outcome: 'success', success: true, chance: 90, roll: 10 });
            const clickText = async text => {
                const button = Array.from(document.querySelectorAll('.soupir-modal button')).find(node => (node.textContent || '').trim() === text);
                if (!button) return false;
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                button.click();
                return true;
            };
            let caseModal = false;
            let summonedAtOffice = false;
            let witnessPopup = false;
            let firstQuestion = false;
            let secondQuestion = false;
            let porterDiag = null;
            let conclusionPopup = false;
            let reportFiled = false;
            let noImmediatePenalty = false;
            let bossFollowup = false;
            let delayedPenalty = false;
            try {
                setup.CouncilHouse.openAdvancedCase(record.id);
                caseModal = !!document.querySelector('.soupir-modal.council-advanced-case-modal')
                    && document.querySelectorAll('.council-witness-card').length >= 3;
                const witnessIds = Object.entries(record.actors || {})
                    .filter(([key, value]) => key.endsWith('Id') && key !== 'incidentId' && value)
                    .map(([, value]) => value);
                const presentIds = new Set((setup.NPC.presentAt(11, { includePrivate: true }) || []).map(person => person.id));
                summonedAtOffice = witnessIds.length >= 3 && witnessIds.filter(id => presentIds.has(id)).length >= 3;

                const interviewButtons = Array.from(document.querySelectorAll('.council-witness-card button'));
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                if (interviewButtons[0]) interviewButtons[0].click();
                witnessPopup = !!document.querySelector('.soupir-modal.council-advanced-interview-modal');
                const question = document.querySelector('.soupir-modal.council-advanced-interview-modal .central-action-list button:not(.is-cancel)');
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                if (question) { question.click(); firstQuestion = record.actionCount === 1; }
                setup.GameModal.close({ silent: true });
                // The modal click guard can outlive a silent close. The old
                // test sometimes tried to open the second witness while the
                // first transition was still locked (v025 intermittent QA).
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                setup.CouncilHouse.summonStationWitnesses(record, 720);
                setup.CouncilHouse.openStationWitness(record.id, 'porter');
                const porterQuestion = document.querySelector('.soupir-modal.council-advanced-interview-modal .central-action-list button:not(.is-cancel)');
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                const porterModal = document.querySelector('.soupir-modal.council-advanced-interview-modal');
                porterDiag = { found: !!porterQuestion, modal: !!porterModal, before: record.actionCount,
                    available: setup.CouncilHouse.advancedWitnessAvailable(record, 'porter'),
                    guard: [Math.round((setup.GameModal._transitionUntil || 0) - Date.now()), Math.round((setup.DistrictUI._timedActionUntil248 || 0) - Date.now())],
                    clockSkew: Math.round(Date.now() - (performance.timeOrigin + performance.now())),
                    porter: (() => { const p = setup.CouncilHouse.casePerson(record.actors.porterId); return p && { age: p.age, alive: p.alive, loc: p.state?.currentLocation, venue: p.state?.currentVenue, activity: p.state?.activity, summonedLoc: p.state?.investigationSummonedLocationId, summonedLeft: (p.state?.investigationSummonedUntil || 0) - setup.WorldState.absoluteMinute(), keys: Object.keys(p.state || {}).filter(k => /hosp|infirm|custody|jail|away|expedition|absent|injur|sick|hidden/i.test(k)).map(k => k + '=' + JSON.stringify(p.state[k]).slice(0, 40)) }; })(),
                    playerLoc: setup.WorldState.locationId(), hour: setup.WorldState.currentHour(),
                    text: (porterModal?.textContent || '').replace(/\s+/g, ' ').slice(0, 240) };
                if (porterQuestion) { porterQuestion.click(); secondQuestion = record.actionCount === 2; }
                porterDiag.after = record.actionCount;
                porterDiag.afterText = (document.querySelector('.soupir-modal.council-advanced-interview-modal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 160);
                setup.GameModal.close({ silent: true });
                await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                setup.CouncilHouse.openAdvancedConclusion(record.id);
                conclusionPopup = !!document.querySelector('.soupir-modal.council-advanced-conclusion-modal')
                    && (document.querySelector('.soupir-modal.council-advanced-conclusion-modal')?.textContent || '').includes(setup.t('council.investigator.advanced.conclusionWarning'));
                const wrongLabel = setup.t('council.investigator.advanced.borrowedMedicine.conclusion.accusePorter', setup.CouncilHouse.advancedCaseValues(record));
                const beforeStanding = council.inspectorCareer.standing;
                await clickText(wrongLabel);
                reportFiled = record.status === 'closed' && council.lastResult && council.lastResult.key === 'council.investigator.advanced.reportFiled';
                noImmediatePenalty = council.inspectorCareer.standing === beforeStanding + 1;

                const effect = council.advancedInvestigation.afterEffects.find(entry => entry.caseId === record.id);
                if (effect) {
                    setup.WorldState.setClock(effect.dueDay, 9, 0);
                    setup.WorldState.setLocationId(11);
                    const definition = setup.ContextEvents.definition('investigation_case_aftermath');
                    const instance = definition && setup.ContextEvents.createInstance(definition, { source: 'time', locationId: 11 });
                    if (definition && instance) definition.open(instance);
                    const modal = document.querySelector('.soupir-modal.context-event-modal');
                    bossFollowup = !!modal && (modal.textContent || '').includes(setup.t('council.investigator.aftermath.supervisorRebuke.title'));
                    const continueButton = modal && Array.from(modal.querySelectorAll('button')).find(node => (node.textContent || '').trim() === setup.t('context.event.continue'));
                    await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
                if (continueButton) continueButton.click();
                    const councilNow = setup.CouncilHouse.ensure();
                    const effectNow = councilNow.advancedInvestigation.afterEffects.find(entry => entry.id === effect.id);
                    delayedPenalty = !!effectNow && effectNow.resolved === true && councilNow.inspectorCareer.standing < beforeStanding;
                    setup.GameModal.close({ silent: true });
                }
            } finally {
                setup.InteractionResolution.resolve = originalResolve;
                setup.GameModal.close({ silent: true });
            }
            return { porterDiag, caseModal, summonedAtOffice, witnessPopup, firstQuestion, secondQuestion, conclusionPopup, reportFiled, noImmediatePenalty, bossFollowup, delayedPenalty, evidence: record.evidence.length };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const advancedInvestigationInfo = advancedInvestigationCheck.result?.value || {};
    if (!advancedInvestigationInfo.caseModal || !advancedInvestigationInfo.summonedAtOffice || !advancedInvestigationInfo.witnessPopup || !advancedInvestigationInfo.firstQuestion
        || !advancedInvestigationInfo.secondQuestion || !advancedInvestigationInfo.conclusionPopup || !advancedInvestigationInfo.reportFiled
        || !advancedInvestigationInfo.noImmediatePenalty || !advancedInvestigationInfo.bossFollowup || !advancedInvestigationInfo.delayedPenalty
        || advancedInvestigationInfo.evidence < 2) {
        throw new Error(`Real-browser advanced Council investigation flow failed: ${JSON.stringify(advancedInvestigationInfo)}`);
    }

    /* Real 2.30 persistence regression: a click inside an open modal must
       survive State.restore() (session/F5 analogue), and the manual-save hook
       must snapshot active changes even without passage navigation. */
    const modalPersistence = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({ silent: true });
            // The preceding Council tests may leave the wallet at its cap.
            // Reserve room for a genuine +7 change, then credit it back in
            // the modal: a no-op at the cap is not a persistence test.
            const beforeProbe = setup.Economy.tokens();
            setup.Economy.pay(Math.min(7, beforeProbe));
            const start = setup.Economy.tokens();
            const personRef = setup.PlayerState.character();
            setup.GameModal.open('Persistence probe', content => {
                const action = document.createElement('button');
                action.id = 'audit191-change-money';
                action.textContent = 'Apply';
                action.addEventListener('click', () => setup.Economy.credit(7));
                content.appendChild(action);
            });
            const button = document.querySelector('#audit191-change-money');
            if (!button) return { error: 'missing-modal-button' };
            await new Promise(resolve => setTimeout(resolve, Math.max(setup.GameModal.CLICK_TRANSITION_MS + 60, 1200)));
            button.click();
            const live = setup.Economy.tokens();
            const stale = State.marshalForSave();
            if (!stale.history || !stale.history[stale.index]) return { error: 'missing-history' };
            stale.history[stale.index].variables.money = -99;
            Config.saves.onSave({ state: stale });
            const manual = stale.history[stale.index].variables.money;
            setup.GameModal.close({ silent: true });
            const referencesRetained = personRef === setup.PlayerState.character();
            const committed = State.marshalForSave();
            const historyAmount = committed.history[committed.index].variables.money;
            State.unmarshalForSave(committed);
            const afterRestore = setup.Economy.tokens();
            return { start, live, manual, historyAmount, restored: true, afterRestore,
                referencesRetained, modalClosed: !document.querySelector('.soupir-modal-backdrop') };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const persistenceInfo = modalPersistence.result?.value || {};
    if (persistenceInfo.error || persistenceInfo.live !== persistenceInfo.start + 7
        || persistenceInfo.manual !== persistenceInfo.live
        || persistenceInfo.historyAmount !== persistenceInfo.live || !persistenceInfo.restored
        || persistenceInfo.afterRestore !== persistenceInfo.live || !persistenceInfo.referencesRetained || !persistenceInfo.modalClosed) {
        throw new Error(`Real SugarCube modal save/restore regression failed: ${JSON.stringify(persistenceInfo)}`);
    }

    /* Real Wikifier regression: untrusted saved names must be displayed as
       text, never interpreted as SugarCube macros or executable HTML. */
    const wikiInjectionCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const payload = '<<run State.variables.audit192Hacked = true>> <img src=x onerror=alert(1)> [[Bogus|Secret]]';
            const translated = setup.tWiki('creation.complete.archive', { name: payload });
            const div = document.createElement('div');
            $(div).wiki(translated);
            return {
                hacked: !!State.variables.audit192Hacked,
                injectedImages: div.querySelectorAll('img').length,
                injectedLinks: div.querySelectorAll('a').length,
                literalName: div.textContent.includes(payload),
                wikiSourceEscaped: !translated.includes('<<run') && translated.includes('&#60;&#60;')
            };
        })()`)})`,
        returnByValue: true
    });
    const wikiInfo = wikiInjectionCheck.result?.value || {};
    if (wikiInfo.hacked || wikiInfo.injectedImages || wikiInfo.injectedLinks || !wikiInfo.literalName || !wikiInfo.wikiSourceEscaped) {
        throw new Error(`Real Wikifier untrusted-name injection regression: ${JSON.stringify(wikiInfo)}`);
    }

    /* The homeless street-rest action must be reachable on the real Lower
       District page, rather than being an inaccessible backend function. */
    const streetRestCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({ silent: true });
            const housing = setup.Housing.ensure();
            housing.assigned = false;
            housing.type = 'none';
            setup.WorldState.setHousingStatus('none');
            Engine.play('BastionLowerDistrict');
            const text = document.querySelector('.lower-district-panel')?.textContent || '';
            return { present: !!document.querySelector('.lower-district-panel'),
                sleep4: text.includes(setup.t('housing.outside.action', { hours: 4 })),
                sleep6: text.includes(setup.t('housing.outside.action', { hours: 6 })),
                sleep8: text.includes(setup.t('housing.outside.action', { hours: 8 })) };
        })()`)})`,
        returnByValue: true
    });
    const streetInfo = streetRestCheck.result?.value || {};
    if (!streetInfo.present || !streetInfo.sleep4 || !streetInfo.sleep6 || !streetInfo.sleep8) {
        throw new Error(`Real Lower District street-sleep actions missing: ${JSON.stringify(streetInfo)}`);
    }

    const debtAfterMoveCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.PlayerState.set('housingEvictionDebt', 9);
            setup.Housing.configureResidence({type:'private', tenure:'rented', billing: {mode:'weekly', rate:7, periodDays:7, nextDueDay:15}});
            Engine.play('BastionLowerDistrict');
            const panel = document.querySelector('.lower-district-panel');
            return { housed: setup.Housing.ensure().assigned,
                debt: setup.Housing.evictionDebt(),
                debtButton: !!panel && (panel.textContent || '').includes(setup.t('housing.outside.payDebt', {amount:9})),
                noStreetSleep: !!panel && !(panel.textContent || '').includes(setup.t('housing.outside.action', { hours: 4 })) };
        })()`)})`,
        returnByValue: true
    });
    const debtAfterMoveInfo = debtAfterMoveCheck.result?.value || {};
    if (!debtAfterMoveInfo.housed || debtAfterMoveInfo.debt !== 9 || !debtAfterMoveInfo.debtButton || !debtAfterMoveInfo.noStreetSleep) {
        throw new Error(`Relocated player cannot settle old rent debt: ${JSON.stringify(debtAfterMoveInfo)}`);
    }

    /* One registered shift per day must be enforced by the real work button,
       not just by the Node career state machine. */
    const registeredShiftCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({silent:true});
            const state = setup.CentralSquare.ensure();
            state.activeCareer = 'market';
            state.marketCareer.grade = 0;
            state.marketCareer.lastWorkedDay = setup.WorldState.currentDay();
            Engine.play('BastionCentralSquare');
            const label = setup.t('central.action.workNow');
            const button = [...document.querySelectorAll('button')].find(element => element.textContent.trim() === label);
            return { present: !!button, disabled: !!button && button.disabled,
                day: setup.WorldState.currentDay(), alreadyWorked: state.marketCareer.lastWorkedDay };
        })()`)})`,
        returnByValue: true
    });
    const registeredShiftInfo = registeredShiftCheck.result?.value || {};
    if (!registeredShiftInfo.present || !registeredShiftInfo.disabled
        || registeredShiftInfo.day !== registeredShiftInfo.alreadyWorked) {
        throw new Error(`Real SugarCube registered-shift limit failed: ${JSON.stringify(registeredShiftInfo)}`);
    }

    /* The mobile layout check must start from a clean passage. Otherwise
       Council overlays left by earlier integration scenarios distort width. */
    await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify("(() => { setup.GameModal.close({silent:true}); Engine.play('BastionCentralSquare'); return true; })()")})`,
        returnByValue: true
    });
    await sleep(250);
    await call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(150);
    const mobileCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.openInventory();
            const modal = document.querySelector('.soupir-modal.inventory-modal');
            const content = modal && modal.querySelector('.soupir-modal-content');
            const rect = modal ? modal.getBoundingClientRect() : null;
            const result = {
                width: window.innerWidth,
                height: window.innerHeight,
                narrow720: matchMedia('(max-width: 720px)').matches,
                pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
                modalPresent: !!modal && !!content,
                modalOverflow: rect ? rect.right > window.innerWidth + 2 || rect.left < -2 : true,
                contentOverflowY: content ? getComputedStyle(content).overflowY : '',
                visualWidth: window.visualViewport ? window.visualViewport.width : null,
                documentWidth: document.documentElement.scrollWidth,
                wideElements: [...document.querySelectorAll('*')].map(element => {
                    const rect = element.getBoundingClientRect();
                    return { tag: element.tagName, id: element.id, cls: String(element.className || '').slice(0, 100), left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), scrollWidth: element.scrollWidth };
                }).filter(entry => entry.right > 392 || entry.width > 392 || entry.scrollWidth > 392).slice(0, 12)
            };
            setup.GameModal.close({ silent: true });
            return result;
        })()`)})`,
        returnByValue: true
    });
    const mobileInfo = mobileCheck.result?.value || {};
    const effectiveMobileWidth = Number(mobileInfo.visualWidth) || Number(mobileInfo.width) || 0;
    const chromiumLayoutGutter = Number(mobileInfo.width) - effectiveMobileWidth;
    // Chromium may report a layout viewport wider than its 390px visual
    // viewport with mobile emulation. Treat an actual overflow as a failure,
    // not the harmless difference between the two viewport measurements.
    if (effectiveMobileWidth < 385 || effectiveMobileWidth > 422 || chromiumLayoutGutter < -3 || chromiumLayoutGutter > 32
        || !mobileInfo.narrow720 || mobileInfo.pageOverflow || !mobileInfo.modalPresent || mobileInfo.modalOverflow) {
        throw new Error(`Mobile 390x844 browser smoke failed: ${JSON.stringify(mobileInfo)}`);
    }
    const mobileBooksCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const lib=setup.BookLibrary;
            lib.open();
            const overlay=document.querySelector('.soupir-books-overlay');
            const card=overlay?.querySelector('.soupir-books-card');
            const firstRect=card?.getBoundingClientRect();
            const grid=overlay?.querySelector('.soupir-books-grid');
            const initial={width:window.innerWidth, cardRight:firstRect?.right,
                cardLeft:firstRect?.left, columns:getComputedStyle(grid).gridTemplateColumns,
                pageOverflow:document.documentElement.scrollWidth>window.innerWidth+2};
            lib.renderContents('soupir-3');
            initial.chapters=overlay?.querySelectorAll('.soupir-books-chapter').length;
            initial.dialogFits=overlay?.querySelector('.soupir-books-dialog')?.getBoundingClientRect().right<=window.innerWidth+2;
            lib.close();
            return initial;
        })()`)})`,
        returnByValue: true
    });
    const mobileBooks = mobileBooksCheck.result?.value || {};
    if (Math.round(Number(mobileBooks.width)||0)!==390 || Number(mobileBooks.cardRight)>392
        || Number(mobileBooks.cardLeft)<-2 || mobileBooks.pageOverflow
        || mobileBooks.chapters!==15 || !mobileBooks.dialogFits) {
        throw new Error(`Books Library 390px layout failed: ${JSON.stringify(mobileBooks)}`);
    }
    await call("Emulation.clearDeviceMetricsOverride");

    /* Language E3 must not re-run a mutating passage's <<set>> macro.
       Exercise the real Wikifier after the general game and mobile checks,
       keeping the gameplay smoke's earlier state unchanged. */
    const liveLanguageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.GameModal.close({silent:true});
            Engine.play('QuarantineDemandRelease');
            const key = 'guard.demand.p2';
            const linkKey = 'guard.askTime';
            const textNode = document.querySelector('[data-soupir-i18n-key="' + key + '"]');
            const linkNode = document.querySelector('[data-soupir-i18n-key="' + linkKey + '"]');
            const before = { attitude: State.variables.guardAttitude,
                stress: State.variables.stress, passage: State.passage,
                turn: State.activeIndex, moment: State.history.length,
                originalText: textNode?.textContent || '', href: linkNode?.getAttribute('href') || '' };
            setup.setLanguage('Español');
            const after = { attitude: State.variables.guardAttitude,
                stress: State.variables.stress, passage: State.passage,
                turn: State.activeIndex, moment: State.history.length,
                text: textNode?.textContent || '', expected: setup.t(key),
                linkText: linkNode?.textContent || '', expectedLink: setup.t(linkKey),
                href: linkNode?.getAttribute('href') || '' };
            setup.setLanguage('English');
            return { before, after,
                restored: textNode?.textContent === setup.t(key),
                stillSameNode: textNode === document.querySelector('[data-soupir-i18n-key="' + key + '"]') };
        })()`)})`,
        returnByValue: true
    });
    const liveLanguage = liveLanguageCheck.result?.value || {};
    const langBefore = liveLanguage.before || {};
    const langAfter = liveLanguage.after || {};
    if (langBefore.attitude !== langAfter.attitude || langBefore.stress !== langAfter.stress
        || langBefore.passage !== langAfter.passage || langBefore.turn !== langAfter.turn
        || langBefore.moment !== langAfter.moment || !langBefore.originalText
        || langBefore.originalText === langAfter.text || langAfter.text !== langAfter.expected
        || langAfter.linkText !== langAfter.expectedLink || langAfter.href !== langBefore.href
        || !liveLanguage.restored || !liveLanguage.stillSameNode) {
        throw new Error(`Language changed gameplay or failed to retranslate live passage: ${JSON.stringify(liveLanguage)}`);
    }

    /* Real SugarCube Settings uses numeric option values, not difficulty IDs. */
    await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify("(() => { setup.setLanguage('Français'); UI.settings(); return true; })()")})`,
        returnByValue: true
    });
    await sleep(200);
    const difficultyLanguageCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            setup.Difficulty.localizeSettingsDialog();
            const select = document.querySelector('#setting-control-soupirdifficulty');
            const values = select ? [...select.options].map(option => ({value: option.value, label: option.textContent})) : [];
            const label = document.querySelector('label[for="setting-control-soupirdifficulty"]')?.textContent || '';
            return {present: !!select, values, label,
                selects: [...document.querySelectorAll('select')].map(element => ({id: element.id,options:[...element.options].map(option => option.value)})),
                dialogue: document.querySelector('#ui-dialog-body')?.textContent?.slice(0,160)};
        })()`)})`,
        returnByValue: true
    });
    const difficultyInfo = difficultyLanguageCheck.result?.value || {};
    await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify("(() => { Dialog.close(); setup.setLanguage('English'); return true; })()")})`,
        returnByValue: true
    });
    if (!difficultyInfo.present || difficultyInfo.values?.length !== 4 || difficultyInfo.values[0].value !== '0'
        || difficultyInfo.values[0].label !== 'Facile' || difficultyInfo.values[2].label !== 'Difficile'
        || difficultyInfo.label !== 'Difficulté') {
        throw new Error(`SugarCube 2.30 difficulty settings did not localize: ${JSON.stringify(difficultyInfo)}`);
    }

    /* É1: exercise real SugarCube gambling buttons and their financial effects.
       This is an isolated browser integration check, NOT the persistent-F5 test. */
    const casinoBrowserCheck = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({silent:true});
            setup.WorldState.setClock(12, 20, 0);
            setup.WorldState.setLocationId(13);
            setup.Economy.setTokens(200);
            const state = setup.UpperDistrict.ensure();
            state.temporaryAccess.source = 'guest';
            state.temporaryAccess.expiresAt = setup.WorldState.absoluteMinute() + 3000;
            const originalPerform = setup.UpperDistrict.perform;
            const originalRoll = setup.RNG.int;
            try {
                Engine.play('BastionUpperGamingHouse');
                const panel = document.querySelector('.upper-gaming-panel');
                const label = setup.t('upper.gaming.bet', {bet: 20});
                const matching = [...(panel?.querySelectorAll('button') || [])]
                    .filter(button => button.textContent.trim() === label);
                const button = matching.at(-1);
                if (!button || button.disabled) return {panel: !!panel, buttons: matching.length, enabled: !!button && !button.disabled};
                setup.UpperDistrict.perform = () => ({interrupted: false, elapsedMinutes: 30});
                setup.RNG.int = (min, max, channel) => {
                    if (min === 1 && max === 100 && channel === 'upper-gaming') return 1;
                    return originalRoll(min, max, channel);
                };
                const before = setup.Economy.tokens();
                await new Promise(resolve => setTimeout(resolve, 1200));
                button.click();
                const after = setup.Economy.tokens();
                const stakeRecorded = setup.UpperDistrict.ensure().gaming.totalWagered;
                const outcome = setup.UpperDistrict.ensure().gaming.lastResult?.key || '';
                setup.WorldState.setClock(13, 1, 45);
                const denied = setup.UpperDistrict.playGame('ledgerCards', 20);
                const afterDenied = setup.Economy.tokens();
                Engine.play('BastionUpperGamingHouse');
                const blocked = [...(document.querySelector('.upper-gaming-panel')?.querySelectorAll('button') || [])]
                    .filter(element => element.textContent.trim() === label);
                return {panel: !!panel, buttons: matching.length, enabled: !button.disabled,
                    before, after, stakeRecorded, outcome, denied, afterDenied,
                    lateButtonsDisabled: blocked.length >= 2 && blocked.every(element => element.disabled)};
            } finally { setup.UpperDistrict.perform = originalPerform; setup.RNG.int = originalRoll; }
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const casinoBrowser = casinoBrowserCheck.result?.value || {};
    if (!casinoBrowser.panel || casinoBrowser.buttons < 2 || !casinoBrowser.enabled
        || casinoBrowser.before !== 200 || casinoBrowser.after !== 220
        || casinoBrowser.stakeRecorded !== 20 || !String(casinoBrowser.outcome).endsWith('.jackpot')
        || casinoBrowser.denied !== false || casinoBrowser.afterDenied !== 220
        || !casinoBrowser.lateButtonsDisabled) {
        throw new Error(`Real SugarCube casino integration failed: ${JSON.stringify(casinoBrowser)}`);
    }

    /* Counter-audit v212 N4/P8: real DOM click bubbling and the serial case
       must behave correctly in SugarCube, not merely inside the Node fixture. */
    // Previous modals can still hold the real 900ms transition guard.
    // QA waits for that guard rather than dropping the next click.
    await sleep(1200);
    const counteraudit212 = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            setup.GameModal.close({silent:true});
            const guard=Math.max(0,(setup.GameModal?._transitionUntil||0)-Date.now());
            if(guard)await new Promise(resolve=>setTimeout(resolve,guard+60));
            const previousCommit=setup.SaveSystem.commitActiveState;
            let commits=0, afterTitle=0, afterButton=0, afterExplicit=0;
            let action;
            setup.SaveSystem.commitActiveState=function(){commits+=1;return previousCommit.apply(this,arguments);};
            try {
                setup.GameModal.open('Modal save audit',content=>{
                    action=document.createElement('button'); action.type='button';
                    action.textContent='Commit action';
                    action.addEventListener('click',()=>setup.PlayerState.changeNumber('stress',1));
                    content.appendChild(action);
                },'audit-modal');
                document.querySelector('.soupir-modal-header h2').click();
                afterTitle=commits;
                // Opening a replacement modal can establish another guard.
                const openGuard=Math.max(0,(setup.GameModal?._transitionUntil||0)-Date.now());
                if(openGuard)await new Promise(resolve=>setTimeout(resolve,openGuard+60));
                action.click();
                afterButton=commits;
                action.addEventListener('click',()=>setup.SaveSystem.commitActiveState());
                action.click();
                afterExplicit=commits;
            } finally {
                setup.SaveSystem.commitActiveState=previousCommit;
                setup.GameModal.close({silent:true});
            }
            const state=setup.ContextEvents.ensure();
            delete state.threads.serial_killer;
            const t=setup.SerialKiller.ensure();
            const culprit=setup.SerialKiller.ensureKiller(t);
            if(!culprit) return {afterTitle,afterButton,afterExplicit, culprit:false};
            t.nextMurderDay=setup.WorldState.currentDay();
            setup.SerialKiller.recordBody('central');
            const originalId=culprit.id;
            setup.NPCState.markDead(culprit,'counteraudit-browser');
            const panel=document.createElement('section');
            setup.SerialKiller.renderCasePanel(panel);
            const hiddenName=setup.SerialKiller.personName(culprit);
            return {
                afterTitle,afterButton,afterExplicit,culprit:true,
                closed:t.status, outcome:t.outcome, killerSame:t.killerNpcId===originalId,
                clues:t.clues.length, visibleConclusion:panel.textContent.includes(setup.t('serial.case.closedUnknown')),
                secretNotLeaked:!panel.textContent.includes(hiddenName),
                noDeduceButton:![...panel.querySelectorAll('button')].some(b=>b.textContent===setup.t('serial.case.deduce')),
                bodyPrevented:setup.SerialKiller.canBodyAppear('warehouses')===false
            };
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const counter212 = counteraudit212.result?.value || {};
    if (counter212.afterTitle !== 0 || counter212.afterButton !== 1 || counter212.afterExplicit !== 1
        || !counter212.culprit || counter212.closed !== 'closed' || counter212.outcome !== 'killerDead'
        || !counter212.killerSame || counter212.clues !== 1 || !counter212.visibleConclusion
        || !counter212.secretNotLeaked || !counter212.noDeduceButton || !counter212.bodyPrevented) {
        throw new Error(`Counteraudit 212 N4/P8 browser regressions: ${JSON.stringify(counter212)}`);
    }

    /* E7 / v214: real SugarCube event bus must preserve witnessed facts when
       the bounded recent ring rotates, without leaking private truths. */
    const memoryE7Check = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const ledger = setup.EventLedger;
            const id = 'browser:e7:old-accusation';
            ledger.emit({ id, source: 'context', type: 'accusation',
                threadId: 'browser:e7', knownTo: ['player'], witnessIds: ['old-witness'],
                truth: { culprit: 'private-hidden-identity' },
                perceptions: { player: { statement: 'A witness accused an outsider' } } });
            for (let i = 0; i < ledger.HISTORY_LIMIT + 4; i++) {
                ledger.emit({ id: 'browser:e7:ambient:' + i, source: 'ambient', transient: true });
            }
            const recent = ledger.ensure().records;
            const visible = ledger.forObserver('player').find(item => item.id === id);
            const narrative = ledger.forThread('browser:e7');
            return { historyLength: recent.length, expectedHistoryLength: ledger.HISTORY_LIMIT, evicted: !recent.some(item => item.id === id),
                archivePresent: !!ledger.ensure().archive[id],
                witnessKnows: ledger.knows(id, 'npc:old-witness'),
                playerKnows: ledger.knows(id, 'player'),
                statement: visible?.account?.statement,
                secretLeak: JSON.stringify(visible).includes('private-hidden-identity'),
                threadLength: narrative.length };
        })()`)})`,
        returnByValue: true
    });
    const memoryE7 = memoryE7Check.result?.value || {};
    if (memoryE7.historyLength !== memoryE7.expectedHistoryLength || !memoryE7.evicted || !memoryE7.archivePresent
        || !memoryE7.witnessKnows || !memoryE7.playerKnows
        || memoryE7.statement !== 'A witness accused an outsider'
        || memoryE7.secretLeak || memoryE7.threadLength !== 1) {
        throw new Error(`E7 archived event memory failed in SugarCube: ${JSON.stringify(memoryE7)}`);
    }

    /* v220: real SugarCube and DOM: inventory-style actions redraw or remove
       the clicked button before the click bubbles through the modal. */
    const detached220 = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const beforePassage=State.passage;
            const key='qaDetach220';
            setup.WorldState.set(key,0);
            const before=State.active;
            const original=setup.SaveSystem.commitActiveState;
            let commits=0;
            setup.SaveSystem.commitActiveState=function(){commits++;return original();};
            try {
                setup.GameModal.open('Detached inventory action',content=>{
                    const button=document.createElement('button');button.id='qa-detach-220';
                    button.textContent='Eat ration';
                    button.addEventListener('click',()=>{
                        setup.WorldState.set(key,1);
                        button.remove();
                        const replacement=document.createElement('button');replacement.textContent='Already eaten';
                        content.appendChild(replacement);
                    });
                    content.appendChild(button);
                },'inventory-modal');
                await new Promise(resolve => setTimeout(resolve, 1200));
                document.getElementById('qa-detach-220').click();
                return {commits,value:setup.WorldState.get(key,0),passage:State.passage,
                    samePassage:State.passage===beforePassage,
                    activeChanged:State.active!==before,
                    replacement:!!document.querySelector('.inventory-modal button:not(.soupir-modal-close)')};
            } finally {
                setup.SaveSystem.commitActiveState=original;
                setup.GameModal.close({silent:true});
            }
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const detached220Result=detached220.result?.value||{};
    if (detached220Result.commits!==1 || !detached220Result.activeChanged
        || detached220Result.value!==1 || !detached220Result.samePassage
        || !detached220Result.replacement) {
        throw new Error('v220 detached DOM modal action lost SugarCube commit: '+JSON.stringify(detached220Result));
    }

    /* v220: use the REAL frozen SugarCube Save and its save-dialog buttons,
       with isolated mock storage. This verifies the deletion capture hook. */
    const nativeSave220 = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const first=Save.slots.save(0,'v220 native delete regression');
            const seq=Save.slots.get(0)?.bastionWriteSequence;
            UI.buildSaves();
            const button=document.querySelector('#saves-clear');
            if(!button)return {first,seq,missingButton:true};
            // The preceding modal closes just before this check. Fast storage
            // makes the save quick enough to hit the deliberate 275 ms input
            // guard, so wait for the *real guard state*, not a fixed timer.
            const remaining=Math.max(0,(setup.GameModal?._transitionUntil||0)-Date.now());
            if(remaining) await new Promise(resolve=>setTimeout(resolve,remaining+40));
            button.click();
            // Slot deletion includes an asynchronous IndexedDB durable-store
            // commit. Observe the settled state rather than assuming .click()
            // has already finished the persistence transaction (v220/R4).
            for(let wait=0;wait<60;wait++) {
                const deleted=!Save.slots.has(0) && !!setup.SaveSystem.Durable.deletedLocally()
                    && localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey)===null;
                if(deleted)break;
                await new Promise(resolve=>setTimeout(resolve,50));
            }
            return {first,seq,missingButton:false,slotGone:!Save.slots.has(0),
                marker:setup.SaveSystem.Durable.deletedLocally(),
                key:localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey)};
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const native220 = nativeSave220.result?.value || {};
    if (!native220.first || !Number.isSafeInteger(native220.seq) || native220.missingButton
        || !native220.slotGone || !native220.marker || native220.key!==null) {
        throw new Error('v220 native SugarCube delete failed: '+JSON.stringify(native220));
    }

    /* v221: player sees only learned biographies in the actual game modal,
       with no special-case story passage or secret source-of-truth leak. */
    const notebook221 = await call("Runtime.evaluate", {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(async () => {
            const p=setup.NPC.ensurePopulation().find(x=>Number(x.age)>=18 && x.alive);
            setup.NPC.ensureKnowledge(p).nameLevel=2;
            const savedPassage=State.passage, before=setup.WorldState.absoluteMinute();
            const id='browser-221-injury:'+p.id;
            setup.EventLedger.emit({id,source:'population',type:'injuredWorker',actorIds:[p.id],
                knownTo:['player'],truth:{secret:'hidden culprit secret QA'},
                npcFacts:[{personId:p.id,tag:'injuredAtWork',status:'injured'}],
                perceptions:{player:{text:'A workshop casualty was carried away.'}}});
            const originalCommit=setup.SaveSystem.commitActiveState;
            let commits=0;
            setup.SaveSystem.commitActiveState=function(){commits++;return originalCommit();};
            try {
                setup.GameModal.openPeopleNotebook();
                const modal=document.querySelector('.soupir-modal.npc-notebook-modal');
                const wanted=setup.NPC.displayName(p);
                const button=modal&&Array.from(modal.querySelectorAll('.npc-notebook-person'))
                    .find(x=>x.textContent.trim()===wanted);
                await new Promise(resolve => setTimeout(resolve, 1200));
                if(button)button.click();
                const text=modal?modal.textContent:'';
                return {open:!!modal,button:!!button,history:text.includes('A workshop casualty'),
                    listed:text.includes(setup.NPCLife.label('injuredAtWork')),
                    noSecret:!text.includes('hidden culprit secret QA'),commitCount:commits,
                    sameTime:setup.WorldState.absoluteMinute()===before,samePassage:State.passage===savedPassage};
            } finally {
                setup.SaveSystem.commitActiveState=originalCommit;
                setup.GameModal.close({silent:true});
            }
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const notebook221Result = notebook221.result?.value || {};
    if (!notebook221Result.open || !notebook221Result.button || !notebook221Result.listed
        || !notebook221Result.noSecret || notebook221Result.commitCount!==0 || !notebook221Result.sameTime || !notebook221Result.samePassage) {
        throw new Error('v221 real-browser NPC notebook or observer filtering failed: '+JSON.stringify(notebook221Result));
    }

    /* v052: fill all eight actual SugarCube slot entries, using the already
       declared *mock* WebStorage in this isolated about:blank harness. This
       exercises the normal save/load API but does NOT certify disk, quota,
       F5, IndexedDB or Android persistence. */
    const eightSlots052 = await call('Runtime.evaluate', {
        expression: `SugarCube.Scripting.evalJavaScript(${JSON.stringify(`(() => {
            const marker='qa8SlotMarker052';
            const seen=[];
            const limit=Save.slots.length;
            if(limit<8)return {error:'fewer than eight configured slots',limit};
            for(let index=0;index<8;index++){
                setup.WorldState.set(marker,'slot-'+index);
                const ok=Save.slots.save(index,'QA isolated 8-slot '+index);
                if(!ok||!Save.slots.has(index))return {error:'failed saving',index,limit};
                seen.push({index,has:Save.slots.has(index)});
            }
            const perSlot=[];
            for(let index=0;index<8;index++){
                setup.WorldState.set(marker,'unsaved-marker');
                if(!Save.slots.load(index))return {error:'failed loading',index,limit};
                const found=setup.WorldState.get(marker,'');
                if(found!=='slot-'+index)return {error:'wrong loaded content',index,found,limit};
                perSlot.push(found);
            }
            return {limit,seen,perSlot,storeBytes:String(localStorage.getItem(setup.SAVE_FORMAT.manualStoreKey)||'').length};
        })()`)})`,
        returnByValue: true, awaitPromise: true
    });
    const eightResult = eightSlots052.result?.value || {};
    if (eightResult.error || eightResult.seen?.length!==8 || eightResult.perSlot?.length!==8
        || eightResult.storeBytes < 300) {
        throw new Error('v052 isolated eight-slot smoke failed: '+JSON.stringify(eightResult));
    }

    if (problems.length) throw new Error(`Browser reported problems:\n${problems.join("\n")}`);

    console.log("BROWSER SMOKE PASSED");
    console.log("Books v219: three author covers, French menu, original English chapter lazy loading, local bookmark, font, no game state mutation OK");
    console.log(`Title: ${info.title}`);
    console.log(`SugarCube: ${info.sugarcube || "loaded"}`);
    console.log(`Language switch: ${originalLanguage} -> es -> ${originalLanguage}`);
    console.log("Language E3: live prologue text and link update without repeated <<set>> side effects OK");
    console.log("Difficulty E8: SugarCube 2.30 numeric settings options localized OK");
    console.log("Modal lifecycle: open/render/close OK");
    console.log("SugarCube 2.30 save/restore: modal mutation survives snapshot unmarshal and save hook OK");
    console.log("E2E smoke: SugarCube navigation + infirmary debt payment + essential market credit + spontaneous NPC initiative + NPC pseudo-economy + NPC hardship story + Burner tribute/revision/distribution UI + autonomous Patient Root sabotage/rumor + player Patient Root method/failure/investigation flow + graded Council interrogation/delayed fallout OK");
    console.log("Audit v192: real Wikifier injection blocked + street rest + relocated rent-debt action OK");
    console.log("Audit career: a registered shift already completed today disables the actual work button OK");
    console.log("Casino E1: real SugarCube gaming-house button, 20-token bet, jackpot settlement and closing-time denial OK");
    console.log("Counteraudit N4/P8: modal commit count and dead-culprit closure rendered in real SugarCube OK");
    console.log("E7 memory: consequential NPC knowledge and observer-filtered story survive bounded-record rollover OK");
    console.log("v220 modal: detached button commits exactly once; SugarCube native Clear All marks intentional deletion OK");
    console.log("v221 NPC biographies: known injury displayed in notebook, hidden truth stays hidden, clock unchanged OK");
    console.log("v052 eight-slot SugarCube save/load with mock WebStorage (not native F5) OK");
    console.log("Mobile smoke: 390x844 inventory + overflow checks OK");
    console.log("Layout smoke: inventory scroll + two-pair district summaries OK");
    if (options.expectVersion) console.log(`Runtime version: ${options.expectVersion}`);
    }
} catch (error) {
    console.error("BROWSER SMOKE FAILED");
    console.error(error.message);
    process.exitCode = 1;
} finally {
    // The standalone smoke test has already reached its verdict. Shutdown is
    // synchronous: waiting for CDP WebSocket/HTTP keep-alives can otherwise
    // hold the Node runner open after a successful Chromium traversal.
    const trace = label => { if (process.env.BASTION_TRACE_CLEANUP === "1") console.log(`[BROWSER-CLEANUP] ${label}`); };
    trace("socket");
    try { socket?.close(); } catch {}
    trace("browser kill");
    if (browser && !browser.killed) browser.kill("SIGKILL");
    trace("server connections");
    if (typeof server.closeAllConnections === "function") server.closeAllConnections();
    trace("server close");
    server.close();
    if (userDir) {
        trace("profile remove start");
        // Chromium can briefly recreate a lock file while SIGKILL is pending;
        // a best-effort cache cleanup must never invert the test verdict.
        try { fs.rmSync(userDir, { recursive: true, force: true }); }
        catch (error) { if (!["ENOTEMPTY", "EBUSY", "ENOENT"].includes(error.code)) console.error(error); }
    }
    trace("process exit");
    process.exit(process.exitCode || 0);
}
