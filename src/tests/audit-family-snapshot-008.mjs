#!/usr/bin/env node
/* v0.2.008: independent structural audit of a completed real WorldTimeHooks state.
 * Intended for JSON checkpoints written by demography-long-audit-002.mjs. */
import fs from 'node:fs';
import path from 'node:path';
const input=process.argv[2];
if(!input) {console.error('Usage: node src/tests/audit-family-snapshot-008.mjs qa/demography-checkpoint.json'); process.exit(2);}
const checkpoint=JSON.parse(fs.readFileSync(input,'utf8'));
const population=checkpoint.variables?.npcPopulation || [];
const byId=new Map(population.map(p=>[p.id,p]));
const alive=population.filter(p=>p.alive!==false);
const errors=[];let bereavements=0,parents=0,guardians=0,wards=0,immigrantFamilies=new Set();
const roles=(person,target)=>new Set((person.socialLinks||[]).filter(l=>l.targetId===target).flatMap(l=>l.roles||[]));
for(const p of alive) {
    if(p.immigrant) immigrantFamilies.add(p.immigrant.familyId);
    for(const loss of p.state?.burnerLosses||[]) {
        const missing=byId.get(loss.personId);
        if(!missing || missing.alive!==false) {errors.push(`${p.id}: unconfirmed loss ${loss.personId}`);continue;}
        const r=roles(p,missing.id);
        if(![...r].some(role=>['parent','child','guardian','ward','sibling','partner','spouse','missingPartner'].includes(role)))
            errors.push(`${p.id}: loss of ${missing.id} without direct role`);
        if(loss.memberRole==='parent') {parents++;if(!r.has('parent')) errors.push(`${p.id}: false parent of ${missing.id}`);}
        if(loss.memberRole==='guardian') {guardians++;if(!r.has('guardian')) errors.push(`${p.id}: false guardian of ${missing.id}`);}
        if(loss.memberRole==='ward') {wards++;if(!r.has('ward')) errors.push(`${p.id}: false ward of ${missing.id}`);}
        bereavements++;
    }
    if(p.immigrant && p.age<18){
        const other=alive.filter(q=>q.id!==p.id && q.familyId===p.familyId);
        const actualParents=other.filter(q=>roles(q,p.id).has('parent'));
        if(actualParents.length>2) errors.push(`${p.id}: too many parents`);
        for (const parent of actualParents) {
            if(!roles(p,parent.id).has('child')) errors.push(`${p.id}: parent without reciprocal link`);
            if(parent.age<p.age+17) errors.push(`${p.id}: too young parent ${parent.id}`);
        }
        if(p.immigrant.kind==='guardian') {
            if(actualParents.length) errors.push(`${p.id}: guardian household has invented parent`);
            if (other.some(q=>q.age>=18) && !other.some(q=>roles(q,p.id).has('guardian')))
                errors.push(`${p.id}: guardian without guardian link`);
        }
        if(['singleParent','couple'].includes(p.immigrant.kind) && other.some(q=>q.age>=18)
            && actualParents.length===0) errors.push(`${p.id}: living parent household without parent link`);
    }
}
const result={day:checkpoint.day,version:checkpoint.version,seed:checkpoint.seed,
 living:alive.length,archived:population.length-alive.length,immigrantFamilies:immigrantFamilies.size,
 bereavements,parents,guardians,wards,errors};
console.log(JSON.stringify(result,null,2));
if(errors.length) process.exitCode=1;
