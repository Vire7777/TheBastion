#!/usr/bin/env node
/* v0.3.66: official expedition UI, localization, compact mobile layout, and campaign isolation. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-polish-366');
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
   .replace(/assets\/backgrounds\/convoy\/([a-z-]+\.webp)/g,(a,name)=>'data:image/webp;base64,'+fs.readFileSync(path.join(path.dirname(htmlFile),'assets','backgrounds','convoy',name)).toString('base64'))
   .replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,a=>a.startsWith('data:')?a:a.endsWith('.ogg')?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=');
 const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
 assert(await wait(()=>js(`document.readyState==='complete'&&typeof SugarCube!=='undefined'&&!!SugarCube.Scripting`)),'Game did not load');await sleep(200);
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 const bootstrap=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   settings.soupirLanguage='Français';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,9,0);setup.WorldState.setLocationId(2);
   const Y=setup.ExpeditionYard,P=setup.ExpeditionLab;const state=Y.ensure({skipRelics:true});Y.syncWorld(state,{forceCrewSync:true});
   setup.PlayerState.setHunger(15);setup.PlayerState.setThirst(10);setup.PlayerState.setFatigue(10);setup.PlayerState.setStress(5);
   const entry={id:'qa-field-road',manifestId:'supplyRun',risk:'low',day:14,minute:540,estimatedHours:6,maxCrew:5,crewIds:[],leaderId:null,status:'scheduled',playerEnrolled:true,playerJoined:false,actualDurationMinutes:0,returnAbsolute:null,createdWeek:2};
   state.expeditionCalendar.expeditions.push(entry);Engine.play('BastionExpeditionYard');
   return {version:setup.GAME_VERSION,entry:entry.id,ready:Y.playerReadyFor(entry),field:!!Y.Field364};
 })()`);
 assert.equal(bootstrap.version,'0.3.66');assert(bootstrap.ready&&bootstrap.field,JSON.stringify(bootstrap));
 await sleep(350);
 const settingsClick=await game(`(() => {const a=document.querySelector('#menu-item-settings a');if(!a)throw Error('Missing options');if(document.querySelector('#menu-item-expedition-test'))throw Error('Laboratory still visible in main menu');a.click();return true;})()`);
 assert(settingsClick);assert(await wait(()=>js(`!!document.querySelector('#soupir-expedition-test-settings button')`)),'Test tools section missing');
 const settingsCheck=await game(`(() => {const d=document.querySelector('#soupir-expedition-test-settings');d.open=true;const label=d.querySelector('summary').textContent;const button=d.querySelector('button');window.__labBefore=JSON.stringify(State.variables);return {label,text:button.textContent,disabled:button.disabled};})()`);
 assert.equal(settingsCheck.label,'Outils de test');assert(!settingsCheck.disabled);await screenshot('00-test-tools-settings.png');
 const lab=await game(`(() => {document.querySelector('#soupir-expedition-test-settings button').click();return {open:!!document.querySelector('.expedition-test-overlay'),cards:document.querySelectorAll('.expedition-test-mission').length};})()`);
 assert(lab.open&&lab.cards===8,JSON.stringify(lab));
 const labClosed=await game(`(() => {setup.ExpeditionLab.close();return {closed:!document.querySelector('.expedition-test-overlay'),unchanged:JSON.stringify(State.variables)===window.__labBefore,different:Object.keys(State.variables).filter(k=>JSON.stringify(State.variables[k])!==JSON.stringify(JSON.parse(window.__labBefore)[k]))};})()`);
 assert(labClosed.closed&&labClosed.unchanged,JSON.stringify(labClosed));
 const depart=await game(`(() => {const button=[...document.querySelectorAll('button,a')].find(x=>x.textContent.trim()===setup.t('expedition.departure.leave'));if(button){setup.GameModal._transitionUntil=0;button.click();return 'button';}return setup.ExpeditionYard.beginPlayerExpedition('qa-field-road')?'api':'failed';})()`);
 assert.notEqual(depart,'failed');await sleep(450);
 const first=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364,P=setup.ExpeditionLab,N=P.narrative362,r=P.active;const run=F.current();if(!run||!r||!document.querySelector('.expedition-field-modal364'))throw Error('Missing official field modal');
    const entry=Y.entryById(run.entryId);if(r.crew.slice(1).map(c=>c.profile363.sourceId).join('|')!==entry.crewIds.join('|'))throw Error('Wrong roster');
    window.__fieldStart=Y.currentAbsoluteMinute();window.__fieldCash=setup.Economy.tokens();
    N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:30});
    const button=[...document.querySelectorAll('.expedition-test-story-side > button')].find(b=>b.textContent===P.t('continue'));if(!button)throw Error('No road continue button');setup.GameModal._transitionUntil=0;button.click();
    return {entry:entry.id,crew:entry.crewIds,scene:r.pending?.id,checkpoint:!!run.field364,real:r.companions363.real,road:!!document.querySelector('.expedition-test-road-scene'),notice:document.querySelector('.expedition-test-footer')?.textContent};})()`);
 assert(first.scene&&first.road&&first.checkpoint&&first.real===first.crew.length,JSON.stringify(first));await screenshot('01-official-road.png');
 const languages=await game(`(() => {const P=setup.ExpeditionLab,F=setup.ExpeditionYard.Field364;const original=settings.soupirLanguage;const seed=P.active.seed,results=[];for(const [lang,code] of Object.entries(setup.languageDefinitions)){settings.soupirLanguage=lang;P.render();const goal=document.querySelector('.expedition-objective366');if(!goal||!goal.textContent.includes(F.copy366[code.code].objective))throw Error('Missing local objective '+lang);if(!document.querySelector('.expedition-roster366 summary'))throw Error('Missing roster');results.push({lang,code:code.code,text:goal.textContent});}settings.soupirLanguage=original;P.render();if(P.active.seed!==seed)throw Error('Rerender altered random stream');return results;})()`);
 assert.equal(languages.length,4);
 const viewports=[];
 for(const [width,height] of [[390,844],[768,1024],[1440,950]]){
   await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(100);
   await game(`(() => {const d=document.querySelector(".expedition-stats366");d.open=innerWidth>800;setup.ExpeditionLab.render();})()`);
   const check=await game(`(() => {const content=document.querySelector('.expedition-polish366'),goal=document.querySelector('.expedition-objective366'),choices=document.querySelector('.expedition-test-choices');if(!content||!goal||!choices)throw Error('Missing expedition UI');return {width:innerWidth,overflow:content.scrollWidth-content.clientWidth,goalOverflow:goal.scrollWidth-goal.clientWidth,choicesOverflow:choices.scrollWidth-choices.clientWidth,phase:document.querySelector('.is-current-phase')?.textContent,compact:!document.querySelector(".expedition-stats366").open,storyFirst:content.querySelector(".expedition-test-layout").firstElementChild.classList.contains("expedition-test-story-side")};})()`);
   assert(check.overflow<=2&&check.goalOverflow<=2&&check.choicesOverflow<=2&&check.compact===(width<=800)&&check.storyFirst===(width<=800),JSON.stringify(check));viewports.push(check);await screenshot('viewport-'+width+'.png');
 }
 await call('Emulation.clearDeviceMetricsOverride');await sleep(100);
 const dialogue=await game(`(() => {const F=setup.ExpeditionYard.Field364,P=setup.ExpeditionLab,C=P.companions363,r=P.active,e=r.pending;const b=document.querySelector('.expedition-companion-choice-363');if(!b)throw Error('No companion option');setup.GameModal._transitionUntil=0;b.click();const d=C.preview(r,e);if(!d.talk)throw Error('Talk not applied');const checkpoint=F.current().field364;b.click();if(checkpoint!==F.current().field364)throw Error('Duplicate conversation');const restored=F.decode(checkpoint,F.current().entryId);if(C.preview(restored,restored.pending).talk!==d.talk)throw Error('Conversation not saved');return {talk:d.talk,speaker:d.primary.c.name,checkpointBytes:checkpoint.length};})()`);
 assert(dialogue.talk);await screenshot('02-official-conversation.png');
 // Actual SugarCube save slot on the browser harness's emulated storage.
 let slot;
 try {slot=await game(`(() => {const F=setup.ExpeditionYard.Field364,P=setup.ExpeditionLab;setup.SaveSystem.commitActiveState();window.__fieldSaved=F.current().field364;const saved=Save.slots.save(0,'Field QA');if(!Save.slots.has(0))return {saved:false,reason:'slot absent'};const r=P.active;const c=r.pending.choices.find(x=>P.available(x));P.resolve(c.id);const changed=F.current().field364!==window.__fieldSaved;return {saved:true,changed,loaded:Save.slots.load(0)};})()`);await sleep(550);if(slot.saved)slot.restored=await game(`setup.ExpeditionYard.Field364.current()?.field364===window.__fieldSaved&&!!document.querySelector('.expedition-field-modal364')`);}catch(e){slot={saved:false,error:String(e)};}
 console.log('Save slot result:',JSON.stringify(slot));
 const result=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364,P=setup.ExpeditionLab,N=P.narrative362;const r=P.active,run=F.current();N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:30});
    let guard=0,clicked=false;while(!r.ended&&guard++<100){if(r.pending){const e=r.pending,c=e.type==='dilemma'&&e.id==='burnerRequisition'?e.choices.find(c=>c.id==='surrenderCrates'):e.choices.find(c=>P.available(c)&&c.effect==='safe')||e.choices.find(c=>P.available(c)&&c.id!=='deferSite');if(!c)throw Error('No available choice '+JSON.stringify(e));if(e.type==='dilemma'&&e.id==='burnerRequisition'){const visible=e.choices.filter(c=>P.available(c)||P.showUnavailable());const b=document.querySelectorAll('.expedition-test-choices .expedition-test-choice')[visible.indexOf(c)];if(!b||b.disabled)throw Error('Missing dilemma button');setup.GameModal._transitionUntil=0;b.click();clicked=true;}else if(!P.resolve(c.id))throw Error('Choice failed');}else if(r.phase==='delivery'){if(!P.deliver())throw Error('Delivery failed');}else if(!P.nextRoad())throw Error('Road failed');}
    if(!r.ended||!run.reportPrepared||!clicked)throw Error('No report or dilemma');return {ended:r.ended,outcome:run.outcome,salary:run.salary,minutes:run.actualDurationMinutes,cargo:r.deliveredCargo,button:!!document.querySelector('.expedition-return-button'),logged:r.narrative362.logs.length};})()`);
 assert(result.ended&&result.button&&result.cargo===75,JSON.stringify(result));await screenshot('03-official-report.png');
 const finish=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364;const r=F.current();const button=document.querySelector('.expedition-return-button');setup.GameModal._transitionUntil=0;button.click();const report=Y.reports().find(x=>x.expeditionId==='qa-field-road');return {report:!!report,field:!!report?.field364,paid:setup.Economy.tokens()-window.__fieldCash,elapsed:Y.currentAbsoluteMinute()-window.__fieldStart,salary:report?.salary,minutes:report?.actualDurationMinutes,active:!!F.current(),second:Y.completePlayerExpedition()};})()`);
 assert(finish.report&&finish.field&&!finish.active&&finish.second===false&&finish.paid===finish.salary&&finish.elapsed===finish.minutes,JSON.stringify(finish));
 const archive=await game(`(() => {const Y=setup.ExpeditionYard,F=Y.Field364,P=setup.ExpeditionLab,a=Y.reports().find(x=>x.expeditionId==='qa-field-road').field364,card=document.createElement('article');F.renderArchive(card,a);const actual=[...card.querySelectorAll('p')].map(p=>p.textContent);const expected=a.logs.map(l=>P.narrative362.logText(l));if(!expected.every(s=>actual.includes(s)))throw Error('Missing translated log');if(!a.diplomacy366||!F.summary366(a).includes('75%'))throw Error('Missing true archive result');return {summary:F.summary366(a),logs:a.logs.length,diplomacy:a.diplomacy366,relations:a.crew.filter(c=>c.relationDelta366).length};})()`);
 assert(archive.logs>0&&archive.diplomacy);assert.deepEqual(exceptions,[]);await screenshot('04-official-yard-return.png');
 fs.writeFileSync(path.join(outDir,'browser-expedition-polish-366.json'),JSON.stringify({bootstrap,settingsCheck,lab,labClosed,depart,first,languages,viewports,dialogue,slot,result,finish,archive,exceptions},null,2));
 console.log('PASS Chromium official convoy, real roster, conversation click, historical dilemma, report and unique pay; save slot:',JSON.stringify(slot));
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
