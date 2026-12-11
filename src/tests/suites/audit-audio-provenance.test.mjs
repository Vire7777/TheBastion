import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAuditAudioProvenance202Tests(h) {
 const {testAt,assert,SRC}=h;
 const registry=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
 testAt(996,'audio provenance 202: 25 tracks retain source titles, site, intermediate filename and license',()=>{
  const items=registry().assets;
  assert.equal(items.length,68);
  assert(items.filter(a=>a.status==='cc0').length>=43);
  for(const a of items){
   assert(a.file.endsWith('.ogg')&&a.originalFilename&&a.sourceSite&&a.identificationEvidence, a.file);
   if(a.status!=='unknown') assert((a.sourceUrl||a.userConfirmedOneOf)&&a.licenseUrl, a.file);
  }
  const read=fs.readFileSync(path.join(SRC,'PROVENANCE-AUDIO.md'),'utf8');
  for(const a of items) assert(read.includes('`'+a.file+'`'),a.file);
 });
 testAt(997,'audio provenance 202: cough, bugs, brawl and refectory CC0 origins are documented',()=>{
  const sound=Object.fromEntries(registry().assets.map(a=>[a.file,a]));
  assert.equal(sound['field-cough-2.ogg'].sourceUrl,'https://freesound.org/people/mariiao2/sounds/240373/');
  assert.equal(sound['insect-hatchery.ogg'].sourceUrl,'https://freesound.org/people/TravieDoodle/sounds/634746/');
  assert.equal(sound['spot-bar-brawl.ogg'].sourceUrl,'https://freesound.org/people/JoeDinesSound/sounds/691587/');
  assert.equal(sound['field-refectory.ogg'].sourceUrl,'https://freesound.org/people/aisselles/sounds/722659/');
  for(const f of ['field-cough-2.ogg','insect-hatchery.ogg','spot-bar-brawl.ogg','field-refectory.ogg']) assert.equal(sound[f].status,'cc0');
 });
 testAt(998,'audio provenance 202: creator-approved source and independent warnings remain explicit',()=>{
  const rights=auditAudioRights({commercial:false});
  assert.equal(rights.ok,true,rights.errors.join(' | '));
  assert.equal(rights.verified,68);
  assert.equal(rights.blocked.length,0);
  const market=registry().assets.find(a=>a.file==='field-market.ogg');
  assert.equal(market.sourceUrl,'https://freesound.org/people/richwise/sounds/497421/');
  assert.equal(market.status,'cc0');
  for(const a of registry().assets.filter(a=>a.userConfirmedOneOf)) {
   assert(a.sourceAlternatives.length===2,a.file);
   assert(a.sourceAlternatives.every(c=>c.sourceLicense==='cc0'),a.file);
   assert.equal(a.sourceUrl,null);
  }
  const bar=registry().assets.find(a=>a.file==='field-lower-bar.ogg');
  assert.equal(bar.originalMusicWarning,true);
  assert.equal(bar.userAttestedMusicEditedOut,true);
  assert(!bar.commercialHoldReason);
 });
 testAt(999,'image provenance 202: every declared image has a recorded file identity hash',()=>{
  const images=fs.readFileSync(path.join(SRC,'ATTRIBUTIONS-IMAGES.md'),'utf8');
  const manifest=JSON.parse(fs.readFileSync(path.join(SRC,'build/assets-manifest.json'),'utf8'));
  // v0.3.68 introduced a separate source-path/hash registry for the author-supplied UI artwork.
  const ui=JSON.parse(fs.readFileSync(path.join(SRC,'reference/UI-PILOT-368-PROVENANCE.json'),'utf8'));
  const uiHashes=new Map(ui.assets.map(a=>[a.path,a.sha256]));
  assert.equal(uiHashes.size,ui.assets.length,'duplicate UI provenance paths');
  const imgAssets=manifest.assets.filter(a=>(a.kind==='image'||/\.(webp|png|jpe?g)$/i.test(a.path)) && !a.path.startsWith('books/covers/')); // Original game illustrations only; author-supplied book covers have their own provenance and tests.
  assert(imgAssets.length >= 29, "all historic illustrations must remain in the manifest");
  for(const a of imgAssets){
   const location=path.join(SRC,'assets',a.path.replace(/^assets\//,''));
   // asset paths are relative to assets/ in manifest; preserve verifier compatibility below
   const full=fs.existsSync(location)?location:path.join(SRC,a.path);
   assert(fs.existsSync(full),a.path);
   const h=crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
   if(a.path.startsWith('ui-pilot/')) assert.equal(uiHashes.get(a.path),h,a.path);
   else assert(images.includes(h),a.path);
  }
 });
}
