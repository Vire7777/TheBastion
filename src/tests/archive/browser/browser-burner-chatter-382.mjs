#!/usr/bin/env node
/* v0.3.82: locked Burner chatter scene, real DOM click and one persistent outcome. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {baseVariables} from '../../runtime-fixture.mjs';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/burner-chatter-382');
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
   const age=document.querySelector('.intro-age-confirm'); if(age)age.click();
   Object.assign(State.variables, (${baseVariables.toString()})(setup, {day:15,hour:8,minute:15,locationId:8,location:'workshops',infirmaryStage:'finished'}));
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);setup.NPC.ensurePopulation();
   setup.GameModal.close({silent:true});Engine.play('BastionWorkshops');
   return {version:setup.GAME_VERSION,passage:State.passage};
 })()`);
 assert.equal(bootstrap.version, '0.3.82'); assert.equal(bootstrap.passage,'BastionWorkshops');await sleep(600);
 const opened=await game(`(() => {
   const person=setup.NPC.ensurePopulation().find(p=>p.alive!==false&&Number(p.age)>=18);
   const instance={instanceId:'qa-chatter-browser-382',eventId:'burner_world_chatter',family:'burner_world_pressure',personId:person.id,actorIds:[person.id],chatterKind:'imminent',marker:'qa:browser382',hours:15};
   const s=setup.ContextEvents.ensure(); s.pendingEvent=instance;
   window.qa382={time:setup.WorldState.absoluteMinute(),cash:setup.Economy.tokens(),passage:State.passage};
   const opened=setup.ContextEvents.openPending();
   const button=document.querySelector('.burner-world-chatter-event .context-event-action');
   window.qa382.button=button;
   return {opened,locked:setup.GameModal._locked,scene:!!button,title:document.querySelector('.soupir-modal-header h2')?.textContent};
 })()`);
 assert(opened.opened&&opened.locked&&opened.scene,JSON.stringify(opened));await screenshot('01-before.png');await sleep(850);
 const point=await js(`(() => {const r=window.qa382.button.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 await call('Input.dispatchMouseEvent',{type:'mousePressed',x:point.x,y:point.y,button:'left',clickCount:1});
 await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x,y:point.y,button:'left',clickCount:1});await sleep(600);
 const read=()=>game(`(() => {const s=setup.ContextEvents.ensure();return {closed:!document.querySelector('.burner-world-chatter-event'),unlocked:!setup.GameModal._locked,active:s.activeEvent?.eventId??null,pending:s.pendingEvent?.eventId??null,history:s.history.filter(x=>x.instanceId==='qa-chatter-browser-382').map(x=>x.outcome),ledger:setup.EventLedger.ensure().records.filter(x=>x.id==='scene:qa-chatter-browser-382').length,fact:setup.ContextEvents.fact('burnerChatter:qa:browser382',false),sameTime:setup.WorldState.absoluteMinute()===window.qa382.time,sameCash:setup.Economy.tokens()===window.qa382.cash,samePassage:State.passage===window.qa382.passage};})()`);
 const result=await read();console.log(JSON.stringify({bootstrap,opened,result},null,2));
 assert(result.closed&&result.unlocked&&result.fact&&result.sameTime&&result.sameCash&&result.samePassage,JSON.stringify(result));assert.equal(result.active,null);assert.equal(result.pending,null);assert.deepEqual(result.history,['heard']);assert.equal(result.ledger,1);await screenshot('02-after.png');
 await game(`window.qa382.button.click();`);const repeated=await read();assert.deepEqual(repeated,result);
 assert.deepEqual(exceptions,[]);fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({bootstrap,opened,result,repeated,exceptions},null,2));
 console.log('PASS isolated Chromium: real mouse click, overlay closes, one outcome, no time/cash change, repeat harmless.');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
