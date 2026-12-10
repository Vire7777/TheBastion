#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {CAREERS,PERSONALITIES,WORLD_SEEDS} from '../benchmark-standard-v3/profiles-v3.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));
const pinned=JSON.parse(fs.readFileSync(path.join(dir,'PINNED_SHA256.json'),'utf8'));
for(const [name,hash] of Object.entries(pinned.files)){
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex');
 if(actual!==hash)throw Error('V6 frozen protocol SHA mismatch '+name);
}
execFileSync(process.execPath,[path.join(dir,'../benchmark-standard-v5/verify-contract.mjs')],{stdio:'ignore'});
if(CAREERS.length!==26||WORLD_SEEDS.length!==5)throw Error('V6 catalogue/world count changed');
for(const id of ['habitue','explorateur-fidele'])if(!PERSONALITIES[id])throw Error('V6 missing personality '+id);
console.log('V6 verified: 26 professions, 2 personalities, 5 worlds, two development policies; V1-V5 unchanged');
