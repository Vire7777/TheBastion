#!/usr/bin/env node
/* Real Chromium/SugarCube integration. Local files are fulfilled through CDP,
 * so no Internet/server permission is needed. Pass a compiled game HTML, then
 * an optional output directory. This does not replace compilation by Tweego. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { baseVariables } from "../../runtime-fixture.mjs";

const html = path.resolve(process.argv[2] || "../build/SoupirTheBastion.html");
const output = path.resolve(process.argv[3] || "../build/browser-living-stories");
if (!fs.existsSync(html)) throw new Error(`Missing compiled HTML: ${html}`);
fs.mkdirSync(output, { recursive: true });
const isolated = process.argv.includes("--isolated");
const root = path.dirname(html), profile = fs.mkdtempSync(path.join(os.tmpdir(), "bastion-living-"));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser, socket;
try {
    browser = spawn(process.env.CHROMIUM_BIN || "/usr/bin/chromium", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--no-proxy-server", "--disable-background-networking", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = ""; browser.stderr.on("data", x => { stderr += x; });
    const portFile = path.join(profile, "DevToolsActivePort");
    for (let i = 0; i < 200 && !fs.existsSync(portFile); i++) await sleep(50);
    if (!fs.existsSync(portFile)) throw new Error(`No DevTools: ${stderr}`);
    const port = fs.readFileSync(portFile, "utf8").split(/\r?\n/)[0];
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    socket = new WebSocket(pages.find(p => p.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
    let serial = 0; const pending = new Map(), errors = [], requests = [];
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++serial; const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
        pending.set(id, { resolve: value => { clearTimeout(timeout); resolve(value); }, reject: error => { clearTimeout(timeout); reject(error); } });
        socket.send(JSON.stringify({ id, method, params }));
    });
    socket.addEventListener("message", async message => {
        const event = JSON.parse(message.data);
        if (event.id && pending.has(event.id)) { const p = pending.get(event.id); pending.delete(event.id); event.error ? p.reject(new Error(event.error.message)) : p.resolve(event.result); return; }
        if (event.method === "Runtime.exceptionThrown") errors.push(event.params.exceptionDetails);
        if (event.method !== "Fetch.requestPaused") return;
        const { requestId, request } = event.params;
        try {
            const pathname = decodeURIComponent(new URL(request.url).pathname);
            const filename = path.resolve(root, "." + pathname);
            if (!filename.startsWith(root + path.sep) || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
                requests.push({ url: request.url, status: 404 });
                await call("Fetch.fulfillRequest", { requestId, responseCode: 404, body: Buffer.from("Not found").toString("base64") }); return;
            }
            const type = ({ ".html": "text/html; charset=utf-8", ".png": "image/png", ".webp": "image/webp", ".ogg": "audio/ogg", ".ico": "image/x-icon" })[path.extname(filename)] || "application/octet-stream";
            requests.push({ url: request.url, status: 200 });
            await call("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: type }], body: fs.readFileSync(filename).toString("base64") });
        } catch (error) { errors.push({ networkFixture: error.message }); }
    });
    await call("Runtime.enable"); await call("Page.enable");
    await call("Fetch.enable", { patterns: [{ urlPattern: "http://bastion.test/*", requestStage: "Request" }] });
    const evaluate = async expression => {
        const r = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
        return r.result && r.result.value;
    };
    const game = code => evaluate(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
    await call("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    if (isolated) {
        // Render the local document without navigating to an enterprise-blocked
        // origin. Storage here is only a fixture, not a native-save test.
        await evaluate(`(() => { for (const name of ['localStorage','sessionStorage']) {
            const values = Object.create(null);
            Object.defineProperty(window, name, { configurable:true, value:{
                getItem:key => Object.prototype.hasOwnProperty.call(values,key) ? values[key] : null,
                setItem:(key,value) => { values[key]=String(value); },
                removeItem:key => { delete values[key]; }, clear:() => { for(const key of Object.keys(values)) delete values[key]; },
                key:index => Object.keys(values)[index] || null, get length(){ return Object.keys(values).length; }
            }});
        } return true; })()`);
        let documentText = fs.readFileSync(html, 'utf8');
        const embedded = new Map();
        documentText = documentText.replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g, asset => {
            if (embedded.has(asset)) return embedded.get(asset);
            const file = path.resolve(root, asset);
            if (!fs.existsSync(file)) return asset;
            const ext = path.extname(file);
            const type = ({'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ogg':'audio/ogg'})[ext];
            // Only in isolated DOM smoke: large media exceed CDP message limits.
            // The release itself keeps the exact original images and sound.
            const large = fs.statSync(file).size > 170000;
            const neutralImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
            const uri = large ? (ext === '.ogg' ? 'data:audio/ogg;base64,' : neutralImage)
                : `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
            embedded.set(asset,uri); return uri;
        });
        const tree = await call('Page.getFrameTree');
        await call('Page.setDocumentContent', {frameId:tree.frameTree.frame.id,html:documentText});
    } else {
        await call("Page.navigate", { url: `http://bastion.test/${encodeURIComponent(path.basename(html))}` });
    }
    let ready = false;
    for (let i = 0; i < 200; i++) { if (await evaluate("typeof SugarCube !== 'undefined' && !!SugarCube.Scripting && document.readyState === 'complete'")) { ready = true; break; } await sleep(50); }
    if (!ready) throw new Error("SugarCube did not initialize: " + await evaluate("document.body.innerText"));
    const expectedVersion = JSON.parse(fs.readFileSync(new URL("../version.json", import.meta.url), "utf8")).gameVersion;
    const version = await game("setup.GAME_VERSION"); assert.equal(version, expectedVersion);
    await game(`(() => {
        const defaults = (${baseVariables.toString()})(setup, { day: 20, hour: 12, money: 200, infirmaryStage: 'finished', employment: 'barracksGuard2' });
        Object.assign(State.variables, defaults);
        setup.NPC.ensurePopulation(); settings.soupirLanguage = 'Français';
        setup.GameModal.close({ silent: true }); Engine.play('BastionCentralSquare');
        return true;
    })()`);
    await sleep(300);
    const open = async id => game(`(() => {
        setup.GameModal.close({ silent: true });
        const L = setup.LivingStories, s = L.STORIES[${JSON.stringify(id)}];
        const old = L.thread(s.id); if (old) delete setup.ContextEvents.ensure().threads[L.PREFIX+s.id];
        const st = s.stages.opening, cast = {}, blocked = new Set();
        for (const [role, spec] of Object.entries(s.cast)) {
            const p = setup.NPCState.population().find(p => L.adult(p) && !blocked.has(p.id) && (!spec.occupations || spec.occupations.includes(p.occupation)) && (!spec.minAge || p.age >= spec.minAge));
            if (!p) throw new Error('Missing cast '+role);
            blocked.add(p.id); cast[role] = p.id; p.state.investigationMissing = false; delete p.state.storyUnavailableUntilDay;
            if ((st.present || ['a']).includes(role)) { p.state.currentLocation = st.locations[0]; p.state.currentVenue = null; }
        }
        setup.WorldState.setLocationId(st.locations[0]);
        const instance = { storyId:s.id,stageId:'opening',cast,actorIds:Object.values(cast),instanceId:'browser-'+s.id,eventId:'living_'+s.family,family:'living_'+s.family };
        setup.ContextEvents.ensure().activeEvent = instance; L.open(instance);
        return { cast, choices: st.choices.map(c => c.id) };
    })()`);
    await open("bottle_ledger");
    let text = await evaluate("document.querySelector('.living-story-modal').innerText");
    assert(text.includes("carnet") && !text.includes("undefined") && !/\{[abc]\}/.test(text));
    fs.writeFileSync(path.join(output, "desktop.png"), Buffer.from((await call("Page.captureScreenshot", { format: "png" })).data, "base64"));
    const btnCount = await evaluate("document.querySelectorAll('.living-story-modal .context-event-action').length"); assert(btnCount >= 3);
    // Earlier Engine.play activated the real one-shot timed-action guard.
    // Wait for that guard before simulating a fresh human click.
    await sleep(1400);
    await evaluate("document.querySelector('.living-story-modal .context-event-action').click()");
    await sleep(500);
    assert(await evaluate("!!document.querySelector('.context-event-result-modal')"));
    const after = await game("JSON.parse(JSON.stringify(setup.LivingStories.thread('bottle_ledger')))");
    assert.equal(after.history.length, 1); assert(after.readyMinute > after.startedAt);
    const browserOngoing = await game(`(() => {
        const L=setup.LivingStories, t=L.thread('bottle_ledger'),story=L.STORIES[t.storyId],stage=story.stages[t.stage];
        const date=Math.ceil(t.readyMinute/15)*15,day=Math.floor(date/1440)+1,within=date%1440;
        setup.WorldState.setClock(day,Math.floor(within/60),within%60);
        const location=stage.locations[0];setup.WorldState.setLocationId(location);
        for(const role of stage.present||['a']) {
            const person=L.person(t.cast[role]);person.state.currentLocation=location;
            person.state.currentVenue=null;person.state.investigationMissing=false;
            delete person.state.storyUnavailableUntilDay;
        }
        const ctx={source:'travel',locationId:location,passage:setup.World.locations[location].passage,elapsedMinutes:15,completed:true};
        return {ongoing:L.pool(L.ONGOING_FAMILY,ctx).map(s=>s.id),original:L.pool(story.family,ctx).map(s=>s.id),
            weight:setup.ContextEvents.eventWeight(setup.ContextEvents.definition('living_ongoing_stories'),ctx)};
    })()`);
    assert(browserOngoing.ongoing.includes('bottle_ledger'));
    assert(!browserOngoing.original.includes('bottle_ledger'));
    console.log('PASS Chromium ongoing family exclusive continuation',JSON.stringify(browserOngoing));
    await call("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await open("empty_chair");
    const layout = await evaluate(`(() => { const m=document.querySelector('.living-story-modal'), b=m.getBoundingClientRect(); return {width:innerWidth,left:b.left,right:b.right,scrollWidth:m.scrollWidth,clientWidth:m.clientWidth,buttons:m.querySelectorAll('button').length,text:m.innerText}; })()`);
    assert(layout.right <= layout.width + 2 && layout.left >= -2); assert(layout.scrollWidth <= layout.clientWidth + 2); assert(layout.buttons >= 3);
    fs.writeFileSync(path.join(output, "mobile.png"), Buffer.from((await call("Page.captureScreenshot", { format: "png" })).data, "base64"));
    const localeResults = [];
    for (const language of ["English", "Français", "Español", "Magyar"]) {
        await game(`settings.soupirLanguage = ${JSON.stringify(language)}`); await open("lost_spoon");
        const ui = await evaluate("document.querySelector('.living-story-modal').innerText");
        assert(ui.length > 100 && !/\{[abc]\}|\[living\.|undefined/.test(ui)); localeResults.push({ language, characters: ui.length });
    }
    // v146: visually render every new opening in all four languages, with real cast resolution.
    const rewrite146 = ['sealed_list','price_of_silence','ronde_manifest','mycelium_offcuts','missing_bell','burner_receipt'];
    const checked146 = [];
    for (const id of rewrite146) {
        const item = { id, languages: {} };
        for (const language of ['Français','English','Español','Magyar']) {
            await game(`settings.soupirLanguage = ${JSON.stringify(language)}`);
            await open(id);
            const ui = await evaluate("document.querySelector('.living-story-modal').innerText");
            assert(ui.length > 230 && !/\{[abc]\}|\[living\.|undefined/.test(ui), `New-story rendering failed for ${id}/${language}: ${ui.slice(0,350)}`);
            item.languages[language] = ui.length;
        }
        checked146.push(item);
        await game(`settings.soupirLanguage = 'Français'`);
        await open(id);
        await sleep(1400);
        const available = await evaluate("document.querySelectorAll('.living-story-modal .context-event-action').length");
        assert(available >= 2, `missing choices ${id}`);
        await evaluate("document.querySelector('.living-story-modal .context-event-action').click()");
        await sleep(500);
        const result = await evaluate("document.querySelector('.context-event-result-modal')?.innerText || ''");
        assert(result.length > 100 && !/\{[abc]\}|\[living\.|undefined/.test(result), `broken choice result for ${id}: ${result.slice(0,150)}`);
        item.resultCharacters = result.length;
    }
    fs.writeFileSync(path.join(output,'v146-rendered-locales.json'),JSON.stringify(checked146,null,2));
    console.log('PASS v146: six new stories render with real NPCs in all four languages',JSON.stringify(checked146));
    assert.equal(errors.length, 0, JSON.stringify(errors));
    assert.equal(requests.filter(r => r.status !== 200).length, 0, JSON.stringify(requests.filter(r => r.status !== 200)));
    const report = { version, isolatedDocument: isolated, nativeStorageTested: false, engine: await evaluate("String(SugarCube.version)"), desktopChoices: btnCount, mobile: { width:layout.width, left:layout.left, right:layout.right, buttons:layout.buttons }, localeResults, requests:requests.length, errors };
    fs.writeFileSync(path.join(output,"report.json"), JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
    console.log("PASS real browser narrative rendering, click/result, persistent thread, mobile layout and four languages.");
} finally {
    if (socket) socket.close(); if (browser) browser.kill("SIGKILL");
    await sleep(200); fs.rmSync(profile, { recursive: true, force: true });
}