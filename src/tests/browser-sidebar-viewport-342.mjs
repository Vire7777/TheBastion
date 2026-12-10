#!/usr/bin/env node
/* Real compiled SugarCube sidebar viewport regression, v0.3.42.
   Tests navigability of the last menu link at short desktop/mobile heights. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';

const htmlFile = path.resolve(process.argv[2] || 'build/SoupirTheBastion.html');
const outDir = path.resolve(process.argv[3] || 'qa-sidebar342');
const chromium = process.env.CHROMIUM_BIN || '/usr/bin/chromium';
const expected = process.env.EXPECT_SIDEBAR_FIX !== '0';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const wait = async (fn, ms=15000) => {const since=Date.now();while(Date.now()-since<ms){const val=await fn();if(val)return val;await sleep(60)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-sidebar342-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hide-scrollbars','--window-size=1280,900',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const portContent=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    if(!portContent)throw Error('Chromium CDP port unavailable');
    const port=portContent.split(/\r?\n/)[0];
    const target=await wait(async()=>{try{const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();return list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
    if(!target)throw Error('Chromium page target unavailable');
    socket=new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
    let serial=0; const pending=new Map();
    socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(!message.id || !pending.has(message.id))return;const {resolve,reject}=pending.get(message.id);pending.delete(message.id);if(message.error)reject(Error(message.error.message));else resolve(message.result||{})});
    const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}))});
    const evalJS=async src=>{const r=await call('Runtime.evaluate',{expression:src,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value};
    await call('Runtime.enable'); await call('Page.enable');
    await evalJS(`(() => { for (const name of ['localStorage','sessionStorage']) {const entries={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>entries[k]||null,setItem:(k,v)=>{entries[k]=String(v)},removeItem:k=>{delete entries[k]},clear:()=>{for(const k of Object.keys(entries))delete entries[k]},get length(){return Object.keys(entries).length}}});}})()`);
    const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>{
        const ext=path.extname(asset).toLowerCase();
        return ext==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
    });
    const frame=await call('Page.getFrameTree');
    await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    const ready=await wait(async()=>await evalJS(`document.readyState === 'complete' && !!document.querySelector('#ui-bar-body') && !!document.querySelector('#menu-item-restart a')`));
    if(!ready) throw Error('Sidebar DOM not initialized');
    await sleep(350);
    // Go to a real world passage: it contains all custom sidebar rows above native menu.
    const player=await evalJS(`(() => { if(document.querySelector('.intro-age-confirm')) document.querySelector('.intro-age-confirm').click();
       if(typeof SugarCube!=='undefined') { try { SugarCube.Engine.play('BastionCentralSquare'); } catch(e) { return {error:String(e)}; } }
       SugarCube.Scripting.evalJavaScript('setup.PlayerState.set(\"inventoryUnlocked\",true);setup.WorldState.setMapSeen(true);for(const container of document.querySelectorAll(\"[data-soupir-live-sidebar]\"))setup.GameUI.renderSidebar(container)');
       return {passage:SugarCube.State.passage, links:document.querySelectorAll('#menu li').length,customLinks:document.querySelectorAll('.sidebar-game-links button').length}; })()`);
    if(player?.error)throw Error('Game sidebar passage '+JSON.stringify(player));
    console.log('Loaded game sidebar:',JSON.stringify(player));
    fs.mkdirSync(outDir,{recursive:true});
    let failed=0; const results=[];
    for(const [width,height,mobile] of [[1280,320,false],[1280,430,false],[1280,600,false],[1280,900,false],[901,430,false],[850,430,false],[406,430,true],[390,430,true],[390,600,true],[390,844,true],[320,480,true]]) {
        await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
        await sleep(120);
        const metrics=await evalJS(`(() => {
           const bar=document.querySelector('#ui-bar'),body=document.querySelector('#ui-bar-body'),menu=document.querySelector('#menu'),last=document.querySelector('#menu-item-restart a');
           if(!bar||!body||!menu||!last)return {error:'missing elements'};
           bar.classList.remove('stowed');
           body.scrollTop=body.scrollHeight;const r=last.getBoundingClientRect(),b=body.getBoundingClientRect(),u=bar.getBoundingClientRect();
           const style=getComputedStyle(body),mstyle=getComputedStyle(menu);
           return {viewport:{width:window.innerWidth,height:window.innerHeight},bar:{top:u.top,bottom:u.bottom,height:u.height},scroller:{top:b.top,bottom:b.bottom,height:b.height,scrollHeight:body.scrollHeight,clientHeight:body.clientHeight,scrollTop:body.scrollTop,overflowY:style.overflowY,minHeight:style.minHeight},last:{top:r.top,bottom:r.bottom,height:r.height},lastMargin:Math.round(window.innerHeight-r.bottom),menuPadding:mstyle.paddingBottom,
             insideViewport:r.top>=0&&r.bottom<=window.innerHeight-10,scrollerClipped:b.bottom>window.innerHeight+1,found:!!document.elementFromPoint(Math.min(r.left+r.width/2,window.innerWidth-3),Math.min(r.top+r.height/2,window.innerHeight-3))?.closest('#menu-item-restart')};
        })()`);
        const requiredMargin = mobile || width <= 900 ? 72 : 44;
        const ok=!metrics.error && metrics.insideViewport && !metrics.scrollerClipped && metrics.found && metrics.lastMargin >= requiredMargin;
        if(!ok)failed++;
        const name=`${width}x${height}${mobile?'mobile':'desktop'}`;
        console.log(`${ok?'PASS':'FAIL'} ${name}: ${JSON.stringify(metrics)}`);
        results.push({name,ok,...metrics});
        const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
        fs.writeFileSync(path.join(outDir,name+'.png'),Buffer.from(shot.data,'base64'));
    }
    fs.writeFileSync(path.join(outDir,'results.json'),JSON.stringify(results,null,2)+'\n');
    if(expected && failed)throw Error(`${failed}/${results.length} viewport sidebar layouts failed`);
    console.log(`Sidebar342 ${results.length-failed}/${results.length} passing (expectedFix=${expected})`);
} finally {
    try{socket?.close()}catch{};
    browser.kill('SIGTERM');
    await Promise.race([new Promise(resolve => browser.once('exit', resolve)), sleep(1200)]);
    try { fs.rmSync(profile, {recursive:true, force:true, maxRetries:5, retryDelay:200}); } catch {}
}
