#!/usr/bin/env node
/* v0.3.63: narrative regression plus actual companion UI, localization and campaign isolation. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-companions-363');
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
 const bootstrap=await game(`(() => {
   if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
   settings.soupirLanguage='Fran\u00e7ais';setup.WorldState.setMapSeen(true);setup.WorldState.setClock(14,9,0);setup.WorldState.setLocationId(2);Engine.play('BastionExpeditionYard');
   const P=setup.ExpeditionLab;P.mountMenu();
   return {version:setup.GAME_VERSION,addon:!!P.world351,menu:!!document.querySelector('#menu-item-expedition-test'),previous:document.querySelector('#menu-item-saves')?.previousElementSibling?.id,missions:P.MISSIONS.length};
 })()`);
 assert(bootstrap.version==='0.3.63'&&bootstrap.addon&&bootstrap.menu&&bootstrap.previous==='menu-item-expedition-test'&&bootstrap.missions===8,JSON.stringify(bootstrap));
 const campaignBefore=await game(`(() => JSON.stringify(State.variables))()`);
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 await game(`(() => {document.querySelector('#menu-item-expedition-test a').click();return !!setup.ExpeditionLab.overlay;})()`);
 await screenshot('01-laboratory-menu.png');
 const result=await game(`(() => {
   const P=setup.ExpeditionLab,N=P.narrative362;
   if(!N||N.catalogue().length!==26)throw Error('Missing narrative registry');
   const r=P.start('supplyRun',0);P.render();
   const C=P.companions363;if(!C||r.companions363.real!==5)throw Error('Missing real resident snapshots: '+r.companions363?.real);
   const residents=State.variables.npcPopulation;for(const c of r.crew.slice(1)){const p=residents.find(x=>x.id===c.profile363.sourceId);if(!p||c.name!==[p.firstName,p.lastName].filter(Boolean).join(' '))throw Error('Invalid resident identity');}
   const start=document.querySelector('.expedition-test-road-scene');
   const roadStart={moving:start.classList.contains('is-moving'),quota:r.quota,outbound:r.outboundEvents,returning:r.returnEvents};
   P.skill=()=>5;N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:50});
   function clickChoice(id){const e=r.pending;if(!e)throw Error('No current encounter');const visible=e.choices.filter(c=>P.available(c)||P.showUnavailable());const index=visible.findIndex(c=>c.id===id);const button=document.querySelectorAll('.expedition-test-choices .expedition-test-choice')[index];if(!button||button.disabled)throw Error('Missing button '+id);button.click();return button;}
   function clickNext(){const label=P.t(r.phase==='delivery'?'deliver':r.phase==='return'&&r.eventsSeen>=r.quota?'driveHome':'continue');const b=[...document.querySelectorAll('.expedition-test-story-side > button')].find(x=>x.textContent===label);if(!b)throw Error('No road button '+label+' / '+r.phase);b.click();}
   clickNext();if(r.pending.type!=='base'||r.pending.stage!==0)throw Error('Missing road approach');
   const first=r.pending,btn=clickChoice(first.choices[0].id),after=r.pending;btn.click();if(r.pending!==after)throw Error('Stale click advanced a new scene');
   let steps=0;while(r.pending?.type!=='dilemma'&&steps++<20){if(r.pending)clickChoice(r.pending.choices.find(c=>P.available(c)&&c.id!=='deferSite').id);else clickNext();}
   if(r.pending?.id!=='burnerRequisition')throw Error('Missing supply dilemma');
   const localized=[];
   for(const name of ['English','Español','Magyar','Français']){
      settings.soupirLanguage=name;P.render();const text=document.querySelector('.expedition-test-narrative p').textContent;
      if(text!==N.description(r,r.pending)||text.includes('{')||text.includes('expedition.dilemma'))throw Error('Incorrect localized text '+name);
      const buttons=[...document.querySelectorAll('.expedition-test-choices button')].map(b=>b.textContent);
      if(buttons.length!==3||buttons.some((b,i)=>b!==N.choiceText(r.pending,r.pending.choices[i])))throw Error('Localized choice mismatch '+name);
      const companion=document.querySelector('.expedition-companions-363');if(!companion||companion.textContent.includes('undefined')||!companion.querySelector('.expedition-companion-choice-363'))throw Error('Missing localized companions '+name);
      localized.push({name,text,buttons,companion:companion.textContent});
   }
   const e=r.pending,d=C.preview(r,e),before=d.primary.c.profile363.relation.trust,seed=r.seed;const talk=document.querySelector('.expedition-companion-choice-363');talk.click();if(d.primary.c.profile363.relation.trust!==Math.min(100,before+3)||r.pending!==e||r.seed!==seed)throw Error('Companion response not applied correctly');talk.click();if(d.primary.c.profile363.relation.trust!==Math.min(100,before+3)||document.querySelector('.expedition-companion-choice-363'))throw Error('Duplicate companion response');
   window.__qaRoad362={r,clickChoice,clickNext};
   return {roadStart,localized,realCompanions:r.companions363.real,conversationOnce:true,staleClickSafe:true,stage:r.pending.id,roadLabel:document.querySelectorAll('.expedition-test-stat')[1].querySelector('small').textContent};
 })()`);
 assert.equal(result.roadStart.quota,3);assert.equal(result.roadStart.outbound,1);assert.equal(result.roadStart.returning,2);assert(result.roadStart.moving&&result.staleClickSafe);assert.equal(result.localized.length,4);
 assert.equal(result.roadLabel,'Étapes de route');
 await screenshot('02-burner-requisition-fr.png');
 const road=await game(`(() => {const P=setup.ExpeditionLab,{r,clickChoice,clickNext}=window.__qaRoad362;
   clickChoice('surrenderCrates');if(r.cargo!==75)throw Error('Requisition did not reduce cargo');
   let loop=0;while(!r.ended&&loop++<40){if(r.pending){const e=r.pending;clickChoice(e.type==='story'?'engageStory':(e.choices.find(c=>c.effect==='safe')||e.choices[0]).id);}else clickNext();}
   return {ended:r.ended,phase:r.phase,delivery:r.deliveredCargo,actualCargo:r.cargo,logs:r.narrative362.logs.map(x=>({type:x.type,id:x.id,choice:x.choiceId,actorId:x.actorId})),tension:r.narrative362.tension,report:document.querySelector('.expedition-test-narrative').textContent};
 })()`);
 assert(road.ended&&road.phase==='completed'&&road.delivery===75&&road.actualCargo===75&&road.tension===-2,JSON.stringify(road));assert(road.logs.some(l=>l.type==='aftermath')&&road.logs.some(l=>l.type==='echo'));assert(road.report.includes('Carnet de route')&&road.report.includes('Note du registre')&&road.report.includes('Liens pendant l’expédition')&&road.report.includes('Paroles et désaccords'));
 await screenshot('03-convoy-narrative-report.png');
 const tribute=await game(`(() => {const P=setup.ExpeditionLab,N=P.narrative362,r=P.start('burnerTribute',0);P.render();
    const clickChoice=id=>{const i=r.pending.choices.findIndex(c=>c.id===id);document.querySelectorAll('.expedition-test-choice')[i].click();};
    let n=0;while(!r.ended&&n++<35){if(r.pending){if(r.pending.id==='humanTribute')break;clickChoice((r.pending.choices.find(c=>c.effect==='safe')||r.pending.choices[0]).id);}else if(r.phase==='delivery'){document.querySelector('.expedition-test-story-side > button').click();}else P.nextRoad();}
    if(r.pending?.id!=='humanTribute')throw Error('Tribute missing');
    window.__qaTribute362={r,clickChoice};return {scene:document.querySelector('.expedition-test-narrative p').textContent,choices:document.querySelectorAll('.expedition-test-choice').length,delivered:r.delivered};
 })()`);
 assert(tribute.choices===4&&!tribute.delivered&&!tribute.scene.includes('{'));await screenshot('04-human-tribute.png');
 const liberated=await game(`(() => {const P=setup.ExpeditionLab,{r,clickChoice}=window.__qaTribute362;clickChoice('freeCaptives');const t=r.narrative362.tribute;
    if(r.delivered||t.freed!==t.total||r.phase!=='return')throw Error('False tribute delivery');
    let n=0;while(!r.ended&&n++<40){if(r.pending)clickChoice((r.pending.choices.find(c=>c.effect==='safe')||r.pending.choices[0]).id);else P.nextRoad();}
    return {ended:r.ended,delivered:r.delivered,tribute:t,tension:r.narrative362.tension,report:document.querySelector('.expedition-test-narrative').textContent};})()`);
 assert(liberated.ended&&!liberated.delivered&&liberated.tribute.freed===6&&liberated.tension===19&&liberated.report.includes('Captifs fictifs'));await screenshot('05-liberated-tribute-report.png');
 const hex=await game(`(() => {const P=setup.ExpeditionLab,W=P.world351;let r;
    for(let i=0;i<50;i++){r=P.start('salvageSweep',1);if(r.tiles.some(t=>t.kind==='legacy_white_death'))break;}
    const t=r.tiles.find(t=>t.kind==='legacy_white_death');if(!t)throw Error('White Death not generated');P.render();
    function pathTo(dest){const todo=[{p:{...r.position},steps:[]}],seen=new Set([r.position.q+','+r.position.r]);while(todo.length){const {p,steps}=todo.shift(),k=p.q+','+p.r;if(k===dest)return steps;for(const [dq,dr] of P.DIRECTIONS){const q=p.q+dq,rr=p.r+dr,next=q+','+rr;if(r.tileByKey[next]&&!seen.has(next)){seen.add(next);todo.push({p:{q,r:rr},steps:[...steps,next]});}}}throw Error('Disconnected');}
    function clickChoice(id){const e=r.pending,visible=e.choices.filter(c=>P.available(c)||P.showUnavailable());const i=visible.findIndex(c=>c.id===id);const b=document.querySelectorAll('.expedition-test-choice')[i];if(!b||b.disabled)throw Error('Choice not clickable: '+id);b.click();}
    function drain(){let i=0;while(r.pending&&i++<25){const e=r.pending,c=e.choices.find(c=>P.available(c)&&c.effect==='safe')||e.choices.find(c=>P.available(c)&&c.id!=='deferSite');clickChoice(c.id);}}
    function moveTo(k){const g=document.querySelector('[data-hex="'+k+'"]');if(!g)throw Error('Target missing from fog adjacency '+k);g.dispatchEvent(new MouseEvent('click',{bubbles:true}));if(r.position.q+','+r.position.r!==k)throw Error('Move not applied');}
    for(const k of pathTo(t.key)){moveTo(k);if(k!==t.key)drain();}
    if(r.pending?.id!=='mortBlancheVeil')throw Error('Wrong white death encounter');
    const text=document.querySelector('.expedition-test-narrative p').textContent;
    window.__qaHex362={r,t,pathTo,clickChoice,drain,moveTo};return {text,choices:r.pending.choices.map(c=>c.id),seen:r.visited.length,total:r.tiles.length,kind:t.kind};
 })()`);
 assert(hex.choices.length===3&&hex.text.includes('Mort Blanche'));await screenshot('06-white-death-hex.png');
 const hexReturn=await game(`(() => {const P=setup.ExpeditionLab,{r,t,pathTo,clickChoice,drain,moveTo}=window.__qaHex362;clickChoice('detourRidge');
    if(!r.narrative362.siteKey){const resource=r.tiles.find(t=>t.kind==='ruins'&&t.key!==r.truckKey);for(const k of pathTo(resource.key)){moveTo(k);drain();}}
    for(const k of pathTo(r.truckKey)){moveTo(k);drain();}
    if(r.crew.some(c=>c.status==='injured'))P.unload();P.endHex();drain();if(!r.ended)P.endHex();
    return {ended:r.ended,phase:r.phase,loot:r.loot,baseStages:r.narrative362.logs.filter(x=>x.type==='base').length,incident:r.narrative362.logs.some(x=>x.id==='mortBlancheVeil')};})()`);
 assert(hexReturn.ended&&hexReturn.phase==='completed'&&hexReturn.baseStages===3&&hexReturn.incident,JSON.stringify(hexReturn));
 const biomes=await game(`(() => {const P=setup.ExpeditionLab,results=[];for(const b of P.world351.ROAD_BIOMES){const r=P.start('supplyRun',0);r.routeBiomes=Array.from({length:r.quota+2},()=>b);P.render();const scene=document.querySelector('.expedition-test-road-scene'),bg=document.querySelector('.expedition-test-scenery'),truck=document.querySelector('.expedition-test-truck'),a=truck.getBoundingClientRect(),s=scene.getBoundingClientRect();results.push({b,actual:r.biome,image:getComputedStyle(bg).backgroundImage.startsWith('url("data:image/webp;base64,'),animation:getComputedStyle(bg).animationName,truck:truck.tagName,bottomRatio:(a.bottom-s.top)/s.height});}return results;})()`);
 assert.equal(biomes.length,13);for(const x of biomes){assert(x.b===x.actual&&x.image&&x.animation==='expedition-test-environment-351'&&x.truck==='svg',JSON.stringify(x));if(x.b==='rail-viaduct')assert(x.bottomRatio>.62&&x.bottomRatio<.68,JSON.stringify(x));else assert(x.bottomRatio>.90&&x.bottomRatio<.96,JSON.stringify(x));}
 const campaignAfter=await game(`JSON.stringify(State.variables)`);const beforeState=JSON.parse(campaignBefore),afterState=JSON.parse(campaignAfter);const changedKeys=[...new Set([...Object.keys(beforeState),...Object.keys(afterState)])].filter(k=>JSON.stringify(beforeState[k])!==JSON.stringify(afterState[k]));assert.deepEqual(changedKeys,[],'TEST altered campaign state');assert(campaignBefore===campaignAfter,'TEST altered campaign serialization');
 assert.deepEqual(exceptions,[],`Chromium exceptions: ${exceptions.join(' | ')}`);
 fs.writeFileSync(path.join(outDir,'browser-companions-363.json'),JSON.stringify({bootstrap,result,road,tribute,liberated,hex,hexReturn,biomes,exceptions},null,2)+'\n');
 console.log('PASS Chromium: five real resident snapshots, four localized companion/dilemma menus, actual conversation click and duplicate guard, historical choices, companion report, tribute, hex and 13 landscapes, exact campaign isolation');
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
