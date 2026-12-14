import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
const root=process.env.SOUPIR_BENCH_ROOT || '/mnt/data/SOUPIR_DEV_v053';
const snapshotRoot=process.env.SOUPIR_BENCH_SNAPSHOTS || '/mnt/data/SOUPIR_DEV_v052/qa/reference';
const benchmarkLabel=process.env.SOUPIR_BENCH_LABEL || 'v053';
const htmlPath=path.join(root,'build/SoupirTheBastion.html');
const assetRoot=path.join(root,'build');
const out=process.env.SOUPIR_BENCH_OUT || '/mnt/data/SOUPIR_DEV_v053/qa/bench-chromium-053.json';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms=30000){const started=Date.now();while(Date.now()-started<ms){const v=await fn();if(v)return v;await sleep(150)}return null}
let browser,socket,dir;
try{
  dir=fs.mkdtempSync(path.join(os.tmpdir(),'soupir-map-bench-'));
  browser=spawn('/usr/bin/chromium',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--window-size=1280,900',`--user-data-dir=${dir}`,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','ignore','pipe']});
  let stderr=''; browser.stderr.on('data',ch=>{if(stderr.length<10000)stderr+=ch.toString()});
  const active=await waitFor(()=>fs.existsSync(path.join(dir,'DevToolsActivePort'))?fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8'):null);
  if(!active)throw new Error('Chromium startup timeout '+stderr.slice(-1000));
  const port=active.trim().split(/\r?\n/)[0];
  const target=await waitFor(async()=>{try{const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();return targets.find(x=>x.type==='page'&&x.webSocketDebuggerUrl)}catch{return null}});
  if(!target)throw new Error('no target');
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
  let seq=0;const waiting=new Map();
  socket.addEventListener('message',event=>{let msg=JSON.parse(event.data);if(waiting.has(msg.id)){const {res,rej}=waiting.get(msg.id);waiting.delete(msg.id);msg.error?rej(new Error(JSON.stringify(msg.error))):res(msg.result||{})}});
  const c=(method,params={})=>new Promise((res,rej)=>{let id=++seq;waiting.set(id,{res,rej});socket.send(JSON.stringify({id,method,params}))});
  await c('Runtime.enable');await c('Page.enable');
  await c('Runtime.evaluate',{expression:`(()=>{for(const name of ['localStorage','sessionStorage']){const data=Object.create(null);Object.defineProperty(window,name,{configurable:true,value:{getItem:k=>Object.hasOwn(data,k)?data[k]:null,setItem:(k,v)=>{data[k]=String(v)},removeItem:k=>{delete data[k]},clear:()=>{for(const k of Object.keys(data))delete data[k]},key:i=>Object.keys(data)[i]||null,get length(){return Object.keys(data).length}}})}})()`});
  const seen=new Map();const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+xjfgAAAAASUVORK5CYII=';
  let html=fs.readFileSync(htmlPath,'utf8').replace(/assets\/[a-zA-Z0-9_/.()-]+\.(?:webp|png|jpg|ogg)/g,asset=>{
    if(seen.has(asset))return seen.get(asset);
    const f=path.join(assetRoot,asset); if(!fs.existsSync(f))return asset;
    const ext=path.extname(asset).slice(1);const type={webp:'image/webp',png:'image/png',jpg:'image/jpeg',ogg:'audio/ogg'}[ext]||'application/octet-stream';
    const substituted=fs.statSync(f).size>170000?ext==='ogg'?'data:audio/ogg;base64,':png:`data:${type};base64,${fs.readFileSync(f).toString('base64')}`;
    seen.set(asset,substituted);return substituted;
  });
  const tree=await c('Page.getFrameTree');
  await c('Page.setDocumentContent',{frameId:tree.frameTree.frame.id,html});
  const evaluate=async code=>{
    const result=await c('Runtime.evaluate',{expression:`SugarCube.Scripting.evalJavaScript(${JSON.stringify(code)})`,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails||result.result?.subtype==='error')throw new Error(JSON.stringify(result.exceptionDetails||result.result).slice(0,2000));
    return result.result?.value;
  };
  const ready=await waitFor(async()=>{try{const r=await c('Runtime.evaluate',{expression:'Boolean(window.SugarCube && SugarCube.setup && SugarCube.State && SugarCube.Engine && SugarCube.setup.World.travel)',returnByValue:true});return r.result?.value}catch{return false}},30000);
  if(!ready){const diag=await c('Runtime.evaluate',{expression:'({status:document.readyState,text:document.body?.innerText?.slice(0,400),sc:typeof SugarCube,setup:typeof setup,State:typeof State,Engine:typeof Engine,travel:typeof setup!=="undefined"?typeof setup.World?.travel:"n/a",title:document.title})',returnByValue:true});console.error('DIAGNOSTIC',JSON.stringify(diag));throw new Error('Game not ready');}
  await sleep(500);
  console.log('READY');
  const rows=[];
  for(const seed of ['survival'])for(const day of [30,90]){
    const fixture=JSON.parse(fs.readFileSync(`${snapshotRoot}/survival-day-${String(day).padStart(3,'0')}.json`,'utf8'));
    const state=fixture.state;
    const result=await evaluate(`(()=>{
      const payload=${JSON.stringify(state)};
      setup.GameModal.close({silent:true});
      State.reset();
      Object.assign(State.variables, structuredClone(payload));
      setup.NPC.ensurePopulation(); // v053 migrates neutral link storage; baseline remains full

      setup.WorldState.setMapSeen(true);
      setup.WorldState.setLocationId(4);
      State.variables.character.creationComplete=true;
      const t0=performance.now();Engine.play('BastionCentralSquare');const setupMs=performance.now()-t0;
      const old={create:State.create,play:Engine.play,advance:setup.GameTime.advance,present:setup.World.presentPeople};
      const costs={stateCreate:0,enginePlay:0,gameAdvance:0,present:0};const n={stateCreate:0,enginePlay:0,gameAdvance:0,present:0};
      const wrap=(obj,key,label)=>{obj[key]=function(...a){const b=performance.now();try{return old[key==='create'?'create':key==='play'?'play':key==='advance'?'advance':'present'].apply(this,a)}finally{costs[label]+=performance.now()-b;n[label]++}}};
      wrap(setup.GameTime,'advance','gameAdvance');wrap(setup.World,'presentPeople','present');
      const travels=[];let error=null;
      try{
        for(let i=0;i<7;i++){
          const to=i%2===0?10:4;
          const beforeDay=State.variables.day;
          const t=performance.now();setup.World.travel(to);
          travels.push({ms:performance.now()-t,from:i%2===0?4:10,to,actual:setup.WorldState.locationId(),newDay:State.variables.day,beforeDay});
          if(setup.WorldState.locationId()!==to)throw Error('wrong destination');
        }
      }catch(e){error=String(e.stack||e)}
      setup.GameTime.advance=old.advance;setup.World.presentPeople=old.present;
      const createTimes=[];for(let i=0;i<7;i++){const t=performance.now();State.create(State.passage);createTimes.push(performance.now()-t);}
      const renderT=performance.now();Engine.play(State.passage);const rerenderMs=performance.now()-renderT;
      return {stateBytes:JSON.stringify(State.variables).length,npcBytes:JSON.stringify(State.variables.npcPopulation||[]).length,createTimes,rerenderMs,day:${day},seed:${JSON.stringify(seed)},setupMs,travels,costs,n,error,passage:State.passage,history:State.length||null};
    })()`);
    rows.push(result);console.log('ROW',benchmarkLabel,seed,day,'ms',result.travels.map(x=>Math.round(x.ms)),'engine',Math.round(result.costs.enginePlay),'time',Math.round(result.costs.gameAdvance),'state',Math.round(result.costs.stateCreate),'error',result.error);
    fs.writeFileSync(out,JSON.stringify(rows,null,2));
    if(result.error)throw new Error(result.error);
  }
  console.log('FINISHED',rows.length);
}catch(err){console.error('FAILED',err.stack||String(err));process.exitCode=1}finally{
  try{socket?.close()}catch{}
  try{browser?.kill('SIGTERM')}catch{}
  if(dir){try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
