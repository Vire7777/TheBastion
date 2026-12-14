#!/usr/bin/env node
/* v020: Reproducible 60-day narrative observer with visible spontaneous cues. Blind visits are driven by a fixed
 * public route, not secret plot state. A separate guided fixture at the end
 * proves the two-person UI sequence but is NOT counted as blind discovery. */
import fs from 'node:fs';
import path from 'node:path';
import {loadAndValidateManifest, createBundle} from '../build/javascript-tools.mjs';
import {createRuntime, baseVariables} from './runtime-fixture.mjs';
const args=process.argv.slice(2);
const opt=(key,defaultValue)=>args.includes(key)?args[args.indexOf(key)+1]:defaultValue;
const seed=String(opt('--seed','v019-observer-1'));
const policy=String(opt('--policy','curious'));
if (!['curious','routine'].includes(policy)) throw new Error('Unknown observer policy');
const endDay=Math.min(90,Math.max(30,Number(opt('--days','60'))));
const output=path.resolve(opt('--output','/mnt/data/SOUPIR_v020_player_path.json'));
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
State.variables=baseVariables(setup,{day:1,hour:7,minute:0,locationId:4,bastionMapSeen:true,
 rngState:{version:1,seed,counters:{},persistent:{}}});
setup.BurnerPopulation.onTimeStep();
setup.Mentors.ensureAssignments();
const A=setup.NarrativeAftermath,P=setup.TwoPerspectives,Y=setup.YouthLives,D=setup.NarrativeDiscovery,W=setup.WitnessTrails;
const events=[],errors=[];
const stats={version:setup.GAME_VERSION,seed,days:endDay,mode:'public-route visits + visible leads followed locally; separate guided fixture never counted as blind',
 policy,conversations:0,topics:0,openings:0,cues:0,followupsAsked:0,groundedCues:0,groundedFollowups:0,bystanderNotices:0,firsthandFromFollowups:0,spontaneousSecondPerspectives:0,directYouthAccounts:0,firsthand:0,secondPerspectives:0,
 youthStories:0,mentorStories:0,observedYouth:0,episodes:0,leadsHeard:0,leadVisits:0,secondWitnessEncounters:0,errors,route:[],guided:null};
const prevA=A.observeDisplayed,prevP=P.observeDisplayed,prevHint=P.hint,prevY=Y.observeDisplayed;
let lastHint=null;
A.observeDisplayed=function(...a){const ok=prevA.apply(this,a);if(ok){stats.firsthand++;
 if(a[0]?._npcAftermath017?.type==='youth')stats.youthStories++;
 if(a[0]?._npcAftermath017?.type==='mentor')stats.mentorStories++;}return ok;};
