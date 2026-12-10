#!/usr/bin/env node
/* This does not replace a true browser F5 on a persistent HTTP origin.
 * It verifies old/new SugarCube storage across independent JavaScript browser
 * processes under emulated storage, including the Android layout/UA. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const html=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'build/SoupirTheBastion.html');
const tempfile=fs.mkdtempSync(path.join(os.tmpdir(),'bastion-fresh-process-'));
const child=path.join(root,'src/tests/browser-fresh-process-storage-006.mjs');
let failures=0;
function run(label,env){
    const result=spawnSync(process.execPath,[child,'--html',html,'--timeout','30000'],{
        cwd:root,env:{...process.env,...env},encoding:'utf8',timeout:70000,
        maxBuffer:5*1024*1024
    });
    const output=[result.stdout||'',result.stderr||''].join('\n');
    console.log(label, 'exit',result.status??'timeout');
    console.log(output.split(/\r?\n/).filter(line=>line.startsWith('PASS ')||line.includes('FAILED')||line.includes('PASSED')||line.includes('ERROR')).join('\n'));
    if(result.status!==0){failures++;console.error(output.slice(-3500));}
}
try{
  for(const mode of ['desktop','mobile']){
    const seed=path.join(tempfile,mode+'.json');
    const mobile=mode==='mobile'?{BASTION_MOBILE_QA:'1'}:{};
    run(`${mode}:save new+legacy`,{...mobile,BASTION_SEED_OUTPUT:seed});
    if(!fs.existsSync(seed))break;
    run(`${mode}:restart with new format`,{...mobile,BASTION_RESTART_SEED_PATH:seed});
    run(`${mode}:restart with legacy format`,{...mobile,BASTION_RESTART_SEED_PATH:seed+'.legacy'});
  }
}finally{fs.rmSync(tempfile,{recursive:true,force:true,maxRetries:3});}
console.log(`Cold-start codec QA: ${failures===0?'PASSED':'FAILED'} (${failures} failed phases; native HTTP F5 and real Android untested)`);
if(failures)process.exitCode=1;
