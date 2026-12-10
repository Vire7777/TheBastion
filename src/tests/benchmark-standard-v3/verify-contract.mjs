#!/usr/bin/env node
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import {CAREERS,PERSONALITIES,combinationIds} from './profiles-v3.mjs';
const home=path.dirname(fileURLToPath(import.meta.url));
const contract=JSON.parse(fs.readFileSync(path.join(home,'CONTRACT-v3.json'),'utf8'));
if(JSON.stringify(Object.keys(PERSONALITIES))!==JSON.stringify(contract.personalities))throw Error('Wrong active personalities');
if(CAREERS.length!==contract.careerCount||combinationIds().length!==contract.matrixCountPerWorld)throw Error('Career matrix changed');
if(CAREERS.some(c=>/isol|discret|passif/i.test(c.id))||Object.keys(PERSONALITIES).some(p=>/isol|discret|passif/i.test(p)))throw Error('Forbidden passive profile');
if(new Set(CAREERS.map(c=>c.id)).size!==CAREERS.length)throw Error('Duplicate career ID');
const coverage=JSON.parse(fs.readFileSync(path.join(home,'COVERAGE-v3.json'),'utf8'));
const assigned=[...coverage.realApi,...Object.keys(coverage.partial),...Object.keys(coverage.notAutomated)];
if(assigned.length!==CAREERS.length || new Set(assigned).size!==CAREERS.length ||
  assigned.some(id=>!CAREERS.some(c=>c.id===id)))throw Error('Every career must have exactly one explicit automation-coverage status');
if(Object.values(PERSONALITIES).some(p=>p.maxConversations<3))throw Error('A V3 personality is not sufficiently active socially');
const pin=JSON.parse(fs.readFileSync(path.join(home,'PINNED_SHA256.json'),'utf8'));
for(const [name,hash] of Object.entries(pin.files)){
 const found=crypto.createHash('sha256').update(fs.readFileSync(path.join(home,name))).digest('hex');
 if(found!==hash)throw Error(`Changed immutable V3 file: ${name}`);
}
console.log('V3 matrix verified:',CAREERS.length,'careers x',Object.keys(PERSONALITIES).length,'personalities =',combinationIds().length,'combinations per world');
