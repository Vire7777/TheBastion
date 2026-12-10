// Decisions based on revealed map, current roster, visible choices and skills.
// Does not force dice, edit the field state, reveal terrain or inject resources.
export function playField(S,{strategy='balanced',maxActions=240,onAction=()=>{}}={}){
 const P=S.ExpeditionTest349,W=P.world351,F=S.ExpeditionYard.Field364,r=P.active;
 const current=()=>`${r.position.q},${r.position.r}`;
 const distance=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
 const objective=()=>r.missionId==='scoutRecon'?r.visited.length>=(r.balance366?P.contractTarget366(r):Math.min(7,Math.ceil(r.tiles.length/5))):r.objectiveLoot>=(r.target365||1);
 const cautious=new Set('readField silentFlank preciseCut keepWatch safeRoute vanish track setTraps shadow springTrap scoutAhead mapEntry quietEntry structureFirst knownRoute hideAndWait chooseRoute guardColumn keepCarts talkThrough detour repair stretchSupplies nightWatch pullBack wideDetour coolMetal backIntoCold freezeAndRead readPulse abandonPatch probeEdge detourRidge skirtGel stopAndListen followQuiet waitOut skirtBattle anchorDown findShelter hideTracks watchPatrol quiet retreat mapProtect351 mapRetreat351 mapWalk351 fieldDress preserve care observe scout'.split(' '));
 let count=0,returning=false,steps=0,reason=null;const actions={};
 function doAction(key,fn,...args){if(count>=maxActions)return false;count++;actions[key]=(actions[key]||0)+1;const ok=fn(...args);onAction(key,ok);return !!ok;}
 const score=(c,e)=>{
   if(c.id==='deferSite')return -1000;
   if(e.type==='story')return c.id==='engageStory'?10:0;
   if(e.type==='echo'||e.type==='aftermath')return 10;
   // Public intent and the first three skills named in the choice text.
   // No fixedOutcome, hidden weights, chance, roll or difficulty field.
   if(e.id==='humanTribute'&&e.type==='dilemma'&&c.id==='deliver')return strategy==='humanitarian'?0:10;
   if(e.id==='humanTribute'&&e.type==='dilemma'&&strategy==='humanitarian'&&c.id==='freeCaptives')return 10;
   if(['submit','surrenderCrates','keepSchedule'].includes(c.id)&&e.type==='dilemma')return strategy==='cautious'?4.5:2.75;
   if(c.skills){const skills=Object.keys(c.skills).slice(0,3);const mean=skills.reduce((n,k)=>n+P.skill(k),0)/Math.max(1,skills.length);return mean+(cautious.has(c.id)?(strategy==='cautious'?1.5:.25):0);}
   const eScore={gather: returning?-12:8,loot:returning?-12:5,repair:r.vehicle<90?12:5,safe:7,retreat:6,study:5,help:3,danger:-8,fight:-8};
   return (eScore[c.effect]||0)+(c.skill?P.skill(c.skill):0)+(strategy==='cautious'&&['safe','retreat'].includes(c.effect)?8:0);
 };
 // BFS over previously visited cells and currently visible *outlines*. Never
 // access the kind/danger of an unvisited cell. Prefer nearest unexplored frontier.
 function route(dest){const known=new Set(r.visited),here=r.tileByKey[current()];for(const t of r.tiles)if(distance(t,here)<=W.range())known.add(t.key);
   const queue=[{key:current(),path:[]}],seen=new Set();while(queue.length){const a=queue.shift();if(seen.has(a.key))continue;seen.add(a.key);if(dest(a.key))return a.path;
    if(!r.visited.includes(a.key))continue;
    const t=r.tileByKey[a.key];for(const [dq,dr] of P.DIRECTIONS){const k=`${t.q+dq},${t.r+dr}`;if(known.has(k)&&r.tileByKey[k]&&!seen.has(k))queue.push({key:k,path:[...a.path,[dq,dr]]});}}
   return null;
 }
 while(!r.ended&&count<maxActions){
   if(r.pending){const e=r.pending;const dialogue=P.companions363?.preview(r,e);if(dialogue?.lines?.length&&!dialogue.talk&&strategy==='social'){doAction('listen',P.companions363.talk,r,e,'listen');}const c=e.choices.filter(x=>P.available(x)).sort((a,b)=>score(b,e)-score(a,e))[0];if(!c||!doAction('resolve',P.resolve,c.id)){reason='blocked-choice';break;}continue;}
   if(r.mode==='road'){
     if(r.phase==='delivery'){if(!doAction('deliver',P.deliver)){reason='blocked-delivery';break;}}
     else if(!doAction('road',P.nextRoad)){reason='blocked-road';break;}
     continue;
   }
   const injured=r.crew.filter(c=>c.status==='injured'),fit=r.crew.filter(c=>c.status==='fit').length;
   if(injured.length>fit){if(!doAction('leave',P.leave,injured.at(-1).id)){reason='blocked-carrier';break;}returning=true;continue;}
   // Return with wounded people instead of seeking more risk. A budget stops
   // speculative roaming; real player may elect to continue or rescue.
   if(injured.length||r.crew.some(c=>c.status==='dead')||objective()||steps>=(strategy==='cautious'?14:24)||r.hours>(r.estimatedHours364||40)*.8)returning=true;
   if(W.isTruck(r)&&returning){if(injured.length){if(!doAction('unload',P.unload)){reason='blocked-unload';break;}continue;}
     if(!doAction('finish',P.endHex,r.crew.some(c=>c.status==='waiting'))){reason='blocked-return';break;}continue;}
   let path=returning?route(k=>k===r.truckKey):route(k=>!r.visited.includes(k));
   if(!path?.length){if(!returning){returning=true;continue;}reason='no-known-route';break;}
   if(!doAction('move',P.move,...path[0])){reason='blocked-move';break;}steps++;
 }
 return {ended:r.ended,actions,count,reason:r.ended?null:reason||'action-limit',steps};
}
