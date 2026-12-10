#!/usr/bin/env node
/* v0.3.78: shared district venue panels and five fixed-size dossiers. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/venue-work378');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-venue-work378-'));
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
        if(asset.startsWith('assets/ui-pilot/') || (asset==='assets/bastion-map.webp'||/^assets\/backgrounds\/[^/]+\.webp$/.test(asset))) {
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
    })()`);assert.equal(init.version,'0.3.78');assert(init.sidebar.length>=5);assert(init.sidebar.every(b=>b.icon));assert(!init.sidebar.some(b=>/^(tasks|housing)$/i.test(b.label)));

    const mode=process.argv[4]||'venues';
    const checks=[];
    await game(`(() => {
      setup.NPC.ensurePopulation();setup.Economy.setTokens(200);setup.Economy.setInventory(['backpack','salvagedMetal','patchedCoat']);setup.Inventory.ensureState();setup.Inventory.equip('backpack');
      const U=setup.UnderworldCareer,V=setup.UnderworldVenues;U.boss();const c=U.ensure();c.status='member';c.grade=1;c.metBoss=true;V.state().passActive=true;
      for(const id of Object.keys(setup.LowerDistrict.VENUES))setup.LowerDistrict.ensure().knownPlaces[id]=true;
      setup.LowerDistrict.ensure().blackMarketKnown=true;
      const a=setup.AssemblyHouse.ensure();a.secret.entranceInspected=true;a.secret.clueProgress=setup.AssemblyHouse.REQUIRED_CLUES;a.secret.initiated=true;a.secret.cellTrust=30;
      setup.CentralSquare.stallDiscovery109().found=setup.CentralSquare.STALL_DISCOVERY_ORDER_109.slice();
      return true;
    })()`);
    const viewport=async(width,height=928)=>{await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(250);};
    const go=async(passage,place,hour,day=8)=>{
        await game(`(() => {setup.GameModal.close({force:true,silent:true});setup.WorldState.setLocationId(${place});setup.WorldState.setClock(${day},${hour},0);setup.DistrictUI._timedActionUntil248=0;setup.GameModal._transitionUntil=0;Engine.play(${JSON.stringify(passage)});setup.GameModal.close({force:true,silent:true});UIBar.update();window.scrollTo(0,0);})()`);
        assert(await wait(()=>game(`State.passage===${JSON.stringify(passage)}&&!!document.querySelector('.district-shell.bastion-location-screen')`)),passage+' unavailable');
        await sleep(650);
    };
    const langs={en:'English',fr:'Français',es:'Español',hu:'Magyar'};
    const sizes=[[1648,928],[1280,720],[768,1024],[390,844]];
    const venues=[['BastionLowerBar',1,'BAR'],['BastionLowerRestaurant',21,'RESTAURANT']];
    const screen=async(passage,hour,label)=>{
        await go(passage,10,hour);
        const info=await game(`(() => {
            const panel=document.querySelector('.lower-venue-page-panel');
            if(!panel)throw Error('Missing open venue');
            const L=setup.LowerDistrict,bar=State.passage==='BastionLowerBar';
            const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}};
            const groups=[...panel.querySelectorAll(':scope > .district-actions.central-action-group')];
            const offers=[...panel.querySelectorAll(':scope > .lower-venue-menu-item-378')];
            const expected=bar?[...Object.keys(L.BAR_DRINKS),L.BAR_CIGARETTE_ITEM]:Object.keys(L.RESTAURANT_MEALS);
            if(offers.map(x=>x.dataset.offerId).join('|')!==expected.join('|'))throw Error('Missing menu offer');
            for(const offer of offers){
                const id=offer.dataset.offerId,defs=bar?L.BAR_DRINKS:L.RESTAURANT_MEALS;
                const title=defs[id]?setup.t('lower.'+(bar?'bar.drink.':'restaurant.meal.')+id):setup.Items.name(id);
                const desc=defs[id]?setup.t('lower.'+(bar?'bar.drink.':'restaurant.meal.')+id+'.description'):setup.Items.description(id);
                if(offer.querySelector('h2').textContent!==title||offer.querySelector('p').textContent!==desc)throw Error('Offer text lost '+id);
                const buttons=[...offer.querySelectorAll('button.central-action')];
                const expectedLabels=bar&&!defs[id]?[setup.t('lower.bar.cigarette.smoke',{price:L.cigarettePrice()}),setup.t('lower.bar.cigarette.takeAway',{price:L.cigarettePrice()})]:[setup.t(bar?'lower.bar.buy':'lower.restaurant.eat',{price:L.localPrice(defs[id].price)})];
                if(bar&&L.BAR_BOTTLES[id])expectedLabels.push(setup.t('lower.bar.buyBottle',{price:L.bottlePrice(id)}));
                if(buttons.map(b=>b.textContent).join('|')!==expectedLabels.join('|'))throw Error('Changed action labels '+id);
                if(bar&&defs[id]&&!offer.querySelector('.lower-bar-drink-effects'))throw Error('Missing effects');
            }
            const sidebar=rect(document.querySelector('#ui-bar'));
            return {passage:State.passage,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,legacyGrid:!!panel.querySelector('.lower-venue-offer-grid'),legacyCards:panel.querySelectorAll('.lower-venue-offer-card').length,sidebar,groups:groups.map(g=>({rect:rect(g),label:g.querySelector('h2')?.textContent,icon:g.dataset.uiIcon,plate:getComputedStyle(g,innerWidth>=1150?'::before':null).backgroundImage,buttons:[...g.querySelectorAll('button')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon,rect:rect(b),disabled:b.disabled}))})),offers:offers.length,warning:!!panel.querySelector('.lower-bar-drink-warning'),error:!!panel.querySelector('.error-view')};
        })()`);
        assert(!info.error&&!info.legacyGrid&&!info.legacyCards&&info.offers===6&&info.overflow<=2,JSON.stringify(info));
        assert(info.groups.every(g=>Math.abs(g.rect.x-info.groups[0].rect.x)<=1&&Math.abs(g.rect.w-info.groups[0].rect.w)<=1&&g.rect.right<=info.width+2),label+' inconsistent panel width');
        assert(info.groups.every(g=>g.icon&&g.label&&g.buttons.every(b=>b.icon&&b.rect.right<=info.width+2)),label+' missing icons/overflow '+JSON.stringify(info.groups.filter(g=>!(g.icon&&g.label&&g.buttons.every(b=>b.icon&&b.rect.right<=info.width+2)))));
        if(info.width>=1150)assert(info.groups.every(g=>g.plate.includes('data:image/svg+xml')&&g.rect.x-80>=Math.max(0,info.sidebar.right)-2),label+' gutter icon geometry');
        if(passage==='BastionLowerBar')assert(info.warning,'Missing alcohol warning');
        checks.push({label,...info});console.log('PASS '+label+' '+info.groups.length+' panels');
        if(label.endsWith('en-1648')||label.endsWith('en-390')){
            await evalJS(`document.querySelector('.lower-venue-menu-item-378').scrollIntoView({block:'center'})`);await sleep(250);await snap(label+'.png');
        }
        return info;
    };
    if(mode==='venues'||mode==='locales'){
        for(const [lang,name] of Object.entries(langs).filter(([lang])=>!process.env.QA_LANG||process.env.QA_LANG.split(",").includes(lang))){
            await game(`settings.soupirLanguage=${JSON.stringify(name)}`);
            for(const [width,height] of sizes){
                await viewport(width,height);
                if(width>=1280)await evalJS(`document.querySelector('#ui-bar.stowed #ui-bar-toggle')?.click()`);
                if(width===390)await evalJS(`document.querySelector('#ui-bar:not(.stowed) #ui-bar-toggle')?.click()`);
                await sleep(300);
                for(const [passage,hour,label] of venues)await screen(passage,hour,label+'-'+lang+'-'+width);
            }
        }
    } else if(mode==='work'){
        // Employ a real character through the existing forge hiring function.
        await go('BastionWorkshopsForge',8,11);
        const hired=await game(`(() => {const u=setup.UnderworldCareer.ensure();u.status='outsider';setup.UnderworldVenues.state().passActive=false;setup.WorldState.setEmployment('none');return setup.Workshops.applyCareer('forge');})()`);assert(hired,'Unable to start controlled forge employment');
        for(const [lang,name] of Object.entries(langs).filter(([lang])=>!process.env.QA_LANG||process.env.QA_LANG.split(",").includes(lang))){
            await game(`settings.soupirLanguage=${JSON.stringify(name)}`);
            for(const [width,height] of sizes){
                await viewport(width,height);
                const result=await game(`(() => {
                    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
                    const dims=[];for(const [kind,open] of [['inventory',()=>setup.GameModal.openInventory()],['record',()=>setup.GameModal.openRecord()],['journal',()=>setup.GameModal.openChronicle()],['people',()=>setup.GameModal.openPeople()],['work',()=>setup.Work.open()]]){
                        setup.GameModal.close({force:true,silent:true});setup.GameModal._transitionUntil=0;open();const m=document.querySelector('.soupir-modal'),c=m.querySelector('.soupir-modal-content');if(!m)throw Error('Missing '+kind);
                        dims.push({kind,...rect(m),overflow:c.scrollWidth-c.clientWidth,scroll:c.scrollHeight-c.clientHeight});
                    }
                    const c=document.querySelector('.work-modal > .soupir-modal-content'),layout=c.querySelector('.work-modal-layout');
                    const panels=[...layout.children].map(p=>({cls:p.className,label:p.querySelector('h3')?.textContent||'',rect:rect(p)}));
                    const before=rect(c.closest('.soupir-modal'));c.scrollTop=c.scrollHeight;const after=rect(c.closest('.soupir-modal'));const scrolled=c.scrollTop;c.scrollTop=0;
                    return {dims,panels,columns:getComputedStyle(layout).gridTemplateColumns,scrolled,before,after,header:rect(c.previousElementSibling)};
                })()`);
                for(const dim of result.dims){for(const k of ['x','y','w','h'])assert(Math.abs(dim[k]-result.dims[0][k])<=.5,JSON.stringify({lang,width,dims:result.dims}));assert(dim.overflow<=2,JSON.stringify(dim));}
                assert.deepEqual(result.before,result.after,'Dossier changed geometry while scrolling');
                const panel=cls=>result.panels.find(p=>p.cls.includes(cls));
                for(const [first,second] of [['work-card-overview','work-card-terms'],['work-card-skills','work-card-advancement']]){
                    const a=panel(first),b=panel(second);assert(a&&b,'Missing '+first+' / '+second);
                    if(width>860)assert(Math.abs(a.rect.y-b.rect.y)<=1&&Math.abs(a.rect.h-b.rect.h)<=1&&a.rect.right<=b.rect.x+1&&Math.abs(a.rect.w-b.rect.w)<=1,JSON.stringify({lang,width,a,b}));
                    else assert(Math.abs(a.rect.x-b.rect.x)<=1&&b.rect.y>=a.rect.bottom-1,JSON.stringify({lang,width,a,b}));
                }
                const team=panel('work-card-team');assert(team&&team.rect.w>=panel('work-card-overview').rect.w,'Team panel not visible');
                if(result.dims.at(-1).scroll>1)assert(result.scrolled>0,'Work content should scroll');
                checks.push({lang,width,height,...result});console.log('PASS work '+lang+' '+width+' five identical modal rectangles');
                if(lang==='en')await snap('WORK-'+width+'.png');
            }
        }
    } else if(mode==='actions'){
        await go('BastionLowerBar',10,1);
        const purchase=await game(`(() => {const L=setup.LowerDistrict,id='mushroomBeer',price=L.bottlePrice(id),item=L.BAR_BOTTLES[id];const count=()=>setup.Economy.inventory().filter(x=>x===item).length;const before={tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),count:count()};const btn=[...document.querySelectorAll('[data-offer-id="'+id+'"] button')].find(b=>b.textContent===setup.t('lower.bar.buyBottle',{price}));if(!btn||btn.disabled)throw Error('No bottle purchase');btn.click();return {price,before,after:{tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),count:count()},result:setup.ActionResults.hasPending()};})()`);
        assert.equal(purchase.after.tokens,purchase.before.tokens-purchase.price);assert.equal(purchase.after.minute,purchase.before.minute+15);assert.equal(purchase.after.count,purchase.before.count+1);assert(purchase.result);checks.push({purchase});
        await go('BastionLowerRestaurant',10,21);
        const meal=await game(`(() => {const L=setup.LowerDistrict,id='insects',price=L.localPrice(L.RESTAURANT_MEALS[id].price);setup.PlayerState.setHunger(60);const before={tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),meals:L.ensure().restaurantMeals,hunger:setup.PlayerState.hunger()};const btn=document.querySelector('[data-offer-id="'+id+'"] button');if(!btn||btn.disabled)throw Error('No meal');btn.click();return {price,before,after:{tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),meals:L.ensure().restaurantMeals,hunger:setup.PlayerState.hunger()},result:setup.ActionResults.hasPending()};})()`);
        assert.equal(meal.after.tokens,meal.before.tokens-meal.price);assert.equal(meal.after.minute,meal.before.minute+30);assert.equal(meal.after.meals,meal.before.meals+1);assert(meal.after.hunger<meal.before.hunger&&meal.result);checks.push({meal});
        console.log('PASS actual bottle and meal purchases');
    } else throw Error('Unknown mode '+mode);
    assert.deepEqual(errors,[]);fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({mode,version:init.version,checks,errors},null,2)+'\n');console.log('PASS Chromium '+mode+' '+checks.length+' checks');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
