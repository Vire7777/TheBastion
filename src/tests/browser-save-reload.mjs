#!/usr/bin/env node
/* Genuine persistent-origin integration test for SugarCube 2.30.
 * Requires a browser that permits http://127.0.0.1 and real Web Storage.
 * Fails closed if policy blocks navigation; DOES NOT mock storage or inject HTML.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readGameVersion} from '../build/javascript-tools.mjs';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const PROJECT=path.dirname(SRC);
const args=process.argv.slice(2);
const opt={html:path.join(PROJECT,'build','SoupirTheBastion.html'),browser:process.env.CHROMIUM_BIN||'',version:readGameVersion(),timeout:30000,report:''};
for(let i=0;i<args.length;i+=2){
 const name=args[i], val=args[i+1];
 if(!val || !['--html','--browser','--expect-version','--timeout','--report'].includes(name)){console.error('Usage: node tests/browser-save-reload.mjs [--html path] [--browser chrome-path] [--expect-version x.y.z] [--timeout ms] [--report file.json]');process.exit(2);}
 if(name==='--html') opt.html=path.resolve(val);
 if(name==='--browser') opt.browser=path.resolve(val);
 if(name==='--expect-version') opt.version=val;
 if(name==='--timeout') opt.timeout=Math.max(5000,Number(val)||30000);
 if(name==='--report') opt.report=path.resolve(val);
}
const candidates=[opt.browser,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome',
 process.env.PROGRAMFILES&&path.join(process.env.PROGRAMFILES,'Google','Chrome','Application','chrome.exe'),
 process.env['PROGRAMFILES(X86)']&&path.join(process.env['PROGRAMFILES(X86)'],'Google','Chrome','Application','chrome.exe'),
 process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Google','Chrome','Application','chrome.exe'),
 process.env.PROGRAMFILES&&path.join(process.env.PROGRAMFILES,'Microsoft','Edge','Application','msedge.exe')].filter(Boolean);
opt.browser=candidates.find(f=>fs.existsSync(f))||'';
if(!opt.browser||!fs.existsSync(opt.html)){console.error('FAIL: Chrome/Edge/Chromium or compiled HTML unavailable. Build the story and pass --browser and --html.');process.exit(2);}
const root=path.dirname(opt.html);
const server=http.createServer((request,response)=>{
 let filename;
 try{const url=new URL(request.url||'/', 'http://127.0.0.1');filename=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/'+path.basename(opt.html):url.pathname));}
 catch{response.writeHead(400).end();return;}
 if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)||!fs.statSync(filename).isFile()){response.writeHead(404).end();return;}
 const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.ogg':'audio/ogg','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'}[path.extname(filename)]||'application/octet-stream';
 response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});fs.createReadStream(filename).pipe(response);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=opt.timeout){const end=Date.now()+ms;while(Date.now()<end){try{const value=await fn();if(value)return value;}catch{}await sleep(100);}return null;}
let browser=null,socket=null,profile=null,errors=[];
const report={gameVersion:opt.version,protocol:'real-http-127.0.0.1',webStorage:'native-browser',
    startedAt:new Date().toISOString(),result:'not-validated',checks:[]};
function verified(id,description){
    report.checks.push({id,status:'passed',description});
    console.log('PASS: '+description);
}
async function stopBrowser(){
    if(socket){try{socket.close();}catch{} socket=null;}
    if(!browser)return;
    const child=browser;
    if(child.exitCode===null && child.signalCode===null){
        const stopped=new Promise(resolve=>child.once('exit',resolve));
        try{child.kill('SIGTERM');}catch{}
        await Promise.race([stopped,sleep(2500)]);
        if(child.exitCode===null && child.signalCode===null){
            try{child.kill('SIGKILL');}catch{}
            await Promise.race([stopped,sleep(2500)]);
        }
    }
    browser=null;
}
async function close(){
    await stopBrowser();
    if(server.listening)await new Promise(resolve=>server.close(resolve));
    if(profile){
        // Chromium writes profile files AFTER its window disappears. The previous
        // runner attempted deletion before the child exited and could mask the
        // true reason for a failed F5 test with ENOTEMPTY.
        try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:12,retryDelay:250});}
        catch(error){console.warn('WARN: temporary Chrome profile could not be deleted: '+error.message);}
    }
}
try{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',err=>err?reject(err):resolve()));
 const address=`http://127.0.0.1:${server.address().port}/${encodeURIComponent(path.basename(opt.html))}`;
 profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-persistent-origin-'));
 browser=spawn(opt.browser,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run',
  `--user-data-dir=${profile}`,'--remote-debugging-port=0','--window-size=1280,900',address],{stdio:'ignore'});
 const portfile=path.join(profile,'DevToolsActivePort');
 // Chrome may still be writing the file (EBUSY on Windows): retry on the next poll.
 const portInfo=await until(()=>{try{return fs.existsSync(portfile)?fs.readFileSync(portfile,'utf8').trim():null;}catch{return null;}});
 if(!portInfo)throw Error('Chromium did not start its DevTools endpoint');
 const [debugPort]=portInfo.split(/\r?\n/);
 const target=await until(async()=>{const response=await fetch(`http://127.0.0.1:${debugPort}/json/list`);const pages=await response.json();return pages.find(page=>page.type==='page'&&page.webSocketDebuggerUrl);});
 if(!target)throw Error('No Chromium page target');
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 let serial=0;const pending=new Map();
 const onMessage=e=>{
  const msg=JSON.parse(e.data);
  if(msg.id&&pending.has(msg.id)){const p=pending.get(msg.id);pending.delete(msg.id);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result||{});return;}
  if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails?.text||'Runtime exception');
 };
 socket.addEventListener('message',onMessage);
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 await call('Runtime.enable');await call('Page.enable');
 const evalExpr=async code=>{
  const result=await call('Runtime.evaluate',{expression:code,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails)throw Error('Browser JavaScript exception: '+(result.exceptionDetails.text||JSON.stringify(result.exceptionDetails)));
  return result.result?.value;
 };
 const game=async code=>{
  const evalSource=`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`;
  return evalExpr(evalSource);
 };
 const boot=async previousEpoch=>until(async()=>{
  const state=await evalExpr(`(() => ({title:document.title,epoch:performance.timeOrigin,ready:document.readyState,active:typeof SugarCube!=='undefined'&&!!SugarCube.Scripting,passage:typeof SugarCube!=='undefined'&&SugarCube.State?SugarCube.State.passage:''}))()`);
  return state&&state.ready==='complete'&&state.active&&state.passage&&(!previousEpoch||state.epoch!==previousEpoch)?state:null;
 });
 let loaded=await boot();
 if(!loaded){
  const diagnosis=await evalExpr(`({url:location.href,title:document.title,message:document.body?.innerText?.slice(0,350)})`);
  throw Error('PERSISTENT_ORIGIN_UNAVAILABLE: Chromium could not load real HTTP origin. '+JSON.stringify(diagnosis));
 }
 verified('http-boot','real HTTP game loaded with native Web Storage (no mocks)');
 const version=await game('setup.GAME_VERSION');
 if(String(version)!==opt.version)throw Error(`Expected game version ${opt.version}; found ${version}`);
 // N1 (counter-audit 0.1.209): real browser preferences and age consent
 // share the original story slug, which is NOT a retired save namespace.
 const preferences=await game(`(async () => {
  /* A split build loads the French pack first; wait for the switch. */
  await setup.setLanguage('Français');
  localStorage.setItem(setup.AgeGate.STORAGE_KEY,'confirmed');
  const before={settings:localStorage.getItem('soupir-the-bastion.settings'),
   consent:localStorage.getItem(setup.AgeGate.STORAGE_KEY)};
  setup.SaveSystem.removeIncompatibleBrowserSaves();
  return {before,after:{settings:localStorage.getItem('soupir-the-bastion.settings'),
   consent:localStorage.getItem(setup.AgeGate.STORAGE_KEY)},language:setup.getLanguage()};
 })()`);
 if(!preferences.before.settings || preferences.before.consent!=='confirmed'
   || preferences.before.settings!==preferences.after.settings
   || preferences.after.consent!=='confirmed' || preferences.language!=='fr')
  throw Error('N1 cleanup removed current language or adult declaration: '+JSON.stringify(preferences));
 verified('preferences-cleanup','real story settings and 18+ declaration survive obsolete-save cleanup');
 const scene=await game(`(() => {
  if(State.passage==='Intro'){document.querySelector('.intro-age-confirm')?.click();}
  setup.WorldState.setMapSeen(true);
  setup.WorldState.set('infirmaryAssessmentComplete',true);
  setup.WorldState.set('infirmaryStage','finished');
  const housing=setup.Housing.ensure(); housing.status='shared';
  setup.WorldState.setHousingStatus('shared');
  setup.Economy.setSupply('foodRations',4);
  setup.Economy.setSupply('waterFlasks',3);
  setup.WorldState.setLocationId(4);
  Engine.play('BastionCentralSquare');
  return {passage:State.passage,food:setup.Economy.supply('foodRations'),water:setup.Economy.supply('waterFlasks')};
 })()`);
 if(scene.passage!=='BastionCentralSquare'||scene.food!==4)throw Error('Setup failed: '+JSON.stringify(scene));
 const clicked=await game(`(async () => {
  setup.GameModal.openInventory();
  /* Opening a window blocks clicks for a short moment (anti double-click). */
  const guard=Math.max(0,(setup.GameModal._transitionUntil||0)-Date.now());
  if(guard)await new Promise(resolve=>setTimeout(resolve,guard+60));
  const modal=document.querySelector('.inventory-modal');
  /* Since the item-card inventory: select the ration, then use its primary action. */
  const foodLabel=setup.t('inventory.food');
  const row=[...(modal?.querySelectorAll('.inventory-item-row')||[])].find(item=>item.textContent.includes(foodLabel));
  row?.querySelector('.pilot-item-select')?.click();
  const guard2=Math.max(0,(setup.GameModal._transitionUntil||0)-Date.now());
  if(guard2)await new Promise(resolve=>setTimeout(resolve,guard2+60));
  const button=document.querySelector('.inventory-modal .pilot-primary-action button');
  if(!button||button.disabled)return {error:'missing enabled ration button'};
  const before={food:setup.Economy.supply('foodRations'),day:setup.WorldState.currentDay(),hour:setup.WorldState.currentHour(),minute:setup.WorldState.currentMinute()};
  button.click();
  const after={food:setup.Economy.supply('foodRations'),day:setup.WorldState.currentDay(),hour:setup.WorldState.currentHour(),minute:setup.WorldState.currentMinute()};
  const sessions=Object.keys(sessionStorage).filter(key=>key.endsWith('.state'))
   .map(key=>({key,bytes:String(sessionStorage.getItem(key)||'').length}));
  return {before,after,sessions,passage:State.passage,modalOpen:!!document.querySelector('.inventory-modal')
   /* The game now answers a consumption with its action-result window. */
   ||[...document.querySelectorAll('.soupir-modal')].some(m=>/action-result/.test(m.className))};
 })()`);
 if(clicked.error||clicked.after.food!==clicked.before.food-1||clicked.passage!=='BastionCentralSquare'||!clicked.modalOpen)throw Error('Real inventory action failed: '+JSON.stringify(clicked));
 // Browser report 0.1.207 showed soupir-the-bastion.state. This is the
 // SugarCube STORY namespace, not Config.saves.id (manual saves use save-v3).
 // The earlier test had a false-negative check for save-v3 inside the key.
 const activeSession=clicked.sessions.find(item=>item.key==='soupir-the-bastion.state');
 if(!activeSession||activeSession.bytes<20)throw Error('No nonempty SugarCube 2.30 session state after inventory click: '+JSON.stringify(clicked.sessions));
 verified('session-state-key','native sessionStorage contains nonempty soupir-the-bastion.state (story namespace)');
 verified('inventory-click','real inventory button consumes food and commits SugarCube session state');
 loaded=await boot();
 await call('Page.reload',{ignoreCache:true});
 const reloaded=await boot(loaded.epoch);
 if(!reloaded)throw Error('Page reload did not complete (F5 equivalent)');
 const afterF5=await game(`({food:setup.Economy.supply('foodRations'),passage:State.passage,day:setup.WorldState.currentDay(),hour:setup.WorldState.currentHour(),minute:setup.WorldState.currentMinute()})`);
 if(afterF5.food!==clicked.after.food||afterF5.passage!==clicked.passage||afterF5.day!==clicked.after.day||afterF5.hour!==clicked.after.hour||afterF5.minute!==clicked.after.minute)throw Error('F5 lost inventory/clock state: '+JSON.stringify({clicked,afterF5}));
 verified('f5-inventory','real F5 restores food, clock and passage from sessionStorage');
 const afterPreferences=await game(`({language:setup.getLanguage(),
  savedSettings:localStorage.getItem('soupir-the-bastion.settings'),
  consent:localStorage.getItem(setup.AgeGate.STORAGE_KEY)})`);
 if(afterPreferences.language!=='fr' || !afterPreferences.savedSettings
    || afterPreferences.consent!=='confirmed')
  throw Error('N1 preferences or age confirmation lost after real F5: '+JSON.stringify(afterPreferences));
 verified('f5-preferences','real F5 keeps user language, settings and 18+ declaration');

 const marker='browser-save-201-'+Date.now();
 const saved=await game(`(async () => {
  setup.GameModal.open('Persistence regression',container=>{
   const button=document.createElement('button');button.id='qa-save-marker';button.textContent='Set test state';
   button.onclick=()=>setup.WorldState.set('qaBrowserSaveMarker',${JSON.stringify(marker)});
   container.appendChild(button);
  });
  const guard=Math.max(0,(setup.GameModal._transitionUntil||0)-Date.now());
  if(guard)await new Promise(resolve=>setTimeout(resolve,guard+60));
  document.querySelector('#qa-save-marker').click();
  const wasOpen=!!document.querySelector('.soupir-modal[role="dialog"]');
  const slotSaved=Save.slots.save(0,'Browser persistence test');
  const storeKey='soupir-the-bastion.saves';
  return {wasOpen,slotSaved,hasSlot:Save.slots.has(0),slotId:Save.slots.get(0)?.id,
    configuredId:Config.saves.id,marker:setup.WorldState.get('qaBrowserSaveMarker',''),
    storageKeys:Object.keys(localStorage),saveStoreBytes:String(localStorage.getItem(storeKey)||'').length};
 })()`);
 if(!saved.wasOpen||!saved.slotSaved||!saved.hasSlot||saved.marker!==marker
    ||saved.slotId!==saved.configuredId||saved.saveStoreBytes<20)
  throw Error('Manual save missing from the real SugarCube localStorage store: '+JSON.stringify(saved));
 verified('manual-save','save slot written during an open modal');
 // v218: the raw localStorage write must finish BEFORE IndexedDB copies it.
 // Native Chromium/WebView origins may disable IndexedDB; do not counterfeit
 // a successful durability result when no second store is available.
 const durableCheck=await game(`(async()=>{
  const slot=Save.slots.get(0);
  const available=typeof indexedDB!=='undefined' && !!indexedDB;
  if(!available)return {available:false,revision:slot?.bastionSchemaRevision};
  const committed=await setup.SaveSystem.Durable.captureNow();
  const backup=await setup.SaveSystem.Durable.latest();
  return {available:true,committed,revision:slot?.bastionSchemaRevision,
   matches:!!backup && backup.raw===localStorage.getItem('soupir-the-bastion.saves'),
   bytes:backup?.length||0};
 })()`);
 if(durableCheck.revision!==2)throw Error('E12 current slot lacks v3 schema revision 2: '+JSON.stringify(durableCheck));
 if(!await game('Number.isSafeInteger(Save.slots.get(0)?.bastionWriteSequence)'))throw Error('v220 save lacks durable per-slot sequence');
 verified('save-write-sequence','manual save has monotonic metadata for comparing cold-restart backups');
 verified('schema-revision','real SugarCube v3 slot carries current additive schema revision');
 if(durableCheck.available){
  if(!durableCheck.committed||!durableCheck.matches||durableCheck.bytes<20)
   throw Error('IndexedDB does not contain the completed native manual save: '+JSON.stringify(durableCheck));
  verified('indexeddb-backup','IndexedDB transaction contains exact post-write SugarCube localStorage bytes');
 } else {
  report.checks.push({id:'indexeddb-backup',status:'skipped',description:'native IndexedDB unavailable on this origin'});
 }
 await call('Page.reload',{ignoreCache:true});
 const manualReload=await boot(reloaded.epoch);
 if(!manualReload)throw Error('Second reload did not complete');
 const loadedSlot=await game(`(() => {
  if(!Save.slots.has(0))return {error:'saved slot disappeared after F5',
   localKeys:Object.keys(localStorage),saveStoreBytes:String(localStorage.getItem('soupir-the-bastion.saves')||'').length,
   currentSaveId:Config.saves.id};
  setup.WorldState.set('qaBrowserSaveMarker','unsaved-new-value');
  const didLoad=Save.slots.load(0);
  return {didLoad,marker:setup.WorldState.get('qaBrowserSaveMarker',''),passage:State.passage};
 })()`);
 if(loadedSlot.marker!==marker||loadedSlot.passage!=='BastionCentralSquare')throw Error('Manual save could not be loaded after F5: '+JSON.stringify(loadedSlot));
 verified('f5-slot-load','manual save is loaded after a real F5');
 // E9: a manual save taken before a contextual opportunity must replay
 // the same weighted event selection after a genuine browser reload.
 // No volatile seed may affect this selection in v0.1.213.
 const eventSelectionBefore=await game(`(() => {
  const saved=Save.slots.save(1,'E9 event selection checkpoint');
  const definitions=[{id:'e9-http-a',family:'e9-http-a',weight:1},
   {id:'e9-http-b',family:'e9-http-b',weight:2},
   {id:'e9-http-c',family:'e9-http-c',weight:3}];
  setup.RNG._volatileState={seed:'browser-before-reload',counters:{}};
  const order=setup.ContextEvents.weightedOrder(definitions,{source:'travel',locationId:10}).map(d=>d.id);
  return {saved,order,counter:setup.RNG.ensure().counters['context-event-selection'],
   stored:Save.slots.has(1),slotId:Save.slots.get(1)?.id};
 })()`);
 if(!eventSelectionBefore.saved||!eventSelectionBefore.stored
   ||eventSelectionBefore.order?.length!==3
   ||!Number.isInteger(eventSelectionBefore.counter))
  throw Error('E9 could not create a persistent event-selection checkpoint: '+JSON.stringify(eventSelectionBefore));
 const epochBeforeE9=(await boot())?.epoch;
 await call('Page.reload',{ignoreCache:true});
 const e9Boot=await boot(epochBeforeE9);
 if(!e9Boot)throw Error('E9 HTTP reload did not complete');
 const eventSelectionAfter=await game(`(() => {
  if(!Save.slots.has(1))return {error:'E9 event checkpoint missing after F5'};
  const loaded=Save.slots.load(1);
  setup.RNG._volatileState={seed:'browser-after-reload',counters:{'context-event-selection':111}};
  const definitions=[{id:'e9-http-a',family:'e9-http-a',weight:1},
   {id:'e9-http-b',family:'e9-http-b',weight:2},
   {id:'e9-http-c',family:'e9-http-c',weight:3}];
  const order=setup.ContextEvents.weightedOrder(definitions,{source:'travel',locationId:10}).map(d=>d.id);
  return {loaded,order,counter:setup.RNG.ensure().counters['context-event-selection']};
 })()`);
 if(!eventSelectionAfter.loaded || JSON.stringify(eventSelectionAfter.order)!==JSON.stringify(eventSelectionBefore.order)
   || eventSelectionAfter.counter!==eventSelectionBefore.counter)
  throw Error('E9 event selection changed after a real F5 or slot reload: '+JSON.stringify({eventSelectionBefore,eventSelectionAfter}));
 verified('f5-context-event-selection','same v3 checkpoint selects identical contextual encounter after real F5 and manual load');
 const setupExpectedPopulation=180;
 const closeAction=await game(`(async () => {
  const people=setup.NPC.ensurePopulation();
  const person=people.find(p=>p && p.playerRelation && typeof p.playerRelation==='object');
  if(!person)return {error:'no persistent NPC relation'};
  const affinity=Number(person.playerRelation.affinity)||0;
  const nextAffinity=affinity>=100?99:affinity+1;
  const appearance=JSON.stringify(setup.NPC.ensureAppearancePreferences(person));
  setup.GameModal.open('Closing regression',c=>{
   const b=document.createElement('button');b.id='qa-close-marker';b.textContent='Click';
   b.onclick=()=>{setup.WorldState.set('qaBrowserSaveMarker','close-committed');person.playerRelation.affinity=nextAffinity;};
   c.append(b);
  });
  const openGuard=Math.max(0,(setup.GameModal._transitionUntil||0)-Date.now());
  if(openGuard)await new Promise(resolve=>setTimeout(resolve,openGuard+60));
  document.querySelector('#qa-close-marker').click();
  await new Promise(resolve=>setTimeout(resolve,Math.max(80,Number(setup.GameModal._transitionUntil||0)-Date.now()+80)));
  document.querySelector('.soupir-modal-close')?.click();
  return {marker:setup.WorldState.get('qaBrowserSaveMarker',''),open:!!document.querySelector('.soupir-modal-backdrop'),
   id:person.id,affinity:person.playerRelation.affinity,people:people.length,appearance,rng:JSON.stringify(State.variables.rngState)};
 })()`);
 if(closeAction.error||closeAction.marker!=='close-committed'||closeAction.open||closeAction.people!==setupExpectedPopulation)
  throw Error('Real modal close or NPC update failed to commit: '+JSON.stringify(closeAction));
 await call('Page.reload',{ignoreCache:true});
 const closedReload=await boot(manualReload.epoch);
 if(!closedReload)throw Error('Third reload did not complete');
 const persistedClose=await game(`(() => {
  const person=setup.NPC.ensurePopulation().find(p=>p.id===${JSON.stringify(closeAction.id)});
  return {marker:setup.WorldState.get('qaBrowserSaveMarker',''),personFound:!!person,
   affinity:person?.playerRelation?.affinity,
   appearance:person?JSON.stringify(setup.NPC.ensureAppearancePreferences(person)):null,
   people:setup.NPC.ensurePopulation().length,rng:JSON.stringify(State.variables.rngState)};
 })()`);
 if(persistedClose.marker!=='close-committed'||!persistedClose.personFound||persistedClose.affinity!==closeAction.affinity
   ||persistedClose.appearance!==closeAction.appearance||persistedClose.people!==closeAction.people||persistedClose.rng!==closeAction.rng)
  throw Error('Real F5 lost modal/NPC/derived appearance/RNG data: '+JSON.stringify({closeAction,persistedClose}));
 verified('f5-npc','real F5 keeps a changed NPC relation, regenerated appearance and RNG counters');

 // Cold browser restart: sessionStorage may legitimately disappear, but the
 // user's manual save in LOCAL storage must remain readable and loadable.
 await stopBrowser();
 try{fs.unlinkSync(portfile);}catch(error){if(error.code!=='ENOENT')throw error;}
 browser=spawn(opt.browser,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run',
  `--user-data-dir=${profile}`,'--remote-debugging-port=0','--window-size=1280,900',address],{stdio:'ignore'});
 const restartedPortInfo=await until(()=>fs.existsSync(portfile)?fs.readFileSync(portfile,'utf8').trim():null);
 if(!restartedPortInfo)throw Error('Chromium could not restart using its existing persisted browser profile');
 const [restartedDebugPort]=restartedPortInfo.split(/\r?\n/);
 const restartedTarget=await until(async()=>{
  const response=await fetch(`http://127.0.0.1:${restartedDebugPort}/json/list`);
  const pages=await response.json();return pages.find(page=>page.type==='page'&&page.webSocketDebuggerUrl);
 });
 if(!restartedTarget)throw Error('No Chromium page after browser restart');
 socket=new WebSocket(restartedTarget.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 socket.addEventListener('message',onMessage);
 await call('Runtime.enable');await call('Page.enable');
 if(!await boot())throw Error('Game did not boot after full Chromium restart');
 const coldRestart=await game(`(() => {
  if(!Save.slots.has(0))return {error:'manual slot absent after Chromium process restart'};
  const presentBeforeLoad=setup.WorldState.get('qaBrowserSaveMarker','');
  const loaded=Save.slots.load(0);
  return {loaded,marker:setup.WorldState.get('qaBrowserSaveMarker',''),passage:State.passage,
   presentBeforeLoad,localKeys:Object.keys(localStorage)};
 })()`);
 if(coldRestart.error||coldRestart.marker!==marker||coldRestart.passage!=='BastionCentralSquare')
  throw Error('Manual slot lost after a full browser process restart: '+JSON.stringify(coldRestart));
 verified('cold-restart-slot','manual save survives a full Chromium restart with the same profile');
 const coldPreferences=await game(`({language:setup.getLanguage(),
  savedSettings:localStorage.getItem('soupir-the-bastion.settings'),
  consent:localStorage.getItem(setup.AgeGate.STORAGE_KEY)})`);
 if(coldPreferences.language!=='fr' || !coldPreferences.savedSettings
    || coldPreferences.consent!=='confirmed')
  throw Error('N1 preferences or age declaration lost after browser restart: '+JSON.stringify(coldPreferences));
 verified('cold-restart-preferences','language, settings and 18+ choice survive a complete Chromium restart');

 // v220: the native SugarCube save dialog exposes deletions as immutable
 // methods. Its delete buttons are intercepted BEFORE the native callback.
 // Run this destructive QA only once all previous save checks have passed.
 const deletionCheck=await game(`(async()=>{
  if(!Save.slots.has(0))return {error:'no slot to delete'};
  UI.buildSaves();
  const clear=document.querySelector('#saves-clear');
  if(!clear)return {error:'SugarCube clear-all button missing'};
  const guard=Math.max(0,(setup.GameModal._transitionUntil||0)-Date.now());
  if(guard)await new Promise(resolve=>setTimeout(resolve,guard+60));
  clear.click();
  /* The game records the deletion in IndexedDB first, then replays the click. */
  for(let i=0;i<40&&Save.slots.has(0);i+=1)await new Promise(resolve=>setTimeout(resolve,50));
  await setup.SaveSystem.Durable._queued;
  return {hasSlot:Save.slots.has(0),marker:setup.SaveSystem.Durable.deletedLocally(),
   store:localStorage.getItem('soupir-the-bastion.saves'),
   restoreCandidate:await setup.SaveSystem.Durable.candidate(),
   backup:await setup.SaveSystem.Durable.latest()};
 })()`);
 if(deletionCheck.error || deletionCheck.hasSlot || !deletionCheck.marker
    || deletionCheck.store!==null || deletionCheck.restoreCandidate!==null || deletionCheck.backup!==null)
   throw Error('v220 deleting all saves would resurrect stale IndexedDB data: '+JSON.stringify(deletionCheck));
 verified('clear-all-no-ghost','native SugarCube clear-all prevents deleted slots reappearing from IndexedDB');

 if(errors.length)throw Error('Browser page exceptions: '+errors.join(' | '));
 report.result='passed';
 console.log('PERSISTENT-ORIGIN SAVE/RELOAD TEST PASSED');
}catch(error){
 report.result='failed';report.error=String(error?.message||error);
 if(report.error.includes('PERSISTENT_ORIGIN_UNAVAILABLE'))report.blockedByBrowserPolicy=true;
 console.error('BROWSER SAVE/RELOAD TEST FAILED\n'+report.error);process.exitCode=1;
}finally{
 await close();
 report.finishedAt=new Date().toISOString();
 if(opt.report){
  try{fs.mkdirSync(path.dirname(opt.report),{recursive:true});fs.writeFileSync(opt.report,JSON.stringify(report,null,2)+'\n');
   console.log('TEST REPORT: '+opt.report);
  }catch(error){console.error('Could not write test report: '+error.message);process.exitCode=1;}
 }
}
