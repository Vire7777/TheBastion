#!/usr/bin/env node
/* v0.3.76: shared modal shell, public list dialogs, map and real travel. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/unified376');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-unified376-'));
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
    })()`);assert.equal(init.version,'0.3.76');assert(init.sidebar.length>=5);assert(init.sidebar.every(b=>b.icon));assert(!init.sidebar.some(b=>/^(tasks|housing)$/i.test(b.label)));

    const report={geometry:[],map:[],council:[],tribute:null,travel:null};
    const langs={en:'English',fr:'Français',es:'Español',hu:'Magyar'};
    await game(`(() => {setup.PlayerState.setHealth(100);setup.Economy.setSupply('foodRations',2);setup.Economy.setSupply('waterFlasks',1);setup.Economy.setInventory(['backpack','strongSpiritFlask']);setup.Inventory.ensureState();setup.Inventory.equip('backpack');setup.NPC.ensurePopulation();setup.CouncilHouse.publicNotice103('qa376a','vacancy',null,9);setup.CouncilHouse.publicNotice103('qa376b','petition',null,9);setup.WorldState.setLocationId(11);Engine.play('BastionCouncilHouse');setup.GameModal.close({force:true,silent:true});UIBar.update();})()`);
    for (const [lang,label] of Object.entries(langs)) {
      await call('Emulation.setDeviceMetricsOverride',{width:1648,height:790,deviceScaleFactor:1,mobile:false});
      const council=await game(`(() => {
        settings.soupirLanguage=${JSON.stringify(label)};Engine.play('BastionCouncilHouse');setup.GameModal.close({force:true,silent:true});setup.DistrictUI._timedActionUntil248=0;setup.GameModal._transitionUntil=0;
        const button=document.querySelector('.councillors-open-376'),group=button.closest('.district-actions');
        const positions=setup.CouncilHouse.ensurePolitics().councilIds;const day=setup.WorldState.currentDay();
        const expected=positions.map((id,index)=>{const p=setup.NPC.personById(id);return p&&p.alive!==false?setup.t('council.permanence.entry',{name:setup.World.personName(p),date:setup.GameCalendar.formatDate(day+((index*3)%7-(day-1)%7+7)%7)}):null}).filter(Boolean);
        if(expected.some(x=>group.textContent.includes(x)))throw Error('Inline councillor list');
        const before=setup.WorldState.absoluteMinute();button.click();const m=document.querySelector('.public-list-modal-376');if(!m)throw Error('No schedule popup');
        const lines=[...m.querySelectorAll('.public-list-row-376')].map(e=>e.textContent);if(JSON.stringify(lines)!==JSON.stringify(expected))throw Error('Wrong schedule '+JSON.stringify({lines,expected}));
        if(before!==setup.WorldState.absoluteMinute())throw Error('Reading schedule advanced time');
        return {lang:${JSON.stringify(lang)},count:lines.length,lines,before,after:setup.WorldState.absoluteMinute()};
      })()`);report.council.push(council);if(lang==='en')await snap('councillors.png');
      const notices=await game(`(() => {setup.GameModal.close({force:true,silent:true});setup.GameModal._transitionUntil=0;setup.DistrictUI._timedActionUntil248=0;const b=document.querySelector('.public-notices-open-376');if(!b)throw Error('Missing public notices');const before=setup.WorldState.absoluteMinute();b.click();const lines=[...document.querySelectorAll('.public-list-modal-376 .public-list-row-376')].map(x=>x.textContent);return {count:lines.length,unchanged:before===setup.WorldState.absoluteMinute(),knowledge:!!setup.Rumours.knowledge('council-public103:qa376a')&&!!setup.Rumours.knowledge('council-public103:qa376b')};})()`);assert(notices.count>=2&&notices.unchanged&&notices.knowledge,JSON.stringify(notices));report.council.at(-1).notices=notices;
      if(lang==='en')await snap('public-notices.png');
      for(const [width,height] of [[1648,790],[1280,720],[768,1024],[390,844]]){
        await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
        const results=await game(`(() => {
          const dims=[];for(const [kind,open] of [['inventory',()=>setup.GameModal.openInventory()],['record',()=>setup.GameModal.openRecord()],['journal',()=>setup.GameModal.openChronicle()],['people',()=>setup.GameModal.openPeople()]]){
            setup.GameModal.close({force:true,silent:true});open();setup.GameModal._transitionUntil=0;const m=document.querySelector('.soupir-modal'),c=m.querySelector('.soupir-modal-content'),r=m.getBoundingClientRect();
            const item={kind,x:r.x,y:r.y,w:r.width,h:r.height,overflow:c.scrollWidth-c.clientWidth,outerScroll:c.scrollHeight-c.clientHeight};
            if(kind==='inventory'&&innerWidth>1000){const l=c.querySelector('.pilot-possessions').getBoundingClientRect(),s=c.querySelector('.pilot-inventory-side').getBoundingClientRect(),exam=c.querySelector('.pilot-examination').getBoundingClientRect();item.alignment=Math.abs(l.top-s.top)+Math.abs(l.bottom-s.bottom);item.examInside=exam.bottom<=l.bottom+1;}
            dims.push(item);
          }return dims;
        })()`);
        for(const row of results){for(const k of ['x','y','w','h'])assert(Math.abs(row[k]-results[0][k])<=.5,JSON.stringify({lang,width,height,results}));assert(row.overflow<=2,JSON.stringify({lang,width,row}));if(row.alignment!==undefined)assert(row.alignment<=2&&row.examInside,JSON.stringify(row));}
        report.geometry.push({lang,width,height,results});
        if(lang==='en'&&width===1648){for(const [kind,method] of [['inventory','openInventory'],['record','openRecord'],['journal','openChronicle'],['people','openPeople']]){await game(`setup.GameModal.close({force:true,silent:true});setup.GameModal.${method}();setup.GameModal._transitionUntil=0;`);await snap(kind+'-1648.png');}}
      }
      await game(`setup.GameModal.close({force:true,silent:true});setup.WorldState.setLocationId(11);Engine.play('BastionFirstEntry');UIBar.update();`);await sleep(600);
      for(const [width,height] of [[1648,790],[1280,720],[768,1024],[390,844]]){
        await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(100);
        const map=await game(`(() => {const root=document.querySelector('.bastion-map-screen'),frame=root.querySelector('.bastion-map-frame'),image=frame.querySelector('img'),rows=[...root.querySelectorAll('.bastion-map-text-button')],current=setup.WorldState.locationId(),r=frame.getBoundingClientRect();const result={count:rows.length,hotspots:frame.querySelectorAll('.bastion-map-hotspot').length,loaded:image.complete&&image.naturalWidth===1448,frameRatio:r.width/r.height,overflow:document.documentElement.scrollWidth-innerWidth,rows:rows.map(b=>{const id=Number(b.dataset.locationId),d=b.getBoundingClientRect();return {id,disabled:b.disabled,current:id===current,icon:getComputedStyle(b.querySelector('.map-route-marker-376')).backgroundImage.includes('data:image/svg+xml'),name:b.querySelector('strong').textContent,expected:setup.World.locationName(id),duration:b.querySelector('small').textContent,expectedDuration:setup.t(id===current?'bastion.map.textNavigation.here':'bastion.map.textNavigation.duration',{minutes:setup.World.travelMinutes(current,id)}),inside:d.right<=innerWidth+2&&d.left>=-2};})};return result;})()`);
        assert(map.count===13&&map.hotspots===13&&map.loaded&&map.overflow<=2&&Math.abs(map.frameRatio-1.5)<.01,JSON.stringify({lang,width,map}));assert(map.rows.every(r=>r.disabled===r.current&&r.icon&&r.name===r.expected&&r.duration===r.expectedDuration&&r.inside),JSON.stringify({lang,width,map}));report.map.push({lang,width,height,...map});
        if(lang==='en'&&(width===1648||width===390)){await evalJS(`document.querySelector('.bastion-map-text-navigation').scrollIntoView({block:'start'})`);await sleep(100);await snap('map-routes-'+width+'.png');if(width===1648){await evalJS(`window.scrollTo(0,0)`);await snap('map-top.png');}}
      }
    }
    await call('Emulation.setDeviceMetricsOverride',{width:1648,height:790,deviceScaleFactor:1,mobile:false});
    const travel=await game(`(() => {settings.soupirLanguage='English';Engine.play('BastionFirstEntry');const image=document.querySelector('.bastion-map-image');image.dispatchEvent(new Event('error'));const fallback=document.querySelector('.bastion-map-screen').classList.contains('is-map-unavailable')&&getComputedStyle(document.querySelector('.bastion-map-frame')).display==='none';const current=setup.WorldState.locationId(),id=4,b=document.querySelector('.bastion-map-text-button[data-location-id="4"]'),expected=setup.World.travelMinutes(current,id),before=setup.WorldState.absoluteMinute();b.click();return {fallback,before,after:setup.WorldState.absoluteMinute(),expected,location:setup.WorldState.locationId(),passage:State.passage};})()`);assert(travel.fallback&&travel.location===4&&travel.passage==='BastionCentralSquare'&&travel.after-travel.before===travel.expected,JSON.stringify(travel));report.travel=travel;
    const tribute=await game(`(() => {const E=setup.ExpeditionYard,B=setup.BurnerPopulation;setup.WorldState.setLocationId(2);setup.WorldState.setClock(8,11,0);const t=E.ensure({skipRelics:true}).burners.tribute;setup.WorldState.setClock(t.announcementDay,11,0);const plan=B.currentPlan();if(!plan||!plan.ids.length)throw Error('No published plan');const host=document.createElement('div');const g=E.renderGroup(host,'expedition.group.levy','expedition.group.levy.description');E.renderBurnerWorldNotice(g);if(host.querySelector('.burner-list-open-376'))throw Error('Unread list leaked');B.readList();const root=document.createElement('div');const group=E.renderGroup(root,'expedition.group.levy','expedition.group.levy.description');E.renderBurnerWorldNotice(group);const b=root.querySelector('.burner-list-open-376');if(!b)throw Error('No read list button');document.body.appendChild(root);const before=setup.WorldState.absoluteMinute();setup.DistrictUI._timedActionUntil248=0;b.click();const m=document.querySelector('.burner-list-modal-376');if(!m)throw Error('No tribute popup');const rows=[...m.querySelectorAll('.public-list-row-376')];const expected=plan.ids.map(id=>setup.NPCState.personById(id)).filter(Boolean);if(rows.length!==expected.length)throw Error('Wrong tribute list');if(rows.some((r,i)=>!r.textContent.includes(expected[i].firstName+' '+expected[i].lastName)))throw Error('Missing name');const result={count:rows.length,appeals:rows.filter(r=>r.querySelector('button')).length,unchanged:setup.WorldState.absoluteMinute()===before,demand:!!root.querySelector('.expedition-tribute-demand')};root.remove();return result;})()`);assert(tribute.count>0&&tribute.unchanged&&tribute.demand&&tribute.appeals>0,JSON.stringify(tribute));report.tribute=tribute;await snap('tribute-list.png');
    const appeal=await game(`(() => {
      const B=setup.BurnerPopulation,plan=B.currentPlan(),buttons=[...document.querySelectorAll('.burner-list-modal-376 .public-list-row-376 button:not(:disabled)')];
      if(!buttons.length)throw Error('No available appeal');const button=buttons[0];
      const keys=Object.keys(B.state().appeals),before=setup.WorldState.absoluteMinute();setup.GameModal._transitionUntil=0;setup.DistrictUI._timedActionUntil248=0;
      button.click();const after=setup.WorldState.absoluteMinute(),newKeys=Object.keys(B.state().appeals).filter(k=>!keys.includes(k));
      return {delta:after-before,keys:newKeys,record:newKeys.length===1?B.state().appeals[newKeys[0]]:null,passage:State.passage,closed:!document.querySelector('.burner-list-modal-376'),dueDay:plan.dueDay};
    })()`);assert(appeal.delta===30&&appeal.keys.length===1&&appeal.keys[0].startsWith(appeal.dueDay+':')&&appeal.record&&appeal.passage==='BastionExpeditionYard'&&appeal.closed,JSON.stringify(appeal));report.appeal=appeal;
    assert.deepEqual(errors,[]);report.errors=errors;fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify(report,null,2)+'\n');console.log('PASS Chromium: 16 shared-window geometry sets, 16 map checks, council schedules and notices in four languages, fallback travel, gated tribute list');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
