#!/usr/bin/env node
/* v0.3.48 real SugarCube/Chromium regression: 24h disastrous expedition
 * does not manufacture hunger/thirst/fatigue collapse at the return screen. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { versionAtLeast as atLeast, versionBetween as between } from "../../version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);

const htmlFile = path.resolve(process.argv[2] || 'build/SoupirTheBastion.html');
const outDir = path.resolve(process.argv[3] || 'qa/expedition-needs348');
const chromium = process.env.CHROMIUM_BIN || '/usr/bin/chromium';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const wait = async (fn, ms = 20000) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
        const result = await fn(); if (result) return result;
        await sleep(70);
    }
    return null;
};
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bastion-need348-'));
const browser = spawn(chromium, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--hide-scrollbars', '--window-size=1280,900', `--user-data-dir=${profile}`,
    '--remote-debugging-port=0', 'about:blank'
], { stdio: ['ignore', 'pipe', 'pipe'] });
let socket;
try {
    const info = await wait(() => fs.existsSync(path.join(profile, 'DevToolsActivePort'))
        ? fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').trim() : null);
    assert(info, 'Chromium CDP did not start');
    const port = info.split(/\r?\n/)[0];
    const target = await wait(async () => {
        try { const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
            return tabs.find(tab => tab.type === 'page' && tab.webSocketDebuggerUrl);
        } catch { return null; }
    });
    assert(target, 'Missing browser tab');
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, { once: true });
        socket.addEventListener('error', reject, { once: true });
    });
    let id = 0;
    const pending = new Map(), exceptions = [];
    socket.addEventListener('message', event => {
        const msg = JSON.parse(event.data);
        if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id);
            msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result || {});
        } else if (msg.method === 'Runtime.exceptionThrown') {
            exceptions.push(msg.params?.exceptionDetails?.text || 'runtime exception');
        }
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
        const number = ++id; pending.set(number, { resolve, reject });
        socket.send(JSON.stringify({ id: number, method, params }));
    });
    const js = async expression => {
        const response = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
        return response.result?.value;
    };
    const game = code => js(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
    await call('Runtime.enable'); await call('Page.enable');
    await js(`(() => {for (const key of ['localStorage','sessionStorage']) {
        const data = {}; Object.defineProperty(window, key, { configurable: true,
            value: { getItem: k => data[k] || null, setItem: (k,v) => {data[k]=String(v);},
                removeItem: k => {delete data[k];},clear:()=>{for(const k of Object.keys(data))delete data[k];},
                get length(){return Object.keys(data).length;} } }); }} )()`);
    const html = fs.readFileSync(htmlFile, 'utf8').replace(
        /assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,
        asset => path.extname(asset) === '.ogg' ? 'data:audio/ogg;base64,' :
            'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII='
    );
    const frame = await call('Page.getFrameTree');
    await call('Page.setDocumentContent', { frameId: frame.frameTree.frame.id, html });
    assert(await wait(() => js(`document.readyState==='complete' && typeof SugarCube!=='undefined' && !!SugarCube.Scripting`)), 'Game did not load');
    await sleep(200);
    const snapshot = async name => {
        fs.mkdirSync(outDir, { recursive: true });
        const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        fs.writeFileSync(path.join(outDir, name), Buffer.from(shot.data, 'base64'));
    };
    const before = await game(`(() => {
        if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
        settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);
        setup.WorldState.setClock(14,9,0);setup.WorldState.setLocationId(2);
        Engine.play('BastionExpeditionYard');
        setup.PlayerState.setHunger(25);setup.PlayerState.setThirst(20);setup.PlayerState.setFatigue(18);
        setup.PlayerState.setHealth(100);
        const state=setup.ExpeditionYard.ensure({skipRelics:true});
        const entry=state.expeditionCalendar.expeditions.find(x=>x.status==='scheduled' && x.manifestId==='rondeHarvest');
        if(!entry)return {error:'No scheduled ronde-harvest expedition'};
        entry.risk='extreme';entry.status='playerActive';entry.playerJoined=true;
        const startNeeds={hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue()};
        const injury=setup.Survival.addInjury('laceration',34,{source:'expedition',skipFatigueIncrease:true,bodyPart:'torso'});
        const illness=setup.Survival.startIllness('common',{source:'expedition',skipNeedsIncrease:true,severity:15,remainingSleeps:3});
        state.activeRun={entryId:entry.id,startNeeds,stage:5,score:-12,logs:[],consequences:[
            {type:'injury',injuryId:injury.id,injuryType:injury.type,severity:injury.severity,bodyPart:injury.bodyPart,label:setup.Survival.injuryResultText(injury)},
            {type:'illness',illnessType:illness.type}],incidentIds:[],incidentDurationMinutes:0,
            dilemmaId:null,dilemmaChoiceId:null,feedbackKey:null,feedbackTone:'bad',
            outcome:'disaster',actualDurationMinutes:1440,salary:4,rewards:[],reportPrepared:true};
        const initial={version:setup.GAME_VERSION,passage:State.passage,entryId:entry.id,
            day:setup.WorldState.currentDay(),absolute:setup.WorldState.absoluteMinute(),
            manifestId:entry.manifestId,risk:entry.risk,
            hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue(),
            health:setup.PlayerState.health(),stress:setup.PlayerState.stress(),
            injured:setup.Survival.activeInjuries().length,illness:!!setup.Survival.currentIllness(),
            rescues:setup.Survival.ensure({skipRecovery:true}).rescuesUsed};
        setup.ExpeditionYard.openExpeditionRun();
        initial.hasReturnButton=!!document.querySelector('.expedition-return-button');
        return initial;
    })()`);
    assert(!before.error, JSON.stringify(before));
    assert(versionAtLeast("0.3.48",before.version), 'Expected v0.3.48-compatible expedition survival');
    assert.equal(before.manifestId, 'rondeHarvest');
    assert.equal(before.risk, 'extreme');
    assert.equal(before.hasReturnButton, true, 'Return report not rendered');
    await snapshot('return-report-before-closing.png');
    const after = await game(`(() => {
        const oldMoney=setup.Economy.tokens();
        const report=setup.ExpeditionYard.completePlayerExpedition();
        const s=setup.Survival.ensure({skipRecovery:true});
        return {passage:State.passage,day:setup.WorldState.currentDay(),absolute:setup.WorldState.absoluteMinute(),
            hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue(),
            health:setup.PlayerState.health(),stress:setup.PlayerState.stress(),
            rescues:s.rescuesUsed,pendingCollapse:s.pendingCollapse,dead:s.dead,
            injured:setup.Survival.activeInjuries().length,illness:!!setup.Survival.currentIllness(),
            report:report?{outcome:report.outcome,duration:report.actualDurationMinutes,salary:report.salary}:null,
            salaryGained:setup.Economy.tokens()-oldMoney};
    })()`);
    await sleep(200);
    const finalState = await game(`(() => ({passage:State.passage,location:setup.WorldState.locationId(),rescues:setup.Survival.ensure({skipRecovery:true}).rescuesUsed}))()`);
    await snapshot('yard-after-return.png');
    assert(after.report && after.report.outcome === 'disaster' && after.report.duration === 1440,
        'Wrong disaster report: ' + JSON.stringify(after));
    assert.equal(after.absolute, before.absolute + 1440, 'Twenty-four hours must elapse');
    for (const need of ['hunger', 'thirst', 'fatigue'])
        assert.equal(after[need], before[need], `${need} rose during the expedition`);
    assert.equal(after.salaryGained, 4, 'Disaster salary rule changed');
    assert(after.injured > 0 && after.illness, 'Expedition injury or illness was lost');
    assert.equal(after.rescues, before.rescues, 'The journey triggered infirmary rescue');
    assert.equal(finalState.rescues, before.rescues, 'Deferred infirmary rescue was scheduled');
    assert.equal(finalState.location, 2, 'Unexpected infirmary transfer');
    assert.equal(after.dead, false, 'Player unexpectedly died');
    assert(!after.pendingCollapse, 'Unexpected pending collapse after trip');
    assert.deepEqual(exceptions, [], 'Browser JS exception');
    fs.writeFileSync(path.join(outDir, 'browser-expedition-needs348.json'),
        JSON.stringify({ before, after, finalState, exceptions }, null, 2) + '\n');
    console.log('PASS Chromium: 24h disaster, needs stable, injury+illness kept, 4 token wage, no infirmary rescue');
} finally {
    try { socket?.close(); } catch { /* ignore */ }
    browser.kill('SIGTERM');
    await Promise.race([new Promise(resolve => browser.once('exit', resolve)), sleep(1200)]);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 }); } catch { /* ignore */ }
}
