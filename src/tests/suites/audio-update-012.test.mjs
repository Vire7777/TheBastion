import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

// Owner-approved recording refresh. Historical issue numbers are preserved in
// old test names, while these tests verify the currently shipped audio bytes.
export function registerAudioUpdate012Tests(h){
  const {testAt,assert,SRC}=h;
  const json=()=>JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
  const entry=file=>json().assets.find(a=>a.file===file);
  const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  testAt(1055.01,'audio update: accepted richwise recording replaces restricted market asset',()=>{
    const a=entry('field-market.ogg');
    assert.equal(a.status,'cc0');
    assert.equal(a.creator,'richwise');
    assert.equal(a.sourceUrl,'https://freesound.org/people/richwise/sounds/497421/');
    assert.equal(a.originalFilename,'497421__richwise__very-busy-bar.wav');
    assert.equal(a.sha256,digest(path.join(SRC,'assets/audio/field-market.ogg')));
    assert.equal(a.sha256,'ebb36bb3199654b16f429be4771bfd9df37447845f6ad1cf001b0f8f6c0c6a3e');
    assert(!a.commercialHoldReason);
  });
  testAt(1055.02,'audio update: retained bar audio is byte identical to prior official source',()=>{
    const a=entry('field-lower-bar.ogg');
    assert.equal(a.sha256,'ba1332c56a59a7450258e3f4b78f9e887e78443486f98aca6aa264e546f945ed');
    assert.equal(a.sha256,digest(path.join(SRC,'assets/audio/field-lower-bar.ogg')));
    assert.equal(a.status,'cc0');
    assert.equal(a.originalMusicWarning,true);
    assert.equal(a.userAttestedMusicEditedOut,true);
    assert.equal(a.attestationDate,'2026-10-30');
    assert(a.attestationScope.includes('No external source-vs-edit waveform comparison'));
    assert(!a.commercialHoldReason);
  });
  testAt(1055.03,'audio update: official runtime credits reflect both in-game sources and licences',()=>{
    const audio=fs.readFileSync(path.join(SRC,'javascript/10-core/11-scene-audio.js'),'utf8');
    assert(audio.includes('richwise / Freesound'));
    assert(audio.includes('CHallSmith / Freesound'));
    assert(audio.includes('richwise/sounds/497421/'));
    assert(audio.includes('CHallSmith/sounds/870550/'));
    assert(!audio.includes('Outdoor Market Thailand')); // generic license renderer may still support NC labels
    assert(!audio.includes('Nakhas: Thai market'));
    assert(audio.includes('market: "assets/audio/field-market.ogg"'));
    assert(audio.includes('lowerBar: "assets/audio/field-lower-bar.ogg"'));
    for(const tag of ['en: Object.freeze','fr: Object.freeze','es: Object.freeze','hu: Object.freeze']) assert(audio.includes(tag));
  });
  testAt(1055.04,'audio update: current provenance records removal but does not invent music proof',()=>{
    const p=fs.readFileSync(path.join(SRC,'PROVENANCE-AUDIO.md'),'utf8');
    const credits=fs.readFileSync(path.join(SRC,'ATTRIBUTIONS-AUDIO.md'),'utf8');
    assert(p.includes('66/66'));
    assert(p.includes('Nakhas')&&p.includes('339434'));
    assert(p.includes('declaration')&&p.includes('jukebox'));
    assert(p.includes('richwise')&&p.includes('497421'));
    assert(credits.includes('non d\'une verification acoustique') || credits.includes('n\'avons pas compare'));
  });
  testAt(1055.05,'audio update: commercial preflight accepts documented licences and attestation',()=>{
    const result=auditAudioRights({commercial:false});
    assert(result.ok,result.errors.join(' | '));
    assert.equal(result.total,68);
    assert.equal(result.verified,68);
    assert.equal(result.blocked.length,0);
  });
  testAt(1055.06,'audio update: gate still rejects a silently replaced field recording',()=>{
    const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-audio-gate-'));
    try {
      const dir=path.join(SRC,'assets/audio');
      for(const file of fs.readdirSync(dir).filter(s=>s.endsWith('.ogg'))){
        const target=path.join(temporary,file);
        if(file==='field-market.ogg') fs.writeFileSync(target,'unreviewed replacement');
        else {
          // Windows refuses symlinks without Developer Mode: copy instead.
          try { fs.symlinkSync(path.join(dir,file),target); }
          catch (error) { if (error.code !== "EPERM") throw error; fs.copyFileSync(path.join(dir,file),target); }
        }
      }
      const result=auditAudioRights({commercial:true,audioDirectory:temporary});
      assert(!result.ok);
      assert(result.errors.some(x=>x.includes('Unreviewed replacement: field-market.ogg')));
    }finally{fs.rmSync(temporary,{force:true,recursive:true});}
  });
}
