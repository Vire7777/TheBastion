#!/usr/bin/env node
/* Real browser test for isolated hex-and-convoy expedition prototypes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-prototypes349');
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
 const html=fs.readFileSync(htmlFile,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,a=>a.endsWith('.ogg')?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
 const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
 assert(await wait(()=>js(`document.readyState==='complete'&&typeof SugarCube!=='undefined'&&!!SugarCube.Scripting`)),'Game did not load');await sleep(200);
 const setupResult=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,9,0);setup.WorldState.setLocationId(2);Engine.play('BastionExpeditionYard');
   setup.ExpeditionLab.mountMenu();
   const a=document.querySelector('#menu-item-expedition-test');const b=document.querySelector('#menu-item-saves');
   return {version:setup.GAME_VERSION,menu:!!a,previous:b?.previousElementSibling?.id,missionCount:setup.ExpeditionLab.MISSIONS.length,hexCount:setup.ExpeditionLab.HEX.length};
 })()`);
 assert.equal(setupResult.version,JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,'../version.json'),'utf8')).gameVersion);assert(setupResult.menu);assert.equal(setupResult.previous,'menu-item-expedition-test');assert.equal(setupResult.missionCount,8);assert.equal(setupResult.hexCount,37);
 const settingView=await game(`(() => {
   document.querySelector('#menu-item-settings a')?.click();
   const el=document.querySelector('#setting-control-soupirshowunavailablechoices');
   const label=document.querySelector('#setting-label-soupirshowunavailablechoices');
   const result={found:!!el,default:settings.soupirShowUnavailableChoices??false,label:label?.textContent||null};
   if(typeof Dialog!=="undefined"&&typeof Dialog.close==="function")Dialog.close();
   return result;
 })()`);
 assert(settingView.found&&settingView.default===false,JSON.stringify(settingView));
 assert(settingView.label&&settingView.label.includes('choix'),JSON.stringify(settingView));
 const click=await game(`(() => {document.querySelector('#menu-item-expedition-test a').click();return {overlay:!!document.querySelector('.expedition-test-overlay'),cards:document.querySelectorAll('.expedition-test-mission').length};})()`);
 assert.deepEqual(click,{overlay:true,cards:8});
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 await screenshot('01-test-mission-select.png');
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await sleep(90);
 const mobile=await game(`(() => {const p=document.querySelector('.expedition-test-panel'),c=document.querySelector('.expedition-test-content');const rect=p.getBoundingClientRect();return {width:rect.width,left:rect.left,viewport:innerWidth,scrollable:c.scrollHeight>c.clientHeight,overflowX:document.documentElement.scrollWidth>innerWidth};})()`);
 assert(mobile.width<=mobile.viewport&&mobile.left>=-1&&mobile.scrollable&&!mobile.overflowX,JSON.stringify(mobile));
 await screenshot('01b-test-mobile.png');
 await call('Emulation.clearDeviceMetricsOverride');
 await sleep(90);

 const different=await game(`(() => {const P=setup.ExpeditionLab;const q=[];for(let i=0;i<4;i++){const r=P.start('rondeHarvest',i);q.push({level:r.difficulty,quota:r.quota,events:Object.keys(r.eventMap).length,mode:r.mode});}P.render();return q;})()`);
 different.forEach((x,i)=>{assert.equal(x.level,i);assert(x.quota>=[2,3,5,7][i]&&x.quota<=[3,5,7,9][i]);assert.equal(x.events,x.quota);});
 const geometry=await game(`(() => {
   const p=[...document.querySelectorAll('.expedition-test-hex')];const tile=(q,r)=>{const el=document.querySelector('[data-hex="'+q+','+r+'"] polygon');const points=el.getAttribute('points').split(' ').map(s=>s.split(',').map(Number));const x=points.reduce((t,p)=>t+p[0],0)/6,y=points.reduce((t,p)=>t+p[1],0)/6;return {points,x,y};};const a=tile(0,0),b=tile(1,0),c=tile(0,1);return {count:p.length,edgeHorizontal:Math.hypot(a.x-b.x,a.y-b.y),edgeDiagonal:Math.hypot(a.x-c.x,a.y-c.y),polyFirst:a.points[0]};
 })()`);
 assert.equal(geometry.count,37);
 assert(Math.abs(geometry.edgeHorizontal-Math.sqrt(3)*25)<0.03,JSON.stringify(geometry));
 assert(Math.abs(geometry.edgeDiagonal-Math.sqrt(3)*25)<0.03,JSON.stringify(geometry));
 await screenshot('02-hex-map.png');
 const behavior=await game(`(() => {
   const P=setup.ExpeditionLab;const r=P.active;const key=Object.keys(r.eventMap).find(k=>P.DIRECTIONS.some(([q,s])=>k===q+','+s));
   const [dq,dr]=key.split(',').map(Number);P.move(dq,dr);
   const pending=!!r.pending;const pre={position:{...r.position},events:r.eventsSeen,visible:document.querySelectorAll('.expedition-test-choice').length,unavailable:document.querySelectorAll('.expedition-test-choice:disabled').length};
   if(r.pending){const choice=r.pending.choices.find(c=>!c.skill);P.resolve(choice.id);}
   // Restore home and exercise medical escort without touching game data.
   r.pending=null;r.position={q:0,r:0};r.crew[1].status='injured';r.crew[2].status='injured';r.crew[3].status='dead';r.crew[4].status='dead';r.crew[5].status='dead';
   const blocked=!P.move(1,0);const left=P.leave(1);const moved=P.move(1,0);
   return {pending,pre,blocked,left,moved,at:r.position,crew:r.crew.map(c=>c.status)};
 })()`);
 assert(behavior.pending);assert.equal(behavior.pre.unavailable,0);assert(behavior.blocked&&behavior.left&&behavior.moved,JSON.stringify(behavior));
 const recover=await game(`(() => {
   const P=setup.ExpeditionLab,r=P.active;
   if(r.pending){const safe=r.pending.choices.find(c=>c.effect==='safe'&&P.available(c))||r.pending.choices.find(c=>P.available(c));P.resolve(safe.id);}
   const moved=P.move(-1,0),unloaded=P.unload(),picked=P.pickup(1),unloadedAgain=P.unload(),ended=P.endHex(false);
   return {moved,unloaded,picked,unloadedAgain,ended,outcome:r.outcome,crew:r.crew.map(c=>c.status),waiting:r.crew.filter(c=>c.status==='waiting').length};
 })()`);
 assert(recover.moved&&recover.unloaded&&recover.picked&&recover.unloadedAgain&&recover.ended,JSON.stringify(recover));
 assert.equal(recover.waiting,0);

 const locked=await game(`(() => {const P=setup.ExpeditionLab;const r=P.start('rondeHarvest',0);r.pending=P.makeEvent('rField');settings.soupirShowUnavailableChoices=false;P.render();const hidden=document.querySelectorAll('.expedition-test-choice').length;settings.soupirShowUnavailableChoices=true;P.render();const shown=document.querySelectorAll('.expedition-test-choice').length;const disabled=document.querySelectorAll('.expedition-test-choice:disabled').length;settings.soupirShowUnavailableChoices=false;P.render();return {hidden,shown,disabled};})()`);
 assert(locked.shown>=locked.hidden,JSON.stringify(locked));assert(locked.disabled>0,JSON.stringify(locked));
 await screenshot('03-hidden-choice-setting.png');
 const allMissions=await game(`(() => {
   const P=setup.ExpeditionLab;return P.MISSIONS.map(m=>{const r=P.start(m.id,0);P.render();return {id:m.id,mode:r.mode,visible:!!document.querySelector(m.mode==='hex'?'.expedition-test-hexmap':'.expedition-test-truck')};});
 })()`);
 assert.equal(allMissions.length,8);assert(allMissions.every(m=>m.visible),JSON.stringify(allMissions));
 const campaignBefore=await game(`(() => {const P=setup.ExpeditionLab;P.active=null;P.render();return JSON.stringify(State.variables);})()`);
 const motion=await game(`(() => {
   const P=setup.ExpeditionLab;P.start('merchantCaravan',0);P.render();const moving=document.querySelector('.expedition-test-road-scene.is-moving');
   const horizon=document.querySelector('.expedition-test-horizon');return {moving:!!moving,animation:horizon?getComputedStyle(horizon).animationName:null};
 })()`);
 assert(motion.moving&&motion.animation==='expedition-test-scroll',JSON.stringify(motion));
 await screenshot('04-convoy-moving.png');
 const convoy=await game(`(() => {
   const P=setup.ExpeditionLab;let r=P.start('supplyRun',0);P.render();let outbound=0,after=0,safety=0;
   while(r.phase==='outbound'&&safety++<12){P.nextRoad();if(r.pending){outbound++;P.resolve(r.pending.choices.find(c=>!c.skill).id);}}
   const atDestination=r.phase==='delivery';const delivered=P.deliver();
   safety=0;while(!r.ended&&safety++<15){P.nextRoad();if(r.pending){after++;P.resolve(r.pending.choices.find(c=>!c.skill).id);}}
   return {outbound,after,atDestination,delivered,ended:r.ended,outcome:r.outcome,events:r.eventsSeen,quota:r.quota,phase:r.phase,roadScene:!!document.querySelector('.expedition-test-road-scene'),truck:!!document.querySelector('.expedition-test-truck')};
 })()`);
 assert(convoy.atDestination&&convoy.delivered&&convoy.ended,JSON.stringify(convoy));assert.equal(convoy.events,convoy.quota);assert(convoy.outbound>=1&&convoy.after>=1);assert(convoy.roadScene&&convoy.truck);
 await screenshot('04-convoy-result.png');
 const abort=await game(`(() => {const P=setup.ExpeditionLab;const r=P.start('aidConvoy',0);P.abort();let safety=0;while(!r.ended&&safety++<10){P.nextRoad();if(r.pending)P.resolve(r.pending.choices.find(c=>!c.skill).id);}return {delivered:r.delivered,ended:r.ended,outcome:r.outcome};})()`);
 assert.equal(abort.delivered,false);assert.equal(abort.ended,true);assert.equal(abort.outcome,'failed');
 const campaignAfter=await game(`(() => JSON.stringify(State.variables))()`);
 assert.equal(campaignBefore,campaignAfter,'Sandbox changed saved campaign state');
 await game(`(() => {setup.ExpeditionLab.close();return true;})()`);
 const closed=await game(`(() => ({overlay:!!document.querySelector('.expedition-test-overlay'),active:!!setup.ExpeditionLab.active}))()`);
 assert.deepEqual(closed,{overlay:false,active:false});
 assert.deepEqual(exceptions,[],`Chromium errors ${exceptions.join(' | ')}`);
 const results={setupResult,settingView,click,mobile,different,geometry,behavior,recover,locked,allMissions,motion,convoy,abort,closed,exceptions};
 fs.writeFileSync(path.join(outDir,'browser-prototypes349.json'),JSON.stringify(results,null,2)+'\n');
 console.log('PASS Chromium: sidebar TEST, 8 missions, 4 risk levels, 37 touching hexes, skills hidden, rescue, convoy delivery+return, abort, isolated saves');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
