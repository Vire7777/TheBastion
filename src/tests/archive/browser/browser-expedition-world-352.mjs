#!/usr/bin/env node
/* v0.3.52-53: irregular hex exploration, one-time harvest, fog of war, 12/13 convoy biomes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import { versionAtLeast as atLeast, versionBetween as between } from "../../version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/expedition-landscapes-352');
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
 assert(bootstrap.addon&&bootstrap.menu&&bootstrap.previous==='menu-item-expedition-test'&&bootstrap.missions===8,JSON.stringify(bootstrap));
 const campaignBefore=await game(`(() => JSON.stringify(State.variables))()`);
 const screenshot=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
 await game(`(() => {setup.ExpeditionLab.open();return true;})()`);
 await screenshot('01-laboratory-menu.png');
 const sample=await game(`(() => {
   const P=setup.ExpeditionLab, W=P.world351, by=[];
   const seenShapes=new Set(),lobeStats=[];
   for(let difficulty=0;difficulty<4;difficulty++){
     const lengths=[],counts=[],articulation=[];
     for(let index=0;index<42;index++){
       const run=P.start(index%2?'rondeHarvest':'salvageSweep',difficulty);
       const connected=new Set([run.tiles[0].key]),queue=[run.tiles[0]];
       while(queue.length){const h=queue.shift();for(const [dq,dr] of P.DIRECTIONS){const tile=run.tileByKey[(h.q+dq)+','+(h.r+dr)];if(tile&&!connected.has(tile.key)){connected.add(tile.key);queue.push(tile);}}}
       if(connected.size!==run.tiles.length)throw Error('Disconnected map '+difficulty+' '+index);
       if(run.tiles.length!==Object.keys(run.tileByKey).length)throw Error('Duplicate hex coordinate');
       lengths.push(run.tiles.length);
       seenShapes.add(run.tiles.map(h=>h.key).sort().join(';'));
       if(run.mapPodCount>1){let found=false;
         for(const h of run.tiles){const k=h.key,remaining=new Set(run.tiles.filter(x=>x.key!==k).map(x=>x.key));if(!remaining.size)continue;const nodes=[remaining.values().next().value],reached=new Set(nodes);
           while(nodes.length){const [q,r]=nodes.shift().split(',').map(Number);for(const [dq,dr] of P.DIRECTIONS){const nk=(q+dq)+','+(r+dr);if(remaining.has(nk)&&!reached.has(nk)){reached.add(nk);nodes.push(nk);}}}
           if(reached.size<remaining.size){found=true;break;}
         }
         if(!found)throw Error('No bottleneck in '+run.mapPodCount+'-pod map');
       }
       counts.push(run.mapPodCount);
     }
     by.push({difficulty,min:Math.min(...lengths),max:Math.max(...lengths),pods:counts,unique:new Set(lengths).size});
   }
   P.start('rondeHarvest',0);P.render();
   return {by,totalDistinctShapes:seenShapes.size,truck:P.active.truckKey,actual:P.active.tiles.length};
 })()`);
 assert(sample.by[0].min>=25&&sample.by[0].max<=30,JSON.stringify(sample));
 assert(sample.by[1].min>=29&&sample.by[1].max<=35,JSON.stringify(sample));
 assert(sample.by[2].min>=34&&sample.by[2].max<=40,JSON.stringify(sample));
 assert(sample.by[3].min>=39&&sample.by[3].max<=45,JSON.stringify(sample));
 assert(sample.totalDistinctShapes>100,JSON.stringify(sample));
 await screenshot('02-hex-start-orientation.png');
 const fog=await game(`(() => {
   const P=setup.ExpeditionLab,r=P.active,W=P.world351,old=P.skill;
   P.skill=id=>id==='navigation'?1:old(id);P.render();
   const at1={range:W.range(),shown:document.querySelectorAll('.expedition-test-hex').length,discovered:document.querySelectorAll('.expedition-test-hex.is-visited, .expedition-test-hex.is-truck').length,icons:document.querySelectorAll('.expedition-test-hex text').length};
   P.skill=id=>id==='navigation'?5:old(id);P.render();
   const at5={range:W.range(),shown:document.querySelectorAll('.expedition-test-hex').length,discovered:document.querySelectorAll('.expedition-test-hex.is-visited, .expedition-test-hex.is-truck').length,icons:document.querySelectorAll('.expedition-test-hex text').length};
   P.skill=old;
   return {at1,at5};
 })()`);
 assert(fog.at1.range===1&&fog.at5.range===5,JSON.stringify(fog));
 assert(fog.at5.shown>fog.at1.shown,JSON.stringify(fog));
 assert(fog.at5.icons===fog.at1.icons&&fog.at1.icons===1,JSON.stringify(fog));
 const insight=await game(`(() => {
   const P=setup.ExpeditionLab, r=P.start('rondeHarvest',0), W=P.world351;
   const t=r.tiles.find(t=>t.key!==r.truckKey);t.kind='verrier';t.isResource=false;t.danger=0;
   r.pending=W.makeEncounter(r,t);const opening=r.pending.description;
   const prior=P.skill;P.skill=()=>5;
   const resolved=P.resolve('mapStudy351');P.skill=prior;
   const aftermath=r.notes[0];
   return {locale:P.locale(),resolved,opening,aftermath,distinguished:opening!==aftermath,learned:t.learned};
 })()`);
 assert(insight.resolved&&insight.learned&&insight.distinguished,JSON.stringify(insight));
 assert(!insight.opening.includes('minuscules insectes semblent lentement')&&!insight.opening.includes('Tiny insects appear to merge'),JSON.stringify(insight));
 assert(insight.aftermath.includes(insight.locale==='fr'?'minuscules insectes':'Tiny insects'),JSON.stringify(insight));
 const collect=await game(`(() => {
   const P=setup.ExpeditionLab;const r=P.start('rondeHarvest',0),old=P.skill;P.skill=()=>5;P.render();
   const targets=r.tiles.filter(t=>t.kind==='ronde'&&t.key!==r.truckKey);
   if(!targets.length)throw Error('No Rondes in sample');
   const dist=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
   const chosen=targets.sort((a,b)=>dist(a,r.position)-dist(b,r.position))[0];
   const from=r.truckKey;
   function pathTo(dest){const todo=[{point:{...r.position},path:[]}],been=new Set([r.position.q+','+r.position.r]);
     while(todo.length){const {point,path}=todo.shift(),k=point.q+','+point.r;if(k===dest)return path;
       for(const [dq,dr] of P.DIRECTIONS){const nk=(point.q+dq)+','+(point.r+dr);if(r.tileByKey[nk]&&!been.has(nk)){been.add(nk);todo.push({point:{q:point.q+dq,r:point.r+dr},path:[...path,[dq,dr]]});}}
     }
     throw Error('No route to '+dest);
   }
   for(const [dq,dr] of pathTo(chosen.key)){if(!P.move(dq,dr))throw Error('Move failed');if(r.pending)P.resolve(r.pending.choices.find(c=>c.effect==='safe')?.id||r.pending.choices.find(c=>P.available(c)).id);}
   if(r.position.q!==chosen.q||r.position.r!==chosen.r)throw Error('Not at harvest');
   // Leaving a resource unharvested must allow one later attempt.
   const nb=P.DIRECTIONS.find(([dq,dr])=>r.tileByKey[(chosen.q+dq)+','+(chosen.r+dr)]);
   if(!nb)throw Error('No neighbour');
   P.move(...nb);if(r.pending)P.resolve(r.pending.choices.find(c=>c.effect==='safe')?.id||r.pending.choices[0].id);
   P.move(-nb[0],-nb[1]);if(!r.pending)throw Error('Expected untouched resource revisit');
   const gather=r.pending.choices.find(c=>c.effect==='gather');if(!gather)throw Error('Missing gather choice');
   if(!P.resolve(gather.id))throw Error('Gather failed');const firstLoot=r.loot,exhausted=r.tileByKey[chosen.key].exhausted;
   P.move(...nb);if(r.pending)P.resolve(r.pending.choices.find(c=>c.effect==='safe')?.id||r.pending.choices[0].id);
   P.move(-nb[0],-nb[1]);const secondPending=!!r.pending;
   const afterLoot=r.loot;
   P.skill=old;
   return {firstLoot,afterLoot,exhausted,secondPending,visited:r.visited.length,truck:from,difficulty:r.difficulty};
 })()`);
 assert(collect.exhausted&&collect.afterLoot===collect.firstLoot&&!collect.secondPending,JSON.stringify(collect));
 await screenshot('03-revisited-field.png');
 const injuries=await game(`(() => {
   const P=setup.ExpeditionLab,r=P.start('salvageSweep',0), truck={...r.position};
   r.crew[1].status='injured';r.crew[2].status='injured';r.crew[3].status='dead';r.crew[4].status='dead';r.crew[5].status='dead';
   const dir=P.DIRECTIONS.find(([dq,dr])=>!!r.tileByKey[(truck.q+dq)+','+(truck.r+dr)]);
   const blocked=!P.move(...dir),left=P.leave(1),moved=P.move(...dir);
   if(r.pending){const safe=r.pending.choices.find(c=>c.effect==='safe')||r.pending.choices.at(-1);P.resolve(safe.id);}
   const home=P.move(-dir[0],-dir[1]),unloaded=P.unload(),picked=P.pickup(1),unloadedAgain=P.unload(),completed=P.endHex(false);
   return {blocked,left,moved,home,unloaded,picked,unloadedAgain,completed,status:r.crew.map(c=>c.status)};
 })()`);
 assert(Object.entries(injuries).filter(([name])=>name!=='status').every(([,value])=>value),JSON.stringify(injuries));
 const road=await game(`(() => {
   const P=setup.ExpeditionLab;let r=P.start('supplyRun',0);P.render();
   const scene=document.querySelector('.expedition-test-road-scene'), bg=document.querySelector('.expedition-test-scenery'),ground=document.querySelector('.expedition-test-ground');
   const start={biome:r.biome,scenery:!!bg,url:bg?getComputedStyle(bg).backgroundImage.slice(0,38):'',animation:bg?getComputedStyle(bg).animationName:'',ground:ground?getComputedStyle(ground).animationName:'',situation:!!scene.classList.contains('is-moving')};
   let safety=0;while(r.phase==='outbound'&&safety++<20){P.nextRoad();if(r.pending)P.resolve(r.pending.choices.find(c=>!c.skill).id);}
   const atDestination=r.phase==='delivery',delivered=P.deliver();
   safety=0;while(!r.ended&&safety++<25){P.nextRoad();if(r.pending)P.resolve(r.pending.choices.find(c=>!c.skill).id);}
   return {start,atDestination,delivered,ended:r.ended,eventsSeen:r.eventsSeen,quota:r.quota,routeBiomes:r.routeBiomes,biome:r.biome};
 })()`);
 assert(road.start.scenery&&road.start.situation&&road.start.animation==='expedition-test-environment-351'&&road.start.ground==='expedition-test-road-351',JSON.stringify(road));
 assert(road.atDestination&&road.delivered&&road.ended&&road.eventsSeen===road.quota,JSON.stringify(road));
 const activeBiomes=await game(`(() => [...setup.ExpeditionLab.world351.ROAD_BIOMES])()`);
 assert.equal(activeBiomes.includes('ruins'),versionAtLeast("0.3.53",bootstrap.version),'Restored city rotation status');
 await screenshot('04-convoy-environment.png');
 const checkedScenes=[];
 for(const b of ['forest-sparse','forest-dense','forest-very-dense','mountains','lake','forest-highlands','forest-abyss','forest-tunnel','rail-viaduct','marsh','ash-desert','mountain-high',...(versionAtLeast("0.3.53",bootstrap.version)?['ruins']:[])]){
   const scene=await game(`(() => {const P=setup.ExpeditionLab,r=P.start('supplyRun',0);r.routeBiomes=Array.from({length:r.quota+2},()=>${JSON.stringify(b)});P.render();const e=document.querySelector('.expedition-test-scenery');return {biome:r.biome,imageLength:getComputedStyle(e).backgroundImage.length,embeddedWebp:getComputedStyle(e).backgroundImage.startsWith('url(\"data:image/webp;base64,'),animation:getComputedStyle(e).animationName};})()`);
   assert(scene.biome===b&&scene.embeddedWebp&&scene.imageLength>4000,JSON.stringify(scene));
   // v0.3.54 visual regression: one detailed sprite, scale and contact position verified on the real DOM.
   if(bootstrap.version==='0.3.54'){
     await wait(()=>js(`(() => document.querySelector('.expedition-test-truck')?.naturalWidth>900)()`),4000);
     const geometry=await js(`(() => {
       const truck=document.querySelector('.expedition-test-truck'),road=document.querySelector('.expedition-test-road-scene'),ground=document.querySelector('.expedition-test-ground');
       const a=truck.getBoundingClientRect(),s=road.getBoundingClientRect();
       return {kind:truck.tagName,loaded:truck.complete,source:truck.currentSrc.slice(0,21),widthRatio:a.width/s.width,bottomRatio:(a.bottom-s.top)/s.height,ground:getComputedStyle(ground).display,scenery:!!document.querySelector('.expedition-test-scenery')};
     })()`);
     assert(geometry.kind==='IMG'&&geometry.loaded&&geometry.source.startsWith('data:image/webp'),JSON.stringify({b,geometry}));
     assert(geometry.widthRatio>=.24&&geometry.widthRatio<=.46,JSON.stringify({b,geometry}));
     if(b==='rail-viaduct'){
       assert(geometry.ground==='none'&&geometry.bottomRatio>.54&&geometry.bottomRatio<.67,JSON.stringify({b,geometry}));
     }else assert(geometry.bottomRatio>.72&&geometry.bottomRatio<.89,JSON.stringify({b,geometry}));
   }
   if(versionBetween("0.3.55","0.3.61",bootstrap.version)){
     const geometry=await js(`(() => {
       const truck=document.querySelector('.expedition-test-truck'),road=document.querySelector('.expedition-test-road-scene'),ground=document.querySelector('.expedition-test-ground');
       const a=truck.getBoundingClientRect(),s=road.getBoundingClientRect(),css=getComputedStyle(truck);
       return {kind:truck.tagName,viewBox:truck.getAttribute('viewBox'),widthRatio:a.width/s.width,bottomRatio:(a.bottom-s.top)/s.height,ground:getComputedStyle(ground).display,svg:truck.innerHTML.includes('M24 49L29 26'),width:css.width};
     })()`);
     assert(geometry.kind==='svg'&&geometry.viewBox==='0 0 250 126'&&geometry.svg,JSON.stringify({b,geometry}));
     if(b==='rail-viaduct'){
       assert(geometry.ground==='none'&&geometry.widthRatio>=.46&&geometry.widthRatio<=.52&&geometry.bottomRatio>.58&&geometry.bottomRatio<.83,JSON.stringify({b,geometry}));
     }else assert(geometry.widthRatio>=.55&&geometry.widthRatio<=.65&&geometry.bottomRatio>.73&&geometry.bottomRatio<.84,JSON.stringify({b,geometry}));
   }
   checkedScenes.push(scene);
   await screenshot('05-environment-'+b+'.png');
 }
 const stop=await game(`(() => {const P=setup.ExpeditionLab;const r=P.start('aidConvoy',0);P.abort();let safety=0;while(!r.ended&&safety++<12){P.nextRoad();if(r.pending)P.resolve(r.pending.choices.find(c=>!c.skill).id);}return {ended:r.ended,outcome:r.outcome,delivered:r.delivered};})()`);
 assert(stop.ended&&!stop.delivered&&stop.outcome==='failed',JSON.stringify(stop));
 const kinds=await game(`(() => {const P=setup.ExpeditionLab,kinds=new Set();for(let j=0;j<130;j++){const r=P.start(j%2?'rondeHarvest':'salvageSweep',j%4);for(const t of r.tiles)kinds.add(t.kind);}return [...kinds].sort();})()`);
 assert(kinds.includes('mange_douce')&&kinds.includes('verrier')&&kinds.includes('ignifere')&&kinds.includes('voilard')&&kinds.includes('ronde')&&kinds.includes('iron_eater')&&kinds.includes('grey_weavers')&&kinds.includes('glass_flowers'),JSON.stringify(kinds));
 const campaignAfter=await game(`(() => JSON.stringify(State.variables))()`);
 if(campaignBefore!==campaignAfter){const a=JSON.parse(campaignBefore),b=JSON.parse(campaignAfter);const diffs=Object.keys({...a,...b}).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));console.log('STATE_DIFF_TOP_LEVEL',diffs);for(const k of diffs)console.log('STATE_DIFF',k,String(JSON.stringify(a[k])).slice(0,400),String(JSON.stringify(b[k])).slice(0,400));}
 assert.equal(campaignBefore,campaignAfter,'TEST prototype altered campaign state');
 await game(`(() => {setup.ExpeditionLab.close();return true;})()`);
 assert.deepEqual(exceptions,[],`Chromium exceptions: ${exceptions.join(' | ')}`);
 const result={bootstrap,sample,fog,insight,collect,injuries,road,checkedScenes,stop,kinds,exceptions};
 fs.writeFileSync(path.join(outDir,'browser-v2-352.json'),JSON.stringify(result,null,2)+'\n');
 console.log(`PASS Chromium: connected irregular maps, fog, rescue, ${checkedScenes.length} parallax biomes, convoy return, isolated campaign.`);
}finally{
 try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}
}
