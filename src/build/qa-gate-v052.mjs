#!/usr/bin/env node
/* Reproducible development release gate. Platform claims require separate
 * native HTTP / Android certification; passing this gate cannot imply them. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2);
const full=args.includes('--full');
const native=args.includes('--native');
function value(flag){const i=args.indexOf(flag);return i>=0?args[i+1]:null;}
const html=value('--html');
const actualVersion=JSON.parse(fs.readFileSync(path.join(SRC,'version.json'),'utf8')).gameVersion;
const reportPath=value('--report');
const recognized=['--full','--native','--html','--report'];
for(let i=0;i<args.length;i++){
    if(!recognized.includes(args[i]))throw Error(`Unknown argument ${args[i]}`);
    if(['--html','--report'].includes(args[i])){if(!args[++i])throw Error('Missing value');}
}
if(native&&!html)throw Error('--native requires --html to specify the compiled game.');
const checks=[];
function run(name,script,params=[],extraEnv={}){
    const started=Date.now();
    const command=process.execPath;
    const result=spawnSync(command,[path.join(SRC,script),...params],{
        cwd:path.dirname(SRC),env:{...process.env,...extraEnv},encoding:'utf8',maxBuffer:25*1024*1024,timeout:600000
    });
    const status=result.error?'error':result.status===0?'passed':'failed';
    checks.push({name,status,elapsedMs:Date.now()-started,script,arguments:params,
        exitCode:result.status,error:result.error?.message||null,
        output:(result.stdout||'').slice(-7000),stderr:(result.stderr||'').slice(-4000)});
    console.log(`${status==='passed'?'PASS':'FAIL'} ${name}`);
    if(status!=='passed')console.error((result.stderr||result.stdout||result.error?.message||'').slice(-2500));
    return status==='passed';
}
run('module-manifest','build/validate-javascript.mjs');
run('event-route-audit','build/audit-event-routes.mjs');
run('book-library','build/validate-book-library.mjs');
run('audio-license-register','build/check-audio-rights.mjs');
run('v052-runtime-contracts','tests/run-tests.mjs',[],{TEST_FILTER:'v052 quality gate'});
run('v053-social-link-contracts','tests/run-tests.mjs',[],{TEST_FILTER:'v053 resident memory'});
if(full){
    // Enumerate shards explicitly; one full suite means every logical test is
    // included once, even if the project suite cannot run in one Node process.
    for(let index=0;index<16;index++){
        run(`regression-shard-${index+1}-of-16`,'tests/run-tests.mjs',[],{
            TEST_SHARD_COUNT:'16',TEST_SHARD_INDEX:String(index)
        });
    }
}
if(html){
    run('chromium-isolated-smoke','tests/browser-smoke-isolated.mjs',
        ['--html',path.resolve(html),'--expect-version',actualVersion]);
}
if(native){
    run('native-http-reload','tests/browser-save-reload.mjs',
        ['--html',path.resolve(html),'--expect-version',actualVersion]);
}
const result={version:actualVersion,date:new Date().toISOString(),
    qualification:'development-QA-only; HTTP/Android uncertified unless separately tested',
    fullNodeSuiteRequested:full,chromiumSmokeRequested:Boolean(html),nativeHttpRequested:native,
    summary:{passed:checks.filter(c=>c.status==='passed').length,failed:checks.filter(c=>c.status!=='passed').length},checks};
if(reportPath){fs.mkdirSync(path.dirname(path.resolve(reportPath)),{recursive:true});fs.writeFileSync(path.resolve(reportPath),JSON.stringify(result,null,2)+'\n');}
console.log(`QA gate: ${result.summary.passed} pass, ${result.summary.failed} fail`);
if(result.summary.failed)process.exit(1);
