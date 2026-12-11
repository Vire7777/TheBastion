import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAudioExpansion014Tests(h) {
 const { testAt, assert, SRC, setup, State, context, reset } = h;
 const audio=setup.SceneAudio;
 const registry=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
 const manifest=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/assets-manifest.json'),'utf8'));
 const batch=JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-batch-v014.json'),'utf8'));
 testAt(1055.2,'audio 014: 17 supplied Freesound originals converted and documented without changing older 47',()=>{
  const r=registry(),m=manifest();assert.equal(r.assets.length,68);assert.equal(batch.length,17);
  assert.equal(m.assets.filter(a=>a.kind==='audio').length,68);
  assert(audio.CREDITS.length>=68);
  for(const b of batch){
   const a=r.assets.find(x=>x.file===b.asset);
   assert(a && a.sourceUrl.includes('/sounds/'+b.id+'/'),b.asset);
   assert(m.assets.some(x=>x.kind==='audio' && x.path==='audio/'+b.asset),b.asset);
   const bytes=fs.readFileSync(path.join(SRC,'assets/audio',b.asset));
   assert(bytes.length>1000 && bytes.toString('ascii',0,4)==='OggS',b.asset);
   assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),a.sha256,b.asset);
   assert.equal(audio.SOURCES[Object.keys(audio.SOURCES).find(k=>audio.SOURCES[k].endsWith('/'+b.asset))], 'assets/audio/'+b.asset);
  }
  assert.equal(fs.readdirSync(path.join(SRC,'assets/audio')).filter(n=>/\.(wav|mp3|flac|m4a)$/i.test(n)).length,0);
 });
 testAt(1055.21,'audio 014: precise five-second stretcher cut, lunch excerpt and updated credits',()=>{
  const r=registry();const flag=r.assets.find(x=>x.file==='spot-infirmary-flapping.ogg');
  assert.equal(flag.sourceDurationSeconds>250,true);assert(Math.abs(flag.embeddedDurationSeconds-5)<.1);
  const lunch=r.assets.find(x=>x.file==='field-lower-restaurant-lunch.ogg');
  assert.equal(lunch.creator,'kevp888');assert.equal(lunch.status,'cc-by-4.0');
  assert(lunch.embeddedDurationSeconds>=50 && lunch.embeddedDurationSeconds<52);
  assert.equal(audio.DISTRICT_KEYS.BastionLowerRestaurant,'lowerRestaurantLunch');
  assert.equal(audio.DISTRICT_KEYS.BastionCommunalRestaurant,'refectory');
  const rights=auditAudioRights({commercial:false});assert(rights.ok,rights.errors.join(' | '));
  assert.equal(rights.total,68);assert.equal(rights.blocked.length,0);
  assert(auditAudioRights({commercial:true}).ok,'Creator-confirmed licences should clear the commercial preflight');
  for(const creator of ['kevp888','NWSP','SRuelas','Valerie-Vivegnis']){
   assert(audio.CREDITS.some(e=>e.author.includes(creator) && e.license.startsWith('CC BY')),creator);
  }
  const preview=fs.readFileSync(path.join(SRC,'ECOUTER-LES-SONS.html'),'utf8');
  assert(preview.includes('68 enregistrements OGG'));
  for(const entry of r.assets) assert(preview.includes(entry.file),entry.file);
 });
 testAt(1055.22,'audio 014: upper streets, housing, infirmary, shops and Root all expose new spot pools',()=>{
  for(const [scene,key] of Object.entries({
   BastionUpperDistrict:'districtSteps',BastionHome:'homeDrips',BastionUpperHome:'homeWind',
   BastionInfirmaryArrival:'hospitalFlag',BastionLowerHealer:'healerMortar',
   BastionCouncilHouse:'councilChair',BastionLowerLender:'shopDrawerOpen',
   BastionExpeditionYard:'expeditionChain',AssemblyRootCell:'rootWhisperEvil',
   BastionWorkshopsForge:'junkToolbox'
  })) assert(audio.SPOT_POOLS[scene].includes(key),scene);
  for(const name of ['districtSteps','hospitalPainWoman','hospitalPainMan','rootWhisperEcho'])
   assert(audio.SPOT_KEYS.includes(name),name);
  assert(audio.MUSIC_KEYS.includes('upperOrgan'));
 });
 testAt(1055.23,'audio 014: organ is music-only, one-shot, and stops when switching music off',()=>{
  const prev={Audio:context.Audio,setTimeout:context.setTimeout,clearTimeout:context.clearTimeout,
   a:context.settings.soupirAmbienceVolume,m:context.settings.soupirMusicVolume};
  const tasks=new Map();let next=1;
  class Track {
   constructor(src){this.src=src;this.paused=true;this.currentTime=0;this.events={};}
   addEventListener(k,fn){this.events[k]=fn;}
   play(){this.paused=false;return Promise.resolve();}
   pause(){this.paused=true;}
  }
  try {
   context.Audio=Track;
   context.setTimeout=fn=>{const id=next++;tasks.set(id,fn);return id;};
   context.clearTimeout=id=>tasks.delete(id);
   audio.cancelAmbientSpot();audio._spotScene=null;audio._spotSerial=0;audio._tracks={};audio._unlocked=true;
   audio._pausedForVisibility=false;
   reset({bastionMapSeen:true});State.passage='BastionUpperDistrict';
   context.settings.soupirAmbienceVolume='off';context.settings.soupirMusicVolume='normal';
   audio.sync();const id=audio._upperOrganTimer;assert(tasks.has(id));
   tasks.get(id)();tasks.delete(id);
   assert.equal(audio._upperOrganPlaying,true);
   assert.equal(audio._tracks.upperOrgan.loop,false);assert.equal(audio._tracks.upperOrgan.paused,false);
   context.settings.soupirMusicVolume='off';audio.sync();
   assert.equal(audio._tracks.upperOrgan.paused,true);assert.equal(audio._upperOrganPlaying,false);
   State.passage='BastionHome';context.settings.soupirAmbienceVolume='normal';audio.sync();
   assert(audio._spotTimer!==null);
   State.passage='BastionLowerDistrict';audio.sync();assert(audio._spotTimer!==null,'Lower District may schedule its own cues');
  } finally {
   audio.cancelAmbientSpot();audio.cancelUpperOrgan();audio._spotScene=null;audio._tracks={};audio._unlocked=false;
   context.Audio=prev.Audio;context.setTimeout=prev.setTimeout;context.clearTimeout=prev.clearTimeout;
   context.settings.soupirAmbienceVolume=prev.a;context.settings.soupirMusicVolume=prev.m;reset();
  }
 });
 testAt(1055.24,'audio 014: finite Root cell visits rotate through 3 different whisper samples',()=>{
  const prev={Audio:context.Audio,setTimeout:context.setTimeout,clearTimeout:context.clearTimeout,
   a:context.settings.soupirAmbienceVolume,m:context.settings.soupirMusicVolume};
  const tasks=new Map();let next=1;
  class Track{constructor(src){this.src=src;this.paused=true;this.currentTime=0;}addEventListener(){}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}}
  try{
   context.Audio=Track;context.setTimeout=fn=>{const id=next++;tasks.set(id,fn);return id;};context.clearTimeout=id=>tasks.delete(id);
   audio.cancelAmbientSpot();audio._spotScene=null;audio._spotSerial=0;audio._tracks={};audio._unlocked=true;audio._pausedForVisibility=false;
   reset({bastionMapSeen:true});context.settings.soupirAmbienceVolume='normal';context.settings.soupirMusicVolume='off';
   const picks=[];
   for(let i=0;i<3;i++){
    State.passage='AssemblyRootCell';audio.sync();const id=audio._spotTimer;assert(tasks.has(id));
    tasks.get(id)();tasks.delete(id);picks.push(audio._spotKey);
    State.passage='BastionCentralSquare';audio.sync();
   }
   assert.deepEqual(picks,['rootWhispers','rootWhisperEvil','rootWhisperEcho']);
  }finally{
   audio.cancelAmbientSpot();audio.cancelUpperOrgan();audio._spotScene=null;audio._tracks={};audio._unlocked=false;
   context.Audio=prev.Audio;context.setTimeout=prev.setTimeout;context.clearTimeout=prev.clearTimeout;
   context.settings.soupirAmbienceVolume=prev.a;context.settings.soupirMusicVolume=prev.m;reset();
  }
 });
}
