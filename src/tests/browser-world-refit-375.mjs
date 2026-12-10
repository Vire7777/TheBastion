#!/usr/bin/env node
/* v0.3.75: real district presentation, real backgrounds, responsive geometry and actions. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/world-refit-375');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-world375-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--window-size=1648,928',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
let socket;
try {
    const portFile=path.join(profile,'DevToolsActivePort');
    const info=await wait(()=>fs.existsSync(portFile)?fs.readFileSync(portFile,'utf8').trim():null);
    assert(info,'Chromium CDP port unavailable');
    const port=info.split(/\r?\n/)[0];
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
        if(asset.startsWith('assets/ui-pilot/') || (/^assets\/backgrounds\/[^/]+\.webp$/.test(asset))) {
            const full=path.join(path.dirname(htmlFile),asset);
            return 'data:image/'+(path.extname(full)==='.webp'?'webp':'png')+';base64,'+fs.readFileSync(full).toString('base64');
        }
        return path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
    });
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    assert(await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && typeof SugarCube.Scripting!=='undefined'`)),'Game not ready');
    await sleep(240);
    const snap=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
    await call('Emulation.setDeviceMetricsOverride',{width:1648,height:928,deviceScaleFactor:1,mobile:false});
    const init=await game(`(() => {
      if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
      settings.soupirLanguage='English';settings.soupirBackgroundBlur='off';setup.SceneBackgrounds.refreshBlur();
      setup.PlayerState.set('inventoryUnlocked',true);
      setup.WorldState.setMapSeen(true);setup.WorldState.set('bastionStatus','resident');setup.WorldState.setClock(8,11,0);
      setup.WorldState.set('infirmaryAssessmentComplete',true);setup.WorldState.set('infirmaryStage','finished');
      const c=setup.CharacterCreation.newCharacter();c.name='Petra';c.age=31;c.sex='female';setup.PlayerState.setCharacter(c);
      setup.PlayerState.setHealth(85);setup.PlayerState.setHunger(21);setup.PlayerState.setThirst(35);setup.PlayerState.setFatigue(28);setup.PlayerState.setStat("stress",17);
      setup.Economy.setTokens(40);setup.ContextEvents.scheduleCheck=()=>false;
      setup.WorldState.setLocationId(8);const house=setup.Housing.ensure();house.assigned=true;house.type='shared';house.locationId=10;setup.WorldState.setHousingStatus('shared');
      Engine.play('BastionWorkshopsForge');setup.GameModal.close({force:true,silent:true});UIBar.update();
      return {version:setup.GAME_VERSION,sidebar:[...document.querySelectorAll('.sidebar-game-links button')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon}))};
    })()`);assert.equal(init.version,'0.3.75');assert(init.sidebar.length>=5);assert(init.sidebar.every(b=>b.icon));assert(!init.sidebar.some(b=>/^(tasks|housing)$/i.test(b.label)));
    const scenes=['BastionEntranceDistrict','BastionExpeditionYard','BastionInfirmaryArrival','BastionCentralSquare','BastionInsectWorks','BastionMyceliumWorks','BastionWarehouses','BastionWorkshopsForge','BastionCommunalRestaurant','BastionLowerDistrict','BastionCouncilHouse','BastionAssemblyHouse','BastionUpperDistrict'];
    const checks=[];
    const inspect=()=>game(`(() => {
        const screen=document.querySelector('.district-shell.bastion-location-screen');
        if(!screen)throw Error('Missing district');
        const groups=[...screen.querySelectorAll('.district-panel > .district-actions,.district-panel > .central-action-group,.boss-residence-panel > .central-action-group')];
        const title=screen.querySelector('h1');const box=screen.getBoundingClientRect();const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}};
        return {passage:State.passage,width:innerWidth,title:rect(title),titleIcon:getComputedStyle(title,'::before').backgroundImage,screen:rect(screen),overflow:document.documentElement.scrollWidth-innerWidth,groups:groups.map(g=>({rect:rect(g),label:g.querySelector('h2')?.textContent||'',icon:g.dataset.uiIcon||'',plate:getComputedStyle(g,'::before').backgroundImage,buttons:[...g.querySelectorAll('button.central-action')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon||'',disabled:b.disabled,rect:rect(b),image:getComputedStyle(b,'::before').backgroundImage}))})),background:document.body.style.getPropertyValue('--scene-background-image').startsWith('url("data:image'),error:!!document.querySelector('.error-view')};
    })()`);
    for (const [i,scene] of scenes.entries()) {
      await game(`(() => {setup.WorldState.setLocationId(${i+1});setup.WorldState.setClock(8,11,0);setup.GameModal.close({force:true,silent:true});Engine.play(${JSON.stringify(scene)});setup.GameModal.close({force:true,silent:true});UIBar.update();window.scrollTo(0,0);})()`);
      await sleep(420);
      const result=await inspect();assert.equal(result.passage,scene);assert(!result.error,scene+' passage error');assert(result.titleIcon.includes('data:image/svg+xml'));assert(result.background,scene+' background missing');assert(result.overflow<=2,scene+' page overflow '+result.overflow);
      if(result.groups.length>1){const x=result.groups[0].rect.x;assert(result.groups.every(g=>Math.abs(g.rect.x-x)<2),scene+' groups not one column');}
      assert(result.groups.every(g=>g.plate.includes('data:image/svg+xml')),scene+' missing plate');
      checks.push({scene,groups:result.groups.length,buttons:result.groups.reduce((sum,g)=>sum+g.buttons.length,0),overflow:result.overflow,background:result.background});if(['BastionCentralSquare','BastionWorkshopsForge','BastionMyceliumWorks','BastionLowerDistrict','BastionUpperDistrict'].includes(scene))await snap('desktop-'+scene+'.png');
    }
    await game(`(() => {setup.WorldState.setLocationId(8);setup.WorldState.setClock(8,11,0);Engine.play('BastionWorkshopsForge');setup.GameModal.close({force:true,silent:true});UIBar.update();window.scrollTo(0,0);})()`);await sleep(750);await snap('forge-top.png');
    const forge=await game(`(() => {const panel=document.querySelector('.workshops-panel');const section=[...panel.querySelectorAll(':scope > section')].find(e=>e.querySelector('h2')?.textContent===setup.t('workshops.group.services'));return {scrollY:section.getBoundingClientRect().top+scrollY-80,labels:[...panel.querySelectorAll('button.central-action')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon}))}})()`);
    assert(forge.labels.some(b=>b.label==='Apply to the forge'&&b.icon==='anvil'));assert(forge.labels.some(b=>b.label==='Apply to the repair workshops'&&b.icon==='gear'));assert(forge.labels.some(b=>b.label==='Repairs, maintenance and commissions'&&b.icon==='work'));assert(!forge.labels.some(b=>b.label.includes('Observe the forge and workshops to notice who needs help')));
    await evalJS(`window.scrollTo(0,${forge.scrollY})`);await sleep(100);await snap('forge-repairs.png');
    const responsive=[];
    for(const [lang,name] of Object.entries({en:'English',fr:'Français',es:'Español',hu:'Magyar'})){
      for(const width of [1648,1280,768,390]){
        await call('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:928,deviceScaleFactor:1,mobile:false});
        await game(`(() => {settings.soupirLanguage=${JSON.stringify(name)};setup.GameModal.close({force:true,silent:true});Engine.play('BastionWorkshopsForge');setup.GameModal.close({force:true,silent:true});UIBar.update();window.scrollTo(0,0);})()`);await sleep(420);
        const r=await inspect();assert(r.overflow<=2,lang+' '+width+' horizontal overflow '+r.overflow);assert(r.groups.every(g=>g.rect.right<=width+2),lang+' '+width+' group outside viewport');assert(r.groups.every(g=>g.buttons.every(b=>b.rect.right<=width+2)),lang+' '+width+' button outside viewport');assert(r.groups.length>=5);responsive.push({lang,width,overflow:r.overflow,groups:r.groups.length});
        if(lang==='en')await snap('forge-'+lang+'-'+width+'.png');
        if(width===390){
          await evalJS(`document.querySelector('#ui-bar:not(.stowed) #ui-bar-toggle')?.click()`);await sleep(350);
          const mobile=await inspect();assert(mobile.overflow<=2);assert(mobile.groups.every(g=>g.rect.right<=width+2));
          if(lang==='en')await snap('forge-mobile-stowed.png');
          await evalJS(`document.querySelector('#ui-bar.stowed #ui-bar-toggle')?.click()`);await sleep(350);
        }
      }
    }
    await call('Emulation.setDeviceMetricsOverride',{width:1648,height:928,deviceScaleFactor:1,mobile:false});
    const action=await game(`(() => {settings.soupirLanguage='English';setup.WorldState.setClock(8,11,0);Engine.play('BastionWorkshopsForge');setup.GameModal.close({force:true,silent:true});setup.DistrictUI._timedActionUntil248=0;setup.GameModal._transitionUntil=0;const b=[...document.querySelectorAll('.workshops-panel button')].find(e=>!e.disabled&&e.textContent===setup.t('workshops.action.services'));if(!b)throw Error('No services button');const before=setup.WorldState.absoluteMinute();b.click();const modal=document.querySelector('.workshops-services-modal');return {opened:!!modal,before,after:setup.WorldState.absoluteMinute(),buttons:modal?.querySelectorAll('button.central-action').length||0};})()`);assert(action.opened&&action.buttons>0);assert.equal(action.before,action.after);await snap('forge-services.png');
    await game(`setup.GameModal.close({force:true,silent:true})`);const sidebarAction=await game(`(() => {setup.GameModal._transitionUntil=0;document.querySelector('.sidebar-game-links [data-ui-icon="bag"]').click();return !!document.querySelector('.inventory-modal');})()`);assert(sidebarAction,'Inventory sidebar button failed');await snap('inventory-regression.png');
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({init,checks,forge,responsive,action,sidebarAction,errors},null,2)+'\n');console.log('PASS Chromium: 13 districts, real backgrounds, 16 viewport/language checks, forge services and inventory sidebar click');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
