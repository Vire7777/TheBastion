/* SOUPIR v0.2.111 — immutable six-persona social/career benchmark. */
import crypto from 'node:crypto';
import {PERSONAS,DESTINATIONS,VISIT_HOURS} from '../benchmark-standard-v2/profiles-v2.mjs';
export function registerBenchmarkProfilesV2Tests(h){
  const {testAt,assert,fs,path,SRC,setup}=h;
  let n=0;
  const test=(label,fn)=>testAt(41800+(++n),'v111 V2 benchmark: '+label,fn);
  const root=path.join(SRC,'tests','benchmark-standard-v2');
  const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
  const ids=Object.keys(PERSONAS);
  test('exactly six requested active profiles',()=>{
    assert.deepEqual(ids,['habitue','explorateur-fidele','a-lecoute','artiste','mafieux','politique']);
  });
  test('isolé and travailleur discret are excluded, as are obsolete extras',()=>{
    for(const id of ['isole','travailleur-discret','explorateur','mixte'])
      assert.equal(PERSONAS[id],undefined);
  });
  test('all six can follow deterministic social routes',()=>{
    assert.deepEqual(VISIT_HOURS,[8,12,16,19]);
    for(const p of ids){
      assert(PERSONAS[p].maxConversations>0);
      if(p==='explorateur-fidele')continue;
      for(let day=1;day<=35;day++){
        const place=DESTINATIONS(p,day);
        assert(Number.isInteger(place)&&place>0,`${p} day ${day}`);
        assert.equal(DESTINATIONS(p,day),DESTINATIONS(p,day));
      }
    }
  });
  test('specialised profiles have three distinct declared careers',()=>{
    assert.deepEqual(ids.slice(-3).map(p=>PERSONAS[p].role),['artist','mafia','politics']);
    assert(ids.slice(0,3).every(p=>PERSONAS[p].role==='none'));
  });
  test('real gameplay career APIs and observation contract are used',()=>{
    const s=read('career-bot-v2.mjs'),social=read('social-100d-v2.mjs');
    for(const name of ['Art107','UnderworldRecruitment072','UnderworldCareer069','CouncilCivic088','CouncilSuccession094'])assert(s.includes(name),name);
    for(const name of ['U.join()','U.deliverCourier(person)','V.serve(action)','A.craft(recipe)','A.offer(w.id,kind)'])assert(s.includes(name),name);
    assert(social.includes('narrativeBot(setup,State,context'));
    assert(social.includes('deliveredStoryRecords'));
  });
  test('no simulator writes a free career rank, seat, result or art stock',()=>{
    const s=read('career-bot-v2.mjs');
    assert(!/\.status\s*=\s*['"]member['"]/.test(s));
    assert(!/\.grade\s*=\s*\d/.test(s));
    assert(!/\.playerCouncilSeat\s*=/.test(s));
    assert(!/\.stocks?\s*=/.test(s));
    assert(s.includes('canCraft')&&s.includes('canStand'));
  });
  test('V2 pinned SHA-256 contract is verified for every registered file',()=>{
    const manifest=JSON.parse(read('PINNED_SHA256.json'));
    assert(Object.keys(manifest.files).length>=7);
    for(const [file,digest] of Object.entries(manifest.files)){
      const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
      assert.equal(actual,digest,file);
    }
  });
  test('legacy V1 pinned SHA-256 contract remains intact',()=>{
    const r=path.join(SRC,'tests','benchmark-standard-v1');
    const legacy=JSON.parse(fs.readFileSync(path.join(r,'PINNED_SHA256.json'),'utf8'));
    assert(Object.keys(legacy.files).length>=7);
    for(const [file,digest] of Object.entries(legacy.files)){
      const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(r,file))).digest('hex');
      assert.equal(actual,digest,file);
    }
  });
  test('V2 documentation warns that social tests do not prove survival',()=>{
    const doc=read('METHOD-v2.md');
    assert(doc.includes('NON d\'un test économique complet de survie'));
    assert(doc.includes('aucun membre, promotion, stock, succès, siège ou connaissance gratuite'));
  });
  test('historical V2 contract remains pinned after newer game versions',()=>{
    const contract=JSON.parse(read('PROFILES_AND_CONTRACT.json'));
    assert.equal(contract.protocolId,'SOUPIR_BENCHMARK_STANDARD_V2_2026-11-10');
    const [major,minor,patch]=setup.GAME_VERSION.split('.').map(Number);
    assert(major>0 || minor>2 || (minor===2 && patch>=111), "benchmark requires game version 0.2.111 or later");
  });
}
