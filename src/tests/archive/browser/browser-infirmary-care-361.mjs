#!/usr/bin/env node
/* v0.3.61: real rendered infirmary and debt controls, isolated storage. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import { versionAtLeast as atLeast, versionBetween as between } from "../../version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/infirmary361');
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
 assert(versionAtLeast("0.3.61",bootstrap.version));assert(bootstrap.available,JSON.stringify(bootstrap));
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 await game(`setup.InfirmaryDistrict.openTreatments()`);await sleep(750);
 const treatmentMenu=await js(`(() => ({intro:document.querySelector('.infirmary-treatment-modal .central-modal-lead')?.textContent,cards:[...document.querySelectorAll('.infirmary-treatment-modal .infirmary-treatment-card')].map(e=>({label:e.querySelector('h3')?.textContent,disabled:e.querySelector('button')?.disabled}))}))()`);
 assert.equal(treatmentMenu.cards.length,4,JSON.stringify(treatmentMenu));assert(treatmentMenu.intro.includes('intoxication'),JSON.stringify(treatmentMenu));assert(treatmentMenu.cards[1].disabled);assert(!treatmentMenu.cards[2].disabled);
 await screenshot('01-illness-only-menu.png');
 const quoted=await game(`setup.InfirmaryDistrict.treatmentPrice('deep')`);
 await js(`document.querySelectorAll('.infirmary-treatment-modal .infirmary-treatment-card')[2].querySelector('button').click()`);await sleep(800);
 const treated=await game(`({cash:setup.Economy.tokens(),illness:setup.Survival.currentIllness(),treatmentDay:setup.InfirmaryDistrict.ensure().treatmentDay,day:setup.WorldState.currentDay(),passage:State.passage})`);
 assert.equal(treated.cash,60-quoted,JSON.stringify(treated));assert.equal(treated.illness.severity,12);assert.equal(treated.treatmentDay,treated.day);
 const treatmentResult=await wait(()=>js(`document.querySelector('.action-result-318 .action-result-318-entry')?.textContent`));assert(treatmentResult?.includes('maladie')&&!treatmentResult.includes('plaie'),JSON.stringify(treatmentResult));await screenshot('02-illness-result.png');
 await js(`document.querySelector('.action-result-318 .soupir-modal-close').click()`);assert(await wait(()=>js(`!document.querySelector('.action-result-318')`)),'Result not acknowledged');
 await game(`(() => {setup.Economy.setTokens(15);const now=setup.WorldState.absoluteMinute();setup.Survival.medicalDebt().invoices=[{amount:10,deadlineMinute:now+60,rescueNumber:2},{amount:15,deadlineMinute:now+1440,rescueNumber:1}];setup.Navigation.refresh('BastionInfirmaryArrival');return true;})()`);await sleep(800);
 const debtMenu=await js(`(() => ({summary:[...document.querySelectorAll('.infirmary-treatment-terms')].map(e=>e.textContent).find(e=>e.includes('25')&&e.includes('10')),next:[...document.querySelectorAll('.infirmary-district-panel button')].find(e=>e.textContent.includes('prochaine échéance'))?.textContent,full:[...document.querySelectorAll('.infirmary-district-panel button')].find(e=>e.textContent.includes('toute la dette'))?.disabled}))()`);
 await screenshot('03-debt-instalments.png');assert(debtMenu.summary&&debtMenu.next?.includes('10')&&debtMenu.full,JSON.stringify(debtMenu));
 await js(`([...document.querySelectorAll('.infirmary-district-panel button')].find(e=>e.textContent.includes('prochaine échéance'))).click()`);await sleep(750);
 const repaid=await game(`({cash:setup.Economy.tokens(),debt:setup.Survival.medicalDebt().amount,due:setup.Survival.medicalDebtNextAmount(),terminal:setup.GameTime.terminalState()})`);
 assert.deepEqual(repaid,{cash:5,debt:15,due:15,terminal:null});await screenshot('04-debt-after-instalment.png');
 assert.deepEqual(exceptions,[],JSON.stringify(exceptions));fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({bootstrap,treatmentMenu,quoted,treated,treatmentResult,debtMenu,repaid,exceptions,storage:'emulated'},null,2)+'\n');
 console.log('PASS Chromium: illness-only treatment button, actual payment/healing, split debt display and next-instalment button.');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
