import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAudioDynamic016Tests(h) {
 const { testAt,assert,SRC,setup,State,context,reset }=h;
 const A=setup.SceneAudio;
 const reg=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
 function sceneFixture(passage,fn){
  const before={Audio:context.Audio,setTimeout:context.setTimeout,clearTimeout:context.clearTimeout,
   a:context.settings.soupirAmbienceVolume,m:context.settings.soupirMusicVolume,
   picker:A.pickAmbientSpot,rand:A.fxRandom,seed:A._fxSeed};
  const tasks=new Map();let id=1;
  class MockSound {
   constructor(src){this.src=src;this.paused=true;this.currentTime=0;this.ended=false;this.loop=false;this.events={};}
   addEventListener(k,f){this.events[k]=f;}
   play(){this.paused=false;this.ended=false;return Promise.resolve();}
   pause(){this.paused=true;}
   end(){this.paused=true;this.ended=true;this.events.ended?.();}
  }
  const clock={tasks, fire(key){assert(tasks.has(key),`missing timer ${key}`);const t=tasks.get(key);tasks.delete(key);t.callback();return t.delay;}};
  try{
   context.Audio=MockSound;
   context.setTimeout=(callback,delay)=>{const key=id++;tasks.set(key,{callback,delay});return key;};
   context.clearTimeout=key=>tasks.delete(key);
   A.cancelAmbientSpot();A.cancelUpperOrgan();A._spotScene=null;A._spotSerial=0;A._spotCount=0;
   A._spotRarePlayed=false;A._spotLastKey=null;A._tracks={};A._unlocked=true;A._pausedForVisibility=false;
   A._upperOrganVisitPlayed=false;
   reset({bastionMapSeen:true});
   context.settings.soupirAmbienceVolume='normal';context.settings.soupirMusicVolume='off';
   State.passage=passage;
   fn(clock,MockSound);
  } finally {
   A.cancelAmbientSpot();A.cancelUpperOrgan();A.cancelBarBrawl();A.cancelCough();A.cancelWriting();
   A._spotScene=null;A._tracks={};A._unlocked=false;A._pausedForVisibility=false;
   A._upperOrganVisitPlayed=false;A.pickAmbientSpot=before.picker;A.fxRandom=before.rand;A._fxSeed=before.seed;
   context.Audio=before.Audio;context.setTimeout=before.setTimeout;context.clearTimeout=before.clearTimeout;
   context.settings.soupirAmbienceVolume=before.a;context.settings.soupirMusicVolume=before.m;
   reset();
  }
 }
 testAt(1055.28,'audio 016: 2 source-verified CC0 clips are shipped, registered, and decoded as OGG',()=>{
  const registry=reg();assert.equal(registry.assets.length,68);
  const previews=fs.readFileSync(path.join(SRC,'ECOUTER-LES-SONS.html'),'utf8');
  const provenance=fs.readFileSync(path.join(SRC,'PROVENANCE-AUDIO.md'),'utf8');
  for(const [file,id,author] of [
   ['spot-district-concrete-steps.ogg','167686','cris'],
   ['spot-council-library-pages.ogg','573068','j1987']]){
   const record=registry.assets.find(x=>x.file===file);assert(record,file);
   assert.equal(record.status,'cc0');assert.equal(record.creator,author);
   assert(record.sourceUrl.includes('/sounds/'+id+'/'));
   const sound=fs.readFileSync(path.join(SRC,'assets/audio',file));
   assert.equal(sound.toString('ascii',0,4),'OggS');
   assert.equal(crypto.createHash('sha256').update(sound).digest('hex'),record.sha256);
   assert(previews.includes(file)&&previews.includes(id));
   assert(provenance.includes('`'+file+'`'));
   assert(A.CREDITS.some(x=>x.url===record.sourceUrl&&x.license==='CC0'));
  }
  const check=auditAudioRights({commercial:true});assert(check.ok,check.errors.join('|'));
  assert.equal(check.total,68);
 });
 testAt(1055.29,'audio 016: restaurant background contains existing dining recording and is not replaced',()=>{
  assert.equal(A.DISTRICT_KEYS.BastionLowerRestaurant,'lowerRestaurantLunch');
  assert(!A.SPOT_POOLS.BastionLowerRestaurant.includes('libraryPages'));
  const record=reg().assets.find(a=>a.file==='field-lower-restaurant-lunch.ogg');
  assert.equal(record.sha256,'71f6c16bb208baa57f17d20202f656319e0e1672630dcdccfcde1c583a9b2cb2');
  assert(record.audioLevelCorrection&&record.audioLevelCorrection.previousMeanDBFS===-91);
  assert(fs.statSync(path.join(SRC,'assets/audio/field-lower-restaurant-lunch.ogg')).size>500000, 'Restaurant ambience cannot be 51s of digital silence');
 });
 testAt(1055.30,'audio 016: footsteps reach both street districts and pages reach library',()=>{
  assert(A.SPOT_POOLS.BastionLowerDistrict.includes('districtSteps'));
  assert(A.SPOT_POOLS.BastionUpperDistrict.includes('districtSteps'));
  assert(A.SPOT_POOLS.CouncilLibrary.includes('libraryPages'));
  for(const key of ['districtSteps','libraryPages','cough','cough2','writing'])assert(A.SPOT_KEYS.includes(key));
  assert.equal(A.DISTRICT_KEYS.BastionUpperDistrict,undefined);
 });
 testAt(1055.31,'audio 016: 10-30 seconds of independent audio jitter, without gameplay RNG',()=>{
  sceneFixture('BastionLowerDistrict',clock=>{
   A.fxRandom=()=>0;A.sync();let delay=clock.tasks.get(A._spotTimer).delay;
   assert.equal(delay,10000);assert.equal(A._spotCount,0);
   clock.fire(A._spotTimer);assert(A._spotKey);
   const key=A._spotKey;A._tracks[key].end();
   assert.equal(clock.tasks.get(A._spotTimer).delay,10000);
   A.fxRandom=()=>0.999999;
   A.cancelAmbientSpot();A._spotScene=null;A.sync();
   assert.equal(clock.tasks.get(A._spotTimer).delay,30000);
  });
 });
 testAt(1055.32,'audio 016: ordinary cues keep appearing after five and never overlap',()=>{
  sceneFixture('BastionLowerDistrict',clock=>{
   A.fxRandom=()=>0.35;A.sync();
   for(let i=0;i<8;i++){
    clock.fire(A._spotTimer);
    assert(A._spotKey,'A new sound must play');
    assert.equal(A._tracks[A._spotKey].loop,false);
    assert.equal(A._spotCount,i+1);
    const current=A._spotKey;
    A._tracks[current].end();
    assert.equal(A._spotKey,null);
    assert(clock.tasks.has(A._spotTimer),'Next cue should be queued after end');
   }
   assert.equal(A._spotCount,8);
  });
 });
 testAt(1055.33,'audio 016: a long sample stops after 12 seconds and later cues still work',()=>{
  sceneFixture('BastionLowerDistrict',clock=>{
   A.fxRandom=()=>0;A.sync();clock.fire(A._spotTimer);
   const key=A._spotKey, stop=A._spotStopTimer;
   assert.equal(clock.tasks.get(stop).delay,12000);
   clock.fire(stop);assert(A._tracks[key].paused);
   assert.equal(A._spotKey,null);assert(clock.tasks.has(A._spotTimer));
  });
 });
 testAt(1055.34,'audio 016: coughs and pencils use the same single-cue scheduler',()=>{
  sceneFixture('BastionInfirmaryArrival',clock=>{
   A.sync();assert(A._spotTimer!==null);assert.equal(A._coughTimer,null);
   assert(A.SPOT_POOLS.BastionInfirmaryArrival.includes('cough'));
  });
  sceneFixture('CouncilRegistersOffice',clock=>{
   A.sync();assert(A._spotTimer!==null);assert.equal(A._writingTimer,null);
   assert(A.SPOT_POOLS.CouncilRegistersOffice.includes('writing'));
  });
 });
 testAt(1055.35,'audio 016: upper organ plays as independent one-shot music over street footsteps',()=>{
  sceneFixture('BastionUpperDistrict',clock=>{
   context.settings.soupirMusicVolume='normal';A.fxRandom=()=>0;A.sync();
   assert(clock.tasks.has(A._upperOrganTimer));assert(clock.tasks.has(A._spotTimer));
   const m=A._upperOrganTimer;clock.fire(m);
   assert.equal(A._upperOrganPlaying,true);assert.equal(A._tracks.upperOrgan.loop,false);
   const steps=A._spotTimer;assert(clock.tasks.has(steps));clock.fire(steps);
   assert.equal(A._spotKey,'districtSteps');
   assert.equal(A._tracks.upperOrgan.paused,false);
   context.settings.soupirMusicVolume='off';A.sync();
   assert.equal(A._tracks.upperOrgan.paused,true);
   assert.equal(A._tracks.districtSteps.paused,false);
  });
 });
 testAt(1055.36,'audio 016: muting or leaving cancels running sounds and pending cues',()=>{
  sceneFixture('CouncilLibrary',clock=>{
   A.fxRandom=()=>0;A.sync();const first=A._spotTimer;
   clock.fire(first);assert.equal(A._spotKey,'libraryPages');
   const active=A._tracks.libraryPages;
   context.settings.soupirAmbienceVolume='off';A.sync();
   assert(active.paused);assert.equal(A._spotKey,null);
   assert.equal(A._spotTimer,null);assert.equal(A._spotStopTimer,null);
   context.settings.soupirAmbienceVolume='normal';A.sync();
   assert(clock.tasks.has(A._spotTimer));
   State.passage='BastionCentralSquare';A.sync();
   assert.equal(A._spotScene,null);assert.equal(A._spotTimer,null);
  });
 });
}
