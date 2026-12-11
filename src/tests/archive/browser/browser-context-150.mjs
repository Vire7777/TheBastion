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
    const ids=['story_three_tokens','story_clear_water','story_ignifere_forge','story_hum_stops','everyday_clandestine_gambling','everyday_stupid_contest'];
    const locations={story_three_tokens:10,story_clear_water:6,story_ignifere_forge:8,story_hum_stops:4,everyday_clandestine_gambling:10,everyday_stupid_contest:10};
    const openContext=async (id, attempt=0, variant='arm') => game(`(() => {
       const id=${JSON.stringify(id)}, loc=${JSON.stringify(locations[id])};
       setup.GameModal.close({silent:true});
       setup.WorldState.setLocationId(loc);
       const residents=setup.NPCState.population().filter(p=>p && p.alive && Number(p.age)>=18).slice(0,5);
       if(residents.length<4) throw Error('Not enough adult residents');
       const item={eventId:id,instanceId:'browser150-'+id+'-'+${JSON.stringify(attempt)},actorIds:residents.map(p=>p.id),variant:${JSON.stringify(variant)}};
       setup.ContextEvents.ensure().activeEvent=item;
       const definition=setup.ContextEvents.definition(id);
       if(!definition) throw Error('Missing contextual event '+id);
       definition.open(item);
       return {actors:residents.map(p=>p.name||p.firstName||p.id),variant:item.variant};
    })()`);
    const rendered=[];
    const languages=['Français','English','Español','Magyar'];
    for (const id of ids) {
      const perLanguage={id,languages:{}};
      for (const language of languages) {
        await game(`settings.soupirLanguage=${JSON.stringify(language)}`);
        await openContext(id,rendered.length*4+Object.keys(perLanguage.languages).length);
        const ui=await evaluate("(() => {const x=document.querySelector('.context-event-modal');return x&&x.innerText;})()");
        assert(ui&&ui.length>160,`Short contextual event: ${id}/${language}: ${String(ui).slice(0,120)}`);
        assert(!/\{(?:name|count|winnings)\}|undefined|\[(?:story|everyday)\./.test(ui),`Unresolved actor ${id}/${language}`);
        const buttons=await evaluate("document.querySelectorAll('.context-event-modal .context-event-actions button').length");
        assert(buttons>=2,`Missing buttons ${id}/${language}: ${buttons}`);
        perLanguage.languages[language]={characters:ui.length,buttons};
      }
      rendered.push(perLanguage);
    }
    // One contest event has five distinct openings. Verify every localized variant.
    const contestVariants=[];
    for (const variant of ['arm','hold','throw','drink','slap']){
      for (const language of languages){
        await game(`settings.soupirLanguage=${JSON.stringify(language)}`);
        await openContext('everyday_stupid_contest',500+contestVariants.length,variant);
        const ui=await evaluate("(() => document.querySelector('.context-event-modal')?.innerText)()");
        assert(ui?.length>140,`${language}/${variant}: short contest`);
        assert(!/\{name\}|undefined|\[everyday\./.test(ui),`${language}/${variant}: unresolved contestant`);
        contestVariants.push({variant,language,characters:ui.length});
      }
    }
    // Execute a genuine UI choice, once per event, on deterministic no-roll branches.
    const indices={story_three_tokens:4,story_clear_water:1,story_ignifere_forge:3,story_hum_stops:3,everyday_clandestine_gambling:2,everyday_stupid_contest:1};
    await game("settings.soupirLanguage='Français'");
    const results=[];
    for(const id of ids){
      await openContext(id,100+ids.indexOf(id));
      await sleep(1400);
      const index=indices[id];
      await evaluate(`(() => {const a=document.querySelectorAll('.context-event-modal .context-event-actions button');if(!a[${index}])throw Error('button missing');a[${index}].click();return true;})()`);
      await sleep(500);
      const result=await evaluate("(() => document.querySelector('.context-event-result-modal')?.innerText)()");
      assert(result && result.length>75,`Missing result for ${id}: ${String(result).slice(0,100)}`);
      assert(!/\{(?:name|count|winnings)\}|undefined|\[(?:story|everyday)\./.test(result),`Unresolved outcome ${id}`);
      results.push({id,language:'Français',characters:result.length,button:index});
    }
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await openContext('story_ignifere_forge',900);
    const layout=await evaluate("(() => {const m=document.querySelector('.context-event-modal'),b=m.getBoundingClientRect();return {left:b.left,right:b.right,width:innerWidth,scrollWidth:m.scrollWidth,clientWidth:m.clientWidth};})()");
    assert(layout.left>=-2&&layout.right<=layout.width+2,JSON.stringify(layout));
    assert(layout.scrollWidth<=layout.clientWidth+2,JSON.stringify(layout));
    fs.writeFileSync(path.join(output,'context-mobile-150.png'),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    assert.equal(errors.length,0,JSON.stringify(errors));
    const report={version,scope:'6 event types + 5 contest variants; 4 languages; one real choice/result per event in FR; mobile 390',nativeStorageTested:false,rendered,contestVariants,results,layout,errors};
    fs.writeFileSync(path.join(output,'context150-report.json'),JSON.stringify(report,null,2));
    console.log('PASS Chromium contextual v150: 6 events x 4 locales, 5 contest variants x 4, 6 choices/results, 390px mobile');
} finally {
    if (socket) socket.close(); if (browser) browser.kill("SIGKILL");
    await sleep(200); fs.rmSync(profile, { recursive: true, force: true });
}