P.observeDisplayed=function(...a){const ok=prevP.apply(this,a);if(ok)stats.secondPerspectives++;return ok;};
P.hint=function(...a){const hint=prevHint.apply(this,a);if(hint){stats.cues++;lastHint={personId:a[0]?.id,text:hint};}return hint;};
Y.observeDisplayed=function(...a){const ok=prevY.apply(this,a);if(ok&&a[0]?._youth209?.phase==='account')stats.directYouthAccounts++;return ok;};
function render(person,response,continuing,location){
 const root=context.document.createElement('div');
 setup.GameModal.renderConversationContent(root,person,response,continuing,location,()=>{});
 return root.children.find(child=>child.className==='conversation-opening')?.textContent||'';
}
function visit(person,location){
 try{
  if(!setup.NPC.conversationAvailability(person).available)return;
  const open=setup.GameModal.prepareConversation(person,
    {text:setup.NPC.conversationOpening(person)},false,location);
  const opening=render(person,open,false,location);
  if(!opening)return;
  stats.conversations++;stats.openings++;
  const hinted=lastHint&&lastHint.personId===person.id&&opening.includes(lastHint.text);
  lastHint=null;
  const grounded=D.available(person);
  if(grounded){
    stats.groundedCues++;
    if(policy==='curious'){
      const actions=setup.ConversationProviders.actionGroups(person,{playerLocation:location});
      const action=actions.flatMap(group=>group.actions||[]).find(a=>String(a.id).startsWith('discovery019:ask:'));
      if(action){
        const before=Y.state().episodes.filter(e=>setup.EventLedger.knows(e.lastEventId,'player')).length;
        const answer=setup.GameModal.dispatchConversationAction(person,action.id,open);
        if(answer){ render(person,answer,true,location);stats.groundedFollowups++;
          if(grounded.type==='bystander')stats.bystanderNotices++;
          const after=Y.state().episodes.filter(e=>setup.EventLedger.knows(e.lastEventId,'player')).length;
          stats.firsthandFromFollowups+=Math.max(0,after-before);
        }
      }
    }
  }
  if(policy==='curious'){
    // Only the action the actual modal would present can be followed. This
    // never searches hidden ledger entries or chooses a resident by secret ID.
    const actions=setup.ConversationProviders.actionGroups(person,{playerLocation:location});
    const second=actions.flatMap(group=>group.actions||[])
      .find(action=>String(action.id).startsWith('perspective018:ask:'));
    if(second){
      const answer=setup.GameModal.dispatchConversationAction(person,second.id,open);
      if(answer&&answer._npcPerspective018){
        render(person,answer,true,location);
        stats.spontaneousSecondPerspectives++;
      }
    }
  }
  const topic=stats.conversations%2?'wellbeing':'bastion';
  const response=setup.GameModal.dispatchConversationAction(person,topic,open);
  if(response&&!response.mode&&!response.endConversation){
   const answer=render(person,response,true,location);
   if(answer)stats.topics++;
  }
  if(policy==='curious'&&hinted){
   const groups=setup.ConversationProviders.actionGroups(person,{conversationResult:response,playerLocation:location});
   const youth=groups.flatMap(group=>group.actions||[]).find(action=>action.id==='youth209:ask');
   if(youth){
    const reply=setup.GameModal.dispatchConversationAction(person,youth.id,response);
    if(reply){render(person,reply,true,location);stats.followupsAsked++;}
   }
  }
  if(policy==='curious'){
    // The prompt is visible only after a first-person account actually reached
    // the DOM. The resulting location is recorded ONLY after its spoken answer.
    const groups=setup.ConversationProviders.actionGroups(person,{playerLocation:location});
    const invitation=groups.flatMap(group=>group.actions||[])
      .find(action=>String(action.id).startsWith('witness020:where:'));
    if(invitation){
      const answer=setup.GameModal.dispatchConversationAction(person,invitation.id,open);
      if(answer?._witnessTrail020){
        const earlier=Object.keys(W.state().leads).length;
        render(person,answer,true,location);
        if(Object.keys(W.state().leads).length>earlier)stats.leadsHeard++;
      }
    }
  }
  setup.NPC.finishConversation(person);
 }catch(error){errors.push(`day ${setup.WorldState.currentDay()} conversation ${person.id}: ${error.stack||error}`);}
}
const route=[4,10,11,9,3,2,4,7,12,1,8,4,5];
const spoke=new Map();
for(let day=2;day<=endDay;day++){
 setup.WorldState.setClock(day,16,0);
 try{setup.WorldTimeHooks.run(1440);}catch(error){errors.push(`day ${day} world: ${error.stack||error}`);break;}
 // A player may choose to revisit the PLACE a witness actually named,
 // not consult hidden currentLocation coordinates to chase the target.
 const publishedLeads=Object.values(W.state().leads).filter(lead=>
  day-Number(lead.dayHeard||0)>=1 && day-Number(lead.dayHeard||0)<45);
 const guide=publishedLeads.length&&day%3!==0
  ? publishedLeads[(day-2)%publishedLeads.length] : null;
 const location=guide ? Number(guide.locationId) : route[(day-2)%route.length];
 if(guide)stats.leadVisits++;
 setup.WorldState.setLocationId(location);
 const present=setup.NPCState.population().filter(person=>person.alive!==false
  && Number(person.state?.currentLocation)===location && setup.NPC.isVisibleToPlayer(person));
 present.sort((a,b)=>(spoke.get(a.id)||0)-(spoke.get(b.id)||0)||a.id.localeCompare(b.id));
 // Look only at the NPCs the player can see in this location. The
 // remembered lead tells us a name and past district, not live GPS.
 const indicated=guide&&present.find(person=>person.id===guide.otherId
  && setup.NPC.isNameKnown(person));
 const selected=indicated ? [indicated,...present.filter(p=>p.id!==indicated.id)].slice(0,3)
  : present.slice(0,3);
 if(indicated)stats.secondWitnessEncounters++;
 for(const person of selected){visit(person,location);spoke.set(person.id,(spoke.get(person.id)||0)+1);}
 if([15,30,45,60,endDay].includes(day)){
  const known=Y.state().episodes.filter(ep=>setup.EventLedger.knows(ep.lastEventId,'player'));
  events.push({day,visited:stats.conversations,episodes:Y.state().episodes.length,
    knownYouth:known.length,observedFromAftermath:stats.youthStories,
    secondPerspectives:stats.secondPerspectives});
 }
}
stats.episodes=Y.state().episodes.length;
stats.observedYouth=Y.state().episodes.filter(ep=>setup.EventLedger.knows(ep.lastEventId,'player')).length;
stats.route=events;
stats.blind = { conversations: stats.conversations, groundedCues: stats.groundedCues,
 groundedFollowups: stats.groundedFollowups, bystanderNotices: stats.bystanderNotices,
 firsthandFromFollowups: stats.firsthandFromFollowups,
 spontaneousSecondPerspectives: stats.spontaneousSecondPerspectives,leadsHeard:stats.leadsHeard,leadVisits:stats.leadVisits,secondWitnessEncounters:stats.secondWitnessEncounters,
 directYouthAccounts: stats.directYouthAccounts, observedYouth: stats.observedYouth,
 episodes: stats.episodes, errors: errors.length };
