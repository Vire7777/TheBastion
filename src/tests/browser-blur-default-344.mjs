#!/usr/bin/env node
/* SugarCube/Chromium v0.3.44 regression: fresh default, options UI, saved override. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/blur344');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=16000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-blur344-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=1280,900',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const info=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    assert(info,'Chromium CDP unavailable');
    const port=info.split(/\r?\n/)[0];
    const target=await wait(async()=>{try{const list=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();return list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
    assert(target,'Chromium page unavailable');
    socket=new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
    let serial=0;const pending=new Map();const browserErrors=[];
    socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(Error(msg.error.message)):resolve(msg.result||{});}else if(msg.method==='Runtime.exceptionThrown')browserErrors.push(msg.params.exceptionDetails?.text||'exception')});
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
    const evalJS=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
    const game=async code=>evalJS(`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`);
    await call('Runtime.enable');await call('Page.enable');
    await evalJS(`(() => {window.__testStorage={};for(const name of ['localStorage','sessionStorage']){const backing=window.__testStorage[name]={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>Object.prototype.hasOwnProperty.call(backing,k)?backing[k]:null,setItem:(k,v)=>{backing[k]=String(v)},removeItem:k=>{delete backing[k]},clear:()=>{for(const k of Object.keys(backing))delete backing[k]},get length(){return Object.keys(backing).length},key:i=>Object.keys(backing)[i]||null}});}})()`);
    const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    if(!await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && !!SugarCube.Scripting `))) {const info=await evalJS(`({ready:document.readyState,sugar:typeof SugarCube,setup:typeof setup,scene:typeof setup!=='undefined'?typeof setup.SceneBackgrounds:'missing',title:document.title,body:document.body?.innerText?.slice(0,400)})`);throw Error('Game not ready '+JSON.stringify(info)+' err '+JSON.stringify(browserErrors.slice(0,10)));}
    await sleep(150);
    const fresh=await game(`(() => ({blur:settings.soupirBackgroundBlur,id:setup.SceneBackgrounds.blurId(),pixels:setup.SceneBackgrounds.blurPixels(),css:document.documentElement.style.getPropertyValue('--scene-background-blur'),version:setup.GAME_VERSION}))()`);
    const expectedVersion=JSON.parse(fs.readFileSync(path.resolve('src/version.json'),'utf8')).gameVersion;
    assert.deepEqual(fresh,{blur:'medium',id:'medium',pixels:3,css:'3px',version:expectedVersion});
    const options=await game(`(() => {UI.settings();setup.SceneBackgrounds.localizeBlurSettingsDialog();const select=document.querySelector('#setting-control-soupirbackgroundblur');return {exists:!!select,index:select?.selectedIndex,value:select?.value,label:select?.selectedOptions?.[0]?.textContent,expected:setup.SceneBackgrounds.blurCopy().medium}})()`);
    assert(options.exists && options.index===2 && options.label===options.expected,'The medium option is not selected by default: '+JSON.stringify(options));
    fs.mkdirSync(outDir,{recursive:true});
    const snap=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    fs.writeFileSync(path.join(outDir,'options-default-medium.png'),Buffer.from(snap.data,'base64'));
    const optOut=await game(`(() => {const select=document.querySelector('#setting-control-soupirbackgroundblur');select.selectedIndex=0;select.dispatchEvent(new Event('change',{bubbles:true}));return {blur:settings.soupirBackgroundBlur,px:setup.SceneBackgrounds.blurPixels(),css:document.documentElement.style.getPropertyValue('--scene-background-blur')}})()`);
    assert.deepEqual(optOut,{blur:'off',px:0,css:'0px'},'Manual blur-off choice was lost');
    const saved=await game(`(() => {Setting.save();const snapshot=JSON.stringify(window.__testStorage.localStorage);const before=settings.soupirBackgroundBlur;settings.soupirBackgroundBlur='medium';Setting.load();return {before,after:settings.soupirBackgroundBlur,snapshotSize:snapshot.length,storageKeys:Object.keys(window.__testStorage.localStorage)}})()`);
    assert.equal(saved.before,'off');assert.equal(saved.after,'off','SugarCube failed to reload explicit off preference');
    assert(saved.snapshotSize>2 && saved.storageKeys.length>0,'SugarCube did not persist the preference');
    fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,'blur-344-result.json'),JSON.stringify({fresh,options,optOut,saved,browserErrors},null,2)+'\n');
    assert.deepEqual(browserErrors,[],'Browser exceptions');
    console.log('PASS Chromium blur-regression: default Medium 3 px, option selection, manual None 0 px, stored user preference reload');
}finally{
    try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
