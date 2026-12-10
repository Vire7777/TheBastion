#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { CAREERS } from '../benchmark-standard-v3/profiles-v3.mjs';
import { execFileSync } from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url));
const contract=JSON.parse(fs.readFileSync(path.join(dir,'PINNED_SHA256.json'),'utf8'));
for(const [name,hash] of Object.entries(contract.files)){
 const found=crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex');
 if(found!==hash)throw Error('V5 SHA256 mismatch '+name);
}
for(const v of ['v1','v2','v3','v4'])execFileSync(process.execPath,[path.join(dir,`../benchmark-standard-${v}/verify-contract.mjs`)],{stdio:'ignore'});
if(CAREERS.length!==26)throw Error('V5 career catalogue mismatch');
console.log('V5 VERIFIED '+CAREERS.length+' careers x 2 personalities x 5 worlds; V1–V4 unchanged');
