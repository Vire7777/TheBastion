#!/usr/bin/env node
/* v0.3.81: exact checkpoint recovery and native save menu on isolated Chromium. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-recovery-381');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const wait=async(fn,ms=23000)=>{const t=Date.now();while(Date.now()-t<ms){const v=await fn();if(v)return v;await sleep(80)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-exp-proto-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--hide-scrollbars','--window-size=1440,950',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try{
 const info=await wait(()=>fs.existsSync(path.join(profile,'DevToolsActivePort'))?fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').trim():null);assert(info,'Missing Chromium port');
 const port=info.split(/\r?\n/)[0];
 const tab=await wait(async()=>{try{return (await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});assert(tab,'Missing tab');
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 let seq=0;const callbacks=new Map(), exceptions=[];
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&callbacks.has(m.id)){const {resolve,reject}=callbacks.get(m.id);callbacks.delete(m.id);m.error?reject(Error(m.error.message)):resolve(m.result||{});}else if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params?.exceptionDetails?.text||'exception');});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;callbacks.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const js=async expr=>{const r=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
 const game=code=>js(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
 await call('Runtime.enable');await call('Page.enable');
 await js(`(() => {for (const k of ['localStorage','sessionStorage']){const values={};Object.defineProperty(window,k,{configurable:true,value:{getItem:x=>values[x]??null,setItem:(x,y)=>{values[x]=String(y)},removeItem:x=>{delete values[x]},clear:()=>{for(const key of Object.keys(values))delete values[key]},get length(){return Object.keys(values).length;}}});}})()`);
 const html=fs.readFileSync(htmlFile,'utf8')
   .replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,a=>a.startsWith('data:')?a:a.endsWith('.ogg')?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
 const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
 assert(await wait(()=>js(`document.readyState==='complete'&&typeof SugarCube!=='undefined'&&!!SugarCube.Scripting`)),'Game did not load');await sleep(200);
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 const bootstrap=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,9,0);setup.WorldState.setLocationId(2);
   const Y=setup.ExpeditionYard,P=setup.ExpeditionLab;const state=Y.ensure({skipRelics:true});Y.syncWorld(state,{forceCrewSync:true});
   setup.PlayerState.setHunger(15);setup.PlayerState.setThirst(10);setup.PlayerState.setFatigue(10);setup.PlayerState.setStress(5);
   const entry={id:'qa-field-road',manifestId:'supplyRun',risk:'low',day:14,minute:540,estimatedHours:6,maxCrew:5,crewIds:[],leaderId:null,status:'scheduled',playerEnrolled:true,playerJoined:false,actualDurationMinutes:0,returnAbsolute:null,createdWeek:2};
   state.expeditionCalendar.expeditions.push(entry);Engine.play('BastionExpeditionYard');
   return {version:setup.GAME_VERSION,entry:entry.id,ready:Y.playerReadyFor(entry),field:!!Y.Field364};
 })()`);
 assert.equal(bootstrap.version,'0.3.81');assert(bootstrap.ready&&bootstrap.field,JSON.stringify(bootstrap));
 await sleep(350);
 const depart=await game(`(() => {const button=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()===setup.t('expedition.departure.leave'));if(button){setup.GameModal._transitionUntil=0;button.click();return 'button';}return setup.ExpeditionYard.beginPlayerExpedition('qa-field-road')?'api':'failed';})()`);
 assert.notEqual(depart,'failed');await sleep(450);
 const recovery=await game(`(() => {
   const Y=setup.ExpeditionYard,F=Y.Field364,P=setup.ExpeditionLab,run=F.current(),entry=Y.entryById(run.entryId);
   if(!run.fieldRecovery381||!P.active)throw Error('Missing live backup');
   window.qa381={checkpoint:run.field364,cash:setup.Economy.tokens(),minute:Y.currentAbsoluteMinute(),crew:JSON.stringify(entry.crewIds)};
   run.field364='';F.detach();F.open(run,entry);
   return {recovery:!!document.querySelector('.expedition-recovery381'),restore:!!document.querySelector('.expedition-recovery-restore381'),saves:!!document.querySelector('.expedition-recovery-saves381'),export:!!document.querySelector('.expedition-recovery-export381')};
 })()`);
 assert(Object.values(recovery).every(Boolean),JSON.stringify(recovery));await screenshot('01-recovery.png');await sleep(800);
 await game(`document.querySelector('.expedition-recovery-restore381').click()`);await sleep(300);
 const restored=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364,run=F.current(),entry=Y.entryById(run.entryId),old=window.qa381;return {identical:run.field364===old.checkpoint,cash:setup.Economy.tokens()===old.cash,time:Y.currentAbsoluteMinute()===old.minute,crew:JSON.stringify(entry.crewIds)===old.crew,field:!!document.querySelector('.expedition-field-modal364')};})()`);
 assert(Object.values(restored).every(Boolean),JSON.stringify(restored));await screenshot('02-restored.png');
 const unavailable=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364,run=F.current(),entry=Y.entryById(run.entryId);delete run.fieldRecovery381;run.field364='invalid';F.detach();F.open(run,entry);return {noRestore:!document.querySelector('.expedition-recovery-restore381'),saves:!!document.querySelector('.expedition-recovery-saves381'),export:!!document.querySelector('.expedition-recovery-export381')};})()`);
 assert(Object.values(unavailable).every(Boolean),JSON.stringify(unavailable));await screenshot('03-no-backup.png');await sleep(800);
 await game(`document.querySelector('.expedition-recovery-saves381').click()`);await sleep(400);
 const saves=await js(`({dialog:!!document.querySelector('#ui-dialog.open'),className:document.querySelector('#ui-dialog')?.className,text:document.querySelector('#ui-dialog-title')?.textContent})`);
 assert(saves.dialog,JSON.stringify(saves));await screenshot('04-native-saves.png');
 assert.deepEqual(exceptions,[]);fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({bootstrap,depart,recovery,restored,unavailable,saves,exceptions},null,2));
 console.log('PASS isolated Chromium recovery, identical saved step, no clock/cash/crew changes, native Saves menu; native disk storage not tested');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
