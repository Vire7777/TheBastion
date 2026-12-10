#!/usr/bin/env node
/* SugarCube/Chromium v0.3.45 regression: expedition mission skill names in real UI across 4 locales. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expeditions345');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=16000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-expeditions345-'));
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
    const init=await game(`(() => {
        if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
        setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,18,0);setup.WorldState.setLocationId(2);
        Engine.play('BastionExpeditionYard');
        return {version:setup.GAME_VERSION,passage:State.passage};
    })()`);
    assert.equal(init.version, JSON.parse(fs.readFileSync(path.resolve(path.dirname(htmlFile), '..', 'src', 'version.json'), 'utf8')).gameVersion);
    assert.equal(init.passage,'BastionExpeditionYard');
    const results=await game(`(() => {
        const expected={
            rondeHarvest:['mycology','survival','agility','willpower'],
            supplyRun:['navigation','survival','mechanics','preservation'],
            salvageSweep:['scavenging','combat','navigation','survival','appraisal']
        };
        const out=[];
        for(const language of ['English','Français','Español','Magyar']){
            settings.soupirLanguage=language;
            for(const [manifestId, skillIds] of Object.entries(expected)){
                const entry={id:'exp-14-420-999',manifestId,day:14,minute:420,
                    crewIds:[],maxCrew:6,estimatedHours:24,status:'scheduled',risk:'medium'};
                entry.definition=setup.ExpeditionYard.entryDefinition(entry);
                const card=setup.ExpeditionYard.createManifestCard(entry,{joinable:false});
                const visible=card.querySelector('.expedition-manifest-skills')?.textContent || '';
                const wanted=setup.t('expedition.manifest.skills',{skills:skillIds.map(id=>setup.t('skill.'+id+'.name',{},id)).join(', ')});
                const actualSkills=entry.definition.skills.slice(0,5);
                out.push({language,manifestId,visible,wanted,actualSkills,match:visible===wanted&&JSON.stringify(actualSkills)===JSON.stringify(skillIds)});
            }
        }
        settings.soupirLanguage='Français';
        return out;
    })()`);
    assert.equal(results.length,12,'Must verify 3 manifest skill lists in 4 languages');
    for(const value of results) assert(value.match,`Manifest UI mismatch ${JSON.stringify(value)}`);
    assert.deepEqual(browserErrors,[],'Chromium uncaught exceptions');
    fs.mkdirSync(outDir,{recursive:true});
    fs.writeFileSync(path.join(outDir,'expeditions345-skill-cards.json'),JSON.stringify({init,results,browserErrors},null,2)+'\n');
    console.log('PASS Chromium: three expedition cards in FR EN ES HU, 12/12 exact skills, zero exceptions');
}finally{
    try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
