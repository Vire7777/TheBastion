#!/usr/bin/env node
/* Real Chromium regression: expedition choice buttons inherit the same copper
 * palette as standard district actions (normal, hover, disabled) and still work. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-colors346');
const expectedFix=process.env.EXPECT_FIX!=='0';
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const wait=async(fn,ms=18000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(70)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-exp-color-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=1280,900',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
 const info=await wait(()=>fs.existsSync(path.join(profile,'DevToolsActivePort'))?fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').trim():null);
 assert(info,'Chromium CDP port missing');
 const port=info.split(/\r?\n/)[0];
 const target=await wait(async()=>{try{return (await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
 assert(target,'No browser page');
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
 let serial=0;const pending=new Map();const errors=[];
 socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(Error(msg.error.message)):resolve(msg.result||{})}else if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params?.exceptionDetails?.text||'exception')});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
 const js=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
 const game=async code=>js(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
 await call('Runtime.enable');await call('Page.enable');
 await evalStorage();
 async function evalStorage(){await js(`(() => {for(const name of ['localStorage','sessionStorage']){const values={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>Object.hasOwn(values,k)?values[k]:null,setItem:(k,v)=>{values[k]=String(v)},removeItem:k=>{delete values[k]},clear:()=>{for(const k of Object.keys(values))delete values[k]},get length(){return Object.keys(values).length}}});}})()`)}
 const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
 const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
 assert(await wait(()=>js(`document.readyState==='complete' && typeof SugarCube!=='undefined' && !!SugarCube.Scripting`)),'Game not ready');
 await sleep(240);
 const init=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,7,0);setup.WorldState.setLocationId(2);
   Engine.play('BastionExpeditionYard');
   const state=setup.ExpeditionYard.ensure({skipRelics:true});
   const entry=state.expeditionCalendar.expeditions.find(x=>x.status==='scheduled');
   if(!entry) return {error:'No expedition entry'};
   entry.status='playerActive';
   state.activeRun={entryId:entry.id,stage:0,score:0,logs:[],consequences:[],incidentIds:[],incidentDurationMinutes:0,dilemmaId:null,dilemmaChoiceId:null,feedbackKey:null,feedbackTone:'neutral',outcome:null,actualDurationMinutes:null,salary:0,rewards:[],reportPrepared:false};
   setup.ExpeditionYard.openExpeditionRun();
   return {version:setup.GAME_VERSION,entryId:entry.id,manifestId:entry.manifestId,passage:State.passage};
 })()`);
 assert(!init.error,JSON.stringify(init));
 const inspect=()=>game(`(() => {
   const button=document.querySelector('.expedition-run-modal .expedition-choice');
   const reference=[...document.querySelectorAll('.expedition-yard-panel .central-action')].find(el=>!el.classList.contains('is-highlighted')) || document.querySelector('.expedition-yard-panel .central-action');
   if(!button||!reference)return {error:'Missing target or reference',button:!!button,reference:!!reference};
   const sample=el=>{const s=getComputedStyle(el);return {color:s.color,background:s.backgroundColor,border:s.borderTopColor,font:s.fontFamily,padding:s.padding,opacity:s.opacity,cursor:s.cursor}};
   const rect=button.getBoundingClientRect();
   return {choice:sample(button),reference:sample(reference),classes:button.className,number:document.querySelectorAll('.expedition-run-modal .expedition-choice').length,text:button.textContent,rect:{left:rect.left,top:rect.top,width:rect.width,height:rect.height},disabled:button.disabled};
 })()`);
 const normal=await inspect(); assert(!normal.error,JSON.stringify(normal));
 const snapshot=async file=>{const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,file),Buffer.from(shot.data,'base64'))};
 await snapshot(expectedFix?'expedition-choices-copper.png':'expedition-choices-blue.png');
 if(expectedFix){assert(normal.classes.includes('central-action'),'Choice must use shared district button class');for(const field of ['color','background','border','font'])assert.equal(normal.choice[field],normal.reference[field],`Normal ${field} deviates from shared design`)}else{assert(!normal.classes.includes('central-action'),'Baseline should use old class');}
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(normal.rect.left+Math.min(40,normal.rect.width/2)),y:Math.round(normal.rect.top+normal.rect.height/2)});
 await sleep(90);
 const hovered=await inspect();
 const refPoint=await game(`(() => {const r=document.createElement('button');r.type='button';r.className='central-action';r.textContent='Reference action';r.id='test-color-reference';document.querySelector('.expedition-run-modal .soupir-modal-content').append(r);const box=r.getBoundingClientRect();return {x:Math.round(box.left+Math.min(35,box.width/2)),y:Math.round(box.top+box.height/2)};})()`);
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:refPoint.x,y:refPoint.y});
 await sleep(90);
 const hoverRef=await game(`(() => {const e=document.querySelector('#test-color-reference');const s=getComputedStyle(e);const ret={color:s.color,background:s.backgroundColor,border:s.borderTopColor};e.remove();return ret;})()`);
 if(expectedFix){assert.notEqual(hovered.choice.background,'rgb(75, 109, 194)','Blue SugarCube hover was not removed'); assert(/rgb[a]?\(2[0-9][0-9], 1[0-9][0-9], 1[0-9][0-9]/.test(hovered.choice.color),'Hover text should stay warm copper')}
 await game(`(() => {const b=document.querySelector('.expedition-run-modal .expedition-choice');const ref=[...document.querySelectorAll('.expedition-yard-panel .central-action')].find(el=>!el.classList.contains('is-highlighted'))||document.querySelector('.expedition-yard-panel .central-action');b.disabled=true;ref.disabled=true;})()`);
 await sleep(300);
 const disabled=await game(`(() => {const b=document.querySelector('.expedition-run-modal .expedition-choice');const ref=[...document.querySelectorAll('.expedition-yard-panel .central-action')].find(el=>!el.classList.contains('is-highlighted')) || document.querySelector('.expedition-yard-panel .central-action');const pick=e=>{const s=getComputedStyle(e);return {color:s.color,background:s.backgroundColor,border:s.borderTopColor,cursor:s.cursor,disabled:e.disabled}};const a=pick(b),r=pick(ref);b.disabled=false;ref.disabled=false;return {choice:a,reference:r};})()`);
 if(expectedFix){for(const field of ['color','background','border','cursor'])assert.equal(disabled.choice[field],disabled.reference[field],`Disabled ${field} mismatch`)}
 const advance=await game(`(() => {const b=document.querySelector('.expedition-run-modal .expedition-choice');const before=setup.ExpeditionYard.ensure().activeRun.stage;b.click();const run=setup.ExpeditionYard.ensure().activeRun;return {before,after:run?.stage,choiceCount:document.querySelectorAll('.expedition-run-modal .expedition-choice').length,modal:!!document.querySelector('.expedition-run-modal')};})()`);
 assert.equal(advance.after,advance.before+1,'Expedition choice no longer advances');
 const completion=await game(`(() => {const state=setup.ExpeditionYard.ensure(),run=state.activeRun;run.reportPrepared=true;run.outcome='success';run.actualDurationMinutes=180;run.salary=6;setup.ExpeditionYard.openExpeditionRun();const btn=document.querySelector('.expedition-run-modal .expedition-return-button');return {visible:!!btn,classes:btn?.className,background:btn?getComputedStyle(btn).backgroundColor:null};})()`);
 if(expectedFix)assert(completion.visible&&completion.classes.includes('central-action'),'Return button lacks shared action style');
 assert.deepEqual(errors,[],'Chromium runtime errors');
 fs.writeFileSync(path.join(outDir,'style-regression.json'),JSON.stringify({init,normal,hovered,hoverRef,disabled,advance,completion,errors,expectedFix},null,2)+'\n');
 console.log('PASS Chromium expedition palette:',expectedFix?'copper shared-class match + hover + disabled':'baseline default',',',normal.number,'choices, real choice advances');
}finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
