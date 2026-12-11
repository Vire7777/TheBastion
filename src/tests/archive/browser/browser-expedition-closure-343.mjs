#!/usr/bin/env node
/* v0.3.43: compiled SugarCube regression, crime-scene closure after 18:00.
   Public lists stay readable; on-site activity is suspended until next day. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-browser343');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=16000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-expedition343-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=1280,900',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const info=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    if(!info)throw Error('Chromium CDP unavailable');
    const port=info.split(/\r?\n/)[0];
    const target=await wait(async()=>{try{const list=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();return list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
    if(!target)throw Error('Chromium page unavailable');
    socket=new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
    let serial=0;const pending=new Map();const browserErrors=[];
    socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(Error(msg.error.message)):resolve(msg.result||{});}else if(msg.method==='Runtime.exceptionThrown')browserErrors.push(msg.params.exceptionDetails?.text||'exception')});
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
    const evalJS=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
    const game=async code=>evalJS(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
    await call('Runtime.enable');await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
    await evalJS(`(() => {for(const name of ['localStorage','sessionStorage']) {const e={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>e[k]||null,setItem:(k,v)=>{e[k]=String(v)},removeItem:k=>{delete e[k]},clear:()=>{for(const k of Object.keys(e))delete e[k]},get length(){return Object.keys(e).length}}});}})()`);
    const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    if(!await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && !!SugarCube.Scripting`)))throw Error('SugarCube not ready');
    await sleep(150);
    const init=await game(`(() => {if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();setup.WorldState.setMapSeen(true);setup.WorldState.setClock(34,18,0);setup.WorldState.setLocationId(2);Engine.play('BastionExpeditionYard');return {passage:State.passage,version:setup.GAME_VERSION,day:setup.WorldState.currentDay(),minute:setup.WorldState.minuteOfDay()};})()`);
    if(init.passage!=='BastionExpeditionYard')throw Error('Navigation failed: '+JSON.stringify(init));
    await sleep(200);
    fs.mkdirSync(outDir,{recursive:true});
    const measure=()=>game(`(() => {
        const panel=document.querySelector('.expedition-yard-panel');
        if(!panel)return {error:'Missing expedition-yard-panel',body:document.body.innerText.slice(-1300)};
        const get=(selector)=>[...panel.querySelectorAll(selector)].map(el=>({text:el.innerText.trim(),disabled:!!el.disabled}));
        return {passage:State.passage,day:setup.WorldState.currentDay(),hour:setup.WorldState.minuteOfDay()/60,closed:setup.ExpeditionYard.isTemporarilyClosed(),open:setup.ExpeditionYard.isOpen(),groups:get('h2'),buttons:get('button'),notice:panel.textContent.includes(setup.t('serial.expedition.closed')),workClosed:panel.textContent.includes(setup.t('expedition.work.closed')),phaseClosed:panel.textContent.includes(setup.t('expedition.phase.closedForInvestigation')),board:panel.textContent.includes(setup.t('expedition.group.manifests')),trade:panel.textContent.includes(setup.t('expedition.group.trade')),work:panel.textContent.includes(setup.t('expedition.group.work')),levy:panel.textContent.includes(setup.t('expedition.group.levy'))};
    })()`);
    const baseline=await measure();
    assert(baseline.board && baseline.trade && baseline.work && baseline.levy, 'Normal 18:00 panel missing sections: '+JSON.stringify(baseline));
    console.log('Normal 18:00:',JSON.stringify({board:baseline.board,trade:baseline.trade,work:baseline.work,levy:baseline.levy}));
    const event=await game(`(() => {setup.SerialKiller.closeVenueToday('expeditionYard');Engine.play('BastionExpeditionYard');return {closed:setup.SerialKiller.isVenueClosed('expeditionYard')};})()`);
    if(!event.closed)throw Error('Crime closure not set');
    await sleep(200);
    const sealed=await measure();
    fs.writeFileSync(path.join(outDir,'day34-18h-closed.json'),JSON.stringify(sealed,null,2)+'\n');
    const screenshot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync(path.join(outDir,'day34-18h-closed.png'),Buffer.from(screenshot.data,'base64'));
    assert(sealed.closed && !sealed.open && sealed.notice && sealed.workClosed && sealed.phaseClosed,'Expected closed warning and stopped work: '+JSON.stringify(sealed));
    assert(sealed.board && sealed.trade && sealed.work && sealed.levy,'Closure removed informative sections: '+JSON.stringify(sealed));
    for(const key of ['expedition.manifest.openBoard','expedition.active.open','expedition.reports.open']){
        const label=await game(`setup.t(${JSON.stringify(key)})`);
        assert(sealed.buttons.some(x=>x.text===label&&!x.disabled),`Read-only action not enabled: ${key}`);
    }
    const materials=await game(`setup.t('expedition.action.materials')`);
    assert(sealed.buttons.some(x=>x.text===materials&&x.disabled),'Trade remained available during crime closure');
    // Test clicking actual read-only departure board and a listed future manifest.
    const modal=await game(`(() => {
        const label=setup.t('expedition.manifest.openBoard');
        const button=[...document.querySelectorAll('.expedition-yard-panel button')].find(b=>b.innerText.trim()===label);
        if(!button || button.disabled)return {error:'departure-board control missing'};
        button.click();const dialogs=[...document.querySelectorAll('.game-modal, .modal-container, [role=dialog]')];
        return {heading:document.body.textContent.includes(setup.t('expedition.manifest.boardTitle')),listed:document.body.querySelectorAll('.expedition-manifest-card').length,joins:[...document.querySelectorAll('.expedition-manifest-card button')].filter(b=>b.innerText.trim()===setup.t('expedition.manifest.join')).map(b=>b.disabled)};
    })()`);
    assert(modal.heading && modal.listed>0 && modal.joins.length>0 && modal.joins.every(Boolean),'Departure board cannot be consulted safely: '+JSON.stringify(modal));
    console.log('Crime-scene 18:00: visible sections:',sealed.groups.map(x=>x.text),'modal:',modal);
    await game(`setup.GameModal.close({silent:true})`);
    const reopened=await game(`(() => {setup.WorldState.setClock(35,18,0);Engine.play('BastionExpeditionYard');return {closed:setup.ExpeditionYard.isTemporarilyClosed(),open:setup.ExpeditionYard.isOpen()};})()`);
    assert(!reopened.closed && reopened.open, 'The crime-scene closure did not expire next day');
    const nextDay=await measure();
    assert(nextDay.board && nextDay.trade && nextDay.work && nextDay.levy,'Reopened yard lost a section');
    fs.writeFileSync(path.join(outDir,'summary.json'),JSON.stringify({init,baseline,sealed,modal,reopened,nextDay,browserErrors},null,2)+'\n');
    assert.deepEqual(browserErrors,[],'Chromium exceptions');
    console.log('PASS browser expedition 18h closure: board, records, trades paused, next day reopened');
}finally{
    try{socket?.close()}catch{};browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
