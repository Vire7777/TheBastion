/* Regression for the real Chrome F5 report from v0.1.207.
 * v3 save slots use Config.saves.id; the live SugarCube 2.30 state does NOT.
 */
export function registerAuditSavePersistence208Tests(h) {
 const {testAt,assert,fs,path,SRC,setup,context}=h;
 const makeStore=keys=>{
  const data=new Map(keys.map(([key,value])=>[key,value]));
  return {get length(){return data.size;},key:i=>Array.from(data.keys())[i]??null,
   getItem:key=>data.get(String(key))??null,removeItem:key=>data.delete(String(key)),
   has:key=>data.has(String(key))};
 };
 testAt(1075,'Save 208: actual story namespace is NOT manual-save namespace',()=>{
  assert.equal(setup.SAVE_FORMAT.id,'soupir-the-bastion-save-v3');
  assert.equal(setup.SAVE_FORMAT.sessionStateKey,'soupir-the-bastion.state');
  assert.notEqual(setup.SAVE_FORMAT.sessionStateKey,`${setup.SAVE_FORMAT.id}.state`);
  assert.equal(setup.SAVE_FORMAT.manualStoreKey,'soupir-the-bastion.saves');
 });
 testAt(1076,'Save 208: retiring older slots must preserve the current SugarCube session state',()=>{
  const previousSession=context.sessionStorage,previousLocal=context.localStorage;
  const session=makeStore([
   ['soupir-the-bastion.state','current-state-payload'],
   ['soupir-the-bastion.saves','live-slot-payload'],
   ['soupir-the-bastion-v0-1.state','retired-state-payload'],
   ['soupir-the-bastion-save-v3.state','current-v3-namespaced-other'],
   ['unrelated.state','leave-untouched']]);
  const local=makeStore([
   ['soupir-the-bastion.saves','current-local-slot'],
   ['soupir-the-bastion-save-v3.saves','v3-prefixed-key'],
   ['unrelated.data','leave-untouched']]);
  context.sessionStorage=session;
  context.localStorage=local;
  try {
   assert.equal(setup.SaveSystem.removeRetiredStorageKeys(),1);
   assert.equal(session.getItem('soupir-the-bastion.state'),'current-state-payload');
   assert.equal(session.getItem('soupir-the-bastion.saves'),'live-slot-payload');
   assert.equal(session.getItem('soupir-the-bastion-v0-1.state'),null);
   assert.equal(session.getItem('soupir-the-bastion-save-v3.state'),'current-v3-namespaced-other');
   assert.equal(session.getItem('unrelated.state'),'leave-untouched');
   assert.equal(local.getItem('soupir-the-bastion.saves'),'current-local-slot');
   assert.equal(local.getItem('soupir-the-bastion-save-v3.saves'),'v3-prefixed-key');
   assert.equal(local.getItem('unrelated.data'),'leave-untouched');
  } finally {context.sessionStorage=previousSession;context.localStorage=previousLocal;}
 });
 testAt(1077,'Save 208: real F5 harness reads nonempty story state and no longer expects save-v3',()=>{
  const source=fs.readFileSync(path.join(SRC,'tests/browser-save-reload.mjs'),'utf8');
  assert(source.includes("item.key==='soupir-the-bastion.state'"));
  assert(source.includes('sessionStorage.getItem(key)'));
  assert(source.includes('activeSession.bytes<20'));
  assert(!source.includes("k.includes('save-v3')"));
  assert(source.includes("verified('f5-inventory'"));
  assert(source.includes("verified('cold-restart-slot'"));
 });
}
