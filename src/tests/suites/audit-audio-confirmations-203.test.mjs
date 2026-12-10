import fs from 'node:fs';
import path from 'node:path';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAuditAudioConfirmations203Tests(h) {
 const {testAt,assert,SRC}=h;
 const asset=name=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8')).assets.find(a=>a.file===name);
 testAt(1000,'audio 203: creator confirmed press and warehouse CC0 Freesound IDs',()=>{
  assert.equal(asset('field-press.ogg').sourceUrl,'https://freesound.org/people/mark646/sounds/209217/');
  assert.equal(asset('field-warehouses.ogg').sourceUrl,'https://freesound.org/people/Malcolm_Wilson_Multimedia/sounds/841261/');
  for(const f of ['field-press.ogg','field-warehouses.ogg']) assert.equal(asset(f).status,'cc0');
  assert(Math.abs(asset('field-warehouses.ogg').sourceDurationSeconds-asset('field-warehouses.ogg').embeddedDurationSeconds-1.599)<0.01);
 });
 testAt(1001,'audio 203: explicit owner declaration clears historical CHallSmith hold only',()=>{
  const a=asset('field-lower-bar.ogg');
  assert.equal(a.status,'cc0');
  assert.equal(a.sourceUrl,'https://freesound.org/people/CHallSmith/sounds/870550/');
  assert.equal(a.originalMusicWarning,true);
  assert.equal(a.userAttestedMusicEditedOut,true);
  assert(a.attestationScope.includes('2026') || a.attestationScope.includes('version'));
  assert(!a.commercialHoldReason);
  assert(a.identificationEvidence.includes('2026-10-22'));
  assert(!auditAudioRights({commercial:true}).blocked.some(x=>x.file===a.file));
 });
 testAt(1002,'audio 203: uncertain precise ID cannot be presented as a certain single-author credit',()=>{
  for(const f of ['field-barracks.ogg','field-square.ogg']) {
   const a=asset(f);
   assert.equal(a.userConfirmedOneOf,true);
   assert.equal(a.sourceUrl,null);
   assert.equal(a.status,'cc0');
   assert.equal(a.sourceAlternatives.length,2);
   assert(a.sourceAlternatives.every(s=>s.sourceLicense==='cc0'));
   assert(a.provenanceFollowUp.length>15);
  }
 });
 testAt(1003,'audio 203: CC0 replacement and scoped attestation resolve legacy holds',()=>{
  const normal=auditAudioRights();
  assert(normal.ok,normal.errors.join(' | '));
  assert.equal(normal.total,68);
  assert.equal(normal.verified,68);
  assert.equal(normal.blocked.length,0);
  assert.equal(asset('field-market.ogg').status,'cc0');
  const commercial=auditAudioRights({commercial:true});
  assert(commercial.ok && commercial.blocked.length===0,commercial.errors.join(" | "));
 });
 testAt(1004,'audio 203: all source variants and independent music risk documented in provenance',()=>{
  const text=fs.readFileSync(path.join(SRC,'PROVENANCE-AUDIO.md'),'utf8');
  for(const v of ['870550','841261','209217','648209','544338','758223','175954','339434']) assert(text.includes(v),v);
  assert(text.includes('jukebox'));
  assert(text.includes('66/66'));
 });
}
