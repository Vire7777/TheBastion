#!/usr/bin/env node
/* v0.3.89: employee treatment and promotion gift controls, isolated storage. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/infirmary388');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const wait=async(fn,ms=23000)=>{const t=Date.now();while(Date.now()-t<ms){const v=await fn();if(v)return v;await sleep(80)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-infirmary-'));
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
 const bootstrap=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   setup.GameModal.close({force:true,silent:true});
   settings.soupirLanguage='Fran\u00e7ais';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(4,10,0);setup.WorldState.setLocationId(3);
   setup.WorldState.set('infirmaryAssessmentComplete',true);setup.WorldState.set('infirmaryStage','finished');
   setup.Housing.assign('shared');setup.WorldState.set('infirmaryStage','finished');
   setup.PlayerState.setHealth(100);setup.PlayerState.setHunger(0);setup.PlayerState.setThirst(0);setup.PlayerState.setFatigue(0);
   setup.Economy.setTokens(60);setup.PlayerState.setInjuries([]);setup.Survival.startIllness('foodPoisoning',{severity:24,remainingSleeps:4});
   Engine.play('BastionInfirmaryArrival');
   return {version:setup.GAME_VERSION,passage:State.passage,available:setup.InfirmaryDistrict.available(),illness:setup.Survival.currentIllness()};
 })()`);
 assert.equal(bootstrap.version,'0.3.89');assert(bootstrap.available,JSON.stringify(bootstrap));
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 const click=async selector=>{const point=await js(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e||e.disabled)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);assert(point,selector);await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});};
 const quotes=await game(`(() => {const I=setup.InfirmaryDistrict;const s=I.ensure();s.activeCareer='care';s.careCareer.grade=0;s.careCareer.pendingPromotion=1;I.syncEmployment(s);s.supplyLevel=2;return {dressing:I.treatmentPrice('dressing'),deep:I.treatmentPrice('deep'),recovery:I.treatmentPrice('recovery'),doseCount:setup.Drugs.inventoryDoseCount(),cash:setup.Economy.tokens()};})()`);
 assert.equal(quotes.recovery,1);
 await game(`setup.InfirmaryDistrict.openTreatments()`);await sleep(600);
 const menu=await js(`([...document.querySelectorAll('.infirmary-treatment-modal .infirmary-treatment-card')].map(e=>({label:e.querySelector('h3')?.textContent,terms:e.querySelector('.infirmary-treatment-terms')?.textContent,disabled:e.querySelector('button')?.disabled})))`);
 assert.equal(menu.length,4);assert(!menu[2].disabled);assert(menu[2].terms.includes(String(quotes.deep)));assert(menu[3].terms.includes('1'));
 await screenshot('01-staff-treatments.png');
 await click('.infirmary-treatment-modal .infirmary-treatment-card:nth-child(3) button');await sleep(900);
 const treated=await game(`({cash:setup.Economy.tokens(),illness:setup.Survival.currentIllness(),treatmentDay:setup.InfirmaryDistrict.ensure().treatmentDay,day:setup.WorldState.currentDay()})`);assert.equal(treated.cash,quotes.cash-quotes.deep);assert.equal(treated.illness.severity,12);assert.equal(treated.treatmentDay,treated.day);
 await screenshot('02-deep-treatment.png');
 await game(`setup.GameModal.close({force:true,silent:true});setup.Work.open()`);await sleep(650);
 const work=await js(`document.querySelector('.work-modal')?.textContent`);assert(work?.includes('mycélium')&&work.includes('8 jetons')&&!work.includes('Au moins une ration')&&work.includes('tarifs médicaux du personnel'),JSON.stringify(work));
 await screenshot('03-staff-career.png');
 await click('.work-modal .work-card-offer button');await sleep(950);
 const promoted=await game(`(() => {const s=setup.InfirmaryDistrict.ensure();return {grade:s.careCareer.grade,pending:s.careCareer.pendingPromotion,doseCount:setup.Drugs.inventoryDoseCount(),giftGrades:s.carePromotionGiftGrades,queued:setup.Inventory.pendingAt('infirmary').filter(r=>r.source==='infirmaryCarePromotion').length,result:s.lastResult?.key,cash:setup.Economy.tokens()};})()`);
 assert.equal(promoted.grade,1);assert.equal(promoted.pending,null);assert.deepEqual(promoted.giftGrades,[1]);assert.equal(promoted.doseCount+promoted.queued,quotes.doseCount+1);assert.equal(promoted.cash,treated.cash);assert.deepEqual(exceptions,[]);
 await screenshot('04-promotion.png');
 fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({bootstrap,quotes,menu,treated,work,promoted,exceptions,storage:'emulated',media:'neutral placeholders'},null,2)+'\n');
 console.log('PASS Chromium: actual treatment and promotion clicks, displayed tariffs, payment, one promotion gift.');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
