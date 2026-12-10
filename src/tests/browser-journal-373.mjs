#!/usr/bin/env node
/* v0.3.73: stable journal geometry, three mission states, equal roster cards, mandatory admission wait. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const htmlFile=path.resolve(process.argv[2]||'build/SoupirTheBastion.html');
const outDir=path.resolve(process.argv[3]||'qa/ui-journal-373');
const chromium=process.env.CHROMIUM_BIN||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wait=async(fn,ms=17000)=>{const start=Date.now();while(Date.now()-start<ms){const v=await fn();if(v)return v;await sleep(65)}return null};
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-journal373-'));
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
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    const init=await game(`(() => {
      if(document.querySelector('.intro-age-confirm'))document.querySelector('.intro-age-confirm').click();
      settings.soupirLanguage='English';
      setup.PlayerState.set('inventoryUnlocked',true);
      setup.WorldState.setMapSeen(true);setup.WorldState.set('bastionStatus','resident');setup.WorldState.setClock(8,12,0);
      setup.WorldState.set('infirmaryAssessmentComplete',true);setup.WorldState.set('infirmaryStage','finished');
      setup.PlayerState.setCharacter(setup.CharacterCreation.newCharacter());
      setup.PlayerState.setHealth(100);setup.PlayerState.setHunger(15);setup.PlayerState.setThirst(10);setup.PlayerState.setFatigue(10);
      setup.Economy.setTokens(40);
      setup.ContextEvents.scheduleCheck=()=>false;
      setup.WorldState.setLocationId(8);Engine.play('BastionWorkshopsForge');setup.GameModal.close({force:true,silent:true});
      const house=setup.Housing.ensure();house.assigned=true;house.type='shared';house.locationId=10;setup.WorldState.setHousingStatus('shared');
      for(const status of ['active','completed','failed'])for(let i=0;i<9;i++){
        const task=setup.Tasks.upsert({id:'qa371:'+status+':'+i,titleKey:'task.reportInfirmary.title',descriptionKey:i%2===0?'task.reportInfirmary.description':'task.reportInfirmary.title',locationId:3,deadline:{day:10,hour:15,minute:0}});
        if(status==='completed')setup.Tasks.complete(task.id);if(status==='failed')setup.Tasks.fail(task.id,'test');
      }
      for(let i=0;i<15;i++)setup.Chronicle.record({id:'qa371:memory:'+i,kind:i%3===0?'mission':i%3===1?'event':'living',title:'A report from the Bastion '+(i+1),text:'An account the player has actually heard.\\n\\nThe inhabitants remember what happened and discuss the consequences of their decisions.',locationId:8,day:Math.floor(i/2)+1,hour:10,minute:15});
      const pool=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=18);for(const p of pool)setup.NPC.ensureKnowledge(p).nameLevel=0;
      for(const p of pool.slice(0,8))setup.NPC.ensureKnowledge(p).nameLevel=2;
      const side=document.createElement('div');setup.GameUI.renderSidebar(side);
      return {version:setup.GAME_VERSION,sidebar:[...side.querySelectorAll('.sidebar-game-links button')].map(b=>b.textContent),tasks:setup.WorldState.tasks().length,entries:setup.Chronicle.entries().length};
    })()`);assert.equal(init.version,'0.3.73');assert(!init.sidebar.some(x=>/^(tasks|housing)$/i.test(x)));assert(init.sidebar.some(x=>/chronicle/i.test(x)));assert(init.tasks>=27&&init.entries>=15);
    const results=[];
    for(const [lang,label] of Object.entries({en:'English',fr:'Français',es:'Español',hu:'Magyar'})){
      const r=await game(`(() => {
        settings.soupirLanguage=${JSON.stringify(label)};
        setup.GameModal.openTasks();setup.GameModal._transitionUntil=0;
        const m=document.querySelector('.pilot-journal-modal'),scroll=m.querySelector('.pilot-mission-scroll');
        const allTasks=JSON.stringify(setup.WorldState.tasks()),allEntries=JSON.stringify(setup.Chronicle.entries()),time=setup.WorldState.absoluteMinute();
        const dims=m.getBoundingClientRect();const counts={};const overflow={};
        if([...m.querySelectorAll('.pilot-mission-tabs button')].map(b=>b.dataset.status).join(',')!=='active,completed,failed')throw Error('Unexpected mission tab');
        for(const status of ['active','completed','failed']){
          m.querySelector('[data-status="'+status+'"]').click();
          const ids=[...scroll.querySelectorAll('[data-task-id]')].map(x=>x.dataset.taskId);
          const expected=setup.WorldState.tasks().filter(t=>t.status===status).map(x=>x.id);
          if(ids.length!==expected.length||expected.some(x=>!ids.includes(x)))throw Error('Missing or duplicated task/history '+status);
          if(m.getBoundingClientRect().height!==dims.height||m.getBoundingClientRect().top!==dims.top)throw Error('Unstable mission window');
          if(m.querySelector('[data-status="'+status+'"]').getAttribute('aria-pressed')!=='true')throw Error('Wrong active tab');
          if(scroll.textContent.includes('[pilot.')||scroll.textContent.includes('[tasks.'))throw Error('Untranslated label');
          const cards=[...scroll.querySelectorAll('.task-card')];
          const widths=cards.map(c=>c.getBoundingClientRect().width),heights=cards.map(c=>c.getBoundingClientRect().height);
          if(Math.max(...widths)-Math.min(...widths)>0.1||Math.max(...heights)-Math.min(...heights)>0.1)throw Error('Unequal mission cards '+status);
          for(const c of cards){const d=c.querySelector('dl'),b=c.getBoundingClientRect(),r=d.getBoundingClientRect();if(Math.abs(b.bottom-r.bottom-parseFloat(getComputedStyle(c).paddingBottom)-parseFloat(getComputedStyle(c).borderBottomWidth))>1.1)throw Error('Mission footer not anchored');}
          const copy=cards[0].querySelector('.pilot-mission-copy'),p=copy.querySelector('p'),original=p.textContent;
          p.textContent=original.repeat(20);const cardHeight=cards[0].getBoundingClientRect().height;
          if(copy.scrollHeight<=copy.clientHeight||Math.abs(cardHeight-heights[0])>0.1)throw Error('Long narrative resized or clipped');
          copy.scrollTop=copy.scrollHeight;if(copy.scrollTop<=0)throw Error('Long narrative not scrollable');p.textContent=original;copy.scrollTop=0;
          counts[status]=ids.length;overflow[status]=scroll.scrollHeight-scroll.clientHeight;
        }
        if(allTasks!==JSON.stringify(setup.WorldState.tasks())||allEntries!==JSON.stringify(setup.Chronicle.entries())||time!==setup.WorldState.absoluteMinute())throw Error('Tab changed state');
        const historyCount=setup.Chronicle.entries().length;
        m.querySelector('.chronicle-tab:first-child').click();setup.GameModal._transitionUntil=0;
        const all=document.querySelector('.pilot-journal-modal');if(all.querySelectorAll('[data-chronicle-id]').length!==historyCount)throw Error('Lost historical notes');
        if(all.getBoundingClientRect().height!==dims.height)throw Error('Journal resized');
        setup.GameModal.openChronicle('living');setup.GameModal._transitionUntil=0;
        const living=document.querySelector('.pilot-journal-modal');const names=[...living.querySelectorAll('.npc-notebook-results .npc-notebook-person')].map(b=>b.textContent.trim());
        const known=setup.NPC.sortForDisplay(setup.NPCLife.knownResidents()).map(p=>setup.NPC.displayName(p));
        if(names.length!==known.length||known.some(n=>!names.includes(n)))throw Error('Known-resident view changed');
        return {lang:setup.getLanguage(),counts,overflow,known:names.length};
      })()`);assert.equal(r.lang,lang);results.push(r);
    }
    await game(`settings.soupirLanguage='English';setup.GameModal.openTasks();setup.GameModal._transitionUntil=0;`);await sleep(150);await snap('journal-missions-1440.png');await game(`document.querySelector('.pilot-journal-modal [data-status=completed]').click()`);await sleep(80);await snap('journal-completed-1440.png');
    await game(`setup.GameModal.openChronicle('all');setup.GameModal._transitionUntil=0;`);await sleep(100);await snap('journal-all-1440.png');
    await game(`setup.GameModal.openChronicle('living');setup.GameModal._transitionUntil=0;`);await sleep(100);await snap('journal-living-1440.png');
    const people=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});
      const pool=setup.NPC.ensurePopulation().filter(p=>p.alive&&p.age>=18);const visible=pool.slice(0,12);
      for(const [i,p] of visible.entries()){p.state.activity=i===1?'sleeping':'resting';p.state.mood='neutral';p.state.currentLocation=8;setup.NPC.ensureKnowledge(p).nameLevel=i<8?2:0;}
      // Controlled roster fixture, using the genuine resident data and availability resolver.
      // Restore the actual location query immediately after exercising it.
      const original=setup.World.presentPeople;setup.World.presentPeople=()=>visible;
      try{setup.GameModal.openPeople();setup.GameModal._transitionUntil=0;}finally{setup.World.presentPeople=original;}
      const m=document.querySelector('.pilot-roster-modal'),rows=[...m.querySelectorAll('.person-card')],search=m.querySelector('input'),filter=m.querySelector('select');
      const before=JSON.stringify(State.variables),visibleRows=()=>rows.filter(r=>!r.hidden);
      if(rows.length!==12||!rows.some(r=>r.classList.contains('is-unavailable'))||!rows.some(r=>r.classList.contains('is-interactive')))throw Error('Invalid controlled roster');
      const expected=setup.World.personName(visible[0]);search.value=expected;search.dispatchEvent(new Event('input',{bubbles:true}));if(!visibleRows().some(r=>r.dataset.npcId===visible[0].id))throw Error('Search failed');
      search.value='zz-no-person-371';search.dispatchEvent(new Event('input',{bubbles:true}));if(visibleRows().length||m.querySelector('.pilot-roster-empty').hidden)throw Error('Empty search failed');
      search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));
      for(const status of ['available','unavailable']){filter.value=status;filter.dispatchEvent(new Event('change',{bubbles:true}));if(!visibleRows().length||visibleRows().some(r=>!r.classList.contains(status==='available'?'is-interactive':'is-unavailable')))throw Error('Availability filter failed');}
      filter.value='all';filter.dispatchEvent(new Event('change',{bubbles:true}));if(visibleRows().length!==rows.length)throw Error('Lost roster');
      if(JSON.stringify(State.variables)!==before)throw Error('Filter changed state');
      return {count:rows.length,available:rows.filter(r=>r.classList.contains('is-interactive')).length,unavailable:rows.filter(r=>r.classList.contains('is-unavailable')).length,secretNameNotDisplayed:visible.slice(8).every(p=>!rows.find(r=>r.dataset.npcId===p.id).textContent.includes(p.firstName+' '+p.lastName))};
    })()`);assert(people.secretNameNotDisplayed);await sleep(100);await snap('people-1440.png');
    const views=[];
    // All visible cards have identical border-box geometry, not merely
    // equal heights within a single row. Every description remains readable.
    const rosterGeometry=`(() => {const m=document.querySelector('.pilot-roster-modal'),g=m.querySelector('.pilot-roster-grid'),rows=[...g.querySelectorAll('.person-card:not([hidden])')];const h=rows.map(r=>r.getBoundingClientRect().height),w=rows.map(r=>r.getBoundingClientRect().width);return {count:rows.length,heightSpread:Math.max(...h)-Math.min(...h),widthSpread:Math.max(...w)-Math.min(...w),clipped:rows.filter(r=>r.scrollHeight>r.clientHeight+1||r.scrollWidth>r.clientWidth+1).length,cardHeight:h[0],cardWidth:w[0]};})()`;
    const assertRoster=v=>assert(v.count>0&&v.heightSpread<1&&v.widthSpread<1&&v.clipped===0,JSON.stringify(v));
    for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(100);
      const v=await game(`(() => {const m=document.querySelector('.pilot-roster-modal'),c=m.querySelector('.soupir-modal-content'),g=m.querySelector('.pilot-roster-grid');return {width:innerWidth,overflow:c.scrollWidth-c.clientWidth,grid:g.scrollWidth-g.clientWidth,vertical:g.scrollHeight-g.clientHeight,broken:[...m.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length};})()`);assert(v.overflow<=2&&v.grid<=2&&v.broken===0,JSON.stringify(v));const equal=await game(rosterGeometry);assertRoster(equal);views.push({screen:'people',...v,...equal});if(width===390)await snap('people-390.png');
    }
    const talk=await game(`(() => {const m=document.querySelector('.pilot-roster-modal');const row=m.querySelector('.person-card.is-interactive');const id=row.dataset.npcId;setup.GameModal._transitionUntil=0;row.click();return {opened:!!document.querySelector('.conversation-modal'),id,active:setup.PlayerState.get('activeConversationId',null)};})()`);assert(talk.opened&&talk.id===talk.active);
    await game(`setup.GameModal.close({force:true,silent:false});setup.GameModal.openTasks();setup.GameModal._transitionUntil=0;`);
    for(const [width,height] of [[390,844],[768,1024],[1280,720],[1440,900]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(100);
      const v=await game(`(() => {const m=document.querySelector('.pilot-journal-modal'),c=m.querySelector('.soupir-modal-content'),list=m.querySelector('.pilot-mission-scroll'),h=m.getBoundingClientRect().height,buttons=[...m.querySelectorAll('.pilot-mission-tabs button')];let max=0,cardSize=null;for(const b of buttons){b.click();if(m.getBoundingClientRect().height!==h)throw Error('Window resized');max=Math.max(max,list.scrollWidth-list.clientWidth);for(const card of list.querySelectorAll('.task-card')){const r=card.getBoundingClientRect();if(!cardSize)cardSize=[r.width,r.height];if(Math.abs(r.width-cardSize[0])>.1||Math.abs(r.height-cardSize[1])>.1)throw Error('Card geometry changed across states');for(const region of card.querySelectorAll('.pilot-mission-copy, dl'))if(region.scrollWidth-region.clientWidth>2)throw Error('Card horizontal overflow');}}buttons[0].click();const y=buttons[0].getBoundingClientRect().top;list.scrollTop=list.scrollHeight;return {width:innerWidth,overflow:c.scrollWidth-c.clientWidth,listOverflow:max,scroll:list.scrollTop,tabsStable:Math.abs(buttons[0].getBoundingClientRect().top-y)<1,cardSize,broken:[...m.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).length};})()`);assert(v.overflow<=2&&v.listOverflow<=2&&v.tabsStable&&v.broken===0&&v.scroll>0,JSON.stringify(v));views.push({screen:'missions',...v});if(width===390)await snap('journal-missions-390.png');
    }
    const tabGeometry=[];
    for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844]]){
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await sleep(80);
      for(const [lang,label] of Object.entries({en:'English',fr:'Français',es:'Español',hu:'Magyar'})){
        const v=await game(`(() => {
          settings.soupirLanguage=${JSON.stringify(label)};
          setup.GameModal.openChronicle('all');setup.GameModal._transitionUntil=0;
          const entries=JSON.stringify(setup.Chronicle.entries()),tasks=JSON.stringify(setup.WorldState.tasks()),minute=setup.WorldState.absoluteMinute();
          const measure=()=>{const m=document.querySelector('.pilot-journal-modal'),c=m.querySelector('.soupir-modal-content'),t=m.querySelector('.chronicle-tabs');return {window:[m.offsetWidth,m.offsetHeight,m.getBoundingClientRect().left,m.getBoundingClientRect().top],tabs:[t.getBoundingClientRect().left,t.getBoundingClientRect().width],contentWidth:c.clientWidth,overflow:c.scrollWidth-c.clientWidth};};
          const out=[];for(const index of [0,1,2,3,0,1]){
            document.querySelectorAll('.pilot-journal-modal .chronicle-tab')[index].click();setup.GameModal._transitionUntil=0;
            const m=document.querySelector('.pilot-journal-modal');if(m.querySelectorAll('.chronicle-tab')[index].getAttribute('aria-pressed')!=='true')throw Error('Wrong main tab '+index);
            out.push(measure());
          }
          if(entries!==JSON.stringify(setup.Chronicle.entries())||tasks!==JSON.stringify(setup.WorldState.tasks())||minute!==setup.WorldState.absoluteMinute())throw Error('Main tab mutated state');
          const first=out[0];for(const g of out){if(g.window.some((x,i)=>Math.abs(x-first.window[i])>=1)||g.tabs.some((x,i)=>Math.abs(x-first.tabs[i])>=1)||g.contentWidth!==first.contentWidth||g.overflow>2)throw Error('Journal geometry drift '+JSON.stringify(out));}
          return {language:setup.getLanguage(),geometry:out};
        })()`);assert.equal(v.language,lang);tabGeometry.push({width,height,...v});
      }
    }
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    const emptyGeometry=await game(`(() => {
      settings.soupirLanguage='English';
      const entries=setup.Chronicle.entries;
      try {
        setup.Chronicle.entries=()=>[];
        setup.GameModal.openChronicle('all');setup.GameModal._transitionUntil=0;
        const measure=()=>{const m=document.querySelector('.pilot-journal-modal'),t=m.querySelector('.chronicle-tabs'),c=m.querySelector('.soupir-modal-content');return [m.getBoundingClientRect().left,m.getBoundingClientRect().top,m.offsetWidth,m.offsetHeight,t.getBoundingClientRect().left,t.getBoundingClientRect().width,c.clientWidth];};
        if(!document.querySelector('.pilot-journal-modal .modal-empty'))throw Error('Missing empty Chronicle');
        const before=measure();document.querySelectorAll('.pilot-journal-modal .chronicle-tab')[1].click();setup.GameModal._transitionUntil=0;
        if(!document.querySelector('.pilot-journal-modal .npc-notebook-person'))throw Error('Missing known people');
        const after=measure();if(before.some((x,i)=>Math.abs(x-after[i])>=1))throw Error('Empty journal geometry drift');return {before,after};
      } finally {setup.Chronicle.entries=entries;}
    })()`);
    const admission=await game(`(() => {
      setup.GameModal.close({force:true,silent:true});setup.WorldState.set('infirmaryAssessmentComplete',false);setup.WorldState.set('infirmaryStage','waiting');setup.WorldState.set('infirmaryQueueActive',true);setup.WorldState.set('infirmaryWaitRequired',120);setup.WorldState.set('infirmaryWaitElapsed',0);setup.WorldState.set('infirmaryWaitEvents',0);setup.WorldState.set('infirmarySelectedObservations',[0,1,2]);setup.WorldState.set('infirmarySeenObservations',[]);setup.WorldState.set('infirmaryLastEvent',{type:'arrival'});setup.WorldState.setLocationId(3);Engine.play('BastionInfirmaryArrival');setup.GameModal.close({force:true,silent:true});
      const sidebar=document.createElement('div');setup.GameUI.renderSidebar(sidebar);
      const links=[...document.querySelectorAll('.infirmary-screen .passage-actions a')];const labels=links.map(x=>x.textContent.trim());
      return {stage:setup.WorldState.get('infirmaryStage'),labels,wait:setup.t('ui.game.wait'),map:!!sidebar.querySelector('.sidebar-map-button'),exit:!!document.querySelector('.infirmary-exit-actions'),side:[...sidebar.querySelectorAll('.sidebar-game-links button')].map(x=>x.textContent)};
    })()`);assert.equal(admission.stage,'waiting');assert.equal(admission.labels.length,1);assert.equal(admission.labels[0],admission.wait);assert(!admission.map&&!admission.exit);await sleep(100);await snap('admission-1440.png');
    const queue=await game(`(() => {const start=setup.WorldState.absoluteMinute();let clicks=0;for(let i=0;i<4;i++){const a=[...document.querySelectorAll('.infirmary-screen .passage-actions a')].find(x=>x.textContent.trim()===setup.t('ui.game.wait'));if(!a)throw Error('Wait button missing '+i);a.click();clicks++;}return {elapsed:setup.WorldState.absoluteMinute()-start,queue:setup.WorldState.get('infirmaryWaitElapsed'),clicks,stage:setup.WorldState.get('infirmaryStage'),passage:State.passage,continue:!![...document.querySelectorAll('.infirmary-screen .passage-actions a')].find(x=>x.textContent.trim()===setup.t('infirmary.action.enterExamination'))};})()`);assert.equal(queue.elapsed,120);assert.equal(queue.queue,120);assert.equal(queue.stage,'called');assert(queue.continue);assert.equal(queue.passage,'BastionInfirmaryArrival');
    const after=await game(`(() => {setup.WorldState.set('infirmaryAssessmentComplete',true);setup.WorldState.set('infirmaryStage','finished');const house=setup.Housing.ensure();house.assigned=true;house.type='shared';house.locationId=10;setup.WorldState.setHousingStatus('shared');Engine.play('BastionInfirmaryArrival');setup.GameModal.close({force:true,silent:true});const a=document.querySelector('.infirmary-exit-actions a');const exit=!!a;a?.click();return {exit,passage:State.passage,map:!!document.querySelector('.bastion-map-hotspot')};})()`);assert(after.exit&&after.passage==='BastionFirstEntry'&&after.map);
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(outDir,'result.json'),JSON.stringify({init,results,people,views,tabGeometry,emptyGeometry,talk,admission,queue,after,errors},null,2)+'\n');
    console.log('PASS Chromium: equal mission cards, anchored metadata, scrollable narratives, three mission states, retained notes, identical journal geometry, equal roster cards, four languages, search/availability, conversation and admission');
} finally {try{socket?.close()}catch{}browser.kill('SIGTERM');await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(1200)]);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})}catch{}}
