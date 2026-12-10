#!/usr/bin/env node
/* v0.3.70: Lab layout, selected-item actions, genuine engine actions and responsive UI. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/ui-pilot-370');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-pilot370-'));
const browser=spawn(chromium,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--window-size=1280,800',`--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','pipe','pipe']});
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
        if(asset.startsWith('assets/ui-pilot/') || asset==='assets/backgrounds/workshops-forge.webp') {
            const full=path.join(path.dirname(htmlFile),asset);
            return 'data:image/'+(path.extname(full)==='.webp'?'webp':'png')+';base64,'+fs.readFileSync(full).toString('base64');
        }
        return path.extname(asset)==='.ogg'?'data:audio/ogg;base64,':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
    });
    const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html});
    assert(await wait(()=>evalJS(`document.readyState==='complete' && typeof SugarCube!=='undefined' && typeof SugarCube.Scripting!=='undefined'`)),'Game not ready');
    await sleep(240);
    const snap=async name=>{fs.mkdirSync(outDir,{recursive:true});const r=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(outDir,name),Buffer.from(r.data,'base64'));};
    const init=await game(`(() => {
      if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
      settings.soupirLanguage='English';
      setup.WorldState.setMapSeen(true);setup.WorldState.set('bastionStatus','provisionalResident');setup.WorldState.setClock(5,12,0);setup.WorldState.setLocationId(8);
      const c=setup.CharacterCreation.newCharacter();c.name='Petra';c.age=31;c.sex='female';c.occupation='smuggler';c.background='formerBurner';c.publicBackground='formerBurner';c.traits=['ironStomach','frailConstitution'];c.skillAllocations={deception:1,oratory:2,navigation:1,medicine:1};setup.PlayerState.setCharacter(c);
      setup.PlayerState.setHealth(73);setup.PlayerState.setHunger(48);setup.PlayerState.setThirst(45);setup.PlayerState.setFatigue(20);
      setup.Economy.setInventory(['backpack','patchedCoat','peddlerCompass','strongSpiritFlask','strongSpiritFlask','myceliumWaterFlask','myceliumWaterFlask','salvagedMetal','insectBar']);
      setup.Economy.setTokens(24);setup.Economy.setSupply('foodRations',1);setup.Economy.setSupply('waterFlasks',1);setup.Economy.setSupply('rondePortions',1);setup.Learning.ensure().books.owned[Object.keys(setup.Learning.BOOKS)[0]]=true;
      setup.Inventory.ensureState();setup.Inventory.equip('backpack');setup.Inventory.equip('patchedCoat');setup.Inventory.equip('peddlerCompass');
      setup.SpiritBottles.sync().strongSpiritFlask=[3,8];setup.Drugs.registerCarriedDose({quality:'clean'});setup.Drugs.registerCarriedDose({quality:'concentrated'});
      setup.Survival.addInjury('cut',14,{bodyPart:'arm',treated:true,careKind:'dressing',skipImmediateEffects:true,skipPermanentCheck:true});
      setup.Survival.addInjury('bruise',27,{bodyPart:'leg',skipImmediateEffects:true,skipPermanentCheck:true});
      setup.Survival.ensure({skipRecovery:true}).illness={type:'common',severity:12,remainingSleeps:2,lastRecoveryDay:5,recoveryRestHours:0};
      Engine.play('BastionWorkshopsForge');setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      return {version:setup.GAME_VERSION,capacity:setup.Inventory.capacity(),inventory:setup.Economy.inventory(),count:setup.Inventory.count(),bottles:setup.SpiritBottles.sync().strongSpiritFlask,lots:setup.Drugs.ensure().carriedLots.map(x=>x.quality),injuries:setup.PlayerState.injuries().length};
    })()`);
    assert.equal(init.version,'0.3.70');assert.equal(init.injuries,2);assert.deepEqual(init.bottles,[3,8]);assert(init.capacity>=init.count);await sleep(250);
    const languages=[];
    for(const lang of Object.keys(await game(`setup.languageDefinitions`))){
      const data=await game(`(() => {
        settings.soupirLanguage=${JSON.stringify(lang)};setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
        const c=document.querySelector('.pilot-inventory');const filter=c.querySelector('.pilot-inventory-filter');
        if(c.querySelectorAll('.pilot-slot').length!==7||c.querySelectorAll('.pilot-body-marker').length!==2||c.querySelectorAll('[data-injury-id]').length!==2)throw Error('Missing equipment or real injuries');
        const before=JSON.stringify(State.variables);const counts={};const indices=[...c.querySelectorAll('[data-index]')].map(e=>Number(e.dataset.index));
        for(const o of filter.options){filter.value=o.value;filter.dispatchEvent(new Event('change',{bubbles:true}));const visible=[...c.querySelectorAll('[data-index]')].filter(e=>!e.hidden);if(o.value!=='all'&&visible.some(e=>e.dataset.category!==o.value))throw Error('Wrong filter');counts[o.value]=visible.length;}
        filter.value='all';filter.dispatchEvent(new Event('change',{bubbles:true}));
        if(c.querySelector('.pilot-supplies'))throw Error('Separate supplies panel');
        if(c.querySelectorAll('.pilot-possessions [data-supply]').length!==4||!c.querySelector('.pilot-possessions [data-book]'))throw Error('Missing supplies, tokens or owned book');
        if(c.querySelectorAll('.pilot-possessions .pilot-item-card').length!==indices.length+5)throw Error('Missing entries');
        if([...c.querySelectorAll('.pilot-item-card')].some(row=>row.querySelectorAll('button').length!==1))throw Error('Each tile must have only the selection control');
        const book=c.querySelector('[data-book] .pilot-item-select');book.click();
        if(!c.querySelector('.pilot-action-choice')||c.querySelectorAll('.pilot-primary-action button').length!==1)throw Error('Book actions not centralised');
        const bookChoices=c.querySelector('.pilot-action-choice');const available=[...bookChoices.options].filter(o=>!o.disabled);if(available.length>1){bookChoices.value=available[1].value;bookChoices.dispatchEvent(new Event('change',{bubbles:true}));if(c.querySelector('.pilot-primary-action button').textContent!==available[1].textContent)throw Error('Wrong reading duration');}
        c.querySelector('[data-index="4"] .pilot-item-select').click();
        if(!c.querySelector('.pilot-exam-details').textContent.includes('8'))throw Error('Missing bottle detail');
        if(c.querySelectorAll('.pilot-primary-action button').length!==1)throw Error('More than one main action');
        const choices=c.querySelector('.pilot-inventory-filter');choices.value='material';choices.dispatchEvent(new Event('change',{bubbles:true}));
        if(c.querySelector('.pilot-item-card.is-selected')||!c.querySelector('.pilot-primary-action button').disabled)throw Error('Hidden selected item still actionable');
        choices.value='all';choices.dispatchEvent(new Event('change',{bubbles:true}));
        if(c.querySelector('.pilot-inventory-side').children[0]!==c.querySelector('.pilot-equipment')||c.querySelector('.pilot-inventory-side').children[1]!==c.querySelector('.pilot-health'))throw Error('Wrong equipment/health order');
        if(before!==JSON.stringify(State.variables))throw Error('Presentation changed state');
        const images=[...c.querySelectorAll('img')];if(images.some(i=>i.complete&&i.naturalWidth===0))throw Error('Broken icon');
        const illnesses=c.querySelector('.pilot-health').textContent.includes(setup.t('survival.illness.type.common'));
        if(!illnesses)throw Error('Missing illness');
        setup.GameModal.openRecord();setup.GameModal._transitionUntil=0;
        const r=document.querySelector('.pilot-record-layout');const buttons=[...r.querySelectorAll('[role=tab]')],panels=[...r.querySelectorAll('[role=tabpanel]')];const skills=[...r.querySelectorAll('[data-skill-id]')];if(skills.length!==32||new Set(skills.map(e=>e.dataset.skillId)).size!==32)throw Error('Skills lost');
        if(!r.querySelector('.pilot-identity-body').parentElement.querySelector('.pilot-identity-history'))throw Error('Identity and history separate');
        if(r.querySelector('.pilot-record-physical').compareDocumentPosition(r.querySelector('.record-skills-section'))!==Node.DOCUMENT_POSITION_FOLLOWING)throw Error('Physical description after skills');
        if(r.closest('.soupir-modal-content').querySelector('.pilot-record-history,.chronicle-show-all'))throw Error('Duplicate Chronicle');
        const state=JSON.stringify(State.variables);const tabs=[];const modal=r.closest(".record-modal");const height=modal.getBoundingClientRect().height;const top=modal.getBoundingClientRect().top;for(const b of buttons){b.click();const visible=panels.filter(p=>!p.hidden&&getComputedStyle(p).display!=='none');if(visible.length!==1||visible[0].id!==b.getAttribute('aria-controls'))throw Error('Wrong tab');if(Math.abs(modal.getBoundingClientRect().height-height)>1||Math.abs(modal.getBoundingClientRect().top-top)>1)throw Error('Profile changed size with tab');const rows=[...visible[0].querySelectorAll('[data-skill-id]')];if(rows.some(e=>!e.querySelector('.record-skill-mentor')||e.querySelectorAll('.pilot-skill-segments span').length!==5||!e.querySelector('img')))throw Error('Missing data');tabs.push(b.textContent);}
        const detail=r.querySelector('.record-skill-panel:not([hidden]) .pilot-skill-help');detail.click();if(!r.querySelector('.pilot-skill-description:not([hidden])'))throw Error('Skill detail missing');if(state!==JSON.stringify(State.variables))throw Error('Tab/help changed state');
        return {lang:settings.soupirLanguage,counts,indices,tabs,skills:skills.length,illnesses,images:images.length};
      })()`);
      assert.equal(data.tabs.length,6);assert.equal(data.indices.length,init.inventory.length);languages.push(data);
    }
    await game(`(() => {settings.soupirLanguage='English';setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;document.querySelector('[data-index=\"4\"] .pilot-item-select').click();})()`);
    const layoutChecks=[];
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await sleep(100);
    const bagLayout=await game(`(() => {
      const m=document.querySelector('.pilot-inventory');
      const left=m.querySelector('.pilot-possessions'),right=m.querySelector('.pilot-inventory-side'),scroll=left.querySelector('.pilot-possession-scroll'),exam=left.querySelector('.pilot-examination'),filter=left.querySelector('.pilot-inventory-filter');
      const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}};
      const original=JSON.stringify(State.variables);const dimensions=()=>({left:rect(left),right:rect(right),list:rect(scroll),exam:rect(exam),overflow:scroll.scrollHeight-scroll.clientHeight,outer:rect(m.closest('.soupir-modal'))});
      const long=dimensions();scroll.scrollTop=scroll.scrollHeight;const afterScroll=dimensions();const scrollTop=scroll.scrollTop;
      filter.value='material';filter.dispatchEvent(new Event('change',{bubbles:true}));const short=dimensions();
      filter.value='all';filter.dispatchEvent(new Event('change',{bubbles:true}));scroll.scrollTop=0;
      return {long,afterScroll,short,scrollTop,unchanged:original===JSON.stringify(State.variables)};
    })()`);
    for(const d of [bagLayout.long,bagLayout.short,bagLayout.afterScroll]){assert(Math.abs(d.left.bottom-d.right.bottom)<=2 && Math.abs(d.left.top-d.right.top)<=2,'Misaligned inventory columns '+JSON.stringify(d));assert(d.list.bottom<=d.exam.top+1 && d.exam.bottom<=d.left.bottom,'List overlaps examination');}
    assert(bagLayout.long.overflow>1 && bagLayout.scrollTop>0,'Long list must scroll');assert(bagLayout.short.overflow<=1,'Short list should not scroll');assert(Math.abs(bagLayout.long.outer.height-bagLayout.short.outer.height)<=2,'Inventory resized with filter');assert(Math.abs(bagLayout.long.exam.bottom-bagLayout.afterScroll.exam.bottom)<=1,'Exam moved when list scrolled');assert(bagLayout.unchanged);layoutChecks.push({bag:bagLayout});
    await snap('bag-aligned-1440.png');
    const views=[];
    for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(170);
      const view=await game(`(() => {const m=document.querySelector('.pilot-inventory');m.closest('.soupir-modal-content').scrollTop=0;const controls=[...m.querySelectorAll('img')];return {width:innerWidth,overflow:m.scrollWidth-m.clientWidth,broken:controls.filter(i=>!i.complete||!i.naturalWidth).length,grid:m.querySelector('.pilot-possessions').scrollWidth-m.querySelector('.pilot-possessions').clientWidth,healthTop:m.querySelector('.pilot-health').getBoundingClientRect().top,healthVisible:m.querySelector('.pilot-health').getBoundingClientRect().top<m.closest('.soupir-modal-content').getBoundingClientRect().bottom};})()`);
      assert(view.overflow<=2&&view.grid<=2&&view.broken===0,JSON.stringify(view));if(width===1440)assert(view.healthVisible,'Health must start in the first desktop viewport');views.push({screen:'bag',...view});await snap('bag-'+width+'.png');
      if(width===390){await game(`document.querySelector('.pilot-section-jumps button:last-child').click()`);await sleep(100);await snap('bag-health-'+width+'.png');}
    }
    await game(`(() => {setup.GameModal.openRecord();setup.GameModal._transitionUntil=0;document.querySelector('#record-skill-tab-social').click();})()`);
    for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(170);
      const view=await game(`(() => {const m=document.querySelector('.record-modal .soupir-modal-content');m.scrollTop=0;const t=m.querySelector('.record-skill-tabs'),p=m.querySelector('#record-skill-panel-social');return {width:innerWidth,overflow:m.scrollWidth-m.clientWidth,tabOverflow:t.scrollWidth-t.clientWidth,panelOverflow:p.scrollWidth-p.clientWidth,outerOverflow:m.scrollHeight-m.clientHeight,broken:[...m.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length};})()`);
      const sizes=await game(`(() => {
        const m=document.querySelector('.record-modal'),outer=m.querySelector('.soupir-modal-content');const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,width:r.width}};
        const entries=[];for(const b of m.querySelectorAll('[role=tab]')){b.click();const p=m.querySelector('.record-skill-panel:not([hidden])');p.scrollTop=0;const before=rect(m);const tabs=rect(m.querySelector('.record-skill-tabs'));const y=outer.scrollTop;p.scrollTop=p.scrollHeight;entries.push({tab:b.id,modal:before,tabs,panel:rect(p),overflow:p.scrollHeight-p.clientHeight,scrolled:p.scrollTop,outerShift:outer.scrollTop-y,after:rect(m)});p.scrollTop=0;}
        return entries;
      })()`);
      assert(sizes.every(d=>Math.abs(d.modal.height-sizes[0].modal.height)<=1&&Math.abs(d.modal.top-sizes[0].modal.top)<=1&&Math.abs(d.modal.width-sizes[0].modal.width)<=1&&Math.abs(d.after.height-d.modal.height)<=1&&Math.abs(d.outerShift)<=1),'Profile resized or outer moved '+JSON.stringify(sizes));
      assert(sizes.every(d=>Math.abs(d.panel.height-sizes[0].panel.height)<=1),'Skills viewport changed height');
      assert(sizes.some(d=>d.overflow>1&&d.scrolled>0),'No skills overflow at '+width);layoutChecks.push({width,profile:sizes});
      await game(`document.querySelector('#record-skill-tab-mental').click()`);
      assert(view.overflow<=2&&view.tabOverflow<=2&&view.panelOverflow<=2&&view.broken===0,JSON.stringify(view));if(width>=1280)assert(view.outerOverflow<=2,"Desktop overview should fit without outer scroll: "+JSON.stringify(view));views.push({screen:'profile',...view});await snap('profile-'+width+'.png');
      if(width===390){await game(`document.querySelector('.record-skills-section').scrollIntoView({block:'start'})`);await sleep(100);await snap('profile-skills-'+width+'.png');}
    }
    await call('Emulation.clearDeviceMetricsOverride');
    const action=await game(`(() => {
      setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      const row=document.querySelector('.pilot-item-card[data-index="4"]');
      row.querySelector('.pilot-item-select').click();setup.Inventory.render(document.querySelector('.pilot-inventory'));const selection=document.querySelector('.pilot-item-card.is-selected')?.dataset.index;const b=document.querySelector('.pilot-primary-action button');
      if(!b)throw Error('Missing bottle action');b.click();
      const servings=setup.SpiritBottles.sync().strongSpiritFlask.slice();
      return {servings,expected:servings[0]===3&&servings[1]===7,selection,resultModal:!!document.querySelector('.action-result-318')};
    })()`);assert(action.expected,JSON.stringify(action));assert.equal(action.selection,'4');assert(action.resultModal,'Consumption feedback must still open');
    await sleep(350);
    const gear=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      const slot=document.querySelector('.pilot-slot-tool');slot.querySelector('.pilot-slot-select').click();const button=document.querySelector('.pilot-primary-action button');if(!button||button.disabled)throw Error('Missing unequip');button.click();
      const removed=setup.Inventory.equippedInSlot('tool')===null;setup.GameModal.close({force:true,silent:true});setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      document.querySelector('.pilot-item-card[data-index="2"] .pilot-item-select').click();const equip=document.querySelector('.pilot-primary-action button');if(!equip||equip.disabled)throw Error('Missing equip');equip.click();return {removed,reequipped:setup.Inventory.equippedInSlot('tool')==='peddlerCompass',stillCarried:setup.Economy.inventory().includes('peddlerCompass')};
    })()`);assert(gear.removed&&gear.reequipped&&gear.stillCarried,JSON.stringify(gear));
    const provision=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      const before=Number(State.variables.foodRations);document.querySelector('[data-supply="foodRations"] .pilot-item-select').click();document.querySelector('.pilot-primary-action button').click();
      const after=Number(State.variables.foodRations);setup.GameModal.close({force:true,silent:true});setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;return {before,after,tileRemoved:!document.querySelector('[data-supply=\"foodRations\"]')};
    })()`);assert.equal(provision.after,provision.before-1);assert(provision.tileRemoved);
    await sleep(350);
    const drug=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      const indices=setup.Economy.inventory().map((id,i)=>id==='myceliumWaterFlask'?i:-1).filter(i=>i>=0);
      const before=indices.map(i=>setup.Drugs.inventoryLot(i)?.quality);document.querySelector('[data-index="'+indices[1]+'"] .pilot-item-select').click();document.querySelector('.pilot-primary-action button').click();
      const after=setup.Economy.inventory().map((id,i)=>id==='myceliumWaterFlask'?setup.Drugs.inventoryLot(i)?.quality:null).filter(Boolean);return {before,after};
    })()`);assert.deepEqual(drug.before,['clean','concentrated']);assert.deepEqual(drug.after,['clean']);
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    const healthy=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});setup.PlayerState.setInjuries([]);setup.Survival.ensure({skipRecovery:true}).illness=null;setup.PlayerState.setHealth(100);
      setup.Economy.setInventory(['backpack','salvagedMetal']);setup.Inventory.ensureState();setup.GameModal.openInventory();setup.GameModal._transitionUntil=0;
      const m=document.querySelector('.pilot-inventory'),left=m.querySelector('.pilot-possessions'),right=m.querySelector('.pilot-inventory-side'),scroll=left.querySelector('.pilot-possession-scroll'),exam=left.querySelector('.pilot-examination');
      const r=e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,height:b.height}};
      const a={left:r(left),right:r(right),scroll:r(scroll),exam:r(exam),overflow:scroll.scrollHeight-scroll.clientHeight};
      return a;
    })()`);
    assert(Math.abs(healthy.left.bottom-healthy.right.bottom)<=2 && Math.abs(healthy.left.top-healthy.right.top)<=2,'Healthy inventory columns misaligned');assert(healthy.scroll.bottom<=healthy.exam.top+1);assert(healthy.exam.bottom<=healthy.left.bottom);assert(healthy.overflow<=1,'Short healthy bag should not scroll');layoutChecks.push({healthy});await snap('bag-healthy-1440.png');
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({init,languages,views,layoutChecks,action,gear,provision,drug,errors},null,2)+'\n');
    console.log('PASS Chromium: Lab layout, 7 equipment slots, real injuries, all supplies and books, single action, 7 filters, 32 skills, 4 languages, 8 viewport checks, stable profile dimensions, independent scroll, precise bottles and lots, consumption, equip/unequip');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
