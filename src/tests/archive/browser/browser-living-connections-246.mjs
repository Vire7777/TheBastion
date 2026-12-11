#!/usr/bin/env node
/* Focused real-DOM smoke with synthetic district passage context: completed story opening -> displayed conversation option for the next
 * participant -> existing authored second stage. The HTML is injected into
 * about:blank because this runner does NOT validate HTTP saves. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {baseVariables} from '../../runtime-fixture.mjs';
const html=process.argv[2]||path.resolve('build/SoupirTheBastion.html');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-living-246-'));
const browser=spawn(process.env.CHROMIUM_BIN||'/usr/bin/chromium',[
 '--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu',
 `--user-data-dir=${profile}`,'--remote-debugging-port=0','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let socket;
try {
 const portFile=path.join(profile,'DevToolsActivePort');
 for(let i=0;i<180&&!fs.existsSync(portFile);i++)await sleep(100);
 if(!fs.existsSync(portFile))throw Error('No Chromium debugger');
 const port=fs.readFileSync(portFile,'utf8').split('\n')[0];
 let page;
 for(let i=0;i<60;i++){
  try{ const list=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
   page=list.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);if(page)break;}catch{}
  await sleep(100);
 }
 if(!page)throw Error('No Chromium page');
 socket=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true});});
 let seq=0;const pending=new Map();
 socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(!m.id||!pending.has(m.id))return;
  const cb=pending.get(m.id);pending.delete(m.id);m.error?cb.reject(Error(m.error.message)):cb.resolve(m.result||{});
 });
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 await call('Runtime.enable');await call('Page.enable');
 await call('Runtime.evaluate',{expression:`(() => {for(const name of ['localStorage','sessionStorage']){const data={};Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>data[k]??null,setItem:(k,v)=>{data[k]=String(v)},removeItem:k=>delete data[k],clear:()=>Object.keys(data).forEach(k=>delete data[k])}})}})()`});
 const tiny='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
 const source=fs.readFileSync(html,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,ref=>ref.endsWith('.ogg')?'data:audio/ogg;base64,':tiny);
 const frame=await call('Page.getFrameTree');await call('Page.setDocumentContent',{frameId:frame.frameTree.frame.id,html:source});
 for(let i=0;i<130;i++){
  const r=await call('Runtime.evaluate',{expression:"document.readyState==='complete' && typeof SugarCube!=='undefined'",returnByValue:true});
  if(r.result?.value)break;await sleep(100);
 }
 const evalJs=async code=>{const r=await call('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result?.value;};
 const setup=await evalJs(`(() => {
  Object.assign(State.variables, (${baseVariables.toString()})(setup, {day:20,hour:12,money:100,infirmaryStage:'finished'}));
  State.create('BastionCentralSquare'); Engine.show();
  setup.WorldState.setClock(20,12,0); setup.WorldState.setLocationId(4);
  State.variables.infirmaryStage='finished';State.variables.bastionMapSeen=true;
  const persons=setup.NPC.ensurePopulation().filter(p=>setup.LivingStories.adult(p)).slice(0,2);
  if(persons.length!==2)return {error:'not enough adult NPCs'};
  const liveContext=setup.LivingConnections.context;
  setup.LivingConnections.context=()=>({...liveContext(),passage:'BastionCentralSquare'});
  const [a,b]=persons;
  for(const p of persons){p.state.currentLocation=4;p.state.currentVenue=null;p.state.investigationMissing=false;delete p.state.storyUnavailableUntilDay;}
  window._live246={a:a.id,b:b.id};
  const L=setup.LivingStories,t=L.start({storyId:'borrowed_coat',cast:{a:a.id,b:b.id}});
  t.stage='owner'; t.readyMinute=L.now()-60;
  t.history=[{stage:'opening',choice:'accept',minute:L.now()-1440,
    awareRoles:['a'],reactions:{a:1},resultKey:L.STORIES.borrowed_coat.stages.opening.choices[0].resultKey}];
  return {story:t.storyId,stage:t.stage,day:setup.WorldState.currentDay(),location:setup.WorldState.locationId()};
 })()`);
 if(setup.error)throw Error(JSON.stringify(setup));
 const initial=await evalJs(`(() => {const b=setup.NPCState.personById(window._live246.b);
  const available=setup.LivingConnections.topicsFor(b).map(x=>({id:x.thread.storyId,next:x.next}));
  setup.NPC.beginConversation(b);
  setup.GameModal.openConversation(b.id,{text:'Dialogue ordinaire'},true);
  return {available,debug:{passage:State.passage,loc:setup.WorldState.locationId(),thread:setup.LivingStories.thread('borrowed_coat')?.stage,bLocation:b.state.currentLocation,bVenue:b.state.currentVenue,now:setup.LivingStories.now(),ready:setup.LivingStories.thread('borrowed_coat')?.readyMinute, eligible:setup.LivingStories.eligible(setup.LivingStories.STORIES.borrowed_coat,setup.LivingConnections.context()),listed:setup.LivingConnections.threadsFor(b).length},visible:!!document.querySelector('.conversation-modal'),
   buttons:[...document.querySelectorAll('.conversation-actions button')].map(x=>x.textContent)};
 })()`);
 if(!initial.available.some(x=>x.id==='borrowed_coat'&&x.next) || !initial.buttons.some(x=>/Continue this matter|Reprendre cette affaire/i.test(x)))
  throw Error('No targeted living-story conversation option '+JSON.stringify(initial));
 console.log('PASS browser v246: targeted conversation continuation option is rendered (synthetic district context).');
} catch(e){console.error('FAIL browser v246: '+(e.stack||e));process.exitCode=1;}
finally{if(socket)socket.close();browser.kill('SIGKILL');await sleep(150);fs.rmSync(profile,{recursive:true,force:true});}
