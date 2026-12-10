import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAudioExpansion013Tests(h){
 const { testAt, assert, SRC, setup, State, context, reset } = h;
 const audio = setup.SceneAudio;
 const manifest=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/assets-manifest.json'),'utf8'));
 const registry=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
 const added=[
  'spot-council-paper.ogg','spot-casino-roulette.ogg','spot-restaurant-glass.ogg',
  'spot-shop-bell.ogg','spot-hospital-drip-trolley.ogg','spot-library-shush.ogg',
  'spot-council-gavel.ogg','spot-glass-bottles.ogg','spot-root-whispers.ogg',
  'spot-lower-running.ogg','spot-council-footsteps.ogg','spot-lower-footsteps.ogg',
  'spot-truck-idle.ogg','spot-lower-cart.ogg','field-upper-casino.ogg',
  'music-healer-ritual.ogg','spot-junk-tools.ogg','spot-dealer-door.ogg',
  'spot-hospital-cart.ogg','spot-insect-boxing.ogg','spot-door-latch.ogg','field-expedition-unloading.ogg'];
 testAt(1055.07,'audio expansion: 22 creator-supplied recordings are OGG and linked to original official rights registry',()=>{
  const r=registry(),m=manifest();assert(r.assets.length>=47);
  assert(r.assets.filter(e=>e.status==='cc-by-3.0').length>=2);
  assert(r.assets.filter(e=>e.status==='cc-by-4.0').length>=2);
  for(const name of added){
   const match=r.assets.find(a=>a.file===name);
   assert(match && match.originalFilename && match.sourceUrl && match.identificationEvidence,name);
   assert(match.originalFilename.endsWith('.wav')||match.originalFilename.endsWith('.flac')||match.originalFilename.endsWith('.m4a')||match.originalFilename.endsWith('.mp3'),name);
   assert(m.assets.some(a=>a.path==='audio/'+name && a.required),name);
   const data=fs.readFileSync(path.join(SRC,'assets/audio',name));
   assert(data.length>1500 && data.toString('ascii',0,4)==='OggS',name);
   assert.equal(crypto.createHash('sha256').update(data).digest('hex'),match.sha256,name);
  }
  const raw=fs.readdirSync(path.join(SRC,'assets/audio')).filter(n=>/\.(?:wav|mp3|flac|m4a|aiff)$/i.test(n));
  assert.deepEqual(raw,[],'No bulky new raw formats may remain in source audio');
 });
 testAt(1055.08,'audio expansion: all 47 recordings are catalogued and credits retain BY author',()=>{
  const r=registry();const m=manifest();const d=fs.readFileSync(path.join(SRC,'PROVENANCE-AUDIO.md'),'utf8');
  const a=fs.readFileSync(path.join(SRC,'ATTRIBUTIONS-AUDIO.md'),'utf8');
  assert(m.assets.filter(x=>x.kind==='audio').length>=47);
  assert(audio.CREDITS.length>=47);
  assert(r.assets.every(x=>d.includes('`'+x.file+'`')));
  const song=r.assets.find(x=>x.file==='music-healer-ritual.ogg');
  assert.equal(song.creator,'nomadape');assert.equal(song.status,'cc-by-3.0');
  assert(a.includes('NomadApe') && a.includes('444928') && a.includes('CC BY 3.0'));
  assert(audio.CREDITS.some(x=>x.url===song.sourceUrl && x.license==='CC BY 3.0'));
  assert(r.assets.some(x=>x.file==='field-lower-bar.ogg' && x.userAttestedMusicEditedOut));
 });
 testAt(1055.09,'audio expansion: commercial rights gate validates hashes, licenses, and declared files',()=>{
  const result=auditAudioRights({commercial:false});assert(result.ok,result.errors.join(' | '));
  assert(result.total>=47);
  assert(result.blocked.every(b=>b.status==='unknown' || Boolean(b.reason)));
  assert.deepEqual(Object.keys(audio.SOURCES).map(k=>audio.SOURCES[k].split('/').at(-1)).sort(),
    registry().assets.map(x=>x.file).sort());
 });
 testAt(1055.10,'audio expansion: cues mapped to real locations with no fabricated upper-street or housing audio',()=>{
  for(const [scene, key] of Object.entries({
   BastionExpeditionYard:'expeditionUnloading',BastionLowerDistrict:'lowerCart',
   BastionInfirmaryArrival:'hospitalCart', BastionLowerRestaurant:'restaurantGlass',
   CouncilHearingRoom:'councilGavel',CouncilLibrary:'libraryShush',
   BastionInsectFightPit:'insectBoxing',AssemblyRootCell:'rootWhispers',
   BastionUpperGamingHouse:'casinoRoulette',BastionLowerHealer:'hospitalDrip',
   BastionLowerLender:'shopBell',BastionLowerMaterialDealer:'dealerDoor',
   BastionLowerJunkRoom:'junkTools'
  })) assert(audio.SPOT_POOLS[scene].includes(key),scene+' misses '+key);
  assert.equal(audio.DISTRICT_KEYS.BastionUpperGamingHouse,'upperCasino');
  assert.equal(audio.DISTRICT_KEYS.BastionHome,undefined);
  assert.equal(audio.DISTRICT_KEYS.BastionUpperDistrict,undefined);
  assert.equal(audio.MUSIC_KEYS.includes('healerRitual'),true);
 });
 testAt(1055.11,'audio expansion: scene spot schedule is cancelled on exit, mute, and invisible tab',()=>{
  const timers=new Map();let next=1;
  const prev={Audio:context.Audio,setTimeout:context.setTimeout,clearTimeout:context.clearTimeout,
   ambience:context.settings.soupirAmbienceVolume,music:context.settings.soupirMusicVolume};
  class FakeAudio {
   constructor(src){this.src=src;this.paused=true;this.ended=false;this.events={};this.currentTime=0;}
   addEventListener(name,fn){this.events[name]=fn;}
   play(){this.paused=false;this.ended=false;return Promise.resolve();}
   pause(){this.paused=true;}
   end(){this.paused=true;this.ended=true;this.events.ended?.();}
  }
  try {
   context.Audio=FakeAudio;
   context.setTimeout=fn=>{let k=next++;timers.set(k,fn);return k;};
   context.clearTimeout=id=>timers.delete(id);
   context.settings.soupirAmbienceVolume='normal';context.settings.soupirMusicVolume='off';
   reset({bastionMapSeen:true});
   audio._tracks={};audio._unlocked=true;audio._pausedForVisibility=false;
   audio.cancelAmbientSpot();audio._spotScene=null;audio._spotSerial=0;
   State.passage='BastionLowerLender'; audio.sync();
   const timer=audio._spotTimer;assert(timers.has(timer));
   timers.get(timer)();timers.delete(timer);
   assert.equal(audio._tracks.shopBell.loop,false); assert.equal(audio._tracks.shopBell.paused,false);
   assert.equal(audio._spotKey,'shopBell');
   State.passage='BastionLowerDistrict';audio.sync();
   assert(audio._tracks.shopBell.paused,'Bell must pause after leaving');
   assert.equal(audio._spotKey,null);
   const newTimer=audio._spotTimer;assert(timers.has(newTimer));
   context.settings.soupirAmbienceVolume='off'; audio.sync();
   assert.equal(audio._spotTimer,null);assert(!timers.has(newTimer),'Timer must be removed after mute');
   context.settings.soupirAmbienceVolume='normal';audio.sync();
   audio._pausedForVisibility=true;audio.sync();
   assert.equal(audio._spotTimer,null);
   assert.equal(audio._spotKey,null);
  } finally {
   audio.cancelAmbientSpot();audio._spotScene=null;audio._tracks={};audio._unlocked=false;audio._pausedForVisibility=false;
   context.Audio=prev.Audio;context.setTimeout=prev.setTimeout;context.clearTimeout=prev.clearTimeout;
   context.settings.soupirAmbienceVolume=prev.ambience;context.settings.soupirMusicVolume=prev.music;reset();
  }
 });
 testAt(1055.12,'audio expansion: healer ritual uses music setting independently of ambience',()=>{
  const prev={Audio:context.Audio,ambience:context.settings.soupirAmbienceVolume,music:context.settings.soupirMusicVolume};
  class Track{constructor(src){this.src=src;this.paused=true;this.ended=false;this.currentTime=0;}addEventListener(){}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}}
  try{
   context.Audio=Track;audio._tracks={};audio._unlocked=true;audio._pausedForVisibility=false;
   reset({bastionMapSeen:true});State.passage='BastionLowerHealer';
   context.settings.soupirAmbienceVolume='off';context.settings.soupirMusicVolume='normal';
   audio.sync();assert.equal(audio._tracks.healerRitual.paused,false);assert.equal(audio._tracks.healerRitual.loop,false);
   context.settings.soupirMusicVolume='off';audio.sync();assert.equal(audio._tracks.healerRitual.paused,true);
  } finally {audio.cancelAmbientSpot();audio._spotScene=null;audio._tracks={};audio._unlocked=false;
   context.Audio=prev.Audio;context.settings.soupirAmbienceVolume=prev.ambience;
   context.settings.soupirMusicVolume=prev.music;reset();}
 });
}
