#!/usr/bin/env node
/* v0.3.90: guard recruitment with real DOM clicks and deferred results. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {baseVariables} from '../../runtime-fixture.mjs';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/guard-recruitment-390');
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
   document.querySelector('.intro-age-confirm')?.click();
   Object.assign(State.variables, (${baseVariables.toString()})(setup,{day:1,hour:9,minute:0,locationId:1,location:'entranceBarracks',infirmaryStage:'finished',bastionMapSeen:true,employment:'none',bastionStatus:'resident',money:12}));
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);
   const C=setup.CharacterCreation,ch=C.ensureCharacter();ch.age=29;ch.name='Davor';ch.sex='male';ch.musculature='average';C.selectOccupation('guard');C.selectBackground('anotherBastion');C.toggleTrait('tough');C.addSkillPoint('composure');C.addSkillPoint('composure');C.addSkillPoint('survival');ch.creationComplete=true;ch.medicalCleared=true;ch.interrogationComplete=true;
   setup.NPC.ensurePopulation();setup.GameModal.close({silent:true});Engine.play('BastionEntranceDistrict');
   return {version:setup.GAME_VERSION,passage:State.passage};
 })()`);
 assert.equal(bootstrap.version,'0.3.90'); await sleep(800);
 const read=()=>game(`({kind:setup.GameModal._modalKind,grade:setup.EntranceBarracks.ensure().career.grade,score:setup.EntranceBarracks.ensure().application.lastQuizScore,queue:setup.ActionResults.state().queue.length,labels:[...document.querySelectorAll('.soupir-modal button')].map(x=>x.textContent)})`);
 const click=async (selector,label)=>{
  const point=await js(`(() => {const b=[...document.querySelectorAll(${JSON.stringify(selector)})].find(x=>x.textContent.trim()===${JSON.stringify(label)}&&!x.disabled); if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  assert(point,'missing button '+label);await call('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await call('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});await sleep(850);
 };
 const t=key=>game(`setup.t(${JSON.stringify(key)})`);
 await click('button',await t('barracks.action.apply'));
 let state=await read();assert.equal(state.kind,'barracks-recruitment-intro-modal',JSON.stringify(state));assert(state.queue>=1);await screenshot('01-intro.png');
 const steps=[state];await click('.soupir-modal button',await t('barracks.recruitment.start'));
 const policy={burnersGate:'defend',closingGate:'close',crocheuseTrace:'block',alertCrowd:'explain',contaminatedArrival:'isolate',abandonedPost:'cover',nightKnock:'verify',burnerExtra:'delay',dangerousOrder:'signal',woundedOutside:'observe'};
 for(let i=0;i<5;i++){state=await read();assert.equal(state.kind,'barracks-recruitment-quiz-modal');steps.push(state);if(i===0)await screenshot('02-question.png');const q=await game('setup.EntranceBarracks._recruitmentQuiz.questions[setup.EntranceBarracks._recruitmentQuiz.index]');await click('.soupir-modal button',await t('barracks.recruitment.answer.'+q+'.'+policy[q]));state=await read();assert.equal(state.kind,'barracks-recruitment-feedback-modal');await click('.soupir-modal button',await t('barracks.recruitment.continue'));}
 state=await read();assert.equal(state.kind,'barracks-recruitment-result-modal');assert.equal(state.grade,0);steps.push(state);await screenshot('03-result.png');
 await click('.soupir-modal button',await t('barracks.recruitment.finish'));state=await read();assert.equal(state.kind,'action-result-318');assert(state.queue>=1);await screenshot('04-queued-result.png');
 for(let i=0;i<5&&state.kind==='action-result-318';i++){await click('.soupir-modal-close','×');state=await read();}
 assert.equal(state.queue,0);assert.equal(state.grade,0);assert.deepEqual(exceptions,[]);fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({bootstrap,steps,state,exceptions},null,2));console.log('PASS Chromium: actual application, five questions, feedback, employment, deferred results drained.');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
