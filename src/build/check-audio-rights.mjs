#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const audioDir=path.join(SRC,'assets','audio');
const registryFile=path.join(SRC,'build','audio-rights.json');
const ACCEPTED=['cc0','cc-by-3.0','cc-by-4.0','pixabay-content'];
const RESTRICTED=['cc-by-nc-4.0','unknown'];
const LICENSE_URLS={'cc0':'https://creativecommons.org/publicdomain/zero/1.0/','cc-by-3.0':'https://creativecommons.org/licenses/by/3.0/','cc-by-4.0':'https://creativecommons.org/licenses/by/4.0/','cc-by-nc-4.0':'https://creativecommons.org/licenses/by-nc/4.0/','pixabay-content':'https://pixabay.com/service/terms/#license'};

export function auditAudioRights({commercial=false, audioDirectory=audioDir}={}) {
 const registry=JSON.parse(fs.readFileSync(registryFile,'utf8'));
 const manifest=JSON.parse(fs.readFileSync(path.join(SRC,'build','assets-manifest.json'),'utf8'));
 const declared=manifest.assets.filter(asset=>asset.kind==='audio').map(asset=>path.basename(asset.path));
 const disk=fs.readdirSync(audioDirectory).filter(file=>file.endsWith('.ogg'));
 const seen=new Set(),errors=[],blocked=[];
 if(registry.schema!==1) errors.push('Audio rights registry schema must be 1.');
 for(const asset of registry.assets){
  const {file,status,sha256}=asset;
  if(typeof file!=='string'||path.basename(file)!==file||!file.endsWith('.ogg')){errors.push('Invalid audio file entry: '+String(file));continue;}
  if(seen.has(file)) errors.push('Duplicate record: '+file);
  seen.add(file);
  if(!ACCEPTED.includes(status)&&!RESTRICTED.includes(status)) errors.push('Invalid rights status for '+file+': '+status);
  const full=path.join(audioDirectory,file);
  if(!fs.existsSync(full)){errors.push('Missing audio: '+file);continue;}
  const hash=crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
  if(hash!==sha256) errors.push('Unreviewed replacement: '+file+' hash changed since rights audit');
  // Direct exact-source proof, or explicit owner attestation that the asset is one
  // of a finite set of sources ALL under the same compatible license.
  const alt=asset.sourceAlternatives;
  const verifiedCC0Set = status==='cc0' && asset.userConfirmedOneOf===true && !asset.sourceUrl &&
   Array.isArray(alt) && alt.length>=2 && alt.every(a=>a.sourceLicense==='cc0' &&
    typeof a.sourceUrl==='string' && a.sourceUrl.startsWith('https://freesound.org/people/') &&
    typeof a.creator==='string' && a.creator.length>0 && typeof a.title==='string' && a.title.length>0);
  if(ACCEPTED.includes(status)&&!((asset.sourceUrl&&asset.creator)||verifiedCC0Set))
   errors.push('Proof/creator or homogeneous owner-confirmed CC0 sources absent for '+file);
  if(asset.userConfirmedOneOf===true&&!verifiedCC0Set)
   errors.push('Unsubstantiated set of owner-confirmed CC0 source alternatives for '+file);
  if(alt!==undefined&&!verifiedCC0Set)
   errors.push('Source alternatives require valid owner attestation and same CC0 license: '+file);
  // Freesound CC0 cannot license copyrighted music picked up inside a recording.
  if(asset.commercialHoldReason!==undefined &&
    (typeof asset.commercialHoldReason!=='string'||!asset.commercialHoldReason.trim()))
   errors.push('Commercial hold must include a clear reason: '+file);
  // A source recording that previously warned about embedded third-party music
  // cannot be silently cleared by deleting its block: require explicit owner
  // attestation scoped to the actual shipped edit and retain the source warning.
  if(asset.originalMusicWarning===true && !asset.commercialHoldReason &&
     !(asset.userAttestedMusicEditedOut===true &&
       typeof asset.attestationScope==='string' && asset.attestationScope.length>50 &&
       typeof asset.attestationDate==='string'))
    errors.push('Third-party source warning cleared without scoped owner statement: '+file);
  // Each embedded OGG must be traceable to its supplied intermediate filename, origin site and license evidence.
  if(typeof asset.originalFilename!=='string'||!asset.originalFilename.trim()) errors.push('Original or supplied audio filename missing for '+file);
  if(typeof asset.sourceSite!=='string'||!asset.sourceSite.trim()) errors.push('Source site missing for '+file);
  if(typeof asset.identificationEvidence!=='string'||!asset.identificationEvidence.trim()) errors.push('Source-to-OGG matching evidence missing for '+file);
  if(asset.licenseUrl!==(LICENSE_URLS[status]||null)) errors.push('License URL does not match rights status for '+file);
  if(Array.isArray(asset.sourceCandidates)) {
   if(status!=='unknown') errors.push('Unconfirmed source candidates must not automatically clear an audio track: '+file);
   for(const c of asset.sourceCandidates) {
    if(c.confirmedAsAsset!==false||typeof c.sourceUrl!=='string'||!c.sourceUrl.startsWith('https://freesound.org/')||!c.creator||!c.title||!c.sourceLicense)
     errors.push('Malformed or improperly confirmed source candidate for '+file);
   }
  }

  if(RESTRICTED.includes(status)||asset.commercialHoldReason)
   blocked.push({file,status,creator:asset.creator,reason:asset.commercialHoldReason||null});
 }
 for(const file of declared) if(!seen.has(file)) errors.push('Manifest audio lacks rights entry: '+file);
 for(const file of disk) if(!seen.has(file)) errors.push('Untracked audio on disk: '+file);
 for(const file of seen) if(!declared.includes(file)) errors.push('Audio in registry missing from manifest: '+file);
 if(commercial&&blocked.length) errors.push(`COMMERCIAL RELEASE BLOCKED: ${blocked.length} audio tracks are not commercially cleared.`);
 return {ok:!errors.length,total:registry.assets.length,verified:registry.assets.length-blocked.length,blocked,errors,reviewedAt:registry.reviewedAt};
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const commercial=process.argv.includes('--commercial')||process.env.BASTION_COMMERCIAL_RELEASE==='1';
 const unsupported=process.argv.filter(arg=>arg.startsWith('--')&&!['--commercial','--json'].includes(arg));
 if(unsupported.length){console.error('Unknown audio rights options: '+unsupported.join(', '));process.exit(2);}
 const result=auditAudioRights({commercial});
 if(process.argv.includes('--json')) console.log(JSON.stringify(result,null,2));
 else {
  console.log(`Audio rights review ${result.reviewedAt}: ${result.verified}/${result.total} tracks have owner-documented commercially usable source rights; ${result.blocked.length} need action before commercial release.`);
  if(result.blocked.length) for(const b of result.blocked) console.log(` - ${b.file}: ${b.status}${b.reason ? ` (third-party hold: ${b.reason})` : ""}`);
  for(const error of result.errors) console.error('ERROR '+error);
 }
 process.exit(result.ok?0:1);
}
