import fs from 'node:fs';
import path from 'node:path';
import { auditAudioRights } from '../../build/check-audio-rights.mjs';

export function registerAuditSaveRights201Tests(h) {
 const {testAt,assert,SRC,State,setup,reset}=h;
 testAt(991,'audit rights 201: all runtime audio tracks have immutable reviewed file identities',()=>{
  const checked=auditAudioRights();
  assert(checked.ok,checked.errors.join('; '));
  assert.equal(checked.total,68);
  assert.equal(checked.verified,68);
  assert.equal(checked.blocked.length,0);
 });
 testAt(992,'audit rights 201: restricted old market replaced with CC0 in current build',()=>{
  const result=auditAudioRights({commercial:false});
  assert.equal(result.ok,true,result.errors.join(' | '));
  assert(result.blocked.every(x=>x.file!=="field-market.ogg"));
  const market=JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8')).assets.find(a=>a.file==='field-market.ogg');
  assert.equal(market.status,'cc0');
  assert(market.sourceUrl.includes('richwise/sounds/497421'));
 });
 testAt(993,'audit rights 201: never assume absent Freesound licence or unknown contributor grants commercial rights',()=>{
  const registry=JSON.parse(fs.readFileSync(path.join(SRC,'build/audio-rights.json'),'utf8'));
  for(const name of ['field-square.ogg','field-press.ogg','field-barracks.ogg','field-lower-bar.ogg','field-warehouses.ogg']) {
   assert.equal(registry.assets.find(e=>e.file===name)?.status,'cc0',name);
  }
  const bar=registry.assets.find(e=>e.file==='field-lower-bar.ogg');
  assert.equal(bar.userAttestedMusicEditedOut,true);
  assert.equal(bar.originalMusicWarning,true);
  assert(!bar.commercialHoldReason);
  for(const item of registry.assets.filter(e=>e.status.startsWith('cc-by')))assert(item.creator&&item.sourceUrl);
 });
 testAt(994,'audit F5 201: real-browser harness uses HTTP navigation and unmocked storage',()=>{
  const text=fs.readFileSync(path.join(SRC,'tests/browser-save-reload.mjs'),'utf8');
  assert(text.includes("server.listen(0,'127.0.0.1'"));
  assert(text.includes("await call('Page.reload'"));
  assert(text.includes("Save.slots.save(0"));
  assert(text.includes("Save.slots.load(0"));
  assert(!text.includes('Page.setDocumentContent'));
  assert(!text.includes('Object.defineProperty(window, name'));
 });
 testAt(995,'audit E1 201: save-onSave snapshots actual modal state not stale history',()=>{
  reset({day:4,foodRations:3});
  const save={state:{index:0,history:[{variables:{day:1,foodRations:9}}]}};
  setup.WorldState.set('qaBrowserSaveMarker','save-201');
  setup.Economy.setSupply('foodRations',2);
  setup.SaveSystem.configure();
  h.context.Config.saves.onSave(save);
  assert.equal(save.state.history[0].variables.qaBrowserSaveMarker,'save-201');
  assert.equal(save.state.history[0].variables.foodRations,2);
  assert.equal(save.bastionSaveFormatVersion,3);
  reset();
 });
}
