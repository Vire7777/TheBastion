#!/usr/bin/env node
/* v0.3.77: real secondary screens and functional modal controls. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/secondary377');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-secondary377-'));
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
    })()`);assert.equal(init.version,'0.3.77');assert(init.sidebar.length>=5);assert(init.sidebar.every(b=>b.icon));assert(!init.sidebar.some(b=>/^(tasks|housing)$/i.test(b.label)));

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
    const inspect=()=>game(`(() => {
        const screen=[...document.querySelectorAll('.district-shell.bastion-location-screen')].at(-1);
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right}};
        const groups=[...screen.querySelectorAll('.district-panel > .district-actions,.district-panel > .central-action-group,:scope > .central-action-group')].filter(e=>e.getBoundingClientRect().width>0);
        const info={passage:State.passage,viewport:innerWidth,screen:rect(screen),sidebar:rect(document.querySelector('#ui-bar')),overflow:document.documentElement.scrollWidth-innerWidth,background:document.body.style.getPropertyValue('--scene-background-image').startsWith('url("data:image'),error:!!screen.querySelector('.error-view'),groups:groups.map(g=>({rect:rect(g),label:g.querySelector('h2')?.textContent||'',icon:g.dataset.uiIcon||'',plate:getComputedStyle(g,'::before').backgroundImage,buttons:[...g.querySelectorAll('button.central-action')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon||'',rect:rect(b),disabled:b.disabled}))})),cards:[...screen.querySelectorAll('.lower-venue-offer-card,.housing-material-card')].map(c=>({name:c.querySelector('h3')?.textContent||'',icon:c.dataset.uiIcon||'',rect:rect(c),bg:getComputedStyle(c).backgroundImage,buttons:[...c.querySelectorAll('button')].map(b=>({label:b.textContent,icon:b.dataset.uiIcon||'',rect:rect(b)}))}))};
        return info;
    })()`);
    const screenCheck=async(passage,place,hour,label,day=8,capture=true)=>{
      await go(passage,place,hour,day);const q=await inspect();assert.equal(q.passage,passage);assert(!q.error,passage+' render error');assert(q.overflow<=2,passage+' viewport overflow '+q.overflow);assert(q.background,passage+' missing real background');
      for(const g of q.groups){assert(g.rect.right<=q.viewport+2,JSON.stringify({passage,group:g}));assert(g.buttons.every(b=>b.rect.right<=q.viewport+2),passage+' action overflow');if(q.viewport>=1150&&g.plate.includes('data:image/svg+xml'))assert(g.rect.x-80>=Math.max(0,q.sidebar.right)-2,passage+' icon behind sidebar '+JSON.stringify(g.rect));}
      assert(q.cards.every(c=>c.rect.right<=q.viewport+2&&c.buttons.every(b=>b.rect.right<=q.viewport+2)),passage+' card overflow');
      if(passage==='BastionBossResidence'){assert(q.groups.length>=4);assert(q.groups.every(g=>Math.abs(g.rect.x-q.groups[0].rect.x)<=1&&Math.abs(g.rect.w-q.groups[0].rect.w)<=1));assert(q.groups.some(g=>g.icon==='chat')&&q.groups.some(g=>g.icon==='briefcase'));assert(q.groups.some(g=>g.icon==='rank'));}
      if(passage==='BastionUpperGamingHouse'){assert(q.groups.some(g=>g.icon==='dice')&&q.groups.some(g=>g.icon==='cards')&&q.groups.some(g=>g.icon==='cup'),JSON.stringify(q.groups));}
      if(passage==='AssemblyRootCell')assert(q.groups.some(g=>g.icon==='root'),'Root group lacks icon');
      if(['BastionLowerBar','BastionLowerRestaurant','BastionLowerHealer','BastionLowerJunkRoom','BastionLowerMaterialDealer'].includes(passage)){assert(q.cards.length>0,passage+' must show offers');assert(q.cards.every(c=>c.icon&&c.bg.includes('linear-gradient')),passage+' card theme/icon');}
      checks.push({label,...q});if(capture)await snap(label+'.png');console.log('PASS '+label+' '+q.groups.length+' groups, '+q.cards.length+' cards');return q;
    };
    if(mode==='venues'){
        const q=await screenCheck('BastionBossResidence',13,19,'PARRAIN');
        await game(`(() => {const button=[...document.querySelectorAll('.boss-residence-panel button')].find(b=>b.dataset.uiIcon==='chat');if(!button||button.disabled)throw Error('Missing talk button');setup.DistrictUI._timedActionUntil248=0;setup.GameModal._transitionUntil=0;button.click();})()`);
        assert(await wait(()=>evalJS(`!!document.querySelector('.conversation-modal')`)),'Boss conversation did not open');await sleep(250);await snap('PARRAIN_DIALOGUE.png');await game(`setup.GameModal.close({force:true,silent:true})`);
        await screenCheck('BastionUpperGamingHouse',13,19,'CASINO');
        await screenCheck('AssemblyRootCell',12,1,'RACINE_PATIENTE');
        for(const [scene,hour,label] of [['BastionLowerBar',1,'BAR_CLANDESTIN'],['BastionLowerRestaurant',21,'RESTAURANT_CLANDESTIN'],['BastionLowerLender',21,'PRETEUR'],['BastionLowerHealer',11,'GUERISSEUSE'],['BastionLowerJunkRoom',18,'BRO CANTEUR'.replace(' ','')],['BastionLowerMaterialDealer',18,'MARCHE_NOIR'],['BastionLowerArtStudio',11,'ATELIER_ARTISTE']])await screenCheck(scene,10,hour,label);
        await go('BastionAssemblyHouse',12,11);const religions=await game(`(() => {const g=[...document.querySelectorAll('.assembly-house-panel .central-action-group')].find(x=>[...x.querySelectorAll('button')].some(b=>b.dataset.uiIcon==='circle'));return [...g.querySelectorAll('button')].map(b=>b.dataset.uiIcon);})()`);assert.deepEqual(religions,['circle','circle','ash','ash','hum','hum','flame','flame']);await snap('CULTES.png');checks.push({religions});
        for(const [i,icon] of ['circle','ash','hum','flame'].entries()){await go('BastionAssemblyHouse',12,19,9+i);const icons=await game(`Array.from(document.querySelectorAll('.assembly-house-panel .central-action-group')).map(e=>e.dataset.uiIcon)`);assert(icons.includes(icon),JSON.stringify({icon,icons}));checks.push({service:icon,icons});}
        // Controlled management fixture; access and open capacity are not claimed as earned by the bot.
        await game(`(() => {const c=setup.UnderworldCareer.ensure();c.grade=4;const g=setup.GamingManagement.state();g.tables.roulette=1;g.open.roulette=1;setup.UnderworldSociety.state().treasury=100;})()`);
        const manager=await screenCheck('BastionUpperGamingHouse',13,19,'CASINO_GESTION');assert(manager.groups.some(g=>g.icon==='roulette'),'Roulette group missing');
        await viewport(390,844);await evalJS(`document.querySelector('#ui-bar:not(.stowed) #ui-bar-toggle')?.click()`);await sleep(300);
        await screenCheck('BastionBossResidence',13,19,'PARRAIN_MOBILE');await screenCheck('BastionLowerBar',10,1,'BAR_MOBILE');await screenCheck('BastionUpperGamingHouse',13,19,'CASINO_MOBILE');
    } else if(mode==='offices'){
        for(const [scene,label] of [['CouncilHousingOffice','LOGEMENT'],['CouncilRegistersOffice','REGISTRES'],['CouncilPermitsOffice','PERMIS'],['CouncilHearingRoom','AUDIENCES'],['CouncilInvestigationsOffice','ENQUETES'],['CouncilLibrary','BIBLIOTHEQUE'],['CouncilArchives','ARCHIVES']])await screenCheck(scene,11,11,label);
        await screenCheck('BastionWorkshop'+'sForge',8,11,'FORGE');
    } else if(mode==='modals'){
        const modal=async(label,js,selector)=>{
            await game(`setup.GameModal.close({force:true,silent:true});setup.GameModal._transitionUntil=0;setup.DistrictUI._timedActionUntil248=0;${js}`);
            assert(await wait(()=>evalJS(`!!document.querySelector(${JSON.stringify(selector)})`)),label+' not opened');await sleep(250);
            const q=await evalJS(`(() => {const m=document.querySelector(${JSON.stringify(selector)}),c=m.querySelector('.soupir-modal-content');const r=m.getBoundingClientRect();return {label:${JSON.stringify(label)},width:innerWidth,rect:{x:r.x,y:r.y,w:r.width,h:r.height},overflow:c.scrollWidth-c.clientWidth,buttons:[...c.querySelectorAll('button')].length,text:c.textContent.slice(0,300),broken:[...c.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length}})()`);
            assert(q.overflow<=2&&q.rect.x>=0&&q.rect.x+q.rect.w<=q.width+2&&q.broken===0,JSON.stringify(q));checks.push(q);await snap(label+'.png');console.log('PASS '+label+' '+q.buttons+' buttons');return q;
        };
        await go('BastionCentralSquare',4,11);
        await modal('BOUTIQUE_VIVRES',`setup.CentralSquare.openMarketModal('food')`,'.soupir-modal');assert(await evalJS(`document.querySelectorAll('.central-market-card').length>0`));
        await modal('BOUTIQUE_OBJETS',`setup.CentralSquare.openMarketModal('objects')`,'.soupir-modal');assert(await evalJS(`document.querySelectorAll('.central-market-card').length>0`));
        await modal('MATERIAUX',`setup.Housing.openMaterialShop('market')`,'.housing-material-shop-modal');
        await go('BastionWorkshopsForge',8,11);
        await modal('SERVICES_FORGE',`setup.Workshops.openServices()`,'.workshops-services-modal');
        await modal('CANDIDATURE_FORGE',`setup.Workshops.openApplication('forge')`,'.workshops-application-modal');
        // Leave the test network and take the ordinary employment path.
        const hired=await game(`(() => {setup.GameModal.close({force:true,silent:true});const u=setup.UnderworldCareer.ensure();u.status='outsider';setup.UnderworldVenues.state().passActive=false;setup.WorldState.setEmployment('none');return setup.Workshops.applyCareer('forge');})()`);assert(hired,'Unable to start controlled forge employment');
        await modal('DOSSIER_TRAVAIL',`setup.Work.open()`,'.work-modal');assert(await evalJS(`document.querySelectorAll('.work-modal-layout .record-modal-section').length>=3`));
        const npc=await game(`setup.Workshops.supervisor('forge').id`);
        await modal('DIALOGUE_TRAVAIL',`setup.GameModal.openConversation(${JSON.stringify(npc)})`,'.conversation-modal');
        await viewport(390,844);await modal('DIALOGUE_MOBILE',`setup.GameModal.openConversation(${JSON.stringify(npc)})`,'.conversation-modal');await modal('TRAVAIL_MOBILE',`setup.Work.open()`,'.work-modal');await modal('SERVICES_MOBILE',`setup.Workshops.openServices()`,'.workshops-services-modal');
    } else if(mode==='actions'){
        await go('BastionLowerBar',10,1);
        const purchase=await game(`(() => {
          const L=setup.LowerDistrict,id='mushroomBeer',price=L.bottlePrice(id),item=L.BAR_BOTTLES[id];
          const count=()=>setup.Economy.inventory().filter(x=>x===item).length;
          const before={tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),count:count()};
          const card=[...document.querySelectorAll('.lower-venue-offer-card')].find(x=>x.querySelector('h3')?.textContent===setup.t('lower.bar.drink.'+id));
          const button=card&&[...card.querySelectorAll('button')].find(b=>b.textContent===setup.t('lower.bar.buyBottle',{price}));
          if(!button||button.disabled)throw Error('Missing enabled purchase');
          button.click();
          return {price,before,after:{tokens:setup.Economy.tokens(),minute:setup.WorldState.absoluteMinute(),count:count()},result:setup.ActionResults.hasPending()};
        })()`);
        assert.equal(purchase.after.tokens,purchase.before.tokens-purchase.price);
        assert.equal(purchase.after.minute,purchase.before.minute+15);
        assert.equal(purchase.after.count,purchase.before.count+1);
        checks.push({purchase});await sleep(300);await snap('ACHAT_BAR.png');console.log('PASS real bar purchase: tokens, inventory, clock');
    } else if(mode==='locales'){
        const langs={en:'English',fr:'Français',es:'Español',hu:'Magyar'};
        for(const [lang,name] of Object.entries(langs)){
          await game(`settings.soupirLanguage=${JSON.stringify(name)}`);
          for(const [width,height] of [[1648,928],[1280,720],[768,1024],[390,844]]){
            await viewport(width,height);if(width>=1280){await evalJS(`document.querySelector('#ui-bar.stowed #ui-bar-toggle')?.click()`);await sleep(300);}if(width===390){await evalJS(`document.querySelector('#ui-bar:not(.stowed) #ui-bar-toggle')?.click()`);await sleep(300);}
            // All four locales and four widths on the previously broken residence.
            await screenCheck('BastionBossResidence',13,19,'boss-'+lang+'-'+width,8,lang==='en'||width===390);
            if(width===1648||width===390){await screenCheck('BastionUpperGamingHouse',13,19,'casino-'+lang+'-'+width,8,false);await screenCheck('AssemblyRootCell',12,1,'root-'+lang+'-'+width,8,false);await screenCheck('BastionLowerBar',10,1,'bar-'+lang+'-'+width,8,false);}
          }
        }
    } else throw Error('Unknown mode '+mode);
    assert.deepEqual(errors,[]);fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({mode,version:init.version,checks,errors},null,2)+'\n');console.log('PASS Chromium '+mode+' '+checks.length+' checks');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
