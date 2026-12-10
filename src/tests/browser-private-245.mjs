#!/usr/bin/env node
/* A narrow REAL DOM test of an adult's private plea in compiled SugarCube,
 * injected into about:blank because enterprise Chromium blocks localhost.
 * This is NOT an HTTP-origin persistence or 45-day survival test. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const html=process.argv[2] || path.resolve('build/SoupirTheBastion.html');
const userDir=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-private-245-'));
const browser=spawn('/usr/bin/chromium',['--headless=new','--no-sandbox','--disable-dev-shm-usage',
  '--disable-gpu',`--user-data-dir=${userDir}`,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let socket;
try {
  const portFile=path.join(userDir,'DevToolsActivePort');
  for(let i=0;i<150&&!fs.existsSync(portFile);i++) await sleep(100);
  if(!fs.existsSync(portFile))throw Error('Chrome CDP port missing');
  const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
  let target;
  for(let i=0;i<80;i++){
    try{ const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target=list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl); if(target)break;
    }catch{} await sleep(100);
  }
  if(!target)throw Error('Chrome target missing');
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let serial=0;const pending=new Map();
  socket.addEventListener('message',e=>{const msg=JSON.parse(e.data);if(msg.id&&pending.has(msg.id)){
    const cb=pending.get(msg.id);pending.delete(msg.id);msg.error?cb.reject(Error(msg.error.message)):cb.resolve(msg.result||{});
  }});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  await call('Page.enable'); await call('Runtime.enable');
  const fake=`(() => { for (const name of ['localStorage','sessionStorage']) {
    const data={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>data[k]??null,
    setItem:(k,v)=>{data[k]=String(v)},removeItem:k=>delete data[k],clear:()=>Object.keys(data).forEach(k=>delete data[k])}});
  } })()`;
  await call('Runtime.evaluate',{expression:fake});
  const tiny='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
  const source=fs.readFileSync(html,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,ref=>ref.endsWith('.ogg')?'data:audio/ogg;base64,':tiny);
  const frame=await call('Page.getFrameTree');
  await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html:source});
  for(let i=0;i<100;i++){
    const state=await call('Runtime.evaluate',{expression:"document.readyState==='complete' && typeof SugarCube !== 'undefined'",returnByValue:true});
    if(state.result?.value)break;await sleep(100);
  }
  const js=async text=>{
    const result=await call('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(text)})`,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result?.value;
  };
  const state=await js(`(() => {
    setup.WorldState.setClock(12,11,0);setup.WorldState.setLocationId(10);
    State.variables.bastionMapSeen=true;
    const pp=setup.NPC.ensurePopulation().filter(x=>setup.NPCLife.adult(x));
    const [a,b]=pp; if(!a||!b)return {error:'no people'};
    for(const p of [a,b]){p.state=p.state||{};p.state.currentLocation=10;}
    const ev=setup.EventLedger.emit({id:'browser245:pressure',source:'npcAutonomy',type:'wagePressure',
      family:'residentRelations',actorIds:[a.id,b.id],knownTo:[],locationId:10,
      truth:{actorId:a.id,targetId:b.id}});
    setup.PowerLevers.state().pending.push({id:ev.id,holderId:a.id,victimId:b.id,
      kind:'wagePressure',leverage:'professional',day:12,resolved:false});
    window._private245={actor:a.id,target:b.id,event:ev.id};
    const origAdd=setup.GameModal.addConversationAction;
    setup.GameModal.addConversationAction=function(actions,person,result,onClose,definition){
      if(definition.actionId==='leave')window._conv245=result;
      return origAdd(actions,person,result,onClose,definition);
    };
    setup.NPC.beginConversation(b);
    setup.GameModal.openConversation(b.id,{text:'Ordinary discussion'},true);
    const modal=document.querySelector('.soupir-modal');
    return {registered:!!setup.NPCPrivate,hasSource:setup.NPCPrivate.info(b).length,
      visible:!!modal,buttons:[...document.querySelectorAll('.conversation-actions button')].map(x=>x.textContent)};
  })()`);
  if(state.error||!state.registered||!state.hasSource||!state.visible) throw Error(`Initial conversation invalid ${JSON.stringify(state)}`);
  // The shared modal intentionally ignores early clicks during the opening
  // save/compression. This test waits for that real transition instead of
  // manufacturing the old smoke test's swallowed click.
  await sleep(1250);
  const leave=await js(`(() => {
    const old=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>0;
    const b=setup.NPCState.personById(window._private245.target);
    const before={map:setup.WorldState.hasSeenMap(),day:setup.WorldState.currentDay(),
      selected:setup.NPCPrivate.select(b,'leave')?.eventId,
      options:setup.NPCPrivate.info(b).length, offered:setup.NPCPrivate.offered(b,window._private245.event),
      session:setup.NPC.currentConversationSession(b).serial,
      previousResult: {keys:Object.keys(window._conv245||{}),leave:window._conv245?._leaveIntercepted},
      providers:setup.ConversationProviders.list().map(p=>p.id)};
    const oldBefore=setup.ConversationProviders.beforeLeave;
    setup.ConversationProviders.beforeLeave=(person,ctx)=>{window._calledBefore245=true;
      window._beforeMeta245={keys:Object.keys(ctx.conversationResult||{}),
        leave:!!ctx.conversationResult?._leaveIntercepted};
      const res=oldBefore(person,ctx);
      window._resultBefore245={hasResult:!!res,text:res?.text,phase:res?._npcPrivate245?.phase};
      return res;
    };
    try{document.querySelector('.conversation-actions .is-leave')?.click();}finally{
      setup.RNG.unitFrom=old;setup.ConversationProviders.beforeLeave=oldBefore;
    }
    return {before,called:window._calledBefore245,context:window._beforeMeta245,interception:window._resultBefore245,visible:document.querySelector('.conversation-opening')?.textContent,
      buttons:[...document.querySelectorAll('.conversation-actions button')].map(x=>x.textContent),
      knows:setup.EventLedger.knows(window._private245.event,'player'),
      offered:setup.NPCPrivate.offered(b,window._private245.event)};
  })()`);
  if(!leave.offered||leave.knows||!leave.buttons.some(x=>/Listen|Écouter/i.test(x))) throw Error(`Exit plea failed ${JSON.stringify(leave)}`);
  await sleep(1250);
  const listened=await js(`(() => {
    const btn=[...document.querySelectorAll('.conversation-actions button')].find(x=>/Listen|Écouter/i.test(x.textContent));
    btn?.click();
    return {knows:setup.EventLedger.knows(window._private245.event,'player'),
      line:document.querySelector('.conversation-opening')?.textContent,
      buttons:[...document.querySelectorAll('.conversation-actions button')].map(x=>x.textContent)};
  })()`);
  if(!listened.knows||!listened.buttons.some(x=>/Ask who|de qui/i.test(x)))throw Error(`Account rendering failed ${JSON.stringify(listened)}`);
  await sleep(1250);
  const name=await js(`(() => {
    const btn=[...document.querySelectorAll('.conversation-actions button')].find(x=>/Ask who|de qui/i.test(x.textContent));btn?.click();
    const caseFile=setup.NarrativeOpportunities.caseFor(window._private245.event);
    return {caseFile:!!caseFile,level:caseFile?.level,corroborated:caseFile?.victimCorroborated,
      isRumour:!!setup.Rumours.knowledge('social:'+window._private245.event)};
  })()`);
  if(!name.caseFile||name.level<2||!name.corroborated||name.isRumour)throw Error(`Named testimony failed ${JSON.stringify(name)}`);
  console.log('Browser private 245: PASS - exit interception, staged testimony, named Council case, no false rumour');
} catch(e) {console.error('Browser private 245: FAIL - '+(e.stack||e));process.exitCode=1;
} finally {if(socket)socket.close();browser.kill('SIGKILL');await sleep(120);fs.rmSync(userDir,{recursive:true,force:true});}
