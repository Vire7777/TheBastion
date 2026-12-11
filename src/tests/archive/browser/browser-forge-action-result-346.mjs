#!/usr/bin/env node
/* Real SugarCube/Chromium regression: a forge result wrapped with an injury
 * displays once, and a second action never repeats a closed earlier popup. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/forge346');
const expectedFix=process.env.EXPECT_FIX!=='0';
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-forge346-'));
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
    const init=await game(`(() => {if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();settings.soupirLanguage='Français';SugarCube.Engine.play('BastionWorkshopsForge');return {passage:SugarCube.State.passage,language:settings.soupirLanguage,ready:!!setup.Workshops,version:setup.GAME_VERSION};})()`);
    assert(init.ready,'Workshops not initialized');
    const first=await game(`(() => {const host=document.createElement('div');host.id='qa346-forge';host.style.position='fixed';host.style.zIndex='20000';host.style.left='24px';host.style.bottom='20px';document.body.appendChild(host);setup.DistrictUI.addButton(host,'QA Forge work',()=>setup.Workshops.setResult('workshops.result.job.workBellows.success',{pay:4,employer:'Maître forgeron'},'good'));host.querySelector('button').click();const modal=document.querySelector('.action-result-318');return {modal:!!modal,keys:setup.ActionResults.state().queue[0]?.results?.map(r=>r.key)||[],texts:[...(modal?.querySelectorAll('.action-result-318-entry p')||[])].map(el=>el.textContent)};})()`);
    assert(first.modal&&first.texts.length===1,'First action result must appear once: '+JSON.stringify(first));
    const intermediate=await game(`(() => {document.querySelector('.action-result-318 .soupir-modal-close')?.click();return {queue:setup.ActionResults.state().queue.length,modal:!!document.querySelector('.action-result-318')};})()`);
    assert.equal(intermediate.queue,0,'First action result should be acknowledged');
    await sleep(950);
    const second=await game(`(() => {const existing=setup.Workshops.maybeInjure;setup.Workshops.maybeInjure=()=>({type:'laceration',severity:75,bodyPart:'torso'});const host=document.querySelector('#qa346-forge');host.innerHTML='';setup.DistrictUI.addButton(host,'QA Forge work 2',()=>setup.Workshops.applyJobOutcome('workBellows',setup.Workshops.SMALL_JOBS.workBellows,null,{outcome:'disaster',success:false}));host.querySelector('button').click();setup.Workshops.maybeInjure=existing;const modal=document.querySelector('.action-result-318');return {modal:!!modal,keys:setup.ActionResults.state().queue[0]?.results?.map(r=>r.key)||[],texts:[...(modal?.querySelectorAll('.action-result-318-entry p')||[])].map(el=>el.textContent),body:modal?.textContent,buttonDisabled:host.querySelector('button')?.disabled,latch:setup.DistrictUI._timedActionUntil248,now:Date.now(),location:SugarCube.State.passage,errorCount:document.querySelectorAll('.soupir-modal').length};})()`);
    assert(second.modal,'Second action result modal missing: '+JSON.stringify(second));
    assert.equal(second.texts.length,expectedFix?1:2,'Result count mismatch: '+JSON.stringify(second));
    assert(second.texts.at(-1).includes('Vous vous blessez'),'Final decorated message does not include injury: '+JSON.stringify(second));
    assert(!second.body.includes('Maître forgeron'),'An older acknowledged result leaked into the next action');
    fs.mkdirSync(outDir,{recursive:true});
    const snap=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync(path.join(outDir,expectedFix?'forge346-final-only.png':'forge345-duplicated.png'),Buffer.from(snap.data,'base64'));
    fs.writeFileSync(path.join(outDir,'forge-action-results.json'),JSON.stringify({init,first,intermediate,second,errors,expectedFix},null,2)+'\n');
    assert.deepEqual(errors,[],'Chromium script errors');
    console.log(`PASS Chromium: first action acknowledged, second ${second.texts.length} result block(s) (${expectedFix?'corrected':'baseline'}), no stale action`);
} finally {
    try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
