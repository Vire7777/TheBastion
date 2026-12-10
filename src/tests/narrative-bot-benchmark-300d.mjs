/* Independent audit harness, NOT part of the released game's source ZIP.
 * Executes core gameplay actions and uses the same conversation dispatch,
 * provider decoration and DOM-rendering function as the runtime. This is
 * NOT physical CDP clicking; it is a structured automated observer. */
const clean = text => String(text||'').replace(/\s+/g,' ').trim();
const median = a => {const b=a.slice().sort((x,y)=>x-y);return b.length?(b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2:0;};
export function narrativeBot(setup, State, context, {policy='curious',seed='unspecified',includeYouth=false,onLivingLaunch=null}={}) {
  const stats={seed,policy,daysVisited:0,conversations:0,attempts:0,denied:0,
    rendered:0,knownBefore:0,heardLines:0,rumours:0,storyCrossings:0,biographyEpisodes:0,followupAsked:0,listeningAsked:0,privateConfidences:0,
    deliveredStoryRecords:[],spontaneous:0,rumourReplies:0,otherAccounts:0,deliveredPrivate:0,topicCounts:{},
    repeated:[],quotes:[],errors:[],speakers:{},passiveRumours:0,visibleStories:[],dayKnowledge:[]};
  const lines=new Map(), idsKnown=new Set(), passageEvents=[];
  let lastVisitedDay=-1;
  const allEvents=()=>{
    const ledger=setup.EventLedger.ensure();
    return [...ledger.records,...Object.values(ledger.archive)].filter(Boolean);
  };
  function knownIds(){return new Set(allEvents().filter(e=>e.perceptions?.player || setup.EventLedger.knows(e.id,'player')).map(e=>e.id));}
  function rendered(person,input,continuing=true) {
    const root=context.document.createElement('div');
    const location=Number(setup.WorldState.locationId());
    const old=setup.ConversationProviders.decorateResult;
    let meta=null;
    try {
      setup.ConversationProviders.decorateResult=function(...args){const result=old.apply(this,args);meta=result;return result;};
      setup.GameModal.renderConversationContent(root,person,input,continuing,location,()=>{});
      const node=root.children.find(x=>x.className==='conversation-opening');
      const text=clean(node?.textContent);
      if (!text) return {text:'',result:meta||input};
      stats.rendered++;
      const record={day:setup.WorldState.currentDay(),speaker:`${person.firstName} ${person.lastName}`,speakerId:person.id,
        text:text.slice(0,700),type:meta?._npcBiography249?'biographyEpisode':meta?._npcBiography248?.ids?.length===2?'crossing':meta?._npcStoryVoice?'spontaneous':
          meta?._npcPrivate245?'private':meta?._npcStoryBridge247?.kind==='ordinary'?'ordinary':meta?._npcStoryBridge247?'storyBridge':
          meta?._npcRumour242?'rumourReply':meta?._npcLivedReaction?'lived':'ordinary',
        eventIds:meta?._npcBiography248?.ids||[]};
      stats.topicCounts[record.type]=(stats.topicCounts[record.type]||0)+1;
      const key=record.text;
      lines.set(key,(lines.get(key)||0)+1);
      if(record.type==='crossing')stats.storyCrossings++;
      if(record.type==='biographyEpisode')stats.biographyEpisodes++;
      if(record.type==='spontaneous')stats.spontaneous++;
      if(record.type==='private')stats.privateConfidences++;
      if(record.type==='rumourReply')stats.rumourReplies++;
      if(record.type==='storyBridge' && meta._npcStoryBridge247?.kind==='gossip') stats.rumours++;
      if(record.type!=='ordinary') stats.visibleStories.push(record);
      if(record.type!=='ordinary' && stats.quotes.length<250) stats.quotes.push(record);
      if(stats.quotes.length<100 && record.type==='ordinary' && setup.WorldState.currentDay()%9===0) stats.quotes.push(record);
      return {text,result:meta||input};
    } catch(e){stats.errors.push(`${setup.WorldState.currentDay()}: render: ${e.stack?.slice(0,400) || e}`);return {text:'',result:input};}
    finally {setup.ConversationProviders.decorateResult=old;}
  }
  function doAction(person,actionId,oldResult){
    const ans=setup.GameModal.dispatchConversationAction(person,actionId,oldResult);
    if(ans?.launchLiving246){
      // A conversation may launch an authored stage. The benchmark must
      // execute its real eligible stage and choice, not silently discard it.
      stats.topicCounts.livingOffered=(stats.topicCounts.livingOffered||0)+1;
      const played=onLivingLaunch && onLivingLaunch(ans.launchLiving246);
      if(played)stats.topicCounts.livingPlayed=(stats.topicCounts.livingPlayed||0)+1;
      else stats.topicCounts.livingLaunchUnavailable=(stats.topicCounts.livingLaunchUnavailable||0)+1;
      return {result:ans,text:''};
    }
    return rendered(person,ans,true);
  }
  function snapshotPlayerKnowledge(){
    return new Set(allEvents().filter(e=>(e.knownTo||[]).includes('player') || e.perceptions?.player || setup.EventLedger.knows(e.id,'player')).map(e=>e.id));
  }
  function noteNewStoryKnowledge(before, person, renderedBefore){
    if(stats.rendered<=renderedBefore) return;
    const observedDay=setup.WorldState.currentDay();
    for(const e of allEvents()){
      if(before.has(e.id) || !((e.knownTo||[]).includes('player') || e.perceptions?.player || setup.EventLedger.knows(e.id,'player')))continue;
      if(!e.threadId)continue;
      const episodeType=e.source==='youth209'?'youth':
        e.type==='privateLifeMoment' && e.source==='socialFabric021'?'private':
        e.type==='biographicalEncounter' && e.source==='socialFabric021'?'biographical':
        e.type==='materialSocialEncounter' && e.source==='socialFabric021'?'material':
        ['adultBondAfterSelection','adultBondAfterDistance'].includes(e.type)?'adultBond':
        e.source==='npcAutonomy'?'autonomy':null;
      if(!episodeType)continue;
      if(/(?:Heard|Receipt)$/.test(e.type) || /:heard:/.test(e.id) || e.type==='displayedConversationOutcome')continue;
      stats.deliveredStoryRecords.push({learnedDay:observedDay,worldDay:Number(e.day),id:e.id,threadId:e.threadId,
       type:e.type,source:e.source,episodeType,phase:String(e.truth?.phase||''),status:String(e.truth?.status||''),speakerId:person.id});
    }
  }
  function talk(person){
    stats.attempts++;
    const knownBeforeTalk=snapshotPlayerKnowledge();
    const renderedBeforeTalk=stats.rendered;
    try{
      if(!setup.NPC.conversationAvailability(person).available){stats.denied++;return;}
      const location=Number(setup.WorldState.locationId());
      const initial=setup.GameModal.prepareConversation(person,{text:setup.NPC.conversationOpening(person)},false,location);
      let current=rendered(person,initial,false);
      stats.conversations++;
      stats.speakers[person.id]=(stats.speakers[person.id]||0)+1;
      if(current.text && (!current.result?.mode&&!current.result?.npcInitiative)){
        const topic=(setup.WorldState.currentDay()+Number(person.id.match(/\d+$/)?.[0]||0))%3===0?'wellbeing':'bastion';
        current=doAction(person,topic,current.result);
      }
      if(current.result?._npcPrivate245?.phase==='request'){
        const eid=current.result._npcPrivate245.eventId;
        current=doAction(person,`private245:listen:${eid}`,current.result);
        if(current.result?._npcPrivate245?.phase==='account'){
          current=doAction(person,`private245:askWho:${eid}`,current.result);
          stats.deliveredPrivate++;
        }
        // Leave open; do not force decisions like donations or exploitation.
      } else {
        // Follow one actual rumour already known by the player, if offered.
        const groups=setup.ConversationProviders.actionGroups(person,{conversationResult:current.result,playerLocation:location});
        const choices=groups.flatMap(group=>group?.actions||[]).map(a=>a.id).filter(Boolean);
        const inquiry=choices.find(id=>String(id).startsWith('npcRumour242:ask:'));
        const recall=choices.find(id=>String(id).startsWith('living246:recall:'));
        const biography=choices.find(id=>id==='bio249:follow');
        const livingContinue=choices.find(id=>String(id).startsWith('living246:continue:'));
        const unifiedFollow=choices.find(id=>id==='social060:follow');
        if(policy==='followup-curious' && (livingContinue || unifiedFollow || biography)) {
          stats.followupAsked++;
          current=doAction(person,livingContinue || unifiedFollow || biography,current.result);
        } else if(policy==='listening-curious' && unifiedFollow && setup.WorldState.currentDay()%2===0) {
          stats.followupAsked++;
          current=doAction(person,unifiedFollow,current.result);
        } else if(policy==='listening-curious' && choices.includes('bio254:listen')) {
          stats.listeningAsked++;
          current=doAction(person,'bio254:listen',current.result);
        } else if(inquiry)current=doAction(person,inquiry,current.result);
        else if(recall && setup.WorldState.currentDay()%2===0)current=doAction(person,recall,current.result);
      }
      const interception=setup.ConversationProviders.beforeLeave(person,{conversationResult:current.result,playerLocation:location});
      if(interception){const late=rendered(person,interception,true);if(late.result?._npcPrivate245?.phase==='request'){
          const eid=late.result._npcPrivate245.eventId;
          current=doAction(person,`private245:listen:${eid}`,late.result);
        }}
      setup.NPC.finishConversation(person); // real time, one action-end contextual chance
      noteNewStoryKnowledge(knownBeforeTalk,person,renderedBeforeTalk);
    }catch(e){stats.errors.push(`${setup.WorldState.currentDay()}: dialogue: ${e.stack?.slice(0,600) || e}`);}
  }
  function visit(maxPeople=3){
    const day=setup.WorldState.currentDay();
    if(day===lastVisitedDay)return;
    lastVisitedDay=day;stats.daysVisited++;
    if(policy==='passive'){
      const location=Number(setup.WorldState.locationId());
      const fact=setup.ResidentEchoes?.passing?.(location);
      if(fact) stats.passiveRumours++;
      return;
    }
    const loc=Number(setup.WorldState.locationId());
    let people=setup.NPCState.population().filter(p=>p.alive && (includeYouth || setup.NPCLife.adult(p))
      && Number(p.state?.currentLocation)===loc && setup.NPC.isVisibleToPlayer(p));
    // Select by prior *player* familiarity, day and NPC ID, never hidden histories.
    const sorted=people.sort((a,b)=>{
      const af=Number(a.playerRelation?.familiarity||0),bf=Number(b.playerRelation?.familiarity||0);
      const an=stats.speakers[a.id]||0,bn=stats.speakers[b.id]||0;
      // An openly curious player may seek another meeting with someone whose
      // story they already know; never rank by hidden NPC histories.
      if(policy==='followup-curious'){
        const ak=an>0 && Number(setup.ResidentStories?.knownByPlayer(a));
        const bk=bn>0 && Number(setup.ResidentStories?.knownByPlayer(b));
        if(ak!==bk)return bk-ak;
      }
      return (an-bn) + (bf-af)/70 || a.id.localeCompare(b.id);
    });
    for(const person of sorted.slice(0,maxPeople)){
      if(setup.Survival.ensure().dead)break;
      talk(person);
    }
  }
  function summary(){
    const entries=allEvents();const know=knownIds();
    const byIds=new Map(entries.map(e=>[e.id,e]));
    const parent=new Map(entries.map(e=>[e.id,e.id]));
    const root=id=>{let x=id;while(parent.has(x)&&parent.get(x)!==x)x=parent.get(x);return x;};
    const union=(a,b)=>{if(parent.has(a)&&parent.has(b)){const ra=root(a),rb=root(b);if(ra!==rb)parent.set(rb,ra);}};
    const threads=new Map();
    for(const e of entries){
      const reason=e.truth?.reasonEventId;if(reason)union(e.id,reason);
      if(e.threadId){const k=`${e.source||''}:${e.threadId}`;if(threads.has(k))union(e.id,threads.get(k));else threads.set(k,e.id);}
    }
    const stories=new Map(),persons=new Map();
    for(const e of entries){
      const id=root(e.id);
      if(!stories.has(id))stories.set(id,{ids:[],known:[],actors:new Set(),types:new Set(),days:[]});
      const s=stories.get(id);s.ids.push(e.id);s.days.push(e.day);s.types.add(e.type);
      for(const actor of e.actorIds||[])s.actors.add(actor);
      if(know.has(e.id))s.known.push(e.id);
    }
    for(const [id,s] of stories)for(const actor of s.actors){
      if(!persons.has(actor))persons.set(actor,{existing:new Set(),heard:new Set()});
      persons.get(actor).existing.add(id);if(s.known.length)persons.get(actor).heard.add(id);
    }
    const multi=[...stories.values()].filter(s=>s.ids.length>=2);
    const heard=[...stories.values()].filter(s=>s.known.length);
    const multiHeard=multi.filter(s=>s.known.length);
    const samples=[...stats.quotes];
    const repeats=[...lines.entries()].filter(([text,c])=>c>=2).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([text,count])=>({count,text:text.slice(0,240)}));
    return {...stats,
      uniqueLines:lines.size,mostRepeated:repeats,quotes:samples,
      eventRecords:entries.length,worldStories:stories.size,worldMulti:multi.length,
      knownEvents:know.size,knownStories:heard.length,knownMulti:multiHeard.length,
      avgKnownFactsPerHeardStory:heard.length? +(heard.reduce((n,s)=>n+s.known.length,0)/heard.length).toFixed(2):0,
      speakersMulti: [...persons.values()].filter(p=>p.existing.size>=2).length,
      speakersKnownMulti:[...persons.values()].filter(p=>p.heard.size>=2).length,
      speakersKnownMultiActs:[...persons.values()].filter(p=>[...p.heard].filter(id=>stories.get(id)?.ids.length>=2).length>=2).length
    };
  }
  return {visit,summary};
}
