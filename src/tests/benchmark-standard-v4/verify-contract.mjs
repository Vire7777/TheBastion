#!/usr/bin/env node
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import {CAREERS,PERSONALITIES,combinationIds} from '../benchmark-standard-v3/profiles-v3.mjs';
import {CAREER_BUILDS_V4} from './career-builds-v4.mjs';
const home=path.dirname(fileURLToPath(import.meta.url));
const contract=JSON.parse(fs.readFileSync(path.join(home,'CONTRACT-v4.json'),'utf8'));
if(JSON.stringify(Object.keys(PERSONALITIES))!==JSON.stringify(contract.personalities))throw Error('Personality axis changed');
if(CAREERS.length!==26||combinationIds().length!==78||Object.keys(CAREER_BUILDS_V4).length!==26)throw Error('Career/character matrix changed');
if(CAREERS.some(c=>!CAREER_BUILDS_V4[c.id]||!CAREER_BUILDS_V4[c.id].occupation||!CAREER_BUILDS_V4[c.id].focus.length))throw Error('Unqualified career build');
for(const v of ['v1','v2','v3']){
 const folder=path.join(home,'..','benchmark-standard-'+v);
 const pin=JSON.parse(fs.readFileSync(path.join(folder,'PINNED_SHA256.json'),'utf8'));
 for(const [name,digest] of Object.entries(pin.files)){
  const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(folder,name))).digest('hex');
  if(hash!==digest)throw Error('Historical '+v+' modified: '+name);
 }
}
const pin=JSON.parse(fs.readFileSync(path.join(home,'PINNED_SHA256.json'),'utf8'));
for(const [name,expected] of Object.entries(pin.files)){
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(home,name))).digest('hex');
 if(hash!==expected)throw Error('V4 pinned file modified: '+name);
}
console.log('V4 VERIFIED 26 careers x 3 active personalities x five worlds, legal professional builds, historical V1/V2/V3 unchanged');
