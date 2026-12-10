/* Regression for a REAL Windows Chrome HTTP/F5 report (v0.1.208):
   http-boot, session-state-key, inventory-click, f5-inventory and manual-save
   passed, but the manual slot vanished after F5. SugarCube 2.30 stores manual
   slots in <Story.domId>.saves even when Config.saves.id is a v3 payload id. */
export function registerAuditSavePersistence209Tests(h) {
 const {testAt,assert,fs,path,SRC,setup,context}=h;
 function store(entries) {
  const data=new Map(entries);
  return {get length(){return data.size;},key:index=>Array.from(data.keys())[index]??null,
   getItem:key=>data.get(key)??null,
   setItem:(key,value)=>data.set(key,String(value)),
   removeItem:key=>data.delete(key),snapshot:()=>Object.fromEntries(data)};
 }
 testAt(1078,'Save 209: a v3 manual slot stored at Story.domId.saves must never be deleted by physical-key retirement',()=>{
  const beforeLocal=context.localStorage,beforeSession=context.sessionStorage;
  const local=store([['soupir-the-bastion.saves','real-sugarcube-v3-slots'],
   ['soupir-the-bastion-save-v2.saves','retired-v2-slots'],
   ['soupir-the-bastion-v0-1.saves','retired-v01-slots']]);
  const session=store([['soupir-the-bastion.state','real-sugarcube-v3-session'],
   ['soupir-the-bastion-v0-0.state','retired-v00-session']]);
  context.localStorage=local;context.sessionStorage=session;
  try {
   assert.equal(setup.SaveSystem.removeRetiredStorageKeys(),3);
   assert.equal(local.getItem('soupir-the-bastion.saves'),'real-sugarcube-v3-slots');
   assert.equal(session.getItem('soupir-the-bastion.state'),'real-sugarcube-v3-session');
   for(const key of ['soupir-the-bastion-save-v2.saves','soupir-the-bastion-v0-1.saves'])
    assert.equal(local.getItem(key),null);
   assert.equal(session.getItem('soupir-the-bastion-v0-0.state'),null);
  } finally {context.localStorage=beforeLocal;context.sessionStorage=beforeSession;}
 });
 testAt(1079,'Save 209: preserve a current v3 slot, but remove retired saves INSIDE the shared SugarCube container',()=>{
  const previousLocal=context.localStorage,previousSession=context.sessionStorage,previousSave=context.Save;
  const local=store([['soupir-the-bastion.saves','serialized-slots']]);
  const deleted=[];
  const slots=[{id:'soupir-the-bastion-save-v3'},
   {id:'soupir-the-bastion-save-v2'},
   {id:'soupir-the-bastion'}];
  context.localStorage=local;context.sessionStorage=store([]);
  context.Save={slots:{length:slots.length,has:index=>!!slots[index],
   get:index=>slots[index],delete:index=>{deleted.push(index);slots[index]=null;return true;}},
   autosave:{has:()=>false}};
  try {
   assert.equal(setup.SaveSystem.removeIncompatibleBrowserSaves(),2);
   assert.deepEqual(deleted,[2,1]);
   assert.equal(slots[0].id,setup.SAVE_FORMAT.id);
   assert.equal(local.getItem('soupir-the-bastion.saves'),'serialized-slots');
  } finally {context.localStorage=previousLocal;context.sessionStorage=previousSession;context.Save=previousSave;}
 });
 testAt(1080,'Save 209: cleanup is idempotent for restored current v3 browser storage',()=>{
  const beforeLocal=context.localStorage,beforeSession=context.sessionStorage;
  const local=store([['soupir-the-bastion.saves','unchanged']]);
  const session=store([['soupir-the-bastion.state','unchanged-session']]);
  context.localStorage=local;context.sessionStorage=session;
  try {
   for(let i=0;i<3;i++)assert.equal(setup.SaveSystem.removeRetiredStorageKeys(),0);
   assert.equal(local.getItem('soupir-the-bastion.saves'),'unchanged');
   assert.equal(session.getItem('soupir-the-bastion.state'),'unchanged-session');
  } finally {context.localStorage=beforeLocal;context.sessionStorage=beforeSession;}
 });
 testAt(1081,'Save 209: Windows F5 test checks the REAL localStorage save container and its slot id',()=>{
  const source=fs.readFileSync(path.join(SRC,'tests/browser-save-reload.mjs'),'utf8');
  for(const fragment of ["localStorage.getItem(storeKey)","const storeKey='soupir-the-bastion.saves'",
   'saved.slotId!==saved.configuredId','saved.saveStoreBytes<20',"verified('f5-slot-load'",
   "verified('cold-restart-slot'"])assert(source.includes(fragment),`Missing browser assertion: ${fragment}`);
  assert.equal(setup.SAVE_FORMAT.manualStoreKey,'soupir-the-bastion.saves');
 });
}
