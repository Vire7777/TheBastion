#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(readFileSync(join(root,'PINNED_SHA256.json'),'utf8'));
for(const [file,expected] of Object.entries(manifest.files)){
  const actual=createHash('sha256').update(readFileSync(join(root,file))).digest('hex');
  if(actual!==expected)throw Error(`PROTOCOL V1 CHANGED: ${file}`);
}
console.log('PROTOCOL V1 SHA256 VERIFIED',Object.keys(manifest.files).length,'files');
