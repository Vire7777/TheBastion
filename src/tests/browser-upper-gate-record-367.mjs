#!/usr/bin/env node
/* v0.3.67: forge layout, guarded access, six localized skill tabs. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/gate-record-367');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-gate367-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=1280,800',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const info=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    assert(info,'Chromium CDP port unavailable');
    const port=info.split(/\r?\n/)[0];
    const target=await wait(async()=>{try{const list=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();return list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
    assert(target,'Chromium page unavailable');
    socket=new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
    let serial=0; const pending=new Map(); const errors=[];
    socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(Error(msg.error.message)):resolve(msg.result||{});}else if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails?.text||'exception');});
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
    const evalJS=async expression=>{const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));return result.result?.value;};
    const game=async code=>evalJS(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
    await call('Runtime.enable');await call('Page.enable');
    await evalJS(`(() => {for(const name of ['localStorage','sessionStorage']){const values={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>values[k]||null,setItem:(k,v)=>{values[k]=String(v)},removeItem:k=>{delete values[k]},clear:()=>{for(const k of Object.keys(values))delete values[k]},get length(){return Object.keys(values).length}}});}})()`);
    const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    assert(await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && typeof SugarCube.Scripting!=='undefined'`)),'Game not ready');
    await sleep(240);
    const snap=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
    const init=await game(`(() => {if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();settings.soupirLanguage='English';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(5,12,0);setup.WorldState.setLocationId(8);Engine.play('BastionWorkshopsForge');return {version:setup.GAME_VERSION,passage:State.passage};})()`);
    assert.equal(init.version,'0.3.67'); await sleep(400);
    const forge=await game(`(() => {const panel=document.querySelector('.workshops-panel');const b=[...panel.querySelectorAll('button')].find(x=>x.textContent===setup.t('workshops.action.smallJobs'));return {found:!!b,disabled:b?.disabled,title:b?.title,leak:panel.textContent.includes(setup.t('workshops.smallJobs.locked')),description:panel.textContent.includes(setup.t('workshops.group.work.description'))};})()`);
    assert(forge.found&&forge.disabled&&!forge.title&&!forge.leak&&forge.description,JSON.stringify(forge));await snap('01-forge.png');
    const tabs=[];
    for(const lang of Object.keys(await game(`setup.languageDefinitions`))){
      const info=await game(`(() => {settings.soupirLanguage=${JSON.stringify(lang)};setup.GameModal.openRecord();setup.GameModal._transitionUntil=0;const section=document.querySelector('.record-skills-section');const buttons=[...section.querySelectorAll('[role=tab]')],panels=[...section.querySelectorAll('[role=tabpanel]')];const all=[...section.querySelectorAll('[data-skill-id]')].map(e=>e.dataset.skillId);if(new Set(all).size!==32||all.length!==32)throw Error('Missing/duplicate skill');const before=JSON.stringify(State.variables);const visited=[];for(const b of buttons){b.click();const visible=panels.filter(p=>!p.hidden&&getComputedStyle(p).display!=='none');if(visible.length!==1||visible[0].id!==b.getAttribute('aria-controls')||b.getAttribute('aria-selected')!=='true')throw Error('Wrong panel');const rows=[...visible[0].querySelectorAll('[data-skill-id]')];if(rows.some(r=>!r.querySelector('.record-skill-mentor')||!r.querySelector('.record-skill-main').dataset.tooltip))throw Error('Missing mentor or help');visited.push({label:b.textContent,count:rows.length});}if(before!==JSON.stringify(State.variables))throw Error('Tabs changed game state');return {lang:settings.soupirLanguage,visited,unique:all.length};})()`);
      assert.equal(info.visited.length,6);tabs.push(info);
    }
    await game(`(() => {settings.soupirLanguage='English';setup.GameModal.openRecord();setup.GameModal._transitionUntil=0;document.querySelector('#record-skill-tab-social').click();})()`);
    const views=[];for(const [width,height] of [[1440,900],[768,1024],[390,844]]){await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(100);const view=await game(`(() => {const m=document.querySelector('.record-modal .soupir-modal-content'),s=document.querySelector('.record-skills-section'),t=document.querySelector('.record-skill-tabs'),p=document.querySelector('#record-skill-panel-social');s.scrollIntoView({block:'start'});return {width:innerWidth,overflow:m.scrollWidth-m.clientWidth,tabOverflow:t.scrollWidth-t.clientWidth,panelOverflow:p.scrollWidth-p.clientWidth,visible:!p.hidden};})()`);assert(view.overflow<=2&&view.tabOverflow<=2&&view.panelOverflow<=2&&view.visible,JSON.stringify(view));views.push(view);await snap('02-record-'+width+'.png');}
    await call('Emulation.clearDeviceMetricsOverride');
    const gate=await game(`(() => {setup.GameModal.close({force:true,silent:true});setup.GameModal._transitionUntil=0;setup.DistrictUI._timedActionUntil248=0;setup.WorldState.setClock(5,12,0);setup.WorldState.setLocationId(13);const U=setup.UpperDistrict;const st=U.ensure();st.gateRetryAt=0;st.suspicion=0;st.gateAttempts=0;st.temporaryAccess.expiresAt=0;st.invitation.expiresAt=0;const resident=U.residents()[0];if(!resident)throw Error('No resident');setup.NPC.ensureKnowledge(resident).nameLevel=2;Engine.play('BastionUpperDistrict');return {known:!!U.knownResidentForBluff(),access:U.hasAccess(),clock:U.absoluteMinute()};})()`);
    assert(gate.known&&!gate.access,JSON.stringify(gate));await sleep(500);
    const attempt=await game(`(() => {const U=setup.UpperDistrict,I=setup.InteractionResolution;const b=[...document.querySelectorAll('.upper-district-panel button')].find(x=>x.textContent===setup.t('upper.gate.action.message',{name:setup.World.personName(U.knownResidentForBluff())}));if(!b||b.disabled)throw Error('Missing bluff button');let rolls=0;const old=I.resolve;I.resolve=(person,o)=>o.action==='upperMessageBluff'?(rolls++,{success:false,outcome:'failure'}):old(person,o);setup.GameModal._transitionUntil=0;setup.DistrictUI._timedActionUntil248=0;b.click();I.resolve=old;return {rolls,clock:U.absoluteMinute(),remaining:U.gateRetryRemaining(),attempts:U.ensure().gateAttempts,access:U.hasAccess()};})()`);
    assert(attempt.rolls===1&&attempt.clock===gate.clock+15&&attempt.remaining===120&&attempt.attempts===1&&!attempt.access,JSON.stringify(attempt));await sleep(350);
    const blocked=await game(`(() => {const U=setup.UpperDistrict;setup.GameModal.close({force:true,silent:true});setup.GameModal._transitionUntil=0;const b=[...document.querySelectorAll('.upper-district-panel button')].find(x=>x.textContent===setup.t('upper.gate.action.message',{name:setup.World.personName(U.knownResidentForBluff())}));return {disabled:b?.disabled,notice:document.querySelector('.upper-district-panel')?.textContent.includes(setup.t('upper.gate.retry',{minutes:120}))};})()`);
    assert(blocked.disabled&&blocked.notice,JSON.stringify(blocked));await snap('03-guard-cooldown.png');assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({init,forge,tabs,views,gate,attempt,blocked,errors},null,2)+'\n');console.log('PASS Chromium: forge, 24 tab labels, 32 unique skills, three viewports, real gate click and cooldown');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
