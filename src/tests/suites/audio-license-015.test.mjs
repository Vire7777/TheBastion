import fs from 'node:fs';
import path from 'node:path';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAudioLicense015Tests(h) {
 const {testAt,assert,SRC,setup}=h;
 const registry=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
 const confirmed={
  'spot-healer-mortar.ogg': ['cc-by-4.0','alexarje','863182'],
  'spot-shop-drawer-slam.ogg': ['cc0','maurelio817','680521'],
  'spot-infirmary-pain-woman.ogg': ['cc-by-4.0','Valerie-Vivegnis','767948']
 };
 testAt(1055.25,'audio 015: creator-confirmed Freesound licences and origins are preserved',()=>{
  const records=registry().assets;
  for(const [file,[status,creator,id]] of Object.entries(confirmed)) {
   const a=records.find(a=>a.file===file);
   assert(a && a.status===status,file);
   assert.equal(a.creator,creator,file);
   assert(a.sourceUrl.endsWith('/sounds/'+id+'/'),file);
   assert.equal(a.licenseUrl, status==='cc0' ?
      'https://creativecommons.org/publicdomain/zero/1.0/' :
      'https://creativecommons.org/licenses/by/4.0/',file);
   assert.equal(a.licenseConfirmation.method,'game creator relayed license label from linked Freesound page');
   assert.equal(a.licenseConfirmation.sourcePageIndependentlyOpened,false);
   assert(a.identificationEvidence.includes('2026-10-31'));
  }
 });
 testAt(1055.26,'audio 015: full commercial rights gate passes while retained third-party bar caveat is preserved',()=>{
  const check=auditAudioRights({commercial:true});
  assert(check.ok,check.errors.join(' | '));
  assert.equal(check.total,registry().assets.length);assert.equal(check.verified,registry().assets.length);
  assert.equal(check.blocked.length,0);
  const bar=registry().assets.find(a=>a.file==='field-lower-bar.ogg');
  assert(bar.originalMusicWarning && bar.userAttestedMusicEditedOut);
  assert(typeof bar.attestationScope==='string'&&bar.attestationScope.length>50);
 });
 testAt(1055.27,'audio 015: player-facing credits and offline previews show author and compatible licence',()=>{
  const rights=registry();
  const credits=setup.SceneAudio.CREDITS;
  const preview=fs.readFileSync(path.join(SRC,'ECOUTER-LES-SONS.html'),'utf8');
  const docs=['PROVENANCE-AUDIO.md','SOURCES-AUDIO.md','ATTRIBUTIONS-AUDIO.md'];
  for(const [file,[status,creator,id]] of Object.entries(confirmed)){
   assert(preview.includes(file)&&preview.includes('/sounds/'+id+'/'),file);
   for(const doc of docs){ const content=fs.readFileSync(path.join(SRC,doc),'utf8');
    assert(content.includes(file)&&content.includes(id),file+':'+doc);
   }
   const c=credits.find(c=>c.url.endsWith('/sounds/'+id+'/'));
   assert(c && c.author.includes(creator));
   assert.equal(c.license,status==='cc0'?'CC0':'CC BY 4.0');
  }
  // v0.3.17: both remastered gramophone songs are adaptations of the
  // creator-provided Pixabay MP3s, not unlicensed generated soundtracks.
  for (const [file,creator,id] of [
   ['gramophone-new-orleans-nights.ogg','djovan','497011'],
   ['gramophone-night-jazz.ogg','AurecTheme','604811']
  ]) {
   const record=rights.assets.find(a=>a.file===file);
   assert(record && record.status==='pixabay-content',file);
   assert.equal(record.creator,creator,file);
   assert(record.sourceUrl.includes(id),file);
   assert.equal(record.licenseUrl,'https://pixabay.com/service/terms/#license');
   const matches=credits.filter(c=>c.url===record.sourceUrl);
   assert.equal(matches.length,1,`${file}: exactly one user-facing credit`);
   assert(matches[0].author.includes(creator),`${file}: creator`);
   assert.equal(matches[0].license,'Pixabay Content License');
   for(const doc of docs) {
    const content=fs.readFileSync(path.join(SRC,doc),'utf8');
    assert(content.includes(file)&&content.includes(id),`${file}: documented in ${doc}`);
   }
  }
  assert(!credits.some(c=>c.license==='pending'));
  assert(!rights.assets.some(a=>a.status==='unknown'));
  assert(!preview.includes('Licence à confirmer'));
 });
}
