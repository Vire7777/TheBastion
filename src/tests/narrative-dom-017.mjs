#!/usr/bin/env node
/* One grounded afterlife story rendered through the real conversation UI.
   This uses fixture DOM, not Chromium; the full browser smoke runs separately. */
import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
State.variables=baseVariables(setup,{day:2,hour:9,minute:0,locationId:4,bastionMapSeen:true,
 rngState:{version:1,seed:'real-conversation-dom-017',counters:{},persistent:{}}});
setup.NPC.ensurePopulation();
const Y=setup.YouthLives,A=setup.NarrativeAftermath;
const pair=Y.candidates(2)[0];assert(pair);
const ep=Y.start(pair.a,pair.b,'blame');assert(ep);
const previousYRoll=Y.roll,previousARoll=A.roll;
Y.roll=()=>0.99;A.roll=()=>0;
try{
 setup.WorldState.setClock(ep.nextDay,12,0);
 assert(Y.advanceEpisode(ep,ep.nextDay));
 setup.WorldState.setClock(35,16,0);
 assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
 setup.NPC.beginConversation(pair.b);
 // Physical presence/availability are set explicitly, only to isolate the
 // conversation renderer; nobody is invented and the event is real.
 pair.b.state.currentLocation=4;pair.b.state.currentVenue=null;
 const wasVisible=setup.GameModal.conversationPersonVisible;
 const wasAvailable=setup.NPC.conversationAvailability;
 setup.GameModal.conversationPersonVisible=()=>true;
 setup.NPC.conversationAvailability=()=>({available:true});
 try{
  const content=context.document.createElement('div');
  setup.GameModal.renderConversationContent(content,pair.b,
   {text:'ordinary topic',_ordinaryTopic247:'wellbeing'},false,4,()=>{});
  const opening=content.children.find(x=>x.className==='conversation-opening');
  assert(opening,'actual conversation DOM paragraph');
  assert(opening.textContent.includes(pair.a.firstName),'personal fact reached visible text');
  assert(setup.EventLedger.knows(ep.lastEventId,'player'),'knowledge committed only after rendering');
  const heard=A.state().heard;
  assert(Object.keys(heard).some(key=>key.includes(ep.id)),'observed day-35 account is stored');
  console.log(JSON.stringify({version:setup.GAME_VERSION,day:35,episode:ep.id,
   delayedDays:35-ep.day,kind:ep.outcome,
   visibleText:opening.textContent,learnedAfterRender:true},null,2));
 }finally{
  setup.GameModal.conversationPersonVisible=wasVisible;
  setup.NPC.conversationAvailability=wasAvailable;
 }
}finally{Y.roll=previousYRoll;A.roll=previousARoll;}
