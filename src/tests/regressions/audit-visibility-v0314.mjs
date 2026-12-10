import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {context,setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
const checks=[];
function check(name,fn){fn();checks.push(name)}
function contentText(node){return [String(node?.textContent||""),...(node?.children||[]).map(contentText)].join(" ")}
const reset=(day=4,hour=11)=>{
  State.variables=baseVariables(setup,{day,hour,minute:0,locationId:11,money:90,bastionMapSeen:true,npcPopulation:[]});
  State.passage='BastionCouncilHouse';
  setup.World.ensure();
  setup.NPC.ensurePopulation();
};
reset();
check('institutional notice appears on council board and becomes known only when read',()=>{
 const C=setup.CouncilHouse;
 const factId='test-published-v0314';
 C.publicNotice103(factId,'vacancy',null,9);
 const fact=setup.Rumours.activePublishedFacts().find(f=>f.id==='council-public103:'+factId);
 assert(fact);
 assert.equal(setup.Rumours.knowledge(fact.id),null);
 const host=context.document.createElement('div');
 C.renderPublicCouncilInfo(host);
 const out=contentText(host);
 assert(out.includes(setup.t('council.publicBoard.title')) || out.includes(setup.t('council.notice103.vacancy')),out.slice(0,250));
 assert(out.includes(setup.t('council.notice103.vacancy')),out.slice(0,400));
 assert(setup.Rumours.knowledge(fact.id));
});
check('weekly scheduled appearances use actual councillor seats',()=>{
 const council=setup.CouncilHouse.ensurePolitics();
 assert(council.councilIds.length>0);
 const host=context.document.createElement('div');
 setup.CouncilHouse.renderPublicCouncilInfo(host);
 const member=setup.NPC.personById(council.councilIds[0]);
 const descendants=node=>[node,...(node.children||[]).flatMap(descendants)];
 const button=descendants(host).find(node=>String(node.className).includes('councillors-open-376'));
 assert(button,'Missing councillor list button');
 assert(!contentText(host).includes(setup.NPC.revealPublicName(member)),'Schedule must not be inline');
 const open=setup.GameModal.open;
 let rendered=null;
 try {
  setup.GameModal.open=(title,render,kind,onClose,options)=>{
   assert.equal(kind,'public-list-modal-376');assert(options.readOnly);
   rendered=context.document.createElement('div');render(rendered);return true;
  };
  setup.DistrictUI._timedActionUntil248=0;
  button.click();
  assert(rendered,'Click must open the list');
  assert(contentText(rendered).includes(setup.NPC.revealPublicName(member)));
 } finally {setup.GameModal.open=open;}
});
check('all new Council translations exist',()=>{
 for(const lang of ['fr','en','es','hu'])for(const key of ['council.publicBoard.title','council.permanence.title','council.notice103.vote','council.notice103.petition','council.leadership096.coalition.needSupport'])
  assert(setup.translations[lang][key],`${lang}: ${key}`);
});
check('coalition explanation is visible to a seated player without changing votes',()=>{
 const p=setup.CouncilHouse.ensurePolitics();p.playerCouncilSeat=true;p.chairId=p.councilIds[0];
 const host=context.document.createElement('div');
 setup.CouncilLeadership.render(host,p);
 assert(contentText(host).includes(setup.t('council.leadership096.coalition.needSupport')));
});
check('exact next possible boss visit is based on the real 13-day schedule',()=>{
 reset(3,20);
 assert.equal(setup.UnderworldEthos.nextGamingVisitDay(),4);
 reset(4,23);
 assert.equal(setup.UnderworldEthos.nextGamingVisitDay(),17);
});
check('gambling result is routed to gaming panel, not the district page',()=>{
 reset(4,19);
 const E=setup.UnderworldEthos;
 E.setGamingResult('underworld071.track.found','good');
 assert.equal(setup.UpperDistrict.ensure().gaming.lastResult.key,'underworld071.track.found');
 assert.notEqual(setup.UpperDistrict.ensure().lastResult?.key,'underworld071.track.found');
});
check('plural normalization works in all three relevant languages',()=>{
 const old=setup.getLanguage;
 try {for(const [lang,pat] of [['fr',/1 jeton\b/],['en',/1 token\b/],['es',/1 ficha\b/]]) {
  setup.getLanguage=()=>lang;
  const v=setup.t('central.market.itemDetails',{price:1,stock:2});
  assert(pat.test(v),lang+': '+v);
 }}finally{setup.getLanguage=old}
});
check('beta errors redact Windows paths containing spaces and UNC paths',()=>{
 const B=setup.BetaTelemetry;
 assert(B && typeof B.cleanError==='function');
 const text=B.cleanError('Uncaught at C:\\Users\\John Doe\\My Project\\main.js:48 or \\\\SERVER\\home share\\Dupont Nom\\file.js:40');
 assert(!text.includes('John Doe')&&!text.includes('Dupont Nom'),text);
});
console.log(`PASS ${checks.length}/${checks.length}: ${checks.join('; ')}`);
