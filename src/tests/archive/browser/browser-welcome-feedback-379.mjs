#!/usr/bin/env node
/* v0.3.79: real Intro popup, live localisation, no game-state effects. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/welcome-feedback379');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-feedback379-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--window-size=1648,928',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const portInfo=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    assert(portInfo,'Chromium CDP port unavailable');
    const port=portInfo.split(/\r?\n/)[0];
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
    const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>{
        if(asset==='assets/intro.webp') {
            const full=path.join(path.dirname(htmlFile),asset);
            return 'data:image/'+(path.extname(full)==='.webp'?'webp':'png')+';base64,'+fs.readFileSync(full).toString('base64');
        }
        return path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
    });
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    assert(await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && typeof SugarCube.Scripting!=='undefined'`)),'Game not ready');
    await sleep(240);
    const snap=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
    assert(await wait(()=>evalJS(`!!document.querySelector('.intro-feedback-modal')`)), 'Feedback must open automatically on Intro');
    const info=await game(`({version:setup.GAME_VERSION,passage:State.passage,shown:setup.WelcomeFeedback.shown,ageRestricted:setup.AgeGate.requiresConfirmation(),storage:localStorage.getItem(setup.AgeGate.STORAGE_KEY),ageButton:!!document.querySelector('.intro-age-confirm'),href:document.querySelector('.intro-feedback-email').getAttribute('href')})`);
    assert.equal(info.version,'0.3.79'); assert.equal(info.passage,'Intro'); assert.equal(info.shown,true); assert.equal(info.ageRestricted,true); assert.equal(info.storage,null); assert.equal(info.ageButton,true); assert.equal(info.href,'mailto:soupirgames@gmail.com');
    const original=await game(`JSON.stringify(State.variables)`);
    const results=[];
    for (const [width,height] of [[1440,900],[390,844],[360,640]]) {
        await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        for (const [lang,name] of Object.entries({en:'English',fr:'Français',es:'Español',hu:'Magyar'})) {
            await game(`document.querySelector('.intro-feedback-modal [data-soupir-language='+JSON.stringify(${JSON.stringify(name)})+']').click()`);
            await sleep(100);
            const result=await game(`(() => {const m=document.querySelector('.intro-feedback-modal'),r=m.getBoundingClientRect();return {lang:setup.getLanguage(),matches:[...m.querySelectorAll('[data-soupir-i18n-key]')].every(e=>e.textContent===setup.t(e.dataset.soupirI18nKey)),title:m.querySelector('h2').textContent,selected:m.querySelector('.language-button.selected')?.dataset.soupirLanguage,overflow:m.scrollWidth-m.clientWidth,contentOverflow:m.querySelector('.soupir-modal-content').scrollWidth-m.querySelector('.soupir-modal-content').clientWidth,left:r.left,right:r.right,top:r.top,bottom:r.bottom,viewportWidth:innerWidth,viewportHeight:innerHeight,href:m.querySelector('a').getAttribute('href')};})()`);
            assert.equal(result.lang,lang); assert.equal(result.matches,true); assert.equal(result.selected,name); assert.equal(result.href,'mailto:soupirgames@gmail.com');
            assert(result.overflow<=1&&result.contentOverflow<=1&&result.left>=0&&result.right<=result.viewportWidth+1&&result.top>=0&&result.bottom<=result.viewportHeight+1,JSON.stringify(result));
            assert.equal(await game(`JSON.stringify(State.variables)`),original,'Language change must not change campaign state');
            results.push({width,height,...result});
            if(width===1440||width===390)await snap(`feedback-${lang}-${width}.png`);
        }
    }
    await game(`document.querySelector('.intro-feedback-continue').click()`);
    assert.equal(await evalJS(`!!document.querySelector('.intro-feedback-modal')`),false);
    assert.equal(await game(`JSON.stringify(State.variables)`),original,'Closing must not alter campaign state');
    assert.equal(await game(`setup.AgeGate.requiresConfirmation()`),true);
    assert.equal(await game(`setup.WelcomeFeedback.show()`),false,'No duplicate popup');
    await sleep(350);
    await game(`Engine.play('Intro')`); await sleep(350);
    assert.equal(await evalJS(`!!document.querySelector('.intro-feedback-modal')`),false,'No repeated popup on another Intro visit');
    await game(`document.querySelector('.intro-age-confirm').click()`); await sleep(400);
    assert.equal(await game(`State.passage`),'Start'); assert.equal(await game(`setup.AgeGate.requiresConfirmation()`),false);
    assert.equal(await evalJS(`!!document.querySelector('.intro-feedback-modal')`),false);
    assert.equal(await game(`setup.WelcomeFeedback.show()`),false);
    // Reopen via the same automatic handler with a fresh runtime marker, to
    // check the saved language and the X / Escape dismissal paths.
    for(const mode of ['x','escape','backdrop']) {
        await sleep(350); await game(`setup.WelcomeFeedback.shown=false;Engine.play('Intro')`); await sleep(350);
        assert.equal(await game(`setup.getLanguage()`),'hu');
        assert.equal(await evalJS(`!!document.querySelector('.intro-feedback-modal')`),true);
        if(mode==='x')await game(`document.querySelector('.intro-feedback-modal .soupir-modal-close').click()`);
        if(mode==='escape')await evalJS(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
        if(mode==='backdrop')await game(`document.querySelector('.soupir-modal-backdrop').click()`);
        assert.equal(await evalJS(`!!document.querySelector('.intro-feedback-modal')`),false,mode);
        assert.equal(await game(`State.passage`),'Intro');
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({info,results,dismissals:['continue','x','escape','backdrop'],ageGatePreserved:true,noRepeat:true,errors},null,2)+'\n');
    console.log('PASS Chromium: automatic welcome, 4 languages, 3 viewports, mailto, four dismissal methods, unchanged campaign state, adult gate preserved, no repeat');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
