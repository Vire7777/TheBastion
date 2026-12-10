/* v207: do not conflate live SugarCube save hooks with genuine browser F5.
 * The real browser requires an HTTP origin and no Web Storage mocks. */
export function registerAuditSavePersistence207Tests(h) {
 const {testAt,assert,fs,path,SRC,State,setup,context,reset,resetExpeditionWorld}=h;
 const clone=value=>JSON.parse(JSON.stringify(value));
 const fill=()=>{
  resetExpeditionWorld({day:4,hour:11,minute:15,locationId:4,foodRations:4});
  const people=setup.NPC.ensurePopulation();
  const person=people.find(p=>p&&p.playerRelation&&typeof p.playerRelation==='object');
  assert(person&&person.id,'expected a persistent NPC with a player relation');
  return {people,person};
 };
 testAt(1070,'Save persistence 207: live NPC and inventory changes survive onSave snapshot and onLoad',()=>{
  const {people,person}=fill();
  setup.WorldState.set('qaBrowserSaveMarker','v207-modal-choice');
  setup.Economy.setSupply('foodRations',3);
  person.playerRelation.affinity=27;
  const profile=clone(setup.NPC.ensureAppearancePreferences(person));
  const rng=clone(State.variables.rngState);
  const save={state:{index:0,history:[{title:'BastionCentralSquare',variables:{foodRations:999,npcPopulation:[]}}]}};
  context.Config.saves.onSave(save);
  const saved=save.state.history[0].variables;
  assert.equal(saved.foodRations,3);
  assert.equal(saved.qaBrowserSaveMarker,'v207-modal-choice');
  assert.equal(saved.npcPopulation.length,setup.NPC.POPULATION_SIZE);
  assert.equal(saved.npcPopulation.find(p=>p.id===person.id).playerRelation.affinity,27);
  assert.deepEqual(clone(saved.rngState),rng);
  assert.equal(save.bastionSaveFormatVersion,3);
  assert.deepEqual(clone(setup.NPC.ensureAppearancePreferences(person)),profile);
  reset({npcPopulation:[],foodRations:0});
  context.Config.saves.onLoad(save);
  State.variables=clone(saved);
  const loaded=setup.NPC.ensurePopulation().find(p=>p.id===person.id);
  assert.equal(setup.Economy.supply('foodRations'),3);
  assert.equal(setup.WorldState.get('qaBrowserSaveMarker',''),'v207-modal-choice');
  assert.equal(loaded.playerRelation.affinity,27);
  assert.deepEqual(clone(setup.NPC.ensureAppearancePreferences(loaded)),profile);
  assert.deepEqual(clone(State.variables.rngState),rng);
 });
 testAt(1071,'Save persistence 207: one manual-save snapshot cannot be rewritten by later live actions',()=>{
  const {person}=fill();
  person.playerRelation.affinity=5;
  setup.WorldState.set('qaBrowserSaveMarker','older-slot');
  const a={state:{index:0,history:[{title:'BastionCentralSquare',variables:{}}]}};
  context.Config.saves.onSave(a);
  person.playerRelation.affinity=19;
  setup.WorldState.set('qaBrowserSaveMarker','newer-slot');
  const b={state:{index:0,history:[{title:'BastionCentralSquare',variables:{}}]}};
  context.Config.saves.onSave(b);
  assert.equal(a.state.history[0].variables.qaBrowserSaveMarker,'older-slot');
  assert.equal(a.state.history[0].variables.npcPopulation.find(p=>p.id===person.id).playerRelation.affinity,5);
  assert.equal(b.state.history[0].variables.qaBrowserSaveMarker,'newer-slot');
  assert.equal(b.state.history[0].variables.npcPopulation.find(p=>p.id===person.id).playerRelation.affinity,19);
 });
 testAt(1072,'Save persistence 207: HTTP harness uses real reloads, native storage, and persistent Chrome profile',()=>{
  const script=fs.readFileSync(path.join(SRC,'tests/browser-save-reload.mjs'),'utf8');
  for(const required of ['server.listen(0,\'127.0.0.1\'','Page.reload','Save.slots.save(0','Save.slots.load(0',
      'sessionStorage','localStorage','stopBrowser();',"'cold-restart-slot'", "'f5-npc'",'--report']) {
    assert(script.includes(required),'missing real browser checkpoint: '+required);
  }
  assert(!script.includes('Page.setDocumentContent'));
  assert(!script.includes('Object.defineProperty(window, name'));
 });
 testAt(1073,'Save persistence 207: cleanup cannot suppress a real browser policy error',()=>{
  const script=fs.readFileSync(path.join(SRC,'tests/browser-save-reload.mjs'),'utf8');
  assert(script.includes("report.error.includes('PERSISTENT_ORIGIN_UNAVAILABLE')"));
  assert(script.includes("await stopBrowser();"));
  assert(script.includes("maxRetries:12,retryDelay:250"));
  assert(script.includes("if(opt.report)"));
  assert(script.includes("report.result='failed'"));
 });
 testAt(1074,'Save persistence 207: user Android checklist acknowledges session lifetime and v3 migration',()=>{
  const text=fs.readFileSync(path.join(SRC,'tests/ANDROID-SAUVEGARDES-QA-v207.md'),'utf8');
  for(const word of ['sessionStorage','sauvegarde manuelle','mise a jour','arret force','v3','NON EXECUTE']){
    assert(text.includes(word),'Android instructions missing: '+word);
  }
 });
}
