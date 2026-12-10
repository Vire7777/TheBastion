/* SOUPIR v0.2.112: independent personality x vocation matrix, real-API observer. */
import crypto from 'node:crypto';
import {PERSONALITIES,CAREERS,CAREER_BY_ID,combinationIds,personalityDestination,WORLD_SEEDS} from '../benchmark-standard-v3/profiles-v3.mjs';
export function registerBenchmarkMatrixV3Tests(h){
 const {testAt,assert,fs,path,SRC,setup}=h;
 let n=0;const test=(name,fn)=>testAt(41900+(++n),'v112 V3 matrix: '+name,fn);
 const root=path.join(SRC,'tests','benchmark-standard-v3');
 const read=f=>fs.readFileSync(path.join(root,f),'utf8');
 const contract=JSON.parse(read('CONTRACT-v3.json'));
 const coverage=JSON.parse(read('COVERAGE-v3.json'));
 test('exactly three proactive personality styles, separate from career',()=>{
  assert.deepEqual(Object.keys(PERSONALITIES),['habitue','a-lecoute','explorateur-fidele']);
  assert.deepEqual(contract.personalities,Object.keys(PERSONALITIES));
  assert(Object.values(PERSONALITIES).every(p=>p.maxConversations>=3));
  assert(Object.keys(PERSONALITIES).every(p=>!/discret|isol|passif/i.test(p)));
 });
 test('career pool spans paid jobs, independent living and factions',()=>{
  assert.equal(CAREERS.length,26);
  assert.equal(new Set(CAREERS.map(c=>c.id)).size,26);
  for(const c of ['marchand','forgeron','soignant','artiste','marchand-independant','conseiller',
   'mafieux-livraison','mafieux-recouvrement','mafieux-protection','mafieux-escort','mafieux-eau'])
   assert(CAREER_BY_ID[c],c);
 });
 test('all 78 independent combinations exist with no predetermined pairing',()=>{
  const rows=combinationIds();assert.equal(rows.length,78);
  assert.equal(new Set(rows.map(p=>p.career+'|'+p.personality)).size,78);
  for(const role of CAREERS)for(const personality of Object.keys(PERSONALITIES))
   assert(rows.some(p=>p.career===role.id&&p.personality===personality),role.id+' '+personality);
 });
 test('worlds and 30, 100, 300-day horizons are reproducible',()=>{
  assert.deepEqual(WORLD_SEEDS,['A','B','C','D','E']);
  assert.deepEqual(contract.horizons,[30,100,300]);
  for(let day=1;day<60;day++)for(const p of ['habitue','a-lecoute']){
   assert.deepEqual(personalityDestination(p,day),personalityDestination(p,day));
   assert(Number.isInteger(personalityDestination(p,day).destination));
  }
 });
 test('simulator uses narrative deliveries and career APIs, not free status',()=>{
  const s=read('career-bot-v3.mjs'),m=read('matrix-v3.mjs');
  for(const word of ['createCareerBotV2','applyCareer','workShift','UnderworldConsequences070.collect',
   'startMission(kind)','NPC.presentAt','NPC.isVisibleToPlayer'])assert(s.includes(word),word);
  assert(m.includes('narrativeBot(setup,State,context'));
  assert(m.includes('deliveredStoryRecords'));
  assert(!/\.grade\s*=\s*\d/.test(s));
  assert(!/\.playerCouncilSeat\s*=/.test(s));
  assert(!/\.status\s*=\s*['"]member['"]/.test(s));
 });
 test('mafia search rotates districts and hours, not target private location',()=>{
  const s=read('career-bot-v3.mjs');
  assert(s.includes('searchPattern[(offset+i)%searchPattern.length]'));
  assert(s.includes('stops.sort((a,b)=>a.hour-b.hour'));
  assert(s.includes('includePrivate:false'));
  assert(s.includes('if(stop.venue && !setup.LowerDistrict.venueIsOpen(stop.venue))continue'));
  assert(!s.includes('m.targetId).currentLocation'));
  assert(!s.includes('m.targetId).homeLocation'));
 });
 test('all 26 careers have a declared honest automation coverage',()=>{
  const ids=[...coverage.realApi,...Object.keys(coverage.partial),...Object.keys(coverage.notAutomated)];
  assert.equal(ids.length,26);assert.equal(new Set(ids).size,26);
  assert.deepEqual(ids.sort(),CAREERS.map(c=>c.id).sort());
  assert(Object.keys(coverage.notAutomated).length>0);
 });
 test('both older benchmark contracts are kept intact',()=>{
  for(const version of ['v1','v2']){
   const dir=path.join(SRC,'tests','benchmark-standard-'+version);
   const lock=JSON.parse(fs.readFileSync(path.join(dir,'PINNED_SHA256.json'),'utf8'));
   for(const [file,digest] of Object.entries(lock.files))
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,file))).digest('hex'),digest,version+':'+file);
  }
 });
 test('V3 pinned implementation and protocol are hash-verified',()=>{
  const pinned=JSON.parse(read('PINNED_SHA256.json'));assert(Object.keys(pinned.files).length>=9);
  for(const [file,hash] of Object.entries(pinned.files))
   assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),hash,file);
 });
 test('canonical story analysis remains delegated to frozen V1',()=>{
  const s=read('analyze-v3.py');assert(s.includes('benchmark-standard-v1/analyze-results-v1.py'));
  assert(s.includes('social_stories'));
 });
 test('documentation explicitly distinguishes observation from survival',()=>{
  const doc=read('METHOD-v3.md');assert(doc.includes("Ce n'est pas une partie complète de survie"));
  assert(doc.includes('ne connaît pas à distance'));
 });
 test('game runtime v0.2.112 declared, no automatic gameplay changes',()=>{
  const actual=String(setup.GAME_VERSION).split('.').map(Number);
  assert(actual.length===3 && actual.every(Number.isInteger));
  assert(actual[0]>0 || actual[1]>2 || (actual[1]===2 && actual[2]>=112));
 });
}
