import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';
import { loadAndValidateManifest, createBundle } from '../../build/javascript-tools.mjs';
import {createRuntime} from '../runtime-fixture.mjs';

const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const records=JSON.parse(fs.readFileSync(path.join(src,'build/audio-rights.json'),'utf8')).assets;
const expected=[['gramophone-new-orleans-nights.ogg','497011','djovan'],['gramophone-night-jazz.ogg','604811','AurecTheme']];
let count=0;
for(const [file,id,creator] of expected){
 const r=records.find(x=>x.file===file); assert(r,file);
 assert.equal(r.status,'pixabay-content');
 assert.equal(r.creator,creator);
 assert(r.sourceUrl.includes(id));
 assert.equal(r.licenseUrl,'https://pixabay.com/service/terms/#license');
 assert(r.standaloneMusicRedistributionForbidden);
 const bytes=fs.readFileSync(path.join(src,'assets/audio',file));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),r.sha256);
 count++;
}
const rights=auditAudioRights({commercial:true});
assert(rights.ok,rights.errors.join(' | '));
assert.equal(rights.blocked.length,0);count++;
const {setup}=createRuntime(createBundle(loadAndValidateManifest()));
for (const [,id] of expected) assert(setup.SceneAudio.CREDITS.some(c=>c.url.includes(id)&&c.license==='Pixabay Content License'));
count++;
console.log(`PASS ${count}/${count}: verified two Pixabay sources and hashes; commercial license gate; in-game credits`);