// Guided check is isolated from blind metrics. It selects existing episodes
// after the world has already lived, then directly renders two conversations.
const candidate=Y.state().episodes.find(ep=>{
 const a=Y.person(ep.actorId), b=Y.person(ep.targetId);
 return ep.status==='resolved' && a && b && P.validEpisode(ep,b)
   && !setup.EventLedger.knows(ep.lastEventId,'player')
   && A.pick(b)?.eventId===ep.lastEventId;
});
if(candidate){
 const a=Y.person(candidate.actorId),b=Y.person(candidate.targetId);
 const previous=A.roll;A.roll=()=>0;
 const originalVisible=setup.GameModal.conversationPersonVisible;
 setup.GameModal.conversationPersonVisible=()=>true;
 try{
  const first=A.decorate(b,{text:'ordinary',_ordinaryTopic247:'bastion'},{});
  const firstText=first&&render(b,first,true,4);
  const learned=Boolean(firstText&&setup.EventLedger.knows(candidate.lastEventId,'player'));
  const groups=P.actionGroups(a);
  const action=groups.flatMap(g=>g.actions||[]).find(i=>i.id===`perspective018:ask:${candidate.lastEventId}`);
  const next=action&&setup.GameModal.dispatchConversationAction(a,action.id,first);
  const secondText=next&&render(a,next,true,4);
  const record=setup.EventLedger.findRecord(candidate.lastEventId);
  const stored=record.perceptions?.player?.corroboratingAccounts||[];
  stats.guided={episode:candidate.id,first:learned,firstText,second:Boolean(secondText),
   secondText,corroboration:stored.some(item=>item.sourceId===a.id)};
 }catch(error){errors.push(`guided conversations: ${error.stack||error}`);}
 finally{A.roll=previous;setup.GameModal.conversationPersonVisible=originalVisible;}
}else stats.guided={episode:null,reason:'No unrevealed live two-person resolved episode remained at the end.'};
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(stats,null,2));
console.log(JSON.stringify(stats));
if(errors.length || !stats.guided?.corroboration)process.exitCode=1;